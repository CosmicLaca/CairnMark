<a id="custom-mcp-tool-examples-windows-os-diagnostics"></a>
# Beispiele für benutzerdefinierte MCP-Tools: Windows-Betriebssystemdiagnose

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-os.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <a href="../FR/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-os.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-os.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-os.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-os.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Zwei schreibgeschützte Windows-Diagnose-MCP-Server sind direkt in CairnMark installiert und konfiguriert:

- **mcp-os-doctor:** Windows-Ereignisprotokolle, Dienste, Prozesse, Boot-Verlauf, GPU-/DirectX-Informationen und optionale Überwachung von Hardware-Sensoren
- **windows-mcp-server:** System-, Betriebszeit-, Laufwerks-, Speicher-, CPU-, GPU-, Netzwerk- und Top-Prozessinformationen

Beide sind **Custom**-Dienste in CairnMark und werden nicht zu OpenCode oder llama.cpp hinzugefügt. Die installierten Dateien und die privaten Deklarationen in `services/mcp.json` sind lokale Daten. Für einen frischen Klon des Repositorys müssen sie neu erstellt werden.

> **Sicherheit und Umfang:** Beide Tools sind für lokale, schreibgeschützte Diagnosen bestimmt. CairnMark und die MCP-Server dürfen nicht an nicht vertrauenswürdigen Schnittstellen bereitgestellt werden. Quelle und Lizenz jedes Tools werden vor der Aktivierung geprüft.

> **Hinweis zur Lizenz:** Beide Upstream-Projekte stellen derzeit eine GPL-3.0-Lizenzdatei bereit. CairnMark bevorzugt permissive Abhängigkeiten, daher muss die GPL-3.0-Lizenz als für die beabsichtigte Nutzung akzeptabel bestätigt werden, bevor die Tools in einer lokalen Installation verbleiben. Die README von `windows-mcp-server` enthält zwar einen MIT-Text im Footer, ihre `LICENSE.md` ist jedoch GPL-3.0. Das Projekt wird als GPL-3.0 behandelt, sofern der Upstream-Autor nichts anderes klarstellt.

---

<a id="1-prepare-cairnmark"></a>
## 1. CairnMark vorbereiten

Zunächst erfolgt die normale CairnMark-Installation. PowerShell wird im Repository-Root geöffnet, und der absolute Projektpfad wird gespeichert:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Jeder Dienst wird über **Add new custom MCP service** hinzugefügt, unter dem Tool-Symbol unterhalb der Chat-Eingabe auf **Home**, oder über die entsprechende manuelle Einrichtung. Nachdem ein Dienst bestätigt wurde:

1. Der zugehörige Custom-Eltern-Schalter wird aktiviert.
2. Der Dienst wird erweitert und die erforderlichen Subtools werden aktiviert.
3. **Save** in den MCP-Einstellungen speichert die Einrichtung.
4. Ein Rechtsklick auf das Tool-Symbol aktiviert die globale Tool-Nutzung, gefolgt von einem Speichern.
5. **Refresh** wirkt erst nach der Installation einer Version, die die Tool-Liste ändert.

Die Pfade zu den ausführbaren Dateien und Skripten sind absolut, und **Args** ist ein gültiges JSON-Array.

---

<a id="2-mcp-os-doctor"></a>
## 2. mcp-os-doctor

<a id="features-and-source"></a>
### Funktionen und Quelle

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) ist ein schreibgeschützter .NET-MCP-Server für Windows-Diagnosen. Er stellt folgende Tools bereit:

| Tool | Zweck |
| --- | --- |
| `get_capabilities` | Meldet verfügbare Tools, Plattform, Elevation-Status und Parameterhinweise |
| `query_system_log` | Durchsucht Windows-Ereignisprotokoll-Einträge nach Zeit, Schweregrad, Quelle und Schlagwörtern |
| `list_log_sources` | Listet verfügbare Ereignisprotokollquellen auf |
| `get_service_status` | Fragt Windows-Dienste nach Name, Muster oder Status ab |
| `list_top_processes` | Listet die Top-Prozesse nach CPU- oder Speichernutzung auf |
| `get_system_info` | Gibt Hardware- und Betriebssystem-Snapshot-Informationen zurück |
| `get_boot_history` | Meldet Boot-, Shutdown-, Crash- und Sleep/Wake-Ereignisse |
| `get_gpu_info` | Meldet NVIDIA-GPU-Informationen über `nvidia-smi`, sofern verfügbar |
| `get_directx_info` | Meldet DirectX-/Anzeige-/Sound-Informationen über `dxdiag`, sofern verfügbar |
| `start_sensor_monitoring` | Startet die Hintergrundabfrage von Hardware-Sensoren |
| `stop_sensor_monitoring` | Stoppt die Sensorüberwachung. Erhobene Daten bleiben verfügbar |
| `get_sensor_data` | Ruft die erhobenen Sensorstatistiken ab |

Optionale Abhängigkeiten: `nvidia-smi` für GPU-Details, `dxdiag` für DirectX-Details und Administratorrechte für vollständige Sensor- und Ereignisprotokollabdeckung. Der Server ist nur für Windows und läuft über stdio.

<a id="install-the-release-binary"></a>
### Die Release-Binary installieren

Das offizielle Windows-x64-Release wird heruntergeladen und in den MCP-Ordner der Anwendung entpackt:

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

Die abschließende Prüfung gibt `True` zurück. Das vorgefertigte, self-contained Release benötigt kein .NET SDK. Der Server hat keine Felder im Einrichtungsformular.

<a id="add-the-custom-service-2"></a>
### Den Custom-Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Der als `$OsDoctorCommand` ausgegebene Wert |
| Args | `[]` |

Endpoint, Benutzername und Passwort bleiben leer.

Entsprechende Deklaration in `services/mcp.json`:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "[path to ClairnMark]\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

<a id="mcp-os-doctor-test-prompts"></a>
### Test-Prompts für mcp-os-doctor

> What diagnostic capabilities does the OS doctor MCP have available right now?
> Call `get_capabilities` and summarize the platform, elevation status, and the
> tools I can use.
> 
> <img src="../tools/tool-osdoctor-01.jpg" width="90%" alt="Os Doctor MCP">

> Show me a quick system health snapshot: operating system, hostname, uptime,
> top 5 processes by memory, and any recent Critical or Error system log
> entries from the last 24 hours. List every tool you called.

> Check the Windows Update service and the Windows Time service. Report whether
> they are running, their startup type if available, and any recent related log
> entries.

> Has my computer had unexpected shutdowns, crashes, or recent boot problems?
> Inspect boot history and relevant system event logs, then summarize the
> findings with timestamps.

> If an NVIDIA GPU is present, report GPU model, driver, VRAM usage,
> temperature, and utilization. If not present, report that clearly. Also
> summarize DirectX/display adapter information if available.
> 
> <img src="../tools/tool-osdoctor-02.jpg" width="90%" alt="Os Doctor MCP">

<a id="mcp-os-doctor-troubleshooting"></a>
### Fehlerbehebung bei mcp-os-doctor

| Problem | Ursache und Lösung |
| --- | --- |
| Der Dienst ist offline | **Command** muss der absolute Pfad zu `McpOsDoctor.Server.exe` sein. |
| Ereignisprotokollquellen oder Sensordaten sind unvollständig | Einige Quellen und vollständige Sensordaten erfordern Administratorrechte. Der Server muss mit erhöhten Rechten ausgeführt werden (zum Beispiel über `gsudo`), und der Custom-Befehl wird entsprechend aktualisiert. |
| `get_gpu_info` oder `get_directx_info` gibt nichts zurück | `get_gpu_info` ist von `nvidia-smi` und `get_directx_info` von `dxdiag` abhängig. Systeme ohne diese Komponenten melden sie als fehlend. |
| Sensordaten sind nach einem Neustart noch vorhanden | Die Sensorüberwachung ist während der Serverlaufzeit zustandsbehaftet. Der Server speichert erhobene Daten unter `%TEMP%/mcp-os-doctor/`. |
| Die Tool-Liste hat sich nach einem Upgrade geändert | **Refresh** in den MCP-Einstellungen lädt sie neu. |

---

<a id="3-windows-mcp-server"></a>
## 3. windows-mcp-server

<a id="features-and-source-1"></a>
### Funktionen und Quelle

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) ist ein kleiner Python-MCP-Server, der Tools für Windows-Systeminformationen bereitstellt:

| Tool | Zweck |
| --- | --- |
| `Windows-system-info` | Betriebssystem, Release, Version, Architektur, Hostname |
| `Windows-last-boot-time` | Zeitstempel des letzten Boots |
| `Windows-uptime` | Betriebszeit seit dem letzten Boot |
| `Windows-drives` | Verfügbare Laufwerksbuchstaben |
| `Windows-drive-status` | Belegter und freier Speicher für ein Laufwerk |
| `Windows-drives-status-simple` | Belegter und freier Speicher für kommagetrennte Laufwerke |
| `Windows-memory-info` | Gesamter, verfügbarer und belegter RAM |
| `Windows-network-info` | IPv4-Adressen pro Schnittstelle |
| `Windows-cpu-info` | CPU-Modell, logische Anzahl, Taktfrequenz |
| `Windows-gpu-info` | GPU-Namen und Treiberversionen |
| `Windows-top-processes-by-memory` | Top-Prozesse nach Speichernutzung |
| `Windows-top-processes-by-cpu` | Top-Prozesse nach CPU-Nutzung |

Der Server ist leichtgewichtig und liefert schnelle Maschinen-Snapshots. Er bietet keine Ereignisprotokolle, keine Dienste-Statusabfragen, keinen Boot-/Crash-Verlauf und keine Sensorüberwachung. Diese gehören zu mcp-os-doctor.

<a id="install-the-source"></a>
### Die Quelle installieren

Die Quelle wird geklont oder in den MCP-Ordner der Anwendung kopiert:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

Das Projekt erfordert Python 3.13 oder neuer. `uv` löst beim ersten Lauf die Abhängigkeiten auf, was der einfachste Weg ist, es aus CairnMark heraus auszuführen.

Prüfung von uv:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

Ein fehlendes `uv` wird wie folgt installiert, gefolgt von einem Neustart von PowerShell:

```powershell
winget install --id=astral-sh.uv -e
```

> Der erste Start kann Python-Pakete herunterladen. Eine Umgebung ohne Internetzugang benötigt die Abhängigkeiten, die vor dem Hinzufügen des Dienstes in der Projektumgebung vorinstalliert werden müssen.

Der Server hat keine Felder im Einrichtungsformular.

<a id="add-the-custom-service-3"></a>
### Den Custom-Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Der als `$Uv` ausgegebene Wert (zum Beispiel `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-Array: `["--directory","[path to ClairnMark]\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Endpoint, Benutzername und Passwort bleiben leer.

Entsprechende Deklaration in `services/mcp.json`:

```json
"windows-mcp-server": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\windows-mcp-server",
    "run",
    "mcp",
    "run",
    "main.py"
  ],
  "timeout_ms": 60000
}
```

Befehl und Verzeichnis verwenden die lokalen absoluten Pfade.

<a id="windows-mcp-server-test-prompts"></a>
### Test-Prompts für windows-mcp-server

> Give me a compact Windows system snapshot: OS version, hostname, uptime, CPU, GPU,
> total/used RAM, and all drive letters. List the exact MCP tools you called.
> 
> <img src="../tools/tool-wmcp-01.jpg" width="90%" alt="Windows MCP">

> Check drive C: free space, memory usage, and the top 5 processes by memory.
> Present the result as a short Markdown report.

> Which interfaces have IPv4 addresses on this machine, and what are the top 3
> CPU-consuming processes right now? If a tool returns structured data, summarize
> it clearly.

> Show GPU information and drive status for all drives reported by the drives
> tool. If any drive cannot be queried, report it without guessing.
> 
> <img src="../tools/tool-wmcp-02.jpg" width="90%" alt="Windows MCP">

<a id="windows-mcp-server-troubleshooting"></a>
### Fehlerbehebung bei windows-mcp-server

| Problem | Ursache und Lösung |
| --- | --- |
| `ENOENT` oder Offline-Status | **Command** ist nicht der absolute Pfad zu `uv.exe`, oder der `--directory`-Pfad ist falsch. |
| Langsamer erster Start | `uv` löst beim ersten Lauf die Abhängigkeiten auf. Das Timeout wird auf `120000` ms erhöht. |
| Abhängigkeits-Download schlägt fehl | Der Befehl wird manuell in PowerShell ausgeführt, um den vollständigen Fehler anzuzeigen, mit `Ctrl+C`, danach. Siehe den Befehl unten. |
| Offenlegung von Systeminformationen | Der Server meldet lokale Systeminformationen und wird nicht an nicht vertrauenswürdige Clients bereitgestellt. |
| Tool-Namen haben sich nach einem Update geändert | **Refresh** in den MCP-Einstellungen lädt sie neu. Nur die benötigten Subtools werden wieder aktiviert. |

```powershell
uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
```

---

<a id="4-choosing-between-the-two-tools"></a>
## 4. Auswahl zwischen den beiden Tools

| Bedarf | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Schneller System-/Laufwerks-/Speicher-/CPU-Snapshot | Ja | Ja |
| Abfragen des Windows-Ereignisprotokolls | Ja | Nein |
| Status von Windows-Diensten | Ja | Nein |
| Boot-/Shutdown-/Crash-Verlauf | Ja | Nein |
| GPU-/DirectX-Diagnose | Ja (abhängig von nvidia-smi/dxdiag) | Nur GPU-Namen/Treiber |
| Überwachung von Hardware-Sensoren | Ja | Nein |
| Einfaches Python/uv-Deployment | Nein (.NET-Binary) | Ja |
| Am besten für tiefere Fehlerbehebung | Ja | Nur einfacher Snapshot |

Für den normalen Chat ist nur das benötigte Tool aktiviert. Beide werden aktiviert, wenn die Abdeckung verglichen wird oder wenn ein schneller Snapshot und tiefe Windows-Diagnose gemeinsam gewünscht sind.

---

<a id="5-test-examples-for-both-tools"></a>
## 5. Testbeispiele für beide Tools

Die Tests gelten, nachdem beide Custom-Dienste aktiviert und ihre erforderlichen Subtools ausgewählt wurden. Jeder Prompt bittet das Modell, die exakt aufgerufenen Tools zu benennen.

<a id="a-capability-and-snapshot-comparison"></a>
### A. Vergleich von Fähigkeiten und Snapshot

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Erwartetes Ergebnis:** Das Modell trennt die Aufrufe von `custom::mcp-os-doctor::*` und `custom::windows-mcp-server::*`, meldet überlappende Systemfakten und weist auf Unterschiede im Format oder in den Details hin.

<a id="b-process-and-resource-pressure-check"></a>
### B. Prüfung von Prozess- und Ressourcenbelastung

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Erwartetes Ergebnis:** Zwei unabhängige Prozess-Snapshots mit klarer Zuordnung. Kleine Unterschiede sind normal, da die CPU-Abtastung zeitkritisch ist.

<a id="c-deep-windows-troubleshooting-mcp-os-doctor-focused"></a>
### C. Tiefere Windows-Fehlerbehebung (Fokus auf mcp-os-doctor)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Erwartetes Ergebnis:** Nur Tool-Aufrufe von mcp-os-doctor, mit Zeitstempeln, Dienstzuständen und aus Protokollen abgeleiteten Belegen. Das Modell vermeidet Vermutungen, wenn eine Protokollquelle oder Berechtigung nicht verfügbar ist.

<a id="d-quick-local-inventory-windows-mcp-server-focused"></a>
### D. Schnelles lokales Inventar (Fokus auf windows-mcp-server)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Erwartetes Ergebnis:** Nur Tool-Aufrufe von windows-mcp-server, mit einem kompakten Bericht zu Laufwerks-, Speicher-, Netzwerk- und Prozessdetails.

<a id="e-safe-negativeedge-case-test"></a>
### E. Sicherer Negativ-/Grenzfall-Test

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Erwartetes Ergebnis:** mcp-os-doctor meldet nicht verfügbare Abhängigkeiten (`nvidia-smi`, Elevation, Sensorunterstützung) klar. windows-mcp-server wird nicht verwendet, um Sensorwerte zu erfinden.

---

Zum globalen MCP-Verhalten siehe **[MCP tool handling](./mcp-tools.md)**.