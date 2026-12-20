# Custom MCP tool example: ffmpeg-mcp

---

| <a href="mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

This guide installs and configures [ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp)
as a **Custom** CairnMark MCP service. It exposes local FFmpeg operations through
MCP tools so a capable chat model can search, inspect, clip, concatenate, scale,
overlay, play, and extract frames from local media files.

This is a Custom CairnMark service. The instructions do not add it to OpenCode
or llama.cpp. The setup schema can be committed to the repository, but the
installed package, local virtual environment, private `services/mcp.json`
declaration, and `instance/tools.db` records are local data and must be
recreated after a fresh clone.

> **Security and scope:** ffmpeg-mcp can read and write local media files and
> invoke local FFmpeg/FFplay binaries. Enable only the subtools you need, use it
> with trusted prompts, and do not expose CairnMark or the MCP server on
> untrusted interfaces.

> **License note:** ffmpeg-mcp is MIT licensed upstream, which is compatible
> with CairnMark's preferred permissive-license dependency policy.

---

## 1. Prerequisites

### FFmpeg / FFplay

ffmpeg-mcp requires `ffmpeg` and `ffplay` to be installed and available on
`PATH`.

Check in PowerShell:

```powershell
ffmpeg -version
ffplay -version
```

If missing, install FFmpeg (full build recommended, includes `ffplay`) and
reopen PowerShell. On Windows, common options include winget, Chocolatey, or a
manual static build placed on `PATH`.

### uv and Python

The upstream project uses `uv` and declares `requires-python >=3.10`. On
Windows, prefer a stable Python 3.13 interpreter for the first install;
bleeding-edge interpreters (for example Python 3.15) may fail building
dependencies such as `pydantic-core`.

Check uv:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

If `uv` is missing:

```powershell
winget install --id=astral-sh.uv -e
```

Close and reopen PowerShell after installation.

---

## 2. Install ffmpeg-mcp in the in-app folder

Open PowerShell in the CairnMark repository root:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Clone the source into the in-app MCP folder:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Optional pre-warm (recommended, avoids first-probe timeout). This creates a
local `.venv` and installs dependencies:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

The command starts an MCP stdio server and waits for a client. After it starts
without dependency errors, press `Ctrl+C`.

> If you omit `--python 3.13`, uv may pick a newer installed interpreter. If
> dependency builds fail, rerun with `--python 3.13` or another compatible
> Python 3.10–3.13 interpreter.

---

## 3. Setup schema

The committed schema is `static/tool-setup-ffmpeg-mcp.json`. It is empty (`{}`)
because ffmpeg-mcp has no CairnMark setup-form fields; it uses local FFmpeg
binaries from `PATH`.

---

## 4. Add the Custom service

Open **Home**, select the tool icon below the chat input, and add/configure the
Custom MCP service manually.

| Field | Value |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (use `120000` for first run if not pre-warmed) |
| Command | Value printed as `$Uv` (for example `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON array: `["--directory","E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Leave endpoint, username, and password empty.

Equivalent `services/mcp.json` declaration:

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\ffmpeg-mcp",
    "run",
    "--python",
    "3.13",
    "ffmpeg-mcp"
  ],
  "timeout_ms": 60000
}
```

Adjust the command and directory to your local absolute paths. If you have a
dedicated compatible Python path, you can replace `3.13` with the absolute path
to that interpreter.

After saving:

1. Enable the Custom `ffmpeg-mcp` parent switch.
2. Expand it and enable only the subtools you need.
3. Select **Save** in MCP settings.
4. Right-click the tool icon, enable global tool use, and save.
5. Use **Refresh** only after upgrading ffmpeg-mcp to a version that changes
   tool names or schemas.

---

## 5. Available tools

Upstream ffmpeg-mcp currently exposes these tools:

| Tool | Purpose |
| --- | --- |
| `find_video_path` | Recursively search a directory for a video file by full or partial name |
| `get_video_info` | Return video metadata such as duration, fps, codec, width, height |
| `clip_video` | Trim a video by start/end time or duration |
| `concat_videos` | Concatenate videos; may use fast mode when formats are compatible |
| `play_video` | Play video/audio via `ffplay` |
| `overlay_video` | Overlay one video on another with position/offset |
| `scale_video` | Scale video; `-2` can preserve aspect ratio |
| `extract_frames_from_video` | Extract frames as PNG/JPG/WEBP at a chosen interval |

> The upstream README notes macOS support. On Windows, the tools can still work
> when `ffmpeg`/`ffplay` are installed and accessible, but verify behavior in
> your environment before relying on it for important workflows.

---

## 6. Test examples

Use these after the service is reachable and the required subtools are enabled.
Ask the model to name the exact tools it called.

### A. Find and inspect a video

> Find a video named `sample.mp4` under `D:\Media` (or my chosen folder), then
> inspect it and report duration, resolution, fps, and codec. List the exact MCP
> tools you called.
> 
> <img src="./tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Expected result:** `find_video_path` then `get_video_info`, with a clear path
and metadata summary. If multiple files match, the model should report which one
it selected.

### B. Clip a segment

> Use ffmpeg-mcp to clip `D:\Media\input.mp4` from 00:00:10 to 00:00:25 and
> return the output file path. Tell me which tool you used and the parameters
> you passed.

**Expected result:** `clip_video` call with start/end or duration; the returned
output path should be reported exactly.

### C. Extract frames

> Extract one frame per second from `D:\Media\input.mp4` into
> `D:\Media\frames`, as JPG, maximum 10 frames. Report the output folder and the
> tool call details.

**Expected result:** `extract_frames_from_video` with `fps=1`, `format=1` (JPG),
`total_frames=10`. Confirm the output folder exists after the run.

### D. Scale and concatenate

> Scale `D:\Media\a.mp4` to width 1280 while preserving aspect ratio, then
> concatenate the scaled output with `D:\Media\b.mp4` into
> `D:\Media\joined.mp4`. List each tool call in order.

**Expected result:** `scale_video` followed by `concat_videos`. If the inputs are
incompatible for fast concat, the model should report the tool result/error
without guessing.

### E. Safe edge-case test

> Try to play `D:\Media\missing-file.mp4` with ffmpeg-mcp. If it fails, report
> the error clearly and do not fabricate playback results.

**Expected result:** a clear tool error or not-found result. No invented media
output.

---

## 7. Troubleshooting

- **`MCP service is not accessible` / first probe timeout:** pre-warm with
  `uv --directory ... run --python 3.13 ffmpeg-mcp`, then press `Ctrl+C` after
  startup. Increase timeout to `120000` ms.
- **Dependency build fails on Python 3.15+:** rerun with a compatible interpreter,
  e.g. `--python 3.13`. Remove the broken `.venv` before retrying.
- **`ffmpeg` or `ffplay` not found:** install FFmpeg and ensure both binaries are
  on `PATH`. Reopen CairnMark after changing PATH.
- **File not found / wrong output:** use absolute paths in prompts. Confirm the
  model searched the intended directory.
- **`play_video` opens no window or fails on remote/headless session:** FFplay
  requires a local GUI-capable session.
- **Tool list changed after upgrade:** open MCP settings and use **Refresh**.
- **Firewall prompt:** allow the local `uv.exe`/Python executable as needed.
  The MCP server itself runs over stdio; uv may need outbound access only during
  dependency installation.

---

## 8. Files to commit and files to keep local

Commit reusable integration files:

- `static/tool-setup-ffmpeg-mcp.json`
- `manual/mcp-tools-example-ffmpeg.md`
- any navigation/index links you add for this manual

Keep local/runtime data out of Git unless intentionally vendoring:

| Location | Reason |
| --- | --- |
| `mcp_tools/ffmpeg-mcp/` | cloned source and local `.venv`/build artifacts |
| `services/mcp.json` | machine-specific absolute commands and arguments |
| `instance/tools.db` | local switches, cached tool definitions, and settings |

For global MCP behavior, return to **[MCP tool handling](./mcp-tools.md)**.
