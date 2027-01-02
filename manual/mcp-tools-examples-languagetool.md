# LanguageTool MCP installation and setup

---

| <a href="mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="DA/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark connects to an already-running local LanguageTool server through the unofficial [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server) wrapper. The wrapper uses MCP over stdio and forwards checks to the local LanguageTool HTTP API.

LanguageTool is assumed to be available at `http://127.0.0.1:8081`. Its own installation and configuration are outside this guide.

> **Local-processing requirement:** The LanguageTool API base URL in the setup form is set explicitly to `http://127.0.0.1:8081/v2`. The default endpoint of the wrapper is an external LanguageTool server. With the local URL, checked text stays on the machine and no API key is required.

LanguageTool checks spelling, grammar, punctuation, and style. It does not translate text.

---

## 1. Requirements

- A local LanguageTool server running on port `8081`
- Git
- Node.js 18 or newer and npm
- CairnMark able to start local Custom MCP services

Check of Node.js and the local LanguageTool API in PowerShell:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

The API test returns a JSON response with a `matches` collection. A browser request to `http://127.0.0.1:8081/` that returns "Missing arguments" is normal, because the root address is not an API operation.

---

## 2. Install the MCP wrapper

PowerShell opens in the CairnMark repository root:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` applies compatible dependency security updates. `npm audit fix --force` requires a review and test of its breaking dependency changes first.

Check of the compiled stdio server and Node.js:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` returns `True`. The printed absolute paths are used in the CairnMark setup.

---

## 3. Add the Custom MCP service to CairnMark

**Home → MCP settings → Add new custom MCP service** takes these values:

| Field | Value |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Absolute path printed as `$Node` |
| Args | JSON array containing the absolute `dist\index.js` path |

The name is entered exactly as shown, because CairnMark uses it to load the matching setup form.

PowerShell generates the Args value, which avoids typing escaped Windows backslashes:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Example only:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Endpoint, username, and password stay empty. The service communicates with CairnMark through stdio.

**Add tool** adds the service. Tool discovery does not submit text to LanguageTool.

---

## 4. Save the local LanguageTool setup

After the Custom service appears, its setup form takes these values:

| Setup field | Local value | Purpose |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Routes checks to the local LanguageTool API |
| Maximum text length | `40000` | Limits the size of one check request |

**Save** in the setup form stores the values for this MCP service. CairnMark passes them to the wrapper when it starts the process. No Windows user or system environment variables are required.

The local URL includes `/v2`. Without the saved local URL, the wrapper uses an external LanguageTool endpoint.

After the service setup is saved:

1. The Custom parent service is enabled.
2. `languagetool-mcp-server` is expanded and the required LanguageTool subtools are enabled.
3. **Save** stores the setup.
4. A right click on the chat tool button enables global tool use, followed by another save.

**Status check** applies after the local LanguageTool server starts or stops. **Refresh** applies only when the wrapper adds, removes, or renames tools.

The wrapper currently exposes these tools:

| Tool | Purpose |
| --- | --- |
| `lt_check_text` | Full spelling, grammar, punctuation, and style matches |
| `lt_check_text_summary` | Compact issue summary for longer text |
| `lt_list_languages` | Languages supported by the connected server |

---

## 5. Test from chat

Discovery is verified first, without sending a document:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="./tools/langtool01.jpg" width="90%" alt="CairnMark chat workspace">

Short correction test:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="./tools/langtool02.jpg" width="90%" alt="CairnMark chat workspace">

German example:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="./tools/langtool03.jpg" width="90%" alt="CairnMark chat workspace">

Longer document excerpt:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

An explicit language code is preferred. The fastText warning at LanguageTool startup means that automatic language detection is less reliable. Checks with a specified language are not affected.

A complete uploaded document requires text extraction first, and manageable sections are sent to LanguageTool. Corrections are reviewed before the source is replaced, because LanguageTool suggestions are diagnostics and not guaranteed edits.

The wrapper excludes fenced code blocks, GFM tables, HTML blocks, and Markdown syntax from prose checks. Table-cell prose that needs correction is checked separately.

---

## 6. Updating and troubleshooting

The wrapper is updated from its installation directory:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

**Refresh** in MCP settings then reloads the tool list. The discovered tool names are reviewed before any new tools are enabled.

| Problem | Cause and fix |
| --- | --- |
| `node` is not recognized | Node.js 18 or newer is installed, PowerShell reopened, and the absolute path from `(Get-Command node).Source` used. |
| `dist\index.js` is missing | `npm install` and `npm run build` run in the cloned MCP directory. |
| The MCP service is offline | Command is the absolute Node.js path, and Args is a valid one-line JSON array containing the absolute server path. |
| LanguageTool connection refused | The local LanguageTool server is started, and `http://127.0.0.1:8081/v2/check` is verified with the PowerShell test in section 1. |
| Checks use the wrong server | The saved **LanguageTool API base URL** includes `/v2`. The service setup is saved and **Status check** repeated. |
| Automatic language detection is poor | An explicit code such as `en-US`, `de-DE`, or `hu-HU` is passed. |
| A language is unavailable | `lt_list_languages` lists the languages of the connected LanguageTool installation. The wrapper uses only these. |
| Large input fails | The text is split into sections below the saved **Maximum text length**. |

For global switches, automatic tool scope, execution limits, and refresh behavior, see **[MCP tool handling](./mcp-tools.md)**.
