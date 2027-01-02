<a id="custom-mcp-tool-examples-windows-os-diagnostics"></a>
# Voorbeelden van aangepaste MCP-tools: Windows OS-diagnose

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-os.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-os.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./mcp-tools-examples-os.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-os.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-os.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Twee read-only Windows-diagnose-MCP-servers zijn rechtstreeks in CairnMark geïnstalleerd en geconfigureerd:

- **mcp-os-doctor:** Windows-eventlogs, services, processen, opstartgeschiedenis, GPU-/DirectX-informatie en optionele monitoring van hardware-sensoren
- **windows-mcp-server:** systeem-, uptime-, schijf-, geheugen-, CPU-, GPU-, netwerk- en top-procinformatie

Beide zijn **Custom**-services van CairnMark en zijn niet toegevoegd aan OpenCode of llama.cpp. De geïnstalleerde bestanden en de private declaraties in `services/mcp.json` zijn lokale gegevens. Bij een nieuwe clone van de repository moeten deze opnieuw worden aangemaakt.

> **Beveiliging en reikwijdte:** Beide tools zijn bedoeld voor lokale, read-only diagnose. CairnMark en de MCP-servers mogen niet worden blootgesteld op niet-vertrouwde interfaces. De bron en licentie van elke tool worden beoordeeld voordat deze wordt ingeschakeld.

> **Opmerking over licentie:** Beide upstream-projecten leveren momenteel een GPL-3.0-licentiebestand. CairnMark verkiest permissieve afhankelijkheden, dus de GPL-3.0-licentie moet worden bevestigd als acceptabel voor het beoogde gebruik voordat de tools in een lokale installatie blijven staan. De README van `windows-mcp-server` bevat ook een MIT-voettekst, maar het bestand `LICENSE.md` is GPL-3.0. Het project wordt als GPL-3.0 behandeld, tenzij de upstream-auteur anders verduidelijkt.

---

<a id="1-prepare-cairnmark"></a>
## 1. CairnMark voorbereiden

Eerst volgt de normale CairnMark-installatie. PowerShell opent in de root van de repository, en het absolute projectpad wordt bewaard:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Elke service wordt toegevoegd via **Add new custom MCP service**, onder het toolpictogram onder het chatinvoerveld op **Home**, of via de equivalente handmatige configuratie. Nadat een service is bevestigd:

1. De Custom-ouderschakelaar wordt ingeschakeld.
2. De service wordt uitgeklapt en de vereiste subtools worden ingeschakeld.
3. **Save** in de MCP-instellingen slaat de configuratie op.
4. Een rechtermuisklik op het toolpictogram schakelt globaal toolgebruik in, gevolgd door het opslaan.
5. **Refresh** is alleen van toepassing na het installeren van een versie die de lijst met tools wijzigt.

Paden naar executable's en scripts zijn absoluut, en **Args** is een geldige JSON-array.

---

<a id="2-mcp-os-doctor"></a>
## 2. mcp-os-doctor

<a id="features-and-source"></a>
### Functies en bron

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) is een read-only .NET MCP-server voor Windows-diagnose. De server biedt de volgende tools:

| Tool | Doel |
| --- | --- |
| `get_capabilities` | Rapporteert beschikbare tools, platform, elevatiestatus en parameterhints |
| `query_system_log` | Doorzoekt Windows Event Log-vermeldingen op tijd, ernst, bron en trefwoorden |
| `list_log_sources` | Lijst beschikbare bronnen van eventlogs op |
| `get_service_status` | Vraagt Windows-services op op naam, patroon of status |
| `list_top_processes` | Lijst de top-processen op op basis van CPU- of geheugengebruik |
| `get_system_info` | Geeft hardware- en OS-snapshotinformatie |
| `get_boot_history` | Rapporteert opstart-, afsluit-, crash- en slaap/wak-gebeurtenissen |
| `get_gpu_info` | Rapporteert NVIDIA GPU-info via `nvidia-smi` wanneer beschikbaar |
| `get_directx_info` | Rapporteert DirectX-/scherm-/geluidsinfo via `dxdiag` wanneer beschikbaar |
| `start_sensor_monitoring` | Start achtergrondpolling van hardware-sensoren |
| `stop_sensor_monitoring` | Stopt sensormonitoring. Verzamelde gegevens blijven beschikbaar |
| `get_sensor_data` | Haalt verzamelde sensorstatistieken op |

Optionele afhankelijkheden: `nvidia-smi` voor GPU-details, `dxdiag` voor DirectX-details en Administrator-rechten voor volledige dekking van sensoren en eventlogs. De server is alleen voor Windows en draait via stdio.

<a id="install-the-release-binary"></a>
### De release-binary installeren

De officiële Windows x64-release wordt gedownload en uitgepakt in de MCP-map in de app:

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

De laatste controle geeft `True` terug. De vooraf gebouwde self-contained release vereist geen .NET SDK. De server heeft geen velden voor een configuratieformulier.

<a id="add-the-custom-service"></a>
### De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Waarde die is afgedrukt als `$OsDoctorCommand` |
| Args | `[]` |

Endpoint, gebruikersnaam en wachtwoord blijven leeg.

Equivalente declaratie in `services/mcp.json`:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "[path to ClairnMark]\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

<a id="mcp-os-doctor-test-prompts"></a>
### Testprompts voor mcp-os-doctor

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
### mcp-os-doctor: probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| De service is offline | **Command** moet het absolute pad van `McpOsDoctor.Server.exe` zijn. |
| Eventlogbronnen of sensorgegevens zijn onvolledig | Sommige bronnen en volledige sensorgegevens vereisen Administrator-rechten. Voer de server uit met elevated rechten (bijvoorbeeld via `gsudo`) en pas het Custom-commando dienovereenkomstig aan. |
| `get_gpu_info` of `get_directx_info` levert niets op | `get_gpu_info` is afhankelijk van `nvidia-smi` en `get_directx_info` van `dxdiag`. Systemen zonder deze componenten melden dat ze ontbreken. |
| Sensorgegevens blijven bestaan na een herstart | Sensormonitoring is stateful tijdens de runtime van de server. De server bewaart verzamelde gegevens onder `%TEMP%/mcp-os-doctor/`. |
| De lijst met tools is gewijzigd na een upgrade | **Refresh** in de MCP-instellingen laadt deze opnieuw. |

---

<a id="3-windows-mcp-server"></a>
## 3. windows-mcp-server

<a id="features-and-source-1"></a>
### Functies en bron

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) is een kleine Python MCP-server die tools voor Windows-systeeminformatie aanbiedt:

| Tool | Doel |
| --- | --- |
| `Windows-system-info` | OS, release, versie, architectuur, hostnaam |
| `Windows-last-boot-time` | Tijdstempel van de laatste opstart |
| `Windows-uptime` | Uptime sinds de laatste opstart |
| `Windows-drives` | Beschikbare schijfletters |
| `Windows-drive-status` | Gebruikte/beschikbare ruimte voor één schijf |
| `Windows-drives-status-simple` | Gebruikte/beschikbare ruimte voor door komma's gescheiden schijven |
| `Windows-memory-info` | Totale, beschikbare en gebruikte RAM |
| `Windows-network-info` | IPv4-adressen per interface |
| `Windows-cpu-info` | CPU-model, aantal logische cores, frequentie |
| `Windows-gpu-info` | GPU-namen en driverversies |
| `Windows-top-processes-by-memory` | Top-processen op basis van geheugengebruik |
| `Windows-top-processes-by-cpu` | Top-processen op basis van CPU-gebruik |

De server is lichtgewicht en levert snelle machinesnapshots. Er zijn geen eventlogs, servicestatusopvragingen, boot-/crashgeschiedenis of sensormonitoring beschikbaar. Deze behoren tot mcp-os-doctor.

<a id="install-the-source"></a>
### De bron installeren

De bron wordt gekloond of gekopieerd naar de MCP-map in de app:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

Het project vereist Python 3.13 of nieuwer. `uv` lost de afhankelijkheden uit bij de eerste uitvoering, hetgeen de eenvoudigste manier is om dit vanuit CairnMark uit te voeren.

Controle van uv:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

Een ontbrekende `uv` wordt als volgt geïnstalleerd, gevolgd door een herstart van PowerShell:

```powershell
winget install --id=astral-sh.uv -e
```

> De eerste start kan Python-pakketten downloaden. Een omgeving zonder internettoegang vereist dat de afhankelijkheden vooraf in de projectomgeving worden geïnstalleerd voordat de service wordt toegevoegd.

De server heeft geen velden voor een configuratieformulier.

<a id="add-the-custom-service-1"></a>
### De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Waarde die is afgedrukt als `$Uv` (bijvoorbeeld `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-array: `["--directory","[path to ClairnMark]\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Endpoint, gebruikersnaam en wachtwoord blijven leeg.

Equivalente declaratie in `services/mcp.json`:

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

Commando en map gebruiken de lokale absolute paden.

<a id="windows-mcp-server-test-prompts"></a>
### Testprompts voor windows-mcp-server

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
### windows-mcp-server: probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| `ENOENT` of offline status | **Command** is niet het absolute pad naar `uv.exe`, of het `--directory`-pad is onjuist. |
| Trage eerste opstart | `uv` lost de afhankelijkheden uit bij de eerste uitvoering. De timeout wordt verhoogd naar `120000` ms. |
| Downloaden van afhankelijkheid mislukt | Voer het commando handmatig uit in PowerShell om de volledige fout te tonen, met `Ctrl+C` nadat het is gestart. Zie het commando hieronder. |
| Blootstelling van systeeminfo | De server rapporteert lokale systeeminfo en wordt niet blootgesteld aan niet-vertrouwde clients. |
| Toolnamen zijn gewijzigd na een update | **Refresh** in de MCP-instellingen laadt deze opnieuw. Alleen de benodigde subtools worden weer ingeschakeld. |

```powershell
uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
```

---

<a id="4-choosing-between-the-two-tools"></a>
## 4. Keuze tussen de twee tools

| Behoefte | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Snel snapshot van systeem/schijf/geheugen/CPU | Ja | Ja |
| Windows Event Log-opvragingen | Ja | Nee |
| Status van Windows-services | Ja | Nee |
| Geschiedenis van opstarten/afsluiten/crashen | Ja | Nee |
| GPU/DirectX-diagnose | Ja (afhankelijk van nvidia-smi/dxdiag) | Alleen GPU-namen/drivers |
| Monitoring van hardware-sensoren | Ja | Nee |
| Eenvoudige Python/uv-implementatie | Nee (.NET-binary) | Ja |
| Het beste voor grondige probleemoplossing | Ja | Alleen basis-snapshot |

Voor normale chat wordt alleen de benodigde tool ingeschakeld. Beide worden ingeschakeld bij het vergelijken van de dekking of wanneer een snel snapshot en grondige Windows-diagnose samen worden gewenst.

---

<a id="5-test-examples-for-both-tools"></a>
## 5. Testvoorbeelden voor beide tools

De tests zijn van toepassing nadat beide Custom-services zijn ingeschakeld en de vereiste subtools ervan zijn geselecteerd. Elke prompt vraagt het model de exacte tools te noemen die het heeft aangeroepen.

<a id="a-capability-and-snapshot-comparison"></a>
### A. Vergelijking van mogelijkheden en snapshot

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Verwacht resultaat:** het model scheidt de aanroepen `custom::mcp-os-doctor::*` en `custom::windows-mcp-server::*`, rapporteert overlappende systeemfeiten en vermeldt verschillen in opmaak of detail.

<a id="b-process-and-resource-pressure-check"></a>
### B. Controle van proces- en resourcebelasting

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Verwacht resultaat:** twee onafhankelijke proces-snapshots met duidelijke toewijzing. Kleine verschillen zijn normaal, omdat CPU-sampling tijdgevoelig is.

<a id="c-deep-windows-troubleshooting-mcp-os-doctor-focused"></a>
### C. Grondige Windows-probleemoplossing (gericht op mcp-os-doctor)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Verwacht resultaat:** alleen toolaanroepen van mcp-os-doctor, met tijdstempels, servicestatussen en uit logs afgeleid bewijs. Het model vermijdt gokken wanneer een logbron of permissie niet beschikbaar is.

<a id="d-quick-local-inventory-windows-mcp-server-focused"></a>
### D. Snelle lokale inventaris (gericht op windows-mcp-server)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Verwacht resultaat:** alleen toolaanroepen van windows-mcp-server, met een compact rapport van schijf-, geheugen-, netwerk- en procesgegevens.

<a id="e-safe-negativeedge-case-test"></a>
### E. Veilige negatieve/edge-case-test

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Verwacht resultaat:** mcp-os-doctor rapporteert niet-beschikbare afhankelijkheden (`nvidia-smi`, elevatie, sensorondersteuning) duidelijk. windows-mcp-server wordt niet gebruikt om sensorwaarden te verzinnen.

---

Zie **[MCP tool handling](./mcp-tools.md)** voor de globale MCP-gedragsinstellingen.