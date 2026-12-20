# Custom MCP tool examples: Windows OS diagnostics

---

| <a href="mcp-tools-examples-os.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-examples-os.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-examples-os.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

This guide installs and configures two read-only Windows diagnostics MCP
servers directly in CairnMark:

- **mcp-os-doctor** for Windows event logs, services, processes, boot history,
  GPU/DirectX information, and optional hardware sensor monitoring; and
- **windows-mcp-server** for system, uptime, drive, memory, CPU, GPU, network,
  and top-process information.

Both are **Custom** CairnMark services. The instructions do not add them to
OpenCode or llama.cpp. Their setup schemas are committed to the repository, but
their installed files, private `services/mcp.json` declarations, and
`instance/tools.db` records are local data and must be recreated after a fresh
clone.

> **Security and scope:** both tools are intended for local, read-only
> diagnostics. Do not expose CairnMark or these MCP servers on untrusted
> interfaces. Review each tool's source and license before enabling it.

> **License note:** both upstream projects currently ship a GPL-3.0 license
> file. CairnMark prefers permissive dependencies; confirm the GPL-3.0 license
> is acceptable for your use before keeping these tools in your local
> installation. `windows-mcp-server` also contains an MIT footer text in its
> README, but its `LICENSE.md` is GPL-3.0; treat it as GPL-3.0 unless the
> upstream author clarifies otherwise.

---

## 1. Prepare CairnMark

Complete the normal CairnMark installation first. Open PowerShell in the
repository root and keep the absolute project path:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Open **Home**, select the tool icon below the chat input, and use **Add new
custom MCP service** (or the equivalent manual setup you use). After a service
is accepted:

1. enable its Custom parent switch;
2. expand it and enable the required subtools;
3. select **Save** in MCP settings;
4. right-click the tool icon, enable global tool use, and save; and
5. use **Refresh** only after installing a version that changes its tool list.

Use absolute executable/script paths and a valid JSON array in **Args**.

---

## 2. mcp-os-doctor

### Features and source

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) is a read-only .NET
MCP server for Windows diagnostics. It exposes tools such as:

| Tool | Purpose |
| --- | --- |
| `get_capabilities` | Reports available tools, platform, elevation status, and parameter hints |
| `query_system_log` | Searches Windows Event Log entries by time, severity, source, and keywords |
| `list_log_sources` | Lists available event log sources |
| `get_service_status` | Queries Windows services by name, pattern, or status |
| `list_top_processes` | Lists top processes by CPU or memory usage |
| `get_system_info` | Returns hardware and OS snapshot information |
| `get_boot_history` | Reports boot, shutdown, crash, and sleep/wake events |
| `get_gpu_info` | Reports NVIDIA GPU info via `nvidia-smi` when available |
| `get_directx_info` | Reports DirectX/display/sound info via `dxdiag` when available |
| `start_sensor_monitoring` | Starts background hardware sensor polling |
| `stop_sensor_monitoring` | Stops sensor monitoring; collected data remains available |
| `get_sensor_data` | Retrieves collected sensor statistics |

Optional dependencies: `nvidia-smi` for GPU details, `dxdiag` for DirectX
details, and Administrator privileges for full sensor/event-log coverage. The
server is Windows-only and runs over stdio.

### Install the release binary

Download the official Windows x64 release and extract it into the in-app MCP
folder:

```powershell
$OsDoctorRoot = Join-Path $ProjectRoot "mcp_tools\mcp-os-doctor"
New-Item -ItemType Directory -Path $OsDoctorRoot -Force | Out-Null

$ZipPath = Join-Path $OsDoctorRoot "McpOsDoctor-v1.0.0-win-x64.zip"
Invoke-WebRequest `
  -Uri "https://github.com/brenordv/mcp-os-doctor/releases/download/v1.0.0/McpOsDoctor-v1.0.0-win-x64.zip" `
  -OutFile $ZipPath

Expand-Archive -Path $ZipPath -DestinationPath $OsDoctorRoot -Force
Remove-Item $ZipPath

$OsDoctorCommand = (Resolve-Path (Join-Path $OsDoctorRoot "McpOsDoctor.Server.exe")).Path
$OsDoctorCommand
Test-Path $OsDoctorCommand
```

The final check must return `True`. No .NET SDK is required for the prebuilt
self-contained release.

### Setup schema

The committed schema is `static/tool-setup-mcp-os-doctor.json`. It is empty
(`{}`) because the server has no configurable setup fields.

### Add the Custom service

| Field | Value |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Value printed as `$OsDoctorCommand` |
| Args | `[]` |

Leave endpoint, username, and password empty.

Equivalent `services/mcp.json` declaration:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

### mcp-os-doctor test prompts

> What diagnostic capabilities does the OS doctor MCP have available right now?
> Call `get_capabilities` and summarize the platform, elevation status, and the
> tools I can use.
> 
> <img src="./tools/tool-osdoctor-01.jpg" width="90%" alt="Os Doctor MCP">

> Show me a quick system health snapshot: operating system, hostname, uptime,
> top 5 processes by memory, and any recent Critical or Error system log
> entries from the last 24 hours. List every tool you called.

> Check the Windows Update service and the Windows Time service. Report whether
> they are running, their startup type if available, and any recent related log
> entries.

> Has my computer had unexpected shutdowns, crashes, or recent boot problems?
> Inspect boot history and relevant system event logs, then summarize the
> findings with timestamps.

> If an NVIDIA GPU is present, report GPU model, driver, VRAM usage,
> temperature, and utilization. If not present, report that clearly. Also
> summarize DirectX/display adapter information if available.
> 
> <img src="./tools/tool-osdoctor-02.jpg" width="90%" alt="Os Doctor MCP">

### mcp-os-doctor troubleshooting

- If the service is offline, verify **Command** points to the absolute path of
  `McpOsDoctor.Server.exe`.
- Some event log sources and full sensor data may require Administrator
  privileges. If needed, run the server elevated (for example via `gsudo`) and
  update the Custom command accordingly.
- `get_gpu_info` depends on `nvidia-smi`; `get_directx_info` depends on
  `dxdiag`. Missing tools are expected on systems without those components.
- Sensor monitoring is stateful during server runtime; collected data is
  persisted by the server under `%TEMP%/mcp-os-doctor/`.
- If the tool list changes after upgrading, use **Refresh** in MCP settings.

---

## 3. windows-mcp-server

### Features and source

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) is a
small Python MCP server exposing Windows system information tools:

| Tool | Purpose |
| --- | --- |
| `Windows-system-info` | OS, release, version, architecture, hostname |
| `Windows-last-boot-time` | Last boot timestamp |
| `Windows-uptime` | Uptime since last boot |
| `Windows-drives` | Available drive letters |
| `Windows-drive-status` | Used/free space for one drive |
| `Windows-drives-status-simple` | Used/free space for comma-separated drives |
| `Windows-memory-info` | Total, available, and used RAM |
| `Windows-network-info` | IPv4 addresses per interface |
| `Windows-cpu-info` | CPU model, logical count, frequency |
| `Windows-gpu-info` | GPU names and driver versions |
| `Windows-top-processes-by-memory` | Top processes by memory usage |
| `Windows-top-processes-by-cpu` | Top processes by CPU usage |

It is lightweight and useful for quick machine snapshots, but it does not
provide event logs, service control/status queries, boot-crash history, or
sensor monitoring like mcp-os-doctor.

### Install the source

Clone or copy the source into the in-app MCP folder:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

The project requires Python 3.13+ and declares dependencies in
`pyproject.toml` (`mcp[cli]`, `psutil`, `pydantic`). The simplest way to run it
from CairnMark is with `uv`, which can resolve dependencies on first run.

Check uv:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

If `uv` is missing, install it and reopen PowerShell:

```powershell
winget install --id=astral-sh.uv -e
```

> The first start may download Python packages. If your environment has no
> Internet access, preinstall dependencies into the project environment before
> adding the service.

### Setup schema

The committed schema is `static/tool-setup-windows-mcp-server.json`. It is
empty (`{}`) because the server has no configurable setup fields.

### Add the Custom service

| Field | Value |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Value printed as `$Uv` (for example `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON array: `["--directory","E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Leave endpoint, username, and password empty.

Equivalent `services/mcp.json` declaration:

```json
"windows-mcp-server": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\windows-mcp-server",
    "run",
    "mcp",
    "run",
    "main.py"
  ],
  "timeout_ms": 60000
}
```

Adjust the command and directory to your local absolute paths.

### windows-mcp-server test prompts

> Give me a compact Windows system snapshot: OS version, hostname, uptime, CPU, GPU,
> total/used RAM, and all drive letters. List the exact MCP tools you called.
> 
> <img src="./tools/tool-wmcp-01.jpg" width="90%" alt="Windows MCP">

> Check drive C: free space, memory usage, and the top 5 processes by memory.
> Present the result as a short Markdown report.

> Which interfaces have IPv4 addresses on this machine, and what are the top 3
> CPU-consuming processes right now? If a tool returns structured data, summarize
> it clearly.

> Show GPU information and drive status for all drives reported by the drives
> tool. If any drive cannot be queried, report it without guessing.
> 
> <img src="./tools/tool-wmcp-02.jpg" width="90%" alt="Windows MCP">

### windows-mcp-server troubleshooting

- `ENOENT` or offline status usually means **Command** is not the absolute path
  to `uv.exe`, or the `--directory` path is wrong.
- First startup can be slow while `uv` resolves dependencies. Increase timeout
  to `120000` ms if needed.
- If dependency download fails, run the command manually in PowerShell to see
  the full error:

  ```powershell
  uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
  ```

  Press `Ctrl+C` after it starts.
- The server reports local system information; do not expose it to untrusted
  clients.
- If the upstream tool names change after an update, use **Refresh** in MCP
  settings and re-enable only the needed subtools.

---

## 4. Choosing between the two tools

| Need | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Quick system/drive/memory/CPU snapshot | Yes | Yes |
| Windows Event Log queries | Yes | No |
| Windows service status | Yes | No |
| Boot/shutdown/crash history | Yes | No |
| GPU/DirectX diagnostics | Yes (nvidia-smi/dxdiag dependent) | GPU names/drivers only |
| Hardware sensor monitoring | Yes | No |
| Simple Python/uv deployment | No (.NET binary) | Yes |
| Best for deep troubleshooting | Yes | Basic snapshot only |

For normal chat, enable only the tool you need. Enable both when comparing
coverage or when you want a quick snapshot plus deep Windows diagnostics.

---

## 5. Test examples for both tools

Use these after both Custom services are enabled and their required subtools are
selected. In CairnMark, prefer asking the model to name the exact tools it
called.

### A. Capability and snapshot comparison

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Expected result:** the model clearly separates `custom::mcp-os-doctor::*`
and `custom::windows-mcp-server::*` calls, reports overlapping system facts,
and notes any differences in format or detail.

### B. Process and resource pressure check

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Expected result:** two independent process snapshots with clear attribution.
Small differences are normal because CPU sampling is time-sensitive.

### C. Deep Windows troubleshooting (mcp-os-doctor focused)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Expected result:** mcp-os-doctor tool calls only; timestamps, service
states, and log-derived evidence. The model should avoid guessing when a log
source or permission is unavailable.

### D. Quick local inventory (windows-mcp-server focused)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Expected result:** windows-mcp-server tool calls only; a compact report with
drive, memory, network, and process details.

### E. Safe negative/edge-case test

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Expected result:** mcp-os-doctor should report unavailable dependencies
(`nvidia-smi`, elevation, sensor support) clearly; windows-mcp-server should
not be used to invent sensor readings.

---

## 6. Files to commit and files to keep local

Commit reusable integration files:

- `static/tool-setup-mcp-os-doctor.json`
- `static/tool-setup-windows-mcp-server.json`
- `manual/mcp-tool-os.md`
- any navigation/index links you add for this manual

Keep local/runtime data out of Git unless intentionally vendoring:

| Location | Reason |
| --- | --- |
| `mcp_tools/mcp-os-doctor/` | downloaded release binaries or local build output |
| `mcp_tools/windows-mcp-server/` | cloned source and any local uv/venv artifacts |
| `services/mcp.json` | machine-specific absolute commands and arguments |
| `instance/tools.db` | local switches, cached tool definitions, and settings |

For global MCP behavior, return to **[MCP tool handling](./mcp-tools.md)**.
