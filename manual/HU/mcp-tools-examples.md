# Egyedi MCP eszköz példák

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez az útmutató négy MCP szolgáltatást konfigurál közvetlenül a CairnMarkban:

- a mellékelt Python időjárási példa;
- a mellékelt Python részvénypélda;
- egy helyben telepített AntV Chart MCP szerver; és
- egy helyben telepített LibreOffice MCP szerver.

Ezek **Custom** (egyedi) CairnMark szolgáltatások. Nem igényelnek llama.cpp MCP
konfigurációt, és ez az útmutató nem konfigurál eszközöket a llama.cpp-n belül.

A repozitórium tartalmazhatja a példa forráskódját és csomag-manifestjeit, de
szándékosan nem tartalmazza a helyi MCP adatbázist, a mentett kapcsolókat, a
hitelesítő adatokat, a telepített Node csomagokat, vagy a privát
`services/mcp.json` fájlt. Minden telepítésnek hozzá kell adnia a
szolgáltatásokat az alkalmazáson keresztül, és el kell mentenie a saját
beállításait.

<!-- Screenshot placeholder: Custom MCP examples in the MCP settings modal. -->

---

## 1. A CairnMark előkészítése

Először fejezze be a szokásos CairnMark telepítést. Az alábbi parancsok azt
feltételezik, hogy egy PowerShell terminál nyílt meg a repozitórium gyökerében:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

A fő Python environment már tartalmazza azt MCP Python csomagot, amelyet a
`weather_server.py` és a `stock_server.py` használ. Ne hozzon létre külön
virtuális environmentet ezekhez a két ponthoz.

Nyissa meg a **Home** (Kezdőlap) nézetet, válassza a chat beviteli mező alatti
eszköz ikont, és keresse meg a **Add new custom MCP service** (Új egyedi MCP
szolgáltatás hozzáadása) lehetőséget. Egy helyi stdio szolgáltatáshoz a következő
szükséges:

| Mező | Cél |
| --- | --- |
| Name (Név) | Egyedi szolgáltatásnév, amely a CairnMarkban jelenik meg |
| Timeout (ms) (Időtúllépás (ms)) | Indítás, felfedezés és hívás maximális időtartama |
| Command (Parancs) | Abszolút útvonal a Python-hoz, Node.js-hez vagy egy másik futtathatóhoz |
| Args (JSON array) (Argumentumok (JSON tömb)) | JSON tömb, amely a szerver szkriptet és argumentumait tartalmazza |

Az alapértelmezett endpoint, felhasználónév és jelszó mezők a CairnMark
fallback (visszaadott) beállítási sémájából származnak. Az endpoint és a
felhasználónév ezekben a négy stdio szerverben nem kerül használatra. Törölje az
endpoint mezőt, ha nem szükséges. A részvénypélda a jelszó mezőt használja az API
kulcsához.

Egy szolgáltatás megadása után válassza az **Add tool** (Eszköz hozzáadása)
lehetőséget. A CairnMark elindítja a parancsot, MCP felfedezést hajt végre, és
csak akkor adja hozzá a szolgáltatást, ha az elérhető. Ezután:

1. engedélyezze a Custom (Egyedi) főszolgáltatást;
2. bontsa ki, és engedélyezze csak a szükséges alműködőeszközöket;
3. válassza a **Save** (Mentés) gombot az MCP beállításokban; és
4. jobb kattintással kattintson az eszköz ikonjára, engedélyezze a globális
   eszközhasználatot, és mentse a globális beállításokat.

Dokumentum-munkafolyamatokhoz hasznos kiindulási konfiguráció 15 eszköshívási
kör, 30 összes hívás és két egymást követő hiba. A rövid időjárási és
részvénylekérések általában csak egy-két hívást igényelnek.

---

## 2. Időjárási példa

### Mit használ

A `mcp_tools/weather_server.py` egy helyi Python stdio MCP szerver. HTTPS-en
keresést indít a nyilvános Open-Meteo geokódolási és előrejelzési API-k felé.
Internet-hozzáférésre van szüksége, de nem igényel API kulcsot.

A következőket bocsátja available:

| Eszköz | Cél |
| --- | --- |
| `get_current_weather` | Megadott helyen az aktuális időjárási állapot |
| `get_weather_forecast` | Egyhét-napos napi előrejelzés |

Az aktuális időjárási lekérdezés Celsius- vagy Fahrenheit-fokot, valamint a `kmh`,
`mph`, `ms` és `kn` szélsebesség-egységeket támogatja. Az előrejelzési
lekérdezések egytől hét napig terjedhetnek.

### Fájlok ellenőrzése

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Mindkét parancsnak `True` értéket kell adjon. A CairnMark normál
függőségeinek telepítése után nincs szükség további csomag telepítésre.

### A Custom szolgáltatás hozzáadása

Use these values:

| Mező | Érték |
| --- | --- |
| Name (Név) | `Weather` |
| Timeout (ms) (Időtúllépés (ms)) | `15000` |
| Command (Parancs) | `<project>/venv/Scripts/python.exe` |
| Args (Argumentumok) | `["<project>/mcp_tools/weather_server.py"]` |

Hozza létre a pontos helyi értékeket PowerShellben:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

Az első kimenetet illessze be a **Command** (Parancs) mezőbe, a JSON tömböt pedig
az **Args** (Argumentumok) mezőbe. Hagyja üresen az endpoint, felhasználónév és
jelszó mezőket. Válassza az **Add tool** (Eszköz hozzáadása) lehetőséget,
engedélyezze mindkét időjárási alműködőeszközt, és mentse.

### Teszt promptok

> Use the Weather tool to report the current weather in Budapest, Hungary.
> Include observation time, temperature, apparent temperature, humidity,
> precipitation, wind speed, and source.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="CairnMark chat workspace">

> Use the Weather forecast tool for a five-day forecast for London, United
> Kingdom. Return a Markdown table with date, conditions, minimum and maximum
> temperature, and maximum precipitation probability.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="CairnMark chat workspace">

---

### Időjárási hibaelhárítás

- Egy helységneve homályos lehet. Adja meg az országot vagy régiót a promptban.
- A `No location was found` (Nem található hely) azt jelenti, hogy az Open-Meteo
  geokódolása nem talált találatot.
- Az elérhetőségi hiba általában internet-, DNS-, proxy- vagy tűzfal-problémára
  utal, nem MCP konfigurációs hibára.
- Az előrejelzés `days` (napok) értékének 1 és 7 közé kell esnie.

<!-- Screenshot placeholder: Weather Custom service and response. -->

---

## 3. Részvénypélda

### Mit használ

A `mcp_tools/stock_server.py` egy helyi Python stdio MCP szerver, amely az Alpha
Vantage API-t használja. Internet-hozzáférésre és Alpha Vantage API kulcsra van
szüksége. A ebben a példában visszaadott pénzügyi adatok tájékoztató jellegűek,
és nem befektetési tanácsadás.

A következőket bocsátja available:

| Eszköz | Cél |
| --- | --- |
| `search_stock_symbols` | Részvény, ETF vagy befektetési alap ticker szimbólumok keresése |
| `get_stock_quote` | A legfrissebb elérhető napi záróárfolyam lekérése |
| `get_daily_stock_prices` | 1-től 100-ig napközeli OHLCV sor lekérése |

Az ingyenes API szint késleltetett vagy napi záró adatokat adhat vissza, és
kikényszerítheti a kéréskorlátozásokat. A CairnMark a szolgáltatói hibákat
jelenti, helyette nem talál ki csendben értékeket.

### Fájlok ellenőrzése

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### A Custom szolgáltatás hozzáadása

Use these values:

| Mező | Érték |
| --- | --- |
| Name (Név) | `Stock` |
| Timeout (ms) (Időtúllépés (ms)) | `15000` |
| Command (Parancs) | `<project>/venv/Scripts/python.exe` |
| Args (Argumentumok) | `["<project>/mcp_tools/stock_server.py"]` |
| Password (Jelszó) | Az Alpha Vantage API kulcsa |

Hozza létre a parancs és argumentum értékeket:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Törölje az endpoint és felhasználónév mezőket. Az API kulcsot csak a **Password**
(Jelszó) mezőbe írja. A CairnMark titkosítja a jelszó mezőket az
`instance/tools.db` fájlban, és ezt az értéket `MCP_SERVICE_PASSWORD` néven
adjátja át a szerver folyamatnak; nem kerül a parancsba, argumentumokba, URL-be
vagy chat válaszba.

Válassza az **Add tool** (Eszköz hozzáadása) lehetőséget, engedélyezze a fő-
szolgáltatást és a kívánt részvény alműködőeszközöket, majd mentse.

### Teszt promptok

> Use the Stock tool to search for the ticker symbol of International Business
> Machines. Return symbol, company name, region, currency, and match score.

> Use the Stock tool to retrieve the latest available IBM quote. Include the
> trading date, open, high, low, price, previous close, change, change percent,
> volume, data freshness, and source.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="CairnMark chat workspace">

> Use the Stock tool to retrieve the ten most recent daily prices for MSFT and
> present date, open, high, low, close, and volume in a table.

### Részvénypélda hibaelhárítás

- Az `An Alpha Vantage API key is required` (Alpha Vantage API kulcs szükséges)
  azt jelenti, hogy a jelszó mező üres, vagy nem lett mentve.
- A szolgáltató `Information` (Tájékoztatás) vagy `Note` (Megjegyzés) válaszai
  általában API korlátozásokra utalnak.
- Amikor a ticker bizonytalan, keressen rá a szimbólumra árfolyam lekérése előtt.
- Ne írja az API kulcsot sem az endpoint mezőbe, sem a promptba.

<!-- Screenshot placeholder: Stock Custom service and response. -->

---

## 4. AntV Chart MCP

### Helyi telepítés

A repozitórium egy rögzített csomag-manifestet tárol a `mcp_tools/antv-chart`
könyvtárban. A `node_modules` helyi telepítési adat, és szándékosan ki van
pezsdve a Gitből. Node.js 18 vagy újabb szükséges.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

Az utolsó parancsnak `True` értéket kell adjon. A beadott manifest jelenleg az
`@antv/mcp-server-chart` csomagot a `0.9.10` verzióra rögzíti.

### A Custom szolgáltatás hozzáadása

Use these values:

| Mező | Érték |
| --- | --- |
| Name (Név) | `AntV_Chart` |
| Timeout (ms) (Időtúllépés (ms)) | `60000` |
| Command (Parancs) | Az abszolút útvonalat adja vissza a `(Get-Command node).Source` |
| Args (Argumentumok) | A chart szerver útvonala, majd `--transport`, `stdio` |

Hozza létre az űrlaphoz alkalmas értékeket:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Hagyja üresen az endpoint, felhasználónév és jelszó mezőket. Válassza az **Add
tool** (Eszköz hozzáadása) lehetőséget, engedélyezze a főszolgáltatást, és csak
azokat a chart generátor alműködőeszközöket, amelyeket használni szándékozik.

### Teszt promptok

> Use AntV Chart to create a line chart of monthly revenue: January 12000,
> February 14500, March 13200, April 17800, May 19300, June 22100. Title it
> “First Half Revenue”, label the Y axis “USD”, and return the generated chart.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="CairnMark chat workspace">

> Use AntV Chart to create a dual-axis chart. Months: Jan, Feb, Mar, Apr, May.
> Sales: 120, 150, 135, 180, 210. Profit-margin percentages: 12, 15, 14, 18, 21. 
> Use columns for sales and a line for profit margin.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="CairnMark chat workspace">

### Chart válaszok és letöltések

A MCP folyamat helyben fut, de egy chart eredmény external image URL-en is
tárolható. A CairnMark ellenőrzi a válasz MIME típusát. Ha az URL kép – akkor is,
ha nincs fájlkiterjesztése – az asszisztens buborék képelőnézetet,
reverse-image-search (inverz képkkeresési) műveletet és letöltés gombot jelenít
meg.

Ha a távoli hoszt később lejár, vagy blokkolja az URL-t, egy korábban mentett chat
megtarthatja a hivatkozást, miközben a távoli kép már nem érhető el. Töltse le a
fontos chart képeket, amíg azok elérhetők.

### AntV hibaelhárítás

- Ha az **Add tool** (Eszköz hozzáadása) sikertelen, ellenőrizze az abszolút
  Node és `build/index.js` útvonalakat.
- Futtassa újra a `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts`
  parancsot friss klónozások vagy törölt `node_modules` könyvtárak után.
- Ha egy normál hyperlinkre jelenik meg kép helyett, az általában azt jelenti,
  hogy az URL nem adott vissza képmIME típust, vagy nem volt elérhető.
- Csak a promptban szükséges chart alműködőeszközöket engedélyezze a modell
  választásának csökkentésére.

<!-- Screenshot placeholder: AntV Custom service and chart result. -->

---

## 5. LibreOffice MCP

### Követelmények és helyi fájlok

Először telepítse helyben a LibreOffice-ot. Az integráció a LibreOffice
csomagolt Pythonját használja, mert ez az interpreter tartalmazza a szükséges UNO
hidat.

A CairnMark helyi integrációja a következőkből áll:

- `mcp_tools/libreoffice_server.py`, a CairnMark indító;
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, a MCP szerver;
- `mcp_tools/lo-profile-custom/`, generált helyi profil adat; és
- `Generated-documents/`, generált dokumentum-kimenet.

A profil és a generált dokumentumok helyi adatok, és ki vannakpezsdve a Gitből.
A mellékelt LibreOffice MCP szerver Apache-2.0 licenc alatt áll. Nem szükséges
Docker container, és nem szükséges külön Python csomag telepítése.

Ellenőrizze a telepítést, és keresse meg a LibreOffice csomagolt Pythonját.
Alábbiakban egy tipikus Windows útvonal látható; módosítsa, ha a LibreOffice
máshol van telepítve:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

Mindhárom ellenőrzésnek `True` értéket kell adjon.

### A Custom szolgáltatás hozzáadása

Use these values:

| Mező | Érték |
| --- | --- |
| Name (Név) | `LibreOffice` |
| Timeout (ms) (Időtúllépés (ms)) | `120000` |
| Command (Parancs) | Abszolút útvonal a LibreOffice `program/python.exe` fájlhoz |
| Args (Argumentumok) | `["<project>/mcp_tools/libreoffice_server.py"]` |

Hozza létre az argumentum értékét:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Hagyja üresen az endpoint, felhasználónév és jelszó mezőket. Válassza az **Add
tool** (Eszköz hozzáadása) lehetőséget. Writer dokumentum generáláshoz legalább
azokat engedélyezze:

- `lo_new`;
- `writer_append`;
- `writer_insert_table`, ha táblázatok szükségesek;
- `writer_list_styles` és `writer_set_paragraph`, ha bekezdésstílusok
  szükségesek;
- `lo_save`; és
- `lo_close`.

Calc, Impress, Draw, konverziós, képi vagy dokumentumolvasó alműködőeszközöket
csak akkor engedélyezzen, ha egy prompt szükségét igényli.

### Állapotmegőrző dokumentum-munkafolyamatok

A LibreOffice dokumentum ID-t ad vissza a `lo_new` vagy `lo_open` parancsból.
A CairnMark életben tartja a Custom stdio MCP folyamatot a teljes asszisztens
eszközhurkon keresztül, így ugyanaz a dokumentum ID marad érvényes a
hozzáfűzési, táblázat, mentési és bezárási hívásokhoz. A munkamenet az
asszisztens válasz után zárul. Ezért egy promptnak egy válasszon belül kell
létrehoznia, szerkesztenie, mentenie és be kell zárnia a dokumentumot.

A javasolt 15 kör és 30 összes hívás lehetővé teszi a modell számára egy hosszabb
Writer munkafolyamat elvégzését. Ha a végrehajtás `lo_save` előtt leáll,
ellenőrizze a globális korlátozásokat, az egymást követő hibák beállítását, és az
asszisztens eszköshívási naplóját.

### Kimenet, ütközésbiztos nevek és letöltések

A relatív mentési nevek a `Generated-documents` könyvtáron belül íródnak. Az
indító a LibreOffice fájlhozzáférését erre a kimeneti könyvtárra korlátozza.

A LibreOffice „mentés másként” soha nem írja felül egy létező célt. Az első
mentés megtartja a kért nevet. Ha ez a név már létezik, a szerver a helyi dátumot
és időt másodpercre pontosan fűzi hozzá:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Egy második ütközés ugyanabban a másodpercben egy további numerikus utótagot
kap. Az eszköz eredménye a tényleges útvonalat adja vissza, és a CairnMark ezt a
fájlnévben jeleníti meg az asszisztens buborékban dokumentumkártyaként letöltési
nyíllal.

A dokumentumkártyák visszaállításra kerülnek, amikor egy aktív chat újratöltődik,
egy mentett beszélgetés folytatódik, vagy egy CairnMark chat export importálásra
kerül, amennyiben a hivatkozott fájl még mindig létezik a `Generated-documents`
könyvtárban. A chat JSON nem tartalmazza a dokumentum bájtokat. Másolja a
`Generated-documents` mappát külön, amikor egy beszélgetést egy másik
telepítésre helyez át.

### Writer teszt prompt

> Use LibreOffice tools to create a professionally formatted Writer document
> about renewable energy. Add the title “Renewable Energy Outlook 2035” using a
> title or heading style. Write substantial sections about solar power, wind
> energy, and energy storage. Insert a table with columns Technology, Typical
> Efficiency, Main Advantage, Main Challenge, and Outlook. Add a conclusion.
> Save the document as `renewable-energy-outlook-2035.docx`, then close it.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="CairnMark chat workspace">

A jelenlegi szerver támogatja a bekezdésstílusokat és strukturált táblázatokat,
de a `writer_insert_table` eszköz nem bocsát available granular cell background
colors (részletes cella háttérszíneket) vagy individual-cell bold formatting
(egyéni cella vastag formázást). A modellnek jeleznie kell a nem támogatott
stílusokat, ahelyett, hogy állítaná, hogy azokat alkalmazta.

### LibreOffice hibaelhárítás

- Az `unknown doc_id` (ismeretlen doc_id) azt jelzi, hogy egy régebbi CairnMark
  folyamat nem tartotta fenn a Custom MCP munkamenetet. Indítsa újra a CairnMarkot
  frissítés után, és ismételje meg a teljes promptot.
- Ha nincs dokumentumkártya, az azt jelenti, hogy a `lo_save` nem fejeződött be,
  a visszatért útvonal a `Generated-documents` könyvtáron kívül van, vagy a
  fájlt áthelyezték vagy törölték.
- Időbélyegzett fájlnév akkor várható, ha a kért cél már létezik.
- Port- vagy profilütközés általában azt jelenti, hogy egy másik integráció
  ugyanazt a LibreOffice profilt használja. A CairnMark indítója saját
  named pipe-ot és `lo-profile-custom` könyvtárat használ.
- Ha a LibreOffice a `C:\Program Files\LibreOffice` könyvtáron kívül van
  telepítve, használja a tényleges csomagolt `program/python.exe` fájlt a Custom
  szolgáltatás parancsaként, és frissítse a `LO_MCP_SOFFICE` alapértelmezett
  értékét a `mcp_tools/libreoffice_server.py` fájlban, ha szükséges.

<!-- Screenshot placeholder: LibreOffice Custom service and document card. -->

---

## 6. Fájlok, amelyek helyiek és privátok

Ne tegye közzé ezeket a futtatói fájlokat példapéldány konfigurációként:

| Hely | Miért marad helyi |
| --- | --- |
| `services/mcp.json` | Abszolút parancsok, argumentumok és privát szolgáltatás-deklarációk |
| `instance/tools.db` | Engedélyezett állapotok, gyorsított séma, beállítások és titkosított jelszavak |
| `.secret/` | Titkosítási kulcs a mentett hitelesítő adatok visszafejtéséhez |
| `mcp_tools/*/node_modules/` | Újratelepíthető Node függőségek |
| `mcp_tools/lo-profile-custom/` | LibreOffice futtatói profil |
| `Generated-documents/` | Felhasználó által generált dokumentumfájlok |

Az újrahasznosítható példa kód commitolható, ideértve a
`mcp_tools/weather_server.py`, `mcp_tools/stock_server.py`,
`mcp_tools/http_client.py` fájlokat, az AntV csomag-manifestet és lock fájlt, a
LibreOffice indítót, valamint a helyben integrált LibreOffice MCP forrást és
licencet.

---

## 7. Általános hibaelhárítás

### A szolgáltatást az Add tool (Eszköz hozzáadása) elutasítja

- Használjon abszolút parancsútvonalat.
- Győződjön meg róla, hogy az **Args** (Argumentumok) érvényes JSON string
  tömb, nem PowerShell tömb vagy sima parancssor.
- Használjon perjeleket a JSON útvonalakon belül, vagy escape-elje minden
  backslash-t.
- Futtassa a `Test-Path` parancsokat a futtatható fájlhoz és a szerver belépési
  pontjához.
- Növelje a szolgáltatás időtúllépését lassú LibreOffice indítás esetén.

### A szolgáltatás online, de a modell nem használja

Erősítse meg mindhárom szintet: globális eszközhasználat, a Custom főkapcsoló, és
az egyedi alműködőeszköz-kapcsoló. Használja a **Refresh** (Frissítés) gombot egy
különböző csomagverzió telepítése vagy a bocsátott eszközök módosítása után.
Kérjen explicit a megadott eszközről a teszt promptban.

### Nyers eszköshívás-szöveg jelenik meg az asszisztens válaszban

Használjon megbízható eszköshívás-támogatással rendelkező modellt. A CairnMark
helyre tudja állítani a támogatott llama.cpp nyers-hívás sablonjait, beleértve a
több soros Writer szöveget is, de a végrehajtás továbbra is megáll a
konfigurált kör-, összeshívás- vagy hibakorlátozásnál.

### Egy mentett vagy importált chatben nincs letöltés

A CairnMark hitelesített LibreOffice mentési eredményekből építi újra a
dokumentumkártyákat. A hivatkozott fájlnak még léteznie kell a
`Generated-documents` könyvtárban; a beszélgetés rekord önmagában nem
dokumentumbiztosítás.

A globális kapcsolóhoz, a végrehajtási policy-hoz, a szolgáltatás-állapotokhoz és
a frissítési viselkedéshez tekintse át **[MCP tool handling](./mcp-tools.md)**
(MCP eszközkezelés) útmutatót. A SearXNG-hoz használja a külön
**[local SearXNG setup guide](./tool-setup.md)** (Helyi SearXNG beállítási
útmutató) útmutatót.