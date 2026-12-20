# Beispiele für benutzerdefinierte MCP-Tools: Windows-Betriebssystemdiagnose

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-os.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-os.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Dieser Leitfaden installiert und konfiguriert zwei schreibgeschützte Windows-Diagnose-MCP-Server direkt in CairnMark:

- **mcp-os-doctor** für Windows-Ereignisprotokolle, Dienste, Prozesse, Boot-Verlauf, GPU-/DirectX-Informationen und optionale Hardware-Sensorüberwachung; und
- **windows-mcp-server** für System-, Uptime-, Laufwerks-, Speicher-, CPU-, GPU-, Netzwerk- und Top-Prozessinformationen.

Beide sind **benutzerdefinierte** CairnMark-Dienste. Die Anweisungen fügen sie nicht zu OpenCode oder llama.cpp hinzu. Ihre Setup-Schemata sind im Repository eingecheckt, aber ihre installierten Dateien, privaten `services/mcp.json`-Deklarationen und `instance/tools.db`-Einträge sind lokale Daten und müssen nach einem frischen Clone neu erstellt werden.

> **Sicherheit und Umfang:** Beide Tools sind für lokale, schreibgeschützte Diagnosen bestimmt. Machen Sie CairnMark oder diese MCP-Server nicht über unsichere Schnittstellen verfügbar. Prüfen Sie die Quelle und Lizenz jedes Tools, bevor Sie es aktivieren.

> **Hinweis zur Lizenz:** Beide Upstream-Projekte stellen derzeit eine GPL-3.0-Lizenzdatei bereit. CairnMark bevorzugt liberale Abhängigkeiten; vergewissern Sie sich, dass die GPL-3.0-Lizenz für Ihre Verwendung akzeptabel ist, bevor Sie diese Tools in Ihrer lokalen Installation behalten. `windows-mcp-server` enthält zudem einen MIT-Footer-Text in seiner README, aber seine `LICENSE.md` ist GPL-3.0; behandeln Sie sie als GPL-3.0, sofern der Upstream-Autor nicht etwas anderes klarstellt.

---

## 1. CairnMark vorbereiten

Schließen Sie zuerst die normale CairnMark-Installation ab. Öffnen Sie PowerShell im Root-Verzeichnis des Repositorys und behalten Sie den absoluten Projektpfad bei:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Öffnen Sie **Home**, wählen Sie das Tool-Symbol unterhalb der Chat-Eingabe und verwenden Sie **Add new custom MCP service** (oder das manuelle Setup, das Sie verwenden). Nachdem ein Dienst hinzugefügt wurde:

1. aktivieren Sie seinen benutzerdefinierten Eltern-Schalter;
2. klappen Sie ihn aus und aktivieren Sie die erforderlichen Subtools;
3. wählen Sie **Save** in den MCP-Einstellungen;
4. klicken Sie mit der rechten Maustaste auf das Tool-Symbol, aktivieren Sie die globale Tool-Nutzung und speichern Sie; und
5. verwenden Sie **Refresh** erst nach der Installation einer Version, die seine Tool-Liste ändert.

Verwenden Sie absolute Executable-/Skriptpfade und ein gültiges JSON-Array in **Args**.

---

## 2. mcp-os-doctor

### Funktionen und Quelle

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) ist ein schreibgeschützter .NET-MCP-Server für Windows-Diagnosen. Er stellt Tools wie diese bereit:

| Tool | Zweck |
| --- | --- |
| `get_capabilities` | Meldet verfügbare Tools, Plattform, Elevation-Status und Parameterhinweise |
| `query_system_log` | Durchsucht Windows-Ereignisprotokoll-Einträge nach Zeit, Schweregrad, Quelle und Schlagwörtern |
| `list_log_sources` | Listet verfügbare Ereignisprotokoll-Quellen auf |
| `get_service_status` | Fragt Windows-Dienste nach Name, Muster oder Status ab |
| `list_top_processes` | Listet Top-Prozesse nach CPU- oder Speichernutzung auf |
| `get_system_info` | Gibt Hardware- und OS-Snapshot-Informationen zurück |
| `get_boot_history` | Meldet Boot-, Shutdown-, Crash- und Sleep/Wake-Ereignisse |
| `get_gpu_info` | Meldet NVIDIA-GPU-Informationen über `nvidia-smi`, sofern verfügbar |
| `get_directx_info` | Meldet DirectX-/Anzeige-/Sound-Informationen über `dxdiag`, sofern verfügbar |
| `start_sensor_monitoring` | Startet die Hintergrund-Abfrage von Hardware-Sensoren |
| `stop_sensor_monitoring` | Stoppt die Sensorüberwachung; gesammelte Daten bleiben verfügbar |
| `get_sensor_data` | Ruft gesammelte Sensorstatistiken ab |

Optionale Abhängigkeiten: `nvidia-smi` für GPU-Details, `dxdiag` für DirectX-Details und Administratorrechte für vollständige Sensor-/Ereignisprotokoll-Abdeckung. Der Server ist nur für Windows und läuft über stdio.

### Die Release-Binary installieren

Laden Sie das offizielle Windows-x64-Release herunter und entpacken Sie es in den MCP-Ordner in der App:

```powershell
$OsDoctorRoot = Join-Path $ProjectRoot "mcp_tools\mcp-os-doctor"
New-Item -ItemType Directory -Path $OsDoctorRoot -Force | Out-Null

$ZipPath = Join-Path $OsDoctorRoot "McpOsDoctor-v1.0.0-win-x64.zip"
Invoke-WebRequest `
  -Uri "https://github.com/brenordv/mcp-os-doctor/releases/download/v1.0.0/McpOsDoctor-v1.0.0-win-x64.zip" `
  -OutFile $ZipPath

Expand-Archive -Path $ZipPath -DestinationPath $OsDoctorRoot -Force
Remove-Item $ZipPath

$OsDoctorCommand = (Resolve-Path (Join-Path $OsDoctorRoot "McpOsDoctor.Server.exe")).Path
$OsDoctorCommand
Test-Path $OsDoctorCommand
```

Die abschließende Prüfung muss `True` zurückgeben. Für das vorgefertigte self-contained Release ist kein .NET-SDK erforderlich.

### Setup-Schema

Das eingecheckte Schema ist `static/tool-setup-mcp-os-doctor.json`. Es ist leer (`{}`), da der Server keine konfigurierbaren Setup-Felder hat.

### Den benutzerdefinierten Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Als `$OsDoctorCommand` ausgegebener Wert |
| Args | `[]` |

Lassen Sie Endpunkt, Benutzername und Passwort leer.

Entsprechende Deklaration in `services/mcp.json`:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

### Test-Prompts für mcp-os-doctor

> Was für Diagnosefähigkeiten hat der OS-Doctor-MCP gerade zur Verfügung?
> Rufe `get_capabilities` auf und fasse Plattform, Elevation-Status und die
> Tools zusammen, die ich verwenden kann.
> 
> <img src="../tools/tool-osdoctor-01.jpg" width="90%" alt="Os Doctor MCP">

> Zeige mir einen kurzen System-Health-Snapshot: Betriebssystem, Hostname, Uptime, die Top-5-Prozesse nach Speicher und alle aktuellen Critical- oder Error-Einträge im Systemprotokoll der letzten 24 Stunden. Liste jedes Tool auf, das du aufgerufen hast.

> Prüfe den Windows Update-Dienst und den Windows Time-Dienst. Melde, ob sie laufen, ihren Starttyp, falls verfügbar, und alle damit verbundenen aktuellen Protokolleinträge.

> Hatte mein Computer unerwartete Shutdowns, Abstürze oder aktuelle Boot-Probleme? Untersuche den Boot-Verlauf und die relevanten System-Ereignisprotokolle und fasse die Ergebnisse dann mit Zeitstempeln zusammen.

> Wenn eine NVIDIA-GPU vorhanden ist, melde GPU-Modell, Treiber, VRAM-Nutzung, Temperatur und Auslastung. Wenn sie nicht vorhanden ist, melde das deutlich. Fasse außerdem DirectX-/Anzeigeadapter-Informationen zusammen, sofern verfügbar.
> 
> <img src="../tools/tool-osdoctor-02.jpg" width="90%" alt="Os Doctor MCP">

### Fehlerbehebung bei mcp-os-doctor

- Wenn der Dienst offline ist, überprüfen Sie, ob **Command** auf den absoluten Pfad von `McpOsDoctor.Server.exe` zeigt.
- Manche Ereignisprotokoll-Quellen und vollständige Sensordaten erfordern möglicherweise Administratorrechte. Führen Sie den Server ggf. mit erhöhten Rechten aus (zum Beispiel über `gsudo`) und aktualisieren Sie den benutzerdefinierten Befehl entsprechend.
- `get_gpu_info` hängt von `nvidia-smi` ab; `get_directx_info` hängt von `dxdiag` ab. Fehlende Tools sind auf Systemen ohne diese Komponenten zu erwarten.
- Die Sensorüberwachung ist während der Server-Laufzeit zustandsbehaftet; gesammelte Daten werden vom Server unter `%TEMP%/mcp-os-doctor/` persistiert.
- Wenn sich die Tool-Liste nach einem Upgrade ändert, verwenden Sie **Refresh** in den MCP-Einstellungen.

---

## 3. windows-mcp-server

### Funktionen und Quelle

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) ist ein kleiner Python-MCP-Server, der Tools für Windows-Systeminformationen bereitstellt:

| Tool | Zweck |
| --- | --- |
| `Windows-system-info` | OS, Release, Version, Architektur, Hostname |
| `Windows-last-boot-time` | Zeitstempel des letzten Boots |
| `Windows-uptime` | Uptime seit dem letzten Boot |
| `Windows-drives` | Verfügbare Laufwerksbuchstaben |
| `Windows-drive-status` | Belegter und freier Speicher für ein Laufwerk |
| `Windows-drives-status-simple` | Belegter und freier Speicher für kommagetrennte Laufwerke |
| `Windows-memory-info` | Gesamter, verfügbarer und verwendeter RAM |
| `Windows-network-info` | IPv4-Adressen pro Schnittstelle |
| `Windows-cpu-info` | CPU-Modell, logische Anzahl, Taktfrequenz |
| `Windows-gpu-info` | GPU-Namen und Treiberversionen |
| `Windows-top-processes-by-memory` | Top-Prozesse nach Speichernutzung |
| `Windows-top-processes-by-cpu` | Top-Prozesse nach CPU-Nutzung |

Er ist leichtgewichtig und nützlich für schnelle Maschinen-Snapshots, bietet aber keine Ereignisprotokolle, Dienststeuerungs-/Statusabfragen, Boot-/Crash-Verlauf oder Sensorüberwachung wie mcp-os-doctor.

### Den Quellcode installieren

Klonen Sie den Quellcode oder kopieren Sie ihn in den MCP-Ordner in der App:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

Das Projekt erfordert Python 3.13+ und deklariert Abhängigkeiten in `pyproject.toml` (`mcp[cli]`, `psutil`, `pydantic`). Die einfachste Methode, es aus CairnMark heraus zu betreiben, ist mit `uv`, das Abhängigkeiten beim ersten Lauf auflösen kann.

Prüfen Sie uv:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

Wenn `uv` fehlt, installieren Sie es und öffnen Sie PowerShell neu:

```powershell
winget install --id=astral-sh.uv -e
```

> Der erste Start kann Python-Pakete herunterladen. Wenn Ihre Umgebung keinen Internetzugang hat, installieren Sie die Abhängigkeiten vor dem Hinzufügen des Dienstes in der Projektumgebung vor.

### Setup-Schema

Das eingecheckte Schema ist `static/tool-setup-windows-mcp-server.json`. Es ist leer (`{}`), da der Server keine konfigurierbaren Setup-Felder hat.

### Den benutzerdefinierten Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Als `$Uv` ausgegebener Wert (zum Beispiel `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-Array: `["--directory","E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Lassen Sie Endpunkt, Benutzername und Passwort leer.

Entsprechende Deklaration in `services/mcp.json`:

```json
"windows-mcp-server": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\windows-mcp-server",
    "run",
    "mcp",
    "run",
    "main.py"
  ],
  "timeout_ms": 60000
}
```

Passen Sie den Befehl und das Verzeichnis an Ihre lokalen absoluten Pfade an.

### Test-Prompts für windows-mcp-server

> Gib mir einen kompakten Windows-System-Snapshot: OS-Version, Hostname, Uptime, CPU, GPU, RAM gesamt/belegt und alle Laufwerksbuchstaben. Liste die exakten MCP-Tools auf, die du aufgerufen hast.
> 
> <img src="../tools/tool-wmcp-01.jpg" width="90%" alt="Windows MCP">

> Prüfe den freien Speicher auf Laufwerk C:, die Speichernutzung und die Top-5-Prozesse nach Speicher. Stelle das Ergebnis als kurzen Markdown-Bericht dar.

> Welche Schnittstellen haben auf diesem Rechner IPv4-Adressen, und was sind die Top-3-Prozesse mit dem höchsten CPU-Verbrauch gerade jetzt? Wenn ein Tool strukturierte Daten zurückgibt, fasse sie deutlich zusammen.

> Zeige GPU-Informationen und Laufwerksstatus für alle Laufwerke, die das drives-Tool meldet. Wenn ein Laufwerk nicht abgefragt werden kann, melde das, ohne zu raten.
> 
> <img src="../tools/tool-wmcp-02.jpg" width="90%" alt="Windows MCP">

### Fehlerbehebung bei windows-mcp-server

- `ENOENT` oder ein Offline-Status bedeuten in der Regel, dass **Command** nicht der absolute Pfad zu `uv.exe` ist oder der `--directory`-Pfad falsch ist.
- Der erste Start kann langsam sein, während `uv` Abhängigkeiten auflöst. Erhöhen Sie das Timeout bei Bedarf auf `120000` ms.
- Wenn der Abhängigkeitsdownload fehlschlägt, führen Sie den Befehl manuell in PowerShell aus, um den vollständigen Fehler zu sehen:

  ```powershell
  uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
  ```

  Drücken Sie `Ctrl+C`, sobald er gestartet ist.
- Der Server meldet lokale Systeminformationen; machen Sie ihn nicht nicht vertrauenswürdigen Clients verfügbar.
- Wenn sich die Upstream-Tool-Namen nach einem Update ändern, verwenden Sie **Refresh** in den MCP-Einstellungen und aktivieren Sie nur die benötigten Subtools erneut.

---

## 4. Wahl zwischen den beiden Tools

| Bedarf | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Schneller System-/Laufwerks-/Speicher-/CPU-Snapshot | Ja | Ja |
| Windows-Ereignisprotokoll-Abfragen | Ja | Nein |
| Windows-Dienststatus | Ja | Nein |
| Boot-/Shutdown-/Crash-Verlauf | Ja | Nein |
| GPU-/DirectX-Diagnose | Ja (abhängig von nvidia-smi/dxdiag) | Nur GPU-Namen/Treiber |
| Hardware-Sensorüberwachung | Ja | Nein |
| Einfaches Python/uv-Deployment | Nein (.NET-Binary) | Ja |
| Am besten für tiefgehende Fehlerbehebung | Ja | Nur grundlegender Snapshot |

Für den normalen Chat aktivieren Sie nur das Tool, das Sie benötigen. Aktivieren Sie beide, wenn Sie die Abdeckung vergleichen oder wenn Sie einen schnellen Snapshot plus tiefgehende Windows-Diagnose möchten.

---

## 5. Testbeispiele für beide Tools

Verwenden Sie diese, nachdem beide benutzerdefinierten Dienste aktiviert und ihre erforderlichen Subtools ausgewählt wurden. Bitten Sie in CairnMark das Modell am besten, die exakten Tools zu nennen, die es aufgerufen hat.

### A. Vergleich von Fähigkeiten und Snapshot

> Verwende sowohl `mcp-os-doctor` als auch `windows-mcp-server`, um einen Windows-Diagnose-Snapshot zu erstellen. Rufe aus mcp-os-doctor `get_capabilities` und `get_system_info` auf. Rufe aus windows-mcp-server `Windows-system-info`, `Windows-uptime`, `Windows-memory-info` und `Windows-cpu-info` auf. Vergleiche die überlappenden Felder, kennzeichne, welcher Dienst jeden Wert geliefert hat, und liste jedes aufgerufene Tool auf.

**Erwartetes Ergebnis:** Das Modell trennt `custom::mcp-os-doctor::*`- und `custom::windows-mcp-server::*`-Aufrufe deutlich, meldet überlappende Systemfakten und weist auf Unterschiede im Format oder in den Details hin.

### B. Prüfung von Prozess- und Ressourcenbelastung

> Ich möchte wissen, was gerade Systemressourcen nutzt. Verwende mcp-os-doctor, um Top-Prozesse nach Speicher und CPU zu listen. Verwende windows-mcp-server, um Speicherinformationen und Top-Prozesse nach CPU abzurufen. Fasse die größten Übeltäter zusammen, gib PIDs an, wo verfügbar, und gib an, welches Tool welche Liste erzeugt hat.

**Erwartetes Ergebnis:** Zwei unabhängige Prozess-Snapshots mit klarer Zuordnung. Kleine Unterschiede sind normal, weil CPU-Sampling zeitabhängig ist.

### C. Tiefgehende Windows-Fehlerbehebung (Fokus auf mcp-os-doctor)

> Diagnostiziere mögliche aktuelle Windows-Instabilität. Verwende mcp-os-doctor, um den Boot-Verlauf zu untersuchen, aktuelle Critical-/Error-Systemereignisse abzufragen, den Status der Dienste Windows Update und Event Log zu prüfen und alles zusammenzufassen, was abnormal aussieht. Gib keine destruktiven Empfehlungen.

**Erwartetes Ergebnis:** Nur mcp-os-doctor-Toolaufrufe; Zeitstempel, Dienstzustände und aus Protokollen abgeleitete Belege. Das Modell sollte kein Raten liefern, wenn eine Protokollquelle oder Berechtigung nicht verfügbar ist.

### D. Schnelles lokales Inventar (Fokus auf windows-mcp-server)

> Erstelle ein kurzes Inventar des lokalen Rechners. Verwende windows-mcp-server, um OS, Hostname, Uptime, Laufwerke und freien Speicher auf C:, Netzwerk-IPv4-Adressen, GPU-Informationen und die Top-5-speicherintensivsten Prozesse zu melden. Formatiere es als Markdown.

**Erwartetes Ergebnis:** Nur windows-mcp-server-Toolaufrufe; ein kompakter Bericht mit Laufwerks-, Speicher-, Netzwerk- und Prozessdetails.

### E. Sicherer Negativ-/Grenzfall-Test

> Prüfe die GPU-Temperatur und Sensorwerte. Wenn die erforderlichen Tools oder Rechte nicht verfügbar sind, erkläre, was fehlt, und erfinde keine Werte.

**Erwartetes Ergebnis:** mcp-os-doctor sollte nicht verfügbare Abhängigkeiten (`nvidia-smi`, Elevation, Sensorunterstützung) deutlich melden; windows-mcp-server sollte nicht verwendet werden, um Sensorwerte zu erfinden.

---

## 6. Dateien, die eingecheckt werden, und Dateien, die lokal bleiben

Checken Sie wiederverwendbare Integrationsdateien ein:

- `static/tool-setup-mcp-os-doctor.json`
- `static/tool-setup-windows-mcp-server.json`
- `manual/mcp-tool-os.md`
- alle Navigations-/Index-Links, die Sie für dieses Handbuch hinzufügen

Halten Sie lokale/Laufzeitdaten von Git fern, außer Sie vendoren sie absichtlich:

| Speicherort | Grund |
| --- | --- |
| `mcp_tools/mcp-os-doctor/` | heruntergeladene Release-Binaries oder lokale Build-Ausgabe |
| `mcp_tools/windows-mcp-server/` | geklonter Quellcode und alle lokalen uv-/venv-Artefakte |
| `services/mcp.json` | rechnerbezogene absolute Befehle und Argumente |
| `instance/tools.db` | lokale Schalter, zwischengespeicherte Tool-Definitionen und Einstellungen |

Für das globale MCP-Verhalten kehren Sie zu **[MCP-Tool-Handhabung](./mcp-tools.md)** zurück.