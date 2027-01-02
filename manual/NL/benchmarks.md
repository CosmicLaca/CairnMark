<a id="benchmark-workflow"></a>
# Benchmarkworkflow

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/benchmarks.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/benchmarks.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/benchmarks.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/benchmarks.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/benchmarks.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./benchmarks.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/benchmarks.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/benchmarks.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/benchmarks.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Benchmarkvraagsets worden opgeslagen als een gewoon JSON-bestand dat de gebruiker bezit. De workflow behandelt het maken van een set, het bladeren en bewerken ervan, het uitvoeren ervan op modellen, het scoren van de vastgelegde antwoorden en het vergelijken van de resultaten.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Benchmarkbrowser en voorbeeldweergave">

<hr>

<a id="contents"></a>
## Inhoud

1. [Overzicht](#1-overview)
2. [Een benchmark maken](#2-create-a-benchmark)
3. [Bestanden bladeren en bewerken](#3-browse-and-edit-files)
4. [Een benchmark uitvoeren](#4-run-a-benchmark)
5. [Automatische review (optioneel)](#5-auto-review-optional)
6. [Een benchmark evalueren](#6-evaluate-a-benchmark)
7. [Resultaten weergeven](#7-show-results)
8. [Bestandsindeling](#8-file-format)
9. [Huidige beperkingen](#9-current-limits)
10. [Problemen oplossen](#10-troubleshooting)

**Snel zoeken**

| Onderwerp | Onderdeel |
| --- | --- |
| Terms en antwoordtypen | [1.3](#13-key-terms) |
| Een vraagset genereren | [2.1](#21-steps) |
| Een verwacht antwoord of iteminstelling wijzigen | [3.3](#33-edit-an-item) |
| Een bestand op een model uitvoeren | [4.1](#41-steps) |
| Modelgebaseerde controle van een item | [5](#5-auto-review-optional) |
| De vastgelegde antwoorden scoren | [6.1](#61-steps) |
| Scoremethode per antwoord | [6.2](#62-how-each-answer-is-scored) |
| Markeringen "Needs review" | [6.3](#63-scores-and-review-marks) |
| Modellen vergelijken in grafieken of tabellen | [7](#7-show-results) |
| Effect van herhaalde runs en evaluaties | [1.5](#15-reruns-and-locks) |
| Ontbrekende bestanden | [10](#10-troubleshooting) |

---

<a id="1-overview"></a>
## 1. Overzicht

<a id="11-the-process-at-a-glance"></a>
### 1.1 Het proces in één oogopslag

| Stap | Pagina | Resultaat |
| --- | --- | --- |
| 1. Maken | **Create benchmark** | Een nieuw `.json`-bestand |
| 2. Bladeren en bewerken | **Run benchmark** | Voorbeeldweergave, bestandsgegevens, bewerkte iteminstellingen |
| 3. Uitvoeren | **Run benchmark** | Modelantwoorden en reactietijden worden in het bestand opgeslagen |
| 4. Review (optioneel) | **Run benchmark**, itemkop | Voorgestelde wijzigingen voor één item |
| 5. Evalueren | **Evaluate benchmark** | Scores worden toegevoegd aan de vastgelegde antwoorden |
| 6. Weergeven | **Show benchmarks** | Grafieken, tabellen en exports |

<a id="12-prerequisites"></a>
### 1.2 Vereisten

- Er is een provider ingesteld en minstens één model is ingeschakeld op **Setup models**. Voor het maken, uitvoeren, reviewen en evalueren is telkens één ingeschakeld model nodig.
- Het scoren van gedetailleerde `open`-antwoorden met sleutelpunten vereist het lokale embedding-model `Qwen3-Embedding-0.6B` ([6.2](#62-how-each-answer-is-scored)).

<a id="13-key-terms"></a>
### 1.3 Belangrijkste begrippen

| Term | Betekenis |
| --- | --- |
| **Item** | Eén vraag met het bijbehorende referentieantwoord en instellingen, binnen een onderwerp. |
| **Referentieantwoord** | Het gevalideerde juiste antwoord (het veld `response`). Dit wordt nooit naar het geteste model gestuurd. |
| **Geaccepteerde antwoorden** | Andere juiste schrijfwijzen van hetzelfde antwoord, zoals `x = 10` voor `10`. |
| **Antwoordtype** | `exact`: één juiste waarde of naam. `numeric`: een getal dat binnen een tolerantie mag afwijken. `open`: een uitleg met vele geldige formuleringen. `code`: een broncode-implementatie waarvan syntaxis en gedrag worden gecontroleerd. |
| **Numerieke tolerantie** | De toegestane afwijking van een numeriek antwoord, als fractie (`0.01` betekent 1%). Leeg betekent geen tolerantie. |
| **Sleutelpunten** | Korte beweringen die een goed `open`-antwoord moet dekken. Ze meten hoeveel van de verwachte inhoud een antwoord dekt. |
| **Score** | Een heel getal van `0` tot `100` dat bij evaluatie aan een modelantwoord wordt toegevoegd. |
| **Needs review** | Een onzekere score. Deze blijft bruikbaar en krijgt een markering voor handmatige controle ([6.3](#63-scores-and-review-marks)). |

<a id="14-where-files-are-kept"></a>
### 1.4 Waar bestanden worden bewaard

| Locatie | Inhoud |
| --- | --- |
| `Benchmark-prompts/` | Benchmark-`.json`-bestanden. Alleen deze map wordt gelezen, niet de submappen. |
| `Benchmark-prompts/logs/` | Optionele logboeken van creatie, runs en evaluaties. |
| `System-prompts/` | Bewerkbare promptsjablonen: `create_benchmark-SYSTEM.md` en `create_benchmark-USER.md`, `review_system.md` en `review_user.md`, `evaluate_benchmark-SYSTEM.md` en `evaluate_benchmark-USER.md`. |

<a id="15-reruns-and-locks"></a>
### 1.5 Opnieuw uitvoeren en vergrendelingen

| Actie | Wat er gebeurt |
| --- | --- |
| Een bestand opnieuw uitvoeren | Nieuwe antwoorden worden toegevoegd. Eerdere antwoorden blijven bestaan. |
| Opnieuw evalueren | Alleen antwoorden zonder `score` worden gescoord. Bestaande scores blijven behouden, ook een lege. |
| Een evaluatie afbreken | Al geschreven scores blijven bestaan. Een latere evaluatie gaat verder met de resterende antwoorden. |
| Een item automatisch reviewen | Niet beschikbaar zodra een antwoord in het item een score heeft of het item de review is doorstaan. |
| Een review toepassen | Slaat de reviewstatus op. Voorgestelde veldwijzigingen blijven alleen in de weergave tot de **Save** van het item ze wegschrijft. |
| Ditzelfde bestand opnieuw evalueren | Het vorige evaluatielogboek van dat bestand wordt vervangen. |

---

<a id="2-create-a-benchmark"></a>
## 2. Een benchmark maken

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Pagina Create benchmark">

<a id="21-steps"></a>
### 2.1 Stappen

De creatiepagina vraagt deze invoer, in de volgende volgorde:

1. Een bestaande categorie of een nieuwe.
2. Moeilijkheidsgraad: Easy, Normal of Hard.
3. Een ingeschakeld model.
4. De toegestane antwoordtypen, en of gedetailleerde `open`-antwoorden sleutelpunten mogen gebruiken.
5. Een of meer onderwerpen, elk met het aantal vraag-antwoordparen.
6. De systeem- en user-prompts. Wijzigingen gelden alleen voor de huidige creatie.
7. De zijbalk **Benchmark setup** ([2.2](#22-settings)).
8. Generatie van het bestand.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Pagina Create benchmark">

De voortgang volgt de onderwerpen terwijl het model schrijft. **Abort** in de voortgangsmelding stopt de creatie. Het nieuwe bestand wordt opgeslagen in `Benchmark-prompts/`, samen met de categorie, moeilijkheidsgraad, generatieprompt en het model.

<a id="22-settings"></a>
### 2.2 Instellingen

De zijbalk **Benchmark setup** rechts geldt alleen voor het maken van benchmarks, niet voor Chat of Run benchmark.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Pagina Create benchmark">

| Instelling | Effect |
| --- | --- |
| **Desired answer type** | Elke combinatie van `open`, `exact`, `numeric` en `code`, met minstens één geselecteerd. De gekozen typen worden gelijkmatig door het bestand verspreid. Een referentie die broncode is, wordt altijd als `code` opgeslagen. Alle vier staan aan bij het begin van elk bezoek. |
| **Allow detailed, long answers** | Beschikbaar bij `open`. Aan: open items kunnen sleutelpunten bevatten. Uit: open items hebben geen sleutelpunten. Staat standaard aan. |
| **Generation parameters** | Temperature, Top P, Top K en Min P. Elke poging gebruikt een nieuwe willekeurige seed. |
| **More variants** | Aan: elke poging kiest Temperature, Top P, Top K en Min P willekeurig uit bereiken ([hieronder](#random-parameter-ranges)). Uit: de ingevoerde waarden worden precies gebruikt. |
| **Similarity cutoff** | `0.1` tot `1.0`, standaard `0.8`. Een nieuw item dat te veel lijkt op een eerder item van hetzelfde onderwerp wordt opnieuw gegenereerd. Lagere waarden zijn strenger. Blijven drie pogingen boven de cutoff, dan wordt het minste lijkende kandidaat bewaard en gaat de generatie verder. |
| **Set more parameters** | Opent het dialoogvenster *Additional model parameters*. **Set** voegt de waarden toe aan creatieverzoeken. **Unset** verwijdert ze. |
| **Use LoRA** (llama.cpp) | Verschijnt wanneer het geselecteerde model opgeslagen LoRA-instellingen heeft. Aan: de opgeslagen scales worden gebruikt. Uit: de adapters blijven geladen met schaal `0`. |
| **Quick tool setting** | Selecteert de tools die het model tijdens het genereren mag gebruiken. Alleen tools die systeemwijd zijn ingeschakeld worden getoond. Een service kan als geheel of per tool worden geselecteerd. Staat standaard uit. |
| **Create log** | Schrijft elke requestpoging, respons en afgewezen kandidaat weg naar `Benchmark-prompts/logs/`, gegroepeerd per hoofdonderwerp. Een onderbroken creatie laat het logboek achter. |
| **Save setup** | Bewaart de generatieparameters, More variants en de bijbehorende bereiken, Similarity cutoff en de keuze voor Create log voor het volgende bezoek. |

Het geselecteerde model, de tools en de LoRA-keuze worden onthouden bij het aanmaken.

<a id="random-parameter-ranges"></a>
#### Willekeurige parameterbereiken

Het instellingenwiel naast **More variants** opent de bereikeditor.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Pagina Create benchmark">

- Standaardwaarden: Temperature `0,55–1,30`, Top P `0,75–1,00`, Top K `20–90`, Min P `0,00–0,12`.
- Grenswaarden: Temperature `0–2`, Top P en Min P `0–1`, Top K `0–200`. Het minimum mag het maximum niet overschrijden.
- **Save** in de editor past de bereiken alleen toe op de huidige pagina. **Save setup** bewaart ze voor het volgende bezoek. **Cancel** verwijdert de wijzigingen.

<a id="23-how-generation-works"></a>
### 2.3 Hoe generatie werkt

- Elk item is een onafhankelijk modelrequest. Er worden alleen de prompts verzonden, zonder gespreksgeschiedenis.
- Elk gegenereerd item wordt gecontroleerd vóór opslag. Er is een vraag en een referentieantwoord vereist. Lijstvelden moeten tekst bevatten. Numerieke items vereisen een tolerantie van `0,001` tot `0,05`, andere items geen. Ongeldige items worden opnieuw gegenereerd (tot vier pogingen) en vervangen, zodat het gevraagde aantal paren behouden blijft.
- Dubbele en lege geaccepteerde antwoorden worden verwijderd. Code-referenties worden opgeslagen als gewone broncode zonder Markdown-fences. Numerieke codetaken moeten een echte invoerwaarde bevatten.
- Tools worden alleen gebruikt wanneer ze in **Quick tool setting** zijn geselecteerd en door het globale toolbeleid worden toegestaan.

---

<a id="3-browse-and-edit-files"></a>
## 3. Bestanden bladeren en bewerken

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Benchmarkbrowser en voorbeeldweergave">

<a id="31-browse-and-preview"></a>
### 3.1 Bladeren en voorbeeldweergave

De pagina **Run benchmark** toont de `.json`-bestanden in `Benchmark-prompts/`. De categorie- en moeilijkheidsfilters gebruiken de gegevens die in elk bestand zijn opgeslagen.

- Een bestandskaart toont de provider en het model dat het bestand heeft gemaakt (`provider::model`).
- De hover-tooltip toont categorie, moeilijkheidsgraad, notities (indien beschikbaar), elk hoofdonderwerp met het aantal items en het totale aantal items.
- **View benchmark** opent een voorbeeldweergave van onderwerpen, vragen, referentieantwoorden en vastgelegde antwoorden. Er draait geen model.

<a id="32-edit-file-details"></a>
### 3.2 Bestandsgegevens bewerken

Bij selectie van een bestand kunnen de categorie, moeilijkheidsgraad, notities, generatieprompt en modelnaam worden bewerkt. Categorienamen zijn niet hoofdlettergevoelig. Een categorie die is aangemaakt voordat een bestand die gebruikte, wordt behouden.

<a id="33-edit-an-item"></a>
### 3.3 Een item bewerken

In de voorbeeldweergave toont elk item bewerkbare velden onder de vraag en het referentieantwoord. Alleen waarden zijn bewerkbaar. De vraag blijft ongewijzigd.

| Veld | Editor |
| --- | --- |
| `answer_type` | Keuze uit `open`, `exact`, `numeric` of `code` |
| `numeric_tolerance` | Een getal, of leeg |
| `accepted_answers` | Lijst met regels (regels toevoegen en verwijderen) |
| `key_points` | Lijst met regels (regels toevoegen en verwijderen) |

- **Save** schrijft de wijzigingen van het huidige item naar het bestand.
- **Reset** herstelt de waarden die het item had bij het laden.
- Niet-opgeslagen wijzigingen gaan verloren wanneer de voorbeeldweergave wordt gesloten of herladen.
- De teksteditor van het referentieantwoord slaat onmiddellijk op.

---

<a id="4-run-a-benchmark"></a>
## 4. Een benchmark uitvoeren

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Pagina Run benchmark">

<a id="41-steps"></a>
### 4.1 Stappen

De run volgt deze volgorde:

1. Er wordt een bestand geselecteerd en op **Create benchmark** geklikt. Ondanks het label opent de knop de runinstellingen voor het bestand.
2. In het linkerpaneel **Create benchmark setup** wordt een model gekozen. Alleen ingeschakelde modellen worden getoond.
3. De systeemprompt wordt nagekeken.
4. De zijbalk **Benchmark setup** rechts wordt aangepast.
5. Loggen is optioneel.
6. **Run benchmark** start de run.

De voortgangsmelding boven de instellingen toont het huidige item. **Abort** stopt de run.

**Create benchmark setup** (links) bevat het model en de prompt. **Benchmark setup** (rechts) bevat de generatieparameters en opties die alleen voor runs gelden.

<a id="42-run-settings"></a>
### 4.2 Runinstellingen

- De zijbalk bevat Temperature, Top P, Top K, Seed en Min P, met een schakelaar om de seed te randomiseren.
- **Save setup** bewaart deze waarden en de keuze voor **Create log** voor het volgende bezoek. Ze zijn los van de instellingen voor Chat en Create benchmark.
- **Set more parameters** biedt extra ondersteunde parameters voor modellen die die nodig hebben. **Set** voegt de waarden uit het dialoogvenster toe aan runverzoeken. **Unset** verwijdert ze.
- **Use LoRA** (llama.cpp) verschijnt wanneer het geselecteerde model opgeslagen LoRA-instellingen heeft. Aan: de opgeslagen adapter-scales worden voor de run gebruikt. Uit: de adapters blijven inactief. De instelling wordt met de pagina-instelling opgeslagen.
- **Quick tool setting** selecteert welke globaal ingeschakelde MCP-tools het model tijdens de run mag gebruiken. Een hele service of afzonderlijke tools kan worden geselecteerd. De selectie wordt met de pagina-instelling opgeslagen.
- **Create log** aan schrijft logboeken naar `Benchmark-prompts/logs/`.

<a id="43-what-is-sent-and-saved"></a>
### 4.3 Wat wordt verzonden en opgeslagen

- Elk request verzendt alleen de vraag van het item. Het referentieantwoord en alle andere velden blijven lokaal.
- Het antwoord van het model, de naam ervan en de reactietijd worden toegevoegd aan de antwoorden van het item. Een latere run voegt meer antwoorden toe en overschrijft eerdere antwoorden nooit.
- Alle andere inhoud van het bestand blijft behouden.

---

<a id="5-auto-review-optional"></a>
## 5. Automatische review (optioneel)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Pagina Run benchmark">

Automatische review controleert benchmarkvragen en referentiegegevens vóór evaluatie. Dit is beschikbaar in **View benchmark**, binnen een uitgeklapt onderwerp:

- **Auto review** in een itemkop controleert één vraag-antwoordpaar.
- **Auto review topic** in de onderwerpkop controleert elk in aanmerking komend item van het onderwerp.

Items met een modelantwoord-`score` zijn vergrendeld. Items die de review hebben doorstaan, worden overgeslagen. Een latere onderwerpreview controleert daarom alleen niet-gereviewde items en items met een openstaande aanbevolen wijziging.

<a id="51-settings"></a>
### 5.1 Instellingen

De wielknop opent **Auto review settings**.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Pagina Run benchmark">

| Instelling | Effect |
| --- | --- |
| **Review model** | Het model dat de review uitvoert. |
| **Auto review system prompt** | Bewerkbaar. **Reset to default** stelt de oorspronkelijke prompt weer in. |
| **Auto review user prompt** | Een bewerkbare voorbeeldweergave, ingevuld met het item (vraag, andere velden, categorie, onderwerp, moeilijkheidsgraad). Deze wordt niet opgeslagen. |
| **Set review generation parameters** | Parameters alleen voor reviews. |
| **Use LoRA** | Alleen zichtbaar wanneer het reviewmodel opgeslagen LoRA-instellingen heeft (zie chat.md, onderdeel 1.4). Standaard uit. De pictogramtooltip toont de opgeslagen namen en scales. LoRA is alleen van toepassing als het draaiende llama.cpp-model dit ondersteunt. |

**Save settings** bewaart het reviewmodel, de systeemprompt, de parameters en de LoRA-keuze. Itemreview en onderwerpreview delen deze instellingen. Het wiel in beide koppen opent dezelfde instellingen.

<a id="52-the-review-result"></a>
### 5.2 Het theresultaat

Automatische review opent **Check the review**.

1. **Abort** stopt de review terwijl het model reageert.
2. Een voltooide review toont een korte uitleg en de voorgestelde wijziging als diff met regelnummers.
3. Het requestpictogram toont het verzonden request. Dit wordt niet opgeslagen.
4. **Edit**, **Save** en **Cancel** wijzigen het voorstel alleen binnen het dialoogvenster.
5. **Apply** werkt het item in de weergave bij, inclusief het referentieantwoord. Het schrijft het bestand niet.
6. **Cancel** sluit het dialoogvenster zonder wijzigingen.

Opslaan gebeurt in twee stappen. Na **Apply** schrijft de **Save**-knop van het item de wijzigingen naar het bestand ([3.3](#33-edit-an-item)).

- **Save** schrijft het getoonde voorstel en markeert het item als geslaagd.
- **Reset** verwijdert het getoonde voorstel en stelt de laatst uit het bestand gelezen waarden weer in. Het reviewadvies blijft bestaan.
- Het sluiten of herladen van de voorbeeldweergave verwijdert een voorstel dat is toegepast maar niet opgeslagen.

Een mislukte review toont de fout en schakelt **Apply** uit. De debugknop (oog) toont de ruwe respons.

<a id="53-review-a-complete-topic"></a>
### 5.3 Een volledig onderwerp reviewen

1. Het onderwerp-accordeon opent, en het instellingenwiel ervan wijzigt zo nodig de gedeelde reviewinstellingen.
2. **Auto review topic** start de review.
3. Elk resultaat verschijnt in het bestaande reviewdialoogvenster. Het voorstel wordt toegepast op de zichtbare velden van dat item, gevolgd door een korte pauze voor het volgende item.
4. Een voltooid onderwerp sluit het dialoogvenster automatisch. Rode items blijven op de pagina staan voor afzonderlijke **Save** of **Reset**.

Tijdens de run zijn de pagina en zijbalk vergrendeld. **Abort** stopt de resterende items en laat het dialoogvenster open staan om het laatste resultaat te bekijken.

Onderwerpreview slaat voorgestelde referentievelden nooit op. Het registreert alleen de reviewstatus in de JSON. Elke voorgestelde inhoudelijke wijziging blijft een niet-opgeslagen bewerking tot de **Save** van het item.

<a id="54-status-lights"></a>
### 5.4 Statuslampjes

| Lampje | Betekenis | Vereiste actie |
| --- | --- | --- |
| Grijs | Het item heeft geen reviewstatus. | Itemreview of onderwerpreview. |
| Rood | De reviewer beveelt een wijziging aan. | Het zichtbare voorstel bekijken, daarna **Save** of **Reset** op het item. |
| Groen | De review is geslaagd, of de aanbevolen correctie is opgeslagen. | Geen. |

---

<a id="6-evaluate-a-benchmark"></a>
## 6. Een benchmark evalueren

De pagina **Evaluate benchmark** voegt scores toe aan de vastgelegde antwoorden.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Pagina Run benchmark">

<a id="61-steps"></a>
### 6.1 Stappen

De evaluatie volgt deze volgorde:

1. Er wordt een bestand geselecteerd. De tooltip toont de categorie, moeilijkheidsgraad, notities en itemaantallen.
2. **Evaluate benchmark** opent de instellingen.
3. Er wordt een taalmodel gekozen voor taalmodelvergelijkingen.
4. Er wordt een lokaal embedding-model gekozen wanneer het bestand korte proza-`open`-items met sleutelpunten bevat. Het model heeft een ingebouwde kalibratie nodig. Het oorspronkelijk gekalibreerde model is `Qwen3-Embedding-0.6B`.
5. De systeem- en user-prompts worden nagekeken onder **Prompt customization**. Wijzigingen gelden voor de evaluatieverzoeken.
6. De **Evaluation setup** rechts (generatieparameters en **Create log**) wordt aangepast en optioneel opgeslagen.
7. De evaluatie start.

Evaluatie-instellingen zijn los van de instellingen voor Chat, Create benchmark en Run benchmark. De voortgangsmelding toont het huidige onderwerp, item en antwoord, en biedt **Abort** aan.

De instellingen voor het evaluatiemodel bevatten dezelfde **Use LoRA**- en **Quick tool setting**-bedieningselementen als Create benchmark: opgeslagen LoRA-adapter-scales (llama.cpp, indien beschikbaar) en een selectie van globaal ingeschakelde MCP-tools. Deze keuzes worden met de Evaluation setup opgeslagen en gelden alleen voor deze pagina.

<a id="62-how-each-answer-is-scored"></a>
### 6.2 Hoe elk antwoord wordt gescoord

Elk antwoord wordt gescoord met één methode. De methode hangt af van het itemtype, de sleutelpunten en tolerantie, de inhoud en de antwoordlengte. Antwoorden van hetzelfde item kunnen verschillende methoden gebruiken.

| Item | Scoremethode |
| --- | --- |
| `exact`, geen tolerantie | **Tekstvergelijking:** genormaliseerde en gestructureerde matching, matching van korte antwoorden binnen een langere tekst, en tekstgelijkheid |
| `exact` met tolerantie, of `numeric` | **Getalscore** met eenheden en tolerantie (een lege `numeric`-tolerantie telt als nul) |
| `open`, kort gestructureerd resultaat | **Gesorteerde vergelijking:** elke vereiste output krijgt proportionele credit, bijvoorbeeld `50` voor één van twee outputs |
| `open`, kort proza met sleutelpunten | **Embeddingvergelijking:** het lokale model meet hoe goed de sleutelpunten en aanvaardbare referenties gedekt zijn |
| `open`, lang proza | **Taalmodelvergelijking:** het model beoordeelt de betekenis ten opzichte van alle referentiebronnen |
| `open`, codetaak | **Taalmodel-code-evaluatie:** syntaxis en gevraagd gedrag |
| `code`, Python | **Syntaxiscontrole, daarna taalmodel:** ongeldige Python krijgt score `0`. Geldige code wordt daarna beoordeeld op het gevraagde gedrag |
| `code`, andere talen | **Taalmodel-code-evaluatie** zonder de syntaxiscontrole |
| Elke andere combinatie | Blijft ongescoord |

- Een delingspuntje binnen een formule blijft onderdeel van de formule.
- Tekstgelijkheid helpt bij formuleringen- en formulevarianten. Het beslist niet over numerieke juistheid, omdat een numeriek fout antwoord er als tekst vergelijkbaar kan uitzien.
- Geldige Python-syntaxis bewijst niet dat code werkt, dus een syntaxiscontrole alleen kan geen `100` geven.
- Code in Markdown-fences wordt binnen de fences gelezen. Een `exact`-item waarvan het verzoek en de referentie duidelijk Python-code vereisen, krijgt dezelfde syntaxiscontrole. Geen ander item wordt als code behandeld.

**Embeddingvergelijking in detail**

- Het model draait op de lokale computer. Evaluatie downloadt niets en voert niets op afstand uit.
- Elk sleutelpunt en elke aanvaardbare referentie wordt vergeleken met het antwoord. Categorie en vraag dienen als gedeelde context aan beide kanten.
- Dekking van sleutelpunten, gelijkheid met de beste aanvaardbare referentie en woordoverlap worden gecombineerd. Ontbrekende getallen, acroniemen of namen uit de sleutelpunten begrenzen de score.
- Een directe negatie-omkering tussen overlappende beweringen krijgt score `0`. Onverwante gebruiken van een negatiewoord maken het antwoord niet ongeldig.
- Zonder echte onderbouwing voor een sleutelpunt is de score `0` wanneer er geen woorden overlappen, en in het andere geval maximaal `40` (needs review). Zwakke of tegenstrijdige dekking houdt zijn score aan en wordt gemarkeerd als needs review.
- Elk ondersteund model heeft zijn eigen ingebouwde kalibratie. Onbekende modellen worden geweigerd.
- Als het model niet kan laden of draaien, valt scoren terug tot alleen woordoverlap. Scores van `25` tot `75` moeten dan worden nagekeken.

<a id="63-scores-and-review-marks"></a>
### 6.3 Scores en reviewmarkeringen

**Scores**

- Scores zijn hele getallen van `0` tot `100`. Een exacte match geeft doorgaans `100`, een duidelijke mismatch `0`, en tekstgelijkheid kan een tussenwaarde geven.
- Code: volledig werkende code geeft `100`, ongebruikbare code of een centraal gebrek `0`, en gedeeltelijk werkende code kan een tussenliggende score krijgen. Stijl en niet-gevraagde extra's verlagen een werkende oplossing niet.
- Antwoorden die alleen verschillen in omliggende whitespace, herhaalde whitespace, regeleinden of hoofdletters (in proza) ontvangen binnen een item dezelfde score.
- Een lange uitleg die het korte exacte antwoord bevat, houdt zijn matchscore aan en wordt gemarkeerd als needs review, omdat de extra beweringen niet automatisch geverifieerd kunnen worden.
- Als elk antwoord van een item `0` scoorde in de automatische controles, controleert het taalmodel het hele item opnieuw. Positieve resultaten vervangen de nullen.
- Referentieantwoord, geaccepteerde antwoorden en sleutelpunten worden samen gebruikt. Referentieantwoorden en geaccepteerde antwoorden zijn geldige alternatieven. Sleutelpunten beschrijven de inhoud van een goed antwoord.

**Needs review**

Een needs-review-antwoord houdt zijn numerieke score. De markering maakt handmatige controle en filteren in de resultaten mogelijk ([7](#7-show-results)). Mogelijke redenen:

| Reviewreden | Betekenis |
| --- | --- |
| `reference_conflict` | Het referentieantwoord, de geaccepteerde antwoorden of de sleutelpunten lijken elkaar of de feiten te tegenspreken. Het antwoord wordt alsnog gescoord. Een defecte referentie alleen kan een juist antwoord niet in een nul veranderen. |
| `invalid_evidence_quote` | Een citaat dat het taalmodel ter onderbouwing van zijn score gaf, is niet in het antwoord aangetroffen. De score blijft behouden. |
| `expanded_exact_answer` | Een lange uitleg bevat het korte exacte antwoord. |
| `unmatched_key_point_coverage` | Embedding-scoring vond zwakke of onduidelijke dekking van sleutelpunten. |
| `semantic_lexical_disagreement` | Bij embedding-scoring wijzen semantische gelijkheid en woordoverlap in verschillende richtingen. |

**Wat wordt verzonden**

- Een taalmodelrequest bevat één item en één antwoord. Items worden nooit gecombineerd.
- Elk item met sleutelpunten ontvangt ook één aparte referentiecontrole, zonder modelantwoorden.
- Referentiegegevens worden alleen voor vergelijking gebruikt en nooit naar het geteste model gestuurd. Bij een extern taalmodel voor evaluatie worden de referentiegegevens en het antwoord naar die service gestuurd.
- De prompts die in de instellingen worden getoond, zijn de gebruikte prompts. Opgeslagen wijzigingen zijn onderdeel van de evaluatieconfiguratie.

**Wat wordt opgeslagen**

- `score`, `evaluation_status` en `scoring_method` worden toegevoegd aan elk antwoord in het bestand. Reviewantwoorden krijgen ook `review_reason`.
- Extra details (versie van de methode, identiteit van de evaluator, betrouwbaarheid, controles) worden bewaard in het evaluatielogboek. Het opnieuw evalueren van een bestand vervangt het vorige logboek.
- Tijdelijke modelstoringen worden automatisch opnieuw geprobeerd, tot driemaal.

**Bescherming tegen herhaling**

Een antwoord met een `score` wordt overgeslagen, ook een lege score. Dit voorkomt dubbel scoren. Dergelijke antwoorden opnieuw scoren vereist dat de score handmatig uit het bestand wordt verwijderd.

---

<a id="7-show-results"></a>
## 7. Resultaten weergeven

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Pagina Run benchmark">

**Show benchmarks** toont de bestanden die geëvalueerde antwoorden bevatten. Een geselecteerd bestand wordt per model vergeleken op score en reactietijd.

<a id="71-controls"></a>
### 7.1 Bedieningselementen

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Pagina Run benchmark">

| Bedieningselement | Wat het doet |
| --- | --- |
| **Chart type** | Staafdiagram, horizontale staaf, lijn, spreidingsdiagram, bubbeldiagram, radardiagram, ringdiagram, gemengd, gestapeld, standaardtabel of Fancy table. |
| **Table** | Een compacte modeloverzichtssamenvatting met hetzelfde actieve bereik, dezelfde metrics, aggregatie en filters als de grafieken. |
| **Fancy table** | Een vergelijkingsmatrix per taak en model. Cellen gebruiken scorekleuren en tonen de score, een antwoordvoorbeeld, reactietijd of snelheid, evaluatiestatus en scoremethode. Gemiddelde- of mediaanresultaten verschijnen boven en onder de taakrijen. |
| **Results scope** | Categorieoverzicht, één of meer onderwerpen, of beide. Overzichtswaarden blijven visueel onderscheiden van onderwerpwaarden. |
| **Answer types** | Bevat alleen `exact`, `numeric`, `open` of `code`-items. Typen die in het bestand ontbreken, zijn uitgegrijsd. |
| **Method** | Filtert op de vastgelegde scoremethode. Modelgebaseerde methoden gebruiken compacte labels zoals **LLM**, **Embedding** en **AST + LLM** (de Python-syntaxiscontrole plus het taalmodel). De tooltip toont de modelnaam. Alleen methoden die in het bestand aanwezig zijn, worden getoond. |
| **Evaluation status** | Toont antwoorden met een of meer evaluatiestatussen, zoals **Scored** of **Needs review**. Alleen statussen die in het geselecteerde bestand aanwezig zijn, worden getoond. |
| **Score banding** | Rondt de getoonde percentages af op banden: **None** (exacte waarden), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** of **Halves**. Er is één modus actief. Banding verandert alleen de weergave. Scores in het bestand blijven ongewijzigd. |
| **Merge** | Terwijl de resultaten van een benchmark open zijn, tonen andere bestanden van dezelfde collectie een **Merge**-schakelaar. Aan: de resultaten van dat bestand voegen zich bij de huidige grafiek- en tabelweergave. Meerdere bestanden van dezelfde collectie kunnen worden samengevoegd. De weergave werkt direct bij wanneer een merge wordt in- of uitgeschakeld. Samengevoegde resultaten worden niet opgeslagen als nieuw bestand. Wanneer samengevoegde bestanden verschillende moeilijkheidsgraden gebruiken, verschijnt er een **Difficulty**-filter voor de gecombineerde resultaten. |
| **Quality / Speed** | Quality toont scores. Speed toont als relatief percentage (`%`, snelste resultaat = `100%`) of als tokens per seconde (`t/sec`), geselecteerd met de kleine schakelaar naast **Speed**. Eén van beide of beide kan worden getoond. De geselecteerde modus `%` / `t/sec` wordt onthouden voor de volgende geopende resultatenweergave. |
| **Speed weight** | Het kleine getal onder **Speed** stelt in hoeveel snelheid meetelt in het gecombineerde resultaat Quality + Speed. `100` is de normale balans. Lagere waarden verminderen de invloed van snelheid. `0` verwijdert snelheid uit de gecombineerde rangschikking, zodat een snel maar van mindere kwaliteit model niet betere antwoorden overtreft. De waarde wordt onthouden voor de volgende geopende benchmarkweergave. |
| **Average / Median** | Selecteert de aggregatie. De tabel gebruikt hetzelfde bereik, dezelfde metrics en dezelfde aggregatie als de grafieken. |

---

| Standaardtabelweergave                                                          | Fancy table-weergave                                                         | Grafiekweergave                                                         |
|----------------------------------------------------------------------------|--------------------------------------------------------------------------|--------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Tabel standaard"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Tabel fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Grafiek"> |

---

**Filterklikken.** Een normale klik schakelt waarden in **Results scope**, **Answer types**, **Method** en **Evaluation status**. **Ctrl+click** maakt de geklikte waarde de enige actieve in de groep. Elke groep houdt minstens één geselecteerde waarde. Filters gelden voor grafieken, tabellen, exports en zowel quality- als speedgegevens.

**Tabellen lezen.** In de standaardtabel zijn quality-winnaars vet donkerrood en speed-winnaars vet donkerblauw. Best waarden in de overzichtskolom zijn onderstreept. In de **Fancy table** is elke rij één benchmarktaak en heeft elk model zijn eigen kolom. Bij hoveren over een taak of antwoordvoorbeeld wordt de volledige inhoud getoond. De voorbeeldweergave wordt alleen op het scherm ingekort. Exports bevatten de volledige oorspronkelijke vraag en het modelantwoord.

<a id="72-export"></a>
### 7.2 Export

Exports gebruiken de huidige onderwerpen, samenvatting, metrics en aggregatie.

| Indeling | Resultaat |
| --- | --- |
| **SVG** | De grafiek als vectorafbeelding met bewerkbare tekst, in de getoonde grootte en lay-out |
| **JPG** | Een afbeelding van 2048 pixels breed in de beeldverhouding van de grafiek |
| **PDF**, **DOC**, **XLS**, **MD** | De gegevens van de grafiek als tabel, zonder eerst naar een tabelweergave te schakelen. Fancy-table PDF- en DOC-exports behouden de scorekleuren en visuele hiërarchie op liggende A4-pagina's. DOC gebruikt het breed compatibele RTF-indeling. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Pagina Run benchmark">

Grafiekexports heten naar het geselecteerde bestand. Exports uit de zichtbare tabel behouden hun tablespecifieke naam. Tabelexports bevatten de volledige vraag- en antwoordtekst, zelfs wanneer de browsweergave een kortere voorbeeldweergave toont.

---

<a id="8-file-format"></a>
## 8. Bestandsindeling

Een benchmarkbestand is een `.json`-bestand rechtstreeks in `Benchmark-prompts/` geplaatst. Het somt onderwerpen op. Elk onderwerp bevat zijn items. Elk item gebruikt deze velden:

| Veld | Vereist | Betekenis |
| --- | --- | --- |
| `request` | ja | De vraag die aan het geteste model wordt getoond |
| `response` | ja | Het gevalideerde referentieantwoord |
| `accepted_answers` | nee | Equivalent correcte antwoorden |
| `answer_type` | aanbevolen | `open`, `exact`, `numeric` of `code` |
| `numeric_tolerance` | numerieke items | Toegestane afwijking, of leeg |
| `key_points` | gedetailleerde `open`-items | Beweringen die het antwoord moet dekken, of leeg |
| `answers` | toegevoegd door Run | De vastgelegde antwoorden (zie hieronder) |

Velden die niet van toepassing zijn op een item blijven in het bestand staan met een lege waarde.

Elk vastgelegd antwoord bevat `model_name`, `model_answer` en `response_time`. Evaluatie voegt `score`, `evaluation_status` en `scoring_method` toe, plus `review_reason` voor needs-review-antwoorden.

Inhoud uit bestanden en modellen wordt als platte tekst getoond en kan niets uitvoeren in de browser.

---

<a id="9-current-limits"></a>
## 9. Huidige beperkingen

- Sleutelpuntenscore met het embedding-model vereist een gekalibreerd lokaal model. Tegenstrijdigheden worden alleen gedetecteerd als directe negatie-omkeringen.
- Onbekende embedding-modellen worden geweigerd.
- Niet beschikbaar: handmatige afhandeling van needs-review-scores, een geschiedenis van eerdere benchmarkresultaten en accounts.

---

<a id="10-troubleshooting"></a>
## 10. Probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| Een bestand ontbreekt in de lijst | Controleer de `.json`-extensie, of het bestand rechtstreeks in `Benchmark-prompts/` staat, en de JSON-syntaxis. Laad daarna de pagina opnieuw. |
| Reviewwijzigingen zijn verdwenen na het heropenen van het bestand | **Apply** schrijft het bestand niet. De **Save** van het item doet dat wel ([5.2](#52-the-review-result)). |
| Bewerkte itemvelden zijn verdwenen | Niet-opgeslagen wijzigingen gaan verloren wanneer de voorbeeldweergave wordt gesloten of herladen. **Save** moet eerst gebeuren ([3.3](#33-edit-an-item)). |
| **Apply** is uitgeschakeld | De review is mislukt. De debugknop (oog) toont de ruwe respons. |
| **Auto review** is uitgeschakeld voor één item | Het item heeft een score of een groene status **Review passed**. Geëvalueerde of geslaagde referentieantwoorden zijn vergrendeld tegen een nieuwe automatische review. |
| **Use LoRA** ontbreekt | Het geselecteerde model heeft geen opgeslagen LoRA-instellingen. Deze worden ingesteld in de chat (zie chat.md, onderdeel 1.4). |
| Evaluatie slaat een antwoord over | Elke bestaande `score` telt als verwerkt, ook een lege. |
| Een item blijft ongescoord | De combinatie van antwoordtype, sleutelpunten en tolerantie wordt niet ondersteund ([6.2](#62-how-each-answer-is-scored)). De waarden worden bewerkt in [3.3](#33-edit-an-item). |
| Sleutelpuntenscore meldt een niet-gekalibreerd model | `Qwen3-Embedding-0.6B` is het gekalibreerde model. Kalibratie kan niet worden gedeeld tussen embedding-modellen. |
| Evaluatie stopt na **Abort** | Verwacht gedrag. Al geschreven scores blijven in het bestand, en een latere evaluatie gaat verder met de rest. |
| Een bestand ontbreekt bij **Show benchmarks** | Alleen bestanden met geëvalueerde antwoorden worden getoond. Er moet eerst een evaluatie hebben plaatsgevonden. |
| Een filterknop is uitgegrijsd | Het antwoordtype komt niet voor in het geselecteerde bestand. Status- en methodeknoppen verschijnen alleen wanneer hun waarden in het bestand voorkomen. |