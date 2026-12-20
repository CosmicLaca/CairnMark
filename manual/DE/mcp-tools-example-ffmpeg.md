# Beispiel für ein benutzerdefiniertes MCP-Tool: ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Dieser Leitfaden beschreibt die Installation und Konfiguration von [ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp)
als **Custom**-MCP-Dienst in CairnMark. Er stellt lokale FFmpeg-Vorgänge über
MCP-Tools bereit, damit ein leistungsfähiges Chat-Modell in lokalen Mediendateien
suchen, sie prüfen, zuschneiden, zusammenfügen, skalieren, überblenden, abspielen
und Frames daraus extrahieren kann.

Dies ist ein Custom-Dienst von CairnMark. Die Anleitung fügt ihn nicht zu OpenCode
oder llama.cpp hinzu. Das Setup-Schema kann im Repository versioniert werden, aber
das installierte Paket, die lokale virtuelle Umgebung, die private Deklaration in
`services/mcp.json` und die Einträge in `instance/tools.db` sind lokale Daten und
müssen nach einem frischen Clone erneut erstellt werden.

> **Sicherheit und Umfang:** ffmpeg-mcp kann lokale Mediendateien lesen und schreiben
> und lokale FFmpeg-/FFplay-Binaries aufrufen. Aktivieren Sie nur die Subtools, die
> Sie benötigen, verwenden Sie es mit vertrauenswürdigen Prompts und stellen Sie
> CairnMark oder den MCP-Server nicht auf nicht vertrauenswürdigen Schnittstellen
> bereit.

> **Hinweis zur Lizenz:** ffmpeg-mcp ist upstream unter der MIT-Lizenz lizenziert,
> was mit der von CairnMark bevorzugten Richtlinie für Abhängigkeiten mit
> permissiver Lizenz kompatibel ist.

---

## 1. Voraussetzungen

### FFmpeg / FFplay

ffmpeg-mcp setzt voraus, dass `ffmpeg` und `ffplay` installiert sind und in
`PATH` verfügbar sind.

Prüfung in PowerShell:

```powershell
ffmpeg -version
ffplay -version
```

Falls sie fehlen, installieren Sie FFmpeg (vollständiger Build empfohlen, enthält
`ffplay`) und öffnen Sie PowerShell erneut. Unter Windows sind gängige Optionen
winget, Chocolatey oder ein manuell abgelegter statischer Build im `PATH`.

### uv und Python

Das Upstream-Projekt verwendet `uv` und deklariert `requires-python >=3.10`.
Unter Windows sollten Sie für die Erstinstallation einen stabilen Python-3.13-Interpreter
verwenden; sehr aktuelle Interpreter (zum Beispiel Python 3.15) können den Build
von Abhängigkeiten wie `pydantic-core` zum Scheitern bringen.

uv prüfen:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Wenn `uv` fehlt:

```powershell
winget install --id=astral-sh.uv -e
```

Schließen Sie PowerShell nach der Installation und öffnen Sie es erneut.

---

## 2. ffmpeg-mcp im In-App-Ordner installieren

Öffnen Sie PowerShell im Stammverzeichnis des CairnMark-Repositorys:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Klonen Sie den Quellcode in den In-App-MCP-Ordner:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Optionales Aufwärmen (empfohlen, vermeidet ein Timeout beim ersten Probeaufruf).
Dadurch wird ein lokales `.venv` erstellt und die Abhängigkeiten installiert:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

Der Befehl startet einen MCP-stdio-Server und wartet auf einen Client. Sobald er
ohne Abhängigkeitsfehler gestartet ist, drücken Sie `Ctrl+C`.

> Wenn Sie `--python 3.13` weglassen, kann uv einen neueren installierten
> Interpreter auswählen. Schlägt der Build von Abhängigkeiten fehl, führen Sie den
> Befehl erneut mit `--python 3.13` oder einem anderen kompatiblen Python-3.10- bis
> 3.13-Interpreter aus.

---

## 3. Setup-Schema

Das versionierte Schema ist `static/tool-setup-ffmpeg-mcp.json`. Es ist leer (`{}`),
weil ffmpeg-mcp keine Felder für ein CairnMark-Setup-Formular hat; es verwendet
lokale FFmpeg-Binaries aus `PATH`.

---

## 4. Den Custom-Dienst hinzufügen

Öffnen Sie **Home**, wählen Sie das Tool-Symbol unter der Chat-Eingabe und fügen
Sie den Custom-MCP-Dienst manuell hinzu bzw. konfigurieren Sie ihn.

| Feld | Wert |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (für den ersten Lauf ohne vorheriges Aufwärmen `120000` verwenden) |
| Command | Der als `$Uv` ausgegebene Wert (zum Beispiel `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-Array: `["--directory","E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Lassen Sie Endpunkt, Benutzername und Passwort leer.

Entsprechende Deklaration in `services/mcp.json`:

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\ffmpeg-mcp",
    "run",
    "--python",
    "3.13",
    "ffmpeg-mcp"
  ],
  "timeout_ms": 60000
}
```

Passen Sie Befehl und Verzeichnis an Ihre lokalen absoluten Pfade an. Wenn Sie einen
dedizierten kompatiblen Python-Pfad haben, können Sie `3.13` durch den absoluten Pfad
zu diesem Interpreter ersetzen.

Nach dem Speichern:

1. Aktivieren Sie den übergeordneten Schalter des Custom-Dienstes `ffmpeg-mcp`.
2. Klappen Sie ihn aus und aktivieren Sie nur die Subtools, die Sie benötigen.
3. Wählen Sie in den MCP-Einstellungen **Save**.
4. Klicken Sie mit der rechten Maustaste auf das Tool-Symbol, aktivieren Sie die
   globale Tool-Nutzung und speichern Sie.
5. Verwenden Sie **Refresh** erst nach einem Upgrade von ffmpeg-mcp auf eine Version,
   die Tool-Namen oder Schemas ändert.

---

## 5. Verfügbare Tools

Upstream-ffmpeg-mcp stellt derzeit diese Tools bereit:

| Tool | Zweck |
| --- | --- |
| `find_video_path` | Sucht rekursiv in einem Verzeichnis nach einer Videodatei anhand des vollständigen oder teilweisen Namens |
| `get_video_info` | Gibt Videometadaten wie Dauer, fps, Codec, Breite und Höhe zurück |
| `clip_video` | Schneidet ein Video anhand von Start-/Endzeit oder Dauer zurecht |
| `concat_videos` | Fügt Videos zusammen; kann den schnellen Modus verwenden, wenn die Formate kompatibel sind |
| `play_video` | Spielt Video/Audio über `ffplay` ab |
| `overlay_video` | Blendet ein Video mit Position/Versatz in ein anderes ein |
| `scale_video` | Skaliert ein Video; `-2` kann das Seitenverhältnis beibehalten |
| `extract_frames_from_video` | Extrahiert Frames in einem gewählten Intervall als PNG/JPG/WEBP |

> Die Upstream-README weist auf macOS-Unterstützung hin. Unter Windows können die
> Tools weiterhin funktionieren, wenn `ffmpeg`/`ffplay` installiert und zugreifbar
> sind, aber prüfen Sie das Verhalten in Ihrer Umgebung, bevor Sie sich für
> wichtige Workflows darauf verlassen.

---

## 6. Testbeispiele

Verwenden Sie diese, sobald der Dienst erreichbar ist und die erforderlichen
Subtools aktiviert sind. Bitten Sie das Modell, die exakt aufgerufenen Tools zu
nennen.

### A. Ein Video finden und prüfen

> Find a video named `sample.mp4` under `D:\Media` (or my chosen folder), then
> inspect it and report duration, resolution, fps, and codec. List the exact MCP
> tools you called.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Erwartetes Ergebnis:** zuerst `find_video_path`, dann `get_video_info`, mit einem
klaren Pfad und einer Metadaten-Zusammenfassung. Wenn mehrere Dateien passen, sollte
das Modell angeben, welche es ausgewählt hat.

### B. Ein Segment zuschneiden

> Use ffmpeg-mcp to clip `D:\Media\input.mp4` from 00:00:10 to 00:00:25 and
> return the output file path. Tell me which tool you used and the parameters
> you passed.

**Erwartetes Ergebnis:** Aufruf von `clip_video` mit Start-/Ende oder Dauer; der
zurückgegebene Ausgabepfad sollte exakt gemeldet werden.

### C. Frames extrahieren

> Extract one frame per second from `D:\Media\input.mp4` into
> `D:\Media\frames`, as JPG, maximum 10 frames. Report the output folder and the
> tool call details.

**Erwartetes Ergebnis:** `extract_frames_from_video` mit `fps=1`, `format=1` (JPG),
`total_frames=10`. Bestätigen Sie, dass der Ausgabordner nach dem Lauf existiert.

### D. Skalieren und zusammenfügen

> Scale `D:\Media\a.mp4` to width 1280 while preserving aspect ratio, then
> concatenate the scaled output with `D:\Media\b.mp4` into
> `D:\Media\joined.mp4`. List each tool call in order.

**Erwartetes Ergebnis:** `scale_video` gefolgt von `concat_videos`. Wenn die
Eingaben für einen schnellen Concat nicht kompatibel sind, sollte das Modell das
Tool-Ergebnis/den Fehler melden, ohne zu raten.

### E. Sicherer Grenzfalltest

> Try to play `D:\Media\missing-file.mp4` with ffmpeg-mcp. If it fails, report
> the error clearly and do not fabricate playback results.

**Erwartetes Ergebnis:** ein klarer Tool-Fehler oder ein "nicht gefunden"-Ergebnis.
Kein erfundenes Media-Output.

---

## 7. Fehlerbehebung

- **`MCP service is not accessible` / Timeout beim ersten Probeaufruf:** mit
  `uv --directory ... run --python 3.13 ffmpeg-mcp` aufwärmen und danach nach dem
  Start `Ctrl+C` drücken. Erhöhen Sie das Timeout auf `120000` ms.
- **Abhängigkeits-Build schlägt bei Python 3.15+ fehl:** mit einem kompatiblen
  Interpreter erneut ausführen, z. B. `--python 3.13`. Entfernen Sie das defekte
  `.venv` vor dem erneuten Versuch.
- **`ffmpeg` oder `ffplay` nicht gefunden:** installieren Sie FFmpeg und stellen Sie
  sicher, dass beide Binaries im `PATH` liegen. Öffnen Sie CairnMark nach dem Ändern
  des PATH erneut.
- **Datei nicht gefunden / falsche Ausgabe:** verwenden Sie absolute Pfade in den
  Prompts. Bestätigen Sie, dass das Modell das vorgesehene Verzeichnis durchsucht hat.
- **`play_video` öffnet kein Fenster oder schlägt in einer Remote-/Headless-Sitzung
  fehl:** FFplay erfordert eine lokale Sitzung mit GUI-Fähigkeit.
- **Tool-Liste hat sich nach dem Upgrade geändert:** öffnen Sie die MCP-Einstellungen
  und verwenden Sie **Refresh**.
- **Firewall-Abfrage:** erlauben Sie bei Bedarf die lokale `uv.exe`/Python-Executable.
  Der MCP-Server selbst läuft über stdio; uv benötigt ausgehenden Zugriff möglicherweise
  nur während der Installation der Abhängigkeiten.

---

## 8. Dateien, die zu versionieren sind, und Dateien, die lokal bleiben

Versionieren Sie wiederverwendbare Integrationsdateien:

- `static/tool-setup-ffmpeg-mcp.json`
- `manual/mcp-tools-example-ffmpeg.md`
- alle Navigations-/Index-Links, die Sie für dieses Handbuch hinzufügen

Halten Sie lokale/Laufzeitdaten von Git fern, außer Sie vendoren sie bewusst:

| Speicherort | Grund |
| --- | --- |
| `mcp_tools/ffmpeg-mcp/` | geklonter Quellcode und lokale `.venv`-/Build-Artefakte |
| `services/mcp.json` | rechner specificspezifische absolute Befehle und Argumente |
| `instance/tools.db` | lokale Schalter, gecachte Tool-Definitionen und Einstellungen |

Für das globale MCP-Verhalten kehren Sie zu **[MCP-Tool-Handhabung](./mcp-tools.md)** zurück.