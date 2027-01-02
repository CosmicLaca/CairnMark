<a id="mineru-mcp-installation-and-test-examples"></a>
# MinerU MCP: installations- og testeksempler

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Der er fire MinerU MCP-muligheder til rådighed for CairnMark:

1. `mineru-selfhosted-mcp`: en bro til en MinerU-API, som brugeren har kontrollen over
2. `mineru-mcp`: den ældre community-pakke med lokale og cloud-tilstande
3. `mineru-open-mcp`: MinerUs officielle cloud-MCP-tjeneste
4. `mineru-fastmcp-wrapper`: en lille lokal wrapper til et kompatibelt synkront MinerU-endpoint

Kommandoerne nedenfor er udelukkende anvisninger. CairnMark installerer ingen af disse pakker automatisk, og repositoryet indeholder ingen downloadede MCP-pakker, erklæringer om private tjenester, tokens eller genererede dokumenter.

Pakkebeskrivelserne findes på PyPI for [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) og [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/). Det aktuelle self-hosted-API er dokumenteret i [det officielle MinerU-repository](https://github.com/opendatalab/MinerU).

> **Dokumentprivatliv:** `mineru-open-mcp` sender dokumenter til MinerU cloud. `mineru-selfhosted-mcp`, `mineru-mcp` i lokal tilstand og wrapperen sender dokumenter til den præcise API-adresse, der er gemt i deres CairnMark-opsætningsfelter. Adressen bliver verificeret, før en tjeneste aktiveres.

<a id="comparison"></a>
## Sammenligning

MCP-mulighederne gør MinerU kaldbart af chatassistenten, så der ikke er behov for en separat manuel upload- og kopieringsproces.

| Mulighed | Behandlingssted | Vigtigste fordel | Kompatibelt API | Bedst anvendelse | Vigtigste begrænsning |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Lokal eller ekstern self-hosted-server | Det mest fuldstændige værktøjssæt (health, parsing, trinvis upload, biblioteker, vedligehold) og den bedste automatisering | Nuværende opgavebaserede MinerU-APIer som `/v1/tasks` | Gentagne workflows med private dokumenter styret fra chatten | Flere værktøjer og mere konfiguration, end en simpel upload kræver |
| `mineru-mcp` | Lokalt API i lokal tilstand, cloud i ekstern tilstand | To-værktøjs-grænseflade med OCR-sprogopdagelse | Legacy-lokale APIer, der stiller `/file_parse` til rådighed | Test af en ældre kompatibel MinerU-deployment | Version 1.0.0 kræver workarounds vedrørende afhængigheder og stdio, og parser ikke via MinerU 4.1.7 |
| `mineru-open-mcp` | MinerU cloud | Officiel tjeneste uden lokal MinerU-server, der skal vedligeholdes | MinerU cloud API | Hurtige tests med offentlige eller fortrolighedsfri filer | Dokumenter forlader maskinen. Flash-tilstand har grænser for filer og output |
| `mineru-fastmcp-wrapper` | Den konfigurerede MinerU-server | Lille, reviderbar kode med ét fokuseret værktøj | Synkron `/file_parse` eller `/v1/file_parse` | Et brugerdefineret eller legacy-API med et kendt svarformat | Kræver tilpasning til opgavebaserede APIer og andre svarformater |
| Lokal MinerU uden MCP | Lokal MinerU-server | Færrest komponenter, afhængigheder og protokollag | Det, den lokale upload-klient direkte understøtter | Engangsuploads, hvor der kun er brug for det konverterede dokument | Assistenten kan ikke starte parsing, vælge værktøjer, kontrollere status eller automatisere opfølgende trin |

For et enkelt uploadet dokument er lokal MinerU uden MCP normalt det bedre valg. Den starter hurtigere, har færre fejlpoint, undgår overhead i forbindelse med værktøjsvalg og kontekst og viser API-fejl mere direkte. MCP er relevant, når assistenten gentagne gange vælger dokumenter, starter parsing, undersøger health, behandler flere filer, eller fortsætter automatisk med den returnerede Markdown. Til MinerU 4.1.7 leverer `mineru-selfhosted-mcp` disse automatiske muligheder.

---

<a id="1-prepare-powershell-and-uv"></a>
## 1. Forbered PowerShell og uv

PowerShell åbnes i roden af CairnMark-repositoryet:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Kontrol af Python og uv:

```powershell
py --version
uv --version
uvx --version
```

En manglende uv installeres således, efterfulgt af en genstart af PowerShell og en genskabelse af `$ProjectRoot`:

```powershell
winget install --id=astral-sh.uv -e
```

**Command**-feltet i CairnMark modtager altid en absolut sti:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

**Home → MCP settings → Add new custom MCP service** tilføjer hver tjeneste. Tjenavenavnet angives præcis, som det fremgår af denne vejledning, fordi navnet vælger det tilsvarende opsætningspanel. Når en ny tjeneste er gemt, indlæser **Refresh** dens værktøjer, de krævede underværktøjer aktiveres, og MCP-indstillingerne gemmes.

---

<a id="2-self-hosted-bridge-mineru-selfhosted-mcp"></a>
## 2. Self-hosted-bro: `mineru-selfhosted-mcp`

Dette er den anbefalede mulighed, når MinerU-APIet kører på den lokale maskine eller på en server, som brugeren har kontrollen over. Den aktuelle pakke stiller værktøjer til health, dokumenter, mapper, trinvis upload, OCR-sprog og oprydning til rådighed.

<a id="prepare-the-uv-cache-1"></a>
### Forbered uv-cachen

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

`Ctrl+C` stopper serveren, efter at pakken er downloadet, og stdio-serveren er startet. Værdien til Args i offline-tilstand:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

<a id="cairnmark-service-values-1"></a>
### CairnMark-tjenesteværdier

| Felt | Værdi |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absolut sti, der skrives ud som `$Uvx` |
| Args | Den komplette JSON på én linje, der skrives ud ovenfor |

Opsætningspanelet leverer disse værdier til den process, der startes:

| Opsætningsfelt | Testværdi lokalt | Testværdi for ekstern self-hosted |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (nuværende udgivelser) | Tom, medmindre det er påkrævet | Servertoken, hvis det er påkrævet |
| MinerU API token (legacy-udgivelser) | Tom | Kun til en udgivelse, der dokumenterer en token |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Fra | Fra, medmindre broen skal bruge en konfigureret proxy |
| Log directory | Valgfri lokal absolut sti | Valgfri lokal absolut sti |
| Published download directory | Tom til lokal stdio | Sættes kun til hosted HTTP-tilstand |
| Published download base URL | Tom til lokal stdio | Offentlig download-URL til hosted HTTP-tilstand |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio`, når CairnMark starter broen |
| HTTP bind host / port | Standardværdier | Anvendes kun, når MCP-serveren hostes separat |
| Staged upload directory | Valgfrit | Server-side-mappe i hosted HTTP-tilstand |

**MinerU API base URL sættes altid eksplicit.** Nogle publicerede udgivelser bruger en ekstern IP-adresse som standard, og en udeladt adresse kan sende dokumenter til en server uden for brugerens kontrol. Nuværende udgivelser bruger en API key, og ældre udgivelser bruger en API token. Kun det felt, der understøttes af den installerede udgivelse, sættes.

Et eksternt API verificeres først uden upload af et dokument:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

En VPN, et SSH-tunnel eller en HTTPS-reverse proxy foretrækkes. Et uprotokeret MinerU-API udsættes ikke direkte for det offentlige internet.

<a id="test-prompts-1"></a>
### Testprompts

Kun health-test:

> Call `mineru_health`. Report the configured API address, response status, and
> service version or capabilities. Do not upload or parse a document.

Lokal parsingstest:

> Parse the local document at `C:/absolute/path/test.pdf`. Return Markdown,
> preserve headings and tables, and report the exact MinerU tool called,
> elapsed time, completed file count, and failed file count.

Test af ekstern bro:

> Use the configured self-hosted MinerU service to parse
> `C:/absolute/path/test.pdf`. Return only the first two headings and the first
> paragraph, then report whether a ZIP or download URL was created.

Oprydningstest:

> List what the MinerU log cleanup tool would remove when keeping the last
> seven days. Do not delete anything unless the tool supports a dry run; if it
> does not, explain that and stop.

---

<a id="3-community-package-mineru-mcp"></a>
## 3. Community-pakke: `mineru-mcp`

Pakken stiller `parse_documents` og `get_ocr_languages` til rådighed. Dens lokale tilstand aktiveres via opsætningsfeltet **Use local MinerU API**. PyPI indeholder pakker med lignende navne og forks. Den installerede pakke verificeres som præcis [`mineru-mcp`](https://pypi.org/project/mineru-mcp/), og dens vedligeholder og ruter gennemgås, før private filer behandles.

<a id="install-into-an-isolated-application-local-environment"></a>
### Installér i et isoleret, applikationslokalt miljø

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

Help-output bekræfter, at pakken importeres uden fejl, uden at serveren startes.

<a id="cairnmark-service-values-2"></a>
### CairnMark-tjenesteværdier

| Felt | Værdi |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absolut sti, der er gemt i `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Opsætningsværdier for en lokal tjeneste:

| Opsætningsfelt | Værdi |
| --- | --- |
| Use local MinerU API | Til |
| Local MinerU API base URL | `http://127.0.0.1:8100` til eksemplet med lokal MinerU 4.1.7 |
| Remote MinerU API base URL | Standardværdi. Ignoreres i lokal tilstand |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

Pakkens CLI skriver startbannere til standard output, hvilket beskadiger stdio MCP-protokollen. Den alternative Args-værdi ovenfor starter serveren direkte og holder standard output reserveret til MCP-meddelelser. Version 1.0.0 nægter også at starte uden en API key, herunder i lokal tilstand. Placeholderen `local`, som ikke er tom, opfylder denne kontrol ved opstart og sendes ikke til den lokale `/file_parse`-route.

`mineru-mcp==1.0.0` installerer en ældre MCP SDK, som ikke er kompatibel med Pydantic 2.14. Pydantic-nålen til 2.13.5 forhindrer en fejl under import. Et eksisterende applikationslokalt miljø repareres med:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

Nålen retter kun procesopstarten. Community-pakken sender dokumenter til `/file_parse`, mens MinerU 4.1.7 stiller sin behandlingsproces til rådighed via `/v1/tasks`. Community-pakken kan derfor ikke parse dokumenter med MinerU 4.1.7-APIet `http://127.0.0.1:8100`, selvom `/v1/health` rapporterer, at alt er sundt. `mineru-selfhosted-mcp` leverer dette API. Test af community-pakken kræver et legacy MinerU-API, der implementerer `/file_parse`.

Testprompts:

> Call `get_ocr_languages` and show five language codes, including English if
> available. Do not parse a document.

> Using local API mode, parse `C:/absolute/path/test.pdf` with OCR disabled and
> language `en`. Return the Markdown title and first paragraph, and state the
> output directory.

---

<a id="4-official-cloud-service-mineru-open-mcp"></a>
## 4. Officiel cloud-tjeneste: `mineru-open-mcp`

Dette er MinerUs officielle MCP-pakke. Den er ikke self-hosted, og den sender det valgte dokument til MinerU cloud. Uden en token bruges Flash-tilstand: output i Markdown alene med maksimalt 20 sider og 10 MB. [MinerU API-dokumentationen](https://mineru.net/apiManage/docs) beskriver disse Flash-grænser. Tilstanden er uegnet til fortrolige dokumenter.

<a id="prepare-the-uv-cache-2"></a>
### Forbered uv-cachen

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

`Ctrl+C` stopper serveren. Værdien til Args i offline-tilstand:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

<a id="cairnmark-service-values-3"></a>
### CairnMark-tjenesteværdier

| Felt | Værdi |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absolut sti, der skrives ud som `$Uvx` |
| Args | Den komplette JSON på én linje, der skrives ud ovenfor |

| Opsætningsfelt | Værdi |
| --- | --- |
| MinerU cloud API token | Tom til Flash-tilstand, ellers den personlige token |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Ignoreres i stdio-tilstand |

Flash-tilstandstest med et dokument uden fortrolighedsgrad:

> Parse pages 1-2 of `C:/absolute/path/public-test.pdf` using MinerU Flash mode.
> Return the Markdown headings, identify the called tool, and report any cloud
> URL or locally saved output path.

Test med ekstern URL:

> Parse the first two pages of this public PDF URL into Markdown. Preserve
> tables and formulas and list the exact MinerU tool called: `PUBLIC_PDF_URL`.

---

<a id="5-minimal-fastmcp-wrapper-mineru-fastmcp-wrapper"></a>
## 5. Minimal FastMCP-wrapper: `mineru-fastmcp-wrapper`

Wrapperen anvendes, når et self-hosted API stiller en synkron multipart-route til rådighed, der er kompatibel med `/file_parse` eller `/v1/file_parse`. Det generelle `/v1/tasks` API i MinerU 4.x bruger trinene oprettelse, upload, polling og download. `mineru-selfhosted-mcp` leverer dette API, og den letvægts wrapper forbliver uden udvidelser.

Der oprettes et isoleret miljø:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Et wrapper-miljø, der er oprettet med Pydantic 2.14, repareres, før serveren startes:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

FastMCP 2.11.2 installerer MCP SDK 1.10.1, som importerer en intern Pydantic-hjælper, som Pydantic 2.14 har fjernet. Nålen til 2.13.5 bevarer, at SDK kan importeres.

Wrapperen gemmes som `mcp_tools/mineru-fastmcp-wrapper/server.py`:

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

En opstart af wrapperen efterfulgt af `Ctrl+C`, når den når stdio-ventetilstanden:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

<a id="cairnmark-service-values-4"></a>
### CairnMark-tjenesteværdier

| Felt | Værdi |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Absolut sti, der er gemt i `$WrapperPython` |
| Args | JSON-array, der indeholder den absolutte sti til `server.py` |

PowerShell genererer Args-feltet, hvilket undgår indtastning af escape-dekodede backslashes:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Opsætningsfelt | Værdi |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Tom, medmindre tjenesten kræver det |
| Synchronous parse route | matcher APIet: `/file_parse` eller `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Wrapper-test:

> Use `parse_document` on `C:/absolute/path/test.pdf`. Return the Markdown
> title, the first paragraph, and the absolute saved Markdown path.

---

<a id="6-updating-secrets-and-troubleshooting"></a>
## 6. Opdatering, hemmeligheder og fejlfinding

Opsætningsværdier videregives kun til den MCP-proces, der startes. Felter af typen password gemmes krypteret og viseskenken i Args eller i formularen efter lagring.

CairnMarks timeout måles i millisekunder. `1800000` svarer til den almindelige parsingstimeout på 1800 sekunder for pakkerne.

| Problem | Årsag og løsning |
| --- | --- |
| `spawn ... ENOENT` | **Command** er ikke en absolut eksekverbar sti. |
| **Args must be a JSON array of strings** | JSON-arrayen på én linje er fejlbehæftet, eller der er indsat et PowerShell-variablenavn i stedet for dets output. |
| En health-tjek lykkedes, men parsing mislykkes | Et velfungerende health-tjek beviser ikke API-kompatibilitet. De ruter, den installerede MCP-pakke forventer, sammenlignes med MinerU-serverversionen. |
| En offline uv-opstart mislykkes | Den online cache-kommando køres igen, og den får lov til at starte efterfulgt af `Ctrl+C`. Derefter genoprettes `--offline` Args. |
| Værktøjer ændrede sig efter en pakkeopdatering | **Refresh** i MCP-indstillingerne genindlæser værktøjslisten. Nyopdagede værktøjsnavne gennemgås, før de aktiveres. |

Angående globale værktøjskontakter, hurtig automatisk omfang, kørselsgrænser og tjenestens refresh-adfærd henvises der til **[MCP tool handling](./mcp-tools.md)**.