# Egyedi MCP-eszközök példái: Wikipedia és Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-2.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-2.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-2.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-2.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-2.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez az útmutató három, kulcs nélküli MCP-szolgáltatást telepít és konfigurál közvetlenül a CairnMarkban:

- Wikipedia MCP: cikkkeresés, összefoglalók, szekciók, hivatkozások, legfontosabb tények és kapcsolódó témák
- `yfmcp`: a sok funkcióval rendelkező Yahoo Finance-kiszolgáló
- `yahoo-finance-mcp-server`: egy kisebb, alternatív Yahoo Finance-kiszolgáló

Mindkettő **Custom** CairnMark-szolgáltatás, és nem kerül hozzáadása az OpenCode-hoz vagy a llama.cpp-hoz. A telepített csomagok, a uv-gyorsítótárak és a privát `services/mcp.json` helyi adatok. A repozitórium friss klónjánál ezeket újra kell hozni.

A Wikipédiához nincs szükség API-kulcsra. Mindkét pénzügyi kiszolgáló nem hivatalos Yahoo Finance-végpontokat használ a `yfinance`-en keresztül. Érvényesek a Yahoo feltételei, valamint a rendelkezésre állásra, az adatkésleltetésre és a kéréskorlátozásokra vonatkozó szabályok. A kimenet tájékoztató jellegű, és nem minősül pénzügyi tanácsadásnak.

---

## 1. A CairnMark előkészítése

Először a szokásos CairnMark-telepítés következik. A PowerShell a repozitórium gyökerében nyílik, és a projekt abszolút útvonala a további parancsokhoz megmarad:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Mindegyik kiszolgálót a **Add new custom MCP service** ponton adható hozzá, az eszközikon alatt a **Home** lapon a csevegőbeviteli mező alatt. Egy szolgáltatás elfogadása után:

1. Be van kapcsolva a Custom szülőkapcsoló.
2. A szolgáltatás ki van bontva, és a szükséges alműveletek be vannak kapcsolva.
3. A **Save** az MCP-beállításokban elmenti a konfigurációt.
4. Az eszközikon jobb egérgombos kattintása a globális eszközhossz-use-t engedélyezi, ezt mentés követi.
5. A **Refresh** csak olyan verzió telepítése után lép érvénybe, amely megváltoztatja az eszközlistát.

Az első felfedezés hosszabb ideig tarthat, mert a pipx vagy a uv elkülönített Python-környezetet hoz létre. A **Command** mező abszolút futtathatófájl-útvonalat, az **Args** pedig érvényes JSON-tömböt kap.

---

## 2. Wikipedia MCP

### Funkciók és forrás

A [Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) a Wikipédia-keresést, a teljes cikkeket, az összefoglalókat, a szekciókat, a hivatkozásokat, a koordinátákat, a legfontosabb tényeket és a kapcsolódó témákat teszi elérhetővé. Több Wikipédia-nyelvet és opcionális válaszgyorsítótárazást támogat.

### Python és pipx telepítése

A Wikipedia MCP a `mcp_tools/wikipedia-mcp` mappába települ, a CairnMark fő virtuális környezetétől elkülönítve. Python 3.11 vagy újabb, valamint pipx szükséges hozzá. Hiányzó `pipx` telepítése:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

Az `ensurepath` PowerShell újraindítását kérheti. A lenti parancsok a `py -m pipx` szintaxist használják, és működnek akkor is, ha az újraindított shell még nem találja be a `pipx.exe` fájlt.

Létrejön egy alkalmazáshelyi pipx-home, majd a kiszolgáló telepítése megtörténik:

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

Az utolsó ellenőrzés `True` értéket ad vissza. A négy `PIPX_*` változó beállítva marad a `py -m pipx upgrade wikipedia-mcp` parancshoz, valamint a helyi másolat eltávolításához.

### A Custom szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | A `$WikipediaCommand`-ként kiírt érték |
| Args | `[]` |

A végpont, a felhasználónév és a jelszó üresen marad. A `--language` és az `--enable-cache` nincs belekódolva az **Args** mezőbe. A konfigurációs űrlap lehetőséget ad:

- egy nyelvválasztóra, ahol az alapértelmezés az angol
- egy **Enable response cache** kapcsolóra, amely alapértelmezetten be van kapcsolva

A CairnMark ezeket a két mentett mezőt a kiszolgáló `--language` és `--enable-cache` argumentumaivá alakítja. A nyelvváltáshoz csak a **Set up**, a nyelv kiválasztása és a **Save** szükséges.

A felső szintű kiszolgáló minden műveletet egy rövid néven és egy második, `wikipedia_` előtaggal ellátott alias néven is közzétesz. Mindkettő egyenértékű nyilvános MCP-eszköz. Csak az egyik sorozat van engedélyezve. A rövidebb nevek a modell számára könnyebben választhatók ki, ezért az előtaggal ellátott aliasok kikapcsolva maradnak.

### Wikipedia-tesztpromptok

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="CairnMark chat workspace">

Ha a konfiguráció nyelve magyarra változik, és mentésre kerül:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="CairnMark chat workspace">

### Wikipedia-hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| `spawn ... ENOENT` vagy offline szolgáltatás | A **Command** nem az abszolút útvonal a `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe` fájlhoz. |
| Üres vagy érvénytelen **Args** | Az érték javítása a `[]` JSON-tömbbé. |
| Válasz a rossz Wikipédia-kiadásból | A **Set up** újranyitása, a nyelv megerősítése, majd a szolgáltatásbeállítások mentése. |
| Egyértelműtlen cikkcím | Először keresés történik. A visszatért pontos cím kerül az összefoglaló vagy cikk-eszközökbe. |
| Ismétlődő eszközök | A rövid/alias párokból csak egy-egy marad engedélyezve. |

---

## 3. A uv telepítése a Yahoo Finance-kiszolgálókhoz

Mindkét Yahoo Finance-kiszolgáló a `uvx`-et használja. A meglévő telepítés ellenőrzése:

```powershell
uv --version
uvx --version
```

A hiányzó parancs a Windows Package Managerrel telepíthető:

```powershell
winget install --id=astral-sh.uv -e
```

A telepítés után a PowerShell bezárásra és újranyitásra kerül, a repozitórium gyökere újranyílik, és a `$ProjectRoot` újra létrejön. A futtató abszolút útvonala:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

A következő szakaszokban minden csomag-gyorsítótár a saját `mcp_tools` almappájába kerül.

---

## 4. yfmcp

### Funkciók és helyi telepítés

A [`yfmcp`](https://github.com/narumiruna/yfinance-mcp) ticker-keresést, vállalati információkat, ártörténetet, híreket, pénzügyi kimutatásokat, alapadatokat, tulajdonosokat, opciókat, elemzői adatokat, szektorvezetőket és szűrőket tesz elérhetővé.

Létrejön a helyi gyorsítótár, és letöltésre kerül a jelenlegi kiadás:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

Az utolsó parancs elindítja a stdio MCP-kiszolgálót, és a kliensre vár. A `Ctrl+C` leállítja azt a letöltés befejezése és a kiszolgáló elindulása után. A gyorsítótárazott telepítés megmarad.

A CairnMark számára használt JSON argumentumtömb:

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

### A Custom szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | A `$Uvx`-ként kiírt érték |
| Args | A `$YfmcpArgs`-ből kiírt JSON |

A végpont, a felhasználónév és a jelszó üresen marad. Az `--offline` argumentum miatt a normál indítások a helyi gyorsítótárat használják, és kihagyják a PyPI-ellenőrzést.

A konfigurációs űrlap alapértelmezéseket biztosít a következőkhez:

- történeti időszak és árintervallum
- pre-market és post-market adatok
- éves, negyedéves vagy utolsó 12 hónapra vonatkozó pénzügyi adatok
- call, put vagy mindkét opciótípus
- quote/news-keresési típus
- szektor-top találatok száma
- szűrő régiója

Ezek eszközhívás-alapértelmezések, és nem uvx-indítási argumentumok. A mentett érték csak azokhoz az eszközökhöz megy, amelyek MCP-input-sémája támogatja adott mezőt. Az aktuális kéréshez a modell által választott argumentum élvez elsőbbséget.

### yfmcp-tesztpromptok

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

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

### yfmcp-hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| Az **Add tool** időtúllépéssel végződik az első indításkor | A pre-download be kell hogy fejeződjön. Az időtúllépés `120000`-on marad. |
| Offline uv-hiba | A gyorsítótár hiányos. Az `--offline` ideiglenesen eltávolításra, a kiszolgáló egyszer sikeres indítása, majd az argumentum visszaállítása. |
| Intraday-történet nem működik | Az intraday-intervallumok rövid, kompatibilis időszakokat igényelnek. Egy egy perces intervallummal nem lehet több hónap történetét lekérni. |
| Váratlan regionális jegyzés | A ticker-keresés különböző regionális jegyzéseket adhat vissza. Ha a vállalatnak több szimbóluma van, a tőzsde vagy az ország is meg van adva. |
| A modell nehezen választ eszközt | Csak a workflow-hoz szükséges eszközök engedélyezve. |

---

## 5. yahoo-finance-mcp-server

### Funkciók és helyi telepítés

A [`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) egy kisebb alternatíva. Részvényinformációkat, ártörténetet, híreket, vállalati eseményeket, kimutatásokat, tulajdonosokat, opciós dátumokat és chain-eket, valamint elemzői ajánlásokat tesz elérhetővé.

A külön gyorsítótár létrejön és feltöltésre kerül:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

A `Ctrl+C` leállítja a kiszolgálót, miután az elindulásáról jelent. Az űrlap argumentumai:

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

### A Custom szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | A `$Uvx`-ként kiírt érték |
| Args | A `$YahooServerArgs`-ből kiírt JSON |

A végpont, a felhasználónév és a jelszó üresen marad. A konfigurációs űrlap alapértelmezéseket biztosít a következőkhez:

- történeti időszak és intervallum
- éves vagy negyedéves jövedelem-, mérleg- és cash-flow-kimutatások
- tulajdonosi információ típusa
- call vagy put opciók
- ajánlások vagy upgrade/downgrade-ek
- ajánlási történet hónapokban

A `yfmcp`-hez hasonlóan egy alapértelmezés csak akkor adódik hozzá, ha a hívott eszköz támogatja a mezőt, és a modell nem adott értéket.

### Alternatív-kiszolgáló tesztpromptok

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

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

### Alternatív-kiszolgáló-hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| A konfigurációs alapértelmezések nem lépnek érvénybe | A pontos szolgáltatásnév tölti be a hozzá tartozó konfigurációs űrlapot. |
| Az opció-chain-kérés nem sikerül | Először a érvényes lejárati dátumok kerülnek lekérésre. |
| Hiányzó kimutatások, tulajdonosok, ajánlások vagy opciók | Ezek nem minden tickerre érhetők el. |
| Az intraday-történet hiányos | A Yahoo intraday-története korlátozott, és lehet, hogy késleltetett vagy sebességkorlátozott. |

---

## 6. A két Yahoo Finance-kiszolgáló összehasonlítása

Mindkét kiszolgáló a `yfinance`-t használja, így a szolgáltatások átfedik egymást. Az MCP-felszíneik azonban eltérnek. A `yfmcp` szélesebb körű, és tartalmaz ticker-keresést, alapokat, szűrőket, valamint részletesebb elemzői műveleteket. A `yahoo-finance-mcp-server` kisebb, és a modell számára könnyebben navigálható.

A normál csevegés egy pénzügyi szolgáltatást használ, ami csökkenti az eszközök egyértelműtlenségét. Mindkettő engedélyezve marad sémák összehasonlításakor, annak ellenőrzésekor, hogy melyik kiszolgáló kezel jobban egy tickert, vagy egyenértékű források bemutatásakor.

Összehasonlító prompt:

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="CairnMark chat workspace">

A két válasz eltérhet, mert a kiszolgálók eltérő `yfinance`-mezőket, formázást, függőségverziókat vagy kérésidőpontokat választhatnak. A két wrapper megegyezése nem független megerősítés, mert mindkettő a Yahoo Finance-t használja.

---

## 7. A helyi telepítések frissítése

A Wikipedia a telepítés során használt alkalmazáshelyi pipx-változókkal frissíthető:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Bármelyik uv-gyorsítótár a `--refresh` kapcsolóval futtatva újra az online feltöltő parancsát, majd a `Ctrl+C`-val az indulás után frissíthető:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Minden frissítés után az MCP-beállításokban a **Refresh** tölti újra az eszközlistát. Az újonnan hozzáadott vagy átnevezett eszközöket az engedélyezés előtt át kell tekinteni. A konfigurációs űrlap frissítést igényelhet, ha a felső szintű kiszolgáló megváltoztatja az elfogadott argumentumértékeket.

A globális kapcsolókról, a futtatási korlátozásokról, a szolgáltatás állapotáról, a frissítési viselkedésről és az általános hibaelhárításról a **[MCP tool handling](./mcp-tools.md)** oldalon található. A helyi példák első csoportja a **[Custom MCP tool examples](./mcp-tools-examples.md)** oldalon van.