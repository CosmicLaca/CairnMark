# Opsætning af MCP-værktøj og lokal SearXNG

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/tool-setup.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/tool-setup.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/tool-setup.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/tool-setup.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/tool-setup.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/tool-setup.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/tool-setup.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="tool-setup.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/tool-setup.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Denne guide beskriver konfigurationen af en lokal SearXNG-instans og forbindelsen til CairnMark via værktøjstyper administreret af llama.cpp eller Custom MCP-værktøjer. SearXNG styrer, hvilke søgemaskiner der køres. CairnMark styrer, hvilken tjeneste, hvilke subværktøjer og hvilke standardværdier for forespørgsler en model må bruge. Begge parter kræver konfiguration.

Alle tjenester er bundet til localhost. Opsætningen er målrettet CairnMarks miljø med en enkelt bruger lokalt og er ikke egnet til en offentlig SearXNG-driftsætning.

## 1. Konfigurér lokal SearXNG

`settings.yml` for den kørende SearXNG-proces er gældende. Den kan afvige fra filen i den downloadede kilde- eller installermappe. Launcheren eller miljøvariablen `SEARXNG_SETTINGS_PATH` angiver den aktive fil. SearXNG genstartes efter hver ændring.

Et praktisk udgangspunkt lokalt:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - mwmbl
      - wikipedia
      - github
      - stackoverflow

general:
  debug: false
  instance_name: "Local SearXNG"

server:
  bind_address: "127.0.0.1"
  port: 8888
  secret_key: "GENERATE_A_RANDOM_SECRET"
  limiter: false
  public_instance: false
  image_proxy: false

search:
  safe_search: 0
  default_lang: "all"
  formats:
    - html
    - json
    - csv
    - rss

outgoing:
  request_timeout: 10.0
  max_request_timeout: 20.0
  pool_connections: 100
  pool_maxsize: 20
  enable_http2: true

engines:
  - name: bing
    disabled: false
  - name: yahoo
    disabled: false
  - name: mwmbl
    disabled: false
  - name: wikipedia
    disabled: false
  - name: github
    disabled: false
  - name: stackoverflow
    disabled: false
```

Pladsholderen hemmeligheden erstattes med en unik værdi, for eksempel:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Motorlisten er et konservativt udgangspunkt. Offentlige motorer kan ændre adfærd, afvise automatiseret trafik, anvende regionale begrænsninger eller midlertidigt suspendere forespørgsler. En lille, fungerende sæt, der justeres efter test, er mere pålidelig end at aktivere hver eneste motor.

`safe_search: 0` er ubegrænset/Slået fra, `1` moderat, `2` streng. At deaktivere limiteren er kun egnet til en privat localhost-instans.

## 2. Bekræft SearXNG, før CairnMark konfigureres

En direkte kontrol bekræfter, at JSON-API'et er tilgængeligt, og returnerer resultater uafhængigt af CairnMark:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

Svar fra søgningen indeholder en `results`-liste, der ikke er tom. En motor i `unresponsive_engines` kan være blokeret, hastighedsbegrænset eller midlertidigt suspenderet. Når den direkte forespørgsel heller ikke returnerer resultater, rettes SearXNG-konfigurationen, før chatten eller modellen undersøges.

## 3. Konfigurér og test billedsøgning

SearXNGs billedsøgning er en **billedsøgning med tekstspørgsmål**. MCP-værktøjet modtager en forespørgsel som f.eks. `Axel Rudi Pell concert` og returnerer matchende kildesider, thumbnail-URL'er og direkte billed-URL'er. Det modtager ingen uploadede billedbytes og udfører ingen pixelbaseret matchning af billeder i omvendt retning.

Den aktive `settings.yml` fastholder JSON-svarsformatet og mindst én fungerende billedmotor. Med `keep_only` anføres billedmotorerne sammen med de påkrævede generelle motorer. Minimalt eksempel:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - bing images
      - google images

search:
  safe_search: 0
  formats:
    - html
    - json
```

Motorernes navne og tilgængelighed afhænger af den installerede SearXNG-version. Andre udgivelser kan omfatte motorer som `duckduckgo images` eller `openverse`. Kun navne, der rapporteres af `http://127.0.0.1:8888/config` på den kørende server, er gyldige. En motor kan stadig være blokeret, hastighedsbegrænset eller suspenderet, så yderligere navne garanterer ikke flere resultater.

Efter en ændring af `settings.yml` og en genstart af SearXNG udføres en direkte test af billedsøgning:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Et fungerende svar har en `results`-liste, der ikke er tom. Tomme direkte svar og rapporterede `unresponsive_engines` rettes i SearXNG, før CairnMark testes.

I **MCP settings** aktiveres SearXNG's overordnede tjeneste og dens subværktøj til billedsøgning. Et tomt motorvalg lader serveren bruge alle billedmotorer i dens aktive konfiguration, hvilket passer til den første test. Eksempel på en forespørgsel i chatten:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="Eksempel på MCP-værktøj">

En status for SearXNG-værktjekald i assistentens boble bekræfter, at værktøjet kørte. Fraser som "simulerede resultater" eller eksempel-URL'er uden et værktjekaldsrunde betyder, at modellen valgte ikke at kalde værktøjet. Sådanne resultater er ikke et bevis på en vellykket søgning.

Søgning med omvendt retning bruger søgeikonet på det uploadede billedminiature i en brugerboble i chatten. CairnMark gemmer en lokal kopi og åbner Google Lens, TinEye eller Yandex Images i en ny fane. At uploade den gemte kopi på den side er en brugshandling, der deler billedet med den pågældende tredjepart. CairnMark overfører intet automatisk. Dette browserworkflow er uafhængigt af SearXNG og kræver ingen ændring af `settings.yml`.

## 4. Konfigurér og test lyd- og videosøgning

SearXNG adskiller mediasøgninger i kategorier. Videoværktøjer forespørger normalt kategorien `videos`. Musik- og radioværktøjer forespørger normalt `music`. En almindelig websøgemaskine leverer ingen resultater i nogen af de to mediekategorier.

Med `keep_only` tilføjes mediemotorerne til den aktive `settings.yml`. Et praktisk udgangspunkt, som skal kombineres med de generelle og billedmotorer, der allerede er i brug:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - bing videos
      - youtube
      - dailymotion
      - vimeo
      - bandcamp
      - genius
      - mixcloud
      - soundcloud
      - radio browser

search:
  safe_search: 0
  formats:
    - html
    - json

engines:
  - name: bing videos
    disabled: false
  - name: youtube
    disabled: false
  - name: dailymotion
    disabled: false
  - name: vimeo
    disabled: false
  - name: bandcamp
    disabled: false
  - name: genius
    disabled: false
  - name: mixcloud
    disabled: false
  - name: soundcloud
    disabled: false
  - name: radio browser
    disabled: false
```

Motorernes navne, kategorier og tilgængelighed varierer efter SearXNG-udgivelse. `/config`-svaret fra den kørende server er reference. En motor, som den aktive version ikke omfatter, fjernes fra `keep_only`. SearXNG genstartes efter hver ændring af `settings.yml`.

Direkte test af videosøgning:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Direkte test af musik- og radiøsøgning:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Et svar, der ikke er tomt, bekræfter, at SearXNG returnerede medieresultater. En resultat-URL kan stadig være en webside og ikke en direkte afspillbar stream eller mediafil. Radio Browser tjener til opdagelse af stationer. En returneret playlisteside skal muligvis crawles, eller der skal bruges et andet SearXNG-subværktøj, for at indhente en stations direkte stream-URL.

I **MCP settings**:

1. SearXNG's overordnede tjeneste aktiveres.
2. Subværktøjerne til videosøgning og/eller musikssøgning aktiveres. Værktøjsnavne stammer fra den tilsluttede MCP-tjeneste og kan bære præfikset `searxng_`.
3. **Search engine names** forbliver tomt under den første test, så SearXNG bruger alle motorer, der er aktiveret for den forespurgte kategori.
4. Efter en vellykket test kan flere præcise motornavne vælges. Feltet accepterer flere værdier og sender dem som en liste.
5. **Response Format** forbliver på JSON til brug af værktøjet. SafeSearch-niveauet vælges, modalen gemmes, og globalt værktøjsbrug aktiveres.

Eksempel på en videoforespørgsel:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="Eksempel på MCP-værktøj">

Eksempel på en musikforespørgsel:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="Eksempel på MCP-værktøj">

Eksempel på en radioforespørgsel:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="Eksempel på MCP-værktøj">

Genkendte direkte stream-links bliver til lydafspilningskontroller, der indlæses sent. Et direkte link genkendes ved en almindelig lydendelse eller en eksplicit etiket som f.eks. **Stream URL**. Playlister og almindelige websidelinks forbliver links. YouTube- og Vimeo-URL'er til videosider bliver til indlejrede afspillere. Andre videoudbydere forbliver eksterne links, medmindre de returnerer en understøttet direkte media-URL.

## 5. De to CairnMark-forbindelsestyper

CairnMark kan vise én MCP-tjeneste gennem to uafhængige udbydere:

- **llama.cpp**-værktøjer opdages fra den aktive llama.cpp-udbyder. llama.cpp-serveren skal allerede være startet med sin MCP-konfiguration, f.eks. `--mcp-servers-config <path-to-mcp.json>`.
- **Custom**-værktøjer er erklæret i `services/mcp.json` og startes eller afbrydes af CairnMark.

Begge typer kan eksistere samtidig og har hver deres gemte indstillinger. Værktøjsmærkaten på hovedsiden identificerer dem som `[provider]::[service]`, for eksempel `llama.cpp::searxng` og `custom::searxng`. Ændringer gælder for den post for den udbyder, der er i brug.

## 6. Anbefalede CairnMark-indstillinger for SearXNG

Værktøjsikonet på chatten åbner **MCP settings** for SearXNG-tjenesten:

| Indstilling | Værdi |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. **Test access** bekræfter, at endpointet er online. |
| Page | `1` for almindelige søgninger. |
| Time range | **Any time**, medmindre spørgsmålet kræver et datointerval. |
| SafeSearch | `0` er ubegrænset/Slået fra. |
| Engine selection | Tomt indledningsvis. Et tomt valg bruger de motorer, som den aktive SearXNG-konfiguration har aktiveret. Motorer vælges først, efter at deres præcise navne og tilgængelighed er bekræftet. |
| Tjeneste- og subværktjekontakter | Hovedtjenestens kontakt og kun de subværktøjer, som modellen har brug for, f.eks. `search`. Modalen gemmes. |
| Global tool use | Aktiveres ved at højreklikke på værktøjsikonet på hovedsiden. Ikonet forbliver klikbart, selv om værktøjsbrug er deaktiveret globalt. |

Når et opsætningsfelt understøtter flere værdier, sender CairnMark valget som en liste. At vælge flere motorer installerer eller aktiverer dem ikke på SearXNG. Det begrænser en forespørgsel til navne, der allerede er tilgængelige på serveren.

**Status check** gentager endpointkontrollerne uden at genindlæse alle MCP-værktøjer. **Refresh** bruges, når der er tilføjet, fjernet eller omdøbt tjenester eller subværktøjer. Det opdaterer de cachelagrede metadata for Custom-værktøjer.

## 7. Test værktøjsbrug i chatten

Efter lagring af opsætningen udføres en testforespørgsel:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

Under eksekveringen viser assistentens boble udbyderen, værktøjet og værktjekaldsrunden. Vellykkede URL'er i det endelige svar vises som links.

### Formateringsforventninger

SearXNG omfatter normalt `json`, `csv` og `rss` som maskinlæsbare svarsformater ud over sin HTML-grænseflade. En MCP-server kan omdanne et resultat til Markdown til modellen og accepterer kun de felter, der er erklæret i sit eget værktøjskema. CairnMark videresender understøttede gemte standardværdier og tilføjer ikke et ikke-understøttet formatargument til et værktjekald.

## Fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| Direkte SearXNG-forespørgsler returnerer ingen resultater | Problemet ligger uden for CairnMark. `unresponsive_engines` opregner motorer, der fejler. Blokerede motorer fjernes, den aktive `settings.yml` gennemgås, og SearXNG genstartes. Søgemaskiner kan returnere HTTP 403/429-svar eller blive suspenderet efter en tidligere vellykket forespørgsel. |
| Generel søgning virker, men billedsøgning returnerer ingen resultater | Kategorien `images` forespørges direkte, som i afsnit 3. Den aktive `settings.yml` skal indeholde mindst én billedmotor, fordi en lignende navngivet generel søgemaskine ikke leverer billeder. `unresponsive_engines` viser fejl af typen adgang nægtet, suspendering, timeout eller hastighedsbegrænsning. CairnMarks motorvalg forbliver tomt, indtil serverens standardbilledsøgning virker, og begrænses derefter til præcise navne fra `/config`. Mere end én fungerende billedmotor er en fordel, fordi offentlige motorer uafhængigt afviser automatiserede forespørgsler. |
| Et billede vises i søgedata, men indlæses ikke i chatboblen | Kildesiden begrænser billedet gennem en CAPTCHA, et udløbet token, en hotlink-begrænsning eller login. MCP-forbindelsen virker. |
| Generel søgning virker, men lyd- eller videosøgning returnerer ingen resultater | Kategorien `music` eller `videos` forespørges direkte med PowerShell-eksemplerne i afsnit 4. Den aktive `settings.yml` skal indeholde motorer, der leverer den pågældende kategori. `unresponsive_engines` opregner motorer, der er blokeret, suspenderet, hastighedsbegrænset eller ikke-understøttet, og som fjernes eller udskiftes. CairnMarks motorvalg forbliver tomt, indtil den direkte kategorisøgning virker, og begrænses derefter til præcise navne fra `/config`. Subværktøjet til musik- eller videosøgning, dets overordnede tjeneste og globalt værktøjsbrug skal alle være aktiveret. |
| Der vises resultater, men ingen afspiller | Søgesider, playlisteindekssider og ikke-understøttede videohostinger forbliver almindelige links. En forespørgsel om en direkte stream-URL eller en direkte YouTube/Vimeo-watch-URL, med instruktionen om ikke at opfinde medialinks, returnerer afspillbare URL'er. |
| Direkte forespørgsler virker, men CairnMark returnerer ingen resultater | `llama.cpp::searxng` og `custom::searxng` har uafhængige indstillinger, så det korrekte udbyderpost skal aktiveres. At rydde motorvalget og gemme gendanner serverstandarderne. Subværktøjet `search`, kontakten for dets overordnede tjeneste og globalt værktøjsbrug skal være aktiveret. **Status check** gentager endpointkontrollerne, og **Refresh** bruges efter ændringer i tjenestedefinitionen eller dens værktøjer. |
| En motor vises i opsætningslisten, men virker ikke | Opsætningsskemaet kan tilbyde et navn, som den kørende SearXNG-instans ikke omfatter eller tillader. Den kørende server er afgørende. Dets `/config`-svar eller MCP-tjenestens motorliste-værktøj viser de gyldige navne. |