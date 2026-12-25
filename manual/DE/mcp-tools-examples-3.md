# Beispiel für ein benutzerdefiniertes MCP-Tool: Time

---

| <a href="mcp-tools-examples-3.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-examples-3.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/mcp-tools-examples-3.md"><img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-3.md"><img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-3.md"><img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-3.md"><img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-examples-3.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Der offizielle [Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time) ist direkt in CairnMark installiert und konfiguriert. Er gibt die aktuelle Uhrzeit in einer IANA-Zeitzone zurück und rechnet eine Zeit zwischen zwei IANA-Zeitonen um. Dafür werden weder ein API-Key noch ein externes Konto benötigt. Die beiden Tools verursachen nur geringe Prompt-Kosten.

Es handelt sich um einen **benutzerdefinierten** CairnMark-Dienst, der nicht zu OpenCode oder llama.cpp hinzugefügt wird. Der uv-Cache und die private `services/mcp.json` sind lokale Daten. Für einen frischen Klon des Repositorys müssen sie neu erstellt werden.

---

## 1. CairnMark vorbereiten

Zunächst erfolgt die reguläre CairnMark-Installation. PowerShell wird im Repository-Stammverzeichnis geöffnet, und der absolute Projektpfad wird für die folgenden Befehle beibehalten:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Der Dienst wird über **Add new custom MCP service** hinzugefügt, unter dem Tool-Symbol unterhalb der Chat-Eingabe auf **Home**. Nach dem Bestätigen des Dienstes:

1. Der benutzerdefinierte Elternschalter wird aktiviert.
2. Der Dienst wird erweitert, und `get_current_time` und `convert_time` werden aktiviert.
3. **Save** in den MCP-Einstellungen speichert die Einrichtung.
4. Ein Rechtsklick auf das Tool-Symbol aktiviert die globale Tool-Nutzung, gefolgt von einem Speichern.

**Command** erwartet einen absoluten ausführbaren Pfad, **Args** ein gültiges JSON-Array.

---

## 2. Python und uv installieren

Der Time-Server verwendet Python und den von uv bereitgestellten `uvx`-Runner. Prüfung der aktuellen Installationen:

```powershell
py --version
uv --version
uvx --version
```

Ein fehlendes uv oder uvx wird mit dem Windows Package Manager installiert:

```powershell
winget install --id=astral-sh.uv -e
```

Nach der Installation wird PowerShell geschlossen und erneut geöffnet, das Repository-Stammverzeichnis wird erneut geöffnet und `$ProjectRoot` wird neu erstellt. Der absolute Pfad zum Runner:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. Den anwendungslokalen Time-Server vorbereiten

Der lokale Paketcache wird unter `mcp_tools/time` erstellt und der Server vorab heruntergeladen:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Der letzte Befehl startet den stdio-MCP-Server und wartet auf einen Client. `Ctrl+C` beendet ihn, nachdem der Download abgeschlossen ist und der Server gestartet wurde. Die zwischengespeicherte Installation bleibt erhalten.

Der einzeilige JSON-Wert für das **Args**-Feld von CairnMark:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

Die vollständige Ausgabzeile, einschließlich der öffnenden und schließenden eckigen Klammern, wird kopiert. Das Formular akzeptiert nur ein JSON-Array aus Zeichenketten, daher sind `$TimeArgs`, `$TimeCache` und andere PowerShell-Variablennamen keine gültigen Einträge.

Für eine CairnMark-Installation unter `E:\!Works\AI\!Applications\ClairnMark` enthält **Args** Folgendes:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

Im Beispiel werden Schrägstriche verwendet, wodurch ein JSON-Escaping der Windows-Rückwärtsstriche entfällt. Die generierte PowerShell-Ausgabe kann geescapte Rückwärtsstriche enthalten, was ebenfalls gültiges JSON ist.

Der Server wird nicht in die Haupt-Virtual-Umgebung von CairnMark installiert. Paket und Umgebung verbleiben in `mcp_tools/time/cache`.

---

## 4. Den benutzerdefinierten Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Der als `$Uvx` ausgegebene Wert |
| Args | Vollständiges einzeiliges JSON, ausgegeben durch den Befehl in Abschnitt 3 |

Endpoint, Benutzername und Passwort bleiben leer. Das Argument `--offline` bewirkt, dass normale Starts den anwendungslokalen Cache verwenden und die PyPI-Prüfung übersprungen wird.

`--local-timezone` ist nicht Teil von **Args**. Nach der Eingabe des Namens `Time` erscheint unter den Verbindungsfeldern die Dropdown-Liste **Local IANA timezone**. Ihr Standardwert ist `Europe/Budapest`. CairnMark hängt die gespeicherte Option und den Wert beim Starten des Servers an, entspricht also `--local-timezone=Europe/Budapest`. Der Wert ist ein IANA-Zeitzonenname wie `Europe/Budapest`, `America/New_York` oder `Asia/Tokyo`, und keine Abkürzung wie `CET` oder `EST`.

Die lokale Zeitzone legt fest, was ein nicht näher spezifiziertes „now" bedeutet. `get_current_time` akzeptiert in einer Anfrage weiterhin jede gültige IANA-Zeitzone.

---

## 5. Test-Prompts

Test der aktuellen Zeit:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="./tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Test der Umrechnung:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="./tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

Test der lokalen Zeitzone:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="./tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

Wenn **Local IANA timezone** auf `America/New_York` geändert und der Dienst gespeichert wird, gibt der Test der lokalen Zeitzone die neue Zeitzone zurück. Das **Args**-Feld in seiner Basisform bleibt unverändert.

---

## 6. Fehlerbehebung

| Problem | Ursache und Lösung |
| --- | --- |
| `spawn ... ENOENT` | **Command** ist nicht der als `$Uvx` ausgegebene absolute Pfad. |
| **Args must be a JSON array of strings** | Das Feld enthält eine PowerShell-Variable, einen Befehl, einen reinen Pfad oder fehlerhaftes JSON. Es wird das vollständige einzeilige Array aus Abschnitt 3 eingefügt, und jedes Element verwendet doppelte Anführungszeichen. |
| Offline-uv-Fehler | Der Cache ist unvollständig. `--offline` wird vorübergehend entfernt, der Dienst einmal erfolgreich gestartet und das Argument wiederhergestellt. Der vorübergehende Online-**Args**-Wert beginnt mit `"--isolated"`. |
| Zeitzonenfehler | Der Einrichtungswert ist kein gültiger IANA-Zeitzonenname. Namen wie `Europe/Budapest` sind gültig, Anzeigenamen und Abkürzungen nicht. |
| Unerwartete Zeitdifferenz | Zeitzonenverschiebungen ändern sich mit den Regeln zur Sommerzeit. Es gilt das Tool-Ergebnis, nicht eine feste Differenz zwischen zwei Orten. |

---

## 7. Die lokale Installation aktualisieren

Der Cache wird aktualisiert, indem der Online-Befehl mit `--refresh` erneut ausgeführt und nach dem Start mit `Ctrl+C` beendet wird:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Nach einem Update lädt **Refresh** in den MCP-Einstellungen die Tool-Liste neu. Neu hinzugefügte oder umbenannte Tools werden überprüft, bevor sie aktiviert werden.

Zu globalen Schaltern, Ausführungslimits, Dienststatus, Aktualisierungsverhalten und zur allgemeinen Fehlerbehebung siehe **[MCP tool handling](./mcp-tools.md)**. Die Beispiele für Wikipedia und Yahoo Finance befinden sich in **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.