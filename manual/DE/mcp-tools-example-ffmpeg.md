# Beispiel für ein benutzerdefiniertes MCP-Tool: ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <a href="../FR/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) ist als **benutzerdefinierter** MCP-Dienst in CairnMark installiert und konfiguriert. Der Dienst stellt lokale FFmpeg-Vorgänge als MCP-Tools bereit. Ein leistungsfähiges Chat-Modell kann anschließend in lokalen Mediendateien suchen, sie prüfen, zuschneiden, zusammenfügen, skalieren, überblenden, wiedergeben und Einzelbilder daraus extrahieren.

Der Dienst wird nur zu CairnMark hinzugefügt, nicht zu OpenCode oder llama.cpp. Das installierte Paket, die lokale virtuelle Umgebung und die private Deklaration in `services/mcp.json` sind lokale Daten. Für einen neuen Klon des Repositorys müssen sie erneut erstellt werden.

> **Sicherheit und Umfang:** ffmpeg-mcp liest und schreibt lokale Mediendateien und ruft lokale FFmpeg-/FFplay-Binärdateien auf. Es sollten nur die erforderlichen Subtools aktiviert sein, und es sollten vertrauenswürdige Prompts verwendet werden. CairnMark und der MCP-Server dürfen nicht über nicht vertrauenswürdige Schnittstellen bereitgestellt werden.

> **Hinweis zur Lizenz:** ffmpeg-mcp steht upstream unter der MIT-Lizenz, was mit der Lizenzrichtlinie für permissive Lizenzen von CairnMark kompatibel ist.

---

## 1. Voraussetzungen

### FFmpeg / FFplay

ffmpeg-mcp erfordert `ffmpeg` und `ffplay` im `PATH`. PowerShell-Prüfung:

```powershell
ffmpeg -version
ffplay -version
```

Eine fehlende Installation wird behoben, indem FFmpeg installiert wird (der vollständige Build enthält `ffplay`) und PowerShell anschließend neu geöffnet wird. Unter Windows sind winget, Chocolatey oder ein manueller statischer Build im `PATH` gängige Optionen.

### uv und Python

Das Upstream-Projekt verwendet `uv` und deklariert `requires-python >=3.10`. Unter Windows wird für die Erstinstallation ein stabiler Python-3.13-Interpreter empfohlen. Bleeding-Edge-Interpreten (zum Beispiel Python 3.15) können dazu führen, dass der Aufbau von Abhängigkeiten wie `pydantic-core` fehlschlägt.

uv-Prüfung:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Installation eines fehlenden `uv`:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell wird nach der Installation geschlossen und erneut geöffnet.

---

## 2. ffmpeg-mcp im App-Ordner installieren

PowerShell wird im Stammverzeichnis des CairnMark-Repositorys geöffnet:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Der Quellcode wird in den MCP-Ordner der App geklont:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Ein optionales Pre-Warming erstellt eine lokale `.venv`, installiert die Abhängigkeiten und vermeidet ein Timeout beim ersten Testaufruf:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

Der Befehl startet einen MCP-stdio-Server, der auf einen Client wartet. `Ctrl+C` beendet ihn, nachdem er ohne Abhängigkeitsfehler gestartet wurde.

> Ohne `--python 3.13` kann uv einen neueren installierten Interpreter auswählen. Wenn der Aufbau von Abhängigkeiten fehlschlägt, wird das Problem durch `--python 3.13` oder einen anderen kompatiblen Python-Interpreter der Version 3.10–3.13 behoben.

---

## 3. Setup-Schema

ffmpeg-mcp hat keine Felder im CairnMark-Setup-Formular. Der Dienst verwendet die lokalen FFmpeg-Binärdateien aus `PATH`.

---

## 4. Den benutzerdefinierten Dienst hinzufügen

Das Toolsymbol unterhalb der Chat-Eingabe auf **Home** öffnet die MCP-Einstellungen, in denen der benutzerdefinierte MCP-Dienst manuell hinzugefügt wird.

| Feld | Wert |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` für den ersten Lauf ohne Pre-Warming) |
| Command | Der als `$Uv` ausgegebene Wert (zum Beispiel `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-Array: `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Endpunkt, Benutzername und Passwort bleiben leer.

Entsprechende Deklaration in `services/mcp.json`:

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\[username]\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp",
    "run",
    "--python",
    "3.13",
    "ffmpeg-mcp"
  ],
  "timeout_ms": 60000
}
```

Befehl und Verzeichnis verwenden lokale absolute Pfade. Ein separater kompatibler Python-Interpreter kann `3.13` durch den absoluten Pfad seines Interpreters ersetzt werden.

Nach dem Speichern:

1. Der übergeordnete Schalter des benutzerdefinierten Tools `ffmpeg-mcp` wird aktiviert.
2. Der Dienst wird erweitert und nur die erforderlichen Subtools werden aktiviert.
3. **Save** in den MCP-Einstellungen speichert das Setup.
4. Ein Rechtsklick auf das Toolsymbol aktiviert die globale Tool-Nutzung, gefolgt von einem Speichern.
5. **Refresh** wird nur nach einem Upgrade von ffmpeg-mcp angewendet, das Toolnamen oder Schemas ändert.

---

## 5. Verfügbare Tools

Upstream-ffmpeg-mcp stellt derzeit diese Tools bereit:

| Tool | Zweck |
| --- | --- |
| `find_video_path` | Sucht rekursiv in einem Verzeichnis nach einer Videodatei anhand des vollständigen oder teilweisen Namens |
| `get_video_info` | Gibt Videometadaten wie Dauer, fps, Codec, Breite und Höhe zurück |
| `clip_video` | Schneidet ein Video anhand von Start-/Endzeit oder Dauer zurecht |
| `concat_videos` | Fügt Videos zusammen. Verwendet den schnellen Modus, wenn die Formate kompatibel sind |
| `play_video` | Gibt Video/Audio über `ffplay` wieder |
| `overlay_video` | Blendet ein Video mit Position/Versatz in ein anderes ein |
| `scale_video` | Skaliert ein Video. `-2` behält das Seitenverhältnis bei |
| `extract_frames_from_video` | Extrahiert Einzelbilder in einem gewählten Intervall als PNG/JPG/WEBP |

> Die Upstream-README weist auf die Unterstützung von macOS hin. Unter Windows können die Tools funktionieren, wenn `ffmpeg`/`ffplay` installiert und verfügbar sind. Das Verhalten muss vor der Verwendung in wichtigen Workflows in der Zielumgebung überprüft werden.

---

## 6. Testbeispiele

Die Tests gelten, nachdem der Dienst erreichbar ist und die erforderlichen Subtools aktiviert wurden. Jeder Prompt bittet das Modell, die exakt aufgerufenen Tools zu benennen.

### A. Ein Video finden und prüfen

> Finde ein Video mit dem Namen `sample.mp4` unter `D:\Media` (oder in meinem
> gewählten Ordner), prüfe es dann und melde Dauer, Auflösung, fps und Codec.
> Liste die exakten MCP-Tools auf, die du aufgerufen hast.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Erwartetes Ergebnis:** `find_video_path` gefolgt von `get_video_info`, mit einem klaren Pfad und einer Zusammenfassung der Metadaten. Bei mehreren passenden Dateien meldet das Modell, welche es ausgewählt hat.

### B. Ein Segment zuschneiden

> Verwende ffmpeg-mcp, um `D:\Media\input.mp4` von 00:00:10 bis 00:00:25
> abzuschneiden, und gib den Pfad der Ausgabedatei zurück. Teile mir mit, welches
> Tool verwendet wurde und welche Parameter übergeben wurden.

**Erwartetes Ergebnis:** Ein `clip_video`-Aufruf mit Start-/Endzeit oder Dauer. Der Ausgabepfad wird exakt gemeldet.

### C. Einzelbilder extrahieren

> Extrahiere ein Bild pro Sekunde aus `D:\Media\input.mp4` nach
> `D:\Media\frames`, als JPG, maximal 10 Bilder. Melde den Ausgabepfad und die
> Details des Toolaufrufs.

**Erwartetes Ergebnis:** `extract_frames_from_video` mit `fps=1`, `format=1` (JPG), `total_frames=10`. Der Ausgabepfad existiert nach dem Lauf.

### D. Skalieren und zusammenfügen

> Skaliere `D:\Media\a.mp4` auf eine Breite von 1280 unter Beibehaltung des
> Seitenverhältnisses und füge die skalierte Ausgabe anschließend mit
> `D:\Media\b.mp4` zu `D:\Media\joined.mp4` zusammen. Liste jeden Toolaufruf der
> Reihenfolge nach auf.

**Erwartetes Ergebnis:** `scale_video` gefolgt von `concat_videos`. Wenn die Eingaben für einen schnellen Concat nicht kompatibel sind, meldet das Modell das Toolergebnis oder den Fehler, ohne zu raten.

### E. Sicherer Grensfalltest

> Versuche, `D:\Media\missing-file.mp4` mit ffmpeg-mcp wiederzugeben. Wenn es
> fehlschlägt, melde den Fehler deutlich und erfinde keine Wiedergabeergebnisse.

**Erwartetes Ergebnis:** Ein deutlicher Toolfehler oder eine „nicht gefunden"-Meldung, ohne erfundene Mediausgabe.

---

## 7. Fehlerbehebung

| Problem | Ursache und Behebung |
| --- | --- |
| `MCP service is not accessible` / Timeout beim ersten Testaufruf | Behebung durch Pre-Warming mit `uv --directory ... run --python 3.13 ffmpeg-mcp`, gefolgt von `Ctrl+C` nach dem Start. Das Timeout wird auf `120000` ms erhöht. |
| Der Aufbau der Abhängigkeiten schlägt bei Python 3.15+ fehl | Es wird ein kompatibler Interpreter verwendet, z. B. `--python 3.13`. Die defekte `.venv` wird vor dem erneuten Versuch entfernt. |
| `ffmpeg` oder `ffplay` wurde nicht gefunden | Beide Binärdateien müssen im `PATH` liegen. CairnMark wird nach einer PATH-Änderung neu geöffnet. |
| Datei nicht gefunden / falsche Ausgabe | Die Prompts verwenden absolute Pfade. Das Modell muss im beabsichtigten Verzeichnis gesucht haben. |
| `play_video` öffnet kein Fenster oder schlägt in einer Remote-/Headless-Sitzung fehl | FFplay erfordert eine lokale Sitzung mit GUI-Fähigkeit. |
| Die Toolliste hat sich nach einem Upgrade geändert | **Refresh** in den MCP-Einstellungen aktualisiert die Liste. |
| Firewall-Abfrage | Die lokale `uv.exe`/Python-Executable wird bei Bedarf zugelassen. Der MCP-Server selbst läuft über stdio. uv benötigt nur während der Installation der Abhängigkeiten ausgehenden Zugriff. |

Zum globalen MCP-Verhalten siehe **[MCP-Tool-Verarbeitung](./mcp-tools.md)**.