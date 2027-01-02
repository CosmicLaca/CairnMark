# Benchmark-arbejdsgang

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/benchmarks.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/benchmarks.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/benchmarks.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/benchmarks.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/benchmarks.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/benchmarks.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/benchmarks.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="benchmarks.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/benchmarks.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Benchmark-spørgsmålene gemmes som almindelige JSON-filer, som ejes af brugeren. Arbejdsgangen dækker oprettelse af et sæt, gennemgang og redigering heraf, kørsel mod modeller, scoring af de optagne svar og sammenligning af resultaterne.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Benchmark-browser og forhåndsvisning">

<hr>

## Indholdsfortegnelse

1. [Oversigt](#1-overview)
2. [Opret en benchmark](#2-create-a-benchmark)
3. [Gennemse og rediger filer](#3-browse-and-edit-files)
4. [Kør en benchmark](#4-run-a-benchmark)
5. [Auto-gennemgang (valgfrit)](#5-auto-review-optional)
6. [Vurdér en benchmark](#6-evaluate-a-benchmark)
7. [Vis resultater](#7-show-results)
8. [Filformat](#8-file-format)
9. [Nuværende grænser](#9-current-limits)
10. [Fejlfinding](#10-troubleshooting)

**Hurtig opslag**

| Emne | Afsnit |
| --- | --- |
| Begreber og svarformer | [1.3](#13-key-terms) |
| Generering af et spørgsmål | [2.1](#21-steps) |
| Ændring af et forventet svar eller en indstilling for et punkt | [3.3](#33-edit-an-item) |
| Kørsel af en fil mod en model | [4.1](#41-steps) |
| Modelbaseret kontrol af et punkt | [5](#5-auto-review-optional) |
| Scoring af de optagne svar | [6.1](#61-steps) |
| Scoringmetode pr. svar | [6.2](#62-how-each-answer-is-scored) |
| **Needs review**-markeringer | [6.3](#63-scores-and-review-marks) |
| Sammenligning af modeller i diagrammer eller tabeller | [7](#7-show-results) |
| Virkning af gentagne kørsler og evalueringer | [1.5](#15-reruns-and-locks) |
| Manglende filer | [10](#10-troubleshooting) |

---

## 1. Oversigt

### 1.1 Overblik over processen

| Trin | Side | Resultat |
| --- | --- | --- |
| 1. Opret | **Create benchmark JSON** | En ny `.json`-fil |
| 2. Gennemse og rediger | **Run benchmark** | Forhåndsvisning, filedetaljer, redigerede punktindstillinger |
| 3. Kør | **Run benchmark** | Modelsvarene og svartiderne gemmes i filen |
| 4. Gennemgang (valgfrit) | **Run benchmark**, punktoverskrift | Foreslåede rettelser for ét punkt |
| 5. Vurdér | **Evaluate benchmark** | Scoring tilføjet de optagne svar |
| 6. Vis | **Show benchmarks** | Diagrammer, tabeller og eksporter |

### 1.2 Forudsætninger

- En udbyder er sat op, og mindst én model er aktiveret på **Setup models**. Oprettelse, kørsel, gennemgang og evaluering kræver hver især én aktiveret model.
- Scoring af detaljerede `open`-svar med nøglepunkter kræver den lokale embedding-model `Qwen3-Embedding-0.6B` ([6.2](#62-how-each-answer-is-scored)).

### 1.3 Centrale begreber

| Begreb | Betydning |
| --- | --- |
| **Punkt (item)** | Ét spørgsmål med sit referencesvar og sine indstillinger, inde i et emne. |
| **Referencesvar** | Det validerede korrekte svar (`response`-feltet). Det sendes aldrig til den benchmarkede model. |
| **Accepterede svar** | Andre korrekte måder at skrive det samme svar på, for eksempel `x = 10` for `10`. |
| **Svarform** | `exact`: én korrekt værdi eller et navn. `numeric`: et tal, der må være afrundet inden for en tolerance. `open`: en forklaring med mange gyldige formuleringer. `code`: en kildekodeimplementering, hvis syntaks og adfærd kontrolleres. |
| **Numerisk tolerance** | Den tilladte afvigelse for et numerisk svar, som en brøkdel (`0.01` svarer til 1 %). Tomt betyder ingen tolerance. |
| **Nøglepunkter** | Kortfattede udsagn, som et godt `open`-svar indeholder. De måler, hvor meget af det forventede indhold et svar dækker. |
| **Score** | Et heltal fra `0` til `100`, som evaluering tilføjer et model svar. |
| **Needs review** | En usikker score. Den forbliver brugbar og bærer en markering til manuel eftersyn ([6.3](#63-scores-and-review-marks)). |

### 1.4 Hvor filerne opbevares

| Placering | Indhold |
| --- | --- |
| `Benchmark-prompts/` | Benchmark-`.json`-filer. Kun denne mappe læses, ikke dens undermapper. |
| `Benchmark-prompts/logs/` | Valgfri logs over oprettelser, kørsler og evalueringer. |
| `System-prompts/` | Redigerbare promptskabeloner: `create_benchmark-SYSTEM.md` og `create_benchmark-USER.md`, `review_system.md` og `review_user.md`, `evaluate_benchmark-SYSTEM.md` og `evaluate_benchmark-USER.md`. |

### 1.5 Omkørsler og låsninger

| Handling | Hvad der sker |
| --- | --- |
| Køre en fil igen | Nye svar tilføjes. Tidligere svar bevares. |
| Vurdere igen | Kun svar uden en `score` scoren. Eksisterende scoringer bevares, herunder en tom. |
| Afbryde en evaluering | Allerede skrevne scoringer bevares. En senere evaluering fortsætter med de resterende svar. |
| Auto-gennemgå et punkt | Ikke muligt, når et svar i punktet har en score, eller punktet har bestået gennemgang. |
| Anvende en gennemgang | Gemmer gennemgangsstatusen. Foreslåede feltændringer forbliver kun i visningen, indtil punktets **Save** skriver dem. |
| Vurdere samme fil igen | Den tidligere evalueringslog for den fil erstattes. |

---

## 2. Opret en benchmark

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Siden Create benchmark">

### 2.1 Trin

Oprettesiden modtager disse input, i denne rækkefølge:

1. En eksisterende kategori eller en ny.
2. Sværhedsgrad: Easy, Normal eller Hard.
3. En aktiveret model.
4. De tilladte svarformer, og hvorvidt detaljerede `open`-svar må bruge nøglepunkter.
5. Et eller flere emner, hvert med antallet af spørgsmål-svar-par.
6. System- og user-prompts. Ændringer gælder kun den aktuelle oprettelse.
7. Sidelinen **Benchmark setup** ([2.2](#22-settings)).
8. Generering af filen.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Siden Create benchmark">

Fremdrivningen følger emnerne, mens modellen skriver. **Abort** i fremdrivningsmeddelelsen standser oprettelsen. Den nye fil gemmes i `Benchmark-prompts/` sammen med sin kategori, sværhedsgrad, genereringsprompt og model.

### 2.2 Indstillinger

Sidelinen **Benchmark setup** til højre gælder kun benchmark-oprettelse, ikke Chat eller Run benchmark.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Siden Create benchmark">

| Indstilling | Virkning |
| --- | --- |
| **Desired answer type** | En hvilken som helst kombination af `open`, `exact`, `numeric` og `code`, med mindst én valgt. De valgte former blandes jævnt gennem filen. En reference, der er kildekode, gemmes altid som `code`. Alle fire er slået til ved hvert besøg. |
| **Allow detailed, long answers** | Tilgængelig med `open`. Til: open-punkter kan indeholde nøglepunkter. Fra: open-punkter har ingen nøglepunkter. Starter slået til. |
| **Generation parameters** | Temperature, Top P, Top K og Min P. Hvert forsøg bruger et nyt tilfældigt seed. |
| **More variants** | Til: hvert forsøg trækker Temperature, Top P, Top K og Min P tilfældigt fra intervaller ([herunder](#random-parameter-ranges)). Fra: de indtastede værdier bruges præcist. |
| **Similarity cutoff** | `0.1` til `1.0`, standard `0.8`. Et nyt punkt, der er for ens et tidligere punkt i samme emne, genforsøges. Lavere værdier er strengere. Forbliver tre forsøg over grænsen, bevares det mindst ens kandidat, og genereringen fortsætter. |
| **Set more parameters** | Åbner dialogen *Additional model parameters*. **Set** tilføjer dens værdier til oprettelsesanmodninger. **Unset** fjerner dem. |
| **Use LoRA** (llama.cpp) | Vises, når den valgte model har gemte LoRA-indstillinger. Til: de gemte skalaer bruges. Fra: adapterne forbliver indlæst med skala `0`. |
| **Quick tool setting** | Vælger de værktøjer, modellen må bruge under genereringen. Kun værktøjer aktiveret systembredt er opført. En tjeneste kan vælges som helhed eller pr. værktøj. Starter slået fra. |
| **Create log** | Skriver hvert anmodningsforsøg, svar og afvist kandidat til `Benchmark-prompts/logs/`, grupperet efter hovedemne. En afbrudt oprettelse efterlader sin log. |
| **Save setup** | Gemmer genereringsparametrene, More variants og dets intervaller, Similarity cutoff og valget for Create log til næste besøg. |

Den valgte model, værktøjer og LoRA-valg huskes ved oprettelsen.

#### Tilfældige parameterintervaller

Konfigurationshjulet ved **More variants** åbner intervaleditoren.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Siden Create benchmark">

- Standardværdier: Temperature `0,55–1,30`, Top P `0,75–1,00`, Top K `20–90`, Min P `0,00–0,12`.
- Grænser: Temperature `0–2`, Top P og Min P `0–1`, Top K `0–200`. Et minimum må ikke overstige sit maksimum.
- **Save** i editoren anvender intervallerne kun på den aktuelle side. **Save setup** bevarer dem til næste besøg. **Cancel** kasserer ændringerne.

### 2.3 Sådan virker genereringen

- Hvert punkt er en uafhængig modelanmodning. Kun prompterne sendes, uden historik fra samtalen.
- Hvert genereret punkt kontrolleres før lagring. Det kræver et spørgsmål og et referencesvar. Listefelter skal indeholde tekst. Numeriske punkter kræver en tolerance fra `0,001` til `0,05`, andre punkter ingen. Ugyldige punkter genforsøges (op til fire forsøg) og udskiftes, så det anmodede antal par bevares.
- Duplikerede og tomme accepterede svar fjernes. Kildereferencer gemmes som ren kildekode uden Markdown-indhegninger. Numeriske kodeopgaver skal indeholde en reel indtastet værdi.
- Værktøjer bruges kun, når de er valgt i **Quick tool setting** og tilladt af den globale værktøjspolitik.

---

## 3. Gennemse og rediger filer

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Benchmark-browser og forhåndsvisning">

### 3.1 Gennemse og forhåndsvis

Siden **Run benchmark** opregner `.json`-filerne i `Benchmark-prompts/`. Dens kategorifiltere og filtre for sværhedsgrad bruger de detaljer, der er gemt i hver fil.

- Et filkort viser den udbyder og model, der oprettede filen (`provider::model`).
- Værktøjstippen viser kategori, sværhedsgrad, noter (når de findes), hvert hovedemne med sit punktantal og det samlede punktantal.
- **View benchmark** åbner en forhåndsvisning af emner, spørgsmål, referencesvar og optagne svar. Ingen modeller køres.

### 3.2 Rediger filedetaljer

Valg af en fil giver mulighed for at redigere dens kategori, sværhedsgrad, noter, genereringsprompt og modelnavn. Kategorinavne er ikke versalfølsomme. En kategori, der er oprettet, før nogen fil bruger den, bevares.

### 3.3 Rediger et punkt

I forhåndsvisningen viser hvert punkt redigerbare felter under dets spørgsmål og referencesvar. Kun værdier kan redigeres. Spørgsmålet forbliver uændret.

| Felt | Editor |
| --- | --- |
| `answer_type` | Valg af `open`, `exact`, `numeric` eller `code` |
| `numeric_tolerance` | Et tal, eller tomt |
| `accepted_answers` | Liste af rækker (tilføj og fjern rækker) |
| `key_points` | Liste af rækker (tilføj og fjern rækker) |

- **Save** skriver ændringerne for det aktuelle punkt til filen.
- **Reset** gendanner de værdier, punktet havde, da det blev indlæst.
- Ugemte ændringer går tabt, når forhåndsvisningen lukkes eller genindlæses.
- Teksteditoren til referencesvaret gemmer omgående.

---

## 4. Kør en benchmark

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Siden Run benchmark">

### 4.1 Trin

Kørslen følger denne rækkefølge:

1. Der vælges en fil, og **Create benchmark** klikkes. Uanset sin etiket åbner knappen kørselsopsætningen for filen.
2. Der vælges en model i panellet **Create benchmark setup** til venstre. Kun aktiverede modeller er opført.
3. Systemprompten gennemgås.
4. Sidelinen **Benchmark setup** til højre justeres.
5. Logning er valgfrit.
6. **Run benchmark** starter kørslen.

Fremdrivningsmeddelelsen over opsætningen viser det aktuelle punkt. **Abort** standser kørslen.

**Create benchmark setup** (til venstre) indeholder model og prompt. **Benchmark setup** (til højre) indeholder de genereringsparametre og indstillinger, der kun gælder kørsler.

### 4.2 Kørselsindstillinger

- Sidelinen har Temperature, Top P, Top K, Seed og Min P, med en kontakt til at gøre seedet tilfældigt.
- **Save setup** gemmer disse værdier og valget for **Create log** til næste besøg. De er adskilte fra indstillingerne for Chat og Create benchmark.
- **Set more parameters** tilføjer ekstra understøttede parametre for modeller, der har brug for dem. **Set** tilføjer dialogværdierne til kørselsanmodninger. **Unset** fjerner dem.
- **Use LoRA** (llama.cpp) vises, når den valgte model har gemte LoRA-indstillinger. Til: de gemte adaptereskalaer bruges til kørslen. Fra: adapterne forbliver inaktive. Indstillingen gemmes med sideopsætningen.
- **Quick tool setting** vælger, hvilke globalt aktiverede MCP-værktøjer modellen må bruge under kørslen. En hel tjeneste eller enkeltstående værktøjer kan vælges. Valget gemmes med sideopsætningen.
- **Create log** slået til skriver logs til `Benchmark-prompts/logs/`.

### 4.3 Hvad der sendes og gemmes

- Hver anmodning sender kun punktets spørgsmål. Referencesvaret og alle andre felter forbliver lokale.
- Modellens svar, dets navn og svartiden tilføjes punktets svar. En senere kørsel tilføjer flere svar og overskriver aldrig tidligere.
- Alt andet indhold i filen bevares.

---

## 5. Auto-gennemgang (valgfrit)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Siden Run benchmark">

Auto-gennemgang kontrollerer benchmarkspørgsmål og reference data før evaluering. Den er tilgængelig i **View benchmark**, inde i et udvidet emne:

- **Auto review** i en punktoverskrift kontrollerer ét spørgsmål-svar-par.
- **Auto review topic** i emneoverskriften kontrollerer hvert berettiget punkt i emnet.

Punkter med en `score` for modelsvar er låst. Punkter, der har bestået gennemgang, springes over. En senere emnegennemgang kontrollerer derfor kun ikke-gennemgåede punkter og punkter med en afventende anbefalet ændring.

### 5.1 Indstillinger

Knappen med hjulet åbner **Auto review settings**.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Siden Run benchmark">

| Indstilling | Virkning |
| --- | --- |
| **Review model** | Den model, der gennemgår. |
| **Auto review system prompt** | Redigerbar. **Reset to default** gendanner den oprindelige prompt. |
| **Auto review user prompt** | En redigerbar forhåndsvisning, udfyldt med punktet (spørgsmål, øvrige felter, kategori, emne, sværhedsgrad). Den gemmes ikke. |
| **Set review generation parameters** | Parametre kun til gennemgange. |
| **Use LoRA** | Vises kun, når gennemgangsmodellen har gemte LoRA-indstillinger (se [chat.md, afsnit 1.4](chat.md#14-lora-adapters-llamacpp)). Slået fra som standard. Ikonets værktøjetip oplyser de gemte navne og skalaer. LoRA anvendes kun, hvis den kørende llama.cpp-model understøtter det. |

**Save settings** bevarer gennemgangsmodellen, systemprompten, parametrene og LoRA-valget. Punktgennemgang og emnegennemgang deler disse indstillinger. Hjulene i begge overskrifter åbner den samme opsætning.

### 5.2 Gennemgangsresultatet

Auto-gennemgang åbner **Check the review**.

1. **Abort** standser gennemgangen, mens modellen svarer.
2. En afsluttet gennemgang viser en kort forklaring og den foreslåede ændring som en diff med linjenumre.
3. Anmodningsikonet viser den anmodning, der blev sendt. Den gemmes ikke.
4. **Edit**, **Save** og **Cancel** ændrer forslaget kun inde i dialogen.
5. **Apply** opdaterer punktet i visningen, herunder referencesvaret. Den skriver ikke filen.
6. **Cancel** lukker dialogen uden ændringer.

Gemning sker i to trin. Efter **Apply** skriver punktets **Save**-knap ændringerne til filen ([3.3](#33-edit-an-item)).

- **Save** skriver det viste forslag og markerer punktet som bestået.
- **Reset** kasserer det viste forslag og gendanner de værdier, der sidst blev læst fra filen. Gennemgangsanbefalingen bevares.
- Lukning eller genindlæsning af forhåndsvisningen kasserer et forslag, der er anvendt, men ikke gemt.

En mislykket gennemgang viser fejlen og deaktiverer **Apply**. Debug-knappen (øjet) viser det rå svar.

### 5.3 Gennemgang af et helt emne

1. Emneakkordeonen åbnes, og dets konfigurationshjul ændrer den fælles gennemgangopsætning, hvis nødvendigt.
2. **Auto review topic** starter gennemgangen.
3. Hvert resultat vises i den eksisterende gennemgangsdialog. Forslaget anvendes på punktets synlige felter, efterfulgt af en kort pause før det næste punkt.
4. Et fuldført emne lukker dialogen automatisk. Røde punkter bliver på siden til individuel **Save** eller **Reset**.

Under kørslen er siden og sidelinen låst. **Abort** standser de resterende punkter og lader dialogen være åben, så det sidste resultat kan efterses.

Emnegennemgang gemmer aldrig foreslåede referencefelter. Den registrerer kun gennemgangsstatus i JSON-filen. Hver foreslået indholdsændring forbliver en ugemt ændring, indtil punktets **Save** udføres.

### 5.4 Statuslamper

| Lampe | Betydning | Nødvendig handling |
| --- | --- | --- |
| Grå | Punktet har ingen gennemgangstatus. | Punktgennemgang eller emnegennemgang. |
| Rød | Gennemgangeren anbefaler en ændring. | Eftersyn af det synlige forslag, efterfulgt af **Save** eller **Reset** af punktet. |
| Grøn | Gennemgangen bestod, eller den anbefalede rettelse blev gemt. | Ingen. |

---

## 6. Vurdér en benchmark

Siden **Evaluate benchmark** tilføjer scoringer til de optagne svar.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Siden Run benchmark">

### 6.1 Trin

Evalueringen følger denne rækkefølge:

1. Der vælges en fil. Værktøjstippen oplyser dens kategori, sværhedsgrad, noter og punktantal.
2. **Evaluate benchmark** åbner opsætningen.
3. Der vælges en sprogmodel til sammenligninger med sprogmodeller.
4. Der vælges en lokal embedding-model, når filen har korte `open`-punkter med tekst og nøglepunkter. Modellen kræver en indbygget kalibrering. Den oprindeligt kalibrerede model er `Qwen3-Embedding-0.6B`.
5. System- og user-prompts gennemgås under **Prompt customization**. Ændringer anvendes på evalueringsanmodningerne.
6. **Evaluation setup** til højre (genereringsparametre og **Create log**) justeres og gemmes valgfrit.
7. Evalueringen starter.

Evalueringsindstillinger er adskilte fra indstillingerne for Chat, Create benchmark og Run benchmark. Fremdrivningsmeddelelsen viser det aktuelle emne, punkt og svar, og tilbyder **Abort**.

Opsætningen af evalueringsmodellen omfatter de samme **Use LoRA**- og **Quick tool setting**-kontroller som Create benchmark: gemte LoRA-adaptereskalaer (llama.cpp, når tilgængeligt) og et valg af globalt aktiverede MCP-værktøjer. Disse valg gemmes med Evaluation setup og gælder kun denne side.

### 6.2 Sådan scores hvert svar

Hvert svar scores af én metode. Metoden afhænger af punkttypen, dets nøglepunkter og tolerance, dets indhold og svarlængden. Svar i samme punkt kan bruge forskellige metoder.

| Punkt | Scoringmetode |
| --- | --- |
| `exact`, ingen tolerance | **Tekstsammenligning:** normaliseret og struktureret matchning, matchning af korte svar i en længere tekst og tekstlighed |
| `exact` med en tolerance, eller `numeric` | **Talscore** med enheder og tolerance (en tom `numeric`-tolerance tæller som nul) |
| `open`, kort struktureret resultat | **Ordnet sammenligning:** hvert påkrævet output får forholdsmæssig point, for eksempel `50` for ét af to outputs |
| `open`, kort tekst med nøglepunkter | **Embedding-sammenligning:** den lokale model måler, hvor godt nøglepunkterne og de acceptable referencer dækkes |
| `open`, lang tekst | **Sprogmodelsammenligning:** modellen vurderer betydningen i forhold til alle referencekilder |
| `open`, kodeopgave | **Kodevurdering med sprogmodel:** syntaks og påkrævet adfærd |
| `code`, Python | **Syntakskontrol, herefter sprogmodel:** ugyldig Python får `0`. Gyldig kode vurderes herefter for den påkrævede adfærd |
| `code`, andre sprog | **Kodevurdering med sprogmodel** uden syntakskontrollen |
| Alle andre kombinationer | Forbliver uden score |

- et divisionstegn i en formler forbliver en del af formlen.
- Tekstlighed hjælper med formuleringer og formelvarianter. Den afgør ikke numerisk korrekthed, fordi et numerisk forkert svar kan ligne meget i tekst.
- Gyldig Python-syntaks beviser ikke, at koden virker, så en syntakskontrol alene kan ikke give `100`.
- Kode i Markdown-indhegninger læses fra indeni indhegningerne. Et `exact`-punkt, hvis anmodning og reference klart kræver Python-kode, får den samme syntakskontrol. Ingen andre punkter behandles som kode.

**Embedding-sammenligning i detaljer**

- Modellen køres på den lokale computer. Evaluering downloader intet og afvikler intet eksternt.
- Hvert nøglepunkt og hver acceptable reference sammenlignes med svaret. Kategori og spørgsmål tjener som fælles kontekst på begge sider.
- Dækning af nøglepunkter, lighed med den bedste acceptable reference og ordoverlap kombineres. Manglende tal, initialer eller navne fra nøglepunkterne begrænser scoren.
- En direkte negationsomvending mellem overlappende påstande giver `0`. Ikke relaterede anvendelser af et negationsord gør ikke svaret ugyldigt.
- Uden reel dokumentation for noget nøglepunkt er scoren `0`, når ingen ord overlapper, og højst `40` (needs review) ellers. Svag eller modstridende dækning beholder sin score og markeres som needs review.
- Hver understøttet model har sin egen indbyggede kalibrering. Ukendte modeller afvises.
- Hvis modellen ikke kan indlæses eller køre, falder scoring tilbage til kun ordoverlap. Scorer fra `25` til `75` kræver herefter gennemgang.

### 6.3 Scorer og gennemgangsmarkeringer

**Scorer**

- Scorer er heltal fra `0` til `100`. Et præcist match giver normalt `100`, en klar uoverensstemmelse `0`, og tekstlighed kan give en mellemliggende værdi.
- Kode: fuldt fungerende kode giver `100`, ubrugelig kode eller en central defekt `0`, og delvist fungerende kode kan få en mellemliggende score. Stil og ikke-anmodede ekstra ting sænker ikke en fungerende løsning.
- Svar, der kun afviger i omgivende mellemrum, gentagne mellemrum, linjeslutninger eller store/små bogstaver (i tekst), får samme score inden for et punkt.
- En lang forklaring, der indeholder det korte præcise svar, beholder sin matchscore og markeres som needs review, fordi de ekstra påstande ikke kan verificeres automatisk.
- Hvis alle svar i et punkt fik `0` i de automatiske kontroller, gennemgår sprogmodellen hele punktet igen. Positive resultater erstatter nullerne.
- Referencesvar, accepterede svar og nøglepunkter bruges sammen. Referencesvar og accepterede svar er gyldige alternativer. Nøglepunkter beskriver indholdet af et godt svar.

**Needs review**

Et needs review-svar beholder sin numeriske score. Markeringen muliggør manuel eftersyn og filtrering i resultaterne ([7](#7-show-results)). Mulige årsager:

| Gennemgangsårsag | Betydning |
| --- | --- |
| `reference_conflict` | Referencesvaret, de accepterede svar eller nøglepunkterne virker til at modstride hinanden eller fakta. Svaret scores stadig. En defekt reference alene kan ikke gøre et korrekt svar til nul. |
| `invalid_evidence_quote` | Et citat, som sprogmodellen gav til at underbygge sin score, blev ikke fundet i svaret. Scoren bevares. |
| `expanded_exact_answer` | En lang forklaring indeholder det korte præcise svar. |
| `unmatched_key_point_coverage` | Embedding-scoring fandt en svag eller uklar dækning af nøglepunkterne. |
| `semantic_lexical_disagreement` | Ved embedding-scoring peger semantisk lighed og ordoverlap i forskellige retninger. |

**Hvad der sendes**

- En sprogmodelanmodning indeholder ét punkt og ét svar. Punkter aldrig kombineres.
- Hvert punkt med nøglepunkter får også én separat referencekontrol, uden modelsvar.
- Reference data bruges kun til sammenligning og sendes aldrig til den benchmarkede model. Med en ekstern sprogmodel til evaluering sendes reference data og svaret til den tjeneste.
- De prompts, der vises i opsætningen, er de prompts, der bruges. Gemte ændringer er en del af evalueringskonfigurationen.

**Hvad der gemmes**

- `score`, `evaluation_status` og `scoring_method` tilføjes hvert svar i filen. Gennemgangssvar får også `review_reason`.
- Yderligere detaljer (metodeversion, evaluatorens identitet, konfidens, kontroller) bevares i evalueringslogen. Evaluering af en fil igen erstatter dens tidligere log.
- Midlertidige modelfejl genforsøges automatisk, op til tre gange.

**Beskyttelse mod gentagelse**

Et svar med en `score` springes over, herunder en tom score. Det forhindrer dobbelt scoring. Scoring af et sådant svar igen kræver, at dets score fjernes fra filen manuelt.

---

## 7. Vis resultater

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Siden Run benchmark">

**Show benchmarks** opregner de filer, der indeholder evaluerede svar. En valgt fil sammenlignes pr. model efter score og svartid.

### 7.1 Kontroller

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Siden Run benchmark">

| Kontrol | Hvad den gør |
| --- | --- |
| **Chart type** | Søjle, vandret bjælke, linje, spredning, boble, radar, cirkel, blanding, stakket, standard tabel eller Fancy table. |
| **Table** | Et kompakt modelresumé med det samme aktive omfang, de samme måler, aggregering og filtre som diagrammerne. |
| **Fancy table** | En sammenligningsmatrix efter opgave pr. model. Cellerne bruger scorefarver og viser scoren, en svarforhåndsvisning, svartid eller hastighed, evalueringsstatus og scoringmetode. Gennemsnits- eller medianresultater vises over og under opgaverækkerne. |
| **Results scope** | Kategoriresumé, et eller flere emner eller begge. Resumeværdier forbliver visuelt adskilte fra emneværdier. |
| **Answer types** | Medtager kun `exact`-, `numeric`-, `open`- eller `code`-punkter. Typer, der mangler i filen, er nedtonet. |
| **Method** | Filtrerer efter den optagne scoringmetode. Modelbaserede metoder bruger korte etiketter som **LLM**, **Embedding** og **AST + LLM** (Python-syntakskontrollen plus sprogmodellen). Værktøjstippen viser modelnavnet. Kun metoder, der findes i filen, vises. |
| **Evaluation status** | Viser svar med en eller flere evaluerings tilstande, for eksempel **Scored** eller **Needs review**. Kun statusser, der findes i den valgte fil, vises. |
| **Score banding** | Afrunder de viste procenter til bånd: **None** (præcise værdier), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** eller **Halves**. Ét tilstand er aktivt. Banding ændrer kun visningen. Scorerne i filen forbliver uændrede. |
| **Merge** | Mens resultaterne af en benchmark er åbne, viser andre filer i samme samling en **Merge**-kontakt. Til: filens resultater deltager i det aktuelle diagram- og tabelbillede. Flere filer i samme samling kan fusioneres. Billedet opdateres omgående, når en Merge-kontakt aktiveres. Fusionerede resultater gemmes ikke som en ny fil. Når fusionerede filer bruger forskellige sværhedsgrader, vises et filter for **Difficulty** til de kombinerede resultater. |
| **Quality / Speed** | Quality viser scorer. Speed vises som en relativ procentdel (`%`, hurtigste resultat = `100 %`) eller som tokens pr. sekund (`t/sec`), valgt med den lille kontakt ved **Speed**. Enten eller begge kan vises. Den valgte `%`- / `t/sec`-tilstand huskes til næste åbne resultatbillede. |
| **Speed weight** | Det lille tal under **Speed** angiver, hvor meget hastighed tæller i det kombinerede Quality + Speed-resultat. `100` er den normale balance. Lavere værdier formindsker hastighedens indflydelse. `0` fjerner hastighed fra den kombinerede rangering, så en hurtig, men lavere kvalitet model ikke rangeres over bedre svar. Værdien huskes til næste åbne benchmarkbillede. |
| **Average / Median** | Vælger aggregeringen. Tabellen bruger det samme omfang, de samme måler og den samme aggregering som diagrammerne. |

---

| Almindelig tabelvisning                                                          | Fancy table-visning                                                         | Diagramvisning                                                         |
|----------------------------------------------------------------------------|--------------------------------------------------------------------------|--------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Tabel, normal"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Tabel, fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Diagram"> |

---

**Klik på filtre.** Et almindeligt klik skifter værdier i **Results scope**, **Answer types**, **Method** og **Evaluation status**. **Ctrl+click** gør den klikkede værdi til den eneste aktive i sin gruppe. Hver gruppe har mindst én værdi valgt. Filtre gælder for diagrammer, tabeller, eksporter samt både kvalitets- og hastighedsdata.

**Læsning af tabellerne.** I standardtabellen er kvalitetsvindere fedt mørkerøde, og hastighedsvindere er fedt mørkeblå. De bedste værdier i resumekolonnen er understreget. I **Fancy table** er hver række én benchmarkopgave, og hver model har sin egen kolonne. Holdes musen over en opgave eller en svarforhåndsvisning, vises dens fulde indhold. Forhåndsvisningen er forkortet på skærmen kun. Eksporter indeholder det fulde oprindelige spørgsmål og modelsvar.

### 7.2 Eksport

Eksporter bruger de aktuelle emner, resumeet, målerne og aggregeringen.

| Format | Resultat |
| --- | --- |
| **SVG** | Diagrammet som vektorgrafik med redigerbar tekst, i den viste størrelse og det viste layout |
| **JPG** | Et billede med 2048 pixel i bredden med diagrammets sideforhold |
| **PDF**, **DOC**, **XLS**, **MD** | Diagrammets data som en tabel, uden først at skifte til en tabelvisning. PDF- og DOC-eksporter af Fancy table bevarer dens scorefarver og visuelle hierarki på liggende A4-sider. DOC bruger det udbredte kompatible RTF-format. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Siden Run benchmark">

Diagrameksporter navngives efter den valgte fil. Eksporter fra den synlige tabel bevarer deres tabelspecifikke navn. Tabel eksporter indeholder fuld spørgsmål- og svar tekst, selv om browserens visning viser en kortere forhåndsvisning.

---

## 8. Filformat

En benchmarkfil er en `.json`-fil, der er placeret direkte i `Benchmark-prompts/`. Den opregner emner. Hvert emne indeholder sine punkter. Hvert punkt bruger disse felter:

| Felt | Krævet | Betydning |
| --- | --- | --- |
| `request` | ja | Spørgsmålet, der vises til den benchmarkede model |
| `response` | ja | Det validerede referencesvar |
| `accepted_answers` | nej | Ligeværdige korrekte svar |
| `answer_type` | anbefalet | `open`, `exact`, `numeric` eller `code` |
| `numeric_tolerance` | numeriske punkter | Tilladt afvigelse, eller tomt |
| `key_points` | detaljerede `open`-punkter | Udsagn, som svaret bør dække, eller tomt |
| `answers` | tilføjet af Run | De optagne svar (se nedenfor) |

Felter, der ikke gælder for et punkt, bliver i filen med en tom værdi.

Hvert optagne svar indeholder `model_name`, `model_answer` og `response_time`. Evaluering tilføjer `score`, `evaluation_status` og `scoring_method`, samt `review_reason` for needs review-svar.

Indhold fra filer og modeller vises som ren tekst og kan ikke afvikle noget i browseren.

---

## 9. Nuværende grænser

- Scoring med nøglepunkter ved hjælp af embedding-modellen kræver en kalibreret lokal model. Modstrid opdages kun som direkte negationsomvendinger.
- Ukendte embedding-modeller afvises.
- Ikke tilgængeligt: manuel løsning af needs review-scorer, en historik over tidligere benchmarkresultater og konti.

---

## 10. Fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| En fil mangler i listen | Kontrollér `.json`-endelsen, at filen ligger direkte i `Benchmark-prompts/`, og JSON-syntaksen. Genindlæs herefter siden. |
| Gennemgangsændringer er væk efter genåbning af filen | **Apply** skriver ikke filen. Punktets **Save** gør det ([5.2](#52-the-review-result)). |
| Redigerede punktfelter er væk | Ugemte ændringer går tabt, når forhåndsvisningen lukkes eller genindlæses. **Save** kommer først ([3.3](#33-edit-an-item)). |
| **Apply** er deaktiveret | Gennemgangen mislykkedes. Debug-knappen (øjet) viser det rå svar. |
| **Auto review** er deaktiveret for ét punkt | Punktet har en score eller en grøn **Review passed**-status. Evaluerede eller beståede referencesvar er låst mod en ny automatisk gennemgang. |
| **Use LoRA** mangler | Den valgte model har ingen gemte LoRA-indstillinger. De sættes op i chatten (se chat.md, afsnit 1.4). |
| Evaluering springer et svar over | En eksisterende `score` tæller som behandlet, herunder en tom. |
| Et punkt forbliver uden score | Dets kombination af svarform, nøglepunkter og tolerance understøttes ikke ([6.2](#62-how-each-answer-is-scored)). Værdierne redigeres i [3.3](#33-edit-an-item). |
| Scoring med nøglepunkter melder en ukalibreret model | `Qwen3-Embedding-0.6B` er den kalibrerede model. Kalibrering kan ikke deles mellem embedding-modeller. |
| Evaluering standser efter **Abort** | Forventet adfærd. Allerede skrevne scoringer bliver i filen, og en senere evaluering fortsætter med resten. |
| En fil mangler i **Show benchmarks** | Kun filer med evaluerede svar opføres. En evaluering skal køre først. |
| En filterknap er nedtonet | Svarformen forekommer ikke i den valgte fil. Status- og metodeknapper vises kun, når deres værdier forekommer i filen. |