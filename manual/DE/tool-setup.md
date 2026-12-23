<a id="mcp-tool-and-local-searxng-setup"></a>
# Einrichtung des MCP-Tools und von SearXNG lokal

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="tool-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/tool-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Dieser Leitfaden beschreibt die Konfiguration einer lokalen SearXNG-Instanz und ihre Verbindung zu CairnMark über von llama.cpp verwaltete oder benutzerdefinierte MCP-Tools. SearXNG steuert, welche Suchmaschinen ausgeführt werden. CairnMark steuert, welchen Dienst, welche Subtools und welche Standardwerte ein Modell verwenden darf. Beide Seiten erfordern eine Konfiguration.

Alle Dienste bleiben an localhost gebunden. Die Einrichtung ist auf die Einzelbenutzer-Umgebung von CairnMark lokal ausgelegt und nicht für eine öffentliche SearXNG-Bereitstellung geeignet.

<a id="1-configure-local-searxng"></a>
## 1. Lokales SearXNG konfigurieren

Es gilt die `settings.yml` des laufenden SearXNG-Prozesses. Sie kann von der Datei im geladenen Quellverzeichnis oder Installationsverzeichnis abweichen. Der Launcher oder die Umgebungsvariable `SEARXNG_SETTINGS_PATH` benennt die aktive Datei. SearXNG wird nach jeder Änderung neu gestartet.

Ein praktikabler lokaler Ausgangspunkt:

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

Der Platzhalter-Geheimniswert wird durch einen eindeutigen Wert ersetzt, zum Beispiel:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Die Engine-Liste ist ein konservativer Ausgangspunkt. Öffentliche Engines können ihr Verhalten ändern, automatisierten Traffic ablehnen, regionale Beschränkungen anwenden oder Anfragen vorübergehend aussetzen. Ein kleiner, nach dem Testen angepasster funktionierender Satz ist zuverlässiger, als jede Engine zu aktivieren.

`safe_search: 0` bedeutet uneingeschränkt/aus, `1` moderat, `2` strikt. Das Deaktivieren des Limiters ist nur für eine private localhost-Instanz geeignet.

<a id="2-verify-searxng-before-configuring-cairnmark"></a>
## 2. SearXNG prüfen, bevor CairnMark konfiguriert wird

Eine direkte Prüfung bestätigt, dass die JSON-API erreichbar ist und unabhängig von CairnMark Ergebnisse liefert:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

Die Suchantwort enthält eine nicht leere Liste `results`. Eine Engine in `unresponsive_engines` ist möglicherweise blockiert, rate-limited oder vorübergehend ausgesetzt. Liefert auch die direkte Anfrage keine Ergebnisse, wird die SearXNG-Konfiguration korrigiert, bevor der Chat oder das Modell untersucht wird.

<a id="3-configure-and-test-image-search"></a>
## 3. Bildersuche konfigurieren und testen

Die Bildersuche von SearXNG ist eine **Bildersuche mit Textanfrage**. Das MCP-Tool empfängt eine Anfrage wie `Axel Rudi Pell concert` und liefert passende Quellseiten, Thumbnail-URLs und Direktbild-URLs. Es empfängt keine hochgeladenen Bildbytes und führt keine pixelbasierte Umkehrbild-Zuordnung durch.

Die aktive `settings.yml` behält das JSON-Antwortformat und mindestens eine funktionierende Bild-Engine bei. Mit `keep_only` werden die Bild-Engine neben den erforderlichen allgemeinen Engines aufgeführt. Minimales Beispiel:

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

Engine-Namen und Verfügbarkeit hängen von der installierten SearXNG-Version ab. Andere Releases können Engines wie `duckduckgo images` oder `openverse` bereitstellen. Gültig sind nur die Namen, die `http://127.0.0.1:8888/config` des laufenden Servers meldet. Eine Engine kann weiterhin blockiert, rate-limited oder ausgesetzt sein, daher garantieren zusätzliche Namen nicht zusätzliche Ergebnisse.

Nach einer Änderung der `settings.yml` und einem Neustart von SearXNG erfolgt ein direkter Test der Bildersuche:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Eine funktionierende Antwort enthält eine nicht leere Liste `results`. Leere Direkstantworten und gemeldete `unresponsive_engines` werden in SearXNG behoben, bevor CairnMark getestet wird.

In den **MCP settings** wird der SearXNG-Overdienst und dessen Subtool für die Bildersuche aktiviert. Eine leere Engine-Auswahl lässt den Server alle Bild-Engine seiner aktiven Konfiguration verwenden, was für den ersten Test geeignet ist. Beispielhafte Chat-Anfrage:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="Beispiel für ein MCP-Tool">

Ein SearXNG-Tool-Call-Status in der Assistenten-Blase bestätigt, dass das Tool ausgeführt wurde. Formulierungen wie "simulierte Ergebnisse" oder Beispiel-URLs ohne einen Tool-Call-Durchlauf bedeuten, dass das Modell beschlossen hat, das Tool nicht aufzurufen. Solche Ergebnisse sind kein Beleg für eine erfolgreiche Suche.

Die Umkehrbildsuche verwendet das Suchsymbol auf dem Thumbnail des hochgeladenen Bildes in einer Chat-Blase des Benutzers. CairnMark speichert eine lokale Kopie und öffnet Google Lens, TinEye oder Yandex Images in einem neuen Tab. Das Hochladen der gespeicherten Kopie auf dieser Seite ist eine Benutzeraktion, bei der das Bild mit diesem Drittanbieter geteilt wird. CairnMark überträgt nichts automatisch. Dieser Browser-Workflow ist unabhängig von SearXNG und erfordert keine Änderung der `settings.yml`.

<a id="4-configure-and-test-audio-and-video-search"></a>
## 4. Audio- und Videosuche konfigurieren und testen

SearXNG teilt Mediensuchen in Kategorien auf. Video-Tools fragen normalerweise die Kategorie `videos` ab. Musik- und Radio-Tools fragen normalerweise `music` ab. Eine allgemeine Websuch-Engine liefert in keiner der beiden Medienkategorien Ergebnisse.

Mit `keep_only` werden die Medien-Engine in die aktive `settings.yml` aufgenommen. Ein praktikabler Ausgangspunkt, der mit den bereits verwendeten allgemeinen und Bild-Engine kombiniert wird:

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

Engine-Namen, Kategorien und Verfügbarkeit variieren je nach SearXNG-Release. Die `/config`-Antwort des laufenden Servers ist die Referenz. Eine Engine, die die aktive Version nicht bereitstellt, wird aus `keep_only` entfernt. SearXNG wird nach jeder Änderung der `settings.yml` neu gestartet.

Direkter Test der Videosuche:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Direkter Test der Musik- und Radiosuche:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Eine nicht leere Antwort bestätigt, dass SearXNG Medienergebnisse geliefert hat. Eine Ergebnis-URL kann weiterhin eine Webseite sein und kein direkt abspielbarer Stream oder Mediendatei. Radio Browser dient der Sender-Discovery. Eine gelieferte Playlist-Seite muss möglicherweise gecrawlt werden, oder es muss ein anderes SearXNG-Subtool verwendet werden, um die Direkt-Stream-URL eines Senders zu erhalten.

In den **MCP settings**:

1. Der SearXNG-Overdienst ist aktiviert.
2. Die Subtools für die Videosuche und/oder Musiksuche sind aktiviert. Die Tool-Namen stammen aus dem verbundenen MCP-Dienst und können das Präfix `searxng_` tragen.
3. **Search engine names** bleibt für den ersten Test leer, damit SearXNG alle für die angefragte Kategorie aktivierten Engines verwendet.
4. Nach einem erfolgreichen Test können mehrere exakte Engine-Namen ausgewählt werden. Das Feld akzeptiert mehrere Werte und sendet sie als Liste.
5. **Response Format** bleibt für die Tool-Nutzung auf JSON. Der SafeSearch-Level wird gewählt, das Modal gespeichert und die globale Tool-Nutzung aktiviert.

Beispielhafte Videoanfrage:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="Beispiel für ein MCP-Tool">

Beispielhafte Musikanfrage:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="Beispiel für ein MCP-Tool">

Beispielhafte Radioanfrage:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="Beispiel für ein MCP-Tool">

Erkannte Direkt-Stream-Links werden zu Lazy-Audio-Steuerelementen. Ein Direktlink wird an einer gängigen Audio-Endung oder einer expliziten Beschriftung wie **Stream URL** erkannt. Playlist-Seiten und gewöhnliche Website-Links bleiben Links. YouTube- und Vimeo-Videoseiten-URLs werden zu eingebetteten Playern. Andere Video-Anbieter bleiben externe Links, sofern sie keine unterstützte Direkt-Media-URL liefern.

<a id="5-the-two-cairnmark-connection-types"></a>
## 5. Die beiden CairnMark-Verbindungstypen

CairnMark kann einen MCP-Dienst über zwei unabhängige Provider anzeigen:

- **llama.cpp**-Tools werden aus dem aktiven llama.cpp-Provider ermittelt. Der llama.cpp-Server muss bereits mit seiner MCP-Konfiguration gestartet sein, zum Beispiel `--mcp-servers-config <path-to-mcp.json>`.
- **Custom**-Tools werden in `services/mcp.json` deklariert und von CairnMark gestartet oder kontaktiert.

Beide Einträge können koexistieren und haben separate gespeicherte Einstellungen. Der Tooltip auf der Hauptseite identifiziert sie als `[provider]::[service]`, zum Beispiel `llama.cpp::searxng` und `custom::searxng`. Änderungen gelten für den Eintrag des jeweils verwendeten Providers.

<a id="6-recommended-cairnmark-searxng-settings"></a>
## 6. Empfohlene CairnMark-Einstellungen für SearXNG

Das Tool-Symbol auf der Chat-Seite öffnet die **MCP settings** für den SearXNG-Dienst:

| Einstellung | Wert |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. **Test access** bestätigt, dass der Endpoint online ist. |
| Page | `1` für gewöhnliche Suchen. |
| Time range | **Any time**, außer die Frage erfordert einen Zeitbereich. |
| SafeSearch | `0` bedeutet uneingeschränkt/aus. |
| Engine selection | Initially leer. Eine leere Auswahl verwendet die Engines, die durch die aktive SearXNG-Konfiguration aktiviert sind. Engines werden erst ausgewählt, nachdem ihre exakten Namen und Verfügbarkeit bestätigt wurden. |
| Service- und Subtool-Schalter | Der Hauptserviceschalter und nur die Subtools, die das Modell benötigt, zum Beispiel `search`. Das Modal wird gespeichert. |
| Global tool use | Aktiviert durch einen Rechtsklick auf das Tool-Symbol der Hauptseite. Das Symbol bleibt anklickbar, während die Tool-Ausführung global deaktiviert ist. |

Wenn ein Einrichtungsfeld mehrere Werte unterstützt, sendet CairnMark die Auswahl als Liste. Mehrere Engines auszuwählen installiert oder aktiviert sie nicht auf SearXNG. Es beschränkt eine Anfrage auf Namen, die auf dem Server bereits verfügbar sind.

**Status check** wiederholt die Endpoint-Prüfungen, ohne jedes MCP-Tool neu zu ermitteln. **Refresh** ist anzuwenden, wenn Dienste oder Subtools hinzugefügt, entfernt oder umbenannt wurden. Es aktualisiert die gecachten Metadaten der Custom-Tools.

<a id="7-test-tool-use-in-chat"></a>
## 7. Tool-Nutzung im Chat testen

Nach dem Speichern der Einrichtung erfolgt eine Testanfrage:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

Während der Ausführung zeigt die Assistenten-Blase den Provider, das Tool und den Tool-Call-Durchlauf. Erfolgreiche URLs in der endgültigen Antwort werden als Links dargestellt.

<a id="troubleshooting"></a>
## Fehlerbehebung

| Problem | Ursache und Behebung |
| --- | --- |
| Direkte SearXNG-Anfragen liefern keine Ergebnisse | Das Problem liegt außerhalb von CairnMark. `unresponsive_engines` listet fehlschlagende Engines auf. Blockierte Engines werden entfernt, die aktive `settings.yml` wird geprüft und SearXNG wird neu gestartet. Suchmaschinen können HTTP-403/429-Antworten liefern oder nach einer früheren erfolgreichen Anfrage ausgesetzt werden. |
| Die allgemeine Suche funktioniert, die Bildersuche liefert keine Ergebnisse | Die Kategorie `images` wird direkt wie in Abschnitt 3 abgefragt. Die aktive `settings.yml` benötigt mindestens eine Bild-Engine, da eine ähnlich benannte Suchmaschine für die allgemeine Suche keine Bilder liefert. `unresponsive_engines` zeigt Zugriffsverweigerung, Aussetzung, Timeout oder Rate-Limit-Fehler. Die CairnMark-Engine-Auswahl bleibt leer, bis die Standard-Bildersuche des Servers funktioniert; danach wird sie auf exakte Namen aus `/config` beschränkt. Mehr als eine funktionierende Bild-Engine ist hilfreich, da öffentliche Engines automatisierte Anfragen unabhängig voneinander ablehnen. |
| Ein Bild erscheint in den Suchdaten, wird aber in der Chat-Blase nicht geladen | Die Quellseite beschränkt das Bild durch ein CAPTCHA, ein abgelaufenes Token, eine Hotlink-Beschränkung oder einen Login. Die MCP-Verbindung funktioniert. |
| Die allgemeine Suche funktioniert, die Audio- oder Videosuche liefert keine Ergebnisse | Die Kategorie `music` oder `videos` wird direkt mit den PowerShell-Beispielen in Abschnitt 4 abgefragt. Die aktive `settings.yml` benötigt Engines, die diese Kategorie liefern. `unresponsive_engines` listet blockierte, ausgesetzte, rate-limited oder nicht unterstützte Engines auf, die entfernt oder ersetzt werden. Die CairnMark-Engine-Auswahl bleibt leer, bis die direkte Kategorienabfrage funktioniert; danach wird sie auf exakte Namen aus `/config` beschränkt. Das Subtool für die Musiksuche oder Videosuche, dessen Overdienst und die globale Tool-Nutzung müssen alle aktiviert sein. |
| Ergebnisse erscheinen, aber es wird kein Player angezeigt | Suchseiten, Playlist-Indexseiten und nicht unterstützte Video-Hosts bleiben normale Links. Eine Anfrage nach einer Direkt-Stream-URL oder einer direkten YouTube/Vimeo-Watch-URL mit der Anweisung, keine Medienlinks zu erfinden, liefert abspielbare URLs. |
| Direkte Anfragen funktionieren, CairnMark liefert keine Ergebnisse | `llama.cpp::searxng` und `custom::searxng` haben unabhängige Einstellungen, daher muss der richtige Provider-Eintrag aktiviert sein. Das Leeren der Engine-Auswahl und das Speichern stellt die Server-Standardwerte wieder her. Das Subtool `search`, dessen Overdienst-Schalter und die globale Tool-Nutzung müssen aktiviert sein. **Status check** wiederholt die Endpoint-Prüfungen, und **Refresh** ist nach Änderungen an der Service-Definition oder ihren Tools anzuwenden. |
| Eine Engine erscheint in der Einrichtungsliste, funktioniert aber nicht | Das Setup-Schema kann einen Namen anbieten, den die laufende SearXNG-Instanz nicht bereitstellt oder nicht zulässt. Der laufende Server ist maßgeblich. Seine `/config`-Antwort oder das Engine-Listen-Tool des MCP-Dienstes zeigt die gültigen Namen an. |

<a id="format-expectations"></a>
### Format-Erwartungen

SearXNG stellt üblicherweise `json`, `csv` und `rss` als maschinenlesbare Antwortformate neben seiner HTML-Oberfläche bereit. Ein MCP-Server kann ein Ergebnis für das Modell in Markdown umwandeln und akzeptiert nur die Felder, die sein eigenes Tool-Schema deklariert. CairnMark leitet unterstützte gespeicherte Standardwerte weiter und fügt einem Tool-Call kein nicht unterstütztes Formatargument hinzu.