# Voorbeelden van aangepaste MCP-tools

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./mcp-tools-examples.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/mcp-tools-examples.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

In deze gids worden vier MCP-services rechtstreeks in CairnMark geconfigureerd:

- de bijgeleverde Python-weerbereldvoorbeeld
- het bijgeleverde Python-aandeleninformatievoorbeeld
- een lokaal geïnstalleerde AntV Chart MCP-server
- een lokaal geïnstalleerde LibreOffice MCP-server

Alle vier zijn **Custom**-services van CairnMark. Ze vereisen geen llama.cpp MCP-configuratie, en er worden geen tools binnen llama.cpp geconfigureerd.

De MCP-database, opgeslagen schakelaars, referenties, geïnstalleerde Node-pakketten en het private bestand `services/mcp.json` zijn lokale gegevens. Elke installatie voegt de services toe via de applicatie en bewaart haar eigen instellingen.

---

## 1. CairnMark voorbereiden

Eerst wordt de normale CairnMark-installatie uitgevoerd. De commando's gaan uit van een PowerShell-terminal die in de root van de repository is geopend:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

De hoofd-Pythonomgeving levert al het MCP Python-pakket dat door `weather_server.py` en `stock_server.py` wordt gebruikt. Voor deze twee voorbeelden zijn geen aparte virtuele omgevingen nodig.

**Add new custom MCP service** bevindt zich onder het pictogram voor tools onder het chatinvoerveld op **Home**. Een lokale stdio-service gebruikt deze velden:

| Veld | Doel |
| --- | --- |
| Name | Unieke servicenaam die in CairnMark wordt getoond |
| Timeout (ms) | Maximale duur van opstarten, ontdekking en aanroep |
| Command | Absolute pad naar Python, Node.js of een ander uitvoerbaar bestand |
| Args (JSON array) | JSON-array met het serverscript en de argumenten |

De velden voor endpoint, gebruikersnaam en wachtwoord zijn standaard aanwezig. De vier stdio-servers gebruiken endpoint en gebruikersnaam niet, dus het endpoint blijft leeg. Het aandelenvoorbeeld gebruikt het wachtwoordveld voor de API-sleutel.

**Add tool** voert het commando uit, voert MCP-detectie uit en voegt de service alleen toe wanneer deze bereikbaar is. Vervolgens:

1. de bovenliggende Custom-service wordt ingeschakeld;
2. wordt de service uitgeklapt en alleen de vereiste subtools ingeschakeld;
3. bewaart **Save** in de MCP-instellingen de configuratie;
4. wordt met een rechtermuisklik op het toolpictogram het globale toolgebruik ingeschakeld, gevolgd door het bewaren van de globale instellingen.

Voor documentworkflows is een nuttige uitgangsconfiguratie 15 tool-aanroeperonden, 30 aanroepen in totaal en twee opeenvolgende mislukkingen. Korte weer- en aandelenverzoeken hebben doorgaans één of twee aanroepen nodig.

---

## 2. Weervoorbeeld

### Wat het gebruikt

`mcp_tools/weather_server.py` is een lokale Python stdio MCP-server. Het benadert de openbare Open-Meteo geocoding- en forecast-API's via HTTPS. Het heeft internettoegang nodig en geen API-sleutel.

| Tool | Doel |
| --- | --- |
| `get_current_weather` | Huidige omstandigheden voor een genoemde locatie |
| `get_weather_forecast` | Een dagelijkse voorspelling van één tot zeven dagen |

Voor actueel weer worden Celsius of Fahrenheit en de eenheden voor windsnelheid `kmh`, `mph`, `ms` en `kn` ondersteund. Verzoeken om een voorspelling ondersteunen één tot zeven dagen.

### Bestanden controleren

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Beide commando's geven `True` terug. Na de normale CairnMark-vereisten is geen aanvullende pakketinstallatie nodig.

### De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

PowerShell genereert de exacte lokale waarden:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

De eerste uitvoer gaat naar **Command**, de JSON-array naar **Args**. Endpoint, gebruikersnaam en wachtwoord blijven leeg. **Add tool** voegt de service toe. Beide weer-subtools worden ingeschakeld en de configuratie wordt bewaard.

### Testprompts

> Use the Weather tool to report the current weather in Budapest, Hungary.
> Include observation time, temperature, apparent temperature, humidity,
> precipitation, wind speed, and source.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="CairnMark chatwerkruimte">

> Use the Weather forecast tool for a five-day forecast for London, United
> Kingdom. Return a Markdown table with date, conditions, minimum and maximum
> temperature, and maximum precipitation probability.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="CairnMark chatwerkruimte">

---

### Probleemoplossing voor weer

| Probleem | Oorzaak en oplossing |
| --- | --- |
| Dubbelzinnige plaatsnaam | Het land of de regio wordt aan de prompt toegevoegd. |
| `No location was found` | De Open-Meteo geocoding leverde geen overeenkomst. |
| Bereikbaarheidsfout | Meestal een probleem met internet, DNS, proxy of firewall, geen MCP-configuratieprobleem. |
| Voorspellingsfout | De waarde van `days` moet tussen 1 en 7 liggen. |

---

## 3. Voorbeeld aandeleninformatie

### Wat het gebruikt

`mcp_tools/stock_server.py` is een lokale Python stdio MCP-server op basis van Alpha Vantage. Het vereist internettoegang en een Alpha Vantage API-sleutel. De geretourneerde financiële gegevens zijn informatief en geen beleggingsadvies.

| Tool | Doel |
| --- | --- |
| `search_stock_symbols` | Zoekt ticker-symbolen voor aandelen, ETF's of fondsbeleggingen |
| `get_stock_quote` | Haalt de laatst beschikbare slotkoers op |
| `get_daily_stock_prices` | Haalt één tot 100 recente dagelijkse OHLCV-rijen op |

Het gratis API-tier kan vertraagde of eind van de dag gegevens leveren en vraaglimieten afdwingen. CairnMark meldt fouten van de provider en verzint geen waarden.

### Bestanden controleren

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | De Alpha Vantage API-sleutel |

PowerShell genereert de waarden voor het commando en de argumenten:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Endpoint en gebruikersnaam blijven leeg. De API-sleutel gaat alleen naar **Password**. CairnMark bewaart wachtwoordvelden versleuteld en levert de waarde aan het serverproces. De sleutel wordt niet in het commando, de argumenten, de URL of het chatantwoord geplaatst.

**Add tool** voegt de service toe. De bovenliggende service en de vereiste aandelen-subtools worden ingeschakeld en de configuratie wordt bewaard.

### Testprompts

> Use the Stock tool to search for the ticker symbol of International Business
> Machines. Return symbol, company name, region, currency, and match score.

> Use the Stock tool to retrieve the latest available IBM quote. Include the
> trading date, open, high, low, price, previous close, change, change percent,
> volume, data freshness, and source.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="CairnMark chatwerkruimte">

> Use the Stock tool to retrieve the ten most recent daily prices for MSFT and
> present date, open, high, low, close, and volume in a table.

### Probleemoplossing voor aandelen

| Probleem | Oorzaak en oplossing |
| --- | --- |
| `An Alpha Vantage API key is required` | Het wachtwoordveld is leeg of niet bewaard. |
| `Information`- of `Note`-antwoorden van de provider | Meestal een API-limiet. |
| Onzekere ticker | Een symboolzoeking vóór het koersverzoek lost dit op. |
| API-sleutel in het endpoint of de prompt | De sleutel hoort alleen in **Password**. |

---

## 4. AntV Chart MCP

### Lokaal installeren

Een vastgelegd pakketmanifest staat in `mcp_tools/antv-chart`. De map `node_modules` is lokale installatiegegevens. Node.js 18 of nieuwer is vereist.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

Het laatste commando geeft `True` terug. Het manifest legt `@antv/mcp-server-chart` vast op versie `0.9.10`.

### De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Absolute pad geretourneerd door `(Get-Command node).Source` |
| Args | Pad naar de chartserver, gevolgd door `--transport`, `stdio` |

PowerShell genereert waarden voor het formulier:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Endpoint, gebruikersnaam en wachtwoord blijven leeg. **Add tool** voegt de service toe. De bovenliggende service en alleen de geplande chartgeneratoren worden ingeschakeld.

### Testprompts

> Use AntV Chart to create a line chart of monthly revenue: January 12000,
> February 14500, March 13200, April 17800, May 19300, June 22100. Title it
> “First Half Revenue”, label the Y axis “USD”, and return the generated chart.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="CairnMark chatwerkruimte">

> Use AntV Chart to create a dual-axis chart. Months: Jan, Feb, Mar, Apr, May.
> Sales: 120, 150, 135, 180, 210. Profit-margin percentages: 12, 15, 14, 18, 21. 
> Use columns for sales and a line for profit margin.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="CairnMark chatwerkruimte">

### Chartantwoorden en downloads

Het MCP-proces draait lokaal, en een chartresultaat kan worden gehost op een externe afbeeldings-URL. CairnMark controleert het MIME-type van het antwoord. Wanneer de URL een afbeelding teruggeeft, met of zonder bestandsextensie, toont de assistentbel een afbeeldingsvoorbeeld, een actie voor omgekeerd afbeeldingszoeken en een downloadknop.

Wanneer de externe host de URL later laat verlopen of blokkeert, bewaart een opgeslagen chat de link terwijl de afbeelding weg is. Belangrijke chartafbeeldingen worden gedownload zolang ze toegankelijk zijn.

### Probleemoplossing voor AntV

| Probleem | Oorzaak en oplossing |
| --- | --- |
| **Add tool** mislukt | Het absolute Node-pad en het pad naar `build/index.js` moeten worden gecontroleerd. |
| `node_modules` ontbreekt | `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` wordt opnieuw uitgevoerd na een verse clone of een verwijderde map `node_modules`. |
| Er verschijnt een hyperlink in plaats van een afbeelding | De URL gaf geen afbeeldings-MIME-type terug of was niet bereikbaar. |
| Het model kiest het verkeerde charttype | Alleen de chartsubtools die voor de prompt nodig zijn, worden ingeschakeld. |

---

## 5. LibreOffice MCP

### Vereisten en lokale bestanden

LibreOffice wordt eerst lokaal geïnstalleerd. De integratie gebruikt de gebundelde Python van LibreOffice, omdat die interpreter de vereiste UNO-bridge bevat.

De lokale integratie bestaat uit:

- `mcp_tools/libreoffice_server.py`, de launcher van CairnMark
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, de MCP-server
- `mcp_tools/lo-profile-custom/`, gegenereerde lokale profielgegevens
- `Generated-documents/`, gegenereerde documentuitvoer

Profiel en gegenereerde documenten zijn lokale gegevens. De bijgeleverde LibreOffice MCP-server valt onder de Apache-2.0-licentie. Er is geen Docker-container en geen aparte Python-pakketinstallatie nodig.

De volgende commando's controleren de installatie en zoeken de gebundelde Python van LibreOffice. Het pad is een veelvoorkomende Windowslocatie en verandert wanneer LibreOffice elders is geïnstalleerd:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

Alle drie de controles geven `True` terug.

### De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Absolute pad naar `program/python.exe` van LibreOffice |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

PowerShell genereert de argumentwaarde:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Endpoint, gebruikersnaam en wachtwoord blijven leeg. **Add tool** voegt de service toe. Voor het genereren van Writer-documenten zijn minstens deze subtools nodig:

- `lo_new`
- `writer_append`
- `writer_insert_table`, voor tabellen
- `writer_list_styles` en `writer_set_paragraph`, voor alinea-stijlen
- `lo_save`
- `lo_close`

Calc-, Impress-, Draw-, conversie-, afbeeldings- en documentleestools worden alleen ingeschakeld wanneer een prompt ze nodig heeft.

### Stateful documentworkflows

`lo_new` of `lo_open` geeft een document-ID terug. CairnMark houdt het Custom stdio MCP-proces actief gedurende de volledige toolloop van de assistent, zodat hetzelfde ID geldig blijft voor append-, tabel-, save- en close-aanroepen. De sessie wordt gesloten na het assistentantwoord. Een prompt creëert, bewerkt, bewaart en sluit het document daarom binnen één antwoord.

De aanbevolen 15 rondes en 30 aanroepen in totaal maken een langere Writer-workflow mogelijk. Wanneer de uitvoering stopt vóór `lo_save`, tonen de globale limieten, de instelling voor opeenvolgende mislukkingen en het transcript van de toolaanroepen van de assistent de oorzaak.

### Uitvoer, botsingsveilige namen en downloads

Relatieve opslagnamen worden geschreven binnen `Generated-documents`. De launcher beperkt de bestands toegang van LibreOffice tot die uitvoermap.

Opslaan als in LibreOffice overschrijft nooit een bestaand doel. De eerste opslag behoudt de gevraagde naam. Wanneer de naam bestaat, voegt de server de lokale datum en tijd tot op de seconde toe:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Een tweede botsing binnen dezelfde seconde krijgt een extra numerieke suffix. Het resultaat van de tool geeft het werkelijke pad terug. CairnMark toont die bestandsnaam in de assistentbel als documentkaart met een downloadpijl.

Documentkaarten worden hersteld wanneer een actieve chat wordt herladen, een opgeslagen gesprek wordt hervat of een CairnMark chatexport wordt geïmporteerd, zolang het verwijzingsbestand in `Generated-documents` bestaat. Chat-JSON bevat de documentbytes niet. Een gesprek naar een andere installatie verplaatsen vereist dat `Generated-documents` apart wordt gekopieerd.

### Writer-testprompt

> Use LibreOffice tools to create a professionally formatted Writer document
> about renewable energy. Add the title “Renewable Energy Outlook 2035” using a
> title or heading style. Write substantial sections about solar power, wind
> energy, and energy storage. Insert a table with columns Technology, Typical
> Efficiency, Main Advantage, Main Challenge, and Outlook. Add a conclusion.
> Save the document as `renewable-energy-outlook-2035.docx`, then close it.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="CairnMark chatwerkruimte">

De server ondersteunt alinea-stijlen en gestructureerde tabellen. De tool `writer_insert_table` biedt geen fijne celachtergrondkleuren en geen vetopmaak van afzonderlijke cellen. Het model meldt niet-ondersteunde opmaak en beweert niet dat deze is toegepast.

### Probleemoplossing voor LibreOffice

| Probleem | Oorzaak en oplossing |
| --- | --- |
| `unknown doc_id` | Een ouder CairnMark-proces hield de Custom MCP-sessie niet vast. CairnMark wordt na de update herstart en de volledige prompt wordt herhaald. |
| Geen documentkaart | `lo_save` is niet voltooid, het geretourneerde pad ligt buiten `Generated-documents`, of het bestand is verplaatst of verwijderd. |
| Bestandsnaam met tijdsaanduiding | Verwacht wanneer het gevraagde doel al bestaat. |
| Poort- of profielconflict | Een andere integratie gebruikt hetzelfde LibreOffice-profiel. De CairnMark-launcher gebruikt zijn eigen named pipe en de map `lo-profile-custom`. |
| LibreOffice geïnstalleerd buiten `C:\Program Files\LibreOffice` | Het werkelijke `program/python.exe` is het commando van de Custom-service, en de standaardwaarde van `LO_MCP_SOFFICE` in `mcp_tools/libreoffice_server.py` wordt zo nodig bijgewerkt. |

---

## 6. Algemene probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| De service wordt door **Add tool** geweigerd | Het commandopad moet absoluut zijn. **Args** moet een geldige JSON-array met tekenreeksen zijn, geen PowerShell-array of gewone commandoregel. JSON-paden gebruiken slashes of ge-escapte backslashes. De commando's `Test-Path` controleren het uitvoerbare bestand en het server-entrypoint. Een trage LibreOffice-opstart vereist een langere timeout. |
| De service is online maar het model gebruikt hem niet | Globaal toolgebruik, de schakelaar van de bovenliggende Custom-service en de afzonderlijke subtool-schakelaar moeten allemaal zijn ingeschakeld. **Refresh** is van toepassing na het installeren van een andere pakketversie of het wijzigen van blootgestelde tools. De testprompt noemt de tool expliciet. |
| Ruwe tool-aanroeptekst verschijnt in het assistentantwoord | Het model heeft betrouwbare ondersteuning voor toolaanroepen nodig. CairnMark herstelt ondersteunde ruwe llama.cpp-aanroepsjablonen, inclusief Writer-tekst over meerdere regels. De uitvoering stopt nog steeds bij de geconfigureerde limiet voor rondes, totale aanroepen of mislukkingen. |
| Een opgeslagen of geïmporteerde chat heeft geen download | Documentkaarten worden gereconstrueerd uit geverifieerde LibreOffice-opslagresultaten. Het verwijzingsbestand moet in `Generated-documents` bestaan. Het gesprekregister is geen back-up van het document. |

Zie **[MCP tool handling](./mcp-tools.md)** voor de globale schakelaar, het uitvoeringsbeleid, servicestatussen en het refresh-gedrag. SearXNG heeft zijn eigen **[installatiegids voor lokale SearXNG](./tool-setup.md)**.