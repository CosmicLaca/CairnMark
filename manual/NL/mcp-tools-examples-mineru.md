<a id="mineru-mcp-installation-and-test-examples"></a>
# MinerU MCP-installatie en -testvoorbeelden

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Vier MinerU MCP-opties zijn beschikbaar voor CairnMark:

1. `mineru-selfhosted-mcp`: een bridge naar een door de gebruiker beheerde MinerU API
2. `mineru-mcp`: het oudere communitypakket met lokale en cloudmodi
3. `mineru-open-mcp`: de officiële cloud-MCP-service van MinerU
4. `mineru-fastmcp-wrapper`: een kleine lokale wrapper voor een compatibele synchrone MinerU-endpoint

De onderstaande commando's zijn uitsluitend instructies. CairnMark installeert geen van deze pakketten automatisch, en de repository bevat geen gedownloade MCP-pakketten, verklaringen van private services, tokens of gegenereerde documenten.

Pakketbeschrijvingen zijn beschikbaar op PyPI voor [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) en [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/). De huidige self-hosted API is gedocumenteerd in de [officiële MinerU-repository](https://github.com/opendatalab/MinerU).

> **Documentprivacy:** `mineru-open-mcp` verzendt documenten naar de MinerU-cloud. `mineru-selfhosted-mcp`, `mineru-mcp` in de lokale modus en de wrapper verzenden documenten naar het exacte API-adres dat in hun CairnMark-setupvelden is opgeslagen. Het adres wordt geverifieerd voordat een service wordt ingeschakeld.

<a id="comparison"></a>
## Vergelijking

De MCP-opties maken MinerU aanroepbaar door de chatassistent, zodat geen aparte handmatige upload- en kopieerwerkstroom nodig is.

| Optie | Verwerkingslocatie | Voornaamste voordeel | Compatibele API | Best gebruik | Belangrijkste beperking |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Lokale of externe self-hosted server | Meest volledige toolset (health, parsing, gestageerde uploads, libraries, onderhoud) en beste automatisering | Huidige op taken gebaseerde MinerU-API's zoals `/v1/tasks` | Terugkerende workflows met private documenten die vanuit de chat worden aangestuurd | Meer tools en configuratie dan een eenvoudige upload vereist |
| `mineru-mcp` | Lokale API in lokale modus, cloud in externe modus | Interface met twee tools met detectie van OCR-talen | Verouderde lokale API's die `/file_parse` blootleggen | Testen van een oudere compatibele MinerU-implementatie | Versie 1.0.0 heeft workarounds nodig voor afhankelijkheden en stdio en parsed niet via MinerU 4.1.7 |
| `mineru-open-mcp` | MinerU-cloud | Officiële service zonder lokale MinerU-server die onderhouden moet worden | MinerU-cloud-API | Snelle tests met openbare of niet-vertrouwelijke bestanden | Documenten verlaten de machine. Flash-modus heeft bestands- en outputlimieten |
| `mineru-fastmcp-wrapper` | De geconfigureerde MinerU-server | Kleine, auditeerbare code met één gerichte tool | Synchrone `/file_parse` of `/v1/file_parse` | Een aangepaste of verouderde API met een bekend responsformaat | Vereist aanpassing voor op taken gebaseerde API's en andere responsformaten |
| Lokale MinerU zonder MCP | Lokale MinerU-server | Minste aantal componenten, afhankelijkheden en protocollagen | Wat de lokale uploadclient rechtstreeks ondersteunt | Eenmalige uploads die alleen het geconverteerde document nodig hebben | De assistent kan geen parsing starten, geen tools selecteren, geen status controleren en geen vervolgstappen automatiseren |

Voor een enkel geüpload document is directe lokale MinerU zonder MCP meestal de betere keuze. Het start sneller, heeft minder faalpunten, vermijdt overhead voor toolselectie en context en toont API-fouten rechtstreekser. MCP is van toepassing wanneer de assistent herhaaldelijk documenten kiest, parsing start, health inspecteert, meerdere bestanden verwerkt of automatisch doorgaat met de geretourneerde Markdown. Voor MinerU 4.1.7 biedt `mineru-selfhosted-mcp` deze geautomatiseerde mogelijkheden.

---

<a id="1-prepare-powershell-and-uv"></a>
## 1. PowerShell en uv voorbereiden

PowerShell opent in de root van de CairnMark-repository:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Controle van Python en uv:

```powershell
py --version
uv --version
uvx --version
```

Een ontbrekende uv wordt als volgt geïnstalleerd, waarna PowerShell wordt herstart en `$ProjectRoot` opnieuw wordt vastgelegd:

```powershell
winget install --id=astral-sh.uv -e
```

Het veld **Command** van CairnMark neemt altijd een absoluut pad:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

**Home → MCP settings → Add new custom MCP service** voegt elke service toe. De servicenaam wordt exact ingevoerd zoals in deze handleiding wordt getoond, omdat de naam het bijbehorende setuppaneel selecteert. Nadat een nieuwe service is opgeslagen, laadt **Refresh** de tools, worden de vereiste subtools ingeschakeld en worden de MCP-instellingen opgeslagen.

---

<a id="2-self-hosted-bridge-mineru-selfhosted-mcp"></a>
## 2. Self-hosted bridge: `mineru-selfhosted-mcp`

Dit is de aanbevolen optie wanneer de MinerU API op de lokale machine draait of op een server onder controle van de gebruiker. Het huidige pakket biedt tools voor health, documenten, mappen, gestageerde uploads, OCR-talen en opruiming.

<a id="prepare-the-uv-cache"></a>
### De uv-cache voorbereiden

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

`Ctrl+C` stopt de server nadat het pakket is gedownload en de stdio-server is gestart. De offline Args-waarde:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

<a id="cairnmark-service-values"></a>
### CairnMark-servicewaarden

| Veld | Waarde |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absolute pad afgedrukt als `$Uvx` |
| Args | Volledige JSON-op één regel zoals hierboven afgedrukt |

Het setuppaneel levert deze waarden aan het gestarte proces:

| Setupveld | Lokale testwaarde | Externe self-hosted testwaarde |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (huidige releases) | Leeg, tenzij vereist | Servertoken indien vereist |
| MinerU API token (verouderde releases) | Leeg | Alleen voor een release die een token documenteert |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Uit | Uit, tenzij de bridge een geconfigureerde proxy moet gebruiken |
| Log directory | Optioneel absoluut lokaal pad | Optioneel absoluut lokaal pad |
| Published download directory | Leeg voor lokale stdio | Alleen instellen voor gehoste HTTP-modus |
| Published download base URL | Leeg voor lokale stdio | Openbare download-URL voor gehoste HTTP-modus |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio` wanneer CairnMark de bridge start |
| HTTP bind host / port | Standaardwaarden | Alleen gebruikt wanneer de MCP-server apart wordt gehost |
| Staged upload directory | Optioneel | Serverzijde map in gehoste HTTP-modus |

**De MinerU API base URL wordt altijd expliciet ingesteld.** Sommige gepubliceerde releases gebruiken standaard een extern IP-adres, en een weggelaten adres kan documenten naar een server buiten de controle van de gebruiker sturen. Huidige releases gebruiken een API key en oudere releases een API token. Alleen het veld dat door de geïnstalleerde release wordt ondersteund, wordt ingesteld.

Een externe API wordt eerst geverifieerd, zonder een document te uploaden:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

Een VPN, SSH-tunnel of HTTPS-reverse proxy heeft de voorkeur. Een niet-geauthenticeerde MinerU API wordt niet rechtstreeks aan het openbare internet blootgesteld.

<a id="test-prompts"></a>
### Testprompts

Alleen health-test:

> Roep `mineru_health` aan. Rapporteer het geconfigureerde API-adres, het
> responsstatus en de serviceversie of -mogelijkheden. Upload of parse geen document.

Lokale parsingtest:

> Parse het lokale document op `C:/absolute/path/test.pdf`. Geef Markdown terug,
> behoud koppen en tabellen en rapporteer de exacte aangeroepen MinerU-tool,
> de verstreken tijd, het aantal voltooide bestanden en het aantal mislukte bestanden.

Externe bridgetest:

> Gebruik de geconfigureerde self-hosted MinerU-service om
> `C:/absolute/path/test.pdf` te parsen. Geef alleen de eerste twee koppen en de eerste
> alinea terug en rapporteer vervolgens of er een ZIP-bestand of download-URL is aangemaakt.

Opruimingstest:

> Lijst op wat de MinerU-logopruimingstool zou verwijderen wanneer de laatste
> zeven dagen worden behouden. Verwijder niets, tenzij de tool een dry run ondersteunt;
> zo niet, leg dat dan uit en stop.

---

<a id="3-community-package-mineru-mcp"></a>
## 3. Communitypakket: `mineru-mcp`

Het pakket biedt `parse_documents` en `get_ocr_languages`. De lokale modus wordt ingeschakeld via het setupveld **Use local MinerU API**. PyPI bevat pakketten met vergelijkbare namen en forks. Het geïnstalleerde pakket wordt geverifieerd als precies [`mineru-mcp`](https://pypi.org/project/mineru-mcp/), en de code en de routes worden beoordeeld voordat private bestanden worden verwerkt.

<a id="install-into-an-isolated-application-local-environment"></a>
### Installeren in een geïsoleerde, applicatie-locale omgeving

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

De help-uitvoer bevestigt dat het pakket zonder de server te starten succesvol wordt geïmporteerd.

<a id="cairnmark-service-values-1"></a>
### CairnMark-servicewaarden

| Veld | Waarde |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absolute pad opgeslagen in `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Setupwaarden voor een lokale service:

| Setupveld | Waarde |
| --- | --- |
| Use local MinerU API | Aan |
| Local MinerU API base URL | `http://127.0.0.1:8100` voor het lokale MinerU 4.1.7-voorbeeld |
| Remote MinerU API base URL | Standaardwaarde. Genegeerd in lokale modus |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

De CLI van het pakket schrijft startupbanners naar standard output, wat het stdio MCP-protocol verstoort. De bovenstaande alternatieve Args-waarde start de server rechtstreeks en houdt standard output gereserveerd voor MCP-berichten. Versie 1.0.0 weigert ook zonder API key te starten, ook niet in lokale modus. De niet-lege placeholder `local` voldoet aan die startupcontrole en wordt niet verzonden naar de lokale `/file_parse`-route.

`mineru-mcp==1.0.0` installeert een oudere MCP SDK die niet compatibel is met Pydantic 2.14. De pin op Pydantic 2.13.5 voorkomt een fout tijdens het importeren. Een bestaande applicatie-locale omgeving wordt gerepareerd met:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

De pin herstelt alleen het starten van het proces. Het communitypakket post documenten naar `/file_parse`, terwijl MinerU 4.1.7 zijn verwerkingsworkflow via `/v1/tasks` beschikbaar stelt. Het communitypakket kan daarom geen documenten parsen met de MinerU 4.1.7 API op `http://127.0.0.1:8100`, ook al meldt `/v1/health` dat alles gezond is. `mineru-selfhosted-mcp` biedt deze API. Voor het testen van het communitypakket is een verouderde MinerU API nodig die `/file_parse` implementeert.

Testprompts:

> Roep `get_ocr_languages` aan en toon vijf taalcodes, inclusief Engels indien
> beschikbaar. Parse geen document.

> Parse met behulp van de lokale API-modus `C:/absolute/path/test.pdf` met OCR uitgeschakeld en
> taal `en`. Geef de Markdown-titel en de eerste alinea terug en vermeld de
> outputmap.

---

<a id="4-official-cloud-service-mineru-open-mcp"></a>
## 4. Officiële cloudservice: `mineru-open-mcp`

Dit is het officiële MCP-pakket van MinerU. Het is niet self-hosted en verzendt het geselecteerde document naar de MinerU-cloud. Zonder token gebruikt het de Flash-modus: alleen Markdown-uitvoer met een maximum van 20 pagina's en 10 MB. De [MinerU API-documentatie](https://mineru.net/apiManage/docs) beschrijft deze Flash-limieten. De modus is niet geschikt voor vertrouwelijke documenten.

<a id="prepare-the-uv-cache-1"></a>
### De uv-cache voorbereiden

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

`Ctrl+C` stopt de server. De offline Args-waarde:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

<a id="cairnmark-service-values-2"></a>
### CairnMark-servicewaarden

| Veld | Waarde |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absolute pad afgedrukt als `$Uvx` |
| Args | Volledige JSON-op één regel zoals hierboven afgedrukt |

| Setupveld | Waarde |
| --- | --- |
| MinerU cloud API token | Leeg voor Flash-modus, anders het persoonlijke token |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Genegeerd in stdio-modus |

Flash-modustest met een niet-vertrouwelijk document:

> Parse pagina's 1-2 van `C:/absolute/path/public-test.pdf` met de MinerU Flash-modus.
> Geef de Markdown-koppen terug, identificeer de aangeroepen tool en rapporteer een cloud-
> URL of een lokaal opgeslagen outputpad.

Test met externe URL:

> Parse de eerste twee pagina's van deze openbare PDF-URL naar Markdown. Behoud
> tabellen en formules en vermeld de exacte aangeroepen MinerU-tool: `PUBLIC_PDF_URL`.

---

<a id="5-minimal-fastmcp-wrapper-mineru-fastmcp-wrapper"></a>
## 5. Minimale FastMCP-wrapper: `mineru-fastmcp-wrapper`

De wrapper is van toepassing wanneer een self-hosted API een synchrone multipart-route beschikbaar stelt die compatibel is met `/file_parse` of `/v1/file_parse`. De algemene `/v1/tasks` API van MinerU 4.x gebruikt stappen voor aanmaken, uploaden, pollen en downloaden. `mineru-selfhosted-mcp` biedt deze API, en de lichte wrapper blijft uitbreidingsvrij.

Er wordt een geïsoleerde omgeving aangemaakt:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Een wrapperomgeving aangemaakt met Pydantic 2.14 wordt gerepareerd voordat de server start:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

FastMCP 2.11.2 installeert MCP SDK 1.10.1, die een interne Pydantic-helper importeert die door Pydantic 2.14 is verwijderd. De pin op 2.13.5 houdt de SDK importeerbaar.

De wrapper wordt opgeslagen als `mcp_tools/mineru-fastmcp-wrapper/server.py`:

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

Een enkele start van de wrapper, gevolgd door `Ctrl+C` zodra de wrapper de stdio-wachtstatus bereikt:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

<a id="cairnmark-service-values-3"></a>
### CairnMark-servicewaarden

| Veld | Waarde |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Absolute pad opgeslagen in `$WrapperPython` |
| Args | JSON-array met het absolute pad van `server.py` |

PowerShell genereert het Args-veld, waardoor handmatig geëscapte backslashes worden vermeden:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Setupveld | Waarde |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Leeg, tenzij de service het vereist |
| Synchronous parse route | Komt overeen met de API: `/file_parse` of `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Wrappertest:

> Gebruik `parse_document` op `C:/absolute/path/test.pdf`. Geef de Markdown-titel,
> de eerste alinea en het absolute opgeslagen Markdown-pad terug.

---

<a id="6-updating-secrets-and-troubleshooting"></a>
## 6. Bijwerken, secrets en probleemoplossing

Setupwaarden worden alleen doorgegeven aan het gestarte MCP-proces. Velden van het type wachtwoord worden versleuteld opgeslagen en verschijnen noch in Args noch in het formulier nadat is opgeslagen.

De CairnMark-timeout wordt gemeten in milliseconden. `1800000` komt overeen met de gangbare parsingtimeout van 1800 seconden van de pakketten.

| Probleem | Oorzaak en oplossing |
| --- | --- |
| `spawn ... ENOENT` | **Command** is geen absoluut pad naar een uitvoerbaar bestand. |
| **Args must be a JSON array of strings** | De JSON-array op één regel is foutief opgebouwd, of er is een PowerShell-variabelenaam geplakt in plaats van de output ervan. |
| Een health check slaagt, maar parsing mislukt | Een geslaagde health check bewijst geen API-compatibiliteit. De routes die door het geïnstalleerde MCP-pakket worden verwacht, worden vergeleken met de versie van de MinerU-server. |
| Een offline uv-start mislukt | Het online cachecommando wordt opnieuw uitgevoerd en mag starten, gevolgd door `Ctrl+C`. Vervolgens worden de `--offline` Args hersteld. |
| Tools gewijzigd na een pakketupdate | **Refresh** in de MCP-instellingen laadt de lijst met tools opnieuw. Nieuw ontdekte toolnamen worden beoordeeld voordat ze worden ingeschakeld. |

Zie **[MCP tool handling](./mcp-tools.md)** voor globale toolschakelaars, snelle automatische scope, executielimieten en het refreshgedrag van services.