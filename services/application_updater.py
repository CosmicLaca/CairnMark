"""Detached helper that replaces files and restarts the local application."""

import argparse
import hashlib
import os
import signal
import subprocess
import sys
import time
from pathlib import Path
from sqlite3 import Error as DatabaseError

from models.update_storage import UpdateStorage


UPDATE_REPOSITORY = "https://github.com/CosmicLaca/CairnMark.git"
UPDATE_BRANCH = "main"


def parse_arguments():
    parser = argparse.ArgumentParser()
    parser.add_argument("--parent-pid", required=True, type=int)
    parser.add_argument("--project-root", required=True)
    parser.add_argument("--database", required=True)
    parser.add_argument("--dev", action="store_true")
    return parser.parse_args()


def hidden_process_options(*, new_process_group=False):
    """Return Windows flags that prevent helper console windows."""
    if os.name != "nt":
        return {}
    creationflags = subprocess.CREATE_NO_WINDOW
    if new_process_group:
        creationflags |= subprocess.CREATE_NEW_PROCESS_GROUP
    return {"creationflags": creationflags}


def stop_parent(pid):
    """Stop the server after its update response has reached the browser."""
    time.sleep(1.25)
    try:
        os.kill(pid, signal.SIGTERM)
    except ProcessLookupError:
        return
    except OSError:
        if os.name == "nt":
            cmd = ["taskkill", "/PID", str(pid), "/F"]
            _assert_allowed(cmd, project_root=None)
            subprocess.run(
                cmd,
                check=False,
                capture_output=True,
                **hidden_process_options(),
            )
    for _attempt in range(50):
        try:
            os.kill(pid, 0)
        except OSError:
            return
        time.sleep(0.1)
    if os.name == "nt":
        cmd = ["taskkill", "/PID", str(pid), "/F"]
        _assert_allowed(cmd, project_root=None)
        subprocess.run(
            cmd,
            check=False,
            capture_output=True,
            **hidden_process_options(),
        )
    else:
        try:
            os.kill(pid, signal.SIGKILL)
        except ProcessLookupError:
            return


def _assert_allowed(command, project_root):

    from services.command_policy import is_internal_update_command

    if not is_internal_update_command(command, project_root=project_root):
        raise RuntimeError("Blocked command: not allowed by command policy.")


def git_pull(project_root, output):
    """Fast-forward the fixed public repository and return the new commit."""
    run_options = hidden_process_options()
    pull_command = [
        "git",
        "pull",
        "--ff-only",
        UPDATE_REPOSITORY,
        UPDATE_BRANCH,
    ]
    _assert_allowed(pull_command, project_root)
    completed = subprocess.run(
        pull_command,
        cwd=project_root,
        stdout=output,
        stderr=subprocess.STDOUT,
        text=True,
        check=False,
        **run_options,
    )
    if completed.returncode != 0:
        raise RuntimeError("Git pull failed. See instance/application-update.log.")
    commit_command = ["git", "rev-parse", "HEAD"]
    _assert_allowed(commit_command, project_root)
    commit = subprocess.run(
        commit_command,
        cwd=project_root,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
        **run_options,
    )
    if commit.returncode != 0:
        raise RuntimeError("The updated Git commit could not be read.")
    return commit.stdout.strip()


def requirements_digest(project_root):
    """Return a digest for the current requirements file, if it exists."""
    requirements = Path(project_root) / "requirements.txt"
    if not requirements.is_file():
        return None
    return hashlib.sha256(requirements.read_bytes()).hexdigest()


def application_python(project_root):
    """Return the Python executable from this application copy's virtualenv."""
    relative_path = (
        Path("venv") / "Scripts" / "python.exe"
        if os.name == "nt"
        else Path("venv") / "bin" / "python"
    )
    executable = Path(project_root) / relative_path
    if not executable.is_file():
        raise RuntimeError(
            f"Application virtual environment Python was not found: {executable}"
        )
    return executable


def install_requirements(project_root, output):
    """Install updated dependencies into the updater's Python environment."""
    requirements = Path(project_root) / "requirements.txt"
    if not requirements.is_file():
        raise RuntimeError("Updated requirements.txt could not be found.")
    command = [
        str(application_python(project_root)),
        "-m",
        "pip",
        "install",
        "--disable-pip-version-check",
        "-r",
        str(requirements),
    ]
    _assert_allowed(command, project_root)
    output.write("requirements.txt changed; installing dependencies...\n")
    output.flush()
    completed = subprocess.run(
        command,
        cwd=project_root,
        stdout=output,
        stderr=subprocess.STDOUT,
        text=True,
        check=False,
        **hidden_process_options(),
    )
    if completed.returncode != 0:
        raise RuntimeError(
            "Dependency installation failed. See instance/application-update.log."
        )
    output.write("Dependency installation completed.\n")
    output.flush()


def update_project(project_root, output):
    """Pull the application and install dependencies only when required."""
    previous_requirements = requirements_digest(project_root)
    commit = git_pull(project_root, output)
    current_requirements = requirements_digest(project_root)
    if previous_requirements != current_requirements:
        install_requirements(project_root, output)
    else:
        output.write("requirements.txt unchanged; dependency install skipped.\n")
        output.flush()
    return commit


def record_result(database, *, commit="", error=""):
    """Record updater completion through the persistence boundary."""
    UpdateStorage.record_result(database, commit=commit, error=error)


def restart(project_root, dev_mode, output):
    """Restart CairnMark with a visible Windows server terminal."""
    if os.name == "nt":
        start_script = project_root / "run.bat"
        command = [
            os.environ.get("COMSPEC", "cmd.exe"),
            "/d",
            "/c",
            str(start_script),
        ]
    else:
        start_script = project_root / "run.sh"
        command = [str(start_script)]
    if not start_script.is_file():
        raise OSError(f"Startup script not found: {start_script}")
    if dev_mode:
        command.append("--dev")
    options = {
        "cwd": project_root,
        "close_fds": True,
    }
    if os.name == "nt":
        options["creationflags"] = (
            subprocess.CREATE_NEW_CONSOLE
            | subprocess.CREATE_NEW_PROCESS_GROUP
        )
    else:
        options.update(
            {
                "stdin": subprocess.DEVNULL,
                "stdout": output,
                "stderr": subprocess.STDOUT,
                "start_new_session": True,
            }
        )
    return subprocess.Popen(command, **options)


def main():
    arguments = parse_arguments()
    project_root = Path(arguments.project_root).resolve()
    database = Path(arguments.database).resolve()
    log_path = project_root / "instance" / "application-update.log"
    log_path.parent.mkdir(parents=True, exist_ok=True)

    stop_parent(arguments.parent_pid)
    error = ""
    commit = ""
    with log_path.open("a", encoding="utf-8") as output:
        output.write(f"\n[{time.strftime('%Y-%m-%d %H:%M:%S')}] Update started\n")
        output.flush()
        try:
            commit = update_project(project_root, output)
        except Exception as exc:
            error = str(exc)
            output.write(f"Update failed: {error}\n")
        if error:
            try:
                record_result(database, error=error)
            except DatabaseError as exc:
                output.write(f"Could not save update status: {exc}\n")
            output.flush()
            return 1
        try:
            server_process = restart(project_root, arguments.dev, output)
        except OSError as exc:
            restart_error = f"Could not restart CairnMark: {exc}"
            output.write(f"{restart_error}\n")
            try:
                record_result(database, error=restart_error)
            except DatabaseError as database_error:
                output.write(f"Could not save restart failure: {database_error}\n")
            output.flush()
            return 1
        time.sleep(1)
        return_code = server_process.poll()
        if return_code is not None:
            restart_error = (
                "Could not restart CairnMark: the startup script exited "
                f"with status {return_code}."
            )
            output.write(f"{restart_error}\n")
            try:
                record_result(database, error=restart_error)
            except DatabaseError as database_error:
                output.write(f"Could not save restart failure: {database_error}\n")
            output.flush()
            return 1
        try:
            record_result(database, commit=commit)
        except DatabaseError as exc:
            output.write(f"Could not save update status: {exc}\n")
        output.write("Update completed. CairnMark restarted.\n")
        output.flush()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
