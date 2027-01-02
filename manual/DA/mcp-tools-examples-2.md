# Eksempler på brugerdefinerede MCP-værktøjer: Wikipedia og Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-2.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-2.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-2.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="mcp-tools-examples-2.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-2.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Denne vejledning viser, hvordan der installeres og konfigureres tre MCP-tjenester uden API-nøgler direkte i CairnMark:

- Wikipedia MCP: artikel-søgning, resuméer, sektioner, links, nøgleoplysninger og relaterede emner
- `yfmcp`: den funktionsrige Yahoo Finance-server
- `yahoo-finance-mcp-server`: en mindre alternativ Yahoo Finance-server

Alle tre er **Custom**-tjenester i CairnMark og bliver ikke tilføjet til OpenCode eller llama.cpp. De installerede pakker, uv-caches og den private `services/mcp.json` er lokale data. En frisk kloning af repositoryet kræver, at de oprettes på ny.

Wikipedia kræver ingen API-nøgle. Begge finance-servere bruger ikke-officielle Yahoo Finance-endepunkter via `yfinance`. Yahoos vilkår, tilgængelighed, dataforsinkelse og anmodningsgrænser gælder. Resultatet er informativt og er ikke investeringsrådgivning.

---

<a id="1-prepare-cairnmark"></a>
## 1. Forbered CairnMark

Først udføres den almindelige CairnMark-installation. PowerShell åbnes i repository-roden, og den absolute projektsti gemmes til de følgende kommandoer:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Hver server tilføjes via **Add new custom MCP service** under værktøjsikonet under chat-inputfeltet på **Home**. Når en tjeneste er tilføjet:

1. Dens tilknyttede kontakt til forældreelementet Custom aktiveres.
2. Tjenesten udvides, og de påkrævede underværktøjer aktiveres.
3. **Save** i MCP-indstillinger gemmer opsætningen.
4. Et højreklik på værktøjsikonet aktiverer global værktøjsbrug efterfulgt af en lagring.
5. **Refresh** anvendes først efter installation af en version, der ændrer værktøjslisten.

Den første opdagelse kan tage længere tid, fordi pipx eller uv opretter et isoleret Python-miljø. **Command** modtager en absolut eksekverbar sti, og **Args** modtager en gyldig JSON-array.

---

<a id="2-wikipedia-mcp"></a>
## 2. Wikipedia MCP

<a id="features-and-source"></a>
### Funktioner og kilde

[Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) stiller Wikipedia-søgning, fuldtekstartikler, resuméer, sektioner, links, koordinater, nøgleoplysninger og relaterede emner til rådighed. Det understøtter flere Wikipedia-sprog og valgfri caching af svar.

<a id="install-python-and-pipx"></a>
### Installér Python og pipx

Wikipedia MCP installeres i `mcp_tools/wikipedia-mcp`, adskilt fra CairnMarks virtuelle hovedmiljø. Det kræver Python 3.11 eller nyere og pipx. Installation af en manglende `pipx`:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

`ensurepath` kan kræve en genstart af PowerShell. Kommandoerne nedenfor bruger `py -m pipx` og virker, før den genstartede shell finder `pipx.exe`.

Der oprettes en applikationslokal pipx-mappe, og serveren installeres:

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

Den sidste kontrol returnerer `True`. De fire `PIPX_*`-variabler forbliver sat til `py -m pipx upgrade wikipedia-mcp` og til afinstallation af den lokale kopi.

<a id="add-the-custom-service"></a>
### Tilføj Custom-tjenesten

| Felt | Værdi |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Værdien, der skrives ud som `$WikipediaCommand` |
| Args | `[]` |

Endpoint, brugernavn og adgangskode forbliver tomme. `--language` og `--enable-cache` er ikke hardcodet i **Args**. Opsætningsformularen giver mulighed for:

- en sprogvælger med engelsk som standard
- en kontakt **Enable response cache**, som er slået til som standard

CairnMark omdanner disse to gemte felter til argumenterne `--language` og `--enable-cache` for serveren. En sprogændring kræver kun **Set up**, sprogvalget og **Save**.

Den oprindelige server offentliggør hver funktion under et kort navn og et sekundært alias med præfikset `wikipedia_`. Begge er ligestillede offentlige MCP-værktøjer. Kun ét sæt er aktiveret. De kortere navne er lettere for en model at vælge, så de præfiksede aliaser forbliver deaktiverede.

<a id="wikipedia-test-prompts"></a>
### Wikipedia-testprompts

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="CairnMark chat workspace">

Med opsætningens sprog ændret til ungarsk og gemt:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="CairnMark chat workspace">

<a id="wikipedia-troubleshooting"></a>
### Fejlfinding af Wikipedia

| Problem | Årsag og løsning |
| --- | --- |
| `spawn ... ENOENT` eller en offline tjeneste | **Command** er ikke den absolutte sti til `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`. |
| Tom eller ugyldig **Args** | Værdien rettes til JSON-arrayen `[]`. |
| Svar fra den forkerte Wikipedia-udgave | **Set up** genåbnes, sproget bekræftes, og tjenesteindstillingerne gemmes. |
| Tvetydig artikeltitle | Der udføres først en søgning. En præcis returneret titel videresendes derefter til resumé- eller artikelværktøjerne. |
| Duplikerede værktøjer | Kun ét af hvert kort/præfikset alias-par forbliver aktiveret. |

---

<a id="3-install-uv-for-the-yahoo-finance-servers"></a>
## 3. Installér uv til Yahoo Finance-serverne

Begge Yahoo Finance-servere bruger `uvx`. Kontrol af den eksisterende installation:

```powershell
uv --version
uvx --version
```

En manglende kommando installeres med Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell lukkes og genåbnes efter installationen, repository-roden åbnes igen, og `$ProjectRoot` oprettes på ny. Den absolute kommandosti:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

De følgende afsnit placerer hver pakkecache i sit eget undermappe i `mcp_tools`.

---

<a id="4-yfmcp"></a>
## 4. yfmcp

<a id="features-and-local-installation"></a>
### Funktioner og lokal installation

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) stiller ticker-søgning, selskabsoplysninger, prishistorik, nyheder, regnskaber, fondedata, ejere, optioner, analytikerdata, sektoredere og screenere til rådighed.

Den lokale cache oprettes, og den aktuelle version downloades på forhånd:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

Den sidste kommando starter stdio-MCP-serveren og venter på en klient. `Ctrl+C` stopper den, når downloadet er færdigt, og serveren er startet. Den cachede installation bevares.

JSON-argumentarrayen til CairnMark:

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
### Tilføj Custom-tjenesten

| Felt | Værdi |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Værdien, der skrives ud som `$Uvx` |
| Args | JSON, der skrives ud fra `$YfmcpArgs` |

Endpoint, brugernavn og adgangskode forbliver tomme. Argumentet `--offline` får normale opstarter til at bruge den lokale cache og springer PyPI-tjekket over.

Opsætningsformularen giver standardværdier for:

- historikperiode og prisinterval
- inklusion af data før og efter handel
- årlige, kvartalsvise eller rullende 12-måneders regnskabstal
- calls, puts eller begge optionstyper
- type af quote/nyhedssøgning
- antal topresultater for en sektor
- screener-region

Dette er standardværdier til kald af værktøjer og ikke uvx-opstartsargumenter. En gemt værdi sendes kun til værktøjer, hvis MCP-inputschema understøtter det pågældende felt. Et argument, som modellen vælger for den aktuelle forespørgsel, har prioritet.

<a id="yfmcp-test-prompts"></a>
### yfmcp-testprompts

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

<a id="yfmcp-troubleshooting"></a>
### Fejlfinding af yfmcp

| Problem | Årsag og løsning |
| --- | --- |
| **Add tool** giver timeout ved første opstart | Forhåndsdownloadet skal være fuldført. Timeout forbliver på `120000`. |
| Offline-uv-fejl | Cachen er ufuldstændig. `--offline` fjernes midlertidigt, serveren startes én gang uden fejl, og argumentet genindsættes. |
| Intradagshistorik fejler | Intradagsintervaller kræver korte, kompatible perioder. Et minutinterval kan ikke hente mange måneders historik. |
| Uventet regional notering | Ticker-søgning kan returnere forskellige regionale noteringer. Børsen eller landet angives, når selskabet har flere symboler. |
| Modellen har svært ved at vælge et værktøj | Kun de værktøjer, der er nødvendige for workflowet, er aktiveret. |

---

<a id="5-yahoo-finance-mcp-server"></a>
## 5. yahoo-finance-mcp-server

<a id="features-and-local-installation-2"></a>
### Funktioner og lokal installation

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) er et mindre alternativ. Det stiller aktieoplysninger, historiske priser, nyheder, selskabshandlinger, regnskaber, ejere, optionernes løbetider og kæder samt analytikeres anbefalinger til rådighed.

Dens separate cache oprettes og varmes op:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

`Ctrl+C` stopper serveren, efter den har meldt, at den er startet. Argumenterne dannes:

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
### Tilføj Custom-tjenesten

| Felt | Værdi |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Værdien, der skrives ud som `$Uvx` |
| Args | JSON, der skrives ud fra `$YahooServerArgs` |

Endpoint, brugernavn og adgangskode forbliver tomme. Opsætningsformularen giver standardværdier for:

- historikperiode og interval
- årlige eller kvartalsvise indtægtsoptørelser, balancer og pengestrømsopgørelser
- type af ejeroplysninger
- call- eller put-optioner
- anbefalinger eller opgraderinger/nedgraderinger
- anbefalingshistorik i måneder

Ligesom med `yfmcp` tilføjes en standardværdi kun, når det kaldte værktøj understøtter feltet, og modellen ikke har angivet en værdi.

<a id="alternative-server-test-prompts"></a>
### Testprompts til alternativ server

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

<a id="alternative-server-troubleshooting"></a>
### Fejlfinding af alternativ server

| Problem | Årsag og løsning |
| --- | --- |
| Opsætningsstandardværdier anvendes ikke | Det nøjagtige tjenestenavn indlæser den tilsvarende opsætningsformular. |
| Forespørgsel om optionskæde fejler | De gyldige udløbsdatoer hentes først. |
| Manglende regnskaber, ejere, anbefalinger eller optioner | Disse er ikke tilgængelige for alle tickere. |
| Intradagshistorik er ufuldstændig | Yahoos intradagshistorik er begrænset og kan være forsinket eller underkastet en hastighedsbegrænsning. |

---

<a id="6-compare-the-two-yahoo-finance-servers"></a>
## 6. Sammenlign de to Yahoo Finance-servere

Begge servere bruger `yfinance`, så tjenesterne overlapper. Deres MCP-grænseflader er forskellige. `yfmcp` er bredere og omfatter ticker-søgning, fonde, screenere og mere detaljerede analytikerfunktioner. `yahoo-finance-mcp-server` er mindre og lettere for en model at navigere i.

Almindelig chat bruger én finance-tjeneste, hvilket reducerer tvetydigheden mellem værktøjer. Begge forbliver aktiverede ved sammenligning af skemaer, ved kontrol af, om den ene server clearer en ticker bedre, eller ved demonstration af ligestillede kilder.

Sammenligningsprompt:

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="CairnMark chat workspace">

De to svar kan afvige, fordi serverne kan bruge forskellige `yfinance`-felter, formateringer, dependency-versioner eller forespørgselstidspunkter. Overensstemmelse mellem de to wrappers er ikke en uafhængig bekræftelse, fordi begge bruger Yahoo Finance.

---

<a id="7-updating-the-local-installations"></a>
## 7. Opdatering af de lokale installationer

Wikipedia opgraderes med de applikationslokale pipx-variabler, der blev brugt under installationen:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

En af de to uv-caches opdateres ved at køre dens online oppvarmningskommando med `--refresh` på ny, efterfulgt af `Ctrl+C` efter opstart:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Efter en opgradering genindlæser **Refresh** i MCP-indstillingerne værktøjslisten. Nytilføjede eller omdøbte værktøjer gennemgås, inden de aktiveres. Opsætningsformularen kan kræve en opdatering, når en oprindelig server ændrer de accepterede argumentværdier.

For globale kontakter, eksekveringsgrænser, tjenestestatus, refresh-adfærd og generel fejlfinding henvises der til **[MCP tool handling](./mcp-tools.md)**. Den første gruppe af lokale eksempler findes i **[Custom MCP tool examples](./mcp-tools-examples.md)**.