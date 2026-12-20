# MCP-Tool und lokale SearXNG-Einrichtung

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="tool-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/tool-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

In diesem Leitfaden wird erklärt, wie eine lokale SearXNG-Instanz konfiguriert und über
llama.cpp-verwaltete oder benutzerdefinierte MCP-Tools mit CairnMark verbunden wird. Beide Seiten müssen
korrekt konfiguriert sein: SearXNG steuert, welche Suchmaschinen tatsächlich ausgeführt werden,
während CairnMark steuert, welchen Dienst, welche Subtools und welche Standardwerte für Anfragen das Modell
verwenden darf.

Binden Sie alle Dienste an localhost. Diese Einrichtung ist für die Single-User-Lokalumgebung von CairnMark
gedacht, nicht für eine öffentliche SearXNG-Bereitstellung.

## 1. Lokale SearXNG konfigurieren

Bearbeiten Sie die `settings.yml`, die vom laufenden SearXNG-Prozess verwendet wird. Dies ist nicht
zwingend die Datei im heruntergeladenen Quell- oder Installationsverzeichnis. Prüfen Sie den Launcher oder
die Umgebungsvariable `SEARXNG_SETTINGS_PATH`, um die aktive Datei zu finden, und starten Sie SearXNG nach jeder Änderung neu.

Der folgende Abschnitt ist ein praktikabler lokaler Ausgangspunkt:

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

Erzeugen Sie einen eindeutigen Secret-Wert, anstatt den Platzhalter zu übernehmen. Zum Beispiel:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Die Engine-Liste ist ein konservativer Ausgangspunkt und keine dauerhafte universelle
Liste. Öffentliche Engines können ihr Verhalten ändern, automatisierten Traffic ablehnen,
regionale Beschränkungen anwenden oder Anfragen vorübergehend aussetzen. Aktivieren Sie nicht blindlings jede
Engine. Beginnen Sie mit einem kleinen funktionierenden Satz und passen Sie ihn nach dem Testen an.

`safe_search: 0` bedeutet uneingeschränkt/aus, `1` bedeutet moderat und `2` bedeutet
strikt. Den Limiter zu deaktivieren, ist nur für eine private localhost-Instanz angemessen.

## 2. SearXNG prüfen, bevor CairnMark konfiguriert wird

Prüfen Sie zunächst, dass die JSON-API erreichbar ist und unabhängig von
CairnMark Ergebnisse liefert:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

Die Suchantwort sollte eine nicht leere Liste `results` enthalten. Prüfen Sie auch
`unresponsive_engines`: Eine dort aufgeführte Engine ist möglicherweise blockiert, rate-limited oder
vorübergehend ausgesetzt. Beheben Sie die lokale SearXNG-Konfiguration, bevor Sie den Chat oder das Modell debuggen, wenn die direkte API-Anfrage ebenfalls keine Ergebnisse liefert.

## 3. Bildersuche konfigurieren und testen

Die SearXNG-Bildersuche ist eine **Bildersuche mit Textanfrage**. Das MCP-Tool empfängt eine Anfrage wie `Axel Rudi Pell concert` und gibt dann passende Quellseiten,
Thumbnail-URLs und Direktbild-URLs zurück. Es empfängt nicht die hochgeladenen Bildbytes und kann keine pixelbasierte Reverse-Image-Suche durchführen.

Die aktive `settings.yml` muss das JSON-Antwortformat und mindestens eine funktionierende Bild-Engine beibehalten. Wenn `keep_only` verwendet wird, nehmen Sie Bild-Engine zusätzlich zu den benötigten allgemeinen Engines auf. Ein minimales Beispiel ist:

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

Engine-Namen und Verfügbarkeit hängen von der installierten SearXNG-Version ab. Andere
Releases stellen möglicherweise Engines wie `duckduckgo images` oder `openverse` bereit.
Prüfen Sie `http://127.0.0.1:8888/config` und verwenden Sie nur Namen, die vom laufenden
Server gemeldet werden. Eine Engine kann weiterhin blockiert, rate-limited oder vorübergehend ausgesetzt sein,
daher garantiert das Hinzufügen weiterer Namen nicht mehr Ergebnisse.

Starten Sie SearXNG nach dem Ändern der `settings.yml` neu und testen Sie die Bildersuche direkt:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Eine funktionierende Antwort enthält eine nicht leere Liste `results`. Beheben Sie leere Direkantworten oder
gemeldete `unresponsive_engines` in SearXNG, bevor Sie CairnMark testen.

Aktivieren Sie in den **MCP settings** den SearXNG-Parent-Service und sein Bildersuche-Subtool. Lassen Sie die Engine-Auswahl für den ersten Test leer, damit der Server
alle in seiner aktiven Konfiguration aktivierten Bild-Engine verwenden kann. Ein Beispiel für eine Chat-Anfrage ist:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="MCP tool example">

Die Assistant-Blase muss einen SearXNG-Tool-Call-Status anzeigen. Wenn das Modell mit Formulierungen wie „simulierte Ergebnisse“ antwortet oder Beispiel-URLs erzeugt, ohne einen Tool-Call-Durchlauf, hat es
darauf verzichtet, das verfügbare Tool aufzurufen; diese Ergebnisse sind
kein Beleg für eine erfolgreiche Suche.

Für eine echte Reverse-Image-Suche fahren Sie mit dem Mauszeiger über ein hochgeladenes Bild-Thumbnail in einer
Chat-Blase und wählen dessen Suchsymbol aus. CairnMark speichert eine lokale Kopie und öffnet
Google Lens, TinEye oder Yandex Images in einem neuen Tab. Das Hochladen der gespeicherten Kopie auf
dieser Seite ist eine explizite Benutzeraktion und teilt sie mit diesem Drittanbieter.
CairnMark überträgt sie nicht automatisch. Dieser Browser-Workflow ist
unabhängig von SearXNG und erfordert keine Änderung der `settings.yml`.

## 4. Audio- und Videosuche konfigurieren und testen

SearXNG trennt Mediensuchen in Kategorien. Video-Tools fragen normalerweise die Kategorie
`videos` ab, während Musik- und Radio-Tools normalerweise `music` abfragen.
Eine allgemeine Websuche-Engine zu behalten, liefert nicht automatisch Ergebnisse in
einer der beiden Medienkategorien.

Wenn `keep_only` aktiviert ist, fügen Sie den aktiven `settings.yml` die Medien-Engines hinzu, die Sie verwenden möchten. Der folgende Abschnitt ist ein praktikabler Ausgangspunkt; behalten Sie alle
allgemeinen und Bild-Engines bei, die Sie bereits verwenden:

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

Engine-Namen, Kategorien und Verfügbarkeit variieren je nach SearXNG-Release. Prüfen Sie die
`/config`-Antwort des laufenden Servers, bevor Sie diese Liste übernehmen. Entfernen Sie eine Engine,
die die aktive Version nicht bereitstellt, anstatt einen ungültigen Namen in
`keep_only` zu belassen. Starten Sie SearXNG nach jeder Änderung der `settings.yml` neu.

Testen Sie die Videosuche direkt, bevor Sie CairnMark einbeziehen:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Testen Sie dann die Musik- oder Radiosuche:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Eine nicht leere Antwort bestätigt nur, dass SearXNG Medienergebnisse zurückgegeben hat. Eine
Ergebnis-URL kann weiterhin eine Webseite statt eines direkt abspielbaren Streams oder
einer Mediendatei sein. Radio Browser ist nützlich zum Finden von Sendern, aber das Modell muss
möglicherweise eine zurückgegebene Playlist-Seite durchsuchen oder ein anderes bereitgestelltes SearXNG-Subtool
verwenden, um die Direkt-Stream-URL des Senders zu erhalten.

In den **MCP settings** von CairnMark:

1. Aktivieren Sie den SearXNG-Parent-Service.
2. Aktivieren Sie dessen Video-Suche- und/oder Musik-Suche-Subtools. Die Tool-Namen stammen
   vom verbundenen MCP-Service und können das Präfix `searxng_` enthalten.
3. Lassen Sie **Search engine names** für den ersten Test leer. Dies ermöglicht SearXNG,
   alle für die angefragte Kategorie aktivierten Engines zu verwenden.
4. Wählen Sie nach einem erfolgreichen Test optional mehrere exakte Engine-Namen. Das
   Feld unterstützt mehrere Werte und sendet die ausgewählten Werte als Liste.
5. Lassen Sie **Response Format** für die Tool-Nutzung auf JSON, wählen Sie die erforderliche SafeSearch-Stufe, speichern Sie das Modal und stellen Sie sicher, dass die globale Tool-Nutzung aktiviert ist.

Beispiel für eine Video-Anfrage:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="MCP tool example">

Beispiel für eine Musik-Anfrage:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="MCP tool example">

Beispiel für eine Radio-Anfrage:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="MCP tool example">

CairnMark wandelt erkannte Direkt-Stream-Links in Lazy-Audio-Controls um. Ein
einfacher Direkt-Link wird anhand einer gängigen Audio-Erweiterung oder anhand einer expliziten
Bezeichnung wie **Stream URL** erkannt; Playlist-Seiten und gewöhnliche Website-Links bleiben
Links. YouTube- und Vimeo-Videoseiten-URLs werden zu eingebetteten Playern. Andere Video
Anbieter bleiben externe Links, sofern sie keine unterstützte Direkt-Media-URL zurückgeben.

## 5. Die beiden CairnMark-Verbindungstypen verstehen

CairnMark kann denselben MCP-Service über zwei unabhängige Provider anzeigen:

- **llama.cpp**-Tools werden vom aktiven llama.cpp-Provider erkannt. Der llama.cpp-Server
  muss bereits mit seiner MCP-Konfiguration gestartet worden sein, z. B. `--mcp-servers-config <path-to-mcp.json>`.
- **Custom**-Tools werden in `services/mcp.json` deklariert und von CairnMark gestartet oder
  kontaktiert.

Die beiden Einträge können koexistieren und haben separate gespeicherte Einstellungen. Der
Tooltip auf der Hauptseite identifiziert sie als `[provider]::[service]`, zum Beispiel
`llama.cpp::searxng` und `custom::searxng`. Ändern Sie den Eintrag, der dem
Provider entspricht, den Sie zu verwenden beabsichtigen.

## 6. Empfohlene CairnMark-SearXNG-Einstellungen

Öffnen Sie die Chat-Seite, wählen Sie das Tool-Symbol und konfigurieren Sie den entsprechenden SearXNG-
Service in den **MCP settings**:

1. Legen Sie **Endpoint address and port** auf `http://127.0.0.1:8888` fest.
2. Wählen Sie **Test access** und bestätigen Sie, dass der Endpoint online ist.
3. Verwenden Sie Seite `1` für gewöhnliche Suchen.
4. Verwenden Sie **Any time**, sofern die Frage keinen Zeitraum erfordert.
5. Setzen Sie SafeSearch auf `0` für uneingeschränkt/aus, falls dies für Ihre Verwendung angemessen ist.
6. Lassen Sie die Engine-Auswahl zunächst leer. Eine leere Auswahl lässt SearXNG
   die Engines verwenden, die durch seine aktive Konfiguration aktiviert sind. Wählen Sie Engines erst
   aus, nachdem Sie deren exakte Namen und Verfügbarkeit bestätigt haben.
7. Aktivieren Sie den Hauptserviceschalter und nur die Subtools, die das Modell benötigt, z. B.
   `search`. Speichern Sie das Modal.
8. Klicken Sie mit der rechten Maustaste auf das Tool-Symbol auf der Hauptseite und aktivieren Sie die globale Tool-Nutzung. Das Symbol
   bleibt anklickbar, auch wenn die Tool-Ausführung global deaktiviert ist.

Wenn ein Einrichtungsfeld mehrere Werte unterstützt, sendet CairnMark die ausgewählten
Werte als Liste. Mehrere Engines auszuwählen, installiert oder aktiviert diese Engines nicht auf SearXNG; es
beschränkt lediglich eine Anfrage auf Namen, die auf dem Server bereits verfügbar sind.

Verwenden Sie **Status check**, um Endpoint-Prüfungen zu wiederholen, ohne jedes MCP-
Tool neu zu erkennen. Verwenden Sie **Refresh**, wenn Dienste oder Subtools hinzugefügt, entfernt oder
umbenannt wurden; dies aktualisiert die gecachten Metadaten der Custom-Tools in `instance/tools.db`.

## 7. Tool-Nutzung im Chat testen

Versuchen Sie nach dem Speichern der Einrichtung Folgendes:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

Während der Ausführung identifiziert die Assistant-Blase Provider, Tool und
Tool-Call-Durchlauf. Erfolgreiche URLs in der finalen Antwort werden als Links dargestellt.

## Fehlerbehebung

### Direkte SearXNG-Anfragen liefern keine Ergebnisse

Das Problem liegt außerhalb von CairnMark. Prüfen Sie `unresponsive_engines`, entfernen Sie blockierte
Engines, überprüfen Sie die aktive `settings.yml` und starten Sie SearXNG neu. Suchmaschinen
können HTTP-403-/429-Antworten liefern oder nach einer früheren
erfolgreichen Anfrage ausgesetzt werden.

### Allgemeine Suche funktioniert, aber die Bildersuche liefert keine Ergebnisse

- Fragen Sie die Kategorie `images` direkt wie oben gezeigt ab.
- Bestätigen Sie, dass die aktive `settings.yml` mindestens eine Bild-Engine behält und nicht
  nur eine gleichnamige Engine der allgemeinen Suche.
- Prüfen Sie `unresponsive_engines` auf Zugriffsverweigerung, Aussetzung, Timeout oder
  Rate-Limit-Fehler.
- Lassen Sie die Engine-Auswahl von CairnMark leer, bis die Standard-Bildersuche des Servers
  funktioniert. Beschränken Sie sie dann nur auf exakte Namen, die von `/config` bereitgestellt werden.
- Versuchen Sie mehr als eine funktionierende Bild-Engine. Öffentliche Engines können automatisierte
  Anfragen unabhängig voneinander ablehnen.

Eine Bild-URL, die durch ein CAPTCHA, ein ablaufendes Token, eine Hotlink-Beschränkung oder einen
Login geschützt ist, kann in den Suchdaten erscheinen, aber in der Chat-Blase trotzdem nicht geladen werden. Das
ist eine Beschränkung der Quellseite, kein MCP-Verbindungsfehler.

### Allgemeine Suche funktioniert, aber die Audio- oder Videosuche liefert keine Ergebnisse

- Fragen Sie die Kategorie `music` oder `videos` direkt mit den PowerShell-Beispielen
  oben ab.
- Bestätigen Sie, dass die aktive `settings.yml` Engines behält, die diese Kategorie
  tatsächlich bedienen; eine gleichnamige Engine der allgemeinen Suche ist nicht gleichwertig.
- Prüfen Sie `unresponsive_engines` und entfernen oder ersetzen Sie Engines, die blockiert,
  ausgesetzt, rate-limited oder von der installierten Version nicht unterstützt werden.
- Lassen Sie die Engine-Auswahl von CairnMark leer, bis die entsprechende direkte
  SearXNG-Kategorie funktioniert. Wählen Sie dann nur exakte Namen aus, die von `/config` bereitgestellt werden.
- Bestätigen Sie, dass das passende MCP-Musik-Suche- oder Video-Suche-Subtool, sein Parent-
  Service und die globale Tool-Nutzung alle aktiviert sind.

Wenn Ergebnisse erscheinen, aber kein Player angezeigt wird, prüfen Sie die zurückgegebene URL. Such
seiten, Playlist-Indexseiten und nicht unterstützte Video-Hosts bleiben normale Links.
Bitten Sie das Modell um eine Direkt-Stream-URL oder eine direkte YouTube-/Vimeo-Watch-URL und verlangen Sie,
keine nicht verfügbaren Media-Links zu erfinden.

### Direkte Anfragen funktionieren, aber CairnMark liefert keine Ergebnisse

- Bestätigen Sie, dass der richtige Provider-Eintrag aktiviert ist: `llama.cpp::searxng` und
  `custom::searxng` haben unabhängige Einstellungen.
- Leeren Sie die ausgewählte Engine-Liste und speichern Sie, damit der Server seine aktivierten
  Standardwerte verwenden kann.
- Bestätigen Sie, dass das Subtool `search` und sein Parent-Service-Schalter aktiviert sind.
- Bestätigen Sie, dass die globale Tool-Nutzung im Rechtsklick-Dialog des Tool-Symbols aktiviert ist.
- Führen Sie **Status check** aus und verwenden Sie dann **Refresh**, wenn sich die Service-Definition oder ihre
  bereitgestellten Tools geändert haben.

### Eine Engine erscheint in der Einrichtungsliste, funktioniert aber nicht

Das Einrichtungsschema kann einen Namen anbieten, den die laufende SearXNG-Instanz
derzeit nicht bereitstellt oder nicht zulässt. Der laufende Server ist maßgeblich. Prüfen Sie dessen
`/config`-Antwort oder das Engine-Listen-Tool des MCP-Services und aktualisieren Sie dann die
Auswahl oder die SearXNG-Konfiguration.

### Erwartungen an Formate

SearXNG stellt üblicherweise `json`, `csv` und `rss` als maschinenlesbare Antwortformate bereit, zusätzlich zu
seiner HTML-Oberfläche. Ein MCP-Server kann ein Ergebnis für das Modell in Markdown umwandeln und möglicherweise
nur die Felder akzeptieren, die durch sein eigenes Tool-Schema deklariert sind. CairnMark leitet unterstützte gespeicherte Standardwerte weiter; es erzwingt
kein nicht unterstütztes Formatargument in einem Tool-Call.