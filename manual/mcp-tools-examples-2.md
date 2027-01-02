# Custom MCP tool examples: Wikipedia and Yahoo Finance

---

| <a href="mcp-tools-examples-2.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-examples-2.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/mcp-tools-examples-2.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools-examples-2.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools-examples-2.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools-examples-2.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/mcp-tools-examples-2.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/mcp-tools-examples-2.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="DA/mcp-tools-examples-2.md"><img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-examples-2.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

This guide installs and configures three key-free MCP services directly in CairnMark:

- Wikipedia MCP: article search, summaries, sections, links, key facts, and related topics
- `yfmcp`: the feature-rich Yahoo Finance server
- `yahoo-finance-mcp-server`: a smaller alternative Yahoo Finance server

All three are **Custom** CairnMark services and are not added to OpenCode or llama.cpp. The installed packages, uv caches, and the private `services/mcp.json` are local data. A fresh clone of the repository requires them to be recreated.

Wikipedia needs no API key. Both finance servers use unofficial Yahoo Finance endpoints through `yfinance`. Yahoo's terms, availability, data delay, and request limits apply. The output is informational and is not financial advice.

---

## 1. Prepare CairnMark

The normal CairnMark installation comes first. PowerShell opens in the repository root, and the absolute project path is kept for the following commands:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Each server is added through **Add new custom MCP service**, under the tool icon below the chat input on **Home**. After a service is accepted:

1. Its Custom parent switch is enabled.
2. The service is expanded and the required subtools are enabled.
3. **Save** in MCP settings stores the setup.
4. A right click on the tool icon enables global tool use, followed by a save.
5. **Refresh** applies only after installing a version that changes the tool list.

The first discovery can take longer, because pipx or uv creates an isolated Python environment. **Command** takes an absolute executable path and **Args** a valid JSON array.

---

## 2. Wikipedia MCP

### Features and source

[Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) exposes Wikipedia search, full articles, summaries, sections, links, coordinates, key facts, and related topics. It supports multiple Wikipedia languages and optional response caching.

### Install Python and pipx

Wikipedia MCP is installed into `mcp_tools/wikipedia-mcp`, separate from the main virtual environment of CairnMark. It requires Python 3.11 or newer and pipx. Installation of a missing `pipx`:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

`ensurepath` can request a restart of PowerShell. The commands below use `py -m pipx` and work before the restarted shell finds `pipx.exe`.

An application-local pipx home is created and the server installed:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"

py -m pipx install wikipedia-mcp

$WikipediaCommand = (
    Resolve-Path (Join-Path $env:PIPX_BIN_DIR "wikipedia-mcp.exe")
).Path
$WikipediaCommand
Test-Path $WikipediaCommand
```

The final check returns `True`. The four `PIPX_*` variables stay set for `py -m pipx upgrade wikipedia-mcp` and for uninstalling the local copy.

### Add the Custom service

| Field | Value |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Value printed as `$WikipediaCommand` |
| Args | `[]` |

Endpoint, username, and password stay empty. `--language` and `--enable-cache` are not hard-coded in **Args**. The setup form provides:

- a language selector with English as the default
- an **Enable response cache** switch, on by default

CairnMark converts these two saved fields into the `--language` and `--enable-cache` arguments of the server. A language change requires only **Set up**, the language selection, and **Save**.

The upstream server publishes each operation under a short name and a second `wikipedia_`-prefixed alias. Both are equivalent public MCP tools. Only one set is enabled. The shorter names are easier for a model to select, so the prefixed aliases stay disabled.

### Wikipedia test prompts

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="./tools/tool-wiki.jpg" width="90%" alt="CairnMark chat workspace">

With the setup language changed to Hungarian and saved:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="./tools/tool-wiki-02.jpg" width="90%" alt="CairnMark chat workspace">

### Wikipedia troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `spawn ... ENOENT` or an offline service | **Command** is not the absolute path to `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`. |
| Empty or invalid **Args** | The value is corrected to the JSON array `[]`. |
| Response from the wrong Wikipedia edition | **Set up** is reopened, the language confirmed, and the service settings saved. |
| Ambiguous article title | A search comes first. An exact returned title then goes to the summary or article tools. |
| Duplicate tools | Only one of each short/prefixed alias pair stays enabled. |

---

## 3. Install uv for the Yahoo Finance servers

Both Yahoo Finance servers use `uvx`. Check of the existing installation:

```powershell
uv --version
uvx --version
```

A missing command is installed with Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell is closed and reopened after installation, the repository root is opened again, and `$ProjectRoot` is recreated. The absolute runner path:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

The following sections place each package cache in its own `mcp_tools` subfolder.

---

## 4. yfmcp

### Features and local installation

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) exposes ticker search, company information, price history, news, financial statements, fund data, holders, options, analyst data, sector leaders, and screeners.

The local cache is created and the current release pre-downloaded:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

The last command starts the stdio MCP server and waits for a client. `Ctrl+C` stops it after the download finishes and the server starts. The cached installation stays.

The JSON argument array for CairnMark:

```powershell
$YfmcpArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YfmcpCache,
    "yfmcp@latest"
)
ConvertTo-Json -InputObject $YfmcpArgs -Compress
```

### Add the Custom service

| Field | Value |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Value printed as `$Uvx` |
| Args | JSON printed from `$YfmcpArgs` |

Endpoint, username, and password stay empty. The `--offline` argument makes normal launches use the local cache and skips the PyPI check.

The setup form provides defaults for:

- history period and price interval
- inclusion of pre-market and post-market data
- annual, quarterly, or trailing-12-month financials
- calls, puts, or both option types
- quote/news search type
- sector top-result count
- screener region

These are tool-call defaults and no uvx launch arguments. A saved value goes only to tools whose MCP input schema supports that field. An argument chosen by the model for the current request takes priority.

### yfmcp test prompts

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="./tools/tool-yfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

> Retrieve AAPL option expiration dates, select the nearest
> available date, and summarize both calls and puts for that date. Clearly show
> the expiration date and identify the tools used.
> 
> <img src="./tools/tool-yfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Show the ten largest Technology-sector companies and then
> retrieve detailed ticker information for the first company. State that the
> Yahoo Finance source is unofficial.
> 
> <img src="./tools/tool-yfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

### yfmcp troubleshooting

| Problem | Cause and fix |
| --- | --- |
| **Add tool** times out on the first start | The pre-download must have completed. The timeout stays at `120000`. |
| Offline uv error | The cache is incomplete. `--offline` is removed temporarily, the server started once successfully, and the argument restored. |
| Intraday history fails | Intraday intervals require short compatible periods. A one-minute interval cannot retrieve many months of history. |
| Unexpected regional listing | Ticker search can return different regional listings. The exchange or country is included when the company has several symbols. |
| The model struggles to choose a tool | Only the tools needed for the workflow are enabled. |

---

## 5. yahoo-finance-mcp-server

### Features and local installation

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) is a smaller alternative. It exposes stock information, historical prices, news, corporate actions, statements, holders, option dates and chains, and analyst recommendations.

Its separate cache is created and warmed:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

`Ctrl+C` stops the server after it reports that it has started. The form arguments:

```powershell
$YahooServerArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YahooServerCache,
    "yahoo-finance-mcp-server"
)
ConvertTo-Json -InputObject $YahooServerArgs -Compress
```

### Add the Custom service

| Field | Value |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Value printed as `$Uvx` |
| Args | JSON printed from `$YahooServerArgs` |

Endpoint, username, and password stay empty. The setup form provides defaults for:

- history period and interval
- annual or quarterly income, balance-sheet, and cash-flow statements
- holder information type
- call or put options
- recommendations or upgrades/downgrades
- recommendation history in months

As with `yfmcp`, a default is added only when the called tool supports the field and the model supplied no value.

### Alternative-server test prompts

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="./tools/tool-jfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

> Retrieve NVIDIA's quarterly income
> statement and institutional holders. Summarize the important values without
> presenting them as investment advice.
> 
> <img src="./tools/tool-jfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Find the available SPY option expiration
> dates, select the nearest date, and retrieve its call option chain. State the
> selected expiration date and the exact tools used.
> 
> <img src="./tools/tool-jfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

### Alternative-server troubleshooting

| Problem | Cause and fix |
| --- | --- |
| Setup defaults do not apply | The exact service name loads the matching setup form. |
| Option-chain request fails | The valid expiration dates are retrieved first. |
| Missing statements, holders, recommendations, or options | These are not available for every ticker. |
| Intraday history is incomplete | Yahoo intraday history is limited and can be delayed or rate-limited. |

---

## 6. Compare the two Yahoo Finance servers

Both servers use `yfinance`, so the services overlap. Their MCP interfaces differ. `yfmcp` is broader and includes ticker search, funds, screeners, and more detailed analyst operations. `yahoo-finance-mcp-server` is smaller and easier for a model to navigate.

Normal chat uses one finance service, which reduces tool ambiguity. Both stay enabled when comparing schemas, checking whether one server handles a ticker better, or demonstrating equivalent sources.

Comparison prompt:

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="./tools/tool-yfcomp.jpg" width="90%" alt="CairnMark chat workspace">

The two responses can differ, because the servers can select different `yfinance` fields, formatting, dependency versions, or request times. Agreement between the two wrappers is no independent confirmation, because both use Yahoo Finance.

---

## 7. Updating the local installations

Wikipedia is upgraded with the application-local pipx variables used during installation:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Either uv cache is refreshed by rerunning its online warm-up command with `--refresh`, followed by `Ctrl+C` after startup:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

After any upgrade, **Refresh** in MCP settings reloads the tool list. Newly added or renamed tools are reviewed before they are enabled. The setup form can need an update when an upstream server changes accepted argument values.

For global switches, execution limits, service status, refresh behavior, and general troubleshooting, see **[MCP tool handling](./mcp-tools.md)**. The first group of local examples is in **[Custom MCP tool examples](./mcp-tools-examples.md)**.
