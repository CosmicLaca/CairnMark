# Egyedi MCP-eszközök példái

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | 

---

Ez az útmutató négy MCP-szolgáltatást konfigurál közvetlenül a CairnMarkban:

- a tartalommal mellékelt Python időjárási példa
- a tartalommal mellékelt Python részvénypélda
- egy helyben telepített AntV Chart MCP-kiszolgáló
- egy helyben telepített LibreOffice MCP-kiszolgáló

Mind a négy **Custom** (egyedi) CairnMark-szolgáltatás. Nem szükséges hozzájuk llama.cpp MCP-konfiguráció, és a llama.cpp-n belül nem konfigurálható eszközök.

Az MCP-adatbázis, a mentett kapcsolók, a hitelesítő adatok, a telepített Node-csomagok és a privát `services/mcp.json` helyi adatok. Telepítésenként a szolgáltatásokat az alkalmazáson keresztül kell hozzáadni, és a saját beállításokat kell menteni.

---

## 1. A CairnMark előkészítése

Először a szokásos CairnMark-telepítés történik meg. A parancsok azt a PowerShell-terminált feltételezik, amely a tároló gyökerében van megnyitva:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

A fő Python-környezet már tartalmazza azt MCP Python-csomagot, amelyet a `weather_server.py` és a `stock_server.py` használ. A két példa nem igényel külön virtuális környezetet.

A **Add new custom MCP service** (Új egyedi MCP-szolgáltatás hozzáadása) a **Home** (Kezdőlap) oldalon a csevegőbeviteli mező alatti eszközikon alatt található. A helyi stdio-szolgáltatás esetén a mezők a következők:

| Mező | Cél |
| --- | --- |
| Name (Név) | A CairnMarkban megjelenő egyedi szolgáltatásnév |
| Timeout (ms) (Időtúllépés (ms)) | A maximális indulási, felfedezési és hívási időtartam |
| Command (Parancs) | Abszolút útvonal a Pythonhoz, a Node.jshez vagy egy másik futtatható fájlhoz |
| Args (JSON array) (Argumentumok (JSON tömb)) | JSON-tömb, amely a kiszolgáló szkriptet és argumentumait tartalmazza |

Az endpoint (végpont), a username (felhasználónév) és a password (jelszó) mezők alapértelmezés szerint is jelen vannak. A négy stdio-kiszolgáló nem használ endpointot és felhasználónevet, ezért az endpoint üresen marad. A részvénypélda a jelszó mezőt használja az API-kulcsához.

A **Add tool** (Eszköz hozzáadása) elindítja a parancsot, MCP-felfedezést hajt végre, és csak akkor adja hozzá a szolgáltatást, ha az elérhető. Ezután:

1. A Custom (Egyedi) szülő-szolgáltatás engedélyezve van.
2. A szolgáltatás ki van bontva, és csak a szükséges alműveletek engedélyezettek.
3. A **Save** (Mentés) az MCP-beállításokban tárolja a konfigurációt.
4. Az eszközikon jobb egérgombos kattintása engedélyezi az eszközök globális használatát, ezt követi a globális beállítások mentése.

Dokumentum-munkafolyamatokhoz hasznos kiindulási konfiguráció 15 eszköshívási kör, 30 összhívás és két egymást követő hiba. A rövid időjárási és részvénylekérések általában egy-két hívással megvalósíthatók.

---

## 2. Az időjárási példa

### Mit használ

A `mcp_tools/weather_server.py` egy helyi Python stdio MCP-kiszolgáló. HTTPS-en keresztül kapcsolatot vesz fel a nyilvános Open-Meteo geokódolási és előrejelzési API-kkal. Internet-hozzáférésre van szüksége, API-kulcs nem kell hozzá.

| Eszköz | Cél |
| --- | --- |
| `get_current_weather` | A megadott hely jelenlegi időjárási viszonyai |
| `get_weather_forecast` | Egy–hét napos napi előrejelzés |

A jelenlegi időjáráshoz Celsius vagy Fahrenheit, valamint a `kmh`, `mph`, `ms` és `kn` szélsebesség-egységek tartoznak. Az előrejelzési kérések egytől hét napig támogatottak.

### A fájlok ellenőrzése

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Mindkét parancs `True` értéket ad vissza. A szokásos CairnMark-feltételeket követően nincs szükség további csomagtelepítésre.

### A Custom-szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name (Név) | `Weather` |
| Timeout (ms) (Időtúllépés (ms)) | `15000` |
| Command (Parancs) | `<project>/venv/Scripts/python.exe` |
| Args (Argumentumok) | `["<project>/mcp_tools/weather_server.py"]` |

A PowerShell előállítja a pontos helyi értékeket:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

Az első kimenet a **Command** (Parancs) mezőbe kerül, a JSON-tömb az **Args** (Argumentumok) mezőbe. Az endpoint, a username (felhasználónév) és a password (jelszó) üresen marad. A **Add tool** (Eszköz hozzáadása) hozzáadja a szolgáltatást. Mindkét időjárási alművelet engedélyezve van, a konfiguráció mentésre kerül.

### Tesztpromptok

> Use the Weather tool to report the current weather in Budapest, Hungary.
> Include observation time, temperature, apparent temperature, humidity,
> precipitation, wind speed, and source.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="A CairnMark csevegő munkaterülete">

> Use the Weather forecast tool for a five-day forecast for London, United
> Kingdom. Return a Markdown table with date, conditions, minimum and maximum
> temperature, and maximum precipitation probability.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="A CairnMark csevegő munkaterülete">

---

### Az időjárási példa hibaelhárítása

| Probléma | Ok és megoldás |
| --- | --- |
| Egyértelműtlen helynév | A promptban meg kell adni az országot vagy a régiót. |
| `No location was found` (Nem található hely) | Az Open-Meteo geokódolása nem adott találatot. |
| Elérhetőségi hiba | Általában internet-, DNS-, proxy- vagy tűzfal-probléma, nem MCP-konfigurációs hiba. |
| Előrejelzési hiba | A `days` (napok) értékének 1 és 7 közé kell esnie. |

---

## 3. A részvénypélda

### Mit használ

A `mcp_tools/stock_server.py` egy helyi Python stdio MCP-kiszolgáló, amely az Alpha Vantage szolgáltatásra támaszkodik. Internet-hozzáférésre és Alpha Vantage API-kulcsra van szükség. A visszaadott pénzügyi adatok tájékoztató jellegűek, és nem befektetési tanácsadás.

| Eszköz | Cél |
| --- | --- |
| `search_stock_symbols` | Részvény-, ETF- vagy befektetési alap-jelkódok keresése |
| `get_stock_quote` | A legfrissebb elérhető napi záróárfolyam lekérése |
| `get_daily_stock_prices` | Egytől 100-ig darab közeli napi OHLCV-sor lekérése |

Az ingyenes API-szint késleltetett vagy napi záró adatokat adhat vissza, és tarthat alkalmi korlátokat. A CairnMark a szolgáltatói hibákat jelzi, és nem talál ki értékeket.

### A fájlok ellenőrzése

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### A Custom-szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name (Név) | `Stock` |
| Timeout (ms) (Időtúllépés (ms)) | `15000` |
| Command (Parancs) | `<project>/venv/Scripts/python.exe` |
| Args (Argumentumok) | `["<project>/mcp_tools/stock_server.py"]` |
| Password (Jelszó) | Az Alpha Vantage API-kulcs |

A PowerShell előállítja a parancs és az argumentum értékét:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Az endpoint és a username (felhasználónév) üresen marad. Az API-kulcs csak a **Password** (Jelszó) mezőbe kerül. A CairnMark a jelszó mezőket titkosítva tárolja, és az értéket a kiszolgáló folyamatnak adja át. A kulcs nem kerül a parancsba, az argumentumokba, az URL-be vagy a csevegőválaszba.

A **Add tool** (Eszköz hozzáadása) hozzáadja a szolgáltatást. A szülő-szolgáltatás és a szükséges részvény-alműveletek engedélyezettek, a konfiguráció mentésre kerül.

### Tesztpromptok

> Use the Stock tool to search for the ticker symbol of International Business
> Machines. Return symbol, company name, region, currency, and match score.

> Use the Stock tool to retrieve the latest available IBM quote. Include the
> trading date, open, high, low, price, previous close, change, change percent,
> volume, data freshness, and source.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="A CairnMark csevegő munkaterülete">

> Use the Stock tool to retrieve the ten most recent daily prices for MSFT and
> present date, open, high, low, close, and volume in a table.

### A részvénypélda hibaelhárítása

| Probléma | Ok és megoldás |
| --- | --- |
| `An Alpha Vantage API key is required` (Alpha Vantage API-kulcs szükséges) | A jelszó mező üres, vagy nem lett mentve. |
| Szolgáltatói `Information` (Tájékoztatás) vagy `Note` (Megjegyzés) válaszok | Általában API-korlát. |
| Bizonytalan jelkód | Egy jelkód-keresés az árfolyamkérés előtt megoldja. |
| API-kulcs az endpointban vagy a promptban | A kulcs csak a **Password** (Jelszó) mezőhöz tartozik. |

---

## 4. AntV Chart MCP

### Helyi telepítés

A rögzített csomag-manifeszt a `mcp_tools/antv-chart` mappában található. A `node_modules` mappa a helyi telepítés adata. Node.js 18 vagy újabb szükséges.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

Az utolsó parancs `True` értéket ad vissza. A manifeszt a `@antv/mcp-server-chart` csomagot a `0.9.10` verzióra rögzíti.

### A Custom-szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name (Név) | `AntV_Chart` |
| Timeout (ms) (Időtúllépés (ms)) | `60000` |
| Command (Parancs) | Az a `(Get-Command node).Source` által visszaadott abszolút útvonal |
| Args (Argumentumok) | A chart-kiszolgáló útvonala, majd a `--transport`, `stdio` |

A PowerShell előállítja az űrlaphoz szükséges értékeket:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Az endpoint, a username (felhasználónév) és a password (jelszó) üresen marad. A **Add tool** (Eszköz hozzáadása) hozzáadja a szolgáltatást. A szülő-szolgáltatás és csak a tervezett diagramgenerátorok engedélyezettek.

### Tesztpromptok

> Use AntV Chart to create a line chart of monthly revenue: January 12000,
> February 14500, March 13200, April 17800, May 19300, June 22100. Title it
> “First Half Revenue”, label the Y axis “USD”, and return the generated chart.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="A CairnMark csevegő munkaterülete">

> Use AntV Chart to create a dual-axis chart. Months: Jan, Feb, Mar, Apr, May.
> Sales: 120, 150, 135, 180, 210. Profit-margin percentages: 12, 15, 14, 18, 21. 
> Use columns for sales and a line for profit margin.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="A CairnMark csevegő munkaterülete">

### Diagramválaszok és letöltések

Az MCP-folyamat helyben fut, és a diagram eredménye külső képhelyen (URL-en) is kiszolgálható. A CairnMark ellenőrzi a válasz MIME-típusát. Amikor az URL képet ad vissza – fájlkiterjesztéssel vagy anélkül –, az asszisztens-buborék képelőnézetet, fordított képkeresési műveletet és letöltés gombot jelenít meg.

Amikor a távoli kiszolgáló később lejárja az URL-t vagy letiltja azt, a mentett csevegés megőrzi a hivatkozást, miközben a kép eltűnik. A fontos diagramképek letöltésre kerülnek, amíg elérhetők.

### Az AntV hibaelhárítása

| Probléma | Ok és megoldás |
| --- | --- |
| A **Add tool** (Eszköz hozzáadása) sikertelen | Az abszolút Node-útvonalat és a `build/index.js` útvonalat ellenőrizni kell. |
| Hiányzó `node_modules` | Friss klónozás vagy a `node_modules` mappa törlése után az `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` parancs futtatása szükséges. |
| Hivatkozás jelenik meg kép helyett | Az URL nem adott vissza képes MIME-típust, vagy nem volt elérhető. |
| A modell rossz diagramtípust választ | Csak a promptban szükséges diagram-alműveletek engedélyezettek. |

---

## 5. LibreOffice MCP

### Feltételek és helyi fájlok

Először a LibreOffice van helyben telepítve. Az integráció a LibreOffice csomagolt Pythonját használja, mert ez az interpreter tartalmazza a szükséges UNO hidat.

A helyi integráció a következőkből áll:

- `mcp_tools/libreoffice_server.py`, a CairnMark indító
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, az MCP-kiszolgáló
- `mcp_tools/lo-profile-custom/`, előállított helyi profiladat
- `Generated-documents/`, előállított dokumentum-kimenet

A profil és az előállított dokumentumok helyi adatok. A mellékelt LibreOffice MCP-kiszolgáló Apache-2.0 licenc alatt áll. Nem szükséges Docker-konténer és külön Python-csomagtelepítés sem.

A következő parancsok ellenőrzik a telepítést, és megtalálják a LibreOffice csomagolt Pythonját. Az útvonal egy gyakori Windows-hely, és megváltozik, ha a LibreOffice máshol van telepítve:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

A három ellenőrzés mindegyike `True` értéket ad vissza.

### A Custom-szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name (Név) | `LibreOffice` |
| Timeout (ms) (Időtúllépés (ms)) | `120000` |
| Command (Parancs) | Abszolút útvonal a LibreOffice `program/python.exe` fájljához |
| Args (Argumentumok) | `["<project>/mcp_tools/libreoffice_server.py"]` |

A PowerShell előállítja az argumentum értékét:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Az endpoint, a username (felhasználónév) és a password (jelszó) üresen marad. A **Add tool** (Eszköz hozzáadása) hozzáadja a szolgáltatást. A Writer-dokumentum elkészítéséhez legalább ezek az alműveletek szükségesek:

- `lo_new`
- `writer_append`
- `writer_insert_table`, táblázatokhoz
- `writer_list_styles` és `writer_set_paragraph`, bekezdésstílusokhoz
- `lo_save`
- `lo_close`

A Calc, Impress, Draw, konverziós, képes és dokumentumolvasó eszközök csak akkor engedélyezettek, ha egy prompt szükségelteti őket.

### Állapotmegőrző dokumentum-munkafolyamatok

Az `lo_new` vagy `lo_open` dokumentum-azonosítót ad vissza. A CairnMark az egész asszisztens-eszközciklusban életben tartja a Custom stdio MCP-folyamatot, így ugyanaz az azonosító érvényes a függelékre, táblázatra, mentésre és bezárásra. A munkamenet az asszisztens válaszát követően bezárul. Egy prompt tehát egy válaszban hozza létre, szerkessze, mentse és zárja be a dokumentumot.

A javasolt 15 kör és 30 összhívás hosszabb Writer-munkafolyamatot tesz lehetővé. Ha a végrehajtás a `lo_save` előtt leáll, a globális korlátok, az egymást követő hibák beállítása és az asszisztens eszköshívási naplója mutatja meg az okot.

### Kimenet, ütközésbiztos nevek és letöltések

A relatív mentési nevek a `Generated-documents` mappán belül íródnak. Az indító korlátozza a LibreOffice fájlhozzáférését erre a kimeneti könyvtárra.

A LibreOffice „Mentés másként” soha nem írja felül a meglévő célfájlt. Az első mentés megtartja a kért nevet. Ha a név már létezik, a kiszolgáló a helyi dátumot és időt másodpercre pontosan fűzi hozzá:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Az ugyanazon másodpercen belüli második ütközés egy további numerikus utótagot kap. Az eszköz eredménye a tényleges útvonalat adja vissza. A CairnMark ezt a fájlnévvel ellátott asszisztens-buborékban dokumentumkártyaként, letöltési nyíllal jeleníti meg.

A dokumentumkártyák helyreállnak, amikor egy aktív csevegés újratöltésre kerül, egy mentett beszélgetés folytatásra, vagy egy CairnMark-csevegés-export importálásra kerül, amennyiben a hivatkozott fájl létezik a `Generated-documents` mappán belül. A csevegés JSON-ja nem ágyazza be a dokumentum bájtjait. Egy beszélgetés másik telepítésre való áthelyezése esetén a `Generated-documents` mappát külön kell átmásolni.

### Writer-tesztprompt

> Use LibreOffice tools to create a professionally formatted Writer document
> about renewable energy. Add the title “Renewable Energy Outlook 2035” using a
> title or heading style. Write substantial sections about solar power, wind
> energy, and energy storage. Insert a table with columns Technology, Typical
> Efficiency, Main Advantage, Main Challenge, and Outlook. Add a conclusion.
> Save the document as `renewable-energy-outlook-2035.docx`, then close it.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="A CairnMark csevegő munkaterülete">

A kiszolgáló támogatja a bekezdésstílusokat és a strukturált táblázatokat. A `writer_insert_table` eszköz nem biztosít cellaháttérszíneket és egyes cellák félkövér formázását. A modell jelzi a nem támogatott formázást, és nem állítja, hogy azt alkalmazta volna.

### A LibreOffice hibaelhárítása

| Probléma | Ok és megoldás |
| --- | --- |
| `unknown doc_id` (Ismeretlen doc_id) | Egy régebbi CairnMark-folyamat nem tartotta fenn a Custom MCP-munkamenetet. A CairnMark-ot a frissítés után újraindítjuk, és a teljes promptot ismételjük. |
| Nincs dokumentumkártya | A `lo_save` nem fejeződött be, a visszaadott útvonal a `Generated-documents` mappán kívül van, vagy a fájlt áthelyezték vagy törölték. |
| Időbélyeges fájlnév | Elvárt eset, ha a kért célfájl már létezik. |
| Port- vagy profilütközés | Egy másik integráció használja ugyanazt a LibreOffice-profilt. A CairnMark indító a saját nevét viselő pipe-ot és a `lo-profile-custom` könyvtárat használja. |
| A LibreOffice a `C:\Program Files\LibreOffice` mappán kívül van telepítve | A tényleges `program/python.exe` a Custom-szolgáltatás parancsa, és a `mcp_tools/libreoffice_server.py`-ben az `LO_MCP_SOFFICE` alapértelmezett értékét szükség szerint frissíteni kell. |

---

## 6. Általános hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| A **Add tool** (Eszköz hozzáadása) elutasítja a szolgáltatást | A parancs útvonala abszolút kell legyen. Az **Args** (Argumentumok) érvényes JSON-tömb kell legyen sztringekből, nem PowerShell-tömb és nem sima parancssor. A JSON-útvonalak perjeleket vagy kikapcsolt fordított perjeleket használnak. A `Test-Path` parancsok a futtatható fájlt és a kiszolgáló belépési pontját ellenőrzik. A lassú LibreOffice-induláshoz hosszabb időtúllépés szükséges. |
| A szolgáltatás online van, de a modell nem használja | A globális eszközhasználatot, a Custom szülőkapcsolót és az egyes alműveletek kapcsolóját is engedélyezni kell. A **Refresh** (Frissítés) alkalmazandó egy másik csomagverzió telepítése vagy a kiszolgált eszközök megváltoztatása után. A tesztprompt kifejezetten megnevezi az eszközt. |
| Nyers eszköshívás-szöveg jelenik meg az asszisztens válaszában | A modellnek megbízható eszköshívás-támogatásra van szüksége. A CairnMark a támogatott llama.cpp nyers-hívás-sablonokat helyreállítja, többek közt a több soros Writer-szöveget is. A végrehajtás ekkor is a konfigurált kör-, összhívás- vagy hibakorlátnál áll meg. |
| Egy mentett vagy importált csevegésben nincs letöltés | A dokumentumkártyák ellenőrzött LibreOffice-mentési eredményekből épülnek újra. A hivatkozott fájlnak léteznie kell a `Generated-documents` mappában. A beszélgetés nyilvántartása nem tartalmazza a dokumentumot. |

A globális kapcsolóról, a végrehajtási policyról, a szolgáltatás-állapotokról és a frissítési viselkedésről lásd: **[MCP tool handling](./mcp-tools.md)** (MCP-eszközök kezelése). A SearXNG-nek saját **[local SearXNG setup guide](./tool-setup.md)** (Helyi SearXNG-beállítási útmutató) van.