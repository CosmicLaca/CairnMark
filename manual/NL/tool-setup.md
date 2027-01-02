# MCP-tool en lokale SearXNG-configuratie

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/tool-setup.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/tool-setup.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/tool-setup.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/tool-setup.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/tool-setup.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./tool-setup.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/tool-setup.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/tool-setup.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/tool-setup.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Deze gids beschrijft de configuratie van een lokale SearXNG-instantie en de verbinding daarmee naar CairnMark via llama.cpp-beheerde of aangepaste MCP-tools. SearXNG bepaalt welke zoekmachines draaien. CairnMark bepaalt welke service, subtools en requeststandaarden een model mag gebruiken. Beide kanten vereisen configuratie.

Alle services blijven gebonden aan localhost. De opzet is gericht op de local environment voor één gebruiker van CairnMark en is niet geschikt voor een openbare SearXNG-implementatie.

<a id="1-configure-local-searxng"></a>
## 1. Lokale SearXNG configureren

Van toepassing is de `settings.yml` van het draaiende SearXNG-proces. Deze kan afwijken van het bestand in de gedownloade bron- of installer-map. De launcher of de omgevingsvariabele `SEARXNG_SETTINGS_PATH` geeft het actieve bestandspad aan. SearXNG wordt na elke wijziging herstart.

Een praktisch uitgangspunt voor lokaal gebruik:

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

De placeholder-secret wordt vervangen door een unieke waarde, bijvoorbeeld:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

De engine-lijst is een conservatief uitgangspunt. Openbare engines kunnen het gedrag wijzigen, geautomatiseerd verkeer weigeren, regionale beperkingen toepassen of verzoeken tijdelijk opschorten. Een kleine, na het testen bijgestelde werkset is betrouwbaarder dan het inschakelen van elke engine.

`safe_search: 0` betekent onbeperkt/uit, `1` gematigd, `2` strikt. Het uitschakelen van de limiter is alleen geschikt voor een private localhost-instantie.

<a id="2-verify-searxng-before-configuring-cairnmark"></a>
## 2. SearXNG verifiëren vóór het configureren van CairnMark

Een directe controle bevestigt dat de JSON-API bereikbaar is en onafhankelijk van CairnMark resultaten teruggeeft:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

De zoekrespons bevat een niet-lege `results`-lijst. Een engine in `unresponsive_engines` kan geblokkeerd, gerate-limited of tijdelijk opgeschort zijn. Wanneer het directe verzoek ook geen resultaten oplevert, wordt de SearXNG-configuratie gerepareerd voordat de chat of het model wordt onderzocht.

<a id="3-configure-and-test-image-search"></a>
## 3. Afbeeldingzoeken configureren en testen

Het afbeeldingzoeken van SearXNG is een **afbeeldingzoeken op basis van een tekstquery**. De MCP-tool ontvangt een query zoals `Axel Rudi Pell concert` en geeft overeenkomende bronpagina's, thumbnail-URL's en direct-image-URL's terug. De tool ontvangt geen geüploade afbeeldingsbytes en voert geen pixelgebaseerde reverse-image matching uit.

De actieve `settings.yml` houdt het JSON-responsformaat en minstens één werkende image-engine vast. Met `keep_only` worden de image-engines naast de vereiste general-engines vermeld. Minimale voorbeeld:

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

Enginamen en beschikbaarheid hangen af van de geïnstalleerde versie van SearXNG. Andere releases kunnen engines zoals `duckduckgo images` of `openverse` beschikbaar stellen. Alleen de namen die `http://127.0.0.1:8888/config` van de draaiende server meldt, zijn geldig. Een engine kan desalniettemin geblokkeerd, gerate-limited of opgeschort zijn, dus extra namen garanderen niet extra resultaten.

Na een wijziging in `settings.yml` en een herstart van SearXNG: een directe test van het afbeeldingzoeken:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Een werkende respons heeft een niet-lege `results`-lijst. Lege directe responsen en gemelde `unresponsive_engines` worden in SearXNG verholpen voordat CairnMark wordt getest.

In **MCP settings** worden de SearXNG-ouderservice en het bijbehorende subtool voor afbeeldingzoeken ingeschakeld. Een lege engine-selectie laat de server alle image-engines van de actieve configuratie gebruiken, wat voor de eerste test geschikt is. Voorbeeld van een chatrequest:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="MCP tool example">

Een SearXNG tool-call-status in de assistant bubble bevestigt dat de tool is uitgevoerd. Zinnen zoals "simulated results", of voorbeeld-URL's zonder een tool-call-ronde, betekenen dat het model ervoor koos de tool niet aan te roepen. Dergelijke resultaten zijn geen bewijs van een geslaagde zoekopdracht.

Reverse-image search gebruikt het zoekpictogram op de thumbnail van de geüploade afbeelding in een chat bubble van de gebruiker. CairnMark bewaart een lokale kopie en opent Google Lens, TinEye of Yandex Images in een nieuw tabblad. Het uploaden van de bewaarde kopie op die pagina is een gebruikersactie waarmee de afbeelding met die derde partij wordt gedeeld. CairnMark verzendt niets automatisch. Deze browserworkflow is onafhankelijk van SearXNG en vereist geen wijziging in `settings.yml`.

<a id="4-configure-and-test-audio-and-video-search"></a>
## 4. Audio- en videozoeken configureren en testen

SearXNG splitst mediazoekopdrachten op in categorieën. Video-tools vragen doorgaans de categorie `videos` aan. Muziek- en radio-tools vragen doorgaans `music` aan. Een gewone webzoekmachine levert in geen van beide mediacategorieën resultaten.

Met `keep_only` worden de media-engines toegevoegd aan de actieve `settings.yml`. Een praktisch uitgangspunt, te combineren met de al in gebruik zijnde general- en image-engines:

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

Enginamen, categorieën en beschikbaarheid verschillen per SearXNG-release. De `/config`-respons van de draaiende server is de referentie. Een engine die de actieve versie niet beschikbaar stelt, wordt uit `keep_only` verwijderd. SearXNG wordt na elke wijziging in `settings.yml` herstart.

Directe test van het videozoeken:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Directe test van het muziek- en radiozoeken:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Een niet-lege respons bevestigt dat SearXNG mediaresultaten heeft teruggegeven. Een result-URL kan nog steeds een webpagina zijn en geen direct af te spelen stream- of mediabestand. Radio Browser dient voor het vinden van zenders. Een teruggegeven playlistpagina moet mogelijk worden gecrawld, of er moet een andere SearXNG-subtool worden gebruikt, om de directe stream-URL van een zender te verkrijgen.

In **MCP settings**:

1. De SearXNG-ouderservice wordt ingeschakeld.
2. De subtools voor videozoeken en/of muziekzoeken worden ingeschakeld. Toolnamen komen van de verbonden MCP-service en kunnen het prefix `searxng_` dragen.
3. **Search engine names** blijft leeg voor de eerste test, zodat SearXNG alle voor de gevraagde categorie ingeschakelde engines gebruikt.
4. Na een geslaagde test kunnen enkele exacte enginamen worden geselecteerd. Het veld accepteert meerdere waarden en verzendt deze als een lijst.
5. **Response Format** blijft op JSON staan voor toolgebruik. Het SafeSearch-niveau wordt gekozen, de modal wordt opgeslagen en global tool use wordt ingeschakeld.

Voorbeeld van een videorequest:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="MCP tool example">

Voorbeeld van een muziekrequest:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="MCP tool example">

Voorbeeld van een radiorequest:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="MCP tool example">

Herkende directe streamlinks worden lazy audio controls. Een directe link wordt herkend aan een gangbare audio-extensie of een expliciet label zoals **Stream URL**. Playlistpagina's en gewone website-links blijven links. URL's van YouTube- en Vimeo-videopagina's worden ingesloten players. Andere videoaanbieders blijven externe links, tenzij ze een ondersteunde direct-media-URL teruggeven.

<a id="5-the-two-cairnmark-connection-types"></a>
## 5. De twee verbindingstypen van CairnMark

CairnMark kan één MCP-service tonen via twee onafhankelijke providers:

- Tools van **llama.cpp** worden ontdekt via de actieve llama.cpp-provider. De llama.cpp-server moet al met de MCP-configuratie zijn gestart, bijvoorbeeld `--mcp-servers-config <path-to-mcp.json>`.
- **Custom**-tools worden gedeclareerd in `services/mcp.json` en worden gestart of benaderd door CairnMark.

Beide vermeldingen kunnen naast elkaar bestaan en hebben aparte opgeslagen instellingen. De tooltip op de hoofdpagina identificeert ze als `[provider]::[service]`, bijvoorbeeld `llama.cpp::searxng` en `custom::searxng`. Wijzigingen zijn van toepassing op de vermelding van de provider die in gebruik is.

<a id="6-recommended-cairnmark-searxng-settings"></a>
## 6. Aanbevolen CairnMark SearXNG-instellingen

Het toolpictogram opent in de chat **MCP settings** voor de SearXNG-service:

| Instelling | Waarde |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. **Test access** bevestigt dat het endpoint online is. |
| Page | `1` voor gewone zoekopdrachten. |
| Time range | **Any time**, tenzij de vraag een datumreeks vereist. |
| SafeSearch | `0` betekent onbeperkt/uit. |
| Engine selection | Initiële leeg. Een lege selectie gebruikt de engines die door de actieve SearXNG-configuratie zijn ingeschakeld. Engines worden pas geselecteerd nadat hun exacte namen en beschikbaarheid zijn bevestigd. |
| Service- en subtool-schakelaars | De hoofdschakelaar van de service en alleen de subtools die het model nodig heeft, zoals `search`. De modal wordt opgeslagen. |
| Global tool use | Ingeschakeld via een rechtermuisklik op het toolpictogram van de hoofdpagina. Het pictogram blijft klikbaar terwijl toolgebruik globaal is uitgeschakeld. |

Wanneer een selectieveld meerdere waarden ondersteunt, verzendt CairnMark de selectie als een lijst. Het selecteren van meerdere engines installeert of activeert deze niet op SearXNG. Het beperkt een verzoek tot namen die al op de server beschikbaar zijn.

**Status check** herhaalt de endpointcontroles zonder elke MCP-tool opnieuw te ontdekken. **Refresh** is van toepassing wanneer services of subtools zijn toegevoegd, verwijderd of hernoemd. Het ververst de gecachte metadata van Custom-tools.

<a id="7-test-tool-use-in-chat"></a>
## 7. Toolgebruik in de chat testen

Na het opslaan van de opzet: een testrequest:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

Tijdens de uitvoering toont de assistant bubble de provider, de tool en de tool-call-ronde. Geslaagde URL's in het eindantwoord worden weergegeven als links.

<a id="troubleshooting"></a>
## Probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| Directe SearXNG-verzoeken geven geen resultaten | Het probleem ligt buiten CairnMark. `unresponsive_engines` somt de mislukte engines op. Geblokkeerde engines worden verwijderd, de actieve `settings.yml` wordt gecontroleerd en SearXNG wordt herstart. Zoekmachines kunnen HTTP 403/429-responsen teruggeven of na een eerder geslaagd verzoek worden opgeschort. |
| Algemeen zoeken werkt, afbeeldingzoeken geeft geen resultaten | De categorie `images` wordt rechtstreeks bevraagd, zoals in sectie 3. De actieve `settings.yml` heeft minstens één image-engine nodig, omdat een vergelijkbaar genoemde general-search-engine geen afbeeldingen levert. `unresponsive_engines` toont access-denied-, opschorting-, timeout- of rate-limit-fouten. De engine-selectie van CairnMark blijft leeg totdat het standaardafbeeldingzoeken van de server werkt; daarna wordt het beperkt tot exacte namen uit `/config`. Meer dan één werkende image-engine helpt, omdat openbare engines geautomatiseerde verzoeken onafhankelijk van elkaar weigeren. |
| Een afbeelding verschijnt in de zoekgegevens maar laadt niet in de chat bubble | De bronwebsite beperkt de afbeelding via een CAPTCHA, een verlopen token, een hotlink-beperking of een login. De MCP-verbinding werkt. |
| Algemeen zoeken werkt, audio- of videozoeken geeft geen resultaten | De categorie `music` of `videos` wordt rechtstreeks bevraagd met de PowerShell-voorbeelden in sectie 4. De actieve `settings.yml` heeft engines nodig die die categorie leveren. `unresponsive_engines` somt geblokkeerde, opgeschorte, gerate-limited of niet-ondersteunde engines op; deze worden verwijderd of vervangen. De engine-selectie van CairnMark blijft leeg totdat het directe categorieonderzoek werkt; daarna wordt het beperkt tot exacte namen uit `/config`. Het subtool voor muziekzoeken of videozoeken, de bijbehorende ouderservice en global tool use moeten allemaal zijn ingeschakeld. |
| Resultaten verschijnen maar er wordt geen player getoond | Zoekpagina's, playlist-indexpagina's en niet-ondersteunde videohosts blijven gewone links. Een verzoek om een directe stream-URL of een directe YouTube/Vimeo-watch-URL, met de instructie geen medialinks te verzinnen, geeft af te spelen URL's. |
| Directe verzoeken werken, CairnMark geeft geen resultaten | `llama.cpp::searxng` en `custom::searxng` hebben onafhankelijke instellingen, dus de juiste provider-vermelding moet zijn ingeschakeld. Het wissen van de engine-selectie en het opslaan herstelt de serverstandaarden. Het subtool `search`, de ouderdienstschakelaar en global tool use moeten zijn ingeschakeld. **Status check** herhaalt de endpointcontroles, en **Refresh** is van toepassing na wijzigingen in de servicedefinitie of de bijbehorende tools. |
| Een engine verschijnt in de opzetlijst maar werkt niet | Het opzetschema kan een naam aanbieden die de draaiende SearXNG-instantie niet beschikbaar stelt of niet toestaat. De draaiende server is leidend. De `/config`-respons of de engine-list-tool van de MCP-service toont de geldige namen. |

<a id="format-expectations"></a>
### Verwachtingen ten aanzien van het formaat

SearXNG stelt doorgaans `json`, `csv` en `rss` beschikbaar als machine-leesbare responsformaten, naast de HTML-interface. Een MCP-server kan een resultaat naar Markdown voor het model omzetten en accepteert alleen de velden die in het eigen tool-schema zijn gedeclareerd. CairnMark geeft ondersteunde opgeslagen standaarden door en voegt geen niet-ondersteund formaatargument toe aan een tool call.