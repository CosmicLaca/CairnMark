# MinerU MCP installation and test examples

---

| <a href="mcp-tools-examples-mineru.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-examples-mineru.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/mcp-tools-examples-mineru.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools-examples-mineru.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools-examples-mineru.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools-examples-mineru.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/mcp-tools-examples-mineru.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/mcp-tools-examples-mineru.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="DA/mcp-tools-examples-mineru.md"><img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-examples-mineru.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Four MinerU MCP options are available for CairnMark:

1. `mineru-selfhosted-mcp`: a bridge to a MinerU API under the user's control
2. `mineru-mcp`: the older community package with local and cloud modes
3. `mineru-open-mcp`: the official cloud MCP service of MinerU
4. `mineru-fastmcp-wrapper`: a small local wrapper for a compatible synchronous MinerU endpoint

The commands below are instructions only. CairnMark installs none of these packages automatically, and the repository contains no downloaded MCP packages, private service declarations, tokens, or generated documents.

Package descriptions are available on PyPI for [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/), and [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/). The current self-hosted API is documented in the [official MinerU repository](https://github.com/opendatalab/MinerU).

> **Document privacy:** `mineru-open-mcp` sends documents to the MinerU cloud. `mineru-selfhosted-mcp`, `mineru-mcp` in local mode, and the wrapper send documents to the exact API address saved in their CairnMark setup fields. The address is verified before a service is enabled.

## Comparison

The MCP options make MinerU callable by the chat assistant, so no separate manual upload-and-copy workflow is needed.

| Option | Processing location | Main benefit | Compatible API | Best use | Main limitation |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Local or remote self-hosted server | Most complete tool set (health, parsing, staged uploads, libraries, maintenance) and best automation | Current task-based MinerU APIs such as `/v1/tasks` | Repeated private-document workflows controlled from chat | More tools and configuration than a simple upload requires |
| `mineru-mcp` | Local API in local mode, cloud in remote mode | Two-tool interface with OCR-language discovery | Legacy local APIs exposing `/file_parse` | Testing an older compatible MinerU deployment | Version 1.0.0 needs dependency and stdio workarounds and does not parse through MinerU 4.1.7 |
| `mineru-open-mcp` | MinerU cloud | Official service with no local MinerU server to maintain | MinerU cloud API | Quick tests with public or non-confidential files | Documents leave the machine. Flash mode has file and output limits |
| `mineru-fastmcp-wrapper` | The configured MinerU server | Small, auditable code with one focused tool | Synchronous `/file_parse` or `/v1/file_parse` | A custom or legacy API with a known response format | Needs adaptation for task-based APIs and other response formats |
| Local MinerU without MCP | Local MinerU server | Fewest components, dependencies, and protocol layers | Whatever the local upload client supports directly | One-off uploads that need only the converted document | The assistant cannot start parsing, select tools, check status, or automate follow-up steps |

For a single uploaded document, direct local MinerU without MCP is usually the better choice. It starts faster, has fewer failure points, avoids tool-selection and context overhead, and shows API errors more directly. MCP applies when the assistant repeatedly chooses documents, launches parsing, inspects health, processes several files, or continues automatically with the returned Markdown. For MinerU 4.1.7, `mineru-selfhosted-mcp` serves these automated capabilities.

---

## 1. Prepare PowerShell and uv

PowerShell opens in the CairnMark repository root:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Check of Python and uv:

```powershell
py --version
uv --version
uvx --version
```

A missing uv is installed as follows, followed by a restart of PowerShell and a recreation of `$ProjectRoot`:

```powershell
winget install --id=astral-sh.uv -e
```

The **Command** field of CairnMark always takes an absolute path:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

**Home → MCP settings → Add new custom MCP service** adds each service. The service name is entered exactly as shown in this guide, because the name selects the matching setup panel. After a new service is saved, **Refresh** loads its tools, the required subtools are enabled, and the MCP settings are saved.

---

## 2. Self-hosted bridge: `mineru-selfhosted-mcp`

This is the recommended option when the MinerU API runs on the local machine or on a server under the user's control. The current package exposes health, document, directory, staged-upload, OCR-language, and cleanup tools.

### Prepare the uv cache

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

`Ctrl+C` stops the server after the package downloads and the stdio server starts. The offline Args value:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

### CairnMark service values

| Field | Value |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absolute path printed as `$Uvx` |
| Args | Complete one-line JSON printed above |

The setup panel provides these values to the launched process:

| Setup field | Local test value | Remote self-hosted test value |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (current releases) | Empty unless required | Server token if required |
| MinerU API token (legacy releases) | Empty | Only for a release that documents a token |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Off | Off, unless the bridge must use a configured proxy |
| Log directory | Optional local absolute path | Optional local absolute path |
| Published download directory | Empty for local stdio | Set only for hosted HTTP mode |
| Published download base URL | Empty for local stdio | Public download URL for hosted HTTP mode |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio` when CairnMark launches the bridge |
| HTTP bind host / port | Defaults | Used only when the MCP server is hosted separately |
| Staged upload directory | Optional | Server-side directory in hosted HTTP mode |

**The MinerU API base URL is always set explicitly.** Some published releases default to an external IP address, and an omitted address can send documents to a server outside the user's control. Current releases use an API key and older releases an API token. Only the field supported by the installed release is set.

A remote API is verified first, without uploading a document:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

A VPN, SSH tunnel, or HTTPS reverse proxy is preferred. An unauthenticated MinerU API is not exposed directly to the public internet.

### Test prompts

Health-only test:

> Call `mineru_health`. Report the configured API address, response status, and
> service version or capabilities. Do not upload or parse a document.

Local parsing test:

> Parse the local document at `C:/absolute/path/test.pdf`. Return Markdown,
> preserve headings and tables, and report the exact MinerU tool called,
> elapsed time, completed file count, and failed file count.

Remote bridge test:

> Use the configured self-hosted MinerU service to parse
> `C:/absolute/path/test.pdf`. Return only the first two headings and the first
> paragraph, then report whether a ZIP or download URL was created.

Cleanup test:

> List what the MinerU log cleanup tool would remove when keeping the last
> seven days. Do not delete anything unless the tool supports a dry run; if it
> does not, explain that and stop.

---

## 3. Community package: `mineru-mcp`

The package provides `parse_documents` and `get_ocr_languages`. Its local mode is switched on by the **Use local MinerU API** setup field. PyPI contains similarly named packages and forks. The installed package is verified as exactly [`mineru-mcp`](https://pypi.org/project/mineru-mcp/), and its maintainer and routes are reviewed before private files are processed.

### Install into an isolated application-local environment

```powershell
$CommunityRoot = Join-Path $ProjectRoot "mcp_tools\mineru-mcp"
$CommunityVenv = Join-Path $CommunityRoot ".venv"
New-Item -ItemType Directory -Path $CommunityRoot -Force | Out-Null

py -m venv $CommunityVenv
$CommunityPython = Join-Path $CommunityVenv "Scripts\python.exe"
& $CommunityPython -m pip install --upgrade pip
& $CommunityPython -m pip install "mineru-mcp==1.0.0" "pydantic==2.13.5"
& $CommunityPython -m mineru.cli --help
```

The help output confirms that the package imports successfully, without starting the server.

### CairnMark service values

| Field | Value |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absolute path stored in `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Setup values for a local service:

| Setup field | Value |
| --- | --- |
| Use local MinerU API | On |
| Local MinerU API base URL | `http://127.0.0.1:8100` for the local MinerU 4.1.7 example |
| Remote MinerU API base URL | Default. Ignored in local mode |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

The package CLI writes startup banners to standard output, which corrupts the stdio MCP protocol. The alternative Args value above starts the server directly and keeps standard output reserved for MCP messages. Version 1.0.0 also refuses to start without an API key, including in local mode. The non-empty `local` placeholder satisfies that startup check and is not sent to the local `/file_parse` route.

`mineru-mcp==1.0.0` installs an older MCP SDK that is incompatible with Pydantic 2.14. The Pydantic pin to 2.13.5 prevents a failure during import. An existing application-local environment is repaired with:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

The pin fixes process startup only. The community package posts documents to `/file_parse`, while MinerU 4.1.7 exposes its processing workflow through `/v1/tasks`. The community package therefore cannot parse documents with the `http://127.0.0.1:8100` MinerU 4.1.7 API, even though `/v1/health` reports healthy. `mineru-selfhosted-mcp` serves this API. Testing the community package requires a legacy MinerU API that implements `/file_parse`.

Test prompts:

> Call `get_ocr_languages` and show five language codes, including English if
> available. Do not parse a document.

> Using local API mode, parse `C:/absolute/path/test.pdf` with OCR disabled and
> language `en`. Return the Markdown title and first paragraph, and state the
> output directory.

---

## 4. Official cloud service: `mineru-open-mcp`

This is the official MCP package of MinerU. It is not self-hosted and sends the selected document to the MinerU cloud. Without a token it uses Flash mode: Markdown-only output with a maximum of 20 pages and 10 MB. The [MinerU API documentation](https://mineru.net/apiManage/docs) describes these Flash limits. The mode is unsuitable for confidential documents.

### Prepare the uv cache

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

`Ctrl+C` stops the server. The offline Args value:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

### CairnMark service values

| Field | Value |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absolute path printed as `$Uvx` |
| Args | Complete one-line JSON printed above |

| Setup field | Value |
| --- | --- |
| MinerU cloud API token | Empty for Flash mode, otherwise the personal token |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Ignored in stdio mode |

Flash-mode test with a non-confidential document:

> Parse pages 1-2 of `C:/absolute/path/public-test.pdf` using MinerU Flash mode.
> Return the Markdown headings, identify the called tool, and report any cloud
> URL or locally saved output path.

Remote-URL test:

> Parse the first two pages of this public PDF URL into Markdown. Preserve
> tables and formulas and list the exact MinerU tool called: `PUBLIC_PDF_URL`.

---

## 5. Minimal FastMCP wrapper: `mineru-fastmcp-wrapper`

The wrapper applies when a self-hosted API exposes a synchronous multipart route compatible with `/file_parse` or `/v1/file_parse`. The general `/v1/tasks` API of MinerU 4.x uses create, upload, poll, and download steps. `mineru-selfhosted-mcp` serves that API, and the lightweight wrapper stays unextended.

An isolated environment is created:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

A wrapper environment created with Pydantic 2.14 is repaired before the server starts:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

FastMCP 2.11.2 installs MCP SDK 1.10.1, which imports a Pydantic internal helper that Pydantic 2.14 removed. The 2.13.5 pin keeps the SDK importable.

The wrapper is saved as `mcp_tools/mineru-fastmcp-wrapper/server.py`:

```python
import io
import os
import zipfile
from pathlib import Path

import httpx
from fastmcp import FastMCP


mcp = FastMCP("MinerU local wrapper")


@mcp.tool
def parse_document(file_path: str) -> str:
    """Parse one local document through the configured MinerU endpoint."""
    source = Path(file_path).resolve(strict=True)
    base_url = os.environ["MINERU_BASE_URL"].rstrip("/")
    parse_path = os.getenv("MINERU_PARSE_PATH", "/file_parse")
    timeout = float(os.getenv("MINERU_TIMEOUT", "1800"))
    token = os.getenv("MINERU_API_TOKEN", "").strip()
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    with source.open("rb") as document:
        response = httpx.post(
            f"{base_url}{parse_path}",
            headers=headers,
            files={"files": (source.name, document, "application/octet-stream")},
            timeout=timeout,
        )
    response.raise_for_status()
    if response.content.startswith(b"PK"):
        with zipfile.ZipFile(io.BytesIO(response.content)) as archive:
            markdown_name = next(
                name for name in archive.namelist() if name.endswith(".md")
            )
            markdown = archive.read(markdown_name).decode("utf-8", "replace")
    else:
        payload = response.json()
        results = payload.get("results") or []
        markdown = results[0].get("md_content", "") if results else ""
    if not markdown.strip():
        raise RuntimeError("MinerU response did not contain Markdown")
    output_dir = Path(os.getenv("OUTPUT_DIR", "./mineru-out"))
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"{source.stem}.md"
    output_path.write_text(markdown, encoding="utf-8")
    return f"{markdown}\n\nSaved to: {output_path.resolve()}"


if __name__ == "__main__":
    mcp.run()
```

One start of the wrapper, followed by `Ctrl+C` once it reaches the stdio wait state:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

### CairnMark service values

| Field | Value |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Absolute path stored in `$WrapperPython` |
| Args | JSON array containing the absolute `server.py` path |

PowerShell generates the Args field, which avoids typing escaped backslashes:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Setup field | Value |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Empty unless the service requires it |
| Synchronous parse route | Matches the API: `/file_parse` or `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Wrapper test:

> Use `parse_document` on `C:/absolute/path/test.pdf`. Return the Markdown
> title, the first paragraph, and the absolute saved Markdown path.

---

## 6. Updating, secrets, and troubleshooting

Setup values are passed only to the launched MCP process. Password-type fields are stored encrypted and appear neither in Args nor in the form after saving.

The CairnMark timeout is measured in milliseconds. `1800000` corresponds to the common 1800-second parsing timeout of the packages.

| Problem | Cause and fix |
| --- | --- |
| `spawn ... ENOENT` | **Command** is not an absolute executable path. |
| **Args must be a JSON array of strings** | The one-line JSON array is malformed, or a PowerShell variable name was pasted instead of its output. |
| A health check succeeds, but parsing fails | A successful health check does not prove API compatibility. The routes expected by the installed MCP package are compared with the MinerU server version. |
| An offline uv launch fails | The online cache command runs again and is allowed to start, followed by `Ctrl+C`. The `--offline` Args are then restored. |
| Tools changed after a package update | **Refresh** in MCP settings reloads the tool list. Newly discovered tool names are reviewed before they are enabled. |

For global tool switches, quick automatic scope, execution limits, and service refresh behavior, see **[MCP tool handling](./mcp-tools.md)**.
