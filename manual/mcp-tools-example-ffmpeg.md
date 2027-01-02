# Custom MCP tool example: ffmpeg-mcp

---

| <a href="mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="DA/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) is installed and configured as a **Custom** CairnMark MCP service. It exposes local FFmpeg operations as MCP tools. A capable chat model can then search, inspect, clip, concatenate, scale, overlay, play, and extract frames from local media files.

The service is added to CairnMark only, not to OpenCode or llama.cpp. The installed package, the local virtual environment, and the private `services/mcp.json` declaration are local data. A fresh clone of the repository requires them to be recreated.

> **Security and scope:** ffmpeg-mcp reads and writes local media files and invokes local FFmpeg/FFplay binaries. Only the required subtools should be enabled, with trusted prompts. CairnMark and the MCP server must not be exposed on untrusted interfaces.

> **License note:** ffmpeg-mcp is MIT licensed upstream, which is compatible with the permissive-license dependency policy of CairnMark.

---

## 1. Prerequisites

### FFmpeg / FFplay

ffmpeg-mcp requires `ffmpeg` and `ffplay` on `PATH`. PowerShell check:

```powershell
ffmpeg -version
ffplay -version
```

A missing installation is resolved by installing FFmpeg (the full build includes `ffplay`) and reopening PowerShell. On Windows, common options are winget, Chocolatey, or a manual static build placed on `PATH`.

### uv and Python

The upstream project uses `uv` and declares `requires-python >=3.10`. On Windows, a stable Python 3.13 interpreter is preferred for the first install. Bleeding-edge interpreters (for example Python 3.15) can fail to build dependencies such as `pydantic-core`.

uv check:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Installation of a missing `uv`:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell is closed and reopened after installation.

---

## 2. Install ffmpeg-mcp in the in-app folder

PowerShell opens in the CairnMark repository root:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

The source is cloned into the in-app MCP folder:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

An optional pre-warm creates a local `.venv`, installs the dependencies, and avoids a timeout on the first probe:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

The command starts an MCP stdio server that waits for a client. `Ctrl+C` stops it after it started without dependency errors.

> Without `--python 3.13`, uv can pick a newer installed interpreter. When dependency builds fail, `--python 3.13` or another compatible Python 3.10–3.13 interpreter resolves it.

---

## 3. Setup schema

ffmpeg-mcp has no CairnMark setup-form fields. It uses the local FFmpeg binaries from `PATH`.

---

## 4. Add the Custom service

The tool icon below the chat input on **Home** opens the MCP settings, where the Custom MCP service is added manually.

| Field | Value |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` for the first run without pre-warm) |
| Command | Value printed as `$Uv` (for example `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON array: `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Endpoint, username, and password stay empty.

Equivalent `services/mcp.json` declaration:

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp",
    "run",
    "--python",
    "3.13",
    "ffmpeg-mcp"
  ],
  "timeout_ms": 60000
}
```

Command and directory use the local absolute paths. A dedicated compatible Python can replace `3.13` through the absolute path of its interpreter.

After saving:

1. The Custom `ffmpeg-mcp` parent switch is enabled.
2. The service is expanded and only the required subtools are enabled.
3. **Save** in MCP settings stores the setup.
4. A right click on the tool icon enables global tool use, followed by a save.
5. **Refresh** applies only after an upgrade of ffmpeg-mcp that changes tool names or schemas.

---

## 5. Available tools

Upstream ffmpeg-mcp currently exposes these tools:

| Tool | Purpose |
| --- | --- |
| `find_video_path` | Recursively searches a directory for a video file by full or partial name |
| `get_video_info` | Returns video metadata such as duration, fps, codec, width, height |
| `clip_video` | Trims a video by start/end time or duration |
| `concat_videos` | Concatenates videos. Uses fast mode when the formats are compatible |
| `play_video` | Plays video/audio via `ffplay` |
| `overlay_video` | Overlays one video on another with position/offset |
| `scale_video` | Scales a video. `-2` preserves the aspect ratio |
| `extract_frames_from_video` | Extracts frames as PNG/JPG/WEBP at a chosen interval |

> The upstream README notes macOS support. On Windows, the tools can work when `ffmpeg`/`ffplay` are installed and accessible. The behavior needs verification in the target environment before use in important workflows.

---

## 6. Test examples

The tests apply after the service is reachable and the required subtools are enabled. Each prompt asks the model to name the exact tools it called.

### A. Find and inspect a video

> Find a video named `sample.mp4` under `D:\Media` (or my chosen folder), then
> inspect it and report duration, resolution, fps, and codec. List the exact MCP
> tools you called.
> 
> <img src="./tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Expected result:** `find_video_path` followed by `get_video_info`, with a clear path and metadata summary. With several matching files, the model reports which one it selected.

### B. Clip a segment

> Use ffmpeg-mcp to clip `D:\Media\input.mp4` from 00:00:10 to 00:00:25 and
> return the output file path. Tell me which tool you used and the parameters
> you passed.

**Expected result:** a `clip_video` call with start/end or duration. The output path is reported exactly.

### C. Extract frames

> Extract one frame per second from `D:\Media\input.mp4` into
> `D:\Media\frames`, as JPG, maximum 10 frames. Report the output folder and the
> tool call details.

**Expected result:** `extract_frames_from_video` with `fps=1`, `format=1` (JPG), `total_frames=10`. The output folder exists after the run.

### D. Scale and concatenate

> Scale `D:\Media\a.mp4` to width 1280 while preserving aspect ratio, then
> concatenate the scaled output with `D:\Media\b.mp4` into
> `D:\Media\joined.mp4`. List each tool call in order.

**Expected result:** `scale_video` followed by `concat_videos`. When the inputs are incompatible for fast concat, the model reports the tool result or error without guessing.

### E. Safe edge-case test

> Try to play `D:\Media\missing-file.mp4` with ffmpeg-mcp. If it fails, report
> the error clearly and do not fabricate playback results.

**Expected result:** a clear tool error or not-found result, without invented media output.

---

## 7. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `MCP service is not accessible` / first probe timeout | Pre-warming with `uv --directory ... run --python 3.13 ffmpeg-mcp`, followed by `Ctrl+C` after startup, resolves it. The timeout is increased to `120000` ms. |
| Dependency build fails on Python 3.15+ | A compatible interpreter, e.g. `--python 3.13`, is used. The broken `.venv` is removed before retrying. |
| `ffmpeg` or `ffplay` not found | Both binaries must be on `PATH`. CairnMark is reopened after a PATH change. |
| File not found / wrong output | Prompts use absolute paths. The model must have searched the intended directory. |
| `play_video` opens no window or fails on a remote/headless session | FFplay requires a local GUI-capable session. |
| Tool list changed after an upgrade | **Refresh** in MCP settings updates the list. |
| Firewall prompt | The local `uv.exe`/Python executable is allowed as needed. The MCP server itself runs over stdio. uv needs outbound access only during dependency installation. |

For global MCP behavior, see **[MCP tool handling](./mcp-tools.md)**.
