# Beispiele für benutzerdefinierte MCP-Tools

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Dieser Leitfaden konfiguriert vier MCP-Dienste direkt in CairnMark:

- das enthaltene Python-Wetterbeispiel;
- das enthaltene Python-Beispiel für Börsenkursinformationen;
- einen lokal installierten AntV Chart MCP-Server; und
- einen lokal installierten LibreOffice MCP-Server.

Dies sind **benutzerdefinierte** (Custom) CairnMark-Dienste. Sie erfordern keine
llama.cpp MCP-Konfiguration, und dieser Leitfaden konfiguriert keine Tools
innerhalb von llama.cpp.

Das Repository kann den Beispiel-Quellcode und Paketmanifeste enthalten, aber
es enthält absichtlich nicht die lokale MCP-Datenbank, gespeicherte Schalter,
Zugangsdaten, installierte Node-Pakete oder die private `services/mcp.json`.
Jede Installation muss die Dienste über die Anwendung hinzufügen und ihre
eigenen Einstellungen speichern.

<!-- Screenshot placeholder: Custom MCP examples in the MCP settings modal. -->

---

## 1. CairnMark vorbereiten

Schließen Sie zuerst die normale CairnMark-Installation ab. Die folgenden
Befehle gehen von einem PowerShell-Terminal aus, das im Repository-Stammverzeichnis
geöffnet wurde:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Die Haupt-Python-Umgebung stellt bereits das MCP-Python-Paket bereit, das von
`weather_server.py` und `stock_server.py` verwendet wird. Erstellen Sie für
diese beiden Beispiele keine separaten virtuellen Umgebungen.

Öffnen Sie **Home**, wählen Sie das Tool-Symbol unterhalb der Chat-Eingabe und
suchen Sie **Add new custom MCP service**. Ein lokaler stdio-Dienst benötigt:

| Feld | Zweck |
| --- | --- |
| Name | Eindeutiger Dienstname, der in CairnMark angezeigt wird |
| Timeout (ms) | Maximale Dauer für Start, Erkennung und Aufruf |
| Command | Absoluter Pfad zu Python, Node.js oder einer anderen ausführbaren Datei |
| Args (JSON array) | JSON-Array mit dem Serverskript und den Argumenten |

Die Standardfelder für Endpunkt, Benutzername und Passwort stammen aus dem
Fallback-Einrichtungsschema von CairnMark. Endpunkt und Benutzername werden von
diesen vier stdio-Servern nicht verwendet. Leeren Sie den Endpunkt, wenn er
nicht benötigt wird. Das Aktienbeispiel verwendet das Passwortfeld für seinen
API-Schlüssel.

Wählen Sie nach dem Eingeben eines Dienstes **Add tool**. CairnMark startet den
Befehl, führt die MCP-Erkennung durch und fügt den Dienst nur hinzu, wenn er
erreichbar ist. Danach:

1. aktivieren Sie den übergeordneten Custom-Dienst;
2. klappen Sie ihn aus und aktivieren Sie nur die benötigten Subtools;
3. wählen Sie **Save** in den MCP-Einstellungen; und
4. klicken Sie mit der rechten Maustaste auf das Tool-Symbol, aktivieren Sie die
   globale Tool-Nutzung und speichern Sie die globalen Einstellungen.

Für Dokument-Workflows ist eine sinnvolle Startkonfiguration 15 Tool-Call-Runden,
30 Aufrufe insgesamt und zwei aufeinanderfolgende Fehlschläge. Kurze Wetter- und
Aktienanforderungen benötigen normalerweise nur ein oder zwei Aufrufe.

---

## 2. Wetterbeispiel

### Was es verwendet

`mcp_tools/weather_server.py` ist ein lokaler Python-stdio-MCP-Server. Er stellt
die Verbindung zu den öffentlichen Open-Meteo-Geocoding- und Vorhersage-APIs über
HTTPS her. Er benötigt Internetzugang, erfordert jedoch keinen API-Schlüssel.

Er stellt bereit:

| Tool | Zweck |
| --- | --- |
| `get_current_weather` | Aktuelle Bedingungen für einen benannten Ort |
| `get_weather_forecast` | Eine Tagesvorhersage für ein bis sieben Tage |

Aktuelles Wetter unterstützt Celsius oder Fahrenheit sowie die Einheiten `kmh`,
`mph`, `ms` und `kn` für die Windgeschwindigkeit. Vorhersageanfragen unterstützen
ein bis sieben Tage.

### Dateien überprüfen

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Beide Befehle sollten `True` zurückgeben. Nach der Installation der normalen
Anforderungen von CairnMark ist keine zusätzliche Paketinstallation erforderlich.

### Den Custom-Dienst hinzufügen

Verwenden Sie diese Werte:

| Feld | Wert |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

Erzeugen Sie die exakten lokalen Werte in PowerShell:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

Fügen Sie die erste Ausgabe in **Command** und das JSON-Array in **Args** ein.
Lassen Sie Endpunkt, Benutzername und Passwort leer. Wählen Sie **Add tool**,
aktivieren Sie beide Wetter-Subtools und speichern Sie.

### Test-Prompts

> Use the Weather tool to report the current weather in Budapest, Hungary.
> Include observation time, temperature, apparent temperature, humidity,
> precipitation, wind speed, and source.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="CairnMark chat workspace">

> Use the Weather forecast tool for a five-day forecast for London, United
> Kingdom. Return a Markdown table with date, conditions, minimum and maximum
> temperature, and maximum precipitation probability.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="CairnMark chat workspace">

---

### Wetter-Fehlerbehebung

- Ein Ortsname kann mehrdeutig sein. Fügen Sie dem Prompt das Land oder die Region hinzu.
- `No location was found` bedeutet, dass das Open-Meteo-Geocoding keinen Treffer geliefert hat.
- Ein Erreichbarkeitsfehler weist meist auf Probleme mit Internet, DNS, Proxy oder Firewall hin, nicht auf ein MCP-Konfigurationsproblem.
- Der Wert `days` für die Vorhersage muss zwischen 1 und 7 liegen.

<!-- Screenshot placeholder: Weather Custom service and response. -->

---

## 3. Beispiel für Börsenkursinformationen

### Was es verwendet

`mcp_tools/stock_server.py` ist ein lokaler Python-stdio-MCP-Server mit Alpha
Vantage als Datenquelle. Er erfordert Internetzugang und einen Alpha Vantage
API-Schlüssel. Die von diesem Beispiel gelieferten Finanzdaten dienen der
Information und sind keine Anlageberatung.

Er stellt bereit:

| Tool | Zweck |
| --- | --- |
| `search_stock_symbols` | Ticker-Symbole für Aktien, ETFs oder Investmentfonds finden |
| `get_stock_quote` | Den zuletzt verfügbaren Schlusskurs abrufen |
| `get_daily_stock_prices` | Ein bis 100 aktuelle tägliche OHLCV-Zeilen abrufen |

Die kostenlose API-Stufe kann verzögerte oder Schlusskursdaten liefern und
Anforderungslimits durchsetzen. CairnMark meldet Anbieterfehler, anstatt
schweigend Werte zu erfinden.

### Dateien überprüfen

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### Den Custom-Dienst hinzufügen

Verwenden Sie diese Werte:

| Feld | Wert |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | Ihr Alpha Vantage API-Schlüssel |

Erzeugen Sie die Befehls- und Argumentwerte:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Leeren Sie die Felder für Endpunkt und Benutzername. Geben Sie den API-Schlüssel
nur in **Password** ein. CairnMark verschlüsselt Passwortfelder in
`instance/tools.db` und übergibt diesen Wert an den Serverprozess als
`MCP_SERVICE_PASSWORD`; er wird nicht im Befehl, in den Argumenten, in der URL
oder in der Chat-Antwort platziert.

Wählen Sie **Add tool**, aktivieren Sie den übergeordneten Dienst und die
gewünschten Aktien-Subtools und speichern Sie anschließend.

### Test-Prompts

> Use the Stock tool to search for the ticker symbol of International Business
> Machines. Return symbol, company name, region, currency, and match score.

> Use the Stock tool to retrieve the latest available IBM quote. Include the
> trading date, open, high, low, price, previous close, change, change percent,
> volume, data freshness, and source.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="CairnMark chat workspace">

> Use the Stock tool to retrieve the ten most recent daily prices for MSFT and
> present date, open, high, low, close, and volume in a table.

### Fehlerbehebung bei Aktien

- `An Alpha Vantage API key is required` bedeutet, dass das Passwortfeld leer ist
  oder nicht gespeichert wurde.
- Antworten des Anbieters mit `Information` oder `Note` deuten typischerweise auf API-Limits hin.
- Suchen Sie nach einem Symbol, bevor Sie einen Kurs anfordern, wenn der Ticker unsicher ist.
- Geben Sie den API-Schlüssel nicht in den Endpunkt oder den Prompt ein.

<!-- Screenshot placeholder: Stock Custom service and response. -->

---

## 4. AntV Chart MCP

### Lokale Installation

Das Repository speichert ein festes Paketmanifest in `mcp_tools/antv-chart`.
`node_modules` ist lokale Installationsdaten und wird absichtlich von Git
ignoriert. Node.js 18 oder neuer ist erforderlich.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

Der letzte Befehl sollte `True` zurückgeben. Das eingecheckte Manifest bindet
`@antv/mcp-server-chart` derzeit auf Version `0.9.10` ein.

### Den Custom-Dienst hinzufügen

Verwenden Sie diese Werte:

| Feld | Wert |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Absoluter Pfad, zurückgegeben von `(Get-Command node).Source` |
| Args | Pfad zum Chart-Server, gefolgt von `--transport`, `stdio` |

Erzeugen Sie Werte, die für das Formular geeignet sind:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Lassen Sie Endpunkt, Benutzername und Passwort leer. Wählen Sie **Add tool**,
aktivieren Sie den übergeordneten Dienst und aktivieren Sie nur die Chart-Generatoren,
die Sie verwenden möchten.

### Test-Prompts

> Use AntV Chart to create a line chart of monthly revenue: January 12000,
> February 14500, March 13200, April 17800, May 19300, June 22100. Title it
> “First Half Revenue”, label the Y axis “USD”, and return the generated chart.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="CairnMark chat workspace">

> Use AntV Chart to create a dual-axis chart. Months: Jan, Feb, Mar, Apr, May.
> Sales: 120, 150, 135, 180, 210. Profit-margin percentages: 12, 15, 14, 18, 21. 
> Use columns for sales and a line for profit margin.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="CairnMark chat workspace">

### Chart-Antworten und Downloads

Der MCP-Prozess läuft lokal, aber ein Chart-Ergebnis kann dennoch unter einer
externen Bild-URL gehostet werden. CairnMark prüft den MIME-Typ der Antwort.
Wenn die URL ein Bild ist – auch dann, wenn sie keine Dateiendung hat –, zeigt
die Assistentenblase eine Bildvorschau, eine Aktion für die Rückwärtssuche nach
Bildern und eine Download-Schaltfläche an.

Wenn der Remote-Host die URL später ablaufen lässt oder blockiert, kann ein
früher gespeicherter Chat den Link behalten, während das Remote-Bild selbst
nicht mehr verfügbar ist. Laden Sie wichtige Chart-Bilder herunter, solange sie
noch zugänglich sind.

### Fehlerbehebung bei AntV

- Wenn **Add tool** fehlschlägt, überprüfen Sie die absoluten Pfade zu Node und `build/index.js`.
- Führen Sie `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` nach einem frischen Klon oder nach dem Löschen des `node_modules`-Verzeichnisses erneut aus.
- Ein normaler Hyperlink anstelle eines Bildes bedeutet in der Regel, dass die URL keinen Bild-MIME-Typ zurückgegeben hat oder nicht erreichbar war.
- Aktivieren Sie nur die Chart-Subtools, die für den Prompt benötigt werden, um die Modellauswahl zu reduzieren.

<!-- Screenshot placeholder: AntV Custom service and chart result. -->

---

## 5. LibreOffice MCP

### Anforderungen und lokale Dateien

Installieren Sie LibreOffice zuerst lokal. Die Integration verwendet das in
LibreOffice gebündelte Python, da dieser Interpreter die erforderliche UNO-Bridge
enthält.

Die lokale Integration von CairnMark besteht aus:

- `mcp_tools/libreoffice_server.py`, dem CairnMark-Launcher;
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, dem MCP-Server;
- `mcp_tools/lo-profile-custom/`, generierten lokalen Profildaten; und
- `Generated-documents/`, generierter Dokumentausgabe.

Das Profil und die generierten Dokumente sind lokale Daten und werden von Git
ignoriert. Der enthaltene LibreOffice MCP-Server steht unter der Apache-2.0-Lizenz.
Weder ein Docker-Container noch eine separate Python-Paketinstallation sind erforderlich.

Überprüfen Sie die Installation und finden Sie das in LibreOffice gebündelte
Python. Ein gängiger Windows-Pfad ist unten angegeben; ändern Sie ihn, wenn
LibreOffice an einem anderen Ort installiert ist:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

Alle drei Prüfungen müssen `True` zurückgeben.

### Den Custom-Dienst hinzufügen

Verwenden Sie diese Werte:

| Feld | Wert |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Absoluter Pfad zu LibreOffice' `program/python.exe` |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

Erzeugen Sie den Argumentwert:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Lassen Sie Endpunkt, Benutzername und Passwort leer. Wählen Sie **Add tool**.
Für die Writer-Dokumentgenerierung aktivieren Sie mindestens:

- `lo_new`;
- `writer_append`;
- `writer_insert_table`, wenn Tabellen erforderlich sind;
- `writer_list_styles` und `writer_set_paragraph`, wenn Absatzformate erforderlich sind;
- `lo_save`; und
- `lo_close`.

Aktivieren Sie Calc-, Impress-, Draw-, Konvertierungs-, Bild- oder
Dokumentlese-Tools nur, wenn ein Prompt sie benötigt.

### Zustandsbehaftete Dokument-Workflows

LibreOffice gibt eine Dokument-ID von `lo_new` oder `lo_open` zurück. CairnMark
hält den benutzerdefinierten stdio-MCP-Prozess für die gesamte Assistenten-Tool-Schleife
am Leben, sodass dieselbe Dokument-ID für Anhängen-, Tabellen-, Speicher- und
Schließen-Aufrufe gültig bleibt. Die Sitzung wird nach der Assistentenantwort
geschlossen. Ein Prompt sollte das Dokument daher innerhalb einer Antwort erstellen,
bearbeiten, speichern und schließen.

Die empfohlenen 15 Runden und 30 Aufrufe insgesamt erlauben einem Modell, einen
längeren Writer-Workflow durchzuführen. Wenn die Ausführung vor `lo_save` stoppt,
überprüfen Sie die globalen Limits, die Einstellung für aufeinanderfolgende
Fehlschläge und das Tool-Call-Protokoll des Assistenten.

### Ausgabe, kollisionssichere Namen und Downloads

Relative Speicherpfade werden innerhalb von `Generated-documents` geschrieben.
Der Launcher beschränkt den LibreOffice-Dateizugriff auf dieses Ausgabeverzeichnis.

LibreOffice „Speichern unter" überschreibt niemals ein bestehendes Ziel. Das
erste Speichern behält den angeforderten Namen bei. Wenn dieser Name bereits
existiert, hängt der Server lokales Datum und Uhrzeit bis zur Sekunde an:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Eine zweite Kollision in derselben Sekunde erhält ein zusätzliches numerisches
Suffix. Das Tool-Ergebnis gibt den tatsächlichen Pfad zurück, und CairnMark
zeigt diesen Dateinamen in der Assistentenblase als Dokumentkarte mit einem
Download-Pfeil an.

Dokumentkarten werden wiederhergestellt, wenn ein aktiver Chat neu geladen wird,
eine gespeicherte Unterhaltung fortgesetzt wird oder ein CairnMark-Chat-Export
importiert wird, sofern die referenzierte Datei noch in `Generated-documents`
vorhanden ist. Das Chat-JSON bettet die Dokumentbytes nicht ein. Kopieren Sie
`Generated-documents` separat, wenn Sie eine Unterhaltung in eine andere
Installation übertragen.

### Writer-Test-Prompt

> Use LibreOffice tools to create a professionally formatted Writer document
> about renewable energy. Add the title “Renewable Energy Outlook 2035” using a
> title or heading style. Write substantial sections about solar power, wind
> energy, and energy storage. Insert a table with columns Technology, Typical
> Efficiency, Main Advantage, Main Challenge, and Outlook. Add a conclusion.
> Save the document as `renewable-energy-outlook-2035.docx`, then close it.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="CairnMark chat workspace">

Der aktuelle Server unterstützt Absatzformate und strukturierte Tabellen, aber
sein Tool `writer_insert_table` stellt keine detaillierten Hintergrundfarben für
Zellen oder eine einzelne fettformatierte Zelle bereit. Das Modell sollte
nicht unterstützte Formatierungen melden, anstatt zu behaupten, sie seien angewendet worden.

### Fehlerbehebung bei LibreOffice

- `unknown doc_id` weist darauf hin, dass ein älterer CairnMark-Prozess die
  benutzerdefinierte MCP-Sitzung nicht beibehalten hat. Starten Sie CairnMark
  nach dem Update neu und wiederholen Sie den vollständigen Prompt.
- Keine Dokumentkarte bedeutet, dass `lo_save` nicht abgeschlossen wurde, der
  zurückgegebene Pfad außerhalb von `Generated-documents` liegt oder die Datei
  verschoben oder gelöscht wurde.
- Ein Dateiname mit Zeitstempel ist zu erwarten, wenn das angeforderte Ziel bereits existiert.
- Ein Port- oder Profilkonflikt bedeutet in der Regel, dass eine andere Integration
  dasselbe LibreOffice-Profil verwendet. Der Launcher von CairnMark verwendet
  seine eigene benannte Pipe und das `lo-profile-custom`-Verzeichnis.
- Wenn LibreOffice außerhalb von `C:\Program Files\LibreOffice` installiert ist,
  verwenden Sie dessen tatsächliches gebündeltes `program/python.exe` als Befehl
  für den Custom-Dienst und aktualisieren Sie bei Bedarf den Standardwert
  `LO_MCP_SOFFICE` in `mcp_tools/libreoffice_server.py`.

<!-- Screenshot placeholder: LibreOffice Custom service and document card. -->

---

## 6. Dateien, die lokal und privat sind

Veröffentlichen Sie diese Laufzeitdateien nicht als Beispielkonfiguration:

| Ort | Warum er lokal bleibt |
| --- | --- |
| `services/mcp.json` | Absolute Befehle, Argumente und private Dienstdeklarationen |
| `instance/tools.db` | Aktivierte Zustände, zwischengespeicherte Schemas, Einstellungen und verschlüsselte Passwörter |
| `.secret/` | Verschlüsselungsschlüssel zum Entschlüsseln gespeicherter Zugangsdaten |
| `mcp_tools/*/node_modules/` | Neu installierbare Node-Abhängigkeiten |
| `mcp_tools/lo-profile-custom/` | LibreOffice-Laufzeitprofil |
| `Generated-documents/` | Vom Nutzer generierte Dokumentdateien |

Der wiederverwendbare Beispielcode kann eingecheckt werden, einschließlich
`mcp_tools/weather_server.py`, `mcp_tools/stock_server.py`,
`mcp_tools/http_client.py`, dem AntV-Paketmanifest und der Lock-Datei, dem
LibreOffice-Launcher sowie dem lokal integrierten LibreOffice MCP-Quellcode und
der Lizenz.

---

## 7. Allgemeine Fehlerbehebung

### Der Dienst wird von Add tool abgelehnt

- Verwenden Sie einen absoluten Befehls_pfad.
- Stellen Sie sicher, dass **Args** ein gültiges JSON-Array aus Zeichenketten ist,
  kein PowerShell-Array und keine einfache Befehlszeile.
- Verwenden Sie Schrägstriche innerhalb von JSON-Pfaden oder escapen Sie jeden
  Backslash.
- Führen Sie die `Test-Path`-Befehle für die ausführbare Datei und den Server-Einstiegspunkt aus.
- Erhöhen Sie den Dienst-Timeout für einen langsamen LibreOffice-Start.

### Der Dienst ist online, aber das Modell verwendet ihn nicht

Bestätigen Sie alle drei Ebenen: globale Tool-Nutzung, den übergeordneten
Custom-Schalter und den einzelnen Subtool-Schalter. Verwenden Sie **Refresh**,
nachdem Sie eine andere Paketversion installiert oder die bereitgestellten Tools
geändert haben. Fragen Sie im Test-Prompt ausdrücklich nach dem benannten Tool.

### Roher Tool-Call-Text erscheint in der Assistentenantwort

Verwenden Sie ein Modell mit zuverlässiger Tool-Call-Unterstützung. CairnMark
kann unterstützte llama.cpp-Rohaufruf-Vorlagen wiederherstellen, einschließlich
mehrzeiligem Writer-Text, aber die Ausführung stoppt weiterhin am konfigurierten
Limit für Runden, Gesamtzahl der Aufrufe oder Fehlschläge.

### Ein gespeicherter oder importierter Chat hat keinen Download

CairnMark rekonstruiert Dokumentkarten aus verifizierten LibreOffice-Speicherergebnissen.
Die referenzierte Datei muss noch in `Generated-documents` existieren; der
Unterhaltungsdatensatz allein ist kein Dokument-Backup.

Zum globalen Schalter, zur Ausführungsrichtlinie, zu Dienstzuständen und zum
Refresh-Verhalten kehren Sie zu **[MCP tool handling](./mcp-tools.md)** zurück.
Für SearXNG verwenden Sie den separaten **[local SearXNG setup guide](./tool-setup.md)**.