# LanguageTool MCP installation and setup

---

| <a href="mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-examples-languagetool.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

This guide connects CairnMark to an already-running local LanguageTool server
through the unofficial
[`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server)
wrapper. The wrapper uses MCP over stdio and forwards checks to the local
LanguageTool HTTP API.

The instructions assume LanguageTool is already available at
`http://127.0.0.1:8081`. They do not install or configure LanguageTool itself.

> **Local-processing requirement:** always set `LANGUAGETOOL_URL` explicitly to
> `http://127.0.0.1:8081/v2`. Do not rely on the MCP package's default endpoint.
> With the local URL, checked text remains on the machine and no API key is
> required.

LanguageTool checks spelling, grammar, punctuation, and style. It does not
translate text.

---

## 1. Requirements

- the local LanguageTool server is running on port `8081`;
- Git is available;
- Node.js 18 or newer and npm are available; and
- CairnMark can start local Custom MCP services.

Check Node.js and the local LanguageTool API in PowerShell:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

The API test should return a JSON response containing a `matches` collection.
A browser request to `http://127.0.0.1:8081/` returning “Missing arguments” is
also normal: the root address is not an API operation.

---

## 2. Install the MCP wrapper

Open PowerShell in the CairnMark repository root:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` applies compatible dependency security updates. Do not run
`npm audit fix --force` without reviewing and testing its breaking dependency
changes.

Confirm that the compiled stdio server and Node.js exist:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` must return `True`. Keep the printed absolute paths for the
CairnMark setup.

---

## 3. Add the Custom MCP service to CairnMark

Open **Home → MCP settings → Add new custom MCP service** and enter:

| Field | Value |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Absolute path printed as `$Node` |
| Args | JSON array containing the absolute `dist\index.js` path |

Use the Name exactly as shown. CairnMark matches it to the committed
`static/tool-setup-languagetool-mcp-server.json` setup schema.

Generate the Args value instead of typing escaped Windows backslashes:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Example only:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Leave endpoint, username, and password empty. The service communicates with
CairnMark through stdio.

Select **Add tool**. Tool discovery does not submit text to LanguageTool.

---

## 4. Save the local LanguageTool setup

After the Custom service appears, open its setup form and enter:

| Setup field | Local value | Purpose |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Routes checks to the local LanguageTool API |
| Maximum text length | `40000` | Limits the size of one check request |

Select **Save** in the setup form. CairnMark stores these values for this MCP
service. The schema maps `endpoint` and `character_limit` to
`LANGUAGETOOL_URL` and `LANGUAGETOOL_CHAR_LIMIT` only when CairnMark launches
the MCP process. No Windows user or system environment variables are required.

The local URL must include `/v2`. Without the saved local URL, the third-party
wrapper defaults to an external LanguageTool endpoint.

After saving the service setup:

1. enable the Custom parent service;
2. expand `languagetool-mcp-server`;
3. enable the required LanguageTool subtools;
4. select **Save**; and
5. right-click the chat tool button, enable global tool use, and save again.

Use **Status check** after starting or stopping the local LanguageTool server.
Use **Refresh** only when the MCP wrapper adds, removes, or renames tools.

The wrapper currently exposes these tools:

| Tool | Purpose |
| --- | --- |
| `lt_check_text` | Full spelling, grammar, punctuation, and style matches |
| `lt_check_text_summary` | Compact issue summary for longer text |
| `lt_list_languages` | Languages supported by the connected server |

---

## 5. Test from chat

First verify discovery without sending a document:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="./tools/langtool01.jpg" width="90%" alt="CairnMark chat workspace">

Then test a short correction:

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

Prefer an explicit language code. The local LanguageTool startup warning about
fastText means automatic language detection is less reliable, but it does not
affect checks made with a specified language.

For a complete uploaded document, extract its text first and send manageable
sections to LanguageTool. Review corrections before replacing the source;
LanguageTool suggestions are diagnostics, not guaranteed edits.

The wrapper preserves document structure by excluding fenced code blocks, GFM
tables, HTML blocks, and Markdown syntax from prose checks. Check table-cell
prose separately when it also needs language correction.

---

## 6. Updating and troubleshooting

Update the wrapper from its installation directory:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

Then use **Refresh** in MCP settings and review the discovered tool names before
enabling any new tools.

Common failures:

- **`node` is not recognized:** install Node.js 18 or newer, reopen PowerShell,
  and use the absolute path returned by `(Get-Command node).Source`.
- **`dist\index.js` is missing:** run `npm install` and `npm run build` in the
  cloned MCP directory.
- **The MCP service is offline:** verify that Command is the absolute Node.js
  path and Args is a valid one-line JSON array containing the absolute server
  path.
- **LanguageTool connection refused:** start the local LanguageTool server and
  verify `http://127.0.0.1:8081/v2/check` with the PowerShell test above.
- **Checks use the wrong server:** confirm the saved **LanguageTool API base
  URL** includes `/v2`, save the service setup, and run **Status check** again.
- **Automatic language detection is poor:** pass an explicit code such as
  `en-US`, `de-DE`, or `hu-HU`.
- **A language is unavailable:** call `lt_list_languages`; the MCP wrapper can
  use only languages included in the connected LanguageTool installation.
- **Large input fails:** split the text into sections below
  `LANGUAGETOOL_CHAR_LIMIT`.

Do not commit these machine-specific locations:

| Location | Reason |
| --- | --- |
| `mcp_tools/languagetool-mcp-server/` | Downloaded Node package, dependencies, and build output |
| `services/mcp.json` | Machine-specific absolute commands and arguments |
| `instance/tools.db` | Local switches and cached MCP discovery data |

For global switches, automatic tool scope, execution limits, and refresh
behavior, return to **[MCP tool handling](./mcp-tools.md)**.
