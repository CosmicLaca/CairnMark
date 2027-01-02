<a id="custom-mcp-tool-examples-wikipedia-and-yahoo-finance"></a>
# Voorbeelden van aangepaste MCP-tools: Wikipedia en Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-2.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-2.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./mcp-tools-examples-2.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-2.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-2.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

In deze gids worden drie MCP-services zonder sleutel direct in CairnMark geïnstalleerd en geconfigureerd:

- Wikipedia MCP: zoeken naar artikelen, samenvattingen, secties, links, belangrijke feiten en gerelateerde onderwerpen
- `yfmcp`: de Yahoo Finance-server met veel functies
- `yahoo-finance-mcp-server`: een kleinere alternatieve Yahoo Finance-server

Alle drie zijn **Custom**-services van CairnMark en worden niet toegevoegd aan OpenCode of llama.cpp. De geïnstalleerde pakketten, uv-caches en het private bestand `services/mcp.json` zijn lokale gegevens. Na een nieuwe clone van de repository moeten deze opnieuw worden aangemaakt.

Voor Wikipedia is geen API-sleutel nodig. Beide finance-servers gebruiken onofficiële Yahoo Finance-endpoints via `yfinance`. De voorwaarden, beschikbaarheid, gegevensvertraging en requestlimieten van Yahoo zijn van toepassing. De output is informatief en geen financieel advies.

---

<a id="1-prepare-cairnmark"></a>
## 1. CairnMark voorbereiden

Eerst wordt de normale installatie van CairnMark uitgevoerd. PowerShell wordt geopend in de root van de repository, en het absolute projectpad wordt bewaard voor de volgende commando's:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Elke server wordt toegevoegd via **Add new custom MCP service**, onder het pictogram voor tools onder het chatinvoerveld op **Home**. Nadat een service is geaccepteerd:

1. wordt de ouder-schakelaar van het Custom-type ingeschakeld;
2. wordt de service uitgeklapt en worden de vereiste subtools ingeschakeld;
3. bewaart **Save** in de MCP-instellingen de configuratie;
4. maakt een rechtermuisklik op het pictogram voor tools globaal toolgebruik mogelijk, waarna wordt opgeslagen;
5. is **Refresh** alleen van toepassing na het installeren van een versie die de toollijst wijzigt.

De eerste detectie kan langer duren, omdat pipx of uv een geïsoleerde Python-omgeving aanmaakt. **Command** vereist een absoluut pad naar een uitvoerbaar bestand en **Args** een geldige JSON-array.

---

<a id="2-wikipedia-mcp"></a>
## 2. Wikipedia MCP

<a id="features-and-source"></a>
### Functies en bron

[Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) biedt Wikipedia-zoeken, volledige artikelen, samenvattingen, secties, links, coördinaten, belangrijke feiten en gerelateerde onderwerpen. Het ondersteunt meerdere Wikipedia-talen en optioneel caching van antwoorden.

<a id="install-python-and-pipx"></a>
### Python en pipx installeren

Wikipedia MCP wordt geïnstalleerd in `mcp_tools/wikipedia-mcp`, los van de hoofdvirtuele omgeving van CairnMark. Hiervoor is Python 3.11 of nieuwer en pipx vereist. Installatie van een ontbrekende `pipx`:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

`ensurepath` kan om een herstart van PowerShell vragen. De onderstaande commando's gebruiken `py -m pipx` en werken voordat de herstarte shell `pipx.exe` vindt.

Er wordt een pipx-home op applicatieniveau aangemaakt en de server wordt geïnstalleerd:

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

De laatste controle geeft `True` terug. De vier `PIPX_*`-variabelen blijven staan voor `py -m pipx upgrade wikipedia-mcp` en voor het verwijderen van de lokale kopie.

<a id="add-the-custom-service"></a>
### De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Waarde die als `$WikipediaCommand` is afgedrukt |
| Args | `[]` |

Endpoint, gebruikersnaam en wachtwoord blijven leeg. `--language` en `--enable-cache` zijn niet hardgecodeerd in **Args**. Het configuratieformulier biedt:

- een taalkiezer met English als standaardwaarde
- een schakelaar **Enable response cache**, standaard ingeschakeld

CairnMark zet deze twee opgeslagen velden om in de argumenten `--language` en `--enable-cache` van de server. Een taalwijziging vereist alleen **Set up**, de taalselectie en **Save**.

De upstream-server publiceert elke bewerking onder een korte naam en een tweede alias met het voorvoegsel `wikipedia_`. Beide zijn equivalente openbare MCP-tools. Er wordt slechts één set ingeschakeld. De kortere namen zijn eenvoudiger voor een model om te selecteren, dus de aliassen met voorvoegsel blijven uitgeschakeld.

<a id="wikipedia-test-prompts"></a>
### Testprompts voor Wikipedia

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="CairnMark chatwerkruimte">

Met de configuratietaal gewijzigd in Hongaars en opgeslagen:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="CairnMark chatwerkruimte">

<a id="wikipedia-troubleshooting"></a>
### Probleemoplossing voor Wikipedia

| Probleem | Oorzaak en oplossing |
| --- | --- |
| `spawn ... ENOENT` of een offline service | **Command** is niet het absolute pad naar `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`. |
| Lege of ongeldige **Args** | De waarde wordt gecorrigeerd in de JSON-array `[]`. |
| Antwoord uit de verkeerde Wikipedia-editie | **Set up** wordt opnieuw geopend, de taal wordt bevestigd en de service-instellingen worden opgeslagen. |
| Dubzinnige artikeltitel | Eerst wordt gezocht. Een exacte geretourneerde titel gaat daarna naar de samenvattings- of artikeltools. |
| Dubbele tools | Er blijft slechts één van elk korting/aliasmet-voorvoegsel paar ingeschakeld. |

---

<a id="3-install-uv-for-the-yahoo-finance-servers"></a>
## 3. uv installeren voor de Yahoo Finance-servers

Beide Yahoo Finance-servers gebruiken `uvx`. Controle van de bestaande installatie:

```powershell
uv --version
uvx --version
```

Een ontbrekend commando wordt geïnstalleerd met Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell wordt na de installatie gesloten en opnieuw geopend, de root van de repository wordt weer geopend en `$ProjectRoot` wordt opnieuw aangemaakt. Het absolute pad naar de runner:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

In de volgende secties wordt elke pakketcache in een eigen submap van `mcp_tools` geplaatst.

---

<a id="4-yfmcp"></a>
## 4. yfmcp

<a id="features-and-local-installation"></a>
### Functies en lokale installatie

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) biedt tickerzoeken, bedrijfsinformatie, prijsgeschiedenis, nieuws, financiële overzichten, fondsgegevens, aandeelhouders, opties, analistengegevens, sectorleiders en screeners.

De lokale cache wordt aangemaakt en de huidige release vooraf gedownload:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

Het laatste commando start de stdio-MCP-server en wacht op een client. `Ctrl+C` stopt de server nadat het downloaden is voltooid en de server is gestart. De cached installatie blijft bestaan.

De JSON-argumentenarray voor CairnMark:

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

<a id="add-the-custom-service-2"></a>
### De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Waarde die als `$Uvx` is afgedrukt |
| Args | JSON die uit `$YfmcpArgs` is afgedrukt |

Endpoint, gebruikersnaam en wachtwoord blijven leeg. Het argument `--offline` zorgt ervoor dat normale starts de lokale cache gebruiken en de PyPI-controle overslaan.

Het configuratieformulier biedt standaardwaarden voor:

- geschiedenisperiode en prijsinterval
- opname van pre-market- en post-market-gegevens
- jaar- en kwartaalcijfers of cijfers over de laatste 12 maanden
- calls, puts of beide optietypen
- type zoekopdracht voor koersen/nieuws
- aantal topresultaten per sector
- screenerregio

Dit zijn standaardwaarden voor toolaanroepen en geen opstartargumenten voor uvx. Een opgeslagen waarde gaat alleen naar tools waarvan het MCP-inputschema dat veld ondersteunt. Een argument dat door het model voor het huidige verzoek wordt gekozen, heeft voorrang.

<a id="yfmcp-test-prompts"></a>
### Testprompts voor yfmcp

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="CairnMark chatwerkruimte">

> Retrieve AAPL option expiration dates, select the nearest
> available date, and summarize both calls and puts for that date. Clearly show
> the expiration date and identify the tools used.
> 
> <img src="../tools/tool-yfmcp-02.jpg" width="90%" alt="CairnMark chatwerkruimte">

> Show the ten largest Technology-sector companies and then
> retrieve detailed ticker information for the first company. State that the
> Yahoo Finance source is unofficial.
> 
> <img src="../tools/tool-yfmcp-03.jpg" width="90%" alt="CairnMark chatwerkruimte">

<a id="yfmcp-troubleshooting"></a>
### Probleemoplossing voor yfmcp

| Probleem | Oorzaak en oplossing |
| --- | --- |
| **Add tool** loopt vast bij de eerste start | De voorafgaande download moet zijn voltooid. De timeout blijft op `120000` staan. |
| Offline uv-fout | De cache is onvolledig. `--offline` wordt tijdelijk verwijderd, de server één keer succesvol gestart en het argument weer hersteld. |
| Intraday-geschiedenis mislukt | Intraday-intervallen vereisen korte, compatibele periodes. Met een interval van één minuut kan geen historie van vele maanden worden opgehaald. |
| Onverwachte regionale vermelding | Tickerzoeken kan verschillende regionale vermeldingen teruggeven. De beurs of het land wordt opgenomen wanneer het bedrijf meerdere symbolen heeft. |
| Het model heeft moeite met het kiezen van een tool | Er worden alleen de tools ingeschakeld die voor de workflow nodig zijn. |

---

<a id="5-yahoo-finance-mcp-server"></a>
## 5. yahoo-finance-mcp-server

<a id="features-and-local-installation-2"></a>
### Functies en lokale installatie

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) is een kleiner alternatief. Het biedt aandartinformatie, historische prijzen, nieuws, corporate actions, overzichten, aandeelhouders, optiedata en -ketens, en analistenadviezen.

De aparte cache wordt aangemaakt en voorverwarmd:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

`Ctrl+C` stopt de server nadat deze meldt dat hij is gestart. De formulierargumenten:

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

<a id="add-the-custom-service-3"></a>
### De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Waarde die als `$Uvx` is afgedrukt |
| Args | JSON die uit `$YahooServerArgs` is afgedrukt |

Endpoint, gebruikersnaam en wachtwoord blijven leeg. Het configuratieformulier biedt standaardwaarden voor:

- geschiedenisperiode en interval
- jaar- of kwartaalcijfers voor winst-en-verliesrekening, balans en kasstroomoverzicht
- type informatie over aandeelhouders
- call- of put-opties
- adviezen of upgrades/downgrades
- adviesgeschiedenis in maanden

Net als bij `yfmcp` wordt een standaardwaarde alleen toegevoegd wanneer de aangeroepen tool het veld ondersteunt en het model geen waarde heeft opgegeven.

<a id="alternative-server-test-prompts"></a>
### Testprompts voor de alternatieve server

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="CairnMark chatwerkruimte">

> Retrieve NVIDIA's quarterly income
> statement and institutional holders. Summarize the important values without
> presenting them as investment advice.
> 
> <img src="../tools/tool-jfmcp-02.jpg" width="90%" alt="CairnMark chatwerkruimte">

> Find the available SPY option expiration
> dates, select the nearest date, and retrieve its call option chain. State the
> selected expiration date and the exact tools used.
> 
> <img src="../tools/tool-jfmcp-03.jpg" width="90%" alt="CairnMark chatwerkruimte">

<a id="alternative-server-troubleshooting"></a>
### Probleemoplossing voor de alternatieve server

| Probleem | Oorzaak en oplossing |
| --- | --- |
| Standaardwaarden in de configuratie worden niet toegepast | De exacte servicenaam laadt het bijbehorende configuratieformulier. |
| Verzoek om optieketen mislukt | Eerst worden de geldige vervaldatums opgehaald. |
| Ontbrekende overzichten, aandeelhouders, adviezen of opties | Deze zijn niet voor elke ticker beschikbaar. |
| Intraday-geschiedenis is onvolledig | De intraday-geschiedenis van Yahoo is beperkt en kan vertraagd zijn of aan een rate limit onderhevig zijn. |

---

<a id="6-compare-the-two-yahoo-finance-servers"></a>
## 6. De twee Yahoo Finance-servers vergelijken

Beide servers gebruiken `yfinance`, dus de services overlappen elkaar. Hun MCP-interface's verschillen. `yfmcp` is breder en bevat tickerzoeken, fondsen, screeners en meer gedetailleerde analistbewerkingen. `yahoo-finance-mcp-server` is kleiner en eenvoudiger voor een model om te navigeren.

Bij normale chat wordt één finance-service gebruikt, wat de toolambiguïteit vermindert. Beide blijven ingeschakeld bij het vergelijken van schema's, het controleren of één server een ticker beter verwerkt, of het demonstreren van equivalente bronnen.

Vergelijkingsprompt:

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="CairnMark chatwerkruimte">

De twee antwoorden kunnen verschillen, omdat de servers verschillende `yfinance`-velden, opmaak, versies van afhankelijkheden of verzoekstijden kunnen selecteren. Overeenstemming tussen de twee wrappers is geen onafhankelijke bevestiging, omdat beide Yahoo Finance gebruiken.

---

<a id="7-updating-the-local-installations"></a>
## 7. De lokale installaties bijwerken

Wikipedia wordt bijgewerkt met de pipx-variabelen op applicatieniveau die tijdens de installatie zijn gebruikt:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Elke uv-cache wordt ververst door het online voorwarmcommando opnieuw uit te voeren met `--refresh`, gevolgd door `Ctrl+C` na het opstarten:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Na elke upgrade laadt **Refresh** in de MCP-instellingen de toollijst opnieuw. Nieuw toegevoegde of hernoemde tools worden beoordeeld voordat ze worden ingeschakeld. Het configuratieformulier kan een update nodig hebben wanneer een upstream-server geaccepteerde argumentwaarden wijzigt.

Zie **[MCP tool handling](./mcp-tools.md)** voor globale schakelaars, executielimieten, servicestatus, refreshgedrag en algemene probleemoplossing. De eerste groep lokale voorbeelden staat in **[Custom MCP tool examples](./mcp-tools-examples.md)**.