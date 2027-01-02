# Onderhoud

---

| <a href="../maintenance.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/maintenance.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/maintenance.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/maintenance.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/maintenance.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/maintenance.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./maintenance.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/maintenance.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/maintenance.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/maintenance.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:-------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                    <sub>ENG</sub>                                                     | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

De pagina Maintenance inspecteert en corrigeert lokale gegevens: modelprofielen, benchmark-JSON-bestanden en opgeslagen of geëxporteerde chatgesprekken. De pagina dient voor probleemoplossing.

---

## Inhoud

1. [Overzicht](#1-overview)
2. [Systeeminformatie](#2-system-info)
3. [Modelgegevens](#3-model-data)
4. [Benchmarks](#4-benchmarks)
5. [JSON-waardeneditor](#5-json-value-editor)
6. [Gesprekken](#6-conversations)
7. [Opmerkingen en veiligheid](#7-notes-and-safety)

**Snel zoeken**

| Onderwerp | Onderdeel |
| --- | --- |
| OS/CPU/RAM/GPU/VRAM-balk | [2](#2-system-info) |
| Preset/profielgegevens en vernieuwen | [3.2](#32-preset-actions) |
| LoRA-badge en LoRA-configuratie | [3.3](#33-lora) |
| Mislukte/niet-compatibele presetrijen | [3.4](#34-failed-presets) |
| Leesbare presetnaam (in plaats van hash) | [3.5](#35-friendly-preset-name) |
| Verwijderen / antwoorden verwijderen / scores verwijderen | [4.2](#42-file-actions) |
| Alleen JSON-waarden bewerken | [5](#5-json-value-editor) |
| Opgeslagen chats (database) | [6.1](#61-saved) |
| Geëxporteerde chat-JSON-bestanden | [6.2](#62-exported) |

---

## 1. Overzicht

<a id="1-overview"></a>

De selector **Features** schakelt tussen drie weergaven. De pagina opent op **Model data**.

| Onderdeel | Doel |
| --- | --- |
| **Model data** | Lijst met gedetecteerde llama.cpp-modelfamilies en hun opgeslagen preset/profielgegevens. Presets kunnen worden vernieuwd of verwijderd. |
| **Benchmarks** | Lijst met benchmark-JSON-bestanden, gegroepeerd naar voortgangsstatus. Onderhoud op bestandsniveau: verwijderen, antwoorden of scores resetten, JSON-waarden bewerken. |
| **Conversations** | Lijst met opgeslagen en geëxporteerde chatgesprekken en bewerking van hun JSON-inhoud. |

---

## 2. Systeeminformatie

<a id="2-system-info"></a>

De balk **System** bovenaan toont een statische momentopname van de lokale machine:

`OS | CPU | RAM | GPU | VRAM`

De waarden zijn alleen-lezen. De balk documenteert de runtime-omgeving voor het vergelijken van model- en profielgedrag.

---

## 3. Modelgegevens

<a id="3-model-data"></a>

Modelgegevens zijn gegroepeerd per modelfamilie. Het uitklappen van een familie toont de bijbehorende opgeslagen preset/profielrijen.

| Kolom | Betekenis |
| --- | --- |
| **Preset** | Opgeslagen preset/profiel-hash, of de leesbare presetnaam wanneer deze is ingesteld. Het informatiepictogram opent een tooltip met profielgegevens. Bij hovering over een leesbare naam wordt de oorspronkelijke hash getoond. |
| **Size** | Grootte van het modelbestand, indien beschikbaar. |
| **VRAM (MiB)** | Geschatte of vastgelegde VRAM-waarde, indien beschikbaar. |
| **Ctx.** | Contextgrootte. |
| **Inp.** | Instelling gerelateerd aan invoer. |
| **Flash Att.** | Status van flash attention. |
| **MMap** | Status van memory-map. |
| **Kv. off.** | Status van KV-offload. |
| **LoRA** | Indicator voor opgeslagen LoRA-configuratie. |
| **Spec. dec.** | Ondersteuning voor en status van speculatieve decoding. |
| **Refresh** | Leest de actieve presetgegevens opnieuw in vanaf het lokale model-eindpunt. |
| **Delete** | Verwijdert de opgeslagen preset/profielrij. |

### 3.1 Preset-tooltip

<a id="31-preset-tooltip"></a>

Het informatiepictogram naast een preset toont de opgeslagen profielgegevens: modelnaam, VRAM, context, flags, speculatieve decoding en verdere waarden. De tooltip scrolt wanneer de inhoud lang is.

### 3.2 Presetacties

<a id="32-preset-actions"></a>

| Actie | Beschikbaarheid | Effect |
| --- | --- | --- |
| **Refresh active preset** | Alleen voor de actieve llama.cpp-presetrij | Leest de huidige modelkenmerken in en werkt de opgeslagen preset/profielgegevens bij. |
| **Delete preset** | Rijen waar verwijdering is toegestaan | Verwijdert het opgeslagen preset/profiel-JSON-bestand permanent, na bevestiging. |

### 3.3 LoRA

<a id="33-lora"></a>

- `-` betekent dat de rij geen opgeslagen LoRA-gegevens heeft.
- Een LoRA-badge betekent dat er een opgeslagen LoRA-configuratie bestaat. Bij hovering over de badge wordt de opgeslagen LoRA-configuratie getoond.
- Op de **actieve** presetrij opent de badge de LoRA-configuratiedialoog, die dezelfde stroom volgt als in Chat. Overige rijen zijn alleen-lezen.

### 3.4 Mislukte presets

<a id="34-failed-presets"></a>

Een mislukte presetrij verschijnt wanneer een opgeslagen llama.cpp-preset/profiel niet kon worden geladen voor het huidige model of de huidige configuratie. De oorzaak is een compatibiliteitskwestie tussen model en preset en geen applicatiefout.

| Weergave | Betekenis |
| --- | --- |
| **Grijze rij** | De opgeslagen preset/profiel is gemarkeerd als mislukt of niet-compatibel. |
| **`-` in de kolommen service en n_ctx** | Er is geen bruikbare capaciteits- of contextgegevens voor die preset. |
| **Delete** | Verwijdert de opgeslagen gegevens van de mislukte preset/profiel. |
| **Refresh** | Alleen beschikbaar wanneer de mislukte preset de huidige actieve llama.cpp-preset is. Leest preset- en modelgegevens opnieuw in vanaf het draaiende model. |

### 3.5 Leesbare presetnaam

<a id="35-friendly-preset-name"></a>

Preset-hashes blijven bestaan voor exacte presetmatching. Er kan een leesbare naam naast worden toegevoegd:

- Dubbelklikken op de preset-hash of -naam in de kolom **Preset** start de bewerking.
- **Enter** of een klik elders slaat de naam op. **Esc** annuleert.
- Een opgeslagen lege waarde verwijdert de leesbare naam.

Wanneer een leesbare naam is ingesteld:

- Maintenance toont de leesbare naam in plaats van de hash.
- Chat toont deze in het modelpresetlabel, bijvoorbeeld `fit_on::<preset_name>`.
- Een tooltip bij de naam toont de oorspronkelijke hash.

---

## 4. Benchmarks

<a id="4-benchmarks"></a>

De weergave Benchmarks groepeert de JSON-bestanden uit `Benchmark-prompts/` naar voortgangsstatus:

| Groep | Betekenis |
| --- | --- |
| **Created** | Het benchmarkbestand heeft nog geen `answers`. |
| **Answered** | De benchmarkitems bevatten antwoorden, maar geen scores. |
| **Scored** | De benchmarkantwoorden bevatten scoregegevens. |

Groepen zijn standaard ingeklapt en worden uitgeklapt om hun bestanden te tonen.

Een bestandsrij toont de bestandsnaam, het label van het aanmakende model ("Creator model not recorded" wanneer dit ontbreekt) en actiepictogrammen. Bij hovering over een rij worden de opgeslagen metadata getoond: categorie, moeilijkheidsgraad, aantallen onderwerpen, totaal aantal items en opmerkingen.

### 4.1 JSON-editor openen

<a id="41-open-json-editor"></a>

Het pictogram **Edit JSON values** op een bestandsrij opent het editorpaneel aan de rechterkant. De bestandslijst blijft aan de linkerkant staan.

### 4.2 Bestandsacties

<a id="42-file-actions"></a>

| Actie | Waar getoond | Effect |
| --- | --- | --- |
| **Edit JSON values** | Alle groepen | Opent de JSON-waardeneditor voor het bestand. |
| **Remove scores** | Scored | Verwijdert `score`, `evaluation_status` en `scoring_method` uit alle antwoorden, na bevestiging. Het bestand verplaatst naar **Answered**. |
| **Remove answers** | Answered, Scored | Verwijdert alle `answers` uit de benchmarkitems, na bevestiging. Het bestand verplaatst naar **Created**. |
| **Delete** | Alle groepen | Verwijdert het benchmark-JSON-bestand permanent, na bevestiging. |

Destructieve acties vereisen bevestiging.

---

## 5. JSON-waardeneditor

<a id="5-json-value-editor"></a>

De editor wijzigt **alleen waarden**. Sleutels en structuur zijn alleen-lezen.

### 5.1 Bewerkingswerkwijze

<a id="51-editing-workflow"></a>

1. **Edit JSON values** opent het bestand.
2. De JSON-boom kan worden uitgeklapt en ingeklapt.
3. Het pictogram **pen** naast een waarde opent deze voor bewerking als ruwe tekst in een invoerveld over meerdere regels.
4. **Save (floppy)** past de waarde in de editor toe. **Revert (arrow)** annuleert die waardebewerking.
5. **Save JSON** in de voettekst van de editor schrijft de wijzigingen naar het bestand.

### 5.2 Gedrag

<a id="52-behavior"></a>

- **Save** en **Revert** per waarde wijzigen alleen de editorstatus. Het bestand blijft onveranderd tot **Save JSON**.
- **Reset** in de voettekst stelt de laatst geladen of opgeslagen bestandsinhoud in de editor weer in.
- **Close** in de voettekst sluit het editorpaneel.
- Stringwaarden met newlines tonen hun regeleinden in weergavemodus.
- Strings met ingesloten codeblokken en responswaarden met `answer_type: "code"` worden in weergavemodus gerenderd als codeblokken. Bij bewerken wordt er naar ruwe tekst geschakeld.

---

## 6. Gesprekken

<a id="6-conversations"></a>

De weergave Conversations geeft toegang tot chat-JSON-gegevens in twee groepen:

| Groep | Bron |
| --- | --- |
| **Saved** | Opgeslagen chats die in de lokale database zijn opgeslagen |
| **Exported** | JSON-bestanden in de map `Exported-chat` |

Groepen zijn standaard ingeklapt en worden uitgeklapt om hun items te tonen. Tabbladspecificaties worden alfabetisch gesorteerd, zonder onderscheid in hoofdletters.

### 6.1 Opgeslagen

<a id="61-saved"></a>

Elk tabblad van een opgeslagen chat toont een samenvatting:

| Veld | Betekenis |
| --- | --- |
| **Request-response pairs** | Aantal gebruikersverzoeken in de opgeslagen chat |
| **Requests** | Aantal gebruikersberichten |
| **Responses** | Aantal assistentberichten |
| **Last saved** | Tijdstempel van de laatste opslag uit de lokale database |
| **First request** | Tijdstempel van het eerste gebruikersverzoek |
| **Last request** | Tijdstempel van het laatste gebruikersverzoek |

Onder de samenvatting toont de editor **JSON file editing** de JSON van de geselecteerde opgeslagen chat. Deze werkt zoals de benchmark-JSON-editor (onderdeel 5): boomweergave, inline bewerking van alleen waarden, **Save JSON** en **Reset**. **Save JSON** werkt het opgeslagen chatrecord in de lokale database bij.

### 6.2 Geëxporteerd

<a id="62-exported"></a>

Een tabblad van een geëxporteerde chat toont dezelfde samenvattingsvelden. **Last exported** neemt de waarde over uit de tijdstempel van het geëxporteerde JSON-bestand.

Onder de samenvatting toont de editor **JSON file editing** de inhoud van het geselecteerde geëxporteerde JSON-bestand. **Save JSON** werkt het overeenkomstige bestand in `Exported-chat/` bij.

---

## 7. Opmerkingen en veiligheid

<a id="7-notes-and-safety"></a>

- Maintenance-acties wijzigen of verwijderen lokale bestanden en gegevens. Acties Delete en Remove zijn onomkeerbaar.
- De JSON-editor corrigeert waarden. De editor hernoemt geen sleutels en wijzigt geen JSON-structuur.
- Bewerkingen van gesprekken wijzigen opgeslagen chatdatabaserecords of geëxporteerde JSON-bestanden.
- Een onterechte destructieve actie kan alleen worden teruggedraaid vanaf een back-up of kopie van de benchmark- of profielbestanden.