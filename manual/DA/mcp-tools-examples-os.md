# Eksempler på brugerdefinerede MCP-værktøjer: Windows OS-diagnostik

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-os.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-os.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-os.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="mcp-tools-examples-os.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-os.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Der er installeret og konfigureret to læsevenlige Windows-diagnostik-MCP-servere direkte i CairnMark:

- **mcp-os-doctor:** Windows-eventlogs, tjenester, processer, boot-historik, GPU/DirectX-oplysninger og valgfri overvågning af hardware-sensorer
- **windows-mcp-server:** system-, oppetid-, drev-, hukommelses-, CPU-, GPU-, netværks- og topprocesoplysninger

Begge er **Custom**-tjenester i CairnMark og er ikke føjet til OpenCode eller llama.cpp. De installerede filer og de private `services/mcp.json`-deklarationer er lokale data. En frisk kloning af repositoryet kræver, at de oprettes igen.

> **Sikkerhed og omfang:** Begge værktøjer er beregnet til lokal, læsevenlig diagnostik. CairnMark og MCP-serverne må ikke gøres tilgængelige på upålidelige grænseflader. Kilden og licensen for hvert værktøj gennemgås, før det aktiveres.

> **Bemærkning om licens:** Begge upstream-projekter udgiver i øjeblikket en GPL-3.0-licensfil. CairnMark foretrækker tilladende afhængigheder, så GPL-3.0-licensen skal bekræftes som acceptabel til den tilsigtede brug, før værktøjerne kan blive i en lokal installation. README-filen for `windows-mcp-server` indeholder også en MIT-sidefodstekst, men dens `LICENSE.md` er GPL-3.0. Projektet behandles som GPL-3.0, medmindre upstream-forfatter oplyser andet.

---

## 1. Forbered CairnMark

Den almindelige CairnMark-installation kommer først. PowerShell åbnes i repository-rodmappen, og den absolute projektsti bevares:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Hver tjeneste føjes til via **Add new custom MCP service** under værktøjsikonet under chat-inputfeltet på **Home**, eller via den tilsvarende manuelle opsætning. Når en tjeneste er accepteret:

1. Dens Custom-hovedkontakt aktiveres.
2. Tjenesten udvides, og de påkrævede underværktøjer aktiveres.
3. **Save** i MCP-indstillingerne gemmer opsætningen.
4. Et højreklik på værktøjsikonet aktiverer global brug af værktøjet, efterfulgt af en lagring.
5. **Refresh** anvendes først efter installation af en version, der ændrer værktøjslisten.

Eksekverbare stier og skriptstier er absolute, og **Args** er en gyldig JSON-array.

---

## 2. mcp-os-doctor

### Funktioner og kilde

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) er en læsevenlig .NET MCP-server til Windows-diagnostik. Den stiller disse værktøjer til rådighed:

| Værktøj | Formål |
| --- | --- |
| `get_capabilities` | Rapporterer tilgængelige værktøjer, platform, ophøjelsesstatus og parameterhenvisninger |
| `query_system_log` | Søger i Windows Event Log-Poster efter tid, alvorlighedsgrad, kilde og søgeord |
| `list_log_sources` | Viser en liste over tilgængelige eventlog-kilder |
| `get_service_status` | Forespørger Windows-tjenester efter navn, mønster eller status |
| `list_top_processes` | Viser de mest brugte processer efter CPU- eller hukommelsesforbrug |
| `get_system_info` | Returnerer øjeblikkelige oplysninger om hardware og operativsystem |
| `get_boot_history` | Rapporterer opstart-, nedluknings-, nedbruds- og dvale/vågneshændelser |
| `get_gpu_info` | Rapporterer NVIDIA GPU-oplysninger via `nvidia-smi`, når det er tilgængeligt |
| `get_directx_info` | Rapporterer DirectX-/skærm-/lydoplysninger via `dxdiag`, når det er tilgængeligt |
| `start_sensor_monitoring` | Startuer baggrundsafprøvning af hardware-sensorer |
| `stop_sensor_monitoring` | Stopper sensorovervågning. Indsamlede data forbliver tilgængelige |
| `get_sensor_data` | Henter indsamlede sensorstatistikker |

Valgfrie afhængigheder: `nvidia-smi` for GPU-detaljer, `dxdiag` for DirectX-detaljer og administratorrettigheder for fuld dækning af sensorer og eventlogs. Serveren er kun til Windows og kører via stdio.

### Release-download af installationsprogrammet

Den officielle Windows x64-release downloades og udpakkes i MCP-mappen i appen:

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

Den sidste kontrol returnerer `True`. Den færdigbyggede, self-contained release kræver ingen .NET SDK. Serveren har ingen felter i opsætningsformularen.

### Føj Custom-tjenesten til

| Felt | Værdi |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Værdien, der skrives ud som `$OsDoctorCommand` |
| Args | `[]` |

Endpoint, brugernavn og adgangskode forbliver tomme.

Tilsvarende-deklaration i `services/mcp.json`:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "[path to ClairnMark]\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

### Testprompter til mcp-os-doctor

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

### Fejlfinding for mcp-os-doctor

| Problem | Årsag og løsning |
| --- | --- |
| Tjenesten er offline | **Command** skal være den absolute sti til `McpOsDoctor.Server.exe`. |
| Kilder til eventlogs eller sensordata er ufuldstændige | Nogle kilder og fuld sensordata kræver administratorrettigheder. Serveren køres med ophøjede rettigheder (for eksempel via `gsudo`), og Custom-kommandoen opdateres herefter tilsvarende. |
| `get_gpu_info` eller `get_directx_info` returnerer intet | `get_gpu_info` afhænger af `nvidia-smi`, og `get_directx_info` afhænger af `dxdiag`. Systemer uden disse komponenter rapporterer dem som manglende. |
| Sensordata bevares efter en genstart | Sensorovervågning er tilstandsstyret under serverens kørsel. Serveren gemmer indsamlede data i `%TEMP%/mcp-os-doctor/`. |
| Værktøjslisten ændrede sig efter en opgradering | **Refresh** i MCP-indstillingerne indlæser den igen. |

---

## 3. windows-mcp-server

### Funktioner og kilde

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) er en lille Python MCP-server, der stiller værktøjer til Windows-systemoplysninger til rådighed:

| Værktøj | Formål |
| --- | --- |
| `Windows-system-info` | Operativsystem, release, version, arkitektur, værtsnavn |
| `Windows-last-boot-time` | Tidsstempel for sidste opstart |
| `Windows-uptime` | Oppetid siden sidste opstart |
| `Windows-drives` | Tilgængelige drevbogstaver |
| `Windows-drive-status` | Brugt/ledig plads for ét drev |
| `Windows-drives-status-simple` | Brugt/ledig plads for adspurgte drev |
| `Windows-memory-info` | Samlet, tilgængelig og brugt RAM |
| `Windows-network-info` | IPv4-adresser pr. grænseflade |
| `Windows-cpu-info` | CPU-model, logisk antal, frekvens |
| `Windows-gpu-info` | GPU-navne og driverversioner |
| `Windows-top-processes-by-memory` | De mest brugte processer efter hukommelsesforbrug |
| `Windows-top-processes-by-cpu` | De mest brugte processer efter CPU-forbrug |

Serveren er letvægts og leverer hurtige øjeblikkelige maskinoplysninger. Den leverer ingen eventlogs, forespørgsler om tjenestestatus, boot-/nedbrudshistorik eller sensorovervågning. Det hører til mcp-os-doctor.

### Kilden installeres

Kilden klones eller kopieres til MCP-mappen i appen:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

Projektet kræver Python 3.13 eller nyere. `uv` løser sine afhængigheder ved første kørsel, hvilket er den simplest mulige måde at køre det fra CairnMark på.

Kontrol af uv:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

En manglende `uv` installeres således, efterfulgt af en genstart af PowerShell:

```powershell
winget install --id=astral-sh.uv -e
```

> Den første start kan downloade Python-pakker. Et miljø uden internetadgang kræver, at afhængighederne er forudinstalleret i projektmiljøet, før tjenesten føjes til.

Serveren har ingen felter i opsætningsformularen.

### Føj Custom-tjenesten til

| Felt | Værdi |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Værdien, der skrives ud som `$Uv` (for eksempel `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-array: `["--directory","[path to ClairnMark]\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Endpoint, brugernavn og adgangskode forbliver tomme.

Tilsvarende-deklaration i `services/mcp.json`:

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

Kommando og mappe bruger de lokale absolute stier.

### Testprompter til windows-mcp-server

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

### Fejlfinding for windows-mcp-server

| Problem | Årsag og løsning |
| --- | --- |
| `ENOENT` eller offline status | **Command** er ikke den absolute sti til `uv.exe`, eller `--directory`-stien er forkert. |
| Langsom første opstart | `uv` løser afhængigheder ved første kørsel. Timeout forøges til `120000` ms. |
| Download af afhængighed mislykkes | Kommandoen køres manuelt i PowerShell for at vise den fulde fejl, med `Ctrl+C` efter den er startet. Se kommandoen nedenfor. |
| Eksponering af systemoplysninger | Serveren rapporterer lokale systemoplysninger og gøres ikke tilgængelig for upålidelige klienter. |
| Værktøjsnavne ændrede sig efter en opdatering | **Refresh** i MCP-indstillingerne indlæser dem igen. Kun de nødvendige underværktøjer aktiveres påny. |

```powershell
uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
```

---

## 4. Valg mellem de to værktøjer

| Behov | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Hurtigt snapshot af system/drev/hukommelse/CPU | Ja | Ja |
| Forespørgsler i Windows Event Log | Ja | Nej |
| Status for Windows-tjenester | Ja | Nej |
| Historik for opstart/nedlukning/nedbrud | Ja | Nej |
| GPU/DirectX-diagnostik | Ja (afhængig af nvidia-smi/dxdiag) | Kun GPU-navne/drivere |
| Overvågning af hardware-sensorer | Ja | Nej |
| Enkel Python/uv-driftsætning | Nej (.NET-binær) | Ja |
| Bedst til dybdegående fejlfinding | Ja | Kun basalt snapshot |

Til almindelig chat aktiveres kun det nødvendige værktøj. Begge aktiveres, når dækningen sammenlignes, eller når et hurtigt snapshot og dybdegående Windows-diagnostik ønskes samtidig.

---

## 5. Testeksempler for begge værktøjer

Testene udføres, efter begge Custom-tjenester er aktiveret, og deres påkrævede underværktøjer er valgt. Hver prompt beder modellen om at nævne de præcise værktøjer, den har kaldt.

### A. Sammenligning af funktionalitet og snapshot

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Forventet resultat:** modellen adskiller kaldene `custom::mcp-os-doctor::*` og `custom::windows-mcp-server::*`, rapporterer overlappende systemoplysninger og bemærker forskelle i format eller detaljeringsgrad.

### B. Kontrol af proces- og ressourcepres

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Forventet resultat:** to uafhængige proces-snapshots med klar kildehenvisning. Små forskelle er normale, fordi CPU-prøver er tidsfølsomme.

### C. Dybdegående Windows-fejlfinding (mcp-os-doctor i fokus)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Forventet resultat:** kun mcp-os-doctor-værktøjskald, med tidsstempler, tjenestetilstande og dokumentation ud fra logs. Modellen gætter ikke, når en kilde til logs eller en rettighed ikke er tilgængelig.

### D. Hurtig lokal inventering (windows-mcp-server i fokus)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Forventet resultat:** kun windows-mcp-server-værktøjskald, med en kompakt rapport om drev-, hukommelses-, netværks- og procesdetaljer.

### E. Sikker negativ test/test af kanttilfælde

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Forventet resultat:** mcp-os-doctor rapporterer utilgængelige afhængigheder (`nvidia-smi`, ophøjede rettigheder, sensorunderstøttelse) tydeligt. windows-mcp-server bruges ikke til at opfinde sensoraflæsninger.

---

Der henvises til **[MCP tool handling](./mcp-tools.md)** for global MCP-adfærd.