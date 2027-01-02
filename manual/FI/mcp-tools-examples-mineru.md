<a id="mineru-mcp-installation-and-test-examples"></a>
# MinerU MCP:n asennus- ja testiesimerkit

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMarkissa on käytettävissä neljä MinerU MCP -vaihtoehtoa:

1. `mineru-selfhosted-mcp`: silta MinerU API:hen, joka on käyttäjän hallinnassa
2. `mineru-mcp`: vanhempi yhteisöpaketti paikallisella ja pilvitilalla
3. `mineru-open-mcp`: MinerUn virallinen pilvi-MCP-palvelu
4. `mineru-fastmcp-wrapper`: pieni paikallinen wrapperi yhteensopivalle synkroniselle MinerU-päätepisteelle

Alla olevat komennot ovat vain ohjeita. CairnMark ei asenna näitä paketteja automaattisesti, eikä repositoriossa ole ladattuja MCP-paketteja, yksityisten palvelujen määrittelyjä, token- tai luotuja asiakirjoja.

Pakkauskuvaukset ovat PyPI:ssä kohteissa [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) ja [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/). Nykyisen self-hosted API:n kuvaa [virallinen MinerU-repositorio](https://github.com/opendatalab/MinerU).

> **Asiakirjojen yksityisyys:** `mineru-open-mcp` lähettää asiakirjat MinerU-pilveen. `mineru-selfhosted-mcp`, `mineru-mcp` paikallisessa tilassa ja wrapperi lähettävät asiakirjat tarkalleen siihen API-osoitteeseen, joka on tallennettu niiden CairnMark-asetuskenttiin. Osoite tarkistetaan ennen kuin palvelu otetaan käyttöön.

<a id="comparison"></a>
## Vertailu

MCP-vaihtoehdot tekevät MinerU:sta chat-avustajan kutsuttavissa, joten erillistä manuaalista lataa-kopioi -työnkulkua ei tarvita.

| Vaihtoehto | Käsittelypaikka | Tärkein etu | Yhteensopiva API | Paras käyttö | Tärkein rajoitus |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Paikallinen tai etänä oleva self-hosted-palvelin | Täydellisin työkaluvalikoima (terveystarkistus, jäsennys, vaiheittaiset lataukset, kirjastot, ylläpito) ja paras automaatio | Nykyinen tehtäväpohjainen MinerU API, kuten `/v1/tasks` | Toistuvat yksityisten asiakirjojen työnkulut, joita ohjataan chatista | Useita työkaluja ja määrityksiä enemmän kuin yksinkertainen lataus edellyttäisi |
| `mineru-mcp` | Paikallinen API paikallisessa tilassa, pilvi etätilassa | Kaksi työkalua sisältävä liityntä, jossa OCR-kielitunnistus | Vanhentaneet paikalliset API:t, joissa on `/file_parse` | Vanhemman yhteensopivan MinerU-asennuksen testaaminen | Version 1.0.0 tarvitsee riippuvuus- ja stdio-kiertoratkaisut, eikä se jäsennä MinerU 4.1.7:n kautta |
| `mineru-open-mcp` | MinerU-pilvi | Virallinen palvelu, jota ei tarvitse ylläpitää paikallisena MinerU-palvelimena | MinerU-pilvi-API | Nopeat testit julkisilla tai ei-luottamuksellisilla tiedostoilla | Asiakirjat poistuvat koneelta. Flash-tilassa on tiedosto- ja tulostarajoitukset |
| `mineru-fastmcp-wrapper` | Määritetty MinerU-palvelin | Pieni, tarkastettavissa oleva koodi, jossa yksi tarkasti rajattu työkalu | Synkroninen `/file_parse` tai `/v1/file_parse` | Mukautettu tai vanhentunut API, jonka vastauksen muoto tunnetaan | Tarvitsee mukauttavan sovitteen tehtäväpohjaisille API:ille ja muihin vastausmuotoihin |
| Paikallinen MinerU ilman MCP:tä | Paikallinen MinerU-palvelin | Vähiten komponentteja, riippuvuuksia ja protokollakerroksia | Mitä paikallinen latausasiakas tukee suoraan | Kertaluontoiset lataukset, joissa tarvitaan vain muunnettu asiakirja | Avustaja ei voi käynnistää jäsennystä, valita työkaluja, tarkistaa tilaa tai automatisoida jatkotoimia |

Yhdelle latausasiakirjalle suora paikallinen MinerU ilman MCP:tä on yleensä parempi valinta. Se käynnistyy nopeammin, siinä on vähemmän viankohtia, se välttää työkalunvalinnan ja kontekstin ylirasitteen ja näyttää API-virheet suoremmin. MCP:tä käytetään, kun avustaja valittaa toistuvasti asiakirjoja, käynnistää jäsennyksen, tarkistaa terveyden, käsittelee useita tiedostoja tai jatkaa automaattisesti palautetulla Markdownilla. MinerU 4.1.7:lle `mineru-selfhosted-mcp` tarjoaa nämä automaattiset ominaisuudet.

---

<a id="1-prepare-powershell-and-uv"></a>
## 1. Valmistele PowerShell ja uv

PowerShell avataan CairnMark-repositorion juureen:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Pythonin ja uv:n tarkistus:

```powershell
py --version
uv --version
uvx --version
```

Puuttuva uv asennetaan seuraavasti, minkä jälkeen PowerShell käynnistetään uudelleen ja `$ProjectRoot` luodaan uudelleen:

```powershell
winget install --id=astral-sh.uv -e
```

CairnMarkin **Command**-kenttään annetaan aina absoluuttinen polku:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

**Home → MCP settings → Add new custom MCP service** lisää kukin palvelu. Palvelun nimi syötetään täsmälleen kuten tässä oppaassa näytetään, koska nimi valitsee vastaavan asetuspaneelin. Uuden palvelun tallentamisen jälkeen **Refresh** lataa sen työkalut, vaaditut alatyökalut otetaan käyttöön ja MCP-asetukset tallennetaan.

---

<a id="2-self-hosted-bridge-mineru-selfhosted-mcp"></a>
## 2. Self-hosted-silta: `mineru-selfhosted-mcp`

Tämä on suositeltava vaihtoehto, kun MinerU API toimii paikallisella koneella tai palvelimella, joka on käyttäjän hallinnassa. Nykyinen paketti tarjoaa terveystarkistus-, asiakirja-, hakemisto-, vaiheittaisen-latauksen-, OCR-kieli- ja siivoustyökalut.

<a id="prepare-the-uv-cache"></a>
### Valmistele uv-välimuisti

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

`Ctrl+C` pysäyttää palvelimen, kun paketti on ladattu ja stdio-palvelin on käynnistynyt. Offline-Args-arvo:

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
### CairnMark-palvelun arvot

| Kenttä | Arvo |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absoluuttinen polku, joka tulostetaan arvona `$Uvx` |
| Args | Yllä tulostettu täysi yhden rivin JSON |

Asetuspaneeli antaa nämä arvot käynnistetylle prosessille:

| Asetuskenttä | Paikallisen testin arvo | Etänä olevan self-hosted-testin arvo |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (current releases) | Tyhjä, ellei vaadita | Palvelimen token, jos vaaditaan |
| MinerU API token (legacy releases) | Tyhjä | Vain julkaisuun, jossa token on kuvattu |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Pois | Pois, ellei sillan tarvitse käyttää määritettyä proxya |
| Log directory | Valinnainen paikallinen absoluuttinen polku | Valinnainen paikallinen absoluuttinen polku |
| Published download directory | Tyhjä paikalliselle stdiolle | Asetetaan vain isännöidylle HTTP-tilalle |
| Published download base URL | Tyhjä paikalliselle stdiolle | Julkinen latausosoite isännöidylle HTTP-tilalle |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio`, kun CairnMark käynnistää sillan |
| HTTP bind host / port | Oletukset | Käytetään vain, kun MCP-palvelin isännöidään erikseen |
| Staged upload directory | Valinnainen | Palvelinpuolen hakemisto isännöidylle HTTP-tilalle |

**MinerU API base URL asetetaan aina nimenomaisesti.** Osa julkaistuista julkaisuista käyttää oletuksena ulkoista IP-osoitetta, ja jätetty osoite voi lähettää asiakirjoja palvelimelle, joka ei ole käyttäjän hallinnassa. Nykyiset julkaisut käyttävät API key -avainta ja vanhemmat julkaisut API token -tunnusta. Vain asennetun julkaisun tukema kenttä asetetaan.

Etä-API tarkistetaan ensin ilman asiakirjan latausta:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

VPN, SSH-yhteys tai HTTPS-käänteisproxy on suositeltava. Todennuksetonta MinerU API:ta ei altisteta suoraan julkiselle internetille.

<a id="test-prompts"></a>
### Testikehotteet

Vain terveystarkistukseen perustuva testi:

> Kutsu `mineru_health`. Raportoi määritetty API-osoite, vastauksen tila ja
> palvelun versio tai ominaisuudet. Älä lataa tai jäsennä asiakirjaa.

Paikallinen jäsennystesti:

> Jäsennä paikallinen asiakirja osoitteessa `C:/absolute/path/test.pdf`. Palauta Markdown,
> säilytä otsikot ja taulukot ja raportoi tarkasti kutsuttu MinerU-työkalu,
> kulunut aika, valmistuneiden tiedostojen määrä ja epäonnistuneiden tiedostojen määrä.

Etäsillan testi:

> Käytä määritettyä self-hosted MinerU -palvelua jäsentämään
> `C:/absolute/path/test.pdf`. Palauta vain kaksi ensimmäistä otsikkoa ja ensimmäinen
> kappale, ja raportoi, luotiinko ZIP vai latausosoite.

Siivoustesti:

> Luettele minkä MinerU-lokin siivoustyökalu poistaisi, kun viimeiset
> seitsemän päivää pidetään. Älä poista mitään, ellei työkalu tue kuivasimulaatiota; jos
> ei tue, kerro tämä ja lopeta.

---

<a id="3-community-package-mineru-mcp"></a>
## 3. Yhteisöpaketti: `mineru-mcp`

Paketti tarjoaa `parse_documents`- ja `get_ocr_languages`-työkalut. Sen paikallinen tila otetaan käyttöön **Use local MinerU API** -asetuskentällä. PyPI:ssä on samannimisiä paketteja ja haarautumia. Asennettu paketti tarkistetaan tarkasti kohteeksi [`mineru-mcp`](https://pypi.org/project/mineru-mcp/), ja sen ylläpitäjä ja reitit tarkastetaan ennen yksityisten tiedostojen käsittelyä.

<a id="install-into-an-isolated-application-local-environment"></a>
### Asenna eristettyyn, sovellukseen kuuluvaan ympäristöön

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

Ohjeen tuloste vahvistaa, että paketti tuodaan onnistuneesti, ilman palvelimen käynnistystä.

<a id="cairnmark-service-values-1"></a>
### CairnMark-palvelun arvot

| Kenttä | Arvo |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absoluuttinen polku, joka on tallennettu muuttujaan `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Paikallisen palvelun asetukset:

| Asetuskenttä | Arvo |
| --- | --- |
| Use local MinerU API | Päällä |
| Local MinerU API base URL | `http://127.0.0.1:8100` paikallisen MinerU 4.1.7 -esimerkin osalta |
| Remote MinerU API base URL | Oletus. Ohitetaan paikallisessa tilassa |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

Paketin CLI kirjoittaa käynnistysbannerit standarditulosteeseen, mikä rikkoo stdio MCP -protokollaa. Yllä oleva vaihtoehtoinen Args-arvo käynnistää palvelimen suoraan ja pitää standarditulosteen varattuna MCP-viesteille. Versio 1.0.0 myös kieltäytyy käynnistymästä ilman API-avainta, myös paikallisessa tilassa. Ei-tyhjä `local`-paikkamerkki täyttää tämän käynnistystarkistuksen eikä sitä lähetetä paikalliseen `/file_parse`-reittiin.

`mineru-mcp==1.0.0` asentaa vanhemman MCP SDK:n, joka ei ole yhteensopiva Pydantic 2.14:n kanssa. Pydanticin kiinnitys versioon 2.13.5 estää tuonnin aikaisen vioittumisen. Olemassa oleva sovellukseen kuuluva ympäristö korjataan komennolla:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

Kiinnitys korjaa vain prosessin käynnistyksen. Yhteisöpaketti lähettää asiakirjat reittiin `/file_parse`, kun taas MinerU 4.1.7 tarjoaa käsittelytyönkulkunsa reitin `/v1/tasks` kautta. Yhteisöpaketti ei siksi pysty jäsentämään asiakirjoja MinerU 4.1.7 -API:n kanssa osoitteessa `http://127.0.0.1:8100`, vaikka `/v1/health` ilmoittaisi sen olevan kunnossa. `mineru-selfhosted-mcp` palvelee tätä API:ta. Yhteisöpaketin testaaminen edellyttää vanhentunutta MinerU API:ta, joka toteuttaa reitin `/file_parse`.

Testikehotteet:

> Kutsu `get_ocr_languages` ja näytä viisi kielikoodia, mukaan lukien englanti, jos
> se on saatavilla. Älä jäsennä asiakirjaa.

> Käytä paikallista API-tilaa ja jäsennä `C:/absolute/path/test.pdf` OCR poistettuna ja
> kielellä `en`. Palauta Markdown-otsikko ja ensimmäinen kappale, ja ilmoita
> hakemisto, johon tulos kirjoitetaan.

---

<a id="4-official-cloud-service-mineru-open-mcp"></a>
## 4. Virallinen pilvipalvelu: `mineru-open-mcp`

Tämä on MinerUn virallinen MCP-paketti. Sitä ei isännöidä itse, ja se lähettää valitun asiakirjan MinerU-pilveen. Ilman tokenia se käyttää Flash-tilaa: vain Markdown-muotoinen tulos, enintään 20 sivua ja 10 MB. [MinerU API -dokumentaatio](https://mineru.net/apiManage/docs) kuvaa nämä Flash-rajoitukset. Tilaa ei sovellu luottamuksellisille asiakirjoille.

<a id="prepare-the-uv-cache-1"></a>
### Valmistele uv-välimuisti

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

`Ctrl+C` pysäyttää palvelimen. Offline-Args-arvo:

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
### CairnMark-palvelun arvot

| Kenttä | Arvo |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absoluuttinen polku, joka tulostetaan arvona `$Uvx` |
| Args | Yllä tulostettu täysi yhden rivin JSON |

| Asetuskenttä | Arvo |
| --- | --- |
| MinerU cloud API token | Tyhjä Flash-tilassa, muuten henkilökohtainen token |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Ohitetaan stdio-tilassa |

Flash-tilatesti ei-luottamuksellisella asiakirjalla:

> Jäsennä sivut 1–2 tiedostosta `C:/absolute/path/public-test.pdf` käyttäen MinerU Flash -tilaa.
> Palauta Markdown-otsikot, tunnista kutsuttu työkalu ja raportoi mahdollinen pilvi-
> osoite tai paikallisesti tallennettu tulosteen polku.

Etä-URL-testi:

> Jäsennä tämän julkisen PDF-URL-osoitteen kaksi ensimmäistä sivua Markdown-muotoon. Säilytä
> taulukot ja kaavat ja listaa tarkasti kutsuttu MinerU-työkalu: `PUBLIC_PDF_URL`.

---

<a id="5-minimal-fastmcp-wrapper-mineru-fastmcp-wrapper"></a>
## 5. Minimalinen FastMCP-wrapper: `mineru-fastmcp-wrapper`

Wrapperia käytetään, kun self-hosted API tarjoaa synkronisen multipart-reitin, joka on yhteensopiva reittien `/file_parse` tai `/v1/file_parse` kanssa. MinerU 4.x:n yleinen `/v1/tasks` API käyttää luo-, lataa-, kysely- ja latausvaiheita. `mineru-selfhosted-mcp` palvelee sitä API:ta, ja kevyt wrapper jää laajentamatta.

Eristetty ympäristö luodaan:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Pydantic 2.14:llä luotu wrapperiympäristö korjataan ennen palvelimen käynnistystä:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

FastMCP 2.11.2 asentaa MCP SDK:n 1.10.1, joka tuo Pydanticin sisäisen apufunktion, jonka Pydantic 2.14 poisti. Kiinnitys versioon 2.13.5 pitää SDK:n tuotavissa.

Wrapper tallennetaan nimellä `mcp_tools/mineru-fastmcp-wrapper/server.py`:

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

Wrapper käynnistetään kerran, minkä jälkeen `Ctrl+C` painetaan, kun se saavuttaa stdio-odotustilan:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

<a id="cairnmark-service-values-3"></a>
### CairnMark-palvelun arvot

| Kenttä | Arvo |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Absoluuttinen polku, joka on tallennettu muuttujaan `$WrapperPython` |
| Args | JSON-taulukko, joka sisältää absoluuttisen `server.py`-polun |

PowerShell luo Args-kentän, mikä välttää pakattujen kenoviivojen kirjoittamisen:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Asetuskenttä | Arvo |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Tyhjä, ellei palvelu vaadi sitä |
| Synchronous parse route | Vastaava API:ta: `/file_parse` tai `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Wrapper-testi:

> Käytä `parse_document` tiedostoon `C:/absolute/path/test.pdf`. Palauta Markdown-
> otsikko, ensimmäinen kappale ja tallennetun Markdown-tiedoston absoluuttinen polku.

---

<a id="6-updating-secrets-and-troubleshooting"></a>
## 6. Päivitykset, salaisuudet ja vianmääritys

Asetukset välitetään vain käynnistetylle MCP-prosessille. Salasana-tyyppiset kentät tallennetaan salattuna, eivätkä ne näy joko Args-kentässä tai lomakkeessa tallentamisen jälkeen.

CairnMarkin aikakatkaisu mitataan millisekunneissa. `1800000` vastaa pakkausten yleistä 1800 sekunnin jäsennysaikakatkaisua.

| Ongelma | Syy ja korjaus |
| --- | --- |
| `spawn ... ENOENT` | **Command** ei ole absoluuttinen suoritettavan tiedoston polku. |
| **Args must be a JSON array of strings** | Yhden rivin JSON-taulukko on virheellinen, tai PowerShell-muuttujan nimi liitettiin sen sijaan, että se olisi tuotettu. |
| Terveystarkistus onnistuu, mutta jäsennys epäonnistuu | Onnistunut terveystarkistus ei todista API-yhteensopivuutta. Asennetun MCP-paketin odottamat reitit verrataan MinerU-palvelimen versioon. |
| Offline-uv-käynnistys epäonnistuu | Verkkoon yhdistetty välimuistikomento ajetaan uudelleen ja sallitaan käynnistyä, minkä jälkeen painetaan `Ctrl+C`. Tällöin `--offline`-Args palautetaan. |
| Työkalut muuttuivat paketin päivityksen jälkeen | **Refresh** MCP-asetuksissa lataa työkaluluettelon uudelleen. Uusin löydettyjen työkalujen nimet tarkastetaan ennen niiden ottamista käyttöön. |

Maailmanlaajuisista työkalukytkimistä, nopeasta automaattisesta sovellutusalueesta, toistorajoista ja palvelun päivityskäyttäytymisestä katso **[MCP-työkalujen käsittely](./mcp-tools.md)**.