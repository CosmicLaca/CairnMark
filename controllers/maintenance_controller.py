"""Page context for the developer maintenance workspace."""

import ctypes
import json
import os
import platform
import shutil
import subprocess
from datetime import datetime
from functools import lru_cache
from pathlib import Path

from flask import current_app, jsonify, request

from models.benchmark_metadata import BENCHMARK_METADATA
from models.chat_storage import CHAT_HISTORY
from models.parameter_storage import LORA_SETTINGS, MODEL_PARAMETERS
from services.benchmark_documents import BenchmarkRepository, benchmark_progress_state, summarize_benchmark_topics
from services.model_providers import ModelProviderService


def _windows_powershell():
    """Return a PowerShell executable path when available."""
    for name in ("powershell.exe", "pwsh.exe", "pwsh"):
        found = shutil.which(name)
        if found:
            return found
    fixed = r"C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe"
    if os.path.exists(fixed):
        return fixed
    return None


def _run_powershell_json(script, timeout=10):
    """Run a PowerShell script and parse JSON output."""
    executable = _windows_powershell()
    if not executable:
        return None
    try:
        result = subprocess.run(
            [executable, "-NoProfile", "-Command", script],
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False,
        )
    except Exception:
        return None
    if result.returncode != 0:
        return None
    text = (result.stdout or "").strip()
    if not text:
        return None
    try:
        return json.loads(text)
    except Exception:
        return None


@lru_cache(maxsize=1)
def _windows_system_snapshot():
    """Return static Windows system details from PowerShell/CIM/registry."""
    if platform.system() != "Windows":
        return {}
    script = r"""
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1 Name,Manufacturer
$os = Get-CimInstance Win32_OperatingSystem | Select-Object Caption,Version
$gpu = Get-ChildItem 'HKLM:\SYSTEM\ControlSet001\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}' -ErrorAction SilentlyContinue |
  ForEach-Object {
    $p = Get-ItemProperty $_.PsPath -ErrorAction SilentlyContinue
    if ($p.DriverDesc) {
      [pscustomobject]@{
        Name=$p.DriverDesc
        DriverVersion=$p.DriverVersion
        VRAM=$p.'HardwareInformation.qwMemorySize'
      }
    }
  }
[pscustomobject]@{ os=$os; cpu=$cpu; gpu=@($gpu) } | ConvertTo-Json -Depth 4
"""
    data = _run_powershell_json(script)
    return data if isinstance(data, dict) else {}


def _os_name():
    """Return OS name with version."""
    snapshot = _windows_system_snapshot()
    os_info = snapshot.get("os") if isinstance(snapshot, dict) else None
    if isinstance(os_info, dict):
        caption = str(os_info.get("Caption") or "").strip()
        version = str(os_info.get("Version") or "").strip()
        if caption and version and version not in caption:
            return f"{caption} ({version})"
        if caption:
            return caption
    system = platform.system() or "Unknown OS"
    release = platform.release() or ""
    version = platform.version() or ""
    parts = [system]
    if release:
        parts.append(release)
    if version and version != release:
        parts.append(f"({version})")
    return " ".join(parts).strip()


def _cpu_name():
    """Return CPU manufacturer and type."""
    snapshot = _windows_system_snapshot()
    cpu = snapshot.get("cpu") if isinstance(snapshot, dict) else None
    if isinstance(cpu, dict):
        manufacturer = str(cpu.get("Manufacturer") or "").strip()
        name = str(cpu.get("Name") or "").strip()
        friendly = {"GenuineIntel": "Intel", "AuthenticAMD": "AMD"}.get(manufacturer, manufacturer)
        if name:
            if friendly and friendly.lower() not in name.lower():
                return f"{friendly} {name}".strip()
            return name
        if friendly:
            return friendly
    name = platform.processor() or platform.machine() or ""
    return name.strip() or "CPU unavailable"


def _ram_gb():
    """Return total physical RAM in GB."""
    total = None
    if platform.system() == "Windows":
        try:
            class MemoryStatus(ctypes.Structure):
                _fields_ = [
                    ("dwLength", ctypes.c_ulong),
                    ("dwMemoryLoad", ctypes.c_ulong),
                    ("ullTotalPhys", ctypes.c_ulonglong),
                    ("ullAvailPhys", ctypes.c_ulonglong),
                    ("ullTotalPageFile", ctypes.c_ulonglong),
                    ("ullAvailPageFile", ctypes.c_ulonglong),
                    ("ullTotalVirtual", ctypes.c_ulonglong),
                    ("ullAvailVirtual", ctypes.c_ulonglong),
                    ("sullAvailExtendedVirtual", ctypes.c_ulonglong),
                ]

            status = MemoryStatus()
            status.dwLength = ctypes.sizeof(MemoryStatus)
            if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status)):
                total = int(status.ullTotalPhys)
        except Exception:
            total = None
    if total is None:
        try:
            page_size = os.sysconf("SC_PAGE_SIZE")
            phys_pages = os.sysconf("SC_PHYS_PAGES")
            if isinstance(page_size, int) and isinstance(phys_pages, int):
                total = page_size * phys_pages
        except Exception:
            total = None
    if not total:
        return "RAM unavailable"
    gib = total / (1024 ** 3)
    # Show a clean value (e.g. 32 GB, 31.8 GB).
    if abs(gib - round(gib)) < 0.05:
        value = f"{int(round(gib))}"
    else:
        value = f"{gib:.1f}".rstrip("0").rstrip(".")
    return f"{value} GB"


def _gpu_info():
    """Return the primary GPU name, driver version, and VRAM."""
    snapshot = _windows_system_snapshot()
    gpus = snapshot.get("gpu") if isinstance(snapshot, dict) else None
    items = []
    if isinstance(gpus, dict):
        gpus = [gpus]
    if isinstance(gpus, list):
        for gpu in gpus:
            if not isinstance(gpu, dict):
                continue
            name = str(gpu.get("Name") or "").strip()
            driver = str(gpu.get("DriverVersion") or "").strip()
            vram = gpu.get("VRAM")
            vram_bytes = None
            if isinstance(vram, (int, float)) and vram > 0:
                vram_bytes = int(vram)
            if name or driver or vram_bytes:
                items.append({"name": name, "driver": driver, "vram_bytes": vram_bytes})
    if items:
        # Prefer discrete GPU with real VRAM, then largest VRAM.
        items.sort(key=lambda item: (1 if item["vram_bytes"] else 0, item["vram_bytes"] or 0), reverse=True)
        gpu = items[0]
        name = gpu["name"] or "GPU unavailable"
        driver = f"(driver {gpu['driver']})" if gpu["driver"] else ""
        vram = ""
        if gpu["vram_bytes"]:
            gb = gpu["vram_bytes"] / (1024 ** 3)
            if abs(gb - round(gb)) < 0.05:
                vram = f"{int(round(gb))} GB"
            else:
                vram = f"{gb:.1f}".rstrip("0").rstrip(".") + " GB"
        return name, driver, vram
    return "GPU unavailable", "", ""


@lru_cache(maxsize=1)
def system_info_line():
    """Return a static one-line summary of the host computer."""
    return " | ".join([_os_name(), _cpu_name(), _ram_gb(), *(_gpu_display_parts())])


def _gpu_display_parts():
    """Return GPU and VRAM display fields."""
    name, driver, vram = _gpu_info()
    gpu_part = " ".join(part for part in (name, driver) if part).strip() or "GPU unavailable"
    return [gpu_part, vram or "VRAM unavailable"]


class MaintenanceController:
    """Provide context for the maintenance page."""

    def __init__(self, parameters=None):
        self.parameters = parameters or MODEL_PARAMETERS

    def context(self):
        """Return context required by the maintenance page."""
        model_groups = self._model_groups()
        self._mark_active_llama_profiles(model_groups)
        benchmark_groups = self._benchmark_groups()
        saved_conversations = self._saved_conversation_summaries()
        exported_conversations = self._exported_conversation_summaries()
        return {
            "system_info": system_info_line(),
            "model_families": self._family_groups(model_groups),
            "model_group_count": len(model_groups),
            "benchmark_groups": benchmark_groups,
            "benchmark_file_count": sum(len(group["files"]) for group in benchmark_groups),
            "saved_conversations": saved_conversations,
            "exported_conversations": exported_conversations,
        }

    def set_preset_name(self):
        """Save or clear a friendly name for one preset profile."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        provider = str(data.get("provider") or "").strip()
        model_name = str(data.get("model_name") or "").strip()
        profile_key = str(data.get("profile_key") or "").strip()
        preset_name = str(data.get("preset_name") or "").strip()
        if not provider or not model_name or not profile_key:
            return jsonify({"error": "Missing preset profile identifier."}), 400
        if len(preset_name) > 80:
            return jsonify({"error": "Preset name is too long (max 80 characters)."}), 400
        parameter_key = f"{provider}::{model_name}"
        try:
            saved = self.parameters.set_profile_name(
                parameter_key, profile_key, preset_name
            )
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        if not saved:
            return jsonify({"error": "Preset profile not found."}), 404
        return jsonify({"ok": True, "preset_name": preset_name})

    def delete_preset_profile(self):
        """Delete one saved preset profile for a model."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        provider = str(data.get("provider") or "").strip()
        model_name = str(data.get("model_name") or "").strip()
        profile_key = str(data.get("profile_key") or "").strip()
        if not provider or not model_name or not profile_key:
            return jsonify({"error": "Missing preset profile identifier."}), 400
        parameter_key = f"{provider}::{model_name}"
        deleted = self.parameters.delete_profile(parameter_key, profile_key)
        if not deleted:
            return jsonify({"error": "Preset profile not found."}), 404
        return jsonify({"ok": True})

    def delete_benchmark_file(self):
        """Permanently delete one benchmark JSON file."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        filename = str(data.get("filename") or "").strip()
        if not filename:
            return jsonify({"error": "Missing benchmark filename."}), 400
        repository = BenchmarkRepository()
        try:
            repository.delete(filename)
        except FileNotFoundError:
            return jsonify({"error": "Benchmark file not found."}), 404
        return jsonify({"ok": True, "filename": filename})

    def remove_benchmark_answers(self):
        """Remove all answers from one benchmark JSON file."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        filename = str(data.get("filename") or "").strip()
        if not filename:
            return jsonify({"error": "Missing benchmark filename."}), 400
        repository = BenchmarkRepository()
        try:
            content = repository.remove_answers(filename)
        except FileNotFoundError:
            return jsonify({"error": "Benchmark file not found."}), 404
        return jsonify({"ok": True, "filename": filename, "state": benchmark_progress_state(content)})

    def remove_benchmark_scores(self):
        """Remove all evaluation scores from one benchmark JSON file."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        filename = str(data.get("filename") or "").strip()
        if not filename:
            return jsonify({"error": "Missing benchmark filename."}), 400
        repository = BenchmarkRepository()
        try:
            content = repository.remove_scores(filename)
        except FileNotFoundError:
            return jsonify({"error": "Benchmark file not found."}), 404
        return jsonify({"ok": True, "filename": filename, "state": benchmark_progress_state(content)})

    def load_benchmark_json(self):
        """Load one benchmark JSON file for value editing."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        filename = str(request.args.get("filename") or "").strip()
        if not filename:
            return jsonify({"error": "Missing benchmark filename."}), 400
        repository = BenchmarkRepository()
        try:
            content = repository.load(filename)
        except FileNotFoundError:
            return jsonify({"error": "Benchmark file not found."}), 404
        except Exception:
            return jsonify({"error": "Could not read benchmark file."}), 400
        return jsonify({"ok": True, "filename": filename, "content": content})

    def save_benchmark_json(self):
        """Save edited benchmark JSON values."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        filename = str(data.get("filename") or "").strip()
        content = data.get("content")
        if not filename:
            return jsonify({"error": "Missing benchmark filename."}), 400
        if not isinstance(content, (list, dict)):
            return jsonify({"error": "Benchmark JSON content must be an object or array."}), 400
        repository = BenchmarkRepository()
        if not repository.contains(filename):
            return jsonify({"error": "Benchmark file not found."}), 404
        try:
            repository.save(filename, content)
        except Exception:
            return jsonify({"error": "Could not save benchmark file."}), 500
        return jsonify({"ok": True, "filename": filename, "state": benchmark_progress_state(content)})

    def load_saved_chat_json(self):
        """Load one saved chat as JSON for editing."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        name = str(request.args.get("name") or "").strip()
        if not name:
            return jsonify({"error": "Missing saved chat name."}), 400
        if not CHAT_HISTORY.store.path().exists():
            return jsonify({"error": "Saved chat not found."}), 404
        row = CHAT_HISTORY.store.fetch(
            "SELECT messages, tab_setup_json FROM saved_chats WHERE name = ?",
            (name,),
            one=True,
        )
        if not row:
            return jsonify({"error": "Saved chat not found."}), 404
        try:
            messages = json.loads(row[0])
        except (TypeError, ValueError):
            messages = []
        try:
            tab_setup = json.loads(row[1]) if row[1] else None
        except (TypeError, ValueError):
            tab_setup = None
        content = {"name": name, "messages": messages, "tab_setup": tab_setup}
        return jsonify({"ok": True, "name": name, "content": content})

    def save_saved_chat_json(self):
        """Save edited saved-chat JSON."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        name = str(data.get("name") or "").strip()
        content = data.get("content")
        if not name:
            return jsonify({"error": "Missing saved chat name."}), 400
        if not isinstance(content, dict):
            return jsonify({"error": "Saved chat JSON content must be an object."}), 400
        messages = content.get("messages")
        if not isinstance(messages, list):
            return jsonify({"error": "Saved chat JSON must contain a messages array."}), 400
        tab_setup = content.get("tab_setup")
        tab_setup_json = json.dumps(tab_setup, ensure_ascii=False) if tab_setup is not None else None
        with CHAT_HISTORY.store.transaction() as connection:
            row = connection.execute("SELECT id FROM saved_chats WHERE name = ?", (name,)).fetchone()
            if not row:
                return jsonify({"error": "Saved chat not found."}), 404
            connection.execute(
                "UPDATE saved_chats SET messages = ?, tab_setup_json = ?, updated_at = CURRENT_TIMESTAMP WHERE name = ?",
                (json.dumps(messages, ensure_ascii=False), tab_setup_json, name),
            )
        return jsonify({"ok": True, "name": name})

    def load_exported_chat_json(self):
        """Load one exported chat JSON file for editing."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        filename = str(request.args.get("filename") or "").strip()
        if not filename:
            return jsonify({"error": "Missing exported chat filename."}), 400
        folder = Path(current_app.root_path) / "Exported-chat"
        path = (folder / filename).resolve()
        if path.parent != folder.resolve() or path.suffix.lower() != ".json":
            return jsonify({"error": "Invalid exported chat filename."}), 400
        if not path.exists():
            return jsonify({"error": "Exported chat file not found."}), 404
        try:
            content = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            return jsonify({"error": "Could not read exported chat file."}), 400
        return jsonify({"ok": True, "filename": filename, "content": content})

    def save_exported_chat_json(self):
        """Save one exported chat JSON file."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        filename = str(data.get("filename") or "").strip()
        content = data.get("content")
        if not filename:
            return jsonify({"error": "Missing exported chat filename."}), 400
        if not isinstance(content, (dict, list)):
            return jsonify({"error": "Exported chat JSON content must be an object or array."}), 400
        folder = Path(current_app.root_path) / "Exported-chat"
        path = (folder / filename).resolve()
        if path.parent != folder.resolve() or path.suffix.lower() != ".json":
            return jsonify({"error": "Invalid exported chat filename."}), 400
        if not path.exists():
            return jsonify({"error": "Exported chat file not found."}), 404
        path.write_text(json.dumps(content, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return jsonify({"ok": True, "filename": filename})

    def delete_saved_chat(self):
        """Permanently delete one saved chat from the local database."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        name = str(data.get("name") or "").strip()
        if not name:
            return jsonify({"error": "Missing saved chat name."}), 400
        with CHAT_HISTORY.store.transaction() as connection:
            row = connection.execute("SELECT name FROM saved_chats WHERE name = ?", (name,)).fetchone()
            if not row:
                return jsonify({"error": "Saved chat not found."}), 404
            connection.execute("DELETE FROM saved_chats WHERE name = ?", (name,))
        return jsonify({"ok": True, "name": name})

    def delete_exported_chat(self):
        """Permanently delete one exported chat JSON file."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        filename = str(data.get("filename") or "").strip()
        if not filename:
            return jsonify({"error": "Missing exported chat filename."}), 400
        folder = Path(current_app.root_path) / "Exported-chat"
        path = (folder / filename).resolve()
        if path.parent != folder.resolve() or path.suffix.lower() != ".json":
            return jsonify({"error": "Invalid exported chat filename."}), 400
        if not path.exists():
            return jsonify({"error": "Exported chat file not found."}), 404
        path.unlink()
        return jsonify({"ok": True, "filename": filename})

    @staticmethod
    def _conversation_summary(name, messages, *, last_saved="", filename=""):
        """Build a compact summary for a saved or exported conversation."""
        user_messages = [m for m in messages if isinstance(m, dict) and m.get("role") == "user"]
        assistant_messages = [m for m in messages if isinstance(m, dict) and m.get("role") == "assistant"]
        request_dates = [
            str(message.get("created_at") or "").strip()
            for message in user_messages
            if str(message.get("created_at") or "").strip()
        ]
        return {
            "name": name,
            "filename": filename or name,
            "request_count": len(user_messages),
            "response_count": len(assistant_messages),
            "pair_count": len(user_messages),
            "message_count": len([m for m in messages if isinstance(m, dict)]),
            "last_saved": str(last_saved or "").strip(),
            "first_request_at": request_dates[0] if request_dates else "",
            "last_request_at": request_dates[-1] if request_dates else "",
        }

    def _saved_conversation_summaries(self):
        """Return summaries for saved chats from local DB."""
        if not CHAT_HISTORY.store.path().exists():
            return []
        records = CHAT_HISTORY.store.fetch(
            "SELECT name, messages, updated_at FROM saved_chats ORDER BY name COLLATE NOCASE ASC"
        )
        rows = []
        for row in records:
            name = row[0]
            try:
                messages = json.loads(row[1])
            except (TypeError, ValueError):
                messages = []
            messages = [m for m in messages if isinstance(m, dict)] if isinstance(messages, list) else []
            rows.append(self._conversation_summary(name, messages, last_saved=row[2] or ""))
        return rows

    def _exported_conversation_summaries(self):
        """Return summaries for exported chat JSON files."""
        folder = Path(current_app.root_path) / "Exported-chat"
        if not folder.exists():
            return []
        items = []
        for path in sorted(folder.glob("*.json"), key=lambda p: p.name.casefold()):
            messages = []
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except Exception:
                data = None
            if isinstance(data, dict) and isinstance(data.get("messages"), list):
                messages = [m for m in data["messages"] if isinstance(m, dict)]
            elif isinstance(data, list):
                messages = [m for m in data if isinstance(m, dict)]
            last_exported = datetime.fromtimestamp(path.stat().st_mtime).strftime("%Y-%m-%d %H:%M:%S")
            items.append(self._conversation_summary(path.name, messages, last_saved=last_exported, filename=path.name))
        return items

    def _benchmark_groups(self):
        """Group benchmark files by progress state for maintenance."""
        repository = BenchmarkRepository()
        filenames = repository.list_files()
        metadata = BENCHMARK_METADATA.for_files(filenames)
        groups = {"created": [], "answered": [], "scored": []}
        for filename in filenames:
            try:
                content = repository.load(filename)
            except Exception:
                continue
            state = benchmark_progress_state(content)
            summary = summarize_benchmark_topics(content)
            file_metadata = metadata.get(filename)
            groups.setdefault(state, []).append({
                "name": filename,
                "metadata": file_metadata,
                "topics": summary.get("topics", []),
                "item_count": summary.get("total", 0),
            })
        return [
            {"name": "Created", "key": "created", "files": groups.get("created", [])},
            {"name": "Answered", "key": "answered", "files": groups.get("answered", [])},
            {"name": "Scored", "key": "scored", "files": groups.get("scored", [])},
        ]

    def refresh_preset_profile(self):
        """Delete and re-read one active preset profile from the running model."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        provider = str(data.get("provider") or "").strip()
        model_name = str(data.get("model_name") or "").strip()
        profile_key = str(data.get("profile_key") or "").strip()
        if not provider or not model_name or not profile_key:
            return jsonify({"error": "Missing preset profile identifier."}), 400
        if provider != "llama.cpp":
            return jsonify({"error": "Preset refresh is only available for llama.cpp."}), 400

        service = ModelProviderService()
        try:
            active = service.active_llama_profiles()
        except Exception:
            active = {}
        active_key = active.get(model_name)
        if not active_key or active_key != profile_key:
            return jsonify({"error": "Only the active preset profile can be refreshed."}), 409

        parameter_key = f"{provider}::{model_name}"
        record = self.parameters.value(parameter_key) or {}
        profiles = record.get("n_ctx_profiles")
        profile = profiles.get(profile_key) if isinstance(profiles, dict) else None
        if isinstance(profile, dict):
            preset_text = profile.get("preset")
            preset_text = preset_text.strip() if isinstance(preset_text, str) else ""
            preset_name = profile.get("preset_name")
            preset_name = preset_name.strip() if isinstance(preset_name, str) else ""
            capabilities = profile.get("capabilities")
            if not isinstance(capabilities, dict):
                capabilities = {}
            max_n_ctx = record.get("max_n_ctx")
            if isinstance(max_n_ctx, bool) or not isinstance(max_n_ctx, (int, float)):
                max_n_ctx = None
            else:
                max_n_ctx = int(max_n_ctx)
                if max_n_ctx <= 0:
                    max_n_ctx = None
            n_ctx = ModelProviderService._display_n_ctx(record, profile_key)
            n_ctx_percent = None
            if isinstance(n_ctx, (int, float)) and max_n_ctx:
                n_ctx_percent = int(round((float(n_ctx) / max_n_ctx) * 100))

            return jsonify({
                "ok": True,
                "profile": {
                    "key": profile_key,
                    "hash": self._profile_hash(profile_key),
                    "label": self._profile_label(profile_key),
                    "preset": preset_text,
                    "preset_name": preset_name,
                    "n_ctx": n_ctx,
                    "max_n_ctx": max_n_ctx,
                    "n_ctx_percent": n_ctx_percent,
                    "active": True,
                    "invalid": False,
                    **self._capability_values(capabilities),
                },
            })

        invalid_profiles = record.get("invalid_ctx_profiles")
        invalid_entry = invalid_profiles.get(profile_key) if isinstance(invalid_profiles, dict) else None
        if isinstance(invalid_entry, dict):
            preset_text = invalid_entry.get("preset")
            preset_text = preset_text.strip() if isinstance(preset_text, str) else ""
            preset_name = invalid_entry.get("preset_name")
            preset_name = preset_name.strip() if isinstance(preset_name, str) else ""
            max_n_ctx = record.get("max_n_ctx")
            if isinstance(max_n_ctx, bool) or not isinstance(max_n_ctx, (int, float)):
                max_n_ctx = None
            else:
                max_n_ctx = int(max_n_ctx)
                if max_n_ctx <= 0:
                    max_n_ctx = None
            message = invalid_entry.get("message")
            return jsonify({
                "ok": True,
                "profile": {
                    "key": profile_key,
                    "hash": self._profile_hash(profile_key),
                    "label": self._profile_label(profile_key),
                    "preset": preset_text,
                    "preset_name": preset_name,
                    "n_ctx": None,
                    "max_n_ctx": max_n_ctx,
                    "n_ctx_percent": None,
                    "active": True,
                    "invalid": True,
                    "invalid_message": str(message).strip() if message else "",
                    **self._empty_capability_values(),
                },
            })

        return jsonify({"error": "Preset profile was not restored from provider."}), 502

    def _model_groups(self):
        """Group saved preset profiles by model name."""
        groups = {}
        lora_all = LORA_SETTINGS.all()
        for parameter_key, record in self.parameters.all().items():
            provider, model_name = self._split_parameter_key(parameter_key)
            profiles = record.get("n_ctx_profiles")
            invalid_profiles = record.get("invalid_ctx_profiles")
            has_profiles = isinstance(profiles, dict) and bool(profiles)
            has_invalid = isinstance(invalid_profiles, dict) and bool(invalid_profiles)
            if not has_profiles and not has_invalid:
                continue
            group = groups.setdefault(
                parameter_key,
                {
                    "provider": provider,
                    "model_name": model_name,
                    "profiles": [],
                },
            )
            max_n_ctx = record.get("max_n_ctx")
            if isinstance(max_n_ctx, bool) or not isinstance(max_n_ctx, (int, float)):
                max_n_ctx = None
            else:
                max_n_ctx = int(max_n_ctx)
                if max_n_ctx <= 0:
                    max_n_ctx = None
            seen_keys = set()
            if has_profiles:
                for profile_key, profile in profiles.items():
                    if not isinstance(profile, dict):
                        continue
                    seen_keys.add(profile_key)
                    preset_text = profile.get("preset")
                    preset_text = (
                        preset_text.strip() if isinstance(preset_text, str) else ""
                    )
                    preset_name = profile.get("preset_name")
                    preset_name = (
                        preset_name.strip() if isinstance(preset_name, str) else ""
                    )
                    capabilities = profile.get("capabilities")
                    if not isinstance(capabilities, dict):
                        capabilities = {}
                    n_ctx = ModelProviderService._display_n_ctx(record, profile_key)
                    n_ctx_percent = None
                    if isinstance(n_ctx, (int, float)) and max_n_ctx:
                        n_ctx_percent = int(round((float(n_ctx) / max_n_ctx) * 100))
                    group["profiles"].append(
                        {
                            "key": profile_key,
                            "hash": self._profile_hash(profile_key),
                            "label": self._profile_label(profile_key),
                            "preset": preset_text,
                            "preset_name": preset_name,
                            "n_ctx": n_ctx,
                            "max_n_ctx": max_n_ctx,
                            "n_ctx_percent": n_ctx_percent,
                            "invalid": False,
                            **self._capability_values(capabilities),
                        }
                    )
            if has_invalid:
                for profile_key, invalid_entry in invalid_profiles.items():
                    if profile_key in seen_keys or not isinstance(invalid_entry, dict):
                        continue
                    preset_text = invalid_entry.get("preset")
                    preset_text = (
                        preset_text.strip() if isinstance(preset_text, str) else ""
                    )
                    preset_name = invalid_entry.get("preset_name")
                    preset_name = (
                        preset_name.strip() if isinstance(preset_name, str) else ""
                    )
                    message = invalid_entry.get("message")
                    message = str(message).strip() if message else ""
                    group["profiles"].append(
                        {
                            "key": profile_key,
                            "hash": self._profile_hash(profile_key),
                            "label": self._profile_label(profile_key),
                            "preset": preset_text,
                            "preset_name": preset_name,
                            "n_ctx": None,
                            "max_n_ctx": max_n_ctx,
                            "n_ctx_percent": None,
                            "invalid": True,
                            "invalid_message": message,
                            **self._empty_capability_values(),
                        }
                    )

        ordered = sorted(
            groups.values(),
            key=lambda item: (item["model_name"].casefold(), item["provider"]),
        )
        for group in ordered:
            group["profiles"].sort(key=lambda item: item["key"])
        return ordered

    def _mark_active_llama_profiles(self, model_groups):
        """Mark rows that match the currently active llama.cpp preset."""
        has_llama = any(group.get("provider") == "llama.cpp" for group in model_groups)
        if not has_llama:
            return
        try:
            service = ModelProviderService()
            active = service.active_llama_profiles()
        except Exception:
            return
        if not active:
            return
        for group in model_groups:
            if group.get("provider") != "llama.cpp":
                continue
            active_key = active.get(group.get("model_name"))
            if not active_key:
                continue
            for profile in group.get("profiles", []):
                if profile.get("key") == active_key:
                    profile["active"] = True

    def _family_groups(self, model_groups):
        """Group model accordions by an automatic base-name family."""
        families = {}
        for group in model_groups:
            family_name = self._family_name(group["model_name"])
            key = family_name.casefold()
            family = families.setdefault(
                key,
                {"name": family_name, "models": []},
            )
            if family_name[:1].isupper() and not family["name"][:1].isupper():
                family["name"] = family_name
            family["models"].append(group)
        ordered = sorted(families.values(), key=lambda item: item["name"].casefold())
        for family in ordered:
            family["models"].sort(
                key=lambda item: (item["model_name"].casefold(), item["provider"])
            )
        return ordered

    @staticmethod
    def _empty_capability_values():
        """Return empty capability columns for an invalid preset profile."""
        return {
            "vision": False,
            "video": False,
            "audio": False,
            "tool_call": "no",
            "reasoning": False,
            "translation": False,
            "moe": 0,
            "speculative": "",
        }

    def _capability_values(self, capabilities):
        """Return normalized capability columns for one preset profile."""
        modalities = ModelProviderService._display_field(capabilities, "modalities")
        chat_caps = ModelProviderService._display_field(
            capabilities, "chat_template_caps"
        )
        languages = ModelProviderService._display_languages(capabilities)
        moe = ModelProviderService._display_moe(capabilities)
        speculative_type = ModelProviderService._display_speculative_type(
            capabilities
        )

        tool_calls = chat_caps.get("supports_tool_calls") is True
        tool_support = chat_caps.get("supports_tools")
        if tool_support is True:
            tool_call = "full"
        elif tool_calls:
            tool_call = "partial"
        else:
            tool_call = "no"

        return {
            "vision": modalities.get("vision") is True,
            "video": modalities.get("video") is True,
            "audio": modalities.get("audio") is True,
            "tool_call": tool_call,
            "reasoning": chat_caps.get("supports_reasoning_effort") is True,
            "translation": bool(languages),
            "moe": moe,
            "speculative": speculative_type or "",
        }

    @staticmethod
    def _split_parameter_key(parameter_key):
        """Split a stored provider::model key."""
        text = str(parameter_key or "")
        if "::" in text:
            provider, model_name = text.split("::", 1)
            return provider, model_name
        return "", text

    @staticmethod
    def _family_name(model_name):
        """Return the automatic family name from the model name prefix."""
        text = str(model_name or "").strip()
        if not text:
            return "Other"
        cut = len(text)
        for index, char in enumerate(text):
            if index == 0:
                continue
            if char in ("-", "_") or char.isdigit():
                cut = index
                break
        base = text[:cut] if cut < len(text) else text
        base = base.strip("-_ ").strip()
        if not base:
            base = text
        return base[:1].upper() + base[1:].casefold()

    @staticmethod
    def _profile_hash(profile_key):
        """Return the hash portion of a profile key."""
        text = str(profile_key or "")
        if "::" in text:
            return text.rsplit("::", 1)[1]
        return text

    @staticmethod
    def _profile_label(profile_key):
        """Return the mode label portion of a profile key."""
        text = str(profile_key or "")
        if "::" in text:
            return text.split("::", 1)[0]
        return text


maintenance_controller = MaintenanceController()
