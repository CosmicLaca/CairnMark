# Beispiele für benutzerdefinierte MCP-Tools

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <a href="../FR/mcp-tools-examples.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

In diesem Leitfaden werden vier MCP-Dienste direkt in CairnMark konfiguriert:

- das enthaltene Python-Wetterbeispiel
- das enthaltene Python-Beispiel für Aktieninformationen
- ein lokal installierter AntV Chart MCP-Server
- ein lokal installierter LibreOffice MCP-Server

Alle vier sind **Custom**-Dienste von CairnMark. Sie benötigen keine llama.cpp MCP-Konfiguration, und es werden auch keine Tools innerhalb von llama.cpp konfiguriert.

Die MCP-Datenbank, gespeicherte Schalter, Zugangsdaten, installierte Node-Pakete und die private `services/mcp.json` sind lokale Daten. Jede Installation fügt die Dienste über die Anwendung hinzu und speichert ihre eigenen Einstellungen.

---

## 1. CairnMark vorbereiten

Zunächst erfolgt die reguläre CairnMark-Installation. Die Befehle gehen von einem PowerShell-Terminal aus, das im Repository-Stammverzeichnis geöffnet wurde:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Die Haupt-Python-Umgebung stellt bereits das MCP-Python-Paket bereit, das von `weather_server.py` und `stock_server.py` verwendet wird. Für diese beiden Beispiele sind keine separaten virtuellen Umgebungen erforderlich.

**Add new custom MCP service** befindet sich unter dem Tool-Symbol unterhalb der Chat-Eingabe auf **Home**. Für einen lokalen stdio-Dienst werden folgende Felder verwendet:

| Feld | Zweck |
| --- | --- |
| Name | Eindeutiger Dienstname, der in CairnMark angezeigt wird |
| Timeout (ms) | Maximale Dauer für Start, Erkennung und Aufruf |
| Command | Absoluter Pfad zu Python, Node.js oder einer anderen ausführbaren Datei |
| Args (JSON array) | JSON-Array mit dem Server-Skript und den Argumenten |

Die Felder für Endpunkt, Benutzername und Passwort sind standardmäßig vorhanden. Die vier stdio-Server verwenden weder Endpunkt noch Benutzername, daher bleibt der Endpunkt leer. Das Aktienbeispiel verwendet das Passwortfeld für seinen API-Schlüssel.

**Add tool** startet den Befehl, führt die MCP-Erkennung durch und fügt den Dienst nur hinzu, wenn er erreichbar ist. Danach:

1. Der übergeordnete Custom-Dienst wird aktiviert.
2. Der Dienst wird erweitert und nur die erforderlichen Subtools werden aktiviert.
3. **Save** in den MCP-Einstellungen speichert die Einrichtung.
4. Ein Rechtsklick auf das Tool-Symbol aktiviert die globale Tool-Nutzung, gefolgt von einem Speichern der globalen Einstellungen.

Für Dokument-Workflows ist eine sinnvolle Ausgangskonfiguration 15 Tool-Aufrundungen, 30 Aufrufe insgesamt und zwei aufeinanderfolgende Fehlschläge. Kurze Wetter- und Aktienanforderungen benötigen in der Regel ein oder zwei Aufrufe.

---

## 2. Wetterbeispiel

### Was verwendet wird

`mcp_tools/weather_server.py` ist ein lokaler Python-stdio-MCP-Server. Er kontaktiert die öffentlichen Open-Meteo-Geocoding- und Vorhersage-APIs über HTTPS. Er benötigt Internetzugang und keinen API-Schlüssel.

| Tool | Zweck |
| --- | --- |
| `get_current_weather` | Aktuelle Bedingungen für einen benannten Ort |
| `get_weather_forecast` | Eine Tagesvorhersage für ein bis sieben Tage |

Aktuelles Wetter unterstützt Celsius oder Fahrenheit sowie die Einheiten `kmh`, `mph`, `ms` und `kn` für die Windgeschwindigkeit. Vorhersageanforderungen unterstützen ein bis sieben Tage.

### Dateien überprüfen

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Beide Befehle geben `True` zurück. Nach den regulären CairnMark-Anforderungen ist keine weitere Paketinstallation erforderlich.

### Den Custom-Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

PowerShell erzeugt die exakten lokalen Werte:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

Die erste Ausgabe kommt in **Command**, das JSON-Array in **Args**. Endpunkt, Benutzername und Passwort bleiben leer. **Add tool** fügt den Dienst hinzu. Beide Wetter-Subtools werden aktiviert und die Einrichtung wird gespeichert.

### Test-Prompts

> Use the Weather tool to report the current weather in Budapest, Hungary.
> Include observation time, temperature, apparent temperature, humidity,
> precipitation, wind speed, and source.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="CairnMark-Chat-Arbeitsbereich">

> Use the Weather forecast tool for a five-day forecast for London, United
> Kingdom. Return a Markdown table with date, conditions, minimum and maximum
> temperature, and maximum precipitation probability.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="CairnMark-Chat-Arbeitsbereich">

---

### Fehlerbehebung beim Wetter

| Problem | Ursache und Lösung |
| --- | --- |
| Mehrdeutiger Ortsname | Dem Prompt das Land oder die Region hinzufügen. |
| `No location was found` | Das Open-Meteo-Geocoding hat keinen Treffer geliefert. |
| Erreichbarkeitsfehler | Meist ein Internet-, DNS-, Proxy- oder Firewall-Problem, kein MCP-Konfigurationsproblem. |
| Vorhersagefehler | Der Wert für `days` muss zwischen 1 und 7 liegen. |

---

## 3. Beispiel für Aktieninformationen

### Was verwendet wird

`mcp_tools/stock_server.py` ist ein lokaler Python-stdio-MCP-Server mit Anbindung an Alpha Vantage. Er erfordert Internetzugang und einen Alpha Vantage API-Schlüssel. Die zurückgegebenen Finanzdaten dienen der Information und sind keine Anlageberatung.

| Tool | Zweck |
| --- | --- |
| `search_stock_symbols` | Findet Ticker-Symbole für Aktien, ETFs oder Investmentfonds |
| `get_stock_quote` | Ruft den zuletzt verfügbaren Schlusskurs ab |
| `get_daily_stock_prices` | Ruft ein bis 100 aktuelle tägliche OHLCV-Zeilen ab |

Die kostenlose API-Stufe kann verzögerte Daten oder Schlusskursdaten liefern und kann Anforderungslimits durchsetzen. CairnMark meldet Anbieterfehler und erfindet keine Werte.

### Dateien überprüfen

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### Den Custom-Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | Der Alpha Vantage API-Schlüssel |

PowerShell erzeugt die Werte für Befehl und Argumente:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Endpunkt und Benutzername bleiben leer. Der API-Schlüssel kommt nur in **Password**. CairnMark speichert Passwortfelder verschlüsselt und stellt den Wert dem Serverprozess bereit. Der Schlüssel wird weder in den Befehl, noch in die Argumente, noch in die URL oder die Chat-Antwort geschrieben.

**Add tool** fügt den Dienst hinzu. Der übergeordnete Dienst und die erforderlichen Aktien-Subtools werden aktiviert und die Einrichtung wird gespeichert.

### Test-Prompts

> Use the Stock tool to search for the ticker symbol of International Business
> Machines. Return symbol, company name, region, currency, and match score.

> Use the Stock tool to retrieve the latest available IBM quote. Include the
> trading date, open, high, low, price, previous close, change, change percent,
> volume, data freshness, and source.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="CairnMark-Chat-Arbeitsbereich">

> Use the Stock tool to retrieve the ten most recent daily prices for MSFT and
> present date, open, high, low, close, and volume in a table.

### Fehlerbehebung bei Aktien

| Problem | Ursache und Lösung |
| --- | --- |
| `An Alpha Vantage API key is required` | Das Passwortfeld ist leer oder wurde nicht gespeichert. |
| `Information`- oder `Note`-Antworten des Anbieters | Meist ein API-Limit. |
| Unsicherer Ticker | Eine Symbol-Suche vor der Kursanforderung löst das Problem. |
| API-Schlüssel im Endpunkt oder Prompt | Der Schlüssel gehört nur in **Password**. |

---

## 4. AntV Chart MCP

### Lokale Installation

Ein fixiertes Paket-Manifest befindet sich in `mcp_tools/antv-chart`. Der Ordner `node_modules` ist lokale Installationsdaten. Node.js 18 oder neuer ist erforderlich.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

Der letzte Befehl gibt `True` zurück. Das Manifest fixiert `@antv/mcp-server-chart` auf die Version `0.9.10`.

### Den Custom-Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Absoluter Pfad, zurückgegeben von `(Get-Command node).Source` |
| Args | Pfad zum Chart-Server, gefolgt von `--transport`, `stdio` |

PowerShell erzeugt die Werte für das Formular:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Endpunkt, Benutzername und Passwort bleiben leer. **Add tool** fügt den Dienst hinzu. Der übergeordnete Dienst und nur die geplanten Chart-Generatoren werden aktiviert.

### Test-Prompts

> Use AntV Chart to create a line chart of monthly revenue: January 12000,
> February 14500, March 13200, April 17800, May 19300, June 22100. Title it
> “First Half Revenue”, label the Y axis “USD”, and return the generated chart.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="CairnMark-Chat-Arbeitsbereich">

> Use AntV Chart to create a dual-axis chart. Months: Jan, Feb, Mar, Apr, May.
> Sales: 120, 150, 135, 180, 210. Profit-margin percentages: 12, 15, 14, 18, 21. 
> Use columns for sales and a line for profit margin.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="CairnMark-Chat-Arbeitsbereich">

### Chart-Antworten und Downloads

Der MCP-Prozess läuft lokal, und ein Chart-Ergebnis kann auf einer externen Bild-URL gehostet werden. CairnMark prüft den MIME-Typ der Antwort. Wenn die URL ein Bild zurückgibt, mit oder ohne Dateiendung, zeigt die Assistentenblase eine Bildvorschau, eine Aktion zur bildbasierten Suche und eine Download-Schaltfläche an.

Wenn der Remote-Host die URL später nicht mehr bereitstellt oder blockiert, behält ein gespeicherter Chat den Link, während das Bild fehlt. Wichtige Chart-Bilder werden heruntergeladen, solange sie zugänglich sind.

### Fehlerbehebung bei AntV

| Problem | Ursache und Lösung |
| --- | --- |
| **Add tool** schlägt fehl | Der absolute Node-Pfad und der Pfad zu `build/index.js` müssen überprüft werden. |
| Fehlendes `node_modules` | `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` nach einem neuen Clone oder nach dem Löschen des Ordners `node_modules` erneut ausführen. |
| Anstelle eines Bildes wird ein Hyperlink angezeigt | Die URL hat keinen Bild-MIME-Typ zurückgegeben oder war nicht erreichbar. |
| Das Modell wählt den falschen Chart-Typ | Nur die für den Prompt erforderlichen Chart-Subtools aktivieren. |

---

## 5. LibreOffice MCP

### Anforderungen und lokale Dateien

LibreOffice wird zuerst lokal installiert. Die Integration verwendet das mitgelieferte Python von LibreOffice, da dieser Interpreter die erforderliche UNO-Bridge enthält.

Die lokale Integration besteht aus:

- `mcp_tools/libreoffice_server.py`, dem CairnMark-Launcher
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, dem MCP-Server
- `mcp_tools/lo-profile-custom/`, generierten lokalen Profildaten
- `Generated-documents/`, generierter Dokumentausgabe

Profil und generierte Dokumente sind lokale Daten. Der enthaltene LibreOffice MCP-Server steht unter der Apache-2.0-Lizenz. Ein Docker-Container und eine separate Python-Paketinstallation sind nicht erforderlich.

Die folgenden Befehle überprüfen die Installation und ermitteln das mitgelieferte Python von LibreOffice. Der Pfad ist ein gängiger Windows-Speicherort und ändert sich, wenn LibreOffice an anderer Stelle installiert wurde:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

Alle drei Prüfungen geben `True` zurück.

### Den Custom-Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Absoluter Pfad zu `program/python.exe` von LibreOffice |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

PowerShell erzeugt den Argumentwert:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Endpunkt, Benutzername und Passwort bleiben leer. **Add tool** fügt den Dienst hinzu. Für die Writer-Dokumentgenerierung werden mindestens diese Subtools benötigt:

- `lo_new`
- `writer_append`
- `writer_insert_table`, für Tabellen
- `writer_list_styles` und `writer_set_paragraph`, für Absatzformate
- `lo_save`
- `lo_close`

Calc-, Impress-, Draw-, Konvertierungs-, Bild- und Dokumentlese-Tools werden nur aktiviert, wenn sie für einen Prompt erforderlich sind.

### Dokument-Workflows mit Zustand

`lo_new` oder `lo_open` gibt eine Dokument-ID zurück. CairnMark hält den Custom-stdio-MCP-Prozess für die gesamte Assistenten-Tool-Schleife am Leben, sodass dieselbe ID für Anhängen, Tabellen, Speichern und Schließen gültig bleibt. Die Sitzung wird nach der Assistentenantwort geschlossen. Ein Prompt erstellt daher das Dokument, bearbeitet es, speichert es und schließt es innerhalb einer Antwort.

Die empfohlenen 15 Runden und 30 Aufrufe insgesamt ermöglichen einen längeren Writer-Workflow. Wenn die Ausführung vor `lo_save` stoppt, zeigen die globalen Limits, die Einstellung für aufeinanderfolgende Fehlschläge und das Tool-Aufruf-Transkript des Assistenten die Ursache.

### Ausgabe, kollisionssichere Namen und Downloads

Relative Speicherpfade werden innerhalb von `Generated-documents` geschrieben. Der Launcher beschränkt den LibreOffice-Dateizugriff auf dieses Ausgabeverzeichnis.

LibreOffice „Speichern unter“ überschreibt niemals ein vorhandenes Ziel. Das erste Speichern behält den angeforderten Namen bei. Wenn der Name bereits existiert, fügt der Server das lokale Datum und die Uhrzeit bis zur Sekunde an:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Eine zweite Kollision innerhalb derselben Sekunde erhält zusätzlich eine numerische Endung. Das Tool-Ergebnis gibt den tatsächlichen Pfad zurück. CairnMark zeigt diesen Dateinamen in der Assistentenblase als Dokumentkarte mit einem Download-Pfeil an.

Dokumentkarten werden wiederhergestellt, wenn ein aktiver Chat neu geladen wird, eine gespeicherte Unterhaltung fortgesetzt wird oder ein CairnMark-Chat-Export importiert wird, solange die referenzierte Datei innerhalb von `Generated-documents` existiert. Das Chat-JSON bettet die Dokumentdaten nicht ein. Das Verschieben einer Unterhaltung in eine andere Installation erfordert das separate Kopieren von `Generated-documents`.

### Writer-Test-Prompt

> Use LibreOffice tools to create a professionally formatted Writer document
> about renewable energy. Add the title “Renewable Energy Outlook 2035” using a
> title or heading style. Write substantial sections about solar power, wind
> energy, and energy storage. Insert a table with columns Technology, Typical
> Efficiency, Main Advantage, Main Challenge, and Outlook. Add a conclusion.
> Save the document as `renewable-energy-outlook-2035.docx`, then close it.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="CairnMark-Chat-Arbeitsbereich">

Der Server unterstützt Absatzformate und strukturierte Tabellen. Sein Tool `writer_insert_table` bietet keine detaillierte Hintergrundfarbe für einzelne Zellen und keine Fettformatierung einzelner Zellen. Das Modell meldet nicht unterstützte Formatierungen und behauptet nicht, sie angewendet zu haben.

### Fehlerbehebung bei LibreOffice

| Problem | Ursache und Lösung |
| --- | --- |
| `unknown doc_id` | Ein älterer CairnMark-Prozess hat die Custom-MCP-Sitzung nicht beibehalten. CairnMark nach dem Update neu starten und den vollständigen Prompt wiederholen. |
| Keine Dokumentkarte | `lo_save` wurde nicht abgeschlossen, der zurückgegebene Pfad liegt außerhalb von `Generated-documents`, oder die Datei wurde verschoben oder gelöscht. |
| Dateiname mit Zeitstempel | Zu erwarten, wenn das angeforderte Ziel bereits existiert. |
| Port- oder Profilkonflikt | Eine andere Integration verwendet dasselbe LibreOffice-Profil. Der CairnMark-Launcher verwendet seine eigene benannte Pipe und das Verzeichnis `lo-profile-custom`. |
| LibreOffice installiert außerhalb von `C:\Program Files\LibreOffice` | Der tatsächliche `program/python.exe` ist der Befehl des Custom-Dienstes, und der Standardwert `LO_MCP_SOFFICE` in `mcp_tools/libreoffice_server.py` wird bei Bedarf aktualisiert. |

---

## 6. Allgemeine Fehlerbehebung

| Problem | Ursache und Lösung |
| --- | --- |
| Der Dienst wird von **Add tool** abgelehnt | Der Befehlspfad muss absolut sein. **Args** muss ein gültiges JSON-Array aus Zeichenfolgen sein, kein PowerShell-Array und keine einfache Befehlszeile. JSON-Pfade verwenden Vorwärtsschrägstriche oder maskierte Rückwärtsschrägstriche. Die `Test-Path`-Befehle überprüfen die ausführbare Datei und den Server-Einstiegspunkt. Ein langsamer LibreOffice-Start erfordert ein längeres Timeout. |
| Der Dienst ist online, aber das Modell verwendet ihn nicht | Globale Tool-Nutzung, der übergeordnete Custom-Schalter und der einzelne Subtool-Schalter müssen alle aktiviert sein. **Refresh** wird nach der Installation einer anderen Paketversion oder nach dem Ändern der bereitgestellten Tools angewendet. Der Test-Prompt benennt das Tool ausdrücklich. |
| Roher Tool-Aufruftext erscheint in der Assistentenantwort | Das Modell benötigt zuverlässige Unterstützung für Tool-Aufrufe. CairnMark nutzt unterstützte llama.cpp-Rohaufruf-Vorlagen, einschließlich mehrzeiliger Writer-Texte. Die Ausführung stoppt weiterhin beim konfigurierten Runden-, Gesamtaufruf- oder Fehlschlaglimit. |
| Ein gespeicherter oder importierter Chat bietet keinen Download | Dokumentkarten werden aus verifizierten LibreOffice-Speicherergebnissen rekonstruiert. Die referenzierte Datei muss in `Generated-documents` existieren. Der Unterhaltungsdatensatz ist kein Backup des Dokuments. |

Zum globalen Schalter, zur Ausführungsrichtlinie, zu Dienststatus und zum Aktualisierungsverhalten siehe **[MCP tool handling](./mcp-tools.md)**. SearXNG hat einen eigenen **[local SearXNG setup guide](./tool-setup.md)**.