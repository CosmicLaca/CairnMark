# Beispiel für ein benutzerdefiniertes MCP-Tool: Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-3.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-3.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Dieser Leitfaden installiert und konfiguriert den offiziellen
[Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time)
direkt in CairnMark. Er liefert die aktuelle Uhrzeit in einer IANA-Zeitzone und
rechnet eine Zeit zwischen zwei IANA-Zeitonen um. Dafür sind kein API-Key und
kein externes Konto erforderlich, und seine Zwei-Tool-Schnittstelle verursacht
nur geringe Prompt-Kosten.

Dies ist ein **benutzerdefinierter** CairnMark-Dienst. Die Anleitung fügt ihn
nicht OpenCode oder llama.cpp hinzu. Sein Setup-Schema ist im Repository
eingebunden, aber der uv-Cache, die private `services/mcp.json` und die
Einträge in `instance/tools.db` sind lokale Daten und müssen nach einem frischen
Clone neu erstellt werden.

---

## 1. CairnMark vorbereiten

Schließen Sie zuerst die reguläre CairnMark-Installation ab. Öffnen Sie
PowerShell im Repository-Stammverzeichnis und behalten Sie den absoluten
Projektpfad für die folgenden Befehle bei:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Öffnen Sie **Home**, wählen Sie das Tool-Symbol unterhalb der Chat-Eingabe und
verwenden Sie **Add new custom MCP service**. Nachdem der Dienst angenommen
wurde:

1. aktivieren Sie dessen Custom-Eltern-Schalter;
2. klappen Sie ihn aus und aktivieren Sie `get_current_time` und `convert_time`;
3. wählen Sie **Save** in den MCP-Einstellungen; und
4. klicken Sie mit der rechten Maustaste auf das Tool-Symbol, aktivieren Sie die
   globale Tool-Nutzung und speichern Sie.

Verwenden Sie in **Args** immer einen absoluten ausführbaren Pfad und ein
gültiges JSON-Array.

---

## 2. Python und uv installieren

Der Time-Server verwendet Python und den von uv bereitgestellten `uvx`-Runner.
Prüfen Sie die vorhandenen Installationen:

```powershell
py --version
uv --version
uvx --version
```

Fehlt uv oder uvx, installieren Sie uv mit dem Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

Schließen Sie PowerShell nach der Installation und öffnen Sie es erneut,
kehren Sie zum Repository-Stammverzeichnis zurück und erstellen Sie
`$ProjectRoot` neu. Ermitteln Sie dann den absoluten Pfad des Runners:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. Den anwendungslokalen Time-Server vorbereiten

Erstellen Sie den lokalen Paketcache unter `mcp_tools/time` und laden Sie den
Server vorab herunter:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Der letzte Befehl startet den stdio-MCP-Server und wartet auf einen Client.
Sobald der Download abgeschlossen ist und der Server startet, drücken Sie
`Ctrl+C`. Das ist erwartet und entfernt die zwischengespeicherte Installation
nicht.

Geben Sie den exakten einzeiligen JSON-Wert aus, den das Feld **Args** von
CairnMark erfordert:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

Kopieren Sie die komplette Ausgabeseile, einschließlich der öffnenden und
schließenden eckigen Klammern. Geben Sie in CairnMark weder `$TimeArgs`,
`$TimeCache` noch irgendeinen anderen PowerShell-Variablennamen ein. Das Formular
akzeptiert nur ein JSON-Array aus Zeichenketten.

Wenn CairnMark beispielsweise unter
`E:\!Works\AI\!Applications\ClairnMark` installiert ist, fügen Sie Folgendes in
**Args** ein:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

Die Schrägstriche sind im Beispiel beabsichtigt und vermeiden das JSON-Escaping
von Windows-Rückwärtsstrichen. Die generierte PowerShell-Ausgabe kann stattdessen
geescapte Rückwärtsstriche enthalten; auch diese Ausgabe ist gültiges JSON.

Kein Befehl in diesem Leitfaden installiert den Server in das Hauptvirtuelle
Environment von CairnMark. Das Paket und sein Environment verbleiben in
`mcp_tools/time/cache`.

---

## 4. Den Custom-Dienst hinzufügen

Verwenden Sie diese Werte:

| Feld | Wert |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Als `$Uvx` ausgegebener Wert |
| Args | Vollständiges einzeiliges JSON, das der Befehl in Abschnitt 3 ausgibt |

Lassen Sie Endpunkt, Benutzername und Passwort leer. Das Argument `--offline`
sorgt dafür, dass normale CairnMark-Starts den anwendungslokalen Cache
verwenden, anstatt jedes Mal PyPI zu prüfen.

Fügen Sie `--local-timezone` nicht zu **Args** hinzu. Verwenden Sie nach der
Eingabe des Namens `Time` das Dropdown **Local IANA timezone**, das unterhalb
der Verbindungsfelder erscheint.

Das eingebundene Schema `static/tool-setup-time.json` stellt die Einstellung
**Local IANA timezone** bereit und legt standardmäßig `Europe/Budapest` fest.
CairnMark hängt die gespeicherte Option und den Wert beim Starten des Servers
an, equivalent zu `--local-timezone=Europe/Budapest`.
Verwenden Sie einen IANA-Zeitonen-Namen wie `Europe/Budapest`,
`America/New_York` oder `Asia/Tokyo`, keine Abkürzung wie `CET` oder `EST`.

Die lokale Zeitzone legt fest, was ein nicht qualifiziertes „now" bedeutet.
Anfragen können weiterhin `get_current_time` für jede gültige IANA-Zeitzone
abfragen.

---

## 5. Test-Prompts

Test der aktuellen Zeit:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Test der Umrechnung:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

Test der lokalen Zeitzone:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

Ändern Sie **Local IANA timezone** in `America/New_York`, speichern Sie den
Dienst und führen Sie den Test der lokalen Zeitzone erneut aus. Die zurückgegebene
lokale Zeitzone sollte sich ändern, ohne dass das Basisfeld **Args** bearbeitet
wird.

---

## 6. Fehlerbehebung

- `spawn ... ENOENT` bedeutet in der Regel, dass **Command** nicht der absolute
  Pfad ist, der als `$Uvx` ausgegeben wird.
- **Args must be a JSON array of strings** bedeutet, dass das Feld eine
  PowerShell-Variable, einen Befehl, einen reinen Pfad oder fehlerhaftes JSON
  enthält. Fügen Sie das vollständige einzeilige Array aus Abschnitt 3 ein.
  Jedes Element muss doppelte Anführungszeichen verwenden.
- Ein Offline-uv-Fehler bedeutet, dass der Cache unvollständig ist. Entfernen
  Sie `--offline` vorübergehend, starten Sie den Dienst einmal erfolgreich und
  stellen Sie ihn dann wieder her. Der vorübergehende Online-Wert für **Args**
  beginnt stattdessen mit `"--isolated"`.
- Ein Zeitzonenfehler bedeutet in der Regel, dass der Setup-Wert kein gültiger
  IANA-Zeitonen-Name ist. Verwenden Sie Namen wie `Europe/Budapest` und keine
  Anzeigenamen oder Abkürzungen.
- Zeitzonen-Verschiebungen können sich mit den Regeln für die Sommerzeit ändern.
  Verwenden Sie das Tool-Ergebnis, anstatt eine feste Differenz zwischen zwei
  Orten anzunehmen.

---

## 7. Die lokale Installation aktualisieren oder entfernen

Aktualisieren Sie den Cache, indem Sie den Online-Befehl mit `--refresh` erneut
ausführen und dann nach dem Start `Ctrl+C` drücken:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Öffnen Sie nach einem Update die MCP-Einstellungen und wählen Sie **Refresh**.
Prüfen Sie die Tool-Liste, bevor Sie neu hinzugefügte oder umbenannte Tools
aktivieren.

Binden Sie die wiederverwendbaren Integrationsdateien ein:

- `static/tool-setup-time.json`;
- diese Handbuchseite; und
- ihre README-Links.

Binden Sie die neu erstellten Laufzeitdaten nicht ein:

| Speicherort | Grund |
| --- | --- |
| `mcp_tools/time/cache/` | Geladene uv-Pakete und Environments |
| `services/mcp.json` | Rechner-spezifische absolute Befehle und Argumente |
| `instance/tools.db` | Lokale Schalter, zwischengespeicherte Definitionen und Einstellungen |

Zu globalen Schaltern, Ausführungslimits, Dienststatus, Aktualisierungsverhalten
und allgemeiner Fehlerbehebung kehren Sie zu **[MCP tool handling](./mcp-tools.md)**
zurück. Die Beispiele für Wikipedia und Yahoo Finance finden Sie weiterhin unter
**[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.