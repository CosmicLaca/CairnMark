<a id="mcp-tool-handling"></a>
# MCP-hulpmiddelen verwerken

---

| <a href="mcp-tools.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/mcp-tools.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/bel.svg" alt="België" title="België" height="30"> | <img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Ingeschakelde MCP-hulpmiddelen kunnen worden blootgesteld aan compatibele chatmodellen. Hulpmiddeltoegang is bij de eerste start uitgeschakeld. Drie schakelniveaus regelen dit: de globale schakelaar, de hoofdservice-schakelaar en de afzonderlijke subhulpmiddel-schakelaars.

---

| Instelling van het hoofd hulpmiddel                                           | Instelling van het hulpmiddel                                           | Endpoint-instelling                                           |
|-------------------------------------------------------------------------------|-------------------------------------------------------------------------|-----------------------------------------------------------------|
| <img src="./tools/tool-setting-01.jpg" height="300px" alt="MCP-hulpmiddelinstelling"> | <img src="./tools/tool-setting-02.jpg" height="300px" alt="MCP-hulpmiddelinstelling"> | <img src="./tools/tool-setting-03.jpg" height="300px" alt="MCP-hulpmiddelinstelling"> |

---

<a id="connection-sources"></a>
## Verbindingsbronnen

| Bron | Eigendom | Vindplaats |
| --- | --- | --- |
| llama.cpp | De actieve llama.cpp-server | De server start met de eigen MCP-configuratie |
| Aangepast | CairnMark | Declaraties worden opgeslagen in `services/mcp.json` (stdio of streamable HTTP) |

Eén service kan via beide bronnen bestaan. gekwalificeerde namen zoals `llama::searxng` en `custom::searxng` houden hun opgeslagen instellingen gescheiden.

---

<a id="first-setup"></a>
## Eerste instelling

De hulpmiddelknop op Home opent **MCP-instellingen**. De eerste instelling verloopt als volgt:

1. Zonder een aangepaste configuratie wordt er een nieuwe aangemaakt, of worden bruikbare MCP-declaraties uit OpenCode geïmporteerd.
2. Een bereikbare service wordt uitgeklapt.
3. De hoofdschakelaar en alleen de vereiste subhulpmiddelen worden ingeschakeld.
4. Service-specifieke instelvelden worden ingevuld.
5. **Opslaan** bewaart de instelling.
6. Een rechtermuisklik op de hulpmiddelknop schakelt globaal hulpmiddelgebruik in, gevolgd door nogmaals opslaan.

<img src="./tools/first-mcp.jpg" height="400px" alt="MCP-hulpmiddelinstelling">

De OpenCode-import wordt alleen bij de eerste instelling aangeboden en wordt nooit automatisch uitgevoerd. Privé-verbindingsdeclaraties blijven in `services/mcp.json`.

---

<a id="service-specific-setup-forms"></a>
## Service-specifieke instelformulieren

Sommige services bieden een instelformulier. Ondersteunde veldtypen: tekst, wachtwoord, geheel getal, lijst, booleaanse schakelaar en endpoint. Er zijn formulieren voor SearXNG, PostgreSQL, ComfyUI, Wikipedia, `yfmcp` en `yahoo-finance-mcp-server`.

Wachtwoordvelden worden versleuteld opgeslagen. De waarden worden alleen gebruikt voor serviceaanroepen en worden niet teruggegeven aan de browser.

---

<a id="save-status-check-and-refresh"></a>
## Opslaan, statuscontrole en vernieuwen

- **Opslaan** bewaart instellingen en schakelaarstatussen voor services die tijdens de huidige modalsessie bereikbaar waren.
- **Statuscontrole** herhaalt de bereikbaarheidscontroles. Gecachte hulpmiddeldefinities en opgeslagen schakelaars blijven ongewijzigd.
- **Vernieuwen** vindt de aangepaste subhulpmiddelen opnieuw en vervangt de gecachte definities van die service.
- **Annuleren** sluit het modaal zonder bewerkte velden op te slaan.

<img src="./tools/tool-setup.jpg" height="400px" alt="Globale MCP-hulpmiddelinstelling">

**Statuscontrole** is bedoeld voor beschikbaarheidsproblemen. **Vernieuwen** wordt toegepast nadat een service hulpmiddelen toevoegt, verwijdert of hernoemt.

---

<a id="global-tool-status-and-execution-policy"></a>
## Globale hulpmiddelstatus en uitvoeringsbeleid

Een rechtermuisklik op het hulpmiddelpictogram onder het chatinvoerveld opent **Hulpmiddelstatus**. De instellingen gelden voor elke MCP-bron en worden bewaard met **Opslaan**:

| Instelling | Standaard | Doel |
| --- | ---: | --- |
| Hulpmiddelen in-/uitschakelen | Uit | Pauzeert of staat alle opgeslagen hulpmiddelservices toe zonder hun afzonderlijke schakelaars te wijzigen |
| Automatisch hulpmiddelbereik | Uit | Schakelt de snelkeuze op de Home-pagina in voor het kiezen van de exacte hulpmiddelen die aan het model worden blootgesteld |
| Maximum aantal hulpmiddelanroeperonden | 15 | Beperkt het aantal vervolgronden tussen model en hulpmiddel per antwoord; bereik 1–20 |
| Maximum totaal aantal hulpmiddelanroepen | 30 | Beperkt alle aanroepen in één antwoord, inclusief parallelle aanroepen; bereik 1–100 |
| Stop na opeenvolgende mislukkingen | 2 | Beëindigt de hulpmiddeluitvoering na herhaalde mislukkingen; bereik 1–10 |
| Maximum aantal resultaattekens | 20.000 | Knipt elk hulpmiddelresultaat af voordat het aan het model wordt teruggegeven; bereik 1.000–500.000 |
| Beleid voor hulpmiddelgebruik | Automatisch | Bepaalt wanneer ingeschakelde definities aan het model worden verzonden |
| Hulpmiddelrichtlijnen toevoegen aan system prompt | Aan | Voegt alleen tijdens runtime geldende instructies en de namen van ingeschakelde hulpmiddelen toe |
| Sjabloon voor hulpmiddelrichtlijnen | Ingebouwd | Past de runtime-richtlijnen aan; `{tools}` ontvangt de lijst uit het snelbereik of de volledige gekwalificeerde hulpmiddelenlijst |
| Webpaginavoorbeeld vastleggen | Aan | Maakt hover-screenshots voor gewone openbare paginalinks in assistentantwoorden |
| Time-out voor webpaginavoorbeeld | 2 seconden | Beperkt elke pagina-opname; bereik 1–30 seconden |

<img src="./tools/tool-global.jpg" height="550px" alt="Globale MCP-hulpmiddelinstelling">

De globale schakelaar laat de keuzes voor services en subhulpmiddelen ongewijzigd. Uit pauzeert ze. Aan stelt het eerder geselecteerde setje weer in.

### Automatisch hulpmiddelbereik

Hulpmiddeldefinities verbruiken invoercontext en worden in elke vervolgrond van het model opnieuw verzonden. Bij veel ingeschakelde services kunnen de schema's aanzienlijk meer invoertokens gebruiken dan de gebruikersprompt.

**Automatisch hulpmiddelbereik** voegt een pijl voor snel instellen toe naast het hulpmiddelpictogram op Home. De horizontale accordion somt elke ingeschakelde hoofdservice op. Een rode LED markeert een service met minstens één geselecteerd subhulpmiddel, een grijze LED een service zonder zulks. Een klik op een servicenaam opent het subhulpmiddelenmenu. Een klik op een subhulpmiddel wisselt het tussen rood en grijs.

Een service met meer dan vier subhulpmiddelen toont in de eerste dropdown-rij een schakelaar **Alle sub-hulpmiddelen**. Aan selecteert elk opgesomd subhulpmiddel, uit wist ze. Services met vier of minder subhulpmiddelen laten de schakelaar na.

Het snelbereik is een goedkeuringslijst voor aanvragen bovenop **MCP-instellingen**:

<img src="./tools/tool-autoscope.jpg" width="95%" alt="Globale MCP-hulpmiddelinstelling">

- Het schakelt nooit een service of subhulpmiddel in die in de MCP-instellingen is uitgeschakeld.
- Een hoofdservice wordt automatisch grijs wanneer al zijn subhulpmiddelen uitstaan.
- Bij elk subhulpmiddel in het snelbereik dat uitstaat, wordt het hoofd hulpmiddel pictogram inactief en worden er geen hulpmiddeldefinities verzonden.
- Het wijzigen van een LED bewerkt alleen de huidige browsertoestand.
- **Verzenden** bewaart het huidige snelbereik. Na het herladen van Home wordt dezelfde selectie hersteld.

Bij ingeschakeld Automatisch hulpmiddelbereik ontvangt `{tools}` in het richtlijnsjabloon alleen de geselecteerde namen, zonder provider:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

Deze richtlijnen worden toegevoegd aan de uitgaande system prompt, en alleen de hulpmiddelen waarvan de namen `Service: hulpmiddel` in de gegenereerde lijst staan, worden blootgesteld. De formulering van de gebruikersprompt speelt geen rol bij de selectie van hulpmiddelen. Door het model zichtbare schema's en system-richtlijnen stemmen daarom overeen met de accordion.

<img src="./tools/auto-scope.jpg" width="95%" alt="Globale MCP-hulpmiddelinstelling">

Bij **Automatisch hulpmiddelbereik** uit is de accordion verborgen en blijft de volledige ingeschakelde set hulpmiddelen actief. `{tools}` behoudt dan de gekwalificeerde identiteiten, zoals `custom::Time::get_current_time`.

Beleidsregels voor hulpmiddelgebruik:

- **Automatisch:** het model kiest ingeschakelde hulpmiddelen wanneer dat nuttig is.
- **Vragen voor elk antwoord:** een prompt vraagt om toestemming voordat ingeschakelde hulpmiddelen met de aanvraag worden verzonden.
- **Alleen handmatig:** hulpmiddelen worden alleen blootgesteld wanneer het gebruikersbericht begint met `/tool` of `/tools`.

Hulpmiddelrichtlijnen worden alleen toegevoegd op het moment van de aanvraag. De zichtbare en opgeslagen system prompt blijft ongewijzigd. Een aangepast sjabloon zonder `{tools}` ontvangt automatisch de voor de aanvraag zichtbare hulpmiddelenlijst toegevoegd.

---

<a id="tool-execution"></a>
## Uitvoering van hulpmiddelen

Wanneer alle drie schakelniveaus zijn ingeschakeld, worden de ingeschakelde definities aan het model verzonden, beperkt door **Automatisch hulpmiddelbereik** wanneer dit actief is. Het model kiest een zichtbaar hulpmiddel, CairnMark valideert en voert het uit, voegt het resultaat toe aan het transcript van het model en vraagt het model verder te gaan. Hulpmiddelen met dezelfde naam uit verschillende bronnen blijven van elkaar onderscheiden.

De uitvoering stopt bij de geconfigureerde limiet voor ronden, totale aanroepen of opeenvolgende mislukkingen. CairnMark verwijdert vervolgens de hulpmiddeldefinities en vraagt om een definitief antwoord. Tijdens de uitvoering toont de laadbel `provider::hulpmiddelanroep... [n]`. Na het hulpmiddelwerk keert ze terug naar de normale nadenkstatus.

Een voltooid assistentbel toont een hulpmiddel pictogram naast **Toon API-aanvraagbody** wanneer er minstens één hulpmiddel is aangeroepen. De tooltip somt elke afzonderlijke identiteit `provider::hulpmiddel` op die door het antwoord is gebruikt. De markering wordt bewaard bij de actieve geschiedenis, opgeslagen chats en geëxporteerde gesprekken.

Aangepaste stdio-services blijven verbonden gedurende de volledige assistent-hulpmiddelloop. Stateful servers zoals LibreOffice kunnen daardoor een document maken, de document-ID hergebruiken bij bewerkingsaanroepen, het opslaan en het sluiten voordat het MCP-proces eindigt.

Een geslaagde LibreOffice-opname binnen `Generated-documents` toont een documentkaart met een downloadactie. De kaart wordt hersteld bij het laden van de actieve geschiedenis, bij het hervatten van een opgeslagen gesprek of bij het importeren van een chat, zolang het bestand lokaal bestaat. Een bestaand opslagdoel krijgt een bestandsnaam met tijdsaanduiding en wordt niet overschreven.

---

<a id="searxng"></a>
## SearXNG

Een lokale SearXNG-installatie, engine-configuratie, directe API-controles, voorbeelden voor afbeelding-, audio- en videozoeken en probleemoplossing worden beschreven in de **[Handleiding voor MCP-hulpmiddelen en lokale SearXNG-installatie](./tool-setup.md)**.

<a id="custom-tool-examples"></a>
## Voorbeelden van aangepaste hulpmiddelen

- **[Voorbeelden van aangepaste MCP-hulpmiddelen](./mcp-tools-examples.md)**: installatie, formuliervarden, testprompts, outputverwerking en probleemoplossing voor de inbegrepen voorbeelden Weather en Stock, AntV Chart en LibreOffice.
- **[MCP-voorbeelden voor Wikipedia en Yahoo Finance](./mcp-tools-examples-2.md)**: applicatie-lokale Wikipedia en twee Yahoo Finance-alternatieven zonder sleutel, met PowerShell-installatie, schema-gestuurde standaardwaarden, testprompts en upgrade-instructies.
- **[Installatie en instelling van LanguageTool MCP](./mcp-tools-examples-languagetool.md)**: lokale controles op spelling, grammatica, leestekens en stijl via een bestaande LanguageTool-server.

---

| Zoek een radiostation (speler bij het resultaat)                        | Zoek actuele informatie                                            |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="./tools/tool-example-01.jpg" height="400px" alt="Voorbeeld MCP-hulpmiddel"> | <img src="./tools/tool-example-02.jpg" height="400px" alt="Voorbeeld MCP-hulpmiddel"> |

| Lees inhoud uit lokaal en van het web                                    | Vat info samen via een webzoekopdracht                                 |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="./tools/tool-example-03.jpg" height="400px" alt="Voorbeeld MCP-hulpmiddel"> | <img src="./tools/tool-example-04.jpg" height="400px" alt="Voorbeeld MCP-hulpmiddel"> |

<a id="troubleshooting"></a>
## Probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| De hulpmiddelknop ontbreekt | Het actieve model meldt hulpmiddelanroepcapaciteit niet in de opgeslagen modelparameters. Het opnieuw openen van het lokale parametermodaal vernieuwt de capaciteiten. Als alternatief wordt een model met deze capaciteit geselecteerd. |
| Een service is offline | Opdracht, argumenten, URL en time-out worden gecontroleerd in `services/mcp.json`. Bij een endpoint-schema controleert **Toegang testen** niet-opgeslagen waarden. Voor llama.cpp-hulpmiddelen moet de server zijn gestart met de bedoelde MCP-configuratie. **Statuscontrole** volgt op de correctie van het endpoint. |
| Een hulpmiddel is zichtbaar maar wordt nooit aangeroepen | De globale, service- en subhulpmiddel-schakelaars moeten allemaal zijn ingeschakeld. Een expliciet verzoek om het hulpmiddel te gebruiken, gecombineerd met de eis bron-URL's of uit hulpmiddelen afgeleide feiten terug te geven in plaats van gesimuleerde voorbeelden, maakt de aanroep waarschijnlijker. |