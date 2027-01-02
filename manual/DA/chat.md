# Chat-arbejdsområde

---

| <a href="../chat.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/chat.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/chat.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/chat.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/chat.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/chat.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/chat.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/chat.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="chat.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/chat.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Hjemmesiden er chat-arbejdsområdet. Den indeholder modelvælgeren, systemprompt, genereringskontroller, vedhæftninger, chatfaner, gemte samtaler, søgning og MCP-værktøjer.

<img src="../chat/chat-main.jpg" width="82%" alt="CairnMark-hjemmeside med chat-arbejdsområdet, modelvælgeren og komposeringsfeltet">

## Indholdsfortegnelse

1. [Kom i gang](#1-getting-started)
2. [Genereringskontroller](#2-generation-controls)
3. [Samtaler](#3-conversations)
4. [Svar](#4-replies)
5. [Vedhæftninger](#5-attachments)
6. [MCP-værktøjer](#6-mcp-tools)
7. [Søgning og tags](#7-search-and-tags)
8. [Fejlfinding](#8-troubleshooting)

**Hurtig opslag**

| Emne | Afsnit |
| --- | --- |
| Modelvalg efter evne, hastighed eller kvalitet | [1.2](#12-model-list-filters) |
| LoRA-adaptere | [1.4](#14-lora-adapters-llamacpp) |
| Spekulativ decoding | [1.5](#15-speculative-decoding-llamacpp) |
| Begrænsning af kontekststørrelse | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Separate indstillinger pr. chat | [3.2](#32-per-tab-setup) |
| Sammenligning af modeller på ét prompt | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Trusdetektion af svar | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Findning af gamle beskeder | [7](#7-search-and-tags) |
| Sikkerhedskopiering og overførsel af chats | [3.6](#36-save-load-import-and-export) |
| Stavekontrol af tekst-/Markdown-vedhæftninger | [5.2](#52-grammar-check-languagetool) |
| Begrænsning af de værktøjer, der tilbydes en model | [6](#6-mcp-tools) |
| Genbrugelige opgaveinstruktioner (skills) | [2.4](#24-skills) |
| Svarform, tone eller sprog | [2.5](#25-style-and-language) |
| Tabeleksport eller diagramvisning | [4.2](#42-table-export-and-chart-view) |

---

## 1. Kom i gang

### 1.1 Første besked

En besked kræver en aktiveret model. Udbydere og modeller aktiveres på **[Setup models](model-setup.md)**. Modellen vælges under **Active model for the chat**. Systemprompt og genereringsindstillinger er valgfrie. **Send** indsender beskeden.

Hver assistent-boble viser udbyder, model, svartid, tokenantal og anmodningskroppen (**Show API request body**). **Use this model** vælger boblens model igen, hvis den stadig er tilgængelig.

<img src="../chat/dialog-01.jpg" width="82%" alt="Chatsamtale med detaljer om assistentsvaret">

### 1.2 Filtre i modellisten

Udbyderknapper over vælgeren begrænser listen til én udbyder. Ikonrækken nedenfor filtrerer efter evne, hastighed og kvalitet. Et ikon bliver grønt, når dets filter er tændt, og gråt, når det er slukket.

| Filter | Niveauer | Logik |
| --- | --- | --- |
| Evne | billede, video, lyd, værktøjer, ræsonnement, spekulativ decoding | **OG**: billede + spekulativ decoding viser kun modeller med begge |
| Hastighed | fem niveauer (4.5) | **ELLER**: ingen valg eller alle fem valgt slår filteret fra |
| Kvalitet | glad ansigt over 4, neutralt ansigt 3 til 4, trist ansigt under 3 (4.6) | **ELLER**: modeller uden kvalitetsværdi skjules, mens et ikon er tændt. Alle tre ikoner viser alle modeller med en kvalitetsværdi. Intet valg slår filteret fra |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Modelliste filtreret efter udbyder-, evne-, hastigheds- og kvalitetsikoner">

Udbyder, evne, hastighed, kvalitet og navnesøgning kombineres med **OG**. Resultatet kan være tomt.

### 1.3 Gemt opsætning

**Save setup** gemmer den valgte model, systemprompt, temperatur, top p, top k, min p, seed og grænsen for seneste beskeder. Modalen for yderligere parametre er undtaget.

<img src="../chat/chat-setup.jpg" width="30%" alt="Knappen Save setup og gemte formularværdier">

### 1.4 LoRA-adaptere (llama.cpp)

**LoRA setup** under modelvælgeren administrerer LoRA-adaptere for den valgte llama.cpp-model.

<img src="../chat/chat-lora.jpg" width="40%" alt="Chatkontroller: streaming-, ræsonnement-, kontekst- og komprimeringsmuligheder">

| Handling | Adfærd |
| --- | --- |
| Open | Kontrollerer, om modellen leverer LoRA-data. Uden LoRA-data viser modalen en besked. |
| Load | Anvender modellens gemte LoRA-indstillinger. Uden gemte indstillinger vises de adaptere, der i øjeblikket er indlæst i llama.cpp. |
| Reload LoRA list | Læser adapterlisten igen fra llama.cpp og erstatter listen i modalen. |
| Adapterrække | Til/Fra-kontakt og `scale` (trin `0,1`). Fra sætter scale til `0` og deaktiverer inputfeltet. Til aktiverer inputfeltet med scale `1` som standard. |
| Save LoRA setting | Gemmer kontakter og scales pr. model. |

En chat-anmodning omfatter LoRA-indstillingerne, når modellen har LoRA aktiveret, og gemte indstillinger findes. Aktiverede adaptere bruger deres gemte scale, deaktiverede adaptere bruger `0`.

Et svar viser et LoRA-ikon ved siden af anmodningskroppens ikon, når en brugt scale er over `0`. Værktøjstippen opregner navne og scales. LoRA setup-rammen viser det samme ikon, når gemte indstillinger findes.

### 1.5 Spekulativ decoding (llama.cpp)

Spekulativ decoding accelererer genereringen. En draft-mekanisme foreslår flere tokens, og hovedmodellen beholder de accepterede. CairnMark genkender konfigureret **MTP** (herunder integreret MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** og **n-gram**-spekulation. Alle mekanismer deler ét evneikon. Dets værktøjstip nævner den registrerede mekanisme.

Når **Set more parameters** åbnes for en lokal llama.cpp-model, registreres og gemmes dens spekulativ decoding-support. Det gemte resultat, herunder "unsupported", genbruges ved senere åbninger. Efter en ændring af llama.cpp-opstartsconfigurationsfilen gentages registreringen af **Delete from local DB** efterfulgt af genåbning af modalen.

<img src="../chat/model-params.jpg" width="80%" alt="Chatkontroller: streaming-, ræsonnement-, kontekst- og komprimeringsmuligheder">

Ikonet vises ved siden af understøttede modeller, i overskriften **Additional model parameters** og som filter under chat-modelvælgeren. Filteret viser kun modeller med registreret support. Ikonet viser, at den indlæste model er konfigureret til spekulation. Det viser ikke, at et bestemt svar accepterede draft-tokens.

En assistent-boble viser ikonet, når dens svar brugte spekulation. Værktøjstippen giver mekanismens navn og de detaljer, llama.cpp rapporterer: antal draft-tokens, antal accepterede tokens og acceptprocent.

Nogle draft-modeller virker kun med en bestemt basismodel eller LoRA. Kun dokumenterede kombinationer er kompatible. En parret LoRA og MTP indlæses i samme llama.cpp-preset med den anbefalede LoRA-scale. Draft-modellen er fastlagt, når modelinstansen starter. LoRA-scales kan ændres pr. anmodning.

llama.cpp kan automatisk hente en `mtp-*.gguf`-sidecar, der er gemt ved siden af hovedmodellen, selv når den aktive preset ikke nævner den. Separate spekulative og ikke-spekulative konfigurationer kræver, at sidecars gemmes uden for hovedmodellens mappe og kun refereres fra den spekulative preset. Spekulation kan ikke pålideligt slås fra for en enkelt anmodning. En garantert ikke-spekulativ kørsel kræver en llama.cpp-konfiguration, der startes uden draft-mekanismen.

### 1.6 Kontekst og parametre pr. llama.cpp-preset

En llama.cpp-models kontekststørrelse afhænger af den aktive opstartspreset (hukommelse, GPU, cache eller spekulative indstillinger). CairnMark gemmer kontekst og modelparametre separat for hver preset.

**Set more parameters** læser og gemmer den aktuelle kontekststørrelse og parametre for den valgte lokale model. Modelmærket viser den gemte kontekst for den aktive preset. Infoikonet ved preset-id'et viser preset-detaljerne.

En anden preset tæller som en anden opsætning. Kontekstmåleren viser derefter en ukendt kontekst, og **Set more parameters**-indikatoren bliver rød, indtil parametrene læses igen for den pågældende preset.

I chat-modellisten markerer en rød prik og en varm baggrund modeller, hvis parametre ikke er læst for den aktuelle preset. Markeringen forsvinder efter læsning.

En model, som llama.cpp ikke kan indlæse med den aktuelle preset, markeres som utilgængelig i modellisten. Den lille oplåsningsknap ved siden af modellen fjerner markeringen. Parametrene læses herefter igen.

---

## 2. Genereringskontroller

<img src="../chat/chat-controls.jpg" width="80%" alt="Chatkontroller: streaming-, ræsonnement-, kontekst- og komprimeringsmuligheder">

### 2.1 Streaming, cache, vægte, trusdetektion og afbrydelse

| Kontrol | Virkning |
| --- | --- |
| **Stream responses** | Gengiver svaret som Markdown, mens det genereres. Fra: en indlæsningsboble viser tegnfremgang. Gemmes ved afsendelse. |
| **Cache** | Promptcaching. Til: samtalens uændrede begyndelse genbruges, så opfølgninger normalt starter hurtigere. Fra: hver anmodning behandles fra bunden, hvilket giver sammenlignelige tider. |
| **Weights** | Prioriterer den aktuelle anmodning og nyere kontekst frem for ældre ture. Relevant for chats med flere brugeranmodninger. Fra (standard): historikken sendes uvejet. Den globale indstilling gemmes ved afsendelse. |
| **Thr. Det.** | Trusler og skjult malware i modelsvaret. Tændt som standard. Fra returnerer ufiltrerede svar, for eksempel til sikkerhedsforskning. |
| **Abort** | Stopper den aktive anmodning og fjerner den ubesvarede sidste besked. Fuldførte assistentmeddelelser bevares. |

Den røde **Thr. Det.**-kontakt sidder ved siden af **Cache**, adskilt fra de andre kontroller af en lodret linje. Dets indstilling gemmes pr. model ved **Send**. En ændring af kontakten uden afsendelse gemmes ikke. Ved valg af en anden model indlæses modellens gemte indstilling, eller **On**, hvis ingen findes.

Den gemte indstilling gælder for modellen i hele CairnMark: chat, oprettelse af benchmarks, benchmarkkørsler og andre arbejdsgange med modelsvaret. Sider uden kontakten viser et skjoldemærke nær modelvælgeren. Et afkrydset skjold betyder, at detektion er tændt; et overstreget skjold betyder slukket. Detektion reducerer risikoen fra mistænkt svarindhold. Den identificerer ikke ethvert ondsindet svar.

### 2.2 Ræsonnement

For llama.cpp-modeller, der understøtter ræsonnementsindsats, vises en **Reasoning**-kontakt ved siden af **Stream responses**. Til: et af modellens niveauer (for eksempel **low**, **medium**, **xhigh**) kan vælges. Fra: tænkning er deaktiveret for anmodningen. Kontakten er slukket efter hver sideindlæsning.

Ræsonnementsindsats styrer skjult tænkning. Svarlængden begrænses med en parameter for maksimale tokens.

### 2.3 Kontekst og komprimering

Kontekstmåleren estimerer input- og output-tokens i forhold til modellens kontekststørrelse. For en lokal llama.cpp-model gemmes størrelsen pr. opstartspreset (1.6).

- **Prev. messages** beholder det angivne antal seneste bruger/assistent-par. **Send all previous** fjerner grænsen.
- **Compact** opsummerer samtalen med modellen. Opsummeringen bliver det nye udgangspunkt. Automatisk komprimering køres ved en valgt procentdel, når kontekststørrelsen er kendt. Promptene redigeres i `System-prompts/compress_system.md` og `compress_user.md`.
- Papirkurvsikonet på en opsummeringsboble sletter opsummeringen. De tidligere beskeder bliver aktiv kontekst igen, og begge målere beregnes på ny med den aktuelle **Prev. messages**-værdi.

### 2.4 Skills

Skills er genbrugelige instruktionsmængder, som kan tændes for en anmodning. Når en skill er valgt, anvender CairnMark dens instruktioner på beskeden, så modellen følger den opgavestil uden at skulle gentage det samme prompt hver gang.

- **App. Skills** indeholder indbyggede skills, der følger med CairnMark.
- **User Skills** indeholder dine egne skills. Denne vælger vises, når der mindst findes en egnet skill.
- Åbn en skill-vælger, og klik på en skill for at tænde eller slukke den. **All skills** skifter hele listen. Der kan vælges mere end én skill.
- Valgte skills forbliver valgt til de næste beskeder, indtil de slukkes.

**Tilføj en egnet user skill**

1. Opret en mappe til skillen i mappen `Skills`.
2. Læg en filen `SKILL.md` i den mappe.
3. Tilføj i `SKILL.md` en kort beskrivelse og de instruktioner, modellen skal følge.
4. Genindlæs chatsiden. Den nye skill vises i **User Skills**.

Fordele: hurtigere gentagelige arbejdsgange, mere konsistente resultater og mindre promptskrivning til opgaver, der udføres ofte.

### 2.5 Stil og sprog

Blokken **Style and language** i Chat setup tilføjer valgfrie svarinstruktioner til den næste anmodning.

- **Shape** angiver svarformatet (for eksempel tabel, tjekliste, JSON, rapport).
- **Tone** angiver skrivestilen (for eksempel forretningsmæssig, præcis, akademisk).
- **Language** angiver svarets sprog.
- Lad en vælger stå på **None** for at springe den over. Flere valgte værdier kan bruges sammen.

Fordel: konsistent outputformat, tone og sprog uden at gentage den samme instruktion i hver besked.

---

## 3. Samtaler

### 3.1 Chatfaner

Hver fane er en uafhængig samtale med sine egne beskeder, kontekstmåler og vedhæftningsliste.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Chatfaner over samtalen med knappen til at tilføje en fane">

- **+** opretter en tom fane (`Chat 1`, `Chat 2`, …). Op til 10 faner kan være åbne.
- Dubbelklik på en titel omdøber fanen. `Enter` eller et klik et andet sted gemmer.
- Faner og deres samtaler overlever en genindlæsning. En fane uden beskeder kasseres. Der vises én tom fane, når ingen fane har beskeder.
- Den første fane kan ikke lukkes. **×** på andre faner sletter fanen og dens beskeder. **Clear chat** gør det samme for den aktive fane.

Søgning (7), vedhæftnings-accordionen (5.3), kontekstværdierne og handlingerne for gemte chats (3.6) gælder for den aktive fane.

### 3.2 Opsætning pr. fane

Gearikonet til venstre for en faneoverskrift åbner **[tab name] tab related settings**.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Brugerbesked med ikonerne Copy, Re-use og Answer again">

- **Enable tab setup:** tildeler fanen sin egen opsætning. Fra bruger fanen den globale **Chat setup** i sidepanelet til højre.
- Fanens opsætning indeholder model, LoRA (til/fra og scale, fra modellens gemte LoRA-indstillinger), systemprompt, genereringsparametre og yderligere modelparametre.
- **Prev. messages** / **Send all previous messages** tilsidesætter den globale historikindstilling for fanen. De globale historikkontroller er låst, mens en fanopsætning er tændt. Konteksttælleren bruger fanens værdi.
- **Weights** under **Generation parameters** tilsidesætter den globale **Weights**-kontakt, mens fanopsætningen er aktiveret.
- **Set more parameters** udgår fra de globalt gemte modelparametre. **Set** gemmer fanlokale værdier, **Unset** rydder dem. Globale parametre forbliver uændrede.
- **Save setup** gemmer opsætningen sammen med fanen. Sletning af fanen sletter dens opsætning.

### 3.3 Beskedhandlinger

Brugerbeskeder har seks ikoner:

- **Copy** lægger teksten på udklipsholderen.
- **Re-use** fører beskeden tilbage til beskedfeltet til redigering og videresendelse.
- **Answer again** sender beskeden igen med den aktuelle model og indstillinger og tilføjer svaret som en svarfane (3.4).
- **Edit** åbner anmodningsteksten i en inline-editor. **Resend** sender den redigerede tekst med den aktuelle model og indstillinger og erstatter det aktive svar for den pågældende anmodning. **Cancel** lukker editoren uden at ændre anmodningen eller svaret. Hvis den redigerede anmodning ikke kan besvares, forbliver den oprindelige anmodning uændret.
- **Open as new tab** opretter en ny chatfane, der indeholder samtalen indtil og med det pågældende anmodnings-/svarpar. Den nye fane aktiveres ikke automatisk. Den beholder kun det valgte svar for hver anmodning (ingen inaktive `Response n`-faner) og udelader anmodnings-/svarpar, der var blevet udeladt fra historikken. Beskeder efter den klikkede anmodning er ikke medtaget.
- **Delete** fjerner anmodningen og alle tilhørende assistentsvar fra chatten. Hvis anmodningen har flere svarfaner, fjernes de alle sammen. Sletning af en anmodning nulstiller også valget i **Saved conversations** til standardværdien.

<img src="../chat/chat-icons.jpg" width="90%" alt="Brugerbesked med ikonerne Copy, Re-use og Answer again">

Når musen holdes over **Answer again**, forhåndsvises konteksten. Begge målere viser værdierne for den anmodning, der ville blive sendt: historik før den pågældende besked, nyeste komprimeringsopsummering, **Prev. messages** (2.3), ingen 👎-par (3.5), ingen uvalgte svarfaner. Når musen føres væk, genoprettes de aktuelle værdier.

Når en redigeret anmodning sendes igen, opdateres svaret i det aktive svar, og valget i **Saved conversations** vender tilbage til standardværdien.

Assistent-bobler har **Raw** (uformateret svar) og **Copy**.

Genveje, der er anført over beskedfeltet: `Enter` sender, `Shift+Enter` tilføjer en ny linje, `↑` redigerer den sidste besked.

### 3.4 Svarfaner

Hver **Answer again** tilføjer en **Response n**-fane under beskeden, op til 10 pr. anmodning.

<img src="../chat/chat-responses.jpg" width="90%" alt="Svarfaner under en brugerbesked">

- Et klik på en fane skifter svaret. Værktøjstippen nævner modellen.
- Den sidste klikkede fane er anmodningens standard og forbliver aktiv efter en genindlæsning.
- En senere anmodning sender kun standardsvaret fra hver tidligere besked (det første, hvis ingen var valgt), inden for grænsen for **Prev. messages** (2.3).
- Når der findes mere end ét svar, viser hver svarboble et lille papirkurvsikon i sit øverste højre hjørne. Det sletter kun det pågældende svar. Hvis sletning lader ét svar blive, bliver det resterende svar stående, og dets sletningsikon er skjult; det sidste resterende svar kan kun fjernes med anmodningens sletningsikon.
- **Answer again** genbruger de oprindelige vedhæftninger og kasserer de typer, den valgte model ikke kan håndtere (billede, lyd, video).

### 3.5 Historikfeedback

Hvert assistentsvar har to tommelfingre i højre ende af den nederste række, ved siden af **#**-tagikonet (7.3):

- **👍 Use in history** (standard) beholder svaret i historikken og i kontekstberegningen.
- **👎 Exclude from history** fjerner svaret og dets brugerbesked fra den historik, der sendes til modellen, og fra kontekstmålerne.

<img src="../chat/chat-history.jpg" width="90%" alt="Række under et svar med Raw, Copy, bedømmelses stjerner og historik-tommelfingre">

En tommelfinger kan ændres når som helst. Den aktive tommelfinger er blå, den inaktive grå. Målerne opdateres omgående.

### 3.6 Gem, indlæs, importér og eksportér

Alle handlinger gælder for den aktive fane.

| Handling | Virkning |
| --- | --- |
| **Save chat** | Gemmer en navngivet kopi. Fanens titel er standardnavnet. |
| **Load** | Lægger den valgte gemte chat ind i fanen og omdøber fanen. |
| **Replace** | Overskriver den valgte gemte chat med fanens samtale. |
| **Delete** | Fjerner den valgte gemte chat og rydder fanen. |
| **Export** | Skriver en importklar JSON-fil til `Exported-chat/`. |
| **Import** | Validerer en eksporteret fil og erstatter derefter fanens historik. |

Fejlbobler, link-screenshots (4.8) og dokumentkort (4.9) bevares på tværs af genindlæsning, indlæsning, eksport og import.

Filen `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` er et eksempel til **Import**.

<img src="../chat/chat-controls.jpg" width="70%" alt="Knapperne Save chat, Load, Replace, Delete, Export og Import">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Valg af gemt chat og dialog til import eller eksport">

---

## 4. Svar

### 4.1 Kode, HTML og SVG

Svar gengiver Markdown med kodeblokke med syntaksfremhævning.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Kodeblokkens overskrift med sprogmærkat, Copy, Save og accordion-pil">

| Blok | Kontrol | Virkning |
| --- | --- | --- |
| Al kode | **Copy** | Kopierer koden. |
| Al kode | **Save** | Åbner systemets gem-dialog og gemmer kun koden med en endelse, der svarer til sproget. |
| Al kode | Accordion-pil | Flder sammen eller udvider kilden. Blokke starter foldet sammen ved 400 px med en lodret rullelinje. |
| HTML | **Show** / **Code** | Skifter mellem en saniteret forhåndsvisning i en sandboxet ramme og kilden. |
| HTML | Globusikon | Åbner den rå HTML i en ny browserfane. |
| HTML | Billedikon (**Preview HTML**) | Viser hele siden som en flydende forhåndsvisning ved hover. Et klik åbner gem-dialogen for en JPEG af siden. |
| SVG (` ```svg `) | **Show** / **Code** | Skifter mellem det gengivne vektorbillede og kilden. |

En gengivet HTML- eller SVG-forhåndsvisning beholder sin fulde højde. Accordion-pilen er deaktiveret, indtil **Code** vises igen.

<img src="../chat/html-preview.jpg" width="90%" alt="HTML-kodeblok med Show, Save, Copy, åbn-i-ny-fane- og Preview HTML-kontroller samt en flydende sideforhåndsvisning">

<img src="../chat/chat-code02.jpg" width="90%" alt="HTML-svar vist som en gengivet forhåndsvisning i chat-boblen">

<img src="../chat/chat-code01.jpg" width="90%" alt="HTML-svar vist som fremhævet kildekode i chat-boblen">

### 4.2 Tabeleksport og diagramvisning

Gengivne Markdown-tabeller har en sidefod med et diagramikon og eksportikoner. Hver handling gælder kun for den pågældende tabel.

- **Diagramikonet** åbner en tabelvisningsmodal. Tilgængelige visninger: Column, Horizontal, Line, Scatter, Bubble, Doughnut, Radar, Table og Fancy table.
- **SVG / JPG / PDF / DOC / XLS / MD** i modalen eksporterer det aktuelle diagram eller tabeldata.

| Ikon | Output |
| --- | --- |
| **PDF** | A4-standort PDF |
| **DOC** | Word-kompatibel RTF (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Markdown-tabel (`.md`) |
| **JSON** | JSON-data (`.json`) |

Eksportikoner åbner standard-gemdialogen, eller en browserdownload, når dialogen ikke er tilgængelig. PDF-eksport kræver Python-pakken `fpdf2`.

Fordel: tabelresultater kan genbruges som filer eller hurtigt betragtes som diagrammer uden at forlade chatten.

### 4.3 Eksport af svar

Assistentsvarets sidefod har fire eksportikoner til venstre for **Use history** / **Exclude history**:

| Ikon | Output |
| --- | --- |
| **TXT** | Ren læsbar tekst (`.txt`, markup fjernet) |
| **MD** | Oprindelig Markdown (`.md`) |
| **PDF** | A4-standort PDF (`.pdf`) |
| **RTF** | Word-kompatibel RTF (`.rtf`) |

Hvert ikon åbner standard-gemdialogen, eller en browserdownload, når dialogen ikke er tilgængelig. Filnavnet er navnet på den aktive chatfane. PDF- og RTF-eksport bevarer overskrifter, lister, citater og kodeblokke uden Markdown/HTML-tags. PDF-eksport kræver Python-pakken `fpdf2`.

### 4.4 Svardetaljer

- En mislykket anmodning tilføjer en rød fejlboble med de samme detaljer som et velfærdigt svar: udbyder, model, systemprompt, anmodningskrop, tid.
- Et værktøjsikon ved siden af **Show API request body** markerer svar, der brugte MCP-værktøjer. Værktøjstippen opregner de kaldte værktøjer i formen `provider::tool`.
- Et spekulativ decoding-ikon markerer svar, der brugte en understøttet draft-mekanisme. Værktøjstippen viser dens type og de tilgængelige oplysninger om draft-tokens, accepterede tokens og accept.

To tynde linjer i bobleoverskriften viser:

- **Øverste linje:** input- + output-tokens for udvekslingen i forhold til modellens maksimale kontekststørrelse. Farven løber fra grøn gennem blå og orange til rød, efterhånden som linjen fyldes.
- **Nederste linje:** svarets hastighed sammenlignet med modellens sædvanlige hastighed (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Assistent-boblens overskrift med linjer til kontekst- og hastighedsmåler samt værktøjsikon">

En værktøjstip på hver linje giver præcise værdier. Kontekstlinjen er grå, når kontekststørrelsen er ukendt. **Set more parameters** læser størrelsen fra en lokal model.

### 4.5 Hastighed

Hastighed er output-tokens pr. sekund. Mislykkede svar, svar under 30 output-tokens og svar, der brugte MCP-værktøjer, er undtaget.

**Modelhastighedsmåler.** En hastighedsmåler vises ved siden af modelnavnet i assistent-bobler og modeldropdowns.

- Modelhastighed = samlede output-tokens / samlet svartid.
- En model er berettiget fra 1.000 samlede output-tokens. Niveauer vises, når mindst tre modeller er berettigede. Indtil da viser værktøjstippen kun tokens/s.
- Niveauet sammenligner modellen med medianhastigheden for de berettigede modeller:

| Niveau | Hastighed sammenlignet med medianen |
| --- | --- |
| Meget hurtig | 2,0× eller derover |
| Hurtig | 1,3× til under 2,0× |
| Gennemsnitlig | 0,77× til under 1,3× |
| Langsom | 0,5× til under 0,77× |
| Meget langsom | under 0,5× |

Værktøjstippen viser tokens/s, forholdet til medianen og antallet af svar. Niveauerne skifter, indtil flere svar er målt. Hastighedsfilteret i modellisten (1.2) bruger disse niveauer.

<img src="../chat/speedomaters.jpg" width="50%" alt="Hastighedsmålerikoner, der viser relative modelhastighedsniveauer">

**Svarets hastighedslinje.** Den nederste overskriftslinje sammenligner ét svar med modellens sædvanlige hastighed (modeltotalerne uden det pågældende svar):

| Svarhastighed vs. sædvanlig | Linjefyldning |
| --- | --- |
| 0,25× | tom |
| 0,5× | 25 % |
| 1× | 50 % |
| 2× | 75 % |
| 4× eller mere | 100 % |

Hvis modellen har færre end 1.000 output-tokens uden svaret, er medianen for de berettigede modeller reference. Værktøjstippen viser tokens/s, forholdet, referencen samt tokens og tid for svaret. Efter et modelskift kan den tilføje "Includes model load."

### 4.6 Modelkvalitet

Hvert assistentsvar undtagen et mislykket har en femstjernet bedømmelse i den nederste række. **Raw** og **Copy** er til venstre, historik-tommelfingrene og **#**-tagikonet til højre.

- Stjernerne er grå og bliver blå ved hover. Værdierne løber fra 0,5 til 5 i trin på 0,5.
- Et klik gemmer bedømmelsen. Et klik på den samme bedømmelse rydder den.

<img src="../chat/qualitymeters.jpg" width="50%" alt="Hastighedsmålerikoner, der viser relative modelhastighedsniveauer">

En kvalitetsring vises ved siden af hastighedsmåleren, når en model har mindst 3 bedømmelser. Den fyldes i forhold til scoren og viser den afrundede score i midten.

- **Score:** vægtet gennemsnit. Hver model tæller, som om den havde tre ekstra bedømmelser på 3,5, så en enkelt bedømmelse ikke afgør mellem bedste og dårligste. Reelle bedømmelser vejer tungere end de ekstra, efterhånden som de ophobes.
- **Filter:** modellisten bruger tre smileater: over 4, 3 til 4, under 3 (1.2).
- **Totaler:** bedømmelser forbliver i modeltotalerne, efter en chat er slettet. Import af en chat tilføjer ikke dens bedømmelser igen.

### 4.7 Billeder, lyd og video i svar

- **Billeder:** direkte offentlige billed-URL'er vises som forhåndsvisninger og beholder deres link (25 MB downloadgrænse). Mål på private netværk og websteder, der kræver login, CAPTCHA, hotlink-tilladelse eller et udløbet token, forbliver almindelige links.
- **Lyd og video:** direkte lyd-URL'er bliver til kompakte afspillere. Understøttede YouTube- og Vimeo-watch-URL'er bliver til videoafspillere. Søgesider og ikke-understøttede værter forbliver links.
- **Omvendt søgning:** uploadede billedforhåndsvisninger tilbyder **Google Lens**, **TinEye** og **Yandex**. For uploadede billeder åbner CairnMark udbyderens upload-side, og billedet sendes derhen. For offentlige eksterne billeder videresender CairnMark billed-URL'en til udbyderen.

<img src="../chat/embedd-images.jpg" width="80%" alt="Billedforhåndsvisning i et svar med knapper til download og omvendt søgning">

### 4.8 Screenshots af websidelinks

Når musen holdes over et offentligt HTTP/HTTPS-link, kan der vises et screenshot på 320 pixel i højden. CairnMark optager op til fem forskellige sider pr. svar. Sider, der ikke returnerer HTTP 200, ikke er sikre offentlige destinationer, eller indlæser for langsomt, springes over.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Screenshot-forhåndsvisning, der vises ved hover over et websidelink">

Et højreklik på chat-værktøjsikonet tænder eller slukker **Capture webpage preview** og angiver dets timeout (1–30 sekunder, standard tændt og 2 sekunder). De øvrige muligheder i den dialog beskrives i **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.9 Genererede dokumenter

Et dokument, der er oprettet af et MCP-værktøj i `Generated-documents/`, vises i svaret som et kort med filnavnet og en download-handling. Indhold og kort vises over en separator, **Raw** og **Copy** under den.

Når musen holdes over et kort, eller over et dokument i vedhæftnings-accordionen (5.3), åbnes en flydende forhåndsvisning på op til 480 × 600 pixel. Musepinden føres ind i panelet for at rulle. Forhåndsvisningen lukkes, når musepinden forlader både navnet og panelet.

- **PDF** vises direkte.
- **DOCX, ODT, tekst, Markdown, JSON og CSV** vises som en simpel HTML-visning med overskrifter, tekstformatering, lister og tabeller.

Forhåndsvisninger virker uden LibreOffice. Den downloadede original giver præcis sideinddeling, indlejret medieindhold, avancerede stiler og legacy-formater som `.doc`.

---

## 5. Vedhæftninger

### 5.1 Vedhæftning af filer

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Vedhæftningsknap i chatkomposeringsfeltet">

Understøttede filer kontrolleres, inden de sendes til en udbyder.

| Type | Håndtering |
| --- | --- |
| Billeder | Tilpasset størrelse til anmodningen. En lokal forhåndsvisning kan bevares. |
| Video | Konverteret ved det valgte FPS. Valgfri lydanalyse sendes som en anden anmodning. |
| Lyd | Konverteret til et udbyderkompatibelt format. |
| Dokumenter | Sendt som udvundet tekst. Uden en konfigureret MinerU-endpoint er kun `.txt`-, `.md`- og `.json`-filer tilgængelige. Når en MinerU-endpoint er konfigureret, aktiverer en tilgængelighedskontrol understøttede binære dokumenttyper; hvis endpointen ikke er tilgængelig, falder valget tilbage på `.txt`, `.md` og `.json`. Højreklik på dokument- eller mappeikonet for at åbne MinerU-indstillinger. |

Lyd- og videokonvertering kræver `ffmpeg` på `PATH`.

Mediepræference-kontakter gemmes separat. Annullering af parametermodalen kasserer dens midlertidige felter. Gemning bevarer dem, indtil siden genindlæses.

**Billede**

<img src="../chat/media-01.jpg" width="70%" alt="Billede vedhæftet en chatbesked">
<img src="../chat/media-01a.jpg" width="70%" alt="Modellens analyse af det vedhæftede billede">

**Video**

<img src="../chat/media-02.jpg" width="70%" alt="Video vedhæftet med FPS-indstilling">
<img src="../chat/media-02a.jpg" width="70%" alt="Modellens analyse af den vedhæftede video">

**Lyd**

<img src="../chat/media-03.jpg" width="70%" alt="Lydfil vedhæftet en chatbesked">
<img src="../chat/media-03a.jpg" width="70%" alt="Modellens analyse af den vedhæftede lyd">

### 5.2 Stavekontrol (LanguageTool)

En **Grammar check**-vælger vises nær vedhæftningskontrollerne, når en `.txt`- eller `.md`-fil er vedhæftet, og den konfigurerede LanguageTool-endpoint er nåbar.

- **None** (standard): ingen stavekontrol.
- **Auto**: registrerer sproget automatisk.
- **Language code**: kontrollerer med det valgte sprog.

<img src="../chat/language-tool01.jpg" width="40%" alt="Language tool">

**Level**-kontakten aktiverer strengere kontrol (`picky`). Normal kontrol, som er standard, passer typisk til teknisk tekst.

Gearknappen åbner **LanguageTool settings**:

- **API access**: **Endpoint URL** (påkrævet). **Username** og **Access token** er valgfrie og gælder for en officiel LanguageTool API-konto. Gemte indstillinger bruges til senere stavekontroller.
- **Request parameters**: valgfrie kontroller som **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** og **Dictionary**. Til tekniske manualer reducerer deaktivering af `TYPOS` falske positiver for produktnavne og kodelignende termer.

<img src="../chat/language-tool02.jpg" width="50%" alt="Language tool">

Med et sprog andet end **None** valgt kontrolleres den vedhæftede tekst-/Markdown-fil inden afsendelse. Den rettede tekst bruges til anmodningen. Den rettede fil gemmes og tilbydes som en downloadbar dokument i svaret.

### 5.3 Vedhæftnings-accordion for chat

En foldet **Chat attachments**-række vises over samtalen, når den aktive fane indeholder filer eller links. Den opregner **Images**, **Audios**, **Videos**, **Documents** og **External links**.

- Lokale elementer viser filnavnet og en download-handling.
- Når musen holdes over et filnavn på et billede, vises en flydende forhåndsvisning.
- En flyttet eller slettet fil beholder sit navn med en **Missing**-meddelelse.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Vedhæftnings-accordion for chat, der opregner billeder, dokumenter og links">

Sletning eller rydning af en fane fjerner kun forhåndsvisningskopier, som ingen anden fane eller gemt chat bruger. Filer i `Generated-documents/` slettes aldrig sammen med en chat. Mappen administreres manuelt.

### 5.4 Mappebatch

Mappeikonet ved siden af **Upload document** vælger en mappe til batchbehandling. Venstreklik starter mappevalg. Når en MinerU-endpoint er konfigureret, bruges den samme tilgængelighedskontrol som for dokumentupload: med MinerU online tælles understøttede dokumenttyper; hvis den ikke er tilgængelig, tælles kun `.txt`-, `.md`- og `.json`-filer. Uden en konfigureret MinerU-endpoint tælles kun `.txt`-, `.md`- og `.json`-filer. Kun filer i den valgte mappe medtages; undermapper ignoreres.

Når understøttede filer findes, vises en mappeboks med mappens navn og `X files / N selected`. Op-pilen åbner listen over understøttede filer. Filer kan vælges eller fravælges enkeltvis; når mere end 3 filer er opført, vælger eller fravælger en **All files**-kontakt alle.

Ved **Send** behandles de valgte filer én ad gangen med det samme prompt og den samme opsætning. Fremgangen vises over inputfeltet som `Processing: filename size 1/N`, med **Abort** til at standse batchen. Tekstbaserede filer sendes som udvundet tekst. Kompatible binære filer behandles via MinerU før anmodningen, når MinerU er tilgængelig, det samme som ved upload af et enkelt dokument. Mappeboksen fjernes, når batchen er afsluttet.

---

## 6. MCP-værktøjer

Værktøjsknappen vises for modeller, der understøtter kald af værktøjer. Med **Automatic tool scope** tændt opregner et hurtigt felt ved siden af knappen hver aktiveret tjeneste. En tjeneste åbner sin værktøjsliste. Enkelte værktøjer tændes (rød LED) eller slukkes (grå LED) til den næste anmodning. Kun de valgte værktøjer sendes til modellen, hvilket holder værktøjsdefinitionerne små.

<img src="../tools/tool-connect.jpg" width="35%" alt="Chat-værktøjsknap til tilslutning af MCP-værktøjer">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Hurtigt værktøjsfelt under beskedfeltet med tjeneste-LED'er og en værktøjsdropdown">

- **[MCP tool handling](mcp-tools.md)**: kontakter, status og global politik
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: det hurtige felt i detaljer
- **[Local SearXNG setup](tool-setup.md)**
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**

---

## 7. Søgning og tags

Søgefeltet over chatfanerne søger i den aktive fane. **Word search** matcher den indtastede tekst. **Semantic search** matcher betydningen af svar-tags.

<img src="../chat/searchbar.jpg" width="90%" alt="Søgefelt med kontakt til semantisk søgning, kontakter for Body, tags, user, case og match samt resultattæller">

### 7.1 Søgning i en chat

1. **Search** eller `Enter` kører forespørgslen. Søgning køres ikke under indtastning.
2. **▲** og **▼** (der viser positionen, for eksempel 3/5), eller `Enter` og `Shift+Enter`, bevæger mellem matches.
3. `Escape` eller tømning af inputfeltet genopretter den fulde chat. Mens en søgning er aktiv, er bruger-/assistent-par uden et match skjult.

Syntaks for ord-søgning: almindelige termer skal alle matche (OG), `-term` udelukker, `"phrase"` matcher præcist. Matches fremhæves. Søgning er ikke tilgængelig, når forespørgslen er tom, eller når **Body**, **#Tags** og **User** alle er slukket.

| Kontrol | Virkning |
| --- | --- |
| Kontakt til **Semantic search** | Til: finder svar efter betydningen af deres tags. Fra: ord-søgning. Deaktiveret, når den aktive chat ikke har tag-embeddings. Når embeddings findes, genoprettes den sidste tilstand. |
| **Body** | Søger i teksten i assistentsvar. |
| **#Tags** | Søger gemte svar-tags. Deaktiveret, når den aktive chat ikke har gemte tags. Når tags findes, genoprettes den sidste tilstand. |
| **User** | Medtager brugerens egne beskeder (kun ord og fraser). |
| **C. Sens.** | Skillsfølsom matching. |
| **Match** | Matching af hele ord. |
| **▲ ▼** og tæller | Forrige eller næste match, og positionen blandt alle matches. |
| **▲ ▼** og anmodningsnummer | Går til den forrige eller næste brugeranmodning i den aktive chat og viser det aktuelle anmodningsnummer. Nummeret opdateres, når der sendes en anmodning, eller der skiftes/indlæses/importeres en chat; scrolling ændrer det ikke. |
| Gearknap | Åbner **Tag and search settings** (7.2). |

Semantisk søgning sammenligner forespørgslen med tags for hvert assistentsvar, så et svar kan matche med andre ord. Den søger kun i tags. Svar uden en brugbar embedding udløser en meddelelse (for eksempel "Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used") og søges efter ord i brødteksten. Generering af tags eller regenerering af embedding (7.3) omfatter dem.

<img src="../chat/search-results.jpg" width="90%" alt="Søgeresultater med ikke-matchende beskedpar skjult og en matchtæller">

### 7.2 Indstillinger for tags og søgning

Gearknappen til højre for søgefeltet åbner **Tag and search settings**. **Save settings** gemmer og lukker dialogen.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Dialogen Tag and search settings med muligheder for taggenerering og embeddings">

Semantisk søgning kræver tre trin:

1. Tænd **Auto-generate tags**, og vælg en **Tag model**.
2. Tænd **Enable embeddings**, og vælg en **Embedding model**.
3. Vælg **Save settings**.

Nye svar modtager herefter tags og embeddings automatisk. Eksisterende svar modtager dem via tagikonet (7.3).

**Taggenerering**

| Indstilling | Virkning |
| --- | --- |
| **Auto-generate tags** | Opretter tags efter hvert nye assistentsvar. Kræver en tag-model. Fra: tags oprettes kun efter behov (7.3). |
| **Tag model** | Modellen, der skriver tags. Alle chatmodeller i listen kan bruges. En lille, hurtig model er tilstrækkelig. |
| **Set tag generation parameters** | Parametre kun til taggenerering. llama.cpp opregner alle parametre, som serveren rapporterer. Andre udbydere viser temperatur, top p, top k, min p og maksimale tokens. Taggenerering køres uden ræsonnement, streaming eller MCP-værktøjer, og med promptcaching tændt. |
| **Tag generation prompt** | Instruktioner, der sendes til tag-modellen. Standarden beder om 3 til 30 præcise, normaliserede nøgleord i formatet `keyword1; keyword2; keyword3;`. |

**Embeddings og semantisk søgning**

| Indstilling | Virkning |
| --- | --- |
| **Enable embeddings** | Genererer og gemmer embeddings for svar-tags. Forbliver slukket, indtil en embedding-model er valgt. |
| **Embedding model** | Opregner modellerne i mappen `embedding/`. Mappen administreres manuelt. En lille model som Qwen3-Embedding-0.6B er tilstrækkelig. |
| **Similarity threshold** | Mindste score (0 til 1) for et semantisk match. Højere værdier returnerer færre, tættere matches. |
| **Max semantic results** | Grænse for semantiske matches (1 til 100). |
| **Normalize embeddings** | Normaliserer vektorer inden sammenligning. |

### 7.3 Svar-tags

Assistentsvar viser et **#**-tagikon ved siden af historik-tommelfingrene. Ikonet ændrer sig efter tagsenes og svarets embeddings tilstand.

- **Venstreklik** genererer tags for svaret. En spinner viser fremgang.
- **Højreklik** åbner **Response tags**:

| Handling | Virkning |
| --- | --- |
| Tagliste | Manuel redigering af tags. |
| **Generate tags** | Viser nye tags kun som en forhåndsvisning. |
| **Save tags** | Gemmer dem, lukker dialogen og opretter embeddingen, når embeddings er aktiveret. |
| **Regenerate embedding** | Genopbygger embeddingen ud fra de gemte tags med de aktuelle embedding-indstillinger. Kræver gemte tags. |
| **Delete tags** | Fjerner tags og embedding. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Dialogen Response tags med tagliste og knapperne Generate tags, Regenerate embedding, Save tags og Delete tags">

Tags er normaliserede nøgleord adskilt af et semikolon og et mellemrum, for eksempel `python; async-io; error-handling;`. Gemte tags tjener begge søgninger: deres embeddings driver semantisk søgning, og tagteksten søges efter ord, når **#Tags** er tændt (7.1).

---

## 8. Fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| Kontekstmåleren har intet maksimum | Kontekststørrelsen er ukendt. **Set more parameters** for den lokale model læser den. For llama.cpp læses parametrene igen efter en ændring af opstartspreseten. Hostede modeller rapporterer muligvis ikke en størrelse. |
| MTP vises efter start af en ikke-MTP llama.cpp-preset | llama.cpp-routeren kan automatisk opdage en `mtp-*.gguf`-sidecar ved siden af hovedmodellen. At flytte sidecaren til en separat mappe, kun referere den fra MTP-preseten og genstarte llama.cpp forhindrer dette. I CairnMark opdaterer sletning af modellens gemte lokale parameterdata og genåbning af **Set more parameters** registreringen. |
| Spekulativ support mangler, eller viser en gammel type | Registrering caches efter den første kontrol, herunder et resultat om ingen support. **Delete from local DB** i **Set more parameters** efterfulgt af genåbning heraf, mens den tilsigtede llama.cpp-preset er aktiv, gentager registreringen. |
| Mediekonvertering mislykkes | `ffmpeg` skal være tilgængelig i den terminal, der startede CairnMark. En mindre fil eller en lavere video-FPS kan hjælpe. |
| Importeret chat afvises | Kun JSON-filer eksporteret af CairnMark accepteres. Ugyldigt eller for stort indhold afvises, og den aktuelle samtale forbliver uændret. |
| Kontakt til **Semantic search** er deaktiveret | Den aktive chat har ingen tag-embeddings. Aktivér embeddings (7.2) og generer tags (7.3). |
| Kontakt til **#Tags** er deaktiveret | Den aktive chat har ingen gemte tags. Generer og gem tags (7.3). |
| Semantisk søgning springer visse svar over | Disse svar har ingen brugbar embedding og søges efter ord i brødteksten. Generer tags eller regenerer embeddingen (7.3). |