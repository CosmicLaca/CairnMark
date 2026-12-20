# Egyedi MCP eszköz példák: Wikipedia és Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-2.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-2.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez az útmutató három, kulcs nélkül használható MCP szolgáltatást telepít és
konfigurál közvetlenül a CairnMarkban:

- Wikipedia MCP cikkkereséshez, összefoglalókhoz, szekciókhoz, hivatkozásokhoz,
  fő tényekhez és kapcsolt témákhoz;
- `yfmcp`, a sok funkcióval rendelkező Yahoo Finance szerver; és
- `yahoo-finance-mcp-server`, egy kisebb, alternatív Yahoo Finance szerver.

Ezek **Custom** (egyedi) CairnMark szolgáltatások. A beállítások nem adják
hozzá őket az OpenCode-hoz vagy a llama.cpp-hoz. A beállítási sémáik a
repóumba vannak elkötelezve (commitolva), de a telepített csomagjaik, az uv
gyorsítótárak, a privát `services/mcp.json` és az `instance/tools.db`
bejegyzések helyi adatok, amelyeket friss klónozást követően újra kell hozni.

A Wikipédiához nem szükséges API kulcs. Mindkét pénzügyi szerver nem hivatalos
Yahoo Finance végpontokat használ a `yfinance` keresztül; a Yahoo feltételei,
elérhetősége, adatkezelési késleltetése és kérelmi korlátai érvényesek. A kimenet
tájékoztató jellegű, és nem minősül pénzügyi tanácsadásnak.

---

## 1. A CairnMark előkészítése

Először fejezze be a szokásos CairnMark telepítést. Nyisson meg egy PowerShell
ablakot a repó gyökerében, és jegyezze fel a projekt abszolút útvonalát a lenti
parancsokhoz:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Nyissa meg a **Home** (Kezdőlap) felületet, válassza a chat beviteli mező alatti
eszköz ikont, és minden szerverhez használja a **Add new custom MCP service**
(Új egyedi MCP szolgáltatás hozzáadása) lehetőséget. Miután a szolgáltatást
elfogadta:

1. engedélyezze a hozzá tartozó Custom (Egyedi) főkapcsolót;
2. bontsa ki, és engedélyezze a szükséges alműveleteket (subtools);
3. válassza a **Save** (Mentés) lehetőséget a MCP beállításokban;
4. kattintson jobb gombbal az eszköz ikonjára, engedélyezze a globális eszköz
   használatot, és mentse; valamint
5. a **Refresh** (Frissítés) gombot csak akkor használja, miután olyan verziót
   telepített, amely megváltoztatja az eszközlistát.

Az első felfedezés (discovery) tovább tarthat, mert a pipx vagy az uv elkülönített
Python környezetet hoz létre. Mindig használjon abszolút futtathatófájl-útvonalat
és érvényes JSON tömböt a **Args** (Argumentumok) mezőben.

---

## 2. Wikipedia MCP

### Funkciók és forrás

A [Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) elérhetővé teszi
a Wikipédia keresését, teljes cikkeket, összefoglalókat, szekciókat,
hivatkozásokat, koordinátákat, fő tényeket és kapcsolt témákat. A szerver
több Wikipédia nyelvet és opcionális válasz-gyorsítótárazást támogat.

### Python és pipx telepítése

A Wikipedia MCP a `mcp_tools/wikipedia-mcp` mappába települ, nem pedig a
CairnMark fő virtuális környezetébe. Szükség van Python 3.11 vagy újabb
verzióra, valamint a pipx-re. Ha a `pipx` még nincs telepítve, futtassa:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

Az `ensurepath` parancs kérheti a PowerShell újraindítását. A lenti parancsok a
`py -m pipx` szintaxist használják, így akkor is működnek, mielőtt az
újraindított shell megtalálná a `pipx.exe` fájlt.

Hozzon létre egy alkalmazáshelyi (application-local) pipx otthoni könyvtárat,
és telepítse a szervert:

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

Az utolsó ellenőrzésnek `True` értéket kell visszaadnia. Tartsa be
(azaz állítsa be) a négy `PIPX_*` változót a `py -m pipx upgrade wikipedia-mcp`
futtatása vagy a helyi másol eltávolítása során is.

### Az egyedi szolgáltatás hozzáadása

Use these values:

| Field | Value |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Value printed as `$WikipediaCommand` |
| Args | `[]` |

Hagyja üresen a végpont (endpoint), a felhasználónév és a jelszó mezőket. Ne
adjon hardcode-olt `--language` vagy `--enable-cache` értéket a **Args**
mezőbe. Az elkötelezett `static/tool-setup-wikipedia.json` séma biztosítja:

- egy nyelvválasztót az angol nyelv alapértelmezésként; és
- egy **Enable response cache** (Válasz-gyorsítótár engedélyezése) kapcsolót,
  amely alapértelmezetten be van kapcsolva.

A CairnMark a mentett két mezőt a szerver `--language` és `--enable-cache`
parancsargumentumaivá alakítja át. A nyelv megváltoztatása ezért csak a **Set
up** (Beállítás) → válassza ki a nyelvet → **Save** (Mentés) műveletet
igényli.

A felső streamű (upstream) szerver minden műveletet egy rövid név alatt, valamint
egy `wikipedia_` előtaggal ellátott második alias néven is közzétesz. Ezek
ekvivalens nyilvános MCP eszközök, nem szivárgott belső funkciók. Csak az
egyik halmazt engedélyezze. A rövidebb nevek általában könnyebben kaphatók ki a
modellek által, így hagyja tiltott állapotban az előtaggal ellátott aliasokat.

### Wikipedia teszt üzenetek (prompts)

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="CairnMark chat workspace">

<!-- Add the Wikipedia result screenshot here. -->

Változtassa meg a beállítási nyelvet magyarra, mentse, és próbálja ki:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="CairnMark chat workspace">

### Wikipedia hibaelhárítás

- A `spawn ... ENOENT` hiba vagy az offline állapot általában azt jelenti, hogy
  a **Command** (Parancs) nem az abszolút útvonal a
  `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe` fájhoz.
- Az üres vagy érvénytelen **Args** (Argumentumok) értéket a `[]` JSON tömbré
  kell javítani.
- Ha a válasz rossz Wikipédia kiadásból származik, nyissa meg újra a **Set up**
  (Beállítás) ablakot, ellenőrizze a nyelvet, és mentse a szolgáltatás
  beállításait.
- A cikkcímek lehetnek homályosak. Keresés első lépésként, majd adjon át egy
  pontosan visszatérett címet az összefoglaló vagy cikk eszközöknek.
- Az adott rövid/előtaggal ellátott alias párból csak egyet engedélyezzen.

---

## 3. Az uv telepítése a Yahoo Finance szerverekhez

Mindkét Yahoo Finance szerver az `uvx`-et használja. Ellenőrizze a meglévő
telepítést:

```powershell
uv --version
uvx --version
```

Ha valamelyik parancs hiányzik, telepítse az uv-ot a Windows Package Manager
segítségével:

```powershell
winget install --id=astral-sh.uv -e
```

A telepítés után zárja be és nyissa meg újra a PowerShellt, ugorjon vissza a
repó gyökerébe, és hozza létre újra a `$ProjectRoot` változót. Majd keresse
meg az abszolút futtató (runner) útvonalat:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

A következő fejezetek minden csomag gyorsítótárát a saját `mcp_tools` almappájában
helyezik el. Ezeket a gyorsítótárakat szándékosan nem commitoljuk.

---

## 4. yfmcp

### Funkciók és helyi telepítés

A [`yfmcp`](https://github.com/narumiruna/yfinance-mcp) elérhetővé teszi a
ticker (partjegy) keresését, vállalati információkat, ártörténetet, híreket,
pénzügyi kimutatásokat, alapadatot, részvényeseket (holders), opciókat,
elemzői adatokat, szektorvezetőket és szűrőket (screeners).

Hozza létre a helyi gyorsítótárat, és töltse le előre a jelenlegi kiadást:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

Az utolsó parancs elindítja a stdio MCP szervert, és várja a klienst. Miután a
letöltés befejeződik és a szerver elindul, nyomja meg a `Ctrl+C` billentyűket.
Ez elvárt viselkedés, és nem távolítja el a gyorsítótárazott telepítést.

Készítse el a CairnMark számára pontos JSON argumentumtömböt:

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

### Az egyedi szolgáltatás hozzáadása

| Field | Value |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Value printed as `$Uvx` |
| Args | JSON printed from `$YfmcpArgs` |

Hagyja üresen a végpont, a felhasználónév és a jelszó mezőket. A `--offline`
argumentum azt eredményezi, hogy a normális CairnMark indítások a helyi
gyorsítótárat használják helyett, és minden alkalommal nem ellenőrzik a PyPI-t.

Az elkötelezett `static/tool-setup-yfmcp.json` séma alapértelmezéseket biztosít
a következőkhez:

- történeti időszak és árintervallum;
- pre-market (tőzsde előtti) és post-market (tőzsde utáni) adatok inclusion;
- éves, negyedéves vagy az elmúlt 12 hónapra (trailing-12-month) vonatkozó
  pénzügyi adatok;
- calls ( vételi opciók), puts (eladási opciók) vagy mindkét opciótípus;
- quote/news (árfolyam/hír) keresési típus;
- szektor top találatok száma; és
- szűrő (screener) régió.

Ezek eszköz-hívási (tool-call) alapértelmezések, nem uvx indítási argumentumok.
A CairnMark csak azoknak az eszközöknek adja át a mentett értéket, amelyek MCP
input sémája támogatja az adott mezőt. Az a paraméter, amelyet a modell
kifejezetten a jelenlegi kérésre választ, elsőbbséget élvez.

### yfmcp teszt üzenetek (prompts)

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

<!-- Add the yfmcp search and history result screenshot here. -->

> Retrieve AAPL option expiration dates, select the nearest
> available date, and summarize both calls and puts for that date. Clearly show
> the expiration date and identify the tools used.
> 
> <img src="../tools/tool-yfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Show the ten largest Technology-sector companies and then
> retrieve detailed ticker information for the first company. State that the
> Yahoo Finance source is unofficial.
> 
> <img src="../tools/tool-yfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

### yfmcp hibaelhárítás

- Ha az **Add tool** (Eszköz hozzáadása) művelet időtúllépésbe (timeout) fut
  az első indításkor, ellenőrizze, hogy a letöltás befejeződött-e, és tartsa a
  timeout értéket `120000`-on.
- Egy offline uv hiba azt jelenti, hogy a gyorsítótár Hiányos. Ideiglenesen
  távolítsa el a `--offline` paramétert, indítsa el egyszer sikeresen, majd
  állítsa vissza.
- A napközbeni (intraday) intervallumok rövid, kompatibilis időszakokat
  igényelnek. Például az egy perces intervallummal nem lehet több hónap
  történetét letölteni.
- A ticker keresés különböző regionális jegyzéseket adhat vissza. Adja meg a
  tőzsdét vagy az országot, ha a vállalatnak több szimbóluma van.
- Ha a modellnek nehezen megy a választás az összes elérhető pénzügyi művelet
  közül, engedélyezze csak a munkafolyamathoz szükséges eszközöket.

---

## 5. yahoo-finance-mcp-server

### Funkciók és helyi telepítés

A [`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server)
egy kisebb alternatíva, amely részvényinformációkat, történeti árakat, híreket,
vállalati eseményeket (corporate actions), kimutatásokat, részvényeseket,
opciós dátumokat és láncokat (option chains), valamint elemzői
ajánlásokat biztosít.

Hozza létre és "melegítse fel" a külön gyorsítótárát:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Miután a szerver jelenti, hogy elindult, nyomja meg a `Ctrl+C` billentyűket.
Készítse el az URL form argumentumait:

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

### Az egyedi szolgáltatás hozzáadása

| Field | Value |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Value printed as `$Uvx` |
| Args | JSON printed from `$YahooServerArgs` |

Hagyja üresen a végpont, a felhasználónév és a jelszó mezőket. Az elkötelezett
`static/tool-setup-yahoo-finance-mcp-server.json` séma alapértelmezéseket
biztosít a következőkhez:

- történeti időszak és intervallum;
- éves vagy negyedéves jövedelemkimutatás, mérleg és pénzügyi kimutatás
  (cash-flow);
- részvényes (holder) információ típusa;
- call vagy put opciók;
- ajánlások vagy minősítés-váltások (upgrades/downgrades); és
- ajánlási történet hónapokban megadva.

A `yfmcp`-hez hasonlóan ezek az alapértelmezések csak akkor adódnak hozzá, ha a
hívott eszköz támogatja a mezőt, és a modell még nem adott meg értéket.

### Alternatív szerver teszt üzenetek (prompts)

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

<!-- Add the alternative Yahoo Finance result screenshot here. -->

> Retrieve NVIDIA's quarterly income
> statement and institutional holders. Summarize the important values without
> presenting them as investment advice.
> 
> <img src="../tools/tool-jfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Find the available SPY option expiration
> dates, select the nearest date, and retrieve its call option chain. State the
> selected expiration date and the exact tools used.
> 
> <img src="../tools/tool-jfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

### Alternatív szerver hibaelhárítás

- Használja a pontos szolgáltatásnevet, hogy a CairnMark betöltse a hozzá
  tartó beállítási sémát.
- Ha egy opció-lánc (option-chain) kérés sikertelen, először kérdezze le az
  érvényes lejárati dátumokat.
- Bizonyos kimutatások, részvényes kategóriák, ajánlások vagy opciók nem
  érhetők el minden tickerre.
- A napközbeni (intraday) Yahoo történeti adatok korlátozottak, lehetnek
  késleltetve vagy kérelmi korláthoz (rate-limit) kötve.

---

## 6. A két Yahoo Finance szerver összehasonlítása

A szolgáltatások átfedik egymást, mivel mindkettő a `yfinance`-t használja, de
az MCP felületük eltérő. A `yfmcp` szélesebb körű, és tartalmaz ticker
keresést, alapokat, szűrőket, valamint részletesebb elemzői műveleteket. A
`yahoo-finance-mcp-server` kisebb, és egy modell számára könnyebben átlátható.

A normális chathez engedélyezzen csak egy pénzügyi szolgáltatást az eszközök
ambiguitásának csökkentése érdekében. Hagyja mindkettőt engedélyezve a sémák
összehasonlításakor, annak ellenőrzésekor, hogy melyik szerver kezel jobban egy
adott tickert, vagy ekvivalens források demonstrálásakor.

Összehasonlító üzenet (prompt):

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="CairnMark chat workspace">

<!-- Add the side-by-side Yahoo Finance result screenshot here. -->

A két válasz eltérhet, mivel más-más `yfinance` mezőket, formázást,
függőségverziót vagy kérésidőpontot választhatnak. A két wrapper megegyezése
nem jelent független megerősítést, mivel mindkettő végül a Yahoo Finance-t
használja.

---

## 7. A helyi telepítések frissítése

Frissítse a Wikipédiát ugyanazokkal az alkalmazáshelyi pipx változókkal,
melyeket a telepítés során használt:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Frissítsen bármelyik uv gyorsítótárat úgy, hogy újra lefuttatja a online
"melegítési" parancsot a `--refresh` paraméterrel, majd az indulás után
megnyomja a `Ctrl+C`-t:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Minden frissítés után nyissa meg a MCP beállításokat, és válassza a **Refresh**
(Frissítés) lehetőséget. Tekintse át az újonnan hozzáadott vagy átnevezett
eszközöket, mielőtt engedélyezné őket. A CairnMarkkal együtt commitolt séma is
frissítést igényelhet, ha a felső streamű szerver megváltoztatja az elfogadott
argumentumértékeket.

---

## 8. Commitolandó fájlok és helyben tartandó fájlok

Commitolja az újrahasznosítható integrációs fájlokat:

- `static/tool-setup-wikipedia.json`;
- `static/tool-setup-yfmcp.json`;
- `static/tool-setup-yahoo-finance-mcp-server.json`; és
- a jelen kézikönyvoldalt és a navigációs hivatkozásait.

Ne commitolja az újrateremített futásidejű (runtime) adatokat:

| Location | Reason |
| --- | --- |
| `mcp_tools/wikipedia-mcp/` | pipx environment and generated launchers |
| `mcp_tools/yfmcp/cache/` | downloaded uv packages and environments |
| `mcp_tools/yahoo-finance-mcp-server/cache/` | downloaded uv packages and environments |
| `services/mcp.json` | machine-specific absolute commands and arguments |
| `instance/tools.db` | local switches, cached definitions, and settings |

A globális kapcsolók, futtatási korlátok, szolgáltatásállapot, frissítési
viselkedés és az általános hibaelhárítás tekintetében tekintse meg az
**[MCP tool handling](./mcp-tools.md)** (MCP eszközkezelés) útmutatót.
Az első helyi példák csoportja a
**[Custom MCP tool examples](./mcp-tools-examples.md)** (Egyedi MCP eszköz
példák) című fejezetben található.