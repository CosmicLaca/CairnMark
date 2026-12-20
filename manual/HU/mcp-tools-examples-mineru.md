# MinerU MCP telepítési és tesztelési példák

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez az útmutató négy MinerU MCP lehetőséget készít elő a CairnMark számára:

1. `mineru-selfhosted-mcp`, egy híd egy olyan MinerU API-hoz, amelyet Ön irányít;
2. `mineru-mcp`, a régebbi közösségi csomag helyi és felhős módokkal;
3. `mineru-open-mcp`, a MinerU hivatalos felhős MCP szolgáltatása; és
4. `mineru-fastmcp-wrapper`, egy kis helyi wrapper egy kompatibilis szinkron
   MinerU végponthoz.

Az alábbi parancsok csak útmutatások. A CairnMark nem telepíti automatikusan
ezeket a csomagokat, és a repó nem tartalmaz letöltött MCP
csomagokat, privát szolgáltatásdeklarációkat, tokeneket vagy generált dokumentumokat.

A jelenlegi csomagleírások elérhetők a PyPI-on a
[`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/),
[`mineru-mcp`](https://pypi.org/project/mineru-mcp/) és
[`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/) oldalakon. A MinerU jelenlegi
self-hosted API-ját a
[hivatalos MinerU repó](https://github.com/opendatalab/MinerU) dokumentálja.

> **Dokumentum-adatvédelem:** a `mineru-open-mcp` dokumentumokat küld a MinerU felhőjébe.
> A `mineru-selfhosted-mcp`, a `mineru-mcp` helyi módban, valamint a wrapper
> dokumentumokat a CairnMark beállítási mezőiben mentett pontos API-címre küldi.
> Ellenőrizze ezt a címet a szolgáltatás engedélyezése előtt.

## Előnyök és gyors összehasonlítás

A négy MCP-lehetőség lehetővé teszi, hogy a MinerU-t a chat asszisztens hívja,
ahelyett hogy külön manuális feltöltési és átmásolási munkafolyamatra lenne szükség:

- a `mineru-selfhosted-mcp` a legszélesebb automatizálást nyújtja jelenlegi
  self-hosted MinerU API-hoz, beleértve az állapotkezelést (health), a parserelést, a léptetéses feltöltéseket (staged uploads), a könyvtárakat
  és a karbantartási eszközöket.
- a `mineru-mcp` egy két eszközből álló, kis felületet biztosít régebbi kompatibilis MinerU
  API-khoz, és tartalmaz OCR-nyelv felfedezést is.
- a `mineru-open-mcp` hivatalos felhős parserelést nyújt helyi
  MinerU szerver működtetése nélkül, és kényelmes nem bizalmas teszt dokumentumokhoz.
- a `mineru-fastmcp-wrapper` minimális, és könnyen auditálható vagy testreszabható, ha a
  helyi API rendelkezik egyszerű szinkron parserelési útvonallal.

| Lehetőség | Feldolgozási hely | Fő előny | Kompatibilis API | Legjobb felhasználás | Fő korlátozás |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | A saját helyi vagy távoli self-hosted szervere | Legsúlyosabb eszközkészlet és a legjobb automatizálás | Jelenlegi, feladatalapú MinerU API-k, mint például a `/v1/tasks` | Ismétlődő privát dokumentum munkafolyamatok, amelyeket a chatből irányít | Több eszköz és konfiguráció, mint amit egy egyszerű feltöltés megkíván |
| `mineru-mcp` | Helyi API helyi módban; felhő távoli módban | Egyszerű parserelés plusz OCR-nyelv felfedezés | Öreg helyi API-k, amelyek `/file_parse`-t nyújtanak | Régebbi kompatibilis MinerU telepítés tesztelése | Az 1.0.0 verzió függőség- és stdio megkerüléseket igényel, és nem parserel a MinerU 4.1.7-n keresztül |
| `mineru-open-mcp` | MinerU felhő | Hivatalos szolgáltatás, nem kell helyi MinerU szervert karbantartani | MinerU felhő API | Gyors tesztek nyilvános vagy nem bizalmas fájlokkal | A dokumentumok elhagyják a gépet; a Flash módnak fájl- és kimeneti korlátai vannak |
| `mineru-fastmcp-wrapper` | Az Ön által konfigurált MinerU szerver | Kis, auditálható kód egyetlen fókuszált eszközzel | Szinkron `/file_parse` vagy `/v1/file_parse` | Egyedi vagy régi API ismert válaszformátummal | Feladatalapú API-khoz és eltérő válaszformátumokhoz testre kell szabni |
| Helyi MinerU MCP nélkül | A saját helyi MinerU szervere | Legkevesebb komponens, függőség és protokollréteg | Amit a helyi feltöltő kliens közvetlenül támogat | Egyszeri feltöltések, amikor csak a konvertált dokumentumra van szükség | Az asszisztens nem indíthat parserelést, nem választhat eszközöket, nem ellenőrizhet állapotot, és nem automatizálhat további lépéseket |

Egyetlen feltöltött dokumentum esetén a közvetlen, MCP nélküli helyi MinerU általában
a jobb választás: gyorsabban indul, kevesebb hibaforrása van, elkerüli az MCP eszköz
kiválasztásának és kontextus terhelésének problémáját, és közvetlenebbül mutatja az API hibákat. Használjon MCP-t
akkor, amikor az asszisztensnak ismételten kell dokumentumokat kiválasztania, parserelést indítania,
állapotot (health) ellenőriznie, több fájlt feldolgoznia, vagy automatikusan folytatnia a visszatérő
Markdown-nal. MinerU 4.1.7 esetén a `mineru-selfhosted-mcp` ajánlott, ha ezekre az automatizált
képességekre van szükség.

---

## 1. PowerShell és uv előkészítése

Nyisson meg PowerShell-t a CairnMark repó gyökerében:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Ellenőrizze a Pythont és az uv-t:

```powershell
py --version
uv --version
uvx --version
```

Ha az uv hiányzik, telepítse, nyissa meg újra a PowerShell-t, és hozza létre újra a `$ProjectRoot`-ot:

```powershell
winget install --id=astral-sh.uv -e
```

Jegyezze fel az abszolút futtathatófájl-utakat. A CairnMark **Command** mezőjében
mindig abszolút utat kell használni:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

A CairnMarkban nyissa meg a **Home → MCP settings → Add new custom MCP service** menetet.
Adja meg a szolgáltatás nevét pontosan úgy, ahogy ez az útmutató megjeleníti. A pontos név
választja ki a hozzá tartozó, verziókezelt `static/tool-setup-*.json` beállítási panelt. Egy új
szolgáltatás mentése után frissítse az eszközeit, engedélyezze a szükséges aleszközöket,
mentse az MCP beállításokat.

---

## 2. Self-hosted híd: `mineru-selfhosted-mcp`

Ez a javasolt lehetőség, amikor a MinerU API a saját gépén, vagy egy
ön által irányított szerveren fut. A jelenlegi csomag állapotkezelési (health), dokumentum-,
könyvtár-, léptetéses feltöltési (staged-upload), OCR-nyelv- és takarítási eszközöket nyújt.

### A uv cache előkészítése

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

Miután a csomag letöltődött és a stdio szerver elindult, nyomja meg a `Ctrl+C`-t.
Nyomtassa ki az offline Args értéket:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

### CairnMark szolgáltatás értékek

| Mező | Érték |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Az `$Uvx`ként kinyomtatott abszolút út |
| Args | Fent kiíratott teljes egy soros JSON |

A beállítási panel a következő folyamat-környezeti értékeket supply-álja (szolgáltatja):

| Beállítási mező | Helyi teszt érték | Távoli self-hosted teszt érték |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (current releases) | Üres, hacsak nem szükséges | Szerver token, ha szükséges |
| MinerU API token (legacy releases) | Üres | Csak olyan kiadásnál, amely dokumentálja a `MINERU_API_TOKEN`-t |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Ki | Ki, hacsak a hídnak kell használnia egy konfigurált proxyt |
| Log directory | Opcionális helyi abszolút út | Opcionális helyi abszolút út |
| Published download directory | Üres a helyi stdiohoz | Csak hostolt HTTP módban állítsa be |
| Published download base URL | Üres a helyi stdiohoz | Nyilvános letöltési URL hostolt HTTP módban |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio`, amikor a CairnMark indítja a hidat |
| HTTP bind host / port | Hagyja az alapértelmezéseket | Csak akkor használatos, ha az MCP szervert külön hostolja |
| Staged upload directory | Opcionális | Szerver oldali könyvtár hostolt HTTP módban |

**Mindig állítsa be explicit a MinerU API base URL-t.** Néhány közzétett kiadás
alapértelmezetten egy külső IP-címet használ. Soha ne támaszkodjon erre az alapértelmezésre:
az elhagyott cím olyan szerverre küldhet dokumentumokat, amelyet nem Ön irányít. A jelenlegi kiadások
dokumentálják a `MINERU_API_KEY`-t; a régebbi kiadások a `MINERU_API_TOKEN`-t használták. Csak azt a mezőt
állítsa be, amelyet a telepített kiadás támogat.

Távoli teszteléshez először Ön maga ellenőrizze a távoli API-t dokumentum feltöltése nélkül:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

Reszeljen VPN-t, SSH alagutat vagy HTTPS reverse proxy-t. Ne tegye ki
hitelesítés nélküli MinerU API-t közvetlenül a nyilvános internet felé.

### Teszt promptok

Csak állapotkezelési (health) teszt:

> Call `mineru_health`. Report the configured API address, response status, and
> service version or capabilities. Do not upload or parse a document.

Helyi parserelési teszt:

> Parse the local document at `C:/absolute/path/test.pdf`. Return Markdown,
> preserve headings and tables, and report the exact MinerU tool called,
> elapsed time, completed file count, and failed file count.

Távoli híd teszt:

> Use the configured self-hosted MinerU service to parse
> `C:/absolute/path/test.pdf`. Return only the first two headings and the first
> paragraph, then report whether a ZIP or download URL was created.

Takarítási teszt:

> List what the MinerU log cleanup tool would remove when keeping the last
> seven days. Do not delete anything unless the tool supports a dry run; if it
> does not, explain that and stop.

---

## 3. Közösségi csomag: `mineru-mcp`

Ez a csomag a `parse_documents` és `get_ocr_languages` eszközöket nyújtja. A helyi
módot a `USE_LOCAL_API=true` irányítja. A PyPI-on hasonló nevű csomagok és forkok
vannak, ezért győződjön meg róla, hogy a telepített csomag pontosan
a [`mineru-mcp`](https://pypi.org/project/mineru-mcp/), és privát fájlok feldolgozása előtt
tekintse át a karbantartóját és az útvonalait.

### Telepítés izolált, alkalmazáshelyi (application-local) környezetbe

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

A help kimenet megerősíti, hogy a csomag sikeresen betöltődik a szerver
elindítása nélkül.

### CairnMark szolgáltatás értékek

| Mező | Érték |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | A `$CommunityPython`-ben tárolt abszolút út |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Használja ezeket a beállítási értékeket a helyi szolgáltatásához:

| Beállítási mező | Érték |
| --- | --- |
| Use local MinerU API | Be |
| Local MinerU API base URL | `http://127.0.0.1:8100` a helyi MinerU 4.1.7 példához |
| Remote MinerU API base URL | Hagyja az alapértelmezést; helyi módban figyelmen kívül hagyott |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

A csomag CLI-je elindító szalagokat (banner) ír a szabványos kimenetre (standard output),
ami rontja a stdio MCP protokollt. A fenti alternatív Args érték közvetlenül indítja a szervert,
és a szabványos kimenetet az MCP üzenetek számára tartja fenn. A 1.0.0 verzió
emellett a `MINERU_API_KEY` nélkül megtagadja az indulást, helyi módban is; a nem üres
`local` placeholder kielégíti ezt az indulási ellenőrzést, és nem kerül elküldésre a helyi
`/file_parse` útvonalra.

A `mineru-mcp==1.0.0` jelenleg egy régebbi MCP SDK-ot telepít, amely nem kompatibilis
a Pydantic 2.14-gyel. A Pydantic 2.13.5-ra rögzítése megakadályozza, hogy az MCP folyamat
a betöltés (import) közben hibázzon. Egy meglévő alkalmazáshelyi környezet javításához
futtassa:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

Ez a függőség-rögzítés csak a folyamat elindulását javítja. A közösségi csomag
dokumentumokat küld a `/file_parse` útvonalra, míg a MinerU 4.1.7 feldolgozási munkafolyamatát
a `/v1/tasks` útvonalon nyújtja. Ezért a közösségi csomag nem tud dokumentumokat parserelni
a `http://127.0.0.1:8100` MinerU 4.1.7 API-val, még akkor sem, ha a
`/v1/health` egészségesnek jelenti. Ehhez az API-hoz használja a `mineru-selfhosted-mcp`-et,
vagy futtasson egy régi MinerU API-t, amely megvalósítja a `/file_parse`-t, amikor a közösségi
csomagot teszteli.

Teszt promptok:

> Call `get_ocr_languages` and show five language codes, including English if
> available. Do not parse a document.

> Using local API mode, parse `C:/absolute/path/test.pdf` with OCR disabled and
> language `en`. Return the Markdown title and first paragraph, and state the
> output directory.

---

## 4. Hivatalos felhős szolgáltatás: `mineru-open-mcp`

Ez a MinerU hivatalos MCP csomagja, de nem self-hosted. A kiválasztott dokumentumot
a MinerU felhőszolgáltatásába küldi. Token nélkül Flash módot használ: csak Markdown kimenetelt,
maximum 20 oldallal és 10 MB-mal. A jelenlegi
[MinerU API dokumentáció](https://mineru.net/apiManage/docs) leírja ezeket a
Flash korlátokat. Ne használja ezt a módot bizalmas dokumentumokhoz.

### A uv cache előkészítése

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

Nyomja meg a `Ctrl+C`-t, majd nyomtassa ki az offline Args értéket:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

### CairnMark szolgáltatás értékek

| Mező | Érték |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Az `$Uvx`ként kinyomtatott abszolút út |
| Args | Fent kiíratott teljes egy soros JSON |

| Beállítási mező | Érték |
| --- | --- |
| MinerU cloud API token | Üres a Flash módban; egyébként az Ön tokenje |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | stdio módban figyelmen kívül hagyott |

Flash módozat tesztelése nem bizalmas dokumentummal:

> Parse pages 1-2 of `C:/absolute/path/public-test.pdf` using MinerU Flash mode.
> Return the Markdown headings, identify the called tool, and report any cloud
> URL or locally saved output path.

Távoli URL teszt:

> Parse the first two pages of this public PDF URL into Markdown. Preserve
> tables and formulas and list the exact MinerU tool called: `PUBLIC_PDF_URL`.

---

## 5. Minimális FastMCP wrapper: `mineru-fastmcp-wrapper`

Ezt csak akkor használja, ha a self-hosted API-ja szinkron multipart útvonalat nyújt,
amely kompatibilis a `/file_parse` vagy `/v1/file_parse` útvonallal. A MinerU 4.x általános
`/v1/tasks` API-ja create, upload, poll és download lépéseket használ; ehhez az API-hoz
reszelje a `mineru-selfhosted-mcp`-et ennek a könnyű wrappernek a bővítése helyett.

Hozzon létre egy izolált környezetet:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Ha a wrapper környezetet már Pydantic 2.14-gyel hozták létre, javítsa meg, mielőtt elindítja a
szervert:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

A FastMCP 2.11.2 az MCP SDK 1.10.1-et telepíti, amely egy olyan Pydantic belső segédfüggvényt
importál, amelyet a Pydantic 2.14-ben eltávolítottak. A 2.13.5-ös rögzítés tartható beimportálhatóvá
az SDK-t.

Mentse a következőt `mcp_tools/mineru-fastmcp-wrapper/server.py` néven:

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

Indítsa el egyszer, és nyomja meg a `Ctrl+C`-t, miután elérte a stdio várakozási állapotot:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

### CairnMark szolgáltatás értékek

| Mező | Érték |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | A `$WrapperPython`-ben tárolt abszolút út |
| Args | JSON tömb, amely tartalmazza az abszolút `server.py` utat |

Generálja le az Args mezőt, ahelyett, hogy escape-elt backslash-eket gépelne be:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Beállítási mező | Érték |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Üres, hacsak a szolgáltatása igényli |
| Synchronous parse route | Eggyeztesse az API-jával: `/file_parse` vagy `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Wrapper teszt:

> Use `parse_document` on `C:/absolute/path/test.pdf`. Return the Markdown
> title, the first paragraph, and the absolute saved Markdown path.

---

## 6. Frissítés, titkok és hibaelhárítás

- A belsőleg `env:` előtaggal ellátott beállítási mezők csak az indított
  MCP folyamathozadódnak át. A jelszó típusú mezők a CairnMark titkosított
  titokkezelését (secret handling) használva tárolódnak, és nem kerülnek az Args-hoz,
  illetve mentés után nem jelennek meg újra.
- A CairnMark-ban az időtúllépés (timeout) ezredmásodpercben van mérve. A `1800000`
  a csomagok gyakori 1800 másodperces parserelési időtúllépésének felel meg.
- A `spawn ... ENOENT` azt jelenti, hogy a **Command** nem abszolút futtathatófájl-út.
- A **Args must be a JSON array of strings** azt jelenti, hogy az egy soros JSON tömb
  hibás, vagy egy PowerShell változó neve lett beillesztve annak kimenete helyett.
- A sikeres állapotkezelési (health) ellenőrzés nem bizonyítja az API kompatibilitását.
  Ellenőrizze a telepített MCP csomag elvárt útvonalait a MinerU szerver verziójához képest.
- Ha egy offline uv indítás sikertelen, futtassa újra az online cache parancsot, hagyja
  elindulni, nyomja meg a `Ctrl+C`-t, és állítsa vissza az `--offline` Args-ot.
- Csomagfrissítés után válassza a **Refresh** lehetőséget az MCP beállításokban, és
  tekintse át az újonnan felfedezett eszköz neveket az engedélyezés előtt.

Ne commit-olja ezeket a generált helyeket:

| Hely | Ok |
| --- | --- |
| `mcp_tools/mineru-*/` | Letöltött környezetek, cache-ek, wrapper és kimenet |
| `services/custom_mcp.json` | Gépspecifikus parancsok és argumentumok |
| `instance/tools.db` | Helyi kapcsolók, titkosított beállítási értékek és cache-elt eszközök |
| `C:/mineru-out` | Parserelt dokumentum tartalom |

A globális eszközkapcsolókhoz, a gyors automatikus hatókörhöz (quick automatic scope), a végrehajtási
korlátokhoz és a szolgáltatás frissítési viselkedéshez ugorjon vissza a **[MCP tool handling](./mcp-tools.md)**
oldalra.