# MinerU MCP telepítési és tesztelési példák

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | 

---

A CairnMark számára négy MinerU MCP-lehetőség áll rendelkezésre:

1. `mineru-selfhosted-mcp`: híd egy a felhasználó ellenőrzése alatt álló MinerU API-hoz
2. `mineru-mcp`: a régebbi közösségi csomag helyi és felhős módokkal
3. `mineru-open-mcp`: a MinerU hivatalos felhő-MCP-szolgálata
4. `mineru-fastmcp-wrapper`: egy kis helyi wrapper, amely kompatibilis a szinkron MinerU-végponttal

Az alábbi parancsok csak útmutatások. A CairnMark egyik csomagot sem telepíti automatikusan, és a repó nem tartalmaz letöltött MCP-csomagokat, privát szolgáltatásdeklarációkat, tokeneket vagy generált dokumentumokat.

A csomagok leírásai elérhetők a PyPI-on a [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) és [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/) oldalakon. A jelenlegi self-hosted API-t a [hivatalos MinerU repó](https://github.com/opendatalab/MinerU) dokumentálja.

> **Dokumentum-adatvédelem:** a `mineru-open-mcp` dokumentumokat küld a MinerU felhőjébe. A `mineru-selfhosted-mcp`, a helyi módban futó `mineru-mcp` és a wrapper a dokumentumokat a CairnMark beállítási mezőiben mentett pontos API-címre küldi. A címet ellenőrzik, mielőtt a szolgáltatás engedélyezésre kerül.

## Összehasonlítás

Az MCP-lehetőségek lehetővé teszik, hogy a chat-asszisztens hívja a MinerU-t, így nem szükséges külön, kézi feltöltési és átmásolási munkafolyamat.

| Lehetőség | Feldolgozási hely | Fő előny | Kompatibilis API | Optimális használat | Fő korlátozás |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Helyi vagy távoli, saját üzemeltetésű szerver | A legszemélyesebb eszközkészlet (health, parsing, staged uploads, libraries, maintenance) és a legjobb automatizálás | Jelenlegi, feladatalapú MinerU API-k, például a `/v1/tasks` | Ismétlődő, privát dokumentumokon végzett munkafolyamatok, amelyeket a chatből irányítanak | Több eszköz és konfiguráció, mint egy egyszerű feltöltés igényelne |
| `mineru-mcp` | Helyi API helyi módban, felhő távoli módban | Kéteszközös felület OCR-nyelv-felismeréssel | Örökölt helyi API-k, amelyek `/file_parse` pontot nyújtanak | Régebbi, kompatibilis MinerU-telepítés tesztelése | Az 1.0.0 verzió függőségi és stdio megkerülő megoldásokat igényel, és nem dolgoz fel a MinerU 4.1.7 segítségével |
| `mineru-open-mcp` | MinerU felhő | Hivatalos szolgáltatás, amelyhez nem kell helyi MinerU szervert üzemeltetni | MinerU felhő API | Gyors tesztek nyilvános vagy nem bizalmas fájlokkal | A dokumentumok elhagyják a gépet. A Flash módnak fájl- és kimeneti korlátai vannak |
| `mineru-fastmcp-wrapper` | A konfigurált MinerU szerver | Kis, auditálható kód egy fókuszált eszközzel | Szinkron `/file_parse` vagy `/v1/file_parse` | Egyedi vagy örökölt API ismert válaszformátummal | Alakítani kell feladatalapú API-khoz és más válaszformátumokhoz |
| Helyi MinerU MCP nélkül | Helyi MinerU szerver | Legkevesebb komponens, függőség és protokollréteg | Amikor a helyi feltöltő kliens közvetlenül támogatja | Egyszeri feltöltések, amelyekre csak a konvertált dokumentum szükséges | A chat-asszisztens nem indíthat parsinget, nem választhat eszközöket, nem ellenőrizhet állapotot és nem automatizálhat lépéseket |

Egyetlen feltöltött dokumentum esetén a közvetlen, MCP nélküli helyi MinerU általában a jobb választás. Gyorsabban indul, kevesebb hibaponttal rendelkezik, elkerüli az eszközválasztási és kontextusterhelést, és közvetlenebbül mutatja az API-hibákat. Az MCP akkor alkalmazandó, ha az asszisztens ismételten kiválasztja a dokumentumokat, elindítja a parsinget, ellenőrzi az állapotot, több fájlt dolgoz fel, vagy automatikusan folytatja a visszatért Markdown-nal. A MinerU 4.1.7 esetén a `mineru-selfhosted-mcp` látja el ezeket az automatizált képességeket.

---

## 1. PowerShell és uv előkészítése

A PowerShell a CairnMark repó gyökerében nyílik meg:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

A Python és az uv ellenőrzése:

```powershell
py --version
uv --version
uvx --version
```

A hiányzó uv-t így telepíti, ezután a PowerShell újraindítása és a `$ProjectRoot` újbóli létrehozása követi:

```powershell
winget install --id=astral-sh.uv -e
```

A CairnMark **Command** mezője mindig abszolút útvonalat kap:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

A **Home → MCP settings → Add new custom MCP service** lehetőséggel adható hozzá az egyes szolgáltatások. A szolgáltatás nevét pontosan úgy kell megadni, ahogy ez az útmutató megjeleníti, mert a név választja ki a hozzá tartozó beállítási panelt. Egy új szolgáltatás mentése után a **Refresh** betölti az eszközeit, az szükséges alműködtetők engedélyezésre kerülnek, majd az MCP-beállítások mentésre kerülnek.

---

## 2. Self-hosted híd: `mineru-selfhosted-mcp`

Ez a javasolt lehetőség akkor, ha a MinerU API a helyi gépen, vagy a felhasználó ellenőrzése alatt álló szerveren fut. A jelenlegi csomag health, dokumentum, könyvtár, staged-upload, OCR-nyelv és takarítási eszközöket nyújt.

### Az uv gyorsítótár előkészítése

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

A `Ctrl+C` leállítja a szervert, miután a csomag letöltődött és a stdio szerver elindult. Az offline Args-érték:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

### CairnMark szolgáltatás-értékek

| Mező | Érték |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Az `$Uvx`-be elmentett abszolút útvonal |
| Args | Fent kiíratott, teljes egy soros JSON |

A beállítási panel ezeket az értékeket adja át az elindított folyamatnak:

| Beállítási mező | Helyi tesztérték | Távoli, saját üzemeltetésű tesztérték |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (current releases) | Üres, hacsak nem szükséges | Szerver-token, ha szükséges |
| MinerU API token (legacy releases) | Üres | Csak olyan kiadásnál, amely dokumentál egy tokent |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Ki | Ki, hacsak a hídnak kell egy konfigurált proxyt használnia |
| Log directory | Opcionális helyi abszolút útvonal | Opcionális helyi abszolút útvonal |
| Published download directory | Helyi stdio esetén üres | Csak távoli HTTP módban kell beállítani |
| Published download base URL | Helyi stdio esetén üres | Nyilvános letöltési URL távoli HTTP módban |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio`, amikor a CairnMark indítja a hidat |
| HTTP bind host / port | Alapértelmezett | Csak akkor használatos, ha a MCP-szervert külön üzemeltetik |
| Staged upload directory | Opcionális | Szerveroldali könyvtár távoli HTTP módban |

**A MinerU API base URL-t mindig kifejezetten kell beállítani.** Néhány közzétett kiadás alapértelmezett külső IP-címet használ, és az elmaradt cím a dokumentumokat a felhasználó ellenőrzése alatti szerverre küldheti. A jelenlegi kiadások API key-t, a régebbiek API token-t használnak. Csak azt a mezőt kell beállítani, amelyet a telepített kiadás támogat.

A távoli API-t először ellenőrizni kell, dokumentum feltöltése nélkül:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

VPN, SSH-alagút vagy HTTPS reverse proxy javasolt. A hitelesítés nélküli MinerU API-t nem szabad közvetlenül a nyilvános interneten kitenni.

### Tesztpromptok

Csak health-teszt:

> Call `mineru_health`. Report the configured API address, response status, and
> service version or capabilities. Do not upload or parse a document.

Helyi parsing-teszt:

> Parse the local document at `C:/absolute/path/test.pdf`. Return Markdown,
> preserve headings and tables, and report the exact MinerU tool called,
> elapsed time, completed file count, and failed file count.

Távoli híd-teszt:

> Use the configured self-hosted MinerU service to parse
> `C:/absolute/path/test.pdf`. Return only the first two headings and the first
> paragraph, then report whether a ZIP or download URL was created.

Takarítási teszt:

> List what the MinerU log cleanup tool would remove when keeping the last
> seven days. Do not delete anything unless the tool supports a dry run; if it
> does not, explain that and stop.

---

## 3. Közösségi csomag: `mineru-mcp`

A csomag a `parse_documents` és `get_ocr_languages` funkciókat nyújtja. A helyi módot a **Use local MinerU API** beállítási mező kapcsolja be. A PyPI-on hasonló nevű csomagok és forkok találhatók. A telepített csomagot pontosan a [`mineru-mcp`](https://pypi.org/project/mineru-mcp/)-ként kell ellenőrizni, és a karbantartóját és útvonalait át kell vizsgálni, mielőtt privát fájlokat dolgoznának fel.

### Telepítés elkülönített, alkalmazáshelyi környezetbe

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

A help kimenet megerősíti, hogy a csomag sikeresen betöltődik, a szerver indítása nélkül.

### CairnMark szolgáltatás-értékek

| Mező | Érték |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | A `$CommunityPython`-be elmentett abszolút útvonal |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Beállítási értékek helyi szolgáltatáshoz:

| Beállítási mező | Érték |
| --- | --- |
| Use local MinerU API | Be |
| Local MinerU API base URL | `http://127.0.0.1:8100` a helyi MinerU 4.1.7-es példához |
| Remote MinerU API base URL | Alapértelmezett. Helyi módban figyelmen kívül hagyott |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

A csomag CLI elindító szalagokat ír a standard outputra, ami rontja a stdio MCP-protokollt. A fenti alternatív Args-érték közvetlenül indítja a szervert, és a standard outputt az MCP-üzeneteknek tartja fenn. A 1.0.0 verzió API key nélkül megtagadja az indulást, még helyi módban is. A nem üres `local` helyőrző kielégíti ezt az indulási ellenőrzést, és nem kerül továbbításra a helyi `/file_parse` útvonalra.

A `mineru-mcp==1.0.0` egy régebbi MCP SDK-t telepít, amely nem kompatibilis a Pydantic 2.14-gyel. A Pydantic 2.13.5-ra rögzítése megakadályozza a betöltési hibát. Egy meglévő alkalmazáshelyi környezetet így javítható:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

A rögzítés csak a folyamat indulását javítja. A közösségi csomag a dokumentumokat a `/file_parse` útvonalra küldi, míg a MinerU 4.1.7 feldolgozási munkafolyamatát a `/v1/tasks` útvonalon nyújtja. Ezért a közösségi csomag nem tud dokumentumokat feldolgozni a `http://127.0.0.1:8100` MinerU 4.1.7 API-val, akkor sem, ha a `/v1/health` egészségesnek jelenti. Ezt az API-t a `mineru-selfhosted-mcp` látja el. A közösségi csomag teszteléséhez örökölt MinerU API szükséges, amely megvalósítja a `/file_parse`-t.

Tesztpromptok:

> Call `get_ocr_languages` and show five language codes, including English if
> available. Do not parse a document.

> Using local API mode, parse `C:/absolute/path/test.pdf` with OCR disabled and
> language `en`. Return the Markdown title and first paragraph, and state the
> output directory.

---

## 4. Hivatalos felhő-szolgáltatás: `mineru-open-mcp`

Ez a MinerU hivatalos MCP-csomaga. Nem self-hosted, és a kiválasztott dokumentumot a MinerU felhőjébe küldi. Token nélkül Flash módot használ: csak Markdown-kimenettel, maximum 20 oldallal és 10 MB-tal. A [MinerU API dokumentáció](https://mineru.net/apiManage/docs) leírja ezeket a Flash-korlátokat. A mód nem alkalmas bizalmas dokumentumokhoz.

### Az uv gyorsítótár előkészítése

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

A `Ctrl+C` leállítja a szervert. Az offline Args-érték:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

### CairnMark szolgáltatás-értékek

| Mező | Érték |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Az `$Uvx`-be elmentett abszolút útvonal |
| Args | Fent kiíratott, teljes egy soros JSON |

| Beállítási mező | Érték |
| --- | --- |
| MinerU cloud API token | Üres Flash módban, egyébként a személyes token |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Stdio módban figyelmen kívül hagyott |

Flash-módi teszt nem bizalmas dokumentummal:

> Parse pages 1-2 of `C:/absolute/path/public-test.pdf` using MinerU Flash mode.
> Return the Markdown headings, identify the called tool, and report any cloud
> URL or locally saved output path.

Távoli URL-teszt:

> Parse the first two pages of this public PDF URL into Markdown. Preserve
> tables and formulas and list the exact MinerU tool called: `PUBLIC_PDF_URL`.

---

## 5. Minimális FastMCP wrapper: `mineru-fastmcp-wrapper`

A wrapper akkor alkalmazandó, ha egy self-hosted API szinkron multipart útvonalat nyújt, amely kompatibilis a `/file_parse` vagy `/v1/file_parse` ponttal. A MinerU 4.x általános `/v1/tasks` API-ja create, upload, poll és download lépéseket használ. Ezt az API-t a `mineru-selfhosted-mcp` látja el, és a könnyű wrapper fejlesztetlenül marad.

Létrejön egy elkülönített környezet:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

A Pydantic 2.14-gyel létrehozott wrapper-környezetet a szerver indulása előtt javítani kell:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

A FastMCP 2.11.2 MCP SDK 1.10.1-et telepít, amely egy olyan Pydantic belső segédprogramot importál, amelyet a Pydantic 2.14 eltávolított. A 2.13.5-re rögzítés tartható be az SDK betölthetőségéhez.

A wrappert `mcp_tools/mineru-fastmcp-wrapper/server.py` néven kell menteni:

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

A wrappert elindítja, majd miután elérte a stdio várakozási állapotot, `Ctrl+C`-vel leállítja:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

### CairnMark szolgáltatás-értékek

| Mező | Érték |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | A `$WrapperPython`-be elmentett abszolút útvonal |
| Args | JSON tömb, amely tartalmazza az abszolút `server.py` útvonalat |

A PowerShell előállítja az Args mezőt, elkerülve az escape-elt backslash-ek begépelését:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Beállítási mező | Érték |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Üres, hacsak a szolgáltatás nem igényli |
| Synchronous parse route | Megfelel az API-nak: `/file_parse` vagy `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Wrapper-teszt:

> Use `parse_document` on `C:/absolute/path/test.pdf`. Return the Markdown
> title, the first paragraph, and the absolute saved Markdown path.

---

## 6. Frissítés, titkok és hibaelhárítás

A beállítási értékek csak az elindított MCP-folyamatnak adódnak át. A jelszó típusú mezők titkosítva tárolódnak, és mentés után sem jelennek meg sem az Args-ban, sem az űrlapon.

A CairnMark időtúllépési ideje milliszekundumban van megadva. A `1800000` a csomagok gyakori, 1800 másodperces parsing-időtúllépésének felel meg.

| Probléma | Ok és megoldás |
| --- | --- |
| `spawn ... ENOENT` | A **Command** nem abszolút futtatható útvonal. |
| **Args must be a JSON array of strings** | Az egy soros JSON-tömb hibás, vagy egy PowerShell-változó neve került beillesztésre a kimenete helyett. |
| A health-ellenőrzés sikeres, de a parsing sikertelen | A sikeres health-ellenőrzés nem bizonyítja az API-kompatibilitást. A telepített MCP-csomag által várt útvonalakat össze kell vetni a MinerU szerver verziójával. |
| Egy offline uv-indítás sikertelen | Az online gyorsítótár-parancs ismét lefut, és elindulhat a szerver, ezután `Ctrl+C`. Ezután az `--offline` Args visszaállítása történik. |
| Eszközök változtak egy csomagfrissítés után | Az MCP-beállításokban a **Refresh** újratölti az eszközlistát. Az újonnan felfedezett eszközneveket engedélyezésük előtt át kell vizsgálni. |

Az globális eszközkapcsolókról, a gyors automatikus hatókörről, a futtatási korlátozásokról és a szolgáltatás-frissítési viselkedésről a **[MCP tool handling](./mcp-tools.md)** fejezetet lásd.