# Instelling van modelprovider

---

| <a href="model-setup.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/model-setup.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/model-setup.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/model-setup.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/model-setup.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/model-setup.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/bel.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/model-setup.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Een provider-workspace dekt lokale servers, gehoste API's en OpenAI-compatibele aangepaste endpoints. Een model is beschikbaar op de chat- en benchmarkpagina's wanneer de provider bereikbaar is en zowel de provider als het model ingeschakeld is.

<img src="./setup/setup-models.jpg" width="82%" alt="Pagina Modelprovider instellen">

---

## Ondersteunde providertypen

| Type | Providers | Gedrag bij detectie |
| --- | --- | --- |
| Lokaal, meerdere modellen | llama.cpp | Leest de live-catalogus en bewaart afzonderlijke modelschakelaars |
| Lokaal, één model | vLLM | Bewaart het endpoint en leest het momenteel geladen model live |
| Gehoste API's | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Leest de providercatalogus met een API-sleutel en bewaart modelschakelaars. Geselecteerde providers kunnen in plaats daarvan een geïnstalleerde CLI gebruiken |
| Aangepast | Elk compatibel lokaal endpoint | Leest een OpenAI-compatibele modelcatalogus |

De selectielijst **Model providers** filtert de instelkaarten. Het geselecteerde filter wordt onmiddellijk bewaard en hersteld bij het volgende bezoek. **Show all providers** wist het filter. **Add custom provider** opent het dialoogvenster voor aangepaste providers en laat het filter ongewijzigd.

### Statusmarkering van de provider

De genummerde cirkel in elke providerfilter vat de providerstatus samen. De filterknop zelf verandert niet.

<img src="./setup/setup-models-top.jpg" width="95%" alt="Pagina Modelprovider instellen">

| Providerstatus | Genummerde cirkel |
| --- | --- |
| Offline | Inactieve weergave |
| Online, provider uit | Inactief midden met een dunne gele rand |
| Online, provider aan | Gele, ingevulde actieve weergave |

De markering toont de bereikbaarheid van de provider en de schakelaar op providerniveau. Modelschakelaars zijn onafhankelijk en worden beheerd binnen de providerinstelling.

---

| Instelling van bekende provider                                                         | Aangepaste instelling                                                                 | Aangepaste provider                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="./setup/setup-models-01.jpg" height="300px" alt="Workspace Modelinstellingen"> | <img src="./setup/setup-models-02.jpg" height="300px" alt="Workspace Modelinstellingen"> | <img src="./setup/setup-models-03.jpg" height="300px" alt="Workspace Modelinstellingen"> |

---

## Een provider verbinden

De instelvolsoreorde op **Setup models**:

1. Er wordt een provider gekozen en **Open setup** opent het bijbehorende dialoogvenster.
2. Het lokale adres en poort, of de API-sleutel van de gehoste provider, worden ingevoerd.
3. **Read Models** laadt de catalogus.
4. De te behouden catalogusvermeldingen worden ingeschakeld.
5. **Save Configuration** bewaart de instelling.
6. De provider wordt ingeschakeld nadat de status online meldt.

Nieuwe providerconfiguraties beginnen uitgeschakeld. Een ingeschakelde provider die niet meer bereikbaar is, wordt automatisch uitgeschakeld, zodat een niet beschikbaar model niet actief kan blijven.

<img src="./setup/setup-models-04.jpg" width="600px" alt="Workspace Modelinstellingen">

### Een geïnstalleerde provider-CLI gebruiken

OpenAI, Anthropic, Google Gemini, OpenCode en Grok kunnen via hun lokaal geïnstalleerde commandoregelclients draaien. CairnMark verzendt dan geen directe API-verzoeken. De commando's zijn respectievelijk `codex`, `claude`, `gemini`, `opencode` en `grok`.

De CLI wordt buiten CairnMark geïnstalleerd, geverifieerd en geconfigureerd. In het dialoogvenster **Configure provider** schakelt de schakelaar **Via CLI** in het vak **Read Models** het CLI-transfer in. **Read Models** toont de modelvermeldingen die door de CLI worden geleverd, **Save Configuration** bewaart deze, en de provider wordt zoals gewoonlijk ingeschakeld.

De schakelaar toont **CLI installed** wanneer het uitvoerbare bestand is gevonden. Anders blijft hij uitgeschakeld en toont hij **CLI not installed**. De beschikbaarheid van de CLI bepaalt ook of een bewaarde CLI-provider online kan worden gemeld en ingeschakeld kan worden.

<img src="./setup/provider-cli.jpg" width="600px" alt="Workspace Modelinstellingen">

Met **Via CLI** aan:

- Het invoerveld voor de API-sleutel wordt genegeerd. De CLI gebruikt zijn eigen verificatie en configuratie. Een eerder bewaarde CairnMark API-sleutel blijft behouden voor later gebruik met de directe API en wordt niet doorgegeven aan het CLI-proces.
- **Read Models** leest van de geïnstalleerde client. Codex, Claude en Gemini gebruiken het model dat in hun lokale configuratie staat, of tonen **Client-configured default** wanneer er geen expliciet model is gevonden. OpenCode en Grok kunnen hun beschikbare CLI-modellenlijsten teruggeven.
- De teruggegeven vermeldingen gebruiken de normale modelschakelaars. **Client-configured default** staat voor een modelkeuze die volledig door de provider-client wordt beheerd.
- Modelselectielijsten noemen het transfer, bijvoorbeeld `OpenCode.CLI::model-name` of `OpenAI.CLI::Client-configured default`.
- Chat, het aanmaken van benchmarks, benchmarkruns en modelgebaseerde evaluatie gebruiken het CLI-transfer telkens wanneer de geselecteerde provider in CLI-modus is bewaard.

De directe API-sleutelmodus keert terug wanneer **Via CLI** is uitgeschakeld, de catalogus opnieuw wordt gelezen en wordt bewaard. Beide transfers delen één aan/uit-status op providerniveau. Het bewaarde transfer bepaalt welke catalogus en welk uitvoeringspad worden gebruikt.

De CLI-modus ondersteunt alleen tekstverzoeken. CairnMark-bijlagen en CairnMark MCP-toolaanroepen zijn niet beschikbaar via de CLI-adapters.

### Voorbeelden van lokale endpoints

Typische lokale waarden:

- llama.cpp: `http://127.0.0.1` en poort `8080`
- vLLM: `http://127.0.0.1` en poort `8001`
- een desktopserver die OpenAI-compatibel is: de weergegeven host en poort, vaak `http://127.0.0.1:1234`

De waarden die door de actieve server worden gerapporteerd, zijn leidend. CairnMark zelf blijft gebonden aan localhost, terwijl het een ander lokaal endpoint benadert.

---

## Een aangepaste provider toevoegen

**Add custom provider** is bedoeld voor lokale applicaties die een OpenAI-compatibele modelcatalogus en een chat-completions-API aanbieden. Het dialoogvenster vraagt om:

1. Een unieke weergavenaam.
2. Het serveradres en de poort.
3. Een API-sleutel, alleen wanneer de lokale server daar een vereist.

Het lezen van de catalogus, het selecteren van modellen en het bewaren voltooien de instelling.

---

## Omgang met API-sleutels

Sleutels van gehoste providers worden versleuteld voordat ze lokaal worden bewaard. De versleutelingssleutel wordt apart bewaard in `.secret/encryption.key`. Bewaarde sleutels worden niet teruggegeven aan de browser.

`instance/` en `.secret/` worden samen back-upemaakt. Alleen de databases herstellen maakt de versleutelde referenties onleesbaar.

---

## Modelparameters

Lokale llama.cpp- en vLLM-modellen kunnen standaard samplingparameters aanbieden. CairnMark cachet deze per `provider::model`. Het later openen van de parametermodal leest de cache.

Het verwijderen van de gecachte regel van een lokaal model zorgt ervoor dat de volgende keer dat de modal opent, nieuwe standaardwaarden worden opgehaald. Extra parameters in de modal blijven alleen geldig voor de sessie. **Save setup** bewaart alleen de belangrijkste chatvelden die worden beschreven in de **[chatgids](chat.md)**.

---

## Modelinstelling en mogelijkheden

Elke modelregel in een providerinstelling heeft een knop **Model setup**. Deze opent de modal **Model settings**, waarin de contextgrootte en mogelijkheidsvlaggen worden gedefinieerd wanneer de provider deze niet via een API rapporteert (gehoste providers).

<img src="./setup/model-setup.jpg" width="400px" alt="Workspace Modelinstellingen">

- **n_ctx**: contextgrootte in tokens. Bij llama.cpp volgt dit het gedetecteerde startmodus (`n_ctx`, `fit_off` of `fit_on`). Bij gehoste providers wordt dit bewaard onder het geselecteerde API-niveau (standaard `Free`).
- **Modalities**: ondersteuning voor visuele, video- en audio-invoer. Bewaarde waarden sturen de knoppen voor media-uploads in de chat.
- **Mogelijkheden van het chatmodel**: vlaggen voor toolaanroep- en toolondersteuning. Bewaarde waarden sturen de indicator voor gereedschapscapaciteit en het pictogram voor tools in modelselectielijsten.
- **API tier**: alleen voor gehoste providers. Het niveau komt overeen met de toegangssleutel, en de contextgrootte wordt per niveau bewaard. De statusregel in de chat toont `API::<tier>` (bijvoorbeeld `API::Plus`).

Standaardwaarden: `4096` tokens voor `n_ctx`, alle modaliteitsschakelaars uit, niveau `Free`. Bewaarde gegevens over mogelijkheden verschijnen ook als pictogrammen naast modelnamen in de instellingenlijst en in de neerklapbare modelselectielijsten in de hele applicatie.

---

## Providerfilter in modelselectielijsten

Neerklapbare modelselectielijsten op de pagina's chat, benchmark aanmaken en benchmark uitvoeren bevatten een compacte providerfilter boven de lijst.

<img src="./chat/model-filter.jpg" width="400px" alt="Workspace Modelinstellingen">

- **All** is altijd beschikbaar en toont elk actief model.
- Verdere knoppen verschijnen alleen voor providers die online en ingeschakeld zijn.
- Een providerknop beperkt de neerklaplijst tot de modellen van die provider.
- Elke pagina onthoudt zijn eigen filter en herstelt dit wanneer de pagina opnieuw wordt geopend.

## Probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| Een provider kan niet worden ingeschakeld | Controleer of de configuratie is bewaard, en controleer het adres, de poort, het type API-sleutel, de accountrechten en de beschikbaarheid van de provider. Lees de catalogus opnieuw in nadat de referenties zijn gewijzigd. Bij vLLM hebben de server en de client een geladen model nodig. |
| Een model ontbreekt op de chat- of benchmarkpagina's | De provider moet online en ingeschakeld zijn, en de modelschakelaar moet ingeschakeld zijn. De configuratie moet worden bewaard na het wijzigen van modelschakelaars. Bij een live provider met één model moet de pagina worden herladen nadat de server van model is gewijzigd. |
| Een verzoek tot een gehoste catalogus mislukt | Providerrapportages worden samengevat zonder geheimen prijs te geven. De sleutel moet van de geselecteerde provider zijn. Een Groq-sleutel werkt bijvoorbeeld niet als xAI Grok-sleutel. Wanneer de sleutel wordt geaccepteerd maar de toegang tot de catalogus wordt geweigerd, zijn de facturerings- en gebruiksrechten in het providerdashboard bepalend. |
| Een CLI-provider kan geen modellen lezen of geen verzoek uitvoeren | Controleer of de CLI in `PATH` staat en of het insteldialoogvenster **CLI installed** toont. Voer de provider-client rechtstreeks uit om te bevestigen dat deze is geverifieerd en een verzoek voltooit met de huidige configuratie. Open de providerinstelling opnieuw, voer **Read Models** uit en bewaar de vernieuwde CLI-catalogus. **Client-configured default** wordt gewijzigd in de configuratie van de provider-CLI. **Via CLI** uitschakelen met een bewaarde API-sleutelconfiguratie herstelt de directe API-toegang. |