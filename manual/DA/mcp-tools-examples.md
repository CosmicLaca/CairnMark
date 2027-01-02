# Eksempler på brugerdefinerede MCP-værktøjer

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="mcp-tools-examples.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Denne vejledning konfigurerer fire MCP-tjenester direkte i CairnMark:

- det medfølgende Python-vejrseksempel
- det medfølgende Python-eksempel på aktieinformation
- en lokalt installeret AntV Chart MCP-server
- en lokalt installeret LibreOffice MCP-server

Alle fire er **Custom**-tjenester i CairnMark. De kræver ingen llama.cpp MCP-konfiguration, og der konfigureres ingen værktøjer inde i llama.cpp.

MCP-databasen, gemte kontakter, legitimationsoplysninger, installerede Node-pakker og den private `services/mcp.json` er lokale data. Hver installation tilføjer tjenesterne gennem applikationen og gemmer sine egne indstillinger.

---

## 1. Forbered CairnMark

Den normale CairnMark-installation kommer først. Kommandoerne forudsætter en PowerShell-terminal, der er åben i repository-roden:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Det primære Python-miljø leverer allerede den MCP Python-pakke, som `weather_server.py` og `stock_server.py` bruger. Disse to eksempler kræver ingen separate virtuelle miljøer.

**Add new custom MCP service** findes under værktøjsikonet under chat-inputfeltet på **Home**. En lokal stdio-tjeneste bruger disse felter:

| Felt | Formål |
| --- | --- |
| Name | Unikt tjenestenavn, der vises i CairnMark |
| Timeout (ms) | Maksimal opstartstid, opdagelsestid og kaldvarighed |
| Command | Absolut sti til Python, Node.js eller en anden eksekverbar fil |
| Args (JSON array) | JSON-array, der indeholder serverscriptet og argumenterne |

Felterne til endpoint, brugernavn og adgangskode er til stede som standard. De fire stdio-servere bruger ikke endpoint og brugernavn, så endpoint forbliver tomt. Aktieeksemplet bruger adgangskodefeltet til sin API-nøgle.

**Add tool** starter kommandoen, udfører MCP-opdagelse og tilføjer kun tjenesten, når den kan nås. Derefter:

1. Custom-overordnetjenesten er aktiveret.
2. Tjenesten er udvidet, og kun de nødvendige underværktøjer er aktiveret.
3. **Save** i MCP-indstillinger gemmer opsætningen.
4. Et højreklik på værktøjsikonet aktiverer global værktøjsbrug efterfulgt af en lagring af de globale indstillinger.

Til dokumentarbejdsgange er en nyttig udgangskonfiguration 15 værktøjskaldsrunder, 30 kald i alt og to fejlagtige kald i træk. Korte vejr- og aktieforespørgsler kræver normalt et eller to kald.

---

## 2. Vejrseksempel

### Hvad det bruger

`mcp_tools/weather_server.py` er en lokal Python stdio MCP-server. Den kontakter de offentlige Open-Meteo geokodnings- og vejrudsigts-API'er via HTTPS. Den kræver internetadgang og ingen API-nøgle.

| Værktøj | Formål |
| --- | --- |
| `get_current_weather` | Aktuelle forhold for et angivet sted |
| `get_weather_forecast` | En daglig vejrudsigt for en til syv dage |

Aktuelt vejr understøtter Celsius eller Fahrenheit og vindhasthedsmålene `kmh`, `mph`, `ms` og `kn`. Forespørgsler om vejrudsigt understøtter en til syv dage.

### Bekræft filerne

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Begge kommandoer returnerer `True`. Der kræves ingen yderligere pakkeinstallation ud over de normale CairnMark-krav.

### Tilføj Custom-tjenesten

| Felt | Værdi |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

PowerShell genererer de præcise lokale værdier:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

Den første output indsættes i **Command**, og JSON-arrayet indsættes i **Args**. Endpoint, brugernavn og adgangskode forbliver tomme. **Add tool** tilføjer tjenesten. Begge vejr-underværktøjer aktiveres, og opsætningen gemmes.

### Testprompts

> Use the Weather tool to report the current weather in Budapest, Hungary.
> Include observation time, temperature, apparent temperature, humidity,
> precipitation, wind speed, and source.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="CairnMark chat-arbejdsområde">

> Use the Weather forecast tool for a five-day forecast for London, United
> Kingdom. Return a Markdown table with date, conditions, minimum and maximum
> temperature, and maximum precipitation probability.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="CairnMark chat-arbejdsområde">

---

### Fejlfinding for vejr

| Problem | Årsag og løsning |
| --- | --- |
| Tvetydigt stednavn | Landet eller regionen tilføjes til prompten. |
| `No location was found` | Open-Meteo geokodning returnerede intet match. |
| Netværksfejl | Typisk et internet-, DNS-, proxy- eller firewallproblem, ikke et MCP-konfigurationsproblem. |
| Fejl i vejrudsigt | `days`-værdien skal være mellem 1 og 7. |

---

## 3. Eksempel på aktieinformation

### Hvad det bruger

`mcp_tools/stock_server.py` er en lokal Python stdio MCP-server, der drives af Alpha Vantage. Den kræver internetadgang og en Alpha Vantage API-nøgle. De returnerede finansielle data er information og ikke investeringsrådgivning.

| Værktøj | Formål |
| --- | --- |
| `search_stock_symbols` | Finder aktie-, ETF- eller mutual-fund-tickersymboler |
| `get_stock_quote` | Henter den nyeste tilgængelige slutkurs |
| `get_daily_stock_prices` | Henter en til 100 nylige daglige OHLCV-rækker |

Det gratis API-niveau kan returnere forsinkede data eller slutkursdata og kan håndhæve anmodningsgrænser. CairnMark rapporterer udbyderfejl og finder ikke på værdier.

### Bekræft filerne

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### Tilføj Custom-tjenesten

| Felt | Værdi |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | Alpha Vantage API-nøglen |

PowerShell genererer værdierne til kommando og argument:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Endpoint og brugernavn forbliver tomme. API-nøglen indsættes kun i **Password**. CairnMark gemmer adgangskodefelter krypteret og leverer værdien til serverprocessen. Nøglen placeres ikke i kommandoen, argumenterne, URL'en eller chat-svaret.

**Add tool** tilføjer tjenesten. Overordnetjenesten og de nødvendige aktie-underværktøjer aktiveres, og opsætningen gemmes.

### Testprompts

> Use the Stock tool to search for the ticker symbol of International Business
> Machines. Return symbol, company name, region, currency, and match score.

> Use the Stock tool to retrieve the latest available IBM quote. Include the
> trading date, open, high, low, price, previous close, change, change percent,
> volume, data freshness, and source.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="CairnMark chat-arbejdsområde">

> Use the Stock tool to retrieve the ten most recent daily prices for MSFT and
> present date, open, high, low, close, and volume in a table.

### Fejlfinding for aktier

| Problem | Årsag og løsning |
| --- | --- |
| `An Alpha Vantage API key is required` | Adgangskodefeltet er tomt eller blev ikke gemt. |
| Udbydersvar af typen `Information` eller `Note` | Typisk en API-grænse. |
| Usikkert ticker | En symbol-søgning før forespørgslen om kursen løser det. |
| API-nøgle i endpoint eller prompt | Nøglen hører kun til i **Password**. |

---

## 4. AntV Chart MCP

### Installation lokalt

En låst pakke-manifest er gemt i `mcp_tools/antv-chart`. Mappen `node_modules` er lokale installationsdata. Node.js 18 eller nyere er påkrævet.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

Den sidste kommando returnerer `True`. Manifestet låser `@antv/mcp-server-chart` til version `0.9.10`.

### Tilføj Custom-tjenesten

| Felt | Værdi |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Absolut sti returneret af `(Get-Command node).Source` |
| Args | Sti til chartserveren efterfulgt af `--transport`, `stdio` |

PowerShell genererer værdier til formularen:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Endpoint, brugernavn og adgangskode forbliver tomme. **Add tool** tilføjer tjenesten. Overordnetjenesten og kun de planlagte chart-generatorer aktiveres.

### Testprompts

> Use AntV Chart to create a line chart of monthly revenue: January 12000,
> February 14500, March 13200, April 17800, May 19300, June 22100. Title it
> “First Half Revenue”, label the Y axis “USD”, and return the generated chart.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="CairnMark chat-arbejdsområde">

> Use AntV Chart to create a dual-axis chart. Months: Jan, Feb, Mar, Apr, May.
> Sales: 120, 150, 135, 180, 210. Profit-margin percentages: 12, 15, 14, 18, 21. 
> Use columns for sales and a line for profit margin.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="CairnMark chat-arbejdsområde">

### Chart-svar og downloads

MCP-processen kører lokalt, og et chartresultat kan være hostet på en ekstern billed-URL. CairnMark kontrollerer MIME-typen for svaret. Når URL'en returnerer et billede, med eller uden filendelse, viser assistent-boblen en billedgennemgang, en handling for omvendt billedsøgning og en download-knap.

Når den eksterne vært senere udløber eller blokerer URL'en, bevarer en gemt chat linket, mens billedet er væk. Vigtige chartbilleder downloades, så længe de er tilgængelige.

### Fejlfinding for AntV

| Problem | Årsag og løsning |
| --- | --- |
| **Add tool** fejler | Den absolute Node-sti og stien til `build/index.js` skal kontrolleres. |
| Manglende `node_modules` | `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` køres igen efter en frisk klon eller en slettet `node_modules`-mappe. |
| Der vises et hyperlink i stedet for et billede | URL'en returnerede ikke en billed-MIME-type, eller den kunne ikke nås. |
| Modellen vælger den forkerte charttype | Kun de chart-underværktøjer, der er nødvendige for prompten, er aktiveret. |

---

## 5. LibreOffice MCP

### Krav og lokale filer

LibreOffice installeres lokalt først. Integrationen bruger LibreOffices medfølgende Python, fordi den fortolker indeholder den nødvendige UNO-bro.

Den lokale integration består af:

- `mcp_tools/libreoffice_server.py`, CairnMark-launcheren
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, MCP-serveren
- `mcp_tools/lo-profile-custom/`, genereret lokal profildata
- `Generated-documents/`, genereret dokumentoutput

Profilen og de genererede dokumenter er lokale data. Den medfølgende LibreOffice MCP-server er licenseret under Apache-2.0. Der kræves ingen Docker-container og ingen separat installation af Python-pakker.

Følgende kommandoer bekræfter installationen og finder LibreOffices medfølgende Python. Stien er en almindelig Windows-placering og ændres, hvis LibreOffice installeres et andet sted:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

Alle tre kontroller returnerer `True`.

### Tilføj Custom-tjenesten

| Felt | Værdi |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Absolut sti til `program/python.exe` i LibreOffice |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

PowerShell genererer argumentværdien:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Endpoint, brugernavn og adgangskode forbliver tomme. **Add tool** tilføjer tjenesten. Dokumentgenerering i Writer kræver mindst disse underværktøjer:

- `lo_new`
- `writer_append`
- `writer_insert_table`, til tabeller
- `writer_list_styles` og `writer_set_paragraph`, til afsnitsstile
- `lo_save`
- `lo_close`

Calc-, Impress-, Draw-, konverterings-, billed- og dokumentlæsnings-værktøjer aktiveres kun, når en prompt har brug for dem.

### Tilstandsfulde dokumentarbejdsgange

`lo_new` eller `lo_open` returnerer en dokument-ID. CairnMark holder Custom stdio MCP-processen i live gennem hele assistentens værktøjsløkke, så det samme ID forbliver gyldigt til append-, tabel-, gemme- og lukkekald. Sessionen lukkes efter assistentens svar. En prompt opretter derfor, redigerer, gemmer og lukker dokumentet inden for ét svar.

De anbefalede 15 runder og 30 kald i alt giver plads til en længere Writer-arbejdsgang. Når eksekveringen standser før `lo_save`, viser de globale grænser, indstillingen for fejlagtige kald i træk og værktøjskaldsoversigten for assistenten årsagen.

### Output, navne uden kollisionsrisici og downloads

Relative gemmenavne skrives indeni `Generated-documents`. Launcheren begrænser LibreOffices filadgang til den outputmappe.

LibreOffices "Gem som" overskriver aldrig et eksisterende mål. Den første gemning beholder det ønskede navn. Når navnet allerede findes, tilføjer serveren lokal dato og tid ned til sekunder:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

En anden kollisionswithin samme sekund får et yderligere numerisk suffiks. Værktøjsresultatet returnerer den faktiske sti. CairnMark viser det filnavn i assistent-boblen som et dokumentkort med en download-pil.

Dokumentkort genoprettes, når en aktiv chat genindlæses, en gemt chat-genoptages, eller en CairnMark chat-eksport importeres, så længe den refererede fil findes i `Generated-documents`. Chat-JSON indlejrer ikke dokumentets bytes. Flytning af en chat til en anden installation kræver, at `Generated-documents` kopieres separat.

### Writer-testprompt

> Use LibreOffice tools to create a professionally formatted Writer document
> about renewable energy. Add the title “Renewable Energy Outlook 2035” using a
> title or heading style. Write substantial sections about solar power, wind
> energy, and energy storage. Insert a table with columns Technology, Typical
> Efficiency, Main Advantage, Main Challenge, and Outlook. Add a conclusion.
> Save the document as `renewable-energy-outlook-2035.docx`, then close it.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="CairnMark chat-arbejdsområde">

Serveren understøtter afsnitsstile og strukturerede tabeller. Dets `writer_insert_table`-værktøj tilbyder ingen detaljerede celbaggrundsfarver og ingen fed formatting af enkelte celler. Modellen rapporterer ikke-understøttet formatering og påstår ikke, at den er anvendt.

### Fejlfinding for LibreOffice

| Problem | Årsag og løsning |
| --- | --- |
| `unknown doc_id` | En ældre CairnMark-process opretholdt ikke Custom MCP-sessionen. CairnMark genstartes efter opdateringen, og den komplette prompt gentages. |
| Intet dokumentkort | `lo_save` blev ikke fuldført, den returnerede sti ligger uden for `Generated-documents`, eller filen blev flyttet eller slettet. |
| Filnavn med tidsstempel | Forventet, når det ønskede mål allerede findes. |
| Port- eller profilkonflikt | En anden integration bruger den samme LibreOffice-profil. CairnMark-launcheren bruger sit eget navngivne pipe og mappen `lo-profile-custom`. |
| LibreOffice installeret uden for `C:\Program Files\LibreOffice` | Den faktiske `program/python.exe` er kommandoen for Custom-tjenesten, og `LO_MCP_SOFFICE`-standardværdien i `mcp_tools/libreoffice_server.py` opdateres om nødvendigt. |

---

## 6. Generel fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| Tjenesten afvises af **Add tool** | Kommandostien skal være absolut. **Args** skal være en gyldig JSON-array af strenge, ikke en PowerShell-array eller en almindelig kommandolinje. JSON-stier bruger skråstreg eller et flugttegn for backslash. `Test-Path`-kommandoerne kontrollerer den eksekverbare fil og serverens indgangspunkt. En langsom LibreOffice-opstart kræver en længere timeout. |
| Tjenesten er online, men modellen bruger den ikke | Globalt værktøjsbrug, kontakten for Custom-overordnetjenesten og kontakten for det enkelte underværktøj skal alle være aktiveret. **Refresh** anvendes efter installation af en anden pakkeversion eller ændring af eksponerede værktøjer. Testprompten nævner værktøjet eksplicit. |
| Rå værktøjskaldstekst vises i assistentens svar | Modellen har brug for pålidelig støtte til værktøjskald. CairnMark gendanner understøttede llama.cpp skabeloner for rå kald, inklusive flertekst til Writer. Eksekveringen standser stadig ved den konfigurerede grænse for runder, kald i alt eller fejlkald. |
| En gemt eller importeret chat har ingen download | Dokumentkort genopbygges fra verificerede LibreOffice-gemningsresultater. Den refererede fil skal findes i `Generated-documents`. Samtaleposten er ikke en sikkerhedskopi af dokumentet. |

Med hensyn til den globale kontakt, eksekveringspolitik, tjenestetilstande og refresh-adfærd henvises der til **[MCP tool handling](./mcp-tools.md)**. SearXNG har sin egen **[local SearXNG setup guide](./tool-setup.md)**.