# Einrichtung von MCP-Tools und lokalem SearXNG

---

<a href="../tool-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="tool-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 

<!-- <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32"> <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" width="32"> <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" width="32"> -->

---

Diese Anleitung erklärt, wie Sie eine lokale SearXNG-Instanz konfigurieren und sie entweder über ein von llama.cpp verwaltetes oder über ein benutzerdefiniertes MCP-Tool mit CairnMark verbinden. Beide Seiten müssen
korrekt konfiguriert sein: SearXNG legt fest, welche Suchmaschinen tatsächlich ausgeführt werden,
während CairnMark festlegt, welche Dienste, Untertools und Standardwerte für Anfragen das Modell
verwenden darf.

Alle Dienste sollten an localhost gebunden bleiben. Diese Konfiguration ist für die
lokale Einzelbenutzerinstallation von CairnMark gedacht, nicht für eine öffentlich erreichbare SearXNG-Instanz.

## 1. Lokales SearXNG konfigurieren

Bearbeiten Sie die Datei `settings.yml`, die vom laufenden SearXNG-Prozess verwendet wird. Dies ist nicht immer
die Datei im heruntergeladenen Quell- oder Installationsverzeichnis. Überprüfen Sie das Startskript oder
die Umgebungsvariable `SEARXNG_SETTINGS_PATH`, um die aktive Datei zu finden, und
starten Sie SearXNG nach jeder Änderung neu.

Im Folgenden finden Sie eine brauchbare Ausgangskonfiguration:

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

Erzeugen Sie einen eigenen, zufälligen Schlüssel, statt den Platzhalter zu übernehmen. Beispiel:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Die Suchmaschinenliste ist ein konservativer Ausgangspunkt, keine dauerhaft gültige oder universell einsetzbare
Liste. Öffentliche Suchmaschinen können ihr Verhalten ändern, automatisierte Anfragen ablehnen,
regionale Einschränkungen anwenden oder den Zugriff vorübergehend aussetzen. Aktivieren Sie nicht blindlings jede
Suchmaschine. Beginnen Sie mit einer kleinen Auswahl und passen Sie diese nach dem Testen an.

`safe_search: 0` bedeutet „uneingeschränkt/aus“, `1` bedeutet „moderat“ und `2` bedeutet
„streng“. Den Filter abzuschalten ist nur für eine private Instanz auf dem lokalen Rechner sinnvoll.

## 2. SearXNG vor der Konfiguration von CairnMark überprüfen

Prüfen Sie zunächst, ob die JSON-API erreichbar ist und unabhängig von
CairnMark Ergebnisse zurückliefert:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

Die Suchantwort sollte eine nicht leere `results`-Liste enthalten. Überprüfen Sie außerdem
`unresponsive_engines`: Eine dort aufgeführte Suchmaschine ist möglicherweise blockiert, durch Ratenbegrenzung eingeschränkt oder
vorübergehend gesperrt. Liefert auch die direkte API-Anfrage keine Ergebnisse, korrigieren Sie zuerst die lokale SearXNG-Konfiguration, bevor Sie die Ursache im
Chat oder im Modell suchen.

## 3. Bildersuche konfigurieren und testen

Die SearXNG-Bildersuche ist eine **textbasierte Bildersuche**. Das MCP-Tool erhält eine
Suchanfrage wie `Axel Rudi Pell Konzert` und gibt passende Quellseiten,
URLs von Vorschaubildern und direkte Bild-URLs zurück. Es erhält nicht die Bytes eines hochgeladenen Bildes
und kann keinen pixelbasierten Bildabgleich durchführen.

Die aktive Datei `settings.yml` muss das JSON-Antwortformat beibehalten und mindestens eine
funktionierende Bildersuchmaschine enthalten. Wenn `keep_only` verwendet wird, ergänzen Sie Bildersuchmaschinen zusätzlich zu
den benötigten allgemeinen Suchmaschinen. Ein Minimalbeispiel:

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

Die Namen der Suchmaschinen und deren Verfügbarkeit hängen von der installierten SearXNG-Version ab. Andere
Versionen stellen möglicherweise Suchmaschinen wie `duckduckgo images` oder `openverse` bereit.
Überprüfen Sie `http://127.0.0.1:8888/config` und verwenden Sie nur Namen, die vom laufenden
Server gemeldet werden. Eine Suchmaschine kann weiterhin blockiert, durch Ratenbegrenzungen eingeschränkt oder vorübergehend gesperrt sein,
sodass das Hinzufügen weiterer Namen nicht zwangsläufig zu mehr Ergebnissen führt.

Starten Sie SearXNG nach dem Ändern von `settings.yml` neu und testen Sie anschließend die Bildersuche direkt:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell Konzert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Eine funktionierende Antwort enthält eine nicht leere `results`-Liste. Beheben Sie leere direkte Antworten oder
gemeldete `unresponsive_engines` in SearXNG, bevor Sie CairnMark testen.

Aktivieren Sie in den **MCP-Einstellungen** den SearXNG-Hauptdienst und das zugehörige
Untertool für die Bildersuche. Lassen Sie die Suchmaschinenauswahl für den ersten Test leer, damit der Server
alle in seiner aktiven Konfiguration aktivierten Bildersuchmaschinen verwenden kann. Eine Beispiel-Anfrage im Chat lautet:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="MCP tool example">

Die Nachrichtenblase des Assistenten muss den Status „SearXNG-Toolaufruf“ anzeigen. Wenn das Modell
mit Formulierungen wie „simulierte Ergebnisse“ antwortet oder Beispiel-URLs ausgibt, ohne das Tool aufzurufen, hat es das verfügbare Tool nicht verwendet; diese Ergebnisse sind
kein Nachweis für eine erfolgreiche Suche.

Um eine echte Bild-zu-Bild-Suche (Rückwärts-Bildersuche) durchzuführen, bewegen Sie den Mauszeiger über die Miniaturansicht eines hochgeladenen Bildes in einer Nachrichtenblase des Benutzers und wählen Sie das Suchsymbol aus. CairnMark speichert eine lokale Kopie und öffnet
Google Lens, TinEye oder Yandex Images in einem neuen Tab. Das Hochladen der gespeicherten Kopie auf einer dieser Seiten ist eine ausdrückliche Aktion des Benutzers und übermittelt das Bild an den jeweiligen Drittanbieter.
CairnMark übermittelt das Bild nicht automatisch. Dieser Browser-Workflow ist
unabhängig von SearXNG und erfordert keine Änderung an der Datei `settings.yml`.

## 4. Audio- und Videosuche konfigurieren und testen

SearXNG unterteilt die Mediensuche in Kategorien. Videotools fragen normalerweise
die Kategorie `videos` ab, während Musik- und Radiotools normalerweise die Kategorie `music` abfragen.
Eine aktivierte allgemeine Websuchmaschine liefert nicht automatisch Ergebnisse
in einer dieser beiden Medienkategorien.

Wenn `keep_only` verwendet wird, fügen Sie die Mediensuchmaschinen, die Sie verwenden möchten, zur
aktiven `settings.yml` hinzu. Die folgende Konfiguration ist ein brauchbarer Ausgangspunkt. Behalten Sie alle
allgemeinen und Bildersuchmaschinen bei, die Sie bereits verwenden:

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

Die Namen, Kategorien und die Verfügbarkeit der Suchmaschinen variieren je nach SearXNG-Version. Überprüfen Sie die
Antwort unter `/config` des laufenden Servers, bevor Sie diese Liste kopieren. Entfernen Sie eine Suchmaschine,
die in der aktiven Version nicht verfügbar ist, anstatt einen ungültigen Namen in
`keep_only` zu belassen. Starten Sie SearXNG nach jeder Änderung an `settings.yml` neu.

Testen Sie die Videosuche direkt, bevor Sie CairnMark einbinden:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Testen Sie anschließend die Musik- oder Radiosuche:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Eine nicht leere Antwort bestätigt lediglich, dass SearXNG Medienergebnisse geliefert hat. Eine
Ergebnis-URL kann dennoch eine Webseite sein und nicht unbedingt einen direkt abspielbaren Stream oder
eine Mediendatei. Radio Browser ist nützlich für die Suche nach Sendern, aber das Modell muss möglicherweise
eine zurückgegebene Playlist-Seite weiter durchsuchen oder ein anderes verfügbares SearXNG-Untertool verwenden,
um die direkte Stream-URL des Senders zu erhalten.

Gehen Sie in den **MCP-Einstellungen** von CairnMark wie folgt vor:

1. Aktivieren Sie den übergeordneten SearXNG-Dienst.
2. Aktivieren Sie dessen Untertools „Videosuche“ und/oder „Musiksuche“. Die Tool-Namen stammen aus
   dem verbundenen MCP-Dienst und können das Präfix `searxng_` enthalten.
3. Lassen Sie die **Suchmaschinen-Namen** für den ersten Test leer. Dadurch kann SearXNG
   alle für die angeforderte Kategorie aktivierten Suchmaschinen verwenden.
4. Wählen Sie nach einem erfolgreichen Test optional mehrere konkrete Suchmaschinennamen aus. Das
   Feld unterstützt mehrere Werte und sendet die ausgewählten Werte als Liste.
5. Lassen Sie **Antwortformat** für die Tool-Nutzung auf JSON eingestellt, wählen Sie die gewünschte SafeSearch-Stufe
   aus, speichern Sie den Dialog und stellen Sie sicher, dass die globale Tool-Nutzung aktiviert ist.

Beispiel für eine Videoanfrage:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="MCP tool example">

Beispiel für eine Musiksuchanfrage:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="MCP tool example">

Beispiel für eine Radiosuche:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="MCP tool example">

CairnMark wandelt erkannte direkte Stream-Links in Audio-Player mit verzögertem Laden (Lazy Loading) um. Ein
einfacher Direktlink wird anhand einer gängigen Audio-Dateiendung oder anhand einer ausdrücklichen
Bezeichnung wie **Stream-URL** erkannt; Playlist-Seiten und gewöhnliche Website-Links bleiben
normale Links. URLs von YouTube- und Vimeo-Videoseiten werden zu eingebetteten Playern. Andere Videoanbieter
bleiben externe Links, sofern sie keine unterstützte direkte Medien-URL
zurückgeben.

## 5. Die beiden CairnMark-Verbindungstypen verstehen

CairnMark kann denselben MCP-Dienst über zwei unabhängige Anbieter anzeigen:

- **llama.cpp**-Tools werden vom aktiven llama.cpp-Anbieter erkannt. Der
  llama.cpp-Server muss bereits mit seiner MCP-Konfiguration gestartet worden sein,
  beispielsweise mit `--mcp-servers-config <Pfad-zu-mcp.json>`.
- **Benutzerdefinierte** Tools werden in `services/mcp.json` deklariert und von CairnMark gestartet oder
  verwaltet.

Beide Einträge können parallel vorhanden sein und haben jeweils eigene gespeicherte Einstellungen. Der Tooltip auf der Startseite
kennzeichnet sie als `[Anbieter]::[Dienst]`, zum Beispiel
`llama.cpp::searxng` und `custom::searxng`. Bearbeiten Sie den Eintrag des
Anbieters, den Sie verwenden möchten.

## 6. Empfohlene CairnMark-SearXNG-Einstellungen

Öffnen Sie die Chat-Seite, wählen Sie das Symbol für das Tool aus und konfigurieren Sie den entsprechenden SearXNG-Dienst
in den **MCP-Einstellungen**:

1. Stellen Sie **Endpunktadresse und Port** auf `http://127.0.0.1:8888` ein.
2. Wählen Sie **Zugang testen** und vergewissern Sie sich, dass der Endpunkt online ist.
3. Verwenden Sie für normale Suchanfragen die Ergebnisseite `1`.
4. Wählen Sie **Jederzeit**, sofern für die Anfrage kein Datumsbereich erforderlich ist.
5. Setzen Sie SafeSearch auf `0` (uneingeschränkt/aus), sofern dies für Ihren Anwendungsfall angemessen ist.
6. Lassen Sie die Suchmaschinenauswahl zunächst leer. Eine leere Auswahl ermöglicht es SearXNG,
   die in der aktiven Konfiguration aktivierten Suchmaschinen zu verwenden. Wählen Sie Suchmaschinen erst aus,
   nachdem Sie deren genaue Namen und Verfügbarkeit überprüft haben.
7. Aktivieren Sie den Schalter für den Hauptdienst und nur die Untertools, die das Modell benötigt, wie
   beispielsweise `search`. Speichern Sie die Einstellungen im Dialog.
8. Klicken Sie mit der rechten Maustaste auf das Tool-Symbol auf der Startseite und aktivieren Sie die globale Tool-Nutzung. Das Symbol
   bleibt auch dann anklickbar, wenn die Tool-Ausführung global deaktiviert ist.

Wenn ein Einstellungsfeld mehrere Werte unterstützt, sendet CairnMark die ausgewählten
Werte als Liste. Durch die Auswahl mehrerer Suchmaschinen werden diese nicht in SearXNG installiert oder aktiviert. Die Auswahl beschränkt lediglich eine Anfrage auf Suchmaschinen, die auf dem Server bereits verfügbar sind.

Verwenden Sie **Statusprüfung**, um Endpunktprüfungen zu wiederholen, ohne alle MCP-Tools erneut erkennen zu müssen. Verwenden Sie **Aktualisieren**, wenn Dienste oder Untertools hinzugefügt, entfernt oder
umbenannt wurden; dadurch werden die zwischengespeicherten Metadaten der benutzerdefinierten Tools in `instance/tools.db` aktualisiert.

## 7. Test im Chat

Versuchen Sie nach dem Speichern der Konfiguration Folgendes:

> Verwenden Sie das SearXNG-Suchtool, um den aktuellen Sänger von Axel Rudi Pell zu finden.
> Geben Sie die Ergebnis-URLs an.

Während der Ausführung zeigt die Nachrichtenblase des Assistenten den Anbieter, das Tool und
den jeweiligen Tool-Aufruf an. Die in der endgültigen Antwort ausgegebenen URLs werden als Links dargestellt.

## Fehlerbehebung

### Direkte SearXNG-Anfragen liefern keine Ergebnisse

Das Problem liegt außerhalb von CairnMark. Überprüfen Sie `unresponsive_engines`, entfernen Sie blockierte
Suchmaschinen, überprüfen Sie die aktive `settings.yml` und starten Sie SearXNG neu. Suchmaschinen
können HTTP-403-/429-Antworten zurückgeben oder nach einer zuvor
erfolgreichen Anfrage gesperrt werden.

### Die allgemeine Suche funktioniert, aber die Bildersuche liefert keine Ergebnisse

- Fragen Sie die Kategorie `images` direkt ab, wie oben gezeigt.
- Vergewissern Sie sich, dass die aktive `settings.yml` mindestens eine Bildersuchmaschine enthält, nicht
  nur die gleichnamige Suchmaschine für die allgemeine Suche.
- Überprüfen Sie `unresponsive_engines` auf Fehler wie „Zugriff verweigert“, „Sperrung“, „Zeitüberschreitung“ oder
  „Ratenbegrenzung“.
- Lassen Sie die Suchmaschinenauswahl in CairnMark leer, bis die standardmäßige Bildsuche
  des Servers funktioniert. Schränken Sie die Auswahl dann ausschließlich auf exakte Namen ein, die über `/config` verfügbar sind.
- Probieren Sie mehr als eine funktionierende Bildersuchmaschine aus. Öffentliche Suchmaschinen können automatisierte
  Anfragen unabhängig voneinander ablehnen.

Eine Bild-URL, die durch ein CAPTCHA, ein ablaufendes Token, eine Hotlink-Sperre oder
eine Anmeldepflicht geschützt ist, kann zwar in den Suchergebnissen erscheinen, sich aber dennoch nicht in der Nachrichtenblase laden lassen. Dies
ist eine Einschränkung der Quellseite und kein MCP-Verbindungsfehler.

### Die allgemeine Suche funktioniert, aber die Audio- oder Videosuche liefert keine Ergebnisse

- Fragen Sie die Kategorie `music` oder `videos` direkt mit den oben genannten PowerShell-Beispielen ab.
- Vergewissern Sie sich, dass die aktive Datei `settings.yml` Suchmaschinen enthält, die tatsächlich diese
  Kategorie bedienen; eine ähnlich benannte allgemeine Suchmaschine ist nicht gleichwertig.
- Überprüfen Sie `unresponsive_engines` und entfernen oder ersetzen Sie Suchmaschinen, die blockiert,
  gesperrt, durch Ratenbegrenzungen eingeschränkt oder von der installierten Version nicht unterstützt werden.
- Lassen Sie die Suchmaschinenauswahl in CairnMark leer, bis die entsprechende direkte
  SearXNG-Kategorie funktioniert. Wählen Sie dann nur die genauen Namen aus, die über `/config` verfügbar sind.
- Vergewissern Sie sich, dass das passende MCP-Untertool für die Musik- oder Videosuche, dessen übergeordneter
  Dienst und die globale Tool-Nutzung alle aktiviert sind.

Wenn Ergebnisse angezeigt werden, aber kein Player erscheint, prüfen Sie die zurückgegebene URL. Suchseiten,
Playlist-Übersichtsseiten und nicht unterstützte Video-Hosts bleiben normale Links.
Bitten Sie das Modell um eine direkte Stream-URL oder eine direkte YouTube-/Vimeo-Wiedergabe-URL und
weisen Sie es an, keine nicht vorhandenen Medienlinks zu erfinden.

### Direkte Anfragen funktionieren, aber CairnMark liefert keine Ergebnisse

- Vergewissern Sie sich, dass der richtige Anbieter-Eintrag aktiviert ist: `llama.cpp::searxng` und
  `custom::searxng` verfügen über unabhängige Einstellungen.
- Löschen Sie die Liste der ausgewählten Suchmaschinen und speichern Sie die Einstellungen, damit der Server seine standardmäßig aktivierten
  Suchmaschinen verwenden kann.
- Vergewissern Sie sich, dass das Untertool `search` und der zugehörige Dienstschalter aktiviert sind.
- Vergewissern Sie sich, dass die globale Tool-Nutzung über das Kontextmenü des Tool-Symbols aktiviert ist.
- Führen Sie **Statusprüfung** durch und verwenden Sie anschließend **Aktualisieren**, falls sich die Dienstdefinition oder die
  verfügbaren Tools geändert haben.

### Eine Suchmaschine erscheint in der Einrichtungsliste, funktioniert aber nicht

Das Einrichtungsschema kann einen Namen vorschlagen, den die laufende SearXNG-Instanz
derzeit nicht bereitstellt oder zulässt. Maßgeblich ist die Konfiguration des laufenden Servers. Überprüfen Sie dessen
`/config`-Antwort oder das Tool zur Auflistung der Suchmaschinen des MCP-Dienstes und aktualisieren Sie anschließend die
Auswahl oder die SearXNG-Konfiguration.

### Hinweise zu Antwortformaten

SearXNG stellt üblicherweise `json`, `csv` und `rss` als maschinenlesbare Antwortformate
zur Verfügung, zusätzlich zur HTML-Oberfläche. Ein MCP-Server kann ein
Ergebnis für das Modell in Markdown umwandeln und akzeptiert möglicherweise nur die Felder, die durch
sein eigenes Tool-Schema deklariert sind. CairnMark übergibt unterstützte, gespeicherte Standardwerte. Nicht unterstützte Formatargumente werden jedoch nicht in einen Tool-Aufruf aufgenommen.
