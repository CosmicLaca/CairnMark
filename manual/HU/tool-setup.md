# MCP eszköz és helyi SearXNG beállítása

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/tool-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="tool-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez az útmutató elmagyarázza, hogyan állítható be egy helyi SearXNG példány, és hogyan csatlakoztatható ez CairnMarkhoz
llama.cpp-kezelt vagy Egyedi (Custom) MCP eszközökön keresztül. Mindkét oldalon
megfelelő konfigurációra van szükség: a SearXNG szabályozza, hogy a keresőmotorok
valójában melyek fussanak, míg a CairnMark szabályozza, hogy a modell mely
szolgáltatást, alműveleteket (subtool) és kérés-alapértelmezéseket használhatja.

Minden szolgáltatást localhosthoz kötve tartsjon. Ez a beállítás a CairnMark
egyetlen felhasználós helyi környezetére való, nem nyilvános SearXNG-telepítésre.

## 1. Helyi SearXNG konfigurálása

Szerkessze a futó SearXNG folyamat által használt `settings.yml` fájlt. Ez
nem mindig a letöltött forráskódban vagy a telepítőkönyvtárban található fájl.
Ellenőrizze az indítót vagy a `SEARXNG_SETTINGS_PATH` környezeti változót az
aktív fájl megtalálásához, majd minden módosítás után indítsa újra a SearXNG-et.

A következő egy gyakorlati helyi kiindulópont:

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

Hozzon létre egyedi titkot a helyőrző másolása helyett. Például:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

A motorlista egy óvatos kiindulópont, nem végleges, általános lista. A
nyilvános motorok megváltoztathatják a viselkedésüket, elutasíthatják az
automatizált forgalmat, regionális korlátozásokat alkalmazhatnak, vagy
átmenetileg felfüggeszthetik a kéréseket. Ne engedjen minden motort vakon.
Kezdjen egy kis, működő halmazzal, és állítsa be testing után.

A `safe_search: 0` korlátozás nélküli/ki, az `1` mérsékelt, a `2`
szigorú. A limiter letiltása csak privát localhost-példány esetén
megfelelő.

## 2. A SearXNG ellenőrzése a CairnMark konfigurálása előtt

Először ellenőrizze, hogy a JSON API elérhető-e, és CairnMarktól függetlenül
visszaad-e találatokat:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

A keresési válasznak nem üres `results` listát kell tartalmaznia. Vizsgálja meg
az `unresponsive_engines` mezőt is: ott szereplő motor blokkolt lehet,
kéréskorlátozásban lehet, vagy átmenetileg felfüggesztve. Ha a közvetlen API
kérésnek sincs találatata, javítsa a helyi SearXNG konfigurációt, mielőtt a
beszélgetést vagy a modellt hibakeresné.

## 3. Képkeresés konfigurálása és tesztelése

A SearXNG képkeresése **szövegkéréses képkeresés**. Az MCP eszköz egy `Axel Rudi Pell concert`
lekérdezést kap, majd a hozzáillő forrásoldalakat,
bélyegkép-URL-eket és közvetlen képk-URL-eket adja vissza. Nem kapja meg a
feltöltött kép bájtoljait, és nem tud pixelalapú, fordított képalapú
párpárosítást végezni.

Az aktív `settings.yml` fájlnak meg kell tartania a JSON válaszformátumot és
legalább egy működő képmotort. Ha a `keep_only` van használva, a szükséges
általános motorok mellé vegye fel a képmotorokat is. Egy minimális példa:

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

A motornevek és elérhetőségük a telepített SearXNG verziótól függnek. A többi
kiadás `duckduckgo images` vagy `openverse` motorokat is nyújthat. Ellenőrizze a
`http://127.0.0.1:8888/config` címet, és csak a futó szerver által jelentett
neveket használja. Egy motor továbbra is blokkolt, kéréskorlátozott vagy
átmenetileg felfüggesztett lehet, így a többi név hozzáadása nem garantál több
találatot.

Indítsa újra a SearXNG-et a `settings.yml` módosítása után, majd tesztelje a
képkeresést közvetlenül:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

A működő válaszban nem üres `results` lista található. A CairnMark tesztelése
előtt javítsa meg a SearXNG-ben az üres közvetlen válaszokat vagy a jelentett
`unresponsive_engines` bejegyzéseket.

Az **MCP beállításokban** engedje meg a SearXNG szülő szolgáltatást és a
képkereső alműveletét (subtool). Az első teszthez hagyja üresen a motor
kiválasztását, hogy a szerver az aktív konfigurációjában engedélyezett összes
képmotort felhasználhassa. Egy példa-gyakorlati beszélgetési kérés:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="MCP tool example">

A asszisztens buboréknak SearXNG eszközhiívás (tool-call) állapotot kell
mutatnia. Ha a modell olyan kifejezésekkel válaszol, mint hogy „szimulált
találatok”, vagy példa URL-eket hoz létre eszközhiívás nélkül, akkor
döntött úgy, hogy nem hívja meg a rendelkezésre álló eszközt; ezek a találatok
nem bizonyíték sikeres keresésre.

Az igazi fordított képkereséshez vigye az egeret egy feltöltött kép
bélyegképe fölé a felhasználói beszélgetés buborékban, és válassza a keresés
ikont. A CairnMark helyi másolatot ment, és megnyit a Google Lens, TinEye vagy
Yandex Images oldalt új lapon. A mentett feltöltése azon az oldalon kifejezett
felhasználói művelet, és megosztja azt a harmadik féllel. A CairnMark nem
küldi azt automatikusan. Ez a böngészős munkafolyamat független a SearXNG-től,
és nem igényel `settings.yml` módosítást.

## 4. Hang- és videókeresés konfigurálása és tesztelése

A SearXNG a média kereséseket kategóriákra bontja. A videóeszközök általában a
`videos` kategóriát kerdezik meg, míg a zenei és rádiós eszközök általában a
`music` kategóriát. Egy általános webkereső motor fenntartása nem jelent
automatikusan találatot egyik vagy másik média kategóriában sem.

Ha a `keep_only` engedélyezve van, adja hozzá az aktív `settings.yml` fájhoz a
használni szándékos média motorokat. A következő gyakorlati kiindulópont; tartsa
meg azokat az általános és képmotorokat is, amelyeket már használ:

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

A motornevek, kategóriák és elérhetőségük a SearXNG kiadástól függően változik.
A lista másolása előtt ellenőrizze a futó szerver `/config` válaszát. Távolítsa
el azt a motort, amelyet az aktív verzió nem nyújt, ahelyett, hogy érvénytelen
nevet hagyna a `keep_only`-ban. Indítsa újra a SearXNG-et minden
`settings.yml`-módosítás után.

Tesztelje a videókeresést közvetlenül, mielőtt bevonja a CairnMarkot:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Ezután tesztelje a zenei vagy rádiós keresést:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

A nem üres válasz csak azt igazolja, hogy a SearXNG média találatokat adott
vissza. Az URL lehet weboldal is, nem közvetlenül lejátszható stream vagy
médiafil. A Radio Browser hasznos az adók felfedezésére, de a modellnek lehet,
hogy végigolvasnia egy visszatett lejátszási listát, vagy egy másik,
nyilvánosan adott SearXNG alműveletet kell használnia az adó közvetlen stream
URL-jének megszerzéséhez.

A CairnMark **MCP beállításaiban**:

1. Engedélyezze a SearXNG szülő szolgáltatást.
2. Engedélyezze a videókereső és/vagy zenei kereső alműveletét. Az eszköznevek
   a csatlakoztatott MCP szolgáltatástól származnak, és tartalmazhatják a
   `searxng_` előtagot.
3. Az első teszthez hagyja üresen a **Search engine names** mezőt. Ez lehetővé
   teszi a SearXNG számára, hogy a kért kategóriában engedélyezett összes
   motort felhasználja.
4. Sikeres teszt után opcionálisan válasszon ki néhány pontos motornevet. A mező
   több értéket is támogat, és a kiválasztott értékeket listaként küldi el.
5. Az eszközhasználathoz tartsa a **Response Format** beállítást JSON-on,
   válassza ki a szükséges SafeSearch szintet, mentse a modellt, és győződjön meg
   róla, hogy a globális eszközhasználat engedélyezve van.

Példa videókeresési kérésre:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="MCP tool example">

Példa zenei keresési kérésre:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="MCP tool example">

Példa rádiós keresési kérésre:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="MCP tool example">

A CairnMark a felismert közvetlen stream linkeket lusta (lazy) hangvezérlőkké
alaktítja. Egy egyszerű közvetlen linket egy common audio extension vagy egy
kifejezett felirat, mint a **Stream URL** azonosít; a lejátszási listák és a
rendes weboldal linkek linkként maradnak. A YouTube és Vimeo videóoldal URL-ek
beágyazott lejátszókká válnak. A többi videószolgáltató külső linkként marad,
hacsak nem adnak vissza támogatott közvetlen média URL-t.

## 5. A két CairnMark-csatlakozási típus megértése

A CairnMark ugyanazt az MCP szolgáltatást két független szolgáltató (provider)
kereszt is megjelenítheti:

- A **llama.cpp** eszközöket az aktív llama.cpp szolgáltatóból fedezze fel. A
  llama.cpp szerver már el kell legyen indítva az MCP konfigurációjával, mint
  például `--mcp-servers-config <path-to-mcp.json>`.
- Az **Egyedi (Custom)** eszközöket a `services/mcp.json` fájlban deklarálja,
  és a CairnMark indítja el vagy veszi fel velük a kapcsolatot.

A két bejegyzés egymás mellett létezhet, és külön mentett beállításai vannak.
A főoldali tooltip azonosítja őket `[provider]::[service]` alakban, például
`llama.cpp::searxng` és `custom::searxng`. Módosítsa azt a bejegyzést, amely a
használni szándékos szolgáltatóhoz tartozik.

## 6. Ajánlott CairnMark SearXNG beállítások

Nyissa meg a beszélgetés oldalt, válassza az eszköz ikont, és konfigurálja a
releváns SearXNG szolgáltatást az **MCP settings** menüben:

1. Állítsa a **Endpoint address and port** értékét `http://127.0.0.1:8888`-ra.
2. Válassza a **Test access** gombot, és győződjön meg róla, hogy a végpont
   online.
3. Normál keresésekhez használja az `1` oldalt.
4. Használja az **Any time** opciót, hacsak a kérdés nem igényel dátumtartományt.
5. Állítsa a SafeSearch értéket `0`-ra, ha az a használatához megfelelő
   (korlátozás nélküli/ki).
6. Kezdetben hagyja üresen a motorválasztást. Egy üres kiválasztás lehetővé
   teszi a SearXNG számára, hogy az aktív konfigurációja által engedélyezett
   motorokat használja. Csak a pontos nevek és elérhetőségük megerősítése után
   válasszon motorokat.
7. Engedélyezze a fő szolgáltatás kapcsolóját, és csak azokat az alműveleteket,
   amelyekre a modellnek szüksége van, mint például a `search`. Mentse a modellt.
8. Kattintson jobb gombbal a főoldali eszköz ikonjára, és engedélyezze a
   globális eszközhasználatot. Az ikon akkor is kattintható marad, ha az
   eszközhasználat globálisan letiltva van.

Amikor egy beállítási mező több értéket támogat, a CairnMark a kiválasztott
értékeket listaként küldi el. Több motor kiválasztása nem telepíti vagy
aktiválja azokat a motorokat a SearXNG-n; csak a szerveren már elérhető
nevekre korlátozza a kérést.

Használja a **Status check** gombot a végpont-ellenőrzések megismétlésére az
összes MCP eszköz újfelfedezése nélkül. Használja a **Refresh** gombot, ha
szolgáltatások vagy alműveletek lettek hozzáadva, eltávolítva vagy átnevezve;
ez frissíti a `instance/tools.db`-ben tárolott gyorsított Charcoal-est
eszköz-metaadatokat.

## 7. Eszközhasználat tesztelése a beszélgetésben

A beállítás mentése után próbálja ki:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

A futás közben az asszisztens buborék azonosítja a szolgáltatót, az eszközt és
az eszközhiívás körét. A végleges válaszban szereplő sikeres URL-ek linkként
jelennek meg.

## Hibaelhárítás

### A közvetlen SearXNG kérések nem adnak vissza találatokat

A probléma a CairnMarkon kívül van. Ellenőrizze az `unresponsive_engines`
listát, távolítsa el a blokkolt motorokat, ellenőrizze az aktív `settings.yml`
fájlt, és indítsa újra a SearXNG-et. A keresőmotorok HTTP 403/429 válaszokat
adhatnak vissza, vagy egy korábbi sikeres kérés után felfüggeszthetők.

### Az általános keresés működik, de a képkeresés nem ad találatokat

- Kérdezze meg közvetlenül az `images` kategóriát, ahogyan fentebb szerepel.
- Győződjön meg róla, hogy az aktív `settings.yml` legalább egy képmotort tart
  fenn, ne csak a hasonló nevű általános keresőmotort.
- Vizsgálja meg az `unresponsive_engines` listát hozzáférés-megtagadás,
  felfüggesztés, időtúllépés vagy kéréskorlátozás hibák esetén.
- Hagyja üresen a CairnMark motorválasztását, amíg a szerver alapértelmezett
  képkeresése el nem kezd működni. Ezután korlátozza csak a `/config` által
  nyújtott pontos nevekre.
- Próbáljon több működő képmotort. A nyilvános motorok egymástól függetlenül
 utasíthatják el az automatizált kéréseket.

Egy CAPTCHA-val, lejáró tokennel, hotlink-korlátozással vagy bejelentkezéssel
védett kép-URL megjelenhet a keresési adatokban, de a beszélgetés buborékban
ezzel együtt nem tölthető be. Ez forrásoldal-korlátozás, nem MCP
kapcsolathiba.

### Az általános keresés működik, de a hang- vagy videókeresés nem ad találatokat

- Kérdezze le közvetlenül a `music` vagy `videos` kategóriát a fenti
  PowerShell-példákkal.
- Győződjön meg róla, hogy az aktív `settings.yml` olyan motorokat tart fenn,
  amelyek valóban kiszolgálják azt a kategóriát; a hasonló nevű általános
  keresőmotor nem egyenértékű.
- Vizsgálja meg az `unresponsive_engines` listát, és távolítsa el vagy
  cserélje le azokat a motorokat, amelyek blokkolva, felfüggesztve,
  kéréskorlátozottak, vagy amelyeket a telepített verzió nem támogat.
- Hagyja üresen a CairnMark motorválasztását, amíg a megfelelő közvetlen
  SearXNG-kategória el nem kezd működni. Ezután csak a `/config` által nyújtott
  pontos neveket válassza ki.
- Győződjön meg róla, hogy a megfelelő MCP zenei kereső vagy videókereső
  alművelet, annak szülő szolgáltatása és a globális eszközhasználat is
  engedélyezve van.

Ha megjelennek találatok, de nincs lejátszó, vizsgálja meg a visszatett URL-t.
A keresési oldalak, a lejátszási listák indexoldalai és a nem támogatott
videószolgáltatók normál linkek maradnak. Kérje meg a modellt egy közvetlen
stream URL vagy egy közvetlen YouTube/Vimeo watch URL, és követelje meg tőle,
hogy ne alkosson nem elérhető média linkeket.

### A közvetlen kérések működnek, de a CairnMark nem ad vissza találatokat

- Győződjön meg róla, hogy a helyes szolgáltató-bejegyzés engedélyezve van: a
  `llama.cpp::searxng` és a `custom::searxng` független beállításokkal rendelkezik.
- Törölje a kiválasztott motorlistát, és mentse, hogy a szerver a saját
  engedélyezett alapértelmezéseit használhassa.
- Győződjön meg róla, hogy a `search` alművelet és a szülő szolgáltatás
  kapcsolója engedélyezve van.
- Győződjön meg róla, hogy a globális eszközhasználat engedélyezve van az
  eszköz ikon jobb egérgombos párbeszédpaneljéből.
- Futtassa a **Status check** gombot, majd használja a **Refresh** gombot, ha a
  szolgáltatás definíciója vagy a nyújtott eszközei megváltoztak.

### Egy motor megjelenik a beállítási listában, de nem működik

A beállítási séma (schema) nyújthat olyan nevet, amelyet a futó SearXNG
példány jelenleg nem nyújt vagy nem engedélyez. A futó szerver a mérvadó.
Ellenőrizze a `/config` válaszát vagy az MCP szolgáltatás motorlista
eszközét, majd frissítse a kiválasztást vagy a SearXNG konfigurációját.

### A formátumokra vonatkozó elvárások

A SearXNG általában a HTML felülete mellett `json`, `csv` és `rss` formátumokat
is nyújt géppel olvasható válaszformátumokként. Egy MCP szerver alakíthatja az
eredményt Markdownná a modell számára, és csak a saját eszköz-sémája által
deklarált mezőket fogadhatja el. A CairnMark továbbítja a támogatott, mentett
alapértelmezéseket; nem kényszerít egy nem támogatott formátum-argumentumot egy
eszközhiívásba.