<a id="chat-workspace"></a>
# Chatwerkruimte

---

| <a href="../chat.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/chat.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/chat.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/chat.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/chat.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/chat.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./chat.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/chat.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/chat.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/chat.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

De Home-pagina is de chatwerkruimte. Deze bevat de modelselector, system prompt, generatiebesturingselementen, bijlagen, chattabbladen, opgeslagen gesprekken, zoeken en MCP-tools.

<img src="../chat/chat-main.jpg" width="82%" alt="Home-pagina van CairnMark met de chatwerkruimte, modelselector en invoergebied">

<a id="contents"></a>
## Inhoud

1. [Aan de slag](#1-getting-started)
2. [Generatiebesturingselementen](#2-generation-controls)
3. [Gesprekken](#3-conversations)
4. [Antwoorden](#4-replies)
5. [Bijlagen](#5-attachments)
6. [MCP-tools](#6-mcp-tools)
7. [Zoeken en tags](#7-search-and-tags)
8. [Problemen oplossen](#8-troubleshooting)

**Snel zoeken**

| Onderwerp | Onderdeel |
| --- | --- |
| Modelselectie op basis van capaciteit, snelheid of kwaliteit | [1.2](#12-model-list-filters) |
| LoRA-adapters | [1.4](#14-lora-adapters-llamacpp) |
| Speculatieve decoding | [1.5](#15-speculative-decoding-llamacpp) |
| Contextgrootte beperken | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Aparte instellingen per chat | [3.2](#32-per-tab-setup) |
| Modellen vergelijken met één prompt | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Bedreigingsdetectie in antwoorden | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Oude berichten vinden | [7](#7-search-and-tags) |
| Back-up en overdracht van chats | [3.6](#36-save-load-import-and-export) |
| Grammar check van tekst-/Markdown-bijlagen | [5.2](#52-grammar-check-languagetool) |
| Beperken van de tools die aan een model worden aangeboden | [6](#6-mcp-tools) |

---

<a id="1-getting-started"></a>
## 1. Aan de slag

<a id="11-first-message"></a>
### 1.1 Eerste bericht

Voor een bericht is een ingeschakeld model vereist. Providers en modellen worden ingeschakeld op **[Setup models](model-setup.md)**. Het model wordt gekozen onder **Active model for the chat**. System prompt en generatie-instellingen zijn optioneel. Met **Send** wordt het bericht verzonden.

Elk assistentlubt toont provider, model, reactietijd, tokenaantallen en de request body (**Show API request body**). Met **Use this model** wordt het model van dat lubt opnieuw geselecteerd, mits dit nog beschikbaar is.

<img src="../chat/dialog-01.jpg" width="82%" alt="Chatgesprek met details van het assistentantwoord">

<a id="12-model-list-filters"></a>
### 1.2 Filters in de modellijst

Providerknoppen boven de selector beperken de lijst tot één provider. De pictogramrij eronder filtert op capaciteit, snelheid en kwaliteit. Een pictogram wordt groen wanneer de filter actief is en grijs wanneer deze uitstaat.

| Filter | Levels | Logic |
| --- | --- | --- |
| Capaciteit | image, video, audio, tools, reasoning, speculative decoding | **AND**: image + speculative decoding toont alleen modellen met beide |
| Snelheid | vijf levels (4.5) | **OR**: geen selectie of alle vijf geselecteerd zet het filter uit |
| Kwaliteit | glimlachend gezicht boven 4, neutraal gezicht 3 tot 4, treurig gezicht onder 3 (4.6) | **OR**: modellen zonder kwaliteitswaarde worden verborgen zolang een pictogram actief is. Alle drie de pictogrammen tonen elk model met een kwaliteitswaarde. Geen selectie zet het filter uit |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Modellijst gefilterd op provider-, capaciteits-, snelheids- en kwaliteitspictogrammen">

Provider, capaciteit, snelheid, kwaliteit en naamzoeking worden gecombineerd met **AND**. Het resultaat kan leeg zijn.

<a id="13-saved-setup"></a>
### 1.4 Opgeslagen setup

**Save setup** slaat het geselecteerde model, system prompt, temperature, top p, top k, min p, seed en de limiet voor recente berichten op. De extra parametermodal is uitgesloten.

<img src="../chat/chat-setup.jpg" width="30%" alt="Knop Save setup en opgeslagen formuliwaarden">

<a id="14-lora-adapters-llamacpp"></a>
### 1.4 LoRA-adapters (llama.cpp)

**LoRA setup**, onder de modelselector, beheert de LoRA-adapters van het geselecteerde llama.cpp-model.

<img src="../chat/chat-lora.jpg" width="40%" alt="Chatbesturingselementen: streaming-, reasoning-, context- en compaction-opties">

| Actie | Gedrag |
| --- | --- |
| Open | Controleert of het model LoRA-gegevens levert. Zonder LoRA-gegevens toont de modal een bericht. |
| Load | Past de opgeslagen LoRA-instellingen van het model toe. Zonder opgeslagen instellingen worden de momenteel in llama.cpp geladen adapters weergegeven. |
| Reload LoRA list | Leest de adapterlijst opnieuw uit llama.cpp en vervangt de lijst in de modal. |
| Adapterrij | Aan/Uit-schakelaar en `scale` (serie `0.1`). Uit zet scale op `0` en schakelt de invoer uit. Aan schakelt de invoer in met standaard scale `1`. |
| Save LoRA setting | Slaat de schakelaars en scales per model op. |

Een chatrequest bevat de LoRA-instellingen wanneer LoRA voor het model is ingeschakeld en opgeslagen instellingen bestaan. Ingeschakelde adapters gebruiken hun opgeslagen scale, uitgeschakelde adapters gebruiken `0`.

Een antwoord toont een LoRA-pictogram naast het pictogram voor de request body wanneer een gebruikte scale hoger is dan `0`. De tooltip somt namen en scales op. Het LoRA setup-kader toont hetzelfde pictogram wanneer opgeslagen instellingen bestaan.

<a id="15-speculative-decoding-llamacpp"></a>
### 1.5 Speculatieve decoding (llama.cpp)

Speculatieve decoding versnelt de generatie. Een draftmechanisme stelt meerdere tokens voor, en het hoofdmodel houdt de geaccepteerde tokens aan. CairnMark herkent geconfigureerde **MTP** (inclusief geïntegreerde MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** en **n-gram**-speculatie. Alle mechanismen delen één capaciteitspictogram. De tooltip noemt het gedetecteerde mechanisme.

Bij het openen van **Set more parameters** voor een lokaal llama.cpp-model wordt de ondersteuning voor speculatieve decoding gedetecteerd en opgeslagen. Het opgeslagen resultaat, inclusief "unsupported", wordt bij latere openingen hergebruikt. Na een wijziging van de llama.cpp-startconfiguratie herhaalt **Delete from local DB**, gevolgd door het opnieuw openen van de modal, de detectie.

<img src="../chat/model-params.jpg" width="80%" alt="Chatbesturingselementen: streaming-, reasoning-, context- en compaction-opties">

Het pictogram verschijnt naast ondersteunde modellen, in de koptekst **Additional model parameters** en als filter onder de chatmodelselector. Het filter toont alleen modellen met gedetecteerde ondersteuning. Het pictogram geeft aan dat het geladen model is geconfigureerd voor speculatie. Het geeft niet aan dat een bepaald antwoord drafttokens heeft geaccepteerd.

Een assistentlubt toont het pictogram wanneer het antwoord speculatie heeft gebruikt. De tooltip geeft de naam van het mechanisme en de door llama.cpp gerapporteerde details: aantal gedrafte tokens, aantal geaccepteerde tokens en acceptatiepercentage.

Sommige draftmodellen werken alleen met een specifiek basismodel of LoRA. Alleen gedocumenteerde combinaties zijn compatibel. Een gekoppeld LoRA en MTP worden geladen in dezelfde llama.cpp-preset, met de aanbevolen LoRA-scale. Het draftmodel is vastgelegd wanneer de modelinstantie start. LoRA-scales kunnen per request wijzigen.

llama.cpp kan automatisch een `mtp-*.gguf`-sidecar oppakken die naast het hoofdmodel is opgeslagen, zelfs wanneer de actieve preset deze niet noemt. Aparte speculatieve en niet-speculatieve configuraties vereisen dat de sidecars buiten de hoofdmodelmap worden opgeslagen en alleen vanuit de speculatieve preset worden gerefereerd. Speculatie kan niet betrouwbaar voor één enkel request worden uitgeschakeld. Een gegarandeerd niet-speculatieve run vereist een llama.cpp-configuratie die zonder het draftmechanisme is gestart.

<a id="16-context-and-parameters-per-llamacpp-preset"></a>
### 1.6 Context en parameters per llama.cpp-preset

De contextgrootte van een llama.cpp-model is afhankelijk van de actieve opstartpreset (geheugen-, GPU-, cache- of speculatieve instellingen). CairnMark bewaart context en modelparameters apart voor elke preset.

**Set more parameters** leest de huidige contextgrootte en parameters van het geselecteerde lokale model uit en slaat deze op. Het modellabel toont de opgeslagen context voor de actieve preset. Het info-pictogram naast de preset-id toont de presetdetails.

Een andere preset telt als een andere setup. De contextmeter toont dan een onbekende context en de indicator **Set more parameters** wordt rood totdat de parameters voor die preset opnieuw zijn uitgelezen.

In de chatmodellijst markeren een rode stip en een warme achtergrond modellen waarvan de parameters voor de huidige preset niet zijn uitgelezen. De markering verdwijnt na het uitlezen.

Een model dat llama.cpp niet kan laden met de huidige preset wordt in de modellijst als niet beschikbaar gemarkeerd. De kleine ontgrendelknop naast het model wist de markering. Vervolgens worden de parameters opnieuw uitgelezen.

---

<a id="2-generation-controls"></a>
## 2. Generatiebesturingselementen

<img src="../chat/chat-controls.jpg" width="80%" alt="Chatbesturingselementen: streaming-, reasoning-, context- en compaction-opties">

<a id="21-streaming-cache-threat-detection-and-abort"></a>
### 2.1 Streaming, cache, weights, threat detection en abort

| Besturingselement | Effect |
| --- | --- |
| **Stream responses** | Geeft het antwoord weer als Markdown tijdens het genereren. Uit: een laadbubbel toont de voortgang in tekens. Opgeslagen bij verzenden. |
| **Cache** | Prompt caching. Aan: het ongewijzigde begin van het gesprek wordt hergebruikt, waardoor vervolgrequests gewoonlijk sneller starten. Uit: elk request wordt vanaf nul verwerkt, wat vergelijkbare tijden oplevert. |
| **Weights** | Geeft prioriteit aan het huidige request en nieuwere context boven oudere beurtwisselingen. Relevant voor chats met meerdere user requests. Uit (standaard): de geschiedenis wordt ongewogen verzonden. De globale instelling wordt bij verzenden opgeslagen. |
| **Thr. Det.** | Bedreigingsdetectie en detectie van verborgen malware in modelantwoorden. Standaard aan. Uit geeft ongefilterde antwoorden, bijvoorbeeld voor security research. |
| **Abort** | Stopt het actieve request en verwijdert het laatste ongebeantwoorde bericht. Voltooide assistentberichten blijven bestaan. |

De rode **Thr. Det.**-schakelaar staat naast **Cache**, gescheiden van de andere besturingselementen door een verticale lijn. De instelling wordt per model opgeslagen bij **Send**. Het wijzigen van de schakelaar zonder te verzenden wordt niet opgeslagen. Bij het selecteren van een ander model wordt de opgeslagen instelling van dat model geladen, of **On** wanneer er geen instelling bestaat.

De opgeslagen instelling geldt voor het model in heel CairnMark: chat, benchmarkcreatie, benchmarkruns en andere workflows voor modelantwoorden. Pagina's zonder de schakelaar tonen een schildbadge bij de modelselector. Een afgevinkt schild betekent dat detectie aan staat, een doorgestreept schild betekent uit. Detectie vermindert het risico van verdachte antwoordinhoud. Het identificeert niet elk malicious antwoord.

<a id="22-reasoning"></a>
### 2.2 Reasoning

Voor llama.cpp-modellen die reasoning effort ondersteunen, verschijnt naast **Stream responses** een schakelaar **Reasoning**. Aan: een door het model aangeboden level (bijvoorbeeld **low**, **medium**, **xhigh**) is selecteerbaar. Uit: thinking is uitgeschakeld voor het request. De schakelaar is uit na elke paginaherlaadactie.

Reasoning effort stuurt verborgen thinking. De antwoordlengte wordt beperkt met een maximum-tokenparameter.

<a id="23-context-and-compaction"></a>
### 2.3 Context en compaction

De contextmeter schat in-tokens en output-tokens in relatie tot de contextgrootte van het model. Voor een lokaal llama.cpp-model wordt de grootte per opstartpreset opgeslagen (1.6).

- **Prev. messages** behoudt het opgegeven aantal recente user/assistent-combinaties. **Send all previous** verwijdert de limiet.
- **Compact** vat het gesprek met het model samen. De samenvatting wordt het nieuwe startpunt. Automatische compaction wordt uitgevoerd bij een gekozen percentage wanneer de contextgrootte bekend is. De prompts worden bewerkt in `System-prompts/compress_system.md` en `compress_user.md`.
- Het prullenbakpictogram op een samenvattingsbubbel verwijdert de samenvatting. De eerdere berichten worden opnieuw actieve context, en beide meters worden opnieuw berekend met de huidige waarde van **Prev. messages**.

---

<a id="3-conversations"></a>
## 3. Gesprekken

<a id="31-chat-tabs"></a>
### 3.1 Chattabbladen

Elk tabblad is een onafhankelijk gesprek met eigen berichten, contextmeter en bijlagenlijst.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Chattabbladen boven het gesprek met de knop om een tabblad toe te voegen">

- **+** maakt een leeg tabblad (`Chat 1`, `Chat 2`, …). Er kunnen maximaal 10 tabbladen open zijn.
- Dubbelklikken op een titel hernoemt het tabblad. `Enter` of een klik elders slaat op.
- Tabbladen en hun gesprekken blijven bestaan na een herlaadactie. Een tabblad zonder berichten wordt verwijderd. Er wordt één leeg tabblad getoond wanneer geen tabblad berichten bevat.
- Het eerste tabblad kan niet worden gesloten. **×** op andere tabbladen verwijdert het tabblad en de berichten. **Clear chat** doet hetzelfde voor het actieve tabblad.

Zoeken (7), de bijlagen-accordion (5.3), de contextwaarden en de acties voor opgeslagen chats (3.6) zijn van toepassing op het actieve tabblad.

<a id="32-per-tab-setup"></a>
### 3.2 Setup per tabblad

Het tandwielpictogram links van een tabbladkoptekst opent **[tab name] tab related settings**.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Userbericht met pictogrammen voor Copy, Re-use en Answer again">

- **Enable tab setup:** aan, het tabblad gebruikt zijn eigen setup. Uit, het tabblad gebruikt de globale **Chat setup** in de rechterzijbalk.
- De tabsetup bevat model, LoRA (aan/uit en scale, uit de opgeslagen LoRA-instellingen van het model), system prompt, generatieparameters en extra modelparameters.
- **Prev. messages** / **Send all previous messages** overschrijven de globale geschiedenisinstelling voor het tabblad. De globale geschiedenisbesturingselementen zijn vergrendeld zolang een tabsetup actief is. De contextteller gebruikt de tabwaarde.
- **Weights** onder **Generation parameters** overschrijft de globale **Weights**-schakelaar zolang de tabsetup is ingeschakeld.
- **Set more parameters** start vanuit de globaal opgeslagen modelparameters. **Set** slaat tablokale waarden op, **Unset** wist deze. Globale parameters blijven ongewijzigd.
- **Save setup** slaat de setup op met het tabblad. Het verwijderen van het tabblad verwijdert de setup.

<a id="33-message-actions"></a>
### 3.3 Berichtenacties

Userberichten hebben vijf pictogrammen:

- **Copy** plakt de tekst op het clipboard.
- **Re-use** plaatst het bericht terug in het invoervak voor bewerking en verzending.
- **Answer again** verzendt het bericht opnieuw met het huidige model en de huidige instellingen en voegt het antwoord toe als response tabblad (3.4).
- **Edit** opent de requesttekst in een inline-editor. **Resend** verzendt de bewerkte tekst met het huidige model en de huidige instellingen en vervangt het actieve antwoord voor dat request. **Cancel** sluit de editor zonder het request of het antwoord te wijzigen. Kan het bewerkte request niet worden beantwoord, dan blijft het oorspronkelijke request ongewijzigd.
- **Delete** verwijdert het request en alle gerelateerde assistentantwoorden uit de chat. Heeft het request meerdere response tabbladen, dan worden alle together verwijderd. Het verwijderen van een request zet ook de selectie **Saved conversations** terug naar de standaardwaarde.

<img src="../chat/chat-icons.jpg" width="90%" alt="Userbericht met pictogrammen voor Copy, Re-use en Answer again">

Boven **Answer again** wordt de context vooraf getoond. Beide meters tonen de waarden van het request dat zou worden verzonden: geschiedenis vóór dat bericht, meest recente compaction-samenvatting, **Prev. messages** (2.3), geen 👎-combinaties (3.5), geen niet-geselecteerde response tabbladen. Verplaatsen van de pointer herstelt de huidige waarden.

Wanneer een bewerkte request opnieuw wordt verzonden, wordt het antwoord bijgewerkt in het actieve antwoord en keert de selectie **Saved conversations** terug naar de standaardwaarde.

Assistentlubt hebben **Raw** (ongeformatteerd antwoord) en **Copy**.

Sneltoetsen, weergegeven boven het invoervak: `Enter` verzendt, `Shift+Enter` voegt een nieuwe regel toe, `↑` bewerkt het laatste bericht.

<a id="34-response-tabs"></a>
### 3.4 Response tabbladen

Elke **Answer again** voegt onder het bericht een tabblad **Response n** toe, tot 10 per request.

<img src="../chat/chat-responses.jpg" width="90%" alt="Response tabbladen onder een userbericht">

- Een klik op een tabblad wisselt het antwoord. De tooltip noemt het model.
- Het laatst geklikte tabblad is de standaard van het request en blijft actief na een herlaadactie.
- Een later request verzendt alleen het standaardantwoord van elk eerder bericht (het eerste wanneer er geen is gekozen), binnen de limiet van **Prev. messages** (2.3).
- Wanneer meer dan één antwoord bestaat, toont elk antwoordslubbel een klein prullenbakpictogram in de rechterbovenhoek. Dit verwijdert alleen dat antwoord. Blijft na verwijdering één antwoord over, dan blijft dat overgebleven antwoord bestaan en wordt het verwijderpictogram verborgen; het laatste overgebleven antwoord kan alleen worden verwijderd met het verwijderpictogram van het user request.
- **Answer again** hergebruikt de oorspronkelijke bijlagen en laat de types die het geselecteerde model niet kan verwerken (image, audio, video) vallen.

<a id="35-history-feedback"></a>
### 3.5 Geschiedenisfeedback

Elk assistentantwoord heeft twee duimen aan de rechterkant van de onderste rij, naast het **#**-tagpictogram (7.3):

- **👍 Use in history** (standaard) houdt het antwoord in de geschiedenis en in de contextberekening.
- **👎 Exclude from history** verwijdert het antwoord en het bijbehorende userbericht uit de geschiedenis die naar het model wordt verzonden en uit de contextmeters.

<img src="../chat/chat-history.jpg" width="90%" alt="Rij onder een antwoord met Raw, Copy, beoordelingssterren en geschiedenisduimen">

Een duim kan op elk moment worden gewijzigd. De actieve duim is blauw, de inactieve grijs. De meters worden onmiddellijk bijgewerkt.

<a id="36-save-load-import-and-export"></a>
### 3.6 Opslaan, laden, importeren en exporteren

Alle acties zijn van toepassing op het actieve tabblad.

| Actie | Effect |
| --- | --- |
| **Save chat** | Slaat een hernoemde kopie op. De tabbladtitel is de standaardnaam. |
| **Load** | Plaatst de geselecteerde opgeslagen chat in het tabblad en hernoemt het tabblad. |
| **Replace** | Overschrijft de geselecteerde opgeslagen chat met het gesprek van het tabblad. |
| **Delete** | Verwijdert de geselecteerde opgeslagen chat en wist het tabblad. |
| **Export** | Schrijft een importeerbaar JSON-bestand naar `Exported-chat/`. |
| **Import** | Valideert een geëxporteerd bestand en vervangt vervolgens de geschiedenis van het tabblad. |

Foutbubbels, link-screenshots (4.8) en documentcards (4.9) blijven bestaan na herladen, laden, exporteren en importeren.

Het bestand `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` is een voorbeeld voor **Import**.

<img src="../chat/chat-controls.jpg" width="70%" alt="Knoppen Save chat, Load, Replace, Delete, Export en Import">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Selectie van opgeslagen chat en dialoog voor importeren of exporteren">

---

<a id="4-replies"></a>
## 4. Antwoorden

<a id="41-code-html-and-svg"></a>
### 4.1 Code, HTML en SVG

Antwoorden geven Markdown weer met codeblokken met syntaxmarkering.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Koptekst van een codeblok met taallabel, Copy, Save en accordionpijl">

| Blok | Besturingselement | Effect |
| --- | --- | --- |
| Alle code | **Copy** | Kopieert de code. |
| Alle code | **Save** | Opent het systeemopslaanvenster en slaat alleen de code op, met een extensie die overeenkomt met de taal. |
| Alle code | Accordionpijl | Vouwt de bron samen of werkt deze uit. Blokken starten samengevouwen bij 400 px met een verticale scrollbar. |
| HTML | **Show** / **Code** | Schakelt tussen een geschoonde weergave in een sandboxkader en de bron. |
| HTML | Globe-pictogram | Opent de ruwe HTML in een nieuw browsertabblad. |
| HTML | Beeldpictogram (**Preview HTML**) | Toont de hele pagina als een zwevende voorbeeldweergave bij hover. Een klik opent het opslaanvenster voor een JPEG van de pagina. |
| SVG (` ```svg `) | **Show** / **Code** | Schakelt tussen de gerenderde vectorafbeelding en de bron. |

Een gerenderde HTML- of SVG-voorbeeldweergave behoudt zijn volledige hoogte. De accordionpijl is uitgeschakeld totdat **Code** opnieuw wordt getoond.

<img src="../chat/html-preview.jpg" width="90%" alt="HTML-codeblok met besturingselementen Show, Save, Copy, openen in nieuw tabblad en Preview HTML, en een zwevende paginaweergave">

<img src="../chat/chat-code02.jpg" width="90%" alt="HTML-antwoord weergegeven als gerenderde voorbeeldweergave in de chatbubbel">

<img src="../chat/chat-code01.jpg" width="90%" alt="HTML-antwoord weergegeven als gemarkeerde broncode in de chatbubbel">

<a id="42-table-export"></a>
### 4.2 Table export

Gerenderde Markdown-tabellen hebben een exportvoettekst. Elk pictogram exporteert alleen die tabel:

| Pictogram | Output |
| --- | --- |
| **PDF** | A4-portret-PDF |
| **DOC** | Word-compatibele RTF (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Markdown-tabel (`.md`) |

Elk pictogram opent het standaardopslaanvenster, of een browserdownload wanneer het venster niet beschikbaar is. PDF-export vereist het Pythonpakket `fpdf2`.

<a id="43-response-export"></a>
### 4.3 Response-export

De voettekst van het assistentantwoord heeft vier exportpictogrammen, links van **Use history** / **Exclude history**:

| Pictogram | Output |
| --- | --- |
| **TXT** | Gewone leesbare tekst (`.txt`, markup verwijderd) |
| **MD** | Oorspronkelijke Markdown (`.md`) |
| **PDF** | A4-portret-PDF (`.pdf`) |
| **RTF** | Word-compatibele RTF (`.rtf`) |

Elk pictogram opent het standaardopslaanvenster, of een browserdownload wanneer het venster niet beschikbaar is. De bestandsnaam is de naam van het actieve chattabblad. PDF- en RTF-export behouden koppen, lijsten, quotes en codeblokken zonder Markdown/HTML-tags. PDF-export vereist het Pythonpakket `fpdf2`.

<a id="44-response-details"></a>
### 4.4 Antwoorddetails

- Een mislukt request voegt een rode foutbubbel toe met dezelfde details als een geslaagd antwoord: provider, model, system prompt, request body, tijd.
- Een toolpictogram naast **Show API request body** markeert antwoorden die MCP-tools hebben gebruikt. De tooltip somt de aangeroepen tools op in de vorm `provider::tool`.
- Een speculatieve-decoding-pictogram markeert antwoorden die een ondersteund draftmechanisme hebben gebruikt. De tooltip toont het type en de beschikbare details over gedrafde tokens, geaccepteerde tokens en acceptatie.

Twee dunne lijnen in de bubbelkoptekst tonen:

- **Bovenste lijn:** in- + outputtokens van de uitwisseling ten opzichte van de maximale contextgrootte van het model. De kleur loopt van groen via blauw en oranje naar rood naarmate de lijn zich vult.
- **Onderste lijn:** snelheid van het antwoord vergeleken met de gebruikelijke snelheid van het model (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Koptekst van assistentlubbel met lijnen voor contextmeter en snelheidsmeter en een toolpictogram">

Een tooltip op elke lijn geeft exacte waarden. De contextlijn is grijs wanneer de contextgrootte onbekend is. **Set more parameters** leest de grootte uit van een lokaal model.

<a id="45-speed"></a>
### 4.5 Snelheid

Snelheid is outputtokens per seconde. Mislukte antwoorden, antwoorden met minder dan 30 outputtokens en antwoorden die MCP-tools hebben gebruikt, zijn uitgesloten.

**Modelsnelheidsmeter.** Een snelheidsmeter verschijnt naast de modelnaam in assistentlubt en modeldropdowns.

- Modelnelheid = totale outputtokens / totale reactietijd.
- Een model komt in aanmerking vanaf 1.000 totale outputtokens. Levels verschijnen wanneer ten minste drie modellen in aanmerking komen. Voorheen toont de tooltip alleen tokens/s.
- Het level vergelijkt het model met de mediaan van de modellen die in aanmerking komen:

| Level | Snelheid vergeleken met de mediaan |
| --- | --- |
| Very fast | 2,0× of hoger |
| Fast | 1,3× tot minder dan 2,0× |
| Average | 0,77× tot minder dan 1,3× |
| Slow | 0,5× tot minder dan 0,77× |
| Very slow | minder dan 0,5× |

De tooltip toont tokens/s, de verhouding tot de mediaan en het aantal antwoorden. Levels verschuiven totdat er meer antwoorden zijn gemeten. Het snelheidsfilter van de modellijst (1.2) gebruikt deze levels.

<img src="../chat/speedomaters.jpg" width="50%" alt="Snelheidsmeterpictogrammen die relatieve modelsnelheidslevels tonen">

**Antwoordsnelheidslijn.** De onderste koptekstlijn vergelijkt één antwoord met de gebruikelijke snelheid van het model (de modeltotalen zonder dat antwoord):

| Antwoordsnelheid vs. gebruikelijk | Lijnvulling |
| --- | --- |
| 0,25× | leeg |
| 0,5× | 25% |
| 1× | 50% |
| 2× | 75% |
| 4× of meer | 100% |

Heeft het model minder dan 1.000 outputtokens zonder het antwoord, dan is de mediaan van de modellen die in aanmerking komen de referentie. De tooltip toont tokens/s, de verhouding, de referentie en de tokens en tijd van het antwoord. Na een modelwissel kan er "Includes model load." aan worden toegevoegd.

<a id="46-model-quality"></a>
### 4.6 Modelkwaliteit

Elk assistentantwoord, behalve een mislukt antwoord, heeft een beoordeling met vijf sterren in de onderste rij. **Raw** en **Copy** staan links, de geschiedenisduimen en het **#**-tagpictogram rechts.

- Sterren zijn grijs en worden blauw bij hover. Waarden lopen van 0,5 tot 5 in stappen van 0,5.
- Een klik slaat de beoordeling op. Een klik op dezelfde beoordeling wist deze.

<img src="../chat/qualitymeters.jpg" width="50%" alt="Snelheidsmeterpictogrammen die relatieve modelsnelheidslevels tonen">

Een kwaliteitsring verschijnt naast de snelheidsmeter zodra een model minstens 3 beoordelingen heeft. Deze wordt gevuld in verhouding tot de score en toont de afgeronde score in het midden.

- **Score:** gewogen gemiddelde. Elk model telt alsof het drie extra beoordelingen van 3,5 heeft, zodat één enkele beoordeling niet beslist tussen best en worst. Echte beoordelingen wegen zwaarder dan de extra naarmate ze zich opstapelen.
- **Filter:** de modellijst gebruikt drie smileys: boven 4, 3 tot 4, onder 3 (1.2).
- **Totalen:** beoordelingen blijven in de modeltotalen bestaan nadat een chat is verwijderd. Het importeren van een chat voegt de beoordelingen ervan niet opnieuw toe.

<a id="47-images-audio-and-video-in-answers"></a>
### 4.7 Afbeeldingen, audio en video in antwoorden

- **Afbeeldingen:** directe openbare afbeeldings-URL's worden getoond als voorbeeldweergaven en behouden hun link (downloadlimiet 25 MB). Doelen op private netwerken en sites die een login, CAPTCHA, hotlink-toestemming of een verlopen token vereisen, blijven gewone links.
- **Audio en video:** directe audio-URL's worden compacte spelers. Ondersteunde YouTube- en Vimeo-watch-URL's worden videospelers. Zoekpagina's en niet-ondersteunde hosts blijven links.
- **Reverse search:** geüploade afbeeldingsvoorbeelden bieden **Google Lens**, **TinEye** en **Yandex**. Voor geüploade afbeeldingen opent CairnMark de uploadpagina van de provider en wordt de afbeelding daar verzonden. Voor openbare externe afbeeldingen geeft CairnMark de afbeeldings-URL door aan de provider.

<img src="../chat/embedd-images.jpg" width="80%" alt="Afbeeldingsvoorbeeld in een antwoord met download- en reverse-searchknoppen">

<a id="48-webpage-link-screenshots"></a>
### 4.8 Webpagina-link-screenshots

Boven een openbare HTTP/HTTPS-link kan bij hover een screenshot worden getoond, 320 pixels hoog. CairnMark legt maximaal vijf verschillende pagina's per antwoord vast. Pagina's die geen HTTP 200 teruggeven, geen veilige openbare doelen zijn of te langzaam laden, worden overgeslagen.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Screenshotvoorbeeld dat wordt getoond bij hover over een webpaginalink">

Een rechtermuisklik op het chattoolpictogram schakelt **Capture webpage preview** in of uit en stelt de timeout in (1–30 seconden, standaard aan en 2 seconden). De andere opties van dat dialoogvenster worden beschreven in **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

<a id="49-generated-documents"></a>
### 4.9 Gegenereerde documenten

Een document dat door een MCP-tool is gemaakt in `Generated-documents/` verschijnt in het antwoord als een card met de bestandsnaam en een downloadactie. Inhoud en cards worden boven een scheidingsteken weergegeven, **Raw** en **Copy** eronder.

Boven een card, of boven een document in de bijlagen-accordion (5.3), wordt bij hover een zwevende voorbeeldweergave van maximaal 480 × 600 pixels geopend. De pointer beweegt naar het paneel om te scrollen. De voorbeeldweergave sluit wanneer de pointer zowel de naam als het paneel verlaat.

- **PDF** wordt rechtstreeks weergegeven.
- **DOCX, ODT, tekst, Markdown, JSON en CSV** worden weergegeven als een eenvoudige HTML-weergave met koppen, tekstopmaak, lijsten en tabellen.

Voorbeeldweergaven werken zonder LibreOffice. Het gedownloade origineel biedt exacte paginering, ingesloten media, geavanceerde opmaak en verouderde formaten zoals `.doc`.

---

<a id="5-attachments"></a>
## 5. Bijlagen

<a id="51-attaching-files"></a>
### 5.1 Bestanden bijvoegen

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Bijlagenknop in het chatinvoervak">

Ondersteunde bestanden worden gecontroleerd voordat ze naar een provider worden verzonden.

| Type | Verwerking |
| --- | --- |
| Afbeeldingen | Gewijzigd van formaat voor het request. Een lokale voorbeeldweergave kan worden bewaard. |
| Video | Geconverteerd met de geselecteerde FPS. Optionele audio-analyse wordt verzonden als een tweede request. |
| Audio | Geconverteerd naar een provider-compatibel formaat. |
| Documenten | Worden verzonden als geëxtraheerde tekst. Zonder een geconfigureerde MinerU-endpoint zijn alleen `.txt`-, `.md`- en `.json`-bestanden beschikbaar. Wanneer een MinerU-endpoint is geconfigureerd, schakelt een beschikbaarheidscontrole ondersteunde binaire documenttypes in; is het endpoint niet beschikbaar, dan valt de selectie terug op `.txt`, `.md` en `.json`. Met de rechtermuisklik op het document- of map-pictogram worden de MinerU-instellingen geopend. |

Voor audio- en videoconversie is `ffmpeg` op `PATH` vereist.

Media-voorkeurschakelaars worden apart opgeslagen. Het annuleren van de parametermodal verwijdert de tijdelijke velden. Opslaan bewaart deze totdat de pagina wordt herladen.

**Image**

<img src="../chat/media-01.jpg" width="70%" alt="Afbeelding bijgevoegd aan een chatbericht">
<img src="../chat/media-01a.jpg" width="70%" alt="Analyse van het model van de bijgevoegde afbeelding">

**Video**

<img src="../chat/media-02.jpg" width="70%" alt="Video bijgevoegd met FPS-instelling">
<img src="../chat/media-02a.jpg" width="70%" alt="Analyse van het model van de bijgevoegde video">

**Audio**

<img src="../chat/media-03.jpg" width="70%" alt="Audiobestand bijgevoegd aan een chatbericht">
<img src="../chat/media-03a.jpg" width="70%" alt="Analyse van het model van de bijgevoegde audio">

<a id="52-grammar-check-languagetool"></a>
### 5.2 Grammar check (LanguageTool)

Bij de bijlagenbesturingselementen verschijnt een selector **Grammar check** wanneer een `.txt`- of `.md`-bestand is bijgevoegd en het geconfigureerde LanguageTool-endpoint bereikbaar is.

- **None** (standaard): geen grammar check.
- **Auto**: detecteert de taal automatisch.
- **Taalcode**: controleert met de geselecteerde taal.

<img src="../chat/language-tool01.jpg" width="40%" alt="Language tool">

De schakelaar **Level** schakelt strengere controle in (`picky`). Normale controle, de standaard, is meestal geschikt voor technische tekst.

De tandwielknop opent **LanguageTool settings**:

- **API access**: **Endpoint URL** (vereist). **Username** en **Access token** zijn optioneel en van toepassing op een officieel LanguageTool API-account. Opgeslagen instellingen worden gebruikt voor latere grammar checks.
- **Request parameters**: optionele controles zoals **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** en **Dictionary**. Voor technische handleidingen vermindert het uitschakelen van `TYPOS` valse positieven op productnamen en codeachtige termen.

<img src="../chat/language-tool02.jpg" width="50%" alt="Language tool">

Bij een taal anders dan **None** wordt het bijgevoegde tekst-/Markdown-bestand gecontroleerd voordat het wordt verzonden. De gecorrigeerde tekst wordt voor het request gebruikt. Het gecorrigeerde bestand wordt opgeslagen en aangeboden als downloadbaar document in het antwoord.

<a id="53-chat-attachments-accordion"></a>
### 5.3 Accordion chatbijlagen

Boven het gesprek verschijnt een samengevouwen rij **Chat attachments** wanneer het actieve tabblad bestanden of links bevat. Deze somt **Images**, **Audios**, **Videos**, **Documents** en **External links** op.

- Lokale items tonen de bestandsnaam en een downloadactie.
- Bij hover over een bestandsnaam van een afbeelding wordt een zwevende voorbeeldweergave getoond.
- Een verplaatst of verwijderd bestand behoudt zijn naam met een melding **Missing**.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Accordion chatbijlagen met afbeeldingen, documenten en links">

Het verwijderen of wissen van een tabblad verwijdert alleen de voorbeeldkopieën die door geen ander tabblad of opgeslagen chat worden gebruikt. Bestanden in `Generated-documents/` worden nooit met een chat verwijderd. De map wordt handmatig beheerd.

<a id="54-folder-batch"></a>
### 5.4 Mapbatch

Het map-pictogram naast **Upload document** selecteert een map voor batchverwerking. Linksklikken start de mapselectie. Wanneer een MinerU-endpoint is geconfigureerd, wordt dezelfde beschikbaarheidscontrole gebruikt als voor het uploaden van documenten: met MinerU online tellen ondersteunde documenttypes mee; is deze niet beschikbaar, dan tellen alleen `.txt`-, `.md`- en `.json`-bestanden mee. Zonder een geconfigureerd MinerU-endpoint tellen alleen `.txt`-, `.md`- en `.json`-bestanden mee. Alleen bestanden in de geselecteerde map worden opgenomen; submappen worden genegeerd.

Wanneer ondersteunde bestanden worden gevonden, verschijnt een mapvak met de mapnaam en `X files / N selected`. De pijl omhoog opent de lijst met ondersteunde bestanden. Bestanden kunnen afzonderlijk worden geselecteerd of gedeselecteerd; wanneer er meer dan 3 bestanden worden weergegeven, selecteert of deselecteert een schakelaar **All files** alles.

Bij **Send** worden geselecteerde bestanden één voor één verwerkt met dezelfde prompt en setup. De voortgang wordt boven de invoer weergegeven als `Processing: filename size 1/N`, met **Abort** om de batch te stoppen. Tekstgebaseerde bestanden worden verzonden als geëxtraheerde tekst. Compatibele binaire bestanden worden via MinerU verwerkt vóór het request wanneer MinerU beschikbaar is, hetzelfde als bij het uploaden van één document. Het mapvak wordt verwijderd wanneer de batch is voltooid.

---

<a id="6-mcp-tools"></a>
## 6. MCP-tools

De toolknop verschijnt voor modellen die tool calls ondersteunen. Met **Automatic tool scope** aan somt een snelbalk naast de knop elke ingeschakelde service op. Een service opent zijn toollijst. Losse tools worden in- (rode LED) of uitgeschakeld (grijze LED) voor het volgende request. Alleen de geselecteerde tools worden naar het model verzonden, waardoor de tooldefinities klein blijven.

<img src="../tools/tool-connect.jpg" width="35%" alt="Chattoolknop voor het verbinden van MCP-tools">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Snelbalk voor tools onder het invoervak met service-LED's en een tooldropdown">

- **[MCP tool handling](mcp-tools.md)**: schakelaars, status en globaal beleid
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: de snelbalk in detail
- **[Local SearXNG setup](tool-setup.md)**
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**

---

<a id="7-search-and-tags"></a>
## 7. Zoeken en tags

De zoekbalk boven de chattabbladen doorzoekt het actieve tabblad. **Word search** komt overeen met de getypte tekst. **Semantic search** komt overeen met de betekenis van response tags.

<img src="../chat/searchbar.jpg" width="90%" alt="Zoekbalk met schakelaar semantic search, Body, tags, user, case en match-schakelaars en teller voor resultaten">

<a id="71-searching-a-chat"></a>
### 7.1 Een chat doorzoeken

1. **Search** of `Enter` voert de zoekopdracht uit. Zoeken wordt niet uitgevoerd tijdens het typen.
2. **▲** en **▼** (met weergave van de positie, bijvoorbeeld 3/5), of `Enter` en `Shift+Enter`, bewegen tussen de treffers.
3. `Escape` of het wissen van de invoer herstelt de volledige chat. Zolang een zoekopdracht actief is, worden user/assistent-combinaties zonder een treffer verborgen.

Syntaxis voor word search: gewone termen moeten alle overeenkomen (AND), `-term` sluit uit, `"phrase"` komt precies overeen. Treffers worden gemarkeerd. Zoeken is niet beschikbaar wanneer de zoekopdracht leeg is of wanneer **Body**, **#Tags** en **User** allemaal uitstaan.

| Besturingselement | Effect |
| --- | --- |
| Schakelaar **Semantic search** | Aan: vindt antwoorden op basis van de betekenis van hun tags. Uit: word search. Uitgeschakeld wanneer de actieve chat geen tag-embeddings heeft. Wanneer embeddings bestaan, wordt de laatste status hersteld. |
| **Body** | Doorzoekt de tekst van assistentantwoorden. |
| **#Tags** | Doorzoekt opgeslagen response tags. Uitgeschakeld wanneer de actieve chat geen opgeslagen tags heeft. Wanneer tags bestaan, wordt de laatste status hersteld. |
| **User** | Neemt de eigen berichten van de gebruiker op (alleen woorden en zinnen). |
| **C. Sens.** | Hoofdlettergevoelige matching. |
| **Match** | Matching op volledige woorden. |
| **▲ ▼** en teller | Vorige of volgende treffer, en de positie tussen alle treffers. |
| Tandwielknop | Opent **Tag and search settings** (7.2). |

Semantic search vergelijkt de zoekopdracht met de tags van elk assistentantwoord, zodat een antwoord kan overeenkomen met andere woorden. Het doorzoekt alleen tags. Antwoorden zonder bruikbare embedding veroorzaken een melding (bijvoorbeeld "Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used") en worden doorzocht op basis van woorden in de tekst. Het genereren van tags of het opnieuw genereren van de embedding (7.3) neemt deze op.

<img src="../chat/search-results.jpg" width="90%" alt="Zoekresultaten met niet-overeenkomende berichtcombinaties verborgen en een trefferteller">

<a id="72-tag-and-search-settings"></a>
### 7.2 Tag- en zoekinstellingen

De tandwielknop rechts van de zoekbalk opent **Tag and search settings**. **Save settings** slaat op en sluit het dialoogvenster.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Dialoogvenster Tag and search settings met opties voor taggeneratie en embeddings">

Voor semantic search zijn drie stappen vereist:

1. Zet **Auto-generate tags** aan en selecteer een **Tag model**.
2. Zet **Enable embeddings** aan en selecteer een **Embedding model**.
3. Selecteer **Save settings**.

Nieuwe antwoorden ontvangen vervolgens automatisch tags en embeddings. Bestaande antwoorden ontvangen deze via het tagpictogram (7.3).

**Taggeneratie**

| Instelling | Effect |
| --- | --- |
| **Auto-generate tags** | Maakt tags na elk nieuw assistentantwoord. Vereist een tagmodel. Uit: tags worden alleen op verzoek aangemaakt (7.3). |
| **Tag model** | Het model dat de tags schrijft. Elk chatmodel in de lijst is bruikbaar. Een klein, snel model is voldoende. |
| **Set tag generation parameters** | Parameters alleen voor taggeneratie. llama.cpp somt alle parameters op die de server rapporteert. Andere providers tonen temperature, top p, top k, min p en max tokens. Taggeneratie wordt uitgevoerd zonder reasoning, streaming of MCP-tools, en met prompt caching aan. |
| **Tag generation prompt** | Instructies die naar het tagmodel worden verzonden. De standaard vraagt om 3 tot 30 beknopte, genormaliseerde trefwoorden in de indeling `keyword1; keyword2; keyword3;`. |

**Embeddings en semantic search**

| Instelling | Effect |
| --- | --- |
| **Enable embeddings** | Genereert en bewaart embeddings voor response tags. Blijft uit totdat een embeddingmodel is geselecteerd. |
| **Embedding model** | Somt de modellen in de map `embedding/` op. De map wordt handmatig beheerd. Een klein model zoals Qwen3-Embedding-0.6B is voldoende. |
| **Similarity threshold** | Minimale score (0 tot 1) voor een semantische match. Hogere waarden geven minder, dichtere matches. |
| **Max semantic results** | Limiet voor semantische matches (1 tot 100). |
| **Normalize embeddings** | Normaliseert vectoren vóór vergelijking. |

<a id="73-response-tags"></a>
### 7.3 Response tags

Assistentantwoorden tonen een **#**-tagpictogram naast de geschiedenisduimen. Het pictogram verandert met de status van de tags en de embedding van het antwoord.

- **Linksklik** genereert tags voor het antwoord. Een spinner toont de voortgang.
- **Rechtermuisklik** opent **Response tags**:

| Actie | Effect |
| --- | --- |
| Taglijst | Handmatige bewerking van de tags. |
| **Generate tags** | Toont nieuwe tags alleen als voorbeeld. |
| **Save tags** | Slaat ze op, sluit het dialoogvenster en maakt de embedding aan wanneer embeddings zijn ingeschakeld. |
| **Regenerate embedding** | Bouwt de embedding opnieuw op uit de opgeslagen tags met de huidige embeddinginstellingen. Vereist opgeslagen tags. |
| **Delete tags** | Verwijdert de tags en de embedding. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Dialoogvenster Response tags met taglijst en knoppen Generate tags, Regenerate embedding, Save tags en Delete tags">

Tags zijn genormaliseerde trefwoorden gescheiden door een puntkomma en een spatie, bijvoorbeeld `python; async-io; error-handling;`. Opgeslagen tags dienen voor beide zoekfuncties: hun embeddings drijven semantic search aan, en de tagtekst wordt doorzocht op trefwoorden wanneer **#Tags** aan staat (7.1).

---

<a id="8-troubleshooting"></a>
## 8. Problemen oplossen

| Probleem | Oorzaak en oplossing |
| --- | --- |
| Contextmeter heeft geen maximum | De contextgrootte is onbekend. **Set more parameters** van het lokale model leest deze uit. Voor llama.cpp worden de parameters opnieuw uitgelezen na een wijziging van de opstartpreset. Gehoste modellen rapporteren mogelijk geen grootte. |
| MTP verschijnt na het starten van een niet-MTP llama.cpp-preset | De llama.cpp-router kan automatisch een `mtp-*.gguf`-sidecar naast het hoofdmodel ontdekken. Het verplaatsen van de sidecar naar een aparte map, het alleen vanuit de MTP-preset ernaar verwijzen en het opnieuw starten van llama.cpp voorkomt dit. In CairnMark ververst het verwijderen van de opgeslagen lokale parametergegevens van het model en het opnieuw openen van **Set more parameters** de detectie. |
| Speculatieve ondersteuning ontbreekt of toont een oud type | Detectie wordt na de eerste controle in de cache gezet, inclusief een resultaat "unsupported". **Delete from local DB** in **Set more parameters**, gevolgd door het opnieuw openen terwijl de bedoelde llama.cpp-preset actief is, herhaalt de detectie. |
| Mediaconversie mislukt | `ffmpeg` moet beschikbaar zijn in de terminal die CairnMark heeft gestart. Een kleiner bestand of een lagere video-FPS kan helpen. |
| Geïmporteerde chat wordt geweigerd | Alleen JSON-bestanden die door CairnMark zijn geëxporteerd, worden geaccepteerd. Ongeldige of te grote inhoud wordt geweigerd en het huidige gesprek blijft ongewijzigd. |
| Schakelaar **Semantic search** is uitgeschakeld | De actieve chat heeft geen tag-embeddings. Schakel embeddings in (7.2) en genereer tags (7.3). |
| Schakelaar **#Tags** is uitgeschakeld | De actieve chat heeft geen opgeslagen tags. Genereer en sla tags op (7.3). |
| Semantic search slaat sommige antwoorden over | Deze antwoorden hebben geen bruikbare embedding en worden doorzocht op basis van woorden in de tekst. Genereer tags of genereer de embedding opnieuw (7.3). |