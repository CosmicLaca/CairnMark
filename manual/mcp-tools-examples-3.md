# Custom MCP tool example: Time

---

| <a href="mcp-tools-examples-3.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-examples-3.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="FR/mcp-tools-examples-3.md"><img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools-examples-3.md"><img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools-examples-3.md"><img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools-examples-3.md"><img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-examples-3.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

The official [Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time) is installed and configured directly in CairnMark. It returns the current time in an IANA timezone and converts a time between two IANA timezones. It needs no API key or external account. Its two tools add a small prompt cost.

It is a **Custom** CairnMark service and is not added to OpenCode or llama.cpp. The uv cache and the private `services/mcp.json` are local data. A fresh clone of the repository requires them to be recreated.

---

## 1. Prepare CairnMark

The normal CairnMark installation comes first. PowerShell opens in the repository root, and the absolute project path is kept for the following commands:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

The service is added through **Add new custom MCP service**, under the tool icon below the chat input on **Home**. After the service is accepted:

1. Its Custom parent switch is enabled.
2. The service is expanded and `get_current_time` and `convert_time` are enabled.
3. **Save** in MCP settings stores the setup.
4. A right click on the tool icon enables global tool use, followed by a save.

**Command** takes an absolute executable path and **Args** a valid JSON array.

---

## 2. Install Python and uv

The Time server uses Python and the `uvx` runner supplied by uv. Check of the current installations:

```powershell
py --version
uv --version
uvx --version
```

A missing uv or uvx is installed with Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell is closed and reopened after installation, the repository root is opened again, and `$ProjectRoot` is recreated. The absolute runner path:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. Prepare the application-local Time server

The local package cache is created under `mcp_tools/time` and the server pre-downloaded:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

The last command starts the stdio MCP server and waits for a client. `Ctrl+C` stops it after the download finishes and the server starts. The cached installation stays.

The one-line JSON value for the **Args** field of CairnMark:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

The complete output line, including the opening and closing square brackets, is copied. The form accepts only a JSON array of strings, so `$TimeArgs`, `$TimeCache`, and other PowerShell variable names are not valid entries.

For a CairnMark installation at `E:\!Works\AI\!Applications\ClairnMark`, **Args** contains:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

The example uses forward slashes, which avoid JSON escaping of Windows backslashes. The generated PowerShell output can contain escaped backslashes, which are also valid JSON.

The server is not installed into the main virtual environment of CairnMark. Package and environment stay in `mcp_tools/time/cache`.

---

## 4. Add the Custom service

| Field | Value |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Value printed as `$Uvx` |
| Args | Complete one-line JSON printed by the command in section 3 |

Endpoint, username, and password stay empty. The `--offline` argument makes normal launches use the application-local cache and skips the PyPI check.

`--local-timezone` is not part of **Args**. After the name `Time` is entered, the **Local IANA timezone** dropdown appears below the connection fields. Its default is `Europe/Budapest`. CairnMark appends the saved option and value when starting the server, equivalent to `--local-timezone=Europe/Budapest`. The value is an IANA timezone name such as `Europe/Budapest`, `America/New_York`, or `Asia/Tokyo`, and no abbreviation such as `CET` or `EST`.

The local timezone defines what an unqualified "now" means. `get_current_time` still accepts any valid IANA timezone in a request.

---

## 5. Test prompts

Current-time test:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="./tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Conversion test:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="./tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

Local-timezone test:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="./tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

With **Local IANA timezone** changed to `America/New_York` and the service saved, the local-timezone test returns the new timezone. The base **Args** field stays unchanged.

---

## 6. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `spawn ... ENOENT` | **Command** is not the absolute path printed as `$Uvx`. |
| **Args must be a JSON array of strings** | The field contains a PowerShell variable, command, plain path, or malformed JSON. The full one-line array from section 3 is pasted, and every item uses double quotes. |
| Offline uv error | The cache is incomplete. `--offline` is removed temporarily, the service started once successfully, and the argument restored. The temporary online **Args** value begins with `"--isolated"`. |
| Timezone error | The setup value is not a valid IANA timezone name. Names such as `Europe/Budapest` are valid, display names and abbreviations are not. |
| Unexpected time difference | Timezone offsets change with daylight-saving rules. The tool result applies, not a fixed difference between two locations. |

---

## 7. Updating the local installation

The cache is refreshed by rerunning the online command with `--refresh`, followed by `Ctrl+C` after startup:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

After an update, **Refresh** in MCP settings reloads the tool list. Newly added or renamed tools are reviewed before they are enabled.

For global switches, execution limits, service status, refresh behavior, and general troubleshooting, see **[MCP tool handling](./mcp-tools.md)**. The Wikipedia and Yahoo Finance examples are in **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.
