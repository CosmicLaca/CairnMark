# MCP eszköz és helyi SearXNG beállítása

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/tool-setup.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/tool-setup.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/tool-setup.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/tool-setup.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/tool-setup.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/tool-setup.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/tool-setup.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/tool-setup.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="tool-setup.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez az útmutató egy helyi SearXNG példány beállítását, valamint a CairnMarkhoz való csatlakoztatását írja le llama.cpp-kezelt vagy Custom MCP eszközökön keresztül. A SearXNG szabályozza, hogy mely keresőmotorok fussanak. A CairnMark szabályozza, hogy egy modell mely szolgáltatást, alműveleteket és kérés-alapértelmezéseket használhatja. Mindkét oldalon beállítás szükséges.

Minden szolgáltatás a localhosthoz kötött. A beállítás a CairnMark egyfelhasználós helyi környezetére vonatkozik, és nem alkalmas nyilvános SearXNG-telepítéshez.

## 1. A helyi SearXNG beállítása

A futó SearXNG folyamat `settings.yml` fájlja az irányadó. Ez eltérhet a letöltött forráskódban vagy a telepítőkönyvtárban lévő fájltól. A launcherek, illetve a `SEARXNG_SETTINGS_PATH` környezeti változó nevezi meg az aktív fájlt. A SearXNG minden módosítás után újraindul.

Gyakorlati helyi kiindulópont:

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

A GENERATE_A_RANDOM_SECRET-et egy egyedi értékkel helyettesítsék, például:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

A motorlista egy óvatos kiindulópont. A nyilvános motorok megváltoztathatják a viselkedést, elutasíthatják az automatizált forgalmat, regionális korlátozásokat alkalmazhatnak, vagy átmenetileg felfüggeszthetik a kéréseket. Egy kis, tesztelés után igazított működő halmaz megbízhatóbb, mint az összes motor engedélyezése.

A `safe_search: 0` korlátozás nélküli/ki, az `1` mérsékelt, a `2` szigorú. A limiter kikapcsolása csak privát localhost-példányhoz alkalmas.

## 2. A SearXNG ellenőrzése a CairnMark beállítása előtt

Egy közvetlen ellenőrzéssel megerősíthető, hogy a JSON API elérhető, és CairnMarktól függetlenül találatokat ad vissza:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

A keresési válasz nem üres `results` listát tartalmaz. A `unresponsive_engines` listán szereplő motor blokkolt lehet, sebességkorlátozásban lehet, vagy átmenetileg felfüggesztve. Ha a közvetlen kérés sem ad találatot, akkor a SearXNG konfigurációját kell javítani, mielőtt a csevegést vagy a modellt vizsgálnák.

## 3. A képkeresés beállítása és tesztelése

A SearXNG képkeresése **szöveges lekérdezéses képkeresés**. Az MCP eszköz egy olyan lekérdezést kap, mint a `Axel Rudi Pell concert`, és a hozzáillő forrásoldalakat, bélyegkép-URL-eket és közvetlen kép-URL-eket adja vissza. Nem kap feltöltött képbájtokat, és nem hajt végre pixelalapú, fordított képalapú egyeztetést.

Az aktív `settings.yml` a JSON válaszformátumot és legalább egy működő képmotort tart fenn. A `keep_only` mellett a képmotorok a szükséges általános motorok mellett szerepelnek. Minimális példa:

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

A motorok nevei és elérhetőségei a telepített SearXNG verziótól függnek. Más kiadások a `duckduckgo images` vagy `openverse` motorokat is elérhetik. Csak az érvényesek, amelyeket a futó szerver `http://127.0.0.1:8888/config` URL-je jelez. Egy motor továbbra is blokkolt, sebességkorlátozott vagy felfüggesztett lehet, így a további nevek nem garantálják a további találatokat.

A `settings.yml` módosítása és a SearXNG újraindítása után közvetlen képkeresési teszt:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

A működő válasz nem üres `results` listát tartalmaz. Az üres közvetlen válaszokat és a jelzett `unresponsive_engines` bejegyzéseket a SearXNG-ben kell javítani, mielőtt a CairnMarkot tesztelnék.

A **MCP settings** ablakban a SearXNG szülőszolgáltatás és a képkereső alművelet engedélyezve van. A motorválasztás üresen hagyása lehetővé teszi, hogy a szerver az aktív konfiguráció összes képmotorját használja, ami az első teszthez alkalmas. Példa csevegési kérés:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="./tools/tool-example-05.jpg" height="650px" alt="MCP tool example">

A segéd buborékban megjelenő SearXNG eszköz-hívás állapot megerősíti, hogy az eszköz lefutott. Az olyan kifejezések, mint a „szimulált találatok”, vagy eszköz-hívás nélküli példa-URL-ek azt jelentik, hogy a modell döntött amellett, hogy ne hívja meg az eszközt. Az ilyen találatok nem bizonyíték sikeres keresésre.

A fordított képkeresés a feltöltött kép bélyegképén lévő kereső ikont használja a felhasználói csevegésbuborékban. A CairnMark helyi másolatot ment, és új lapon megnyitja a Google Lens-t, a TinEye-t vagy a Yandex Images-t. A mentett másolat feltöltése azon lapon felhasználói művelet, amely megosztja a képpel azt a harmadik felet. A CairnMark automatikusan semmit sem küld. Ez a böngészős munkafolyamat független a SearXNG-től, és nem igényel `settings.yml` módosítást.

## 4. Hang- és videókeresés beállítása és tesztelése

A SearXNG a média kereséseket kategóriákra bontja. A videós eszközök általában a `videos` kategóriát kérdezik le. A zenei és rádiós eszközök általában a `music` kategóriát. Egy általános webkereső motor mindkét média kategóriában nem ad találatot.

A `keep_only` mellett a média motorok hozzáadódnak az aktív `settings.yml`-hez. Gyakorlati kiindulópont, amelyet a már használt általános és képmotorokkal kell kombinálni:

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

A motorok nevei, kategóriái és elérhetőségei a SearXNG kiadástól függnek. A futó szerver `/config` válasza az irányadó. Az a motor, amelyet az aktív verzió nem biztosít, eltávolítható a `keep_only` listából. A SearXNG minden `settings.yml` módosítás után újraindul.

Közvetlen videókeresési teszt:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Közvetlen zenei és rádiókeresési teszt:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

A nem üres válasz megerősíti, hogy a SearXNG média találatokat adott vissza. Egy találat URL-je továbbra is lehet weboldal, nem közvetlenül lejátszható stream vagy médiafájl. A Radio Browser az adók felfedezésére szolgál. Egy visszatett lejátszási listás oldal esetleg indexelést igényel, vagy egy másik SearXNG alműveletre van szükség ahhoz, hogy egy adó közvetlen stream URL-jét lehessen lekérni.

A **MCP settings** ablakban:

1. A SearXNG szülőszolgáltatás engedélyezve van.
2. A videAKERESŐ és/vagy zeneKERESŐ alműveletek engedélyezve vannak. Az eszköznevek a csatlakoztatott MCP szolgáltatástól származnak, és viselhetik a `searxng_` előtagot.
3. A **Search engine names** mező az első tesztben üresen marad, így a SearXNG a kért kategóriára engedélyezett összes motort használja.
4. Sikeres teszt után néhány pontos motornevet ki lehet választani. A mező több értéket is elfogad, és listaként küldi el őket.
5. A **Response Format** az eszközhasználathoz JSON-n marad. A SafeSearch szintet kiválasztják, a modellt elmentik, és a globális eszközhasználat engedélyezve van.

Példa videós kérésre:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="./tools/tool-example-06.jpg" width="600px" alt="MCP tool example">

Példa zenei kérésre:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="./tools/tool-example-07.jpg" width="600px" alt="MCP tool example">

Példa rádiós kérésre:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="./tools/tool-example-01.jpg" width="600px" alt="MCP tool example">

A felismert közvetlen stream linkek lusta hangvezérlőkké válnak. Egy közvetlen linket egy commonly használt hang kiterjesztés, vagy egy explicit címke, például a **Stream URL** azonosít. A lejátszási listák és a szokásos weboldal linkek linkként maradnak. A YouTube és Vimeo videóoldal URL-ek beágyazott lejátszókká válnak. A többi videószolgáltató külső link marad, hacsak nem adnak vissza támogatott közvetlen média URL-t.

## 5. A két CairnMark-csatlakozási típus

A CairnMark egy MCP szolgáltatást két független szolgáltatókon keresztül is megjeleníthet:

- A **llama.cpp** eszközöket az aktív llama.cpp szolgáltatóból fedezik fel. A llama.cpp szervernek már el kell indulnia a saját MCP konfigurációjával, például `--mcp-servers-config <path-to-mcp.json>`.
- A **Custom** eszközöket a `services/mcp.json` fájlban deklarálják, és a CairnMark indítja el vagy veszi fel velük a kapcsolatot.

A két bejegyzés egymás mellett létezhet, és külön mentett beállításaik vannak. A fő oldalon a tooltip azonosítja őket `[provider]::[service]` alakban, például `llama.cpp::searxng` és `custom::searxng`. A módosítások a használt szolgáltató bejegyzésére vonatkoznak.

## 6. Ajánlott CairnMark SearXNG beállítások

A csevegés oldalon a tool ikon megnyitja a **MCP settings** ablakot a SearXNG szolgáltatáshoz:

| Beállítás | Érték |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. A **Test access** megerősíti, hogy a végpont online. |
| Page | `1` szokásos keresésekhez. |
| Time range | **Any time**, hacsak a kérdés nem igényel dátumtartományt. |
| SafeSearch | `0` korlátozás nélküli/ki. |
| Engine selection | Kezdetben üres. Az üres kiválasztás az aktív SearXNG konfiguráció által engedélyezett motorokat használja. A motorok csak azután választhatók ki, hogy pontos nevük és elérhetőségük megerősítésre került. |
| Service and subtool switches | A fő szolgáltatáskapcsoló, és csak azok az alműveletek, amelyekre a modellnek szüksége van, például a `search`. A modellt elmentik. |
| Global tool use | A fő oldal tool ikonjának jobb egérgombos kattintásával engedélyezhető. Az ikon akkor is kattintható marad, amikor az eszközhasználat globálisan ki van kapcsolva. |

Ha egy beállítási mező több értéket támogat, a CairnMark a kiválasztást listaként küldi el. Több motor kiválasztása nem telepíti és nem aktiválja őket a SearXNG-ben. Csak arra korlátozza a kérést, hogy a szerveren már elérhető nevek szerepeljenek.

A **Status check** ismétli a végpont-ellenőrzéseket, anélkül, hogy minden MCP eszközt újraterjesztene. A **Refresh** akkor alkalmazandó, ha szolgáltatásokat vagy alműveleteket adtak hozzá, távolítottak el, vagy neveztek át. A cache-elt Custom eszköz-metaadatokat frissíti.

## 7. Az eszközhasználat tesztelése a csevegésben

A beállítás mentése után egy teszt kérés:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

A futás közben a segéd buborék megjeleníti a szolgáltatót, az eszközt és az eszköz-hívás körét. A végleges válaszban a sikeres URL-ek linkként jelennek meg.

## Hibaelhárítás

| Probléma | Ok és javítás |
| --- | --- |
| A közvetlen SearXNG kérések nem adnak találatot | A probléma a CairnMarkon kívül van. Az `unresponsive_engines` a hibás motorokat sorolja fel. A blokkolt motorokat el kell távolítani, az aktív `settings.yml`-t ellenőrizni kell, és a SearXNG-t újraindítani. A keresőmotorok HTTP 403/429 választ adhatnak vissza, vagy egy korábbi sikeres kérés után felfüggeszthetők. |
| Az általános keresés működik, a képkeresés nem ad találatot | A 3. fejezetben leírtak szerint kell közvetlenül lekérdezni az `images` kategóriát. Az aktív `settings.yml` legalább egy képmotort igényel, mert a hasonló nevű általános kereső motor nem szolgál ki képeket. Az `unresponsive_engines` elutasított hozzáférést, felfüggesztést, időtúllépést vagy sebességkorlátozást jelez. A CairnMark motorválasztása addig marad üres, amíg a szerver alapértelmezett képkeresése működik, utána a `/config`-ból származó pontos nevekkel korlátozható. Több működő képmotor hasznos, mert a nyilvános motorok egymástól függetlenül utasítják el az automatizált kéréseket. |
| Egy kép megjelenik a keresési adatokban, de nem tölt be a csevegésbuborékban | A forrásoldal CAPTCHA-val, lejáró tokennel, hotlink-korlátozással vagy bejelentkezéssel korlátozza a képet. Az MCP kapcsolat működik. |
| Az általános keresés működik, a hang- vagy videókeresés nem ad találatot | A 4. fejezet PowerShell-példáival kell közvetlenül lekérdezni a `music` vagy `videos` kategóriát. Az aktív `settings.yml` olyan motorokat igényel, amelyek ezt a kategóriát kiszolgálják. Az `unresponsive_engines` blokkolt, felfüggesztett, sebességkorlátozott vagy nem támogatott motorokat sorol fel, amelyeket el kell távolítani vagy ki kell váltani. A CairnMark motorválasztása addig marad üres, amíg a közvetlen kategória-keresés működik, utána a `/config`-ból származó pontos nevekkel korlátozható. A zeneKERESŐ vagy videAKERESŐ alműveletet, a szülőszolgáltatást és a globális eszközhasználatot is engedélyezni kell. |
| Találatok jelennek meg, de lejátszó nem látható | A keresési oldalak, a lejátszási lista-index oldalak és a nem támogatott videószolgáltatók normál linkek maradnak. Egy közvetlen stream URL-re, vagy közvetlen YouTube/Vimeo megtekintési URL-re irányuló kérés, a média linkek kitalálásának tilalmával, lejátszható URL-eket ad. |
| A közvetlen kérések működnek, a CairnMark nem ad találatot | A `llama.cpp::searxng` és a `custom::searxng` független beállításokkal rendelkezik, ezért a megfelelő szolgáltató bejegyzést kell engedélyezni. A motorválasztás törlése és mentése helyreállítja a szerver alapértelmezéseit. A `search` alműveletet, a szülőszolgáltatás kapcsolóját és a globális eszközhasználatot engedélyezni kell. A **Status check** ismétli a végpont-ellenőrzéseket, a **Refresh** pedig a szolgáltatás definícióján vagy eszközein végzett módosítások után alkalmazandó. |
| Egy motor megjelenik a beállítási listában, de nem működik | A beállítási séma olyan nevet ajánlhat fel, amelyet a futó SearXNG példány nem biztosít vagy nem engedélyez. A futó szerver az irányadó. A `/config` válasz, vagy az MCP service eszközlistája mutatja az érvényes neveket. |

### Formátum-elvárások

A SearXNG általában a HTML felülete mellett `json`, `csv` és `rss` formátumokat biztosít géppel olvasható válaszformátumként. Egy MCP szerver alakíthatja az eredményt Markdownná a modell számára, és csak a saját eszköz-sémája által deklarált mezőket fogadja el. A CairnMark a támogatott, mentett alapértelmezéseket továbbítja, és nem ad hozzá nem támogatott formátum-argumentumot egy eszköz-híváshoz.