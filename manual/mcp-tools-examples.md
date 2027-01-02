# Custom MCP tool examples

---

| <a href="mcp-tools-examples.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-examples.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/mcp-tools-examples.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools-examples.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools-examples.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools-examples.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/mcp-tools-examples.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/mcp-tools-examples.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="DA/mcp-tools-examples.md"><img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-examples.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

This guide configures four MCP services directly in CairnMark:

- the included Python weather example
- the included Python stock-information example
- a locally installed AntV Chart MCP server
- a locally installed LibreOffice MCP server

All four are **Custom** CairnMark services. They need no llama.cpp MCP configuration, and no tools are configured inside llama.cpp.

The MCP database, saved switches, credentials, installed Node packages, and private `services/mcp.json` are local data. Each installation adds the services through the application and saves its own settings.

---

## 1. Prepare CairnMark

The normal CairnMark installation comes first. The commands assume a PowerShell terminal opened in the repository root:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

The main Python environment already supplies the MCP Python package used by `weather_server.py` and `stock_server.py`. These two examples need no separate virtual environments.

**Add new custom MCP service** is under the tool icon below the chat input on **Home**. A local stdio service takes these fields:

| Field | Purpose |
| --- | --- |
| Name | Unique service name shown in CairnMark |
| Timeout (ms) | Maximum startup, discovery, and call duration |
| Command | Absolute path to Python, Node.js, or another executable |
| Args (JSON array) | JSON array containing the server script and arguments |

The endpoint, username, and password fields are present by default. The four stdio servers do not use endpoint and username, so the endpoint stays empty. The stock example uses the password field for its API key.

**Add tool** starts the command, performs MCP discovery, and adds the service only when it is reachable. Afterwards:

1. The Custom parent service is enabled.
2. The service is expanded and only the required subtools are enabled.
3. **Save** in MCP settings stores the setup.
4. A right click on the tool icon enables global tool use, followed by a save of the global settings.

For document workflows, a useful starting configuration is 15 tool-call rounds, 30 total calls, and two consecutive failures. Short weather and stock requests normally need one or two calls.

---

## 2. Weather example

### What it uses

`mcp_tools/weather_server.py` is a local Python stdio MCP server. It contacts the public Open-Meteo geocoding and forecast APIs over HTTPS. It needs internet access and no API key.

| Tool | Purpose |
| --- | --- |
| `get_current_weather` | Current conditions for a named location |
| `get_weather_forecast` | A one-to-seven-day daily forecast |

Current weather supports Celsius or Fahrenheit and the wind-speed units `kmh`, `mph`, `ms`, and `kn`. Forecast requests support one through seven days.

### Verify the files

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Both commands return `True`. No further package installation is needed after the normal CairnMark requirements.

### Add the Custom service

| Field | Value |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

PowerShell generates the exact local values:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

The first output goes into **Command**, the JSON array into **Args**. Endpoint, username, and password stay empty. **Add tool** adds the service. Both weather subtools are enabled and the setup is saved.

### Test prompts

> Use the Weather tool to report the current weather in Budapest, Hungary.
> Include observation time, temperature, apparent temperature, humidity,
> precipitation, wind speed, and source.
> 
> <img src="./tools/mcp-weather.jpg" width="80%" alt="CairnMark chat workspace">

> Use the Weather forecast tool for a five-day forecast for London, United
> Kingdom. Return a Markdown table with date, conditions, minimum and maximum
> temperature, and maximum precipitation probability.
> 
> <img src="./tools/mcp-weather-1.jpg" width="80%" alt="CairnMark chat workspace">

---

### Weather troubleshooting

| Problem | Cause and fix |
| --- | --- |
| Ambiguous place name | The country or region is added to the prompt. |
| `No location was found` | Open-Meteo geocoding returned no match. |
| Reachability error | Usually an internet, DNS, proxy, or firewall problem, not an MCP configuration problem. |
| Forecast error | The `days` value must be between 1 and 7. |

---

## 3. Stock-information example

### What it uses

`mcp_tools/stock_server.py` is a local Python stdio MCP server backed by Alpha Vantage. It requires internet access and an Alpha Vantage API key. The returned financial data is informational and is not investment advice.

| Tool | Purpose |
| --- | --- |
| `search_stock_symbols` | Finds equity, ETF, or mutual-fund ticker symbols |
| `get_stock_quote` | Retrieves the latest end-of-day quote available |
| `get_daily_stock_prices` | Retrieves one through 100 recent daily OHLCV rows |

The free API tier can return delayed or end-of-day data and can enforce request limits. CairnMark reports provider errors and invents no values.

### Verify the files

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### Add the Custom service

| Field | Value |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | The Alpha Vantage API key |

PowerShell generates the command and argument values:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Endpoint and username stay empty. The API key goes only into **Password**. CairnMark stores password fields encrypted and supplies the value to the server process. The key is not placed in the command, arguments, URL, or chat response.

**Add tool** adds the service. The parent service and the required stock subtools are enabled and the setup is saved.

### Test prompts

> Use the Stock tool to search for the ticker symbol of International Business
> Machines. Return symbol, company name, region, currency, and match score.

> Use the Stock tool to retrieve the latest available IBM quote. Include the
> trading date, open, high, low, price, previous close, change, change percent,
> volume, data freshness, and source.
> 
> <img src="./tools/mcp-stock.jpg" width="80%" alt="CairnMark chat workspace">

> Use the Stock tool to retrieve the ten most recent daily prices for MSFT and
> present date, open, high, low, close, and volume in a table.

### Stock troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `An Alpha Vantage API key is required` | The password field is empty or was not saved. |
| Provider `Information` or `Note` responses | Usually an API limit. |
| Uncertain ticker | A symbol search before the quote request resolves it. |
| API key in the endpoint or prompt | The key belongs only in **Password**. |

---

## 4. AntV Chart MCP

### Install locally

A pinned package manifest is stored in `mcp_tools/antv-chart`. The `node_modules` folder is local installation data. Node.js 18 or newer is required.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

The final command returns `True`. The manifest pins `@antv/mcp-server-chart` to version `0.9.10`.

### Add the Custom service

| Field | Value |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Absolute path returned by `(Get-Command node).Source` |
| Args | Chart server path followed by `--transport`, `stdio` |

PowerShell generates values for the form:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Endpoint, username, and password stay empty. **Add tool** adds the service. The parent service and only the planned chart generators are enabled.

### Test prompts

> Use AntV Chart to create a line chart of monthly revenue: January 12000,
> February 14500, March 13200, April 17800, May 19300, June 22100. Title it
> “First Half Revenue”, label the Y axis “USD”, and return the generated chart.
> 
> <img src="./tools/mcp-antv.jpg" width="82%" alt="CairnMark chat workspace">

> Use AntV Chart to create a dual-axis chart. Months: Jan, Feb, Mar, Apr, May.
> Sales: 120, 150, 135, 180, 210. Profit-margin percentages: 12, 15, 14, 18, 21. 
> Use columns for sales and a line for profit margin.
> 
> <img src="./tools/mcp-antv-1.jpg" width="82%" alt="CairnMark chat workspace">

### Chart responses and downloads

The MCP process runs locally, and a chart result can be hosted at an external image URL. CairnMark checks the MIME type of the response. When the URL returns an image, with or without a filename extension, the assistant bubble shows an image preview, a reverse-image-search action, and a download button.

When the remote host later expires or blocks the URL, a saved chat keeps the link while the image is gone. Important chart images are downloaded while they are accessible.

### AntV troubleshooting

| Problem | Cause and fix |
| --- | --- |
| **Add tool** fails | The absolute Node path and the `build/index.js` path need verification. |
| Missing `node_modules` | `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` runs again after a fresh clone or a deleted `node_modules` directory. |
| A hyperlink appears instead of an image | The URL did not return an image MIME type or could not be reached. |
| The model picks the wrong chart type | Only the chart subtools needed for the prompt are enabled. |

---

## 5. LibreOffice MCP

### Requirements and local files

LibreOffice is installed locally first. The integration uses the bundled Python of LibreOffice, because that interpreter includes the required UNO bridge.

The local integration consists of:

- `mcp_tools/libreoffice_server.py`, the CairnMark launcher
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, the MCP server
- `mcp_tools/lo-profile-custom/`, generated local profile data
- `Generated-documents/`, generated document output

Profile and generated documents are local data. The included LibreOffice MCP server is Apache-2.0 licensed. No Docker container and no separate Python package installation are required.

The following commands verify the installation and locate the bundled Python of LibreOffice. The path is a common Windows location and changes when LibreOffice is installed elsewhere:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

All three checks return `True`.

### Add the Custom service

| Field | Value |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Absolute path to `program/python.exe` of LibreOffice |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

PowerShell generates the argument value:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Endpoint, username, and password stay empty. **Add tool** adds the service. Writer document generation requires at least these subtools:

- `lo_new`
- `writer_append`
- `writer_insert_table`, for tables
- `writer_list_styles` and `writer_set_paragraph`, for paragraph styles
- `lo_save`
- `lo_close`

Calc, Impress, Draw, conversion, image, and document-reading tools are enabled only when a prompt needs them.

### Stateful document workflows

`lo_new` or `lo_open` returns a document ID. CairnMark keeps the Custom stdio MCP process alive for the complete assistant tool loop, so the same ID stays valid for append, table, save, and close calls. The session closes after the assistant response. A prompt therefore creates, edits, saves, and closes the document within one response.

The recommended 15 rounds and 30 total calls allow a longer Writer workflow. When execution stops before `lo_save`, the global limits, the consecutive-failure setting, and the tool-call transcript of the assistant show the cause.

### Output, collision-safe names, and downloads

Relative save names are written inside `Generated-documents`. The launcher restricts LibreOffice file access to that output directory.

LibreOffice save-as never overwrites an existing target. The first save keeps the requested name. When the name exists, the server appends the local date and time down to seconds:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

A second collision within the same second receives an additional numeric suffix. The tool result returns the actual path. CairnMark shows that filename in the assistant bubble as a document card with a download arrow.

Document cards are restored when an active chat is reloaded, a saved conversation is resumed, or a CairnMark chat export is imported, as long as the referenced file exists inside `Generated-documents`. Chat JSON does not embed the document bytes. Moving a conversation to another installation requires copying `Generated-documents` separately.

### Writer test prompt

> Use LibreOffice tools to create a professionally formatted Writer document
> about renewable energy. Add the title “Renewable Energy Outlook 2035” using a
> title or heading style. Write substantial sections about solar power, wind
> energy, and energy storage. Insert a table with columns Technology, Typical
> Efficiency, Main Advantage, Main Challenge, and Outlook. Add a conclusion.
> Save the document as `renewable-energy-outlook-2035.docx`, then close it.
> 
> <img src="./tools/mcp-libre.jpg" width="80%" alt="CairnMark chat workspace">

The server supports paragraph styles and structured tables. Its `writer_insert_table` tool exposes no granular cell background colors and no bold formatting of individual cells. The model reports unsupported styling and does not claim it was applied.

### LibreOffice troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `unknown doc_id` | An older CairnMark process did not retain the Custom MCP session. CairnMark is restarted after the update and the complete prompt is repeated. |
| No document card | `lo_save` did not complete, the returned path is outside `Generated-documents`, or the file was moved or deleted. |
| Timestamped filename | Expected when the requested target already exists. |
| Port or profile conflict | Another integration uses the same LibreOffice profile. The CairnMark launcher uses its own named pipe and the `lo-profile-custom` directory. |
| LibreOffice installed outside `C:\Program Files\LibreOffice` | The actual `program/python.exe` is the Custom service command, and the `LO_MCP_SOFFICE` default in `mcp_tools/libreoffice_server.py` is updated when needed. |

---

## 6. General troubleshooting

| Problem | Cause and fix |
| --- | --- |
| The service is rejected by **Add tool** | The command path must be absolute. **Args** must be a valid JSON array of strings, not a PowerShell array or a plain command line. JSON paths use forward slashes or escaped backslashes. The `Test-Path` commands check the executable and the server entry point. A slow LibreOffice startup needs a longer timeout. |
| The service is online but the model does not use it | Global tool use, the Custom parent switch, and the individual subtool switch must all be enabled. **Refresh** applies after installing a different package version or changing exposed tools. The test prompt names the tool explicitly. |
| Raw tool-call text appears in the assistant response | The model needs reliable tool-call support. CairnMark recovers supported llama.cpp raw-call templates, including multiline Writer text. Execution still stops at the configured round, total-call, or failure limit. |
| A saved or imported chat has no download | Document cards are reconstructed from verified LibreOffice save results. The referenced file must exist in `Generated-documents`. The conversation record is no backup of the document. |

For the global switch, execution policy, service states, and refresh behavior, see **[MCP tool handling](./mcp-tools.md)**. SearXNG has its own **[local SearXNG setup guide](./tool-setup.md)**.
