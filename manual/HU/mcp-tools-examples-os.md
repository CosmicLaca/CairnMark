# Egyedi MCP-eszközök példái: Windows OS diagnosztika

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-os.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-os.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-os.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-os.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-os.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Két csak olvasható Windows-diagnosztikai MCP-kiszolgáló van telepítve és konfigurálva közvetlenül a CairnMark-ban:

- **mcp-os-doctor:** Windows-eseménynaplók, services, processes, boot history, GPU/DirectX-információk, és opcionális hardverszenzor-megfigyelés
- **windows-mcp-server:** rendszer-, uptime-, drive-, memory-, CPU-, GPU-, network- és top-process-információk

Mindkettő **Custom** CairnMark-szolgáltatás, és nincs hozzáadva az OpenCode-hoz vagy a llama.cpp-höz. A telepített fájlok és a privát `services/mcp.json` deklarációk helyi adatok. A repó friss klónjánál ezeket újra kell hozni.

> **Biztonság és hatókör:** Mindkét eszköz helyi, csak olvasható diagnosztikára való. A CairnMark-ot és az MCP-kiszolgálókat nem szabad nem megbízható interfészekhez exponálni. Az egyes eszközök forrását és licencét ellenőrzik, mielőtt engedélyezik őket.

> **Licencjegyzet:** Mindkét upstream projekt jelenleg GPL-3.0 licencfájlt tartalmaz. A CairnMark a megengedőbb függőségeket részesíti előnyben, ezért a GPL-3.0 licencet a tervezett használatra elfogadhatónak kell erősíteni, mielőtt az eszközök a helyi telepítésben maradnak. A `windows-mcp-server` README-jében MIT lábrész-szöveg is szerepel, de a `LICENSE.md` fájl GPL-3.0. A projektet GPL-3.0-ként kezelik, hacsak az upstream szerző mást nem pontosít.

---

<a id="1-prepare-cairnmark"></a>
## 1. A CairnMark előkészítése

Először a szokásos CairnMark-telepítés történik. A PowerShell a repó gyökerében nyílik, és a projekt abszolút útvonala megmarad:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Minden szolgáltatást a **Add new custom MCP service** ponton adnak hozzá, az eszközikon alatt a chat input alatt a **Home** lapon, vagy a megfelelő manuális beállítással. Miután egy szolgáltatást elfogadnak:

1. A Custom parent switch engedélyezve van.
2. A szolgáltatás ki van bontva, és a szükséges subtools engedélyezve vannak.
3. A **Save** az MCP settings-ben elmenti a beállítást.
4. Az eszközikonra jobb kattintással engedélyezhető a globális eszközhasználat, ezt mentés követi.
5. A **Refresh** csak egy olyan verzió telepítése után alkalmazandó, amely megváltoztatja az eszközlistát.

A futtatható fájlok és script-ek útvonalai abszolútak, az **Args** pedig érvényes JSON tömb.

---

<a id="2-mcp-os-doctor"></a>
## 2. mcp-os-doctor

<a id="features-and-source"></a>
### Funkciók és forrás

A [mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) egy csak olvasható .NET MCP-kiszolgáló Windows-diagnosztikához. A következő eszközöket bocsátja available:

| Eszköz | Cél |
| --- | --- |
| `get_capabilities` | Az available eszközöket, platformot, elevation state-öt és paraméter-hinteket adja meg |
| `query_system_log` | Windows Event Log bejegyzéseket keres idő, severity, source és kulcsszavak alapján |
| `list_log_sources` | Felsorolja az available event log source-okat |
| `list_top_processes` | A top process-eket sorolja fel CPU- vagy memory-használat szerint |
| `get_service_status` | Windows services-t keres név, minta vagy state alapján |
| `get_system_info` | Hardware és OS snapshot-információt ad vissza |
| `get_boot_history` | Boot, shutdown, crash, valamint sleep/wake eseményeket ad meg |
| `get_gpu_info` | NVIDIA GPU info-t ad meg `nvidia-smi` segítségével, ha available |
| `get_directx_info` | DirectX/display/sound info-t ad meg `dxdiag` segítségével, ha available |
| `start_sensor_monitoring` | Elindítja a háttérben futó hardverszenzor-pollingot |
| `stop_sensor_monitoring` | Leállítja a szenzor-megfigyelést. A begyűjtött adatok available-ek maradnak |
| `get_sensor_data` | Lekéri a begyűjtött szenzorstatisztikákat |

Opcionális függőségek: `nvidia-smi` a GPU részletekhez, `dxdiag` a DirectX részletekhez, valamint Administrator jogok a teljes szenzor- és event-log lefedettséghez. A kiszolgáló csak Windows-on fut, és stdio felett működik.

<a id="install-the-release-binary"></a>
### A release bináris telepítése

A hivatalos Windows x64 release-öt letöltik és kicsomagolják az app-on belüli MCP mappába:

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

Az utolsó ellenőrzés `True` értéket ad vissza. A prebuilt, self-contained release nem igényel .NET SDK-t. A kiszolgálónak nincs setup-form mezője.

<a id="add-the-custom-service"></a>
### A Custom szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Az `$OsDoctorCommand`-ként kiírt érték |
| Args | `[]` |

Az Endpoint, username és password üresen marad.

A `services/mcp.json` megfelelő deklarációja:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "[path to ClairnMark]\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

<a id="mcp-os-doctor-test-prompts"></a>
### mcp-os-doctor tesztpromptok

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
### mcp-os-doctor hibaelhárítás

| Probléma | Ok és javítás |
| --- | --- |
| A szolgáltatás offline | A **Command** mező az `McpOsDoctor.Server.exe` abszolút útvonala legyen. |
| Az event log source-ok vagy a szenzoradat hiányos | Néhány source-höz és a teljes szenzoradathoz Administrator jogok kellenek. A kiszolgálót emelt jogon futtatják (például `gsudo`-val), és a Custom command ehhez igazítva van. |
| A `get_gpu_info` vagy a `get_directx_info` nem ad vissza semmit | A `get_gpu_info` az `nvidia-smi`-re, a `get_directx_info` a `dxdiag`-re támaszkodik. Az olyan rendszereken, ahol ezek nincsenek, hiányként jelzik őket. |
| A szenzoradat restart után is megmarad | A szenzor-megfigyelés state-elt a kiszolgáló futása alatt. A kiszolgáló a begyűjtött adatokat a `%TEMP%/mcp-os-doctor/` alatt tárolja. |
| Az eszközlista megváltozott egy frissítés után | Az MCP settings-ben a **Refresh** tölti be újra. |

---

<a id="3-windows-mcp-server"></a>
## 3. windows-mcp-server

<a id="features-and-source-1"></a>
### Funkciók és forrás

A [windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) egy kis Python MCP-kiszolgáló, amely Windows rendszerinformációs eszközöket bocsát available:

| Eszköz | Cél |
| --- | --- |
| `Windows-system-info` | OS, release, version, architecture, hostname |
| `Windows-last-boot-time` | Utolsó boot időbélyege |
| `Windows-uptime` | Uptime az utolsó boot óta |
| `Windows-drives` | Available drive-lextringek |
| `Windows-drive-status` | Használt/szabad hely egy drive-on |
| `Windows-drives-status-simple` | Használt/szabad hely vesszővel elválasztott drive-okhoz |
| `Windows-memory-info` | Összes, available és használt RAM |
| `Windows-network-info` | IPv4-címek interfészenként |
| `Windows-cpu-info` | CPU modell, logikai darabszám, frekvencia |
| `Windows-gpu-info` | GPU-nevek és driver-verziók |
| `Windows-top-processes-by-memory` | Top process-ek memory-használat szerint |
| `Windows-top-processes-by-cpu` | Top process-ek CPU-használat szerint |

A kiszolgáló lightweight, és gyors gépsnapshotokhoz való. Nem nyújt event logokat, service state-lekérdezést, boot-crash history-t vagy szenzor-megfigyelést. Ezek az mcp-os-doctor hatókörébe tartoznak.

<a id="install-the-source"></a>
### A forrás telepítése

A forrást klónozzák vagy másolják az app-on belüli MCP mappába:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

A projekt Python 3.13 vagy újabb verziót igényel. A `uv` az első futáskor oldja fel a függőségeket, ami a legegyszerűbb mód a CairnMark-ból való futtatásra.

Az uv ellenőrzése:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

A hiányzó `uv`-t így telepítik, majd a PowerShell-t újraindítják:

```powershell
winget install --id=astral-sh.uv -e
```

> Az első indítás Python csomagokat tölthet le. Egy internet-hozzáférés nélküli környezetben a függőségeket elő kell telepíteni a projekt környezetébe, mielőtt a szolgáltatást hozzáadják.

A kiszolgálónak nincs setup-form mezője.

<a id="add-the-custom-service-1"></a>
### A Custom szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | A `$Uv`-ként kiírt érték (például `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON tömb: `["--directory","[path to ClairnMark]\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Az Endpoint, username és password üresen marad.

A `services/mcp.json` megfelelő deklarációja:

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

A Command és a directory a helyi abszolút útvonalakat használja.

<a id="windows-mcp-server-test-prompts"></a>
### windows-mcp-server tesztpromptok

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
### windows-mcp-server hibaelhárítás

| Probléma | Ok és javítás |
| --- | --- |
| `ENOENT` vagy offline state | A **Command** nem az `uv.exe` abszolút útvonala, vagy a `--directory` útvonal hibás. |
| Lassú első indítás | A `uv` az első futáskor oldja fel a függőségeket. A timeoutot `120000` ms-ra növelik. |
| A függőség letöltése nem sikerül | A parancsot manuálisan futtatják PowerShell-ben a teljes hiba megjelenítéséhez, `Ctrl+C`-vel a kiindulás után. Lásd a lenti parancsot. |
| Rendszerinformáció exponálása | A kiszolgáló helyi rendszerinformációt ad meg, és nincs exponálva nem megbízható kliensek felé. |
| Az eszköznevek megváltoztak egy frissítés után | Az MCP settings-ben a **Refresh** tölti be őket újra. Csak a szükséges subtools-okat engedélyezik újra. |

```powershell
uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
```

---

<a id="4-choosing-between-the-two-tools"></a>
## 4. Választás a két eszköz között

| Igény | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Gyors rendszer/drive/memory/CPU snapshot | Igen | Igen |
| Windows Event Log lekérdezések | Igen | Nem |
| Windows service state | Igen | Nem |
| Boot/shutdown/crash history | Igen | Nem |
| GPU/DirectX diagnosztika | Igen (nvidia-smi/dxdiag-függő) | Csak GPU-nevek/driverek |
| Hardverszenzor-megfigyelés | Igen | Nem |
| Egyszerű Python/uv telepítés | Nem (.NET bináris) | Igen |
| A legjobb mélyebb hibaelhárításhoz | Igen | Csak alap snapshot |

A normál chathez csak az adott eszköz engedélyezett. Mindkettő engedélyezett akkor, ha a lefedettséget hasonlítják össze, vagy ha gyors snapshot és mélyebb Windows-diagnosztika kell egyszerre.

---

<a id="5-test-examples-for-both-tools"></a>
## 5. Tesztpéldák mindkét eszközhöz

A tesztek akkor alkalmazhatók, mindkét Custom szolgáltatás engedélyezve van, és a szükséges subtools-jai ki vannak választva. Minden prompt arra kéri a modellt, hogy nevezze meg az pontosan hívott eszközöket.

<a id="a-capability-and-snapshot-comparison"></a>
### A. Képesség- és snapshot-összehasonlítás

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Várt eredmény:** a modell szétválasztja a `custom::mcp-os-doctor::*` és a `custom::windows-mcp-server::*` hívásokat, megadja a átfedő rendszeradatat, és jelzi a formátumban vagy részletekben lévő eltéréseket.

<a id="b-process-and-resource-pressure-check"></a>
### B. Process- és erőforrás-nyomás ellenőrzése

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Várt eredmény:** két független process-snapshot egyértelmű forrásjelöléssel. A kis eltérések normálisak, mert a CPU-mintavétel időérzékeny.

<a id="c-deep-windows-troubleshooting-mcp-os-doctor-focused"></a>
### C. Mély Windows-hibaelhárítás (mcp-os-doctor-fókusz)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Várt eredmény:** csak mcp-os-doctor-eszköz-hívások, időbélyegekkel, service-llapotokkal és naplókból származó bizonyítékokkal. A modell nem találgat, ha egy log source vagy engedély nem available.

<a id="d-quick-local-inventory-windows-mcp-server-focused"></a>
### D. Gyors helyi inventory (windows-mcp-server-fókusz)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Várt eredmény:** csak windows-mcp-server-eszköz-hívások, drive-, memory-, network- és process-részleteket tartalmazó tömör jelentéssel.

<a id="e-safe-negativeedge-case-test"></a>
### E. Biztonságos negatív/edge-case teszt

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Várt eredmény:** az mcp-os-doctor egyértelműen jelenti a nem available függőségeket (`nvidia-smi`, elevation, szenzortámogatás). A windows-mcp-server-t nem használják szenzorértékek kitalálására.

---

A globális MCP-viselkedéshez lásd: **[MCP tool handling](./mcp-tools.md)**.