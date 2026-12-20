# Egyedi MCP eszköz példák: Windows OS diagnosztika

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-os.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-os.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez az útmutató két csak olvasható Windows diagnosztikai MCP
kiszolgálót telepít és konfigurál közvetlenül a CairnMarkban:

- **mcp-os-doctor** a Windows eszonaplókhoz, szolgáltatásokhoz, folyamatokhoz,
  boot historyhoz, GPU/DirectX információkhoz, és opcionális hardver sensor
  figyeléshez; valamint
- **windows-mcp-server** a rendszerre, uptime-ra, meghajtókra, memóriára, CPU-ra,
  GPU-ra, hálózatra és top process információkra.

Mindkettő **Custom** CairnMark service. Az utasítások nem adják hozzá őket az
OpenCode-hoz vagy a llama.cpp-hez. A telepítési sémáik a repóhoz vannak
hozzáadva, de a telepített fájlok, a privát `services/mcp.json`
deklarációk, és az `instance/tools.db` rekordok helyi adatok, és újrakészítésre
vannak utalva egy friss klónozás után.

> **Biztonság és hatókör:** mindkét eszköz helyi, csak olvasható
> diagnosztikára való. Ne tegye ki a CairnMarkot vagy ezeket az MCP
> kiszolgálókat nem megbízható interfészekre. Tekintse át minden eszköz
> forráskódját és licencét, mielőtt engedélyezi azt.

> **Licencjegyzet:** mindkét upstream projekt jelenleg GPL-3.0 licenc
> fájlt tartalmaz. A CairnMark a megengedőbb függőségeket részesíti
> előnyben; győződjön meg róla, hogy a GPL-3.0 licenc
> elfogadható az Ön használatához, mielőtt megtartja ezeket az eszközöket a
> helyi telepítésében. A `windows-mcp-server` MIT footer szöveget is
> tartalmaz a README-jében, de a `LICENSE.md` GPL-3.0; kezelje GPL-3.0-ként,
> hacsak az upstream szerző másképp nem pontosítja.

---

## 1. Készítse elő a CairnMarkot

Először fejezze be a normális CairnMark telepítést. Nyisson meg PowerShell-t a
repó gyökerében, és jegyezze fel az abszolút projekt utat:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Nyissa meg a **Home**-t, válassza a chat input alatti tool ikont, és használja
a **Add new custom MCP service** opciót (vagy a használt egyenértékű manuális
beállítást). Miután egy service el van fogadva:

1. engedélyezze a Custom parent switch-et;
2. bontsa ki, és engedélyezze a szükséges subtool-okat;
3. válassza a **Save**-t az MCP settings-ben;
4. jobb klikk a tool ikonnál, engedélyezze a global tool use-ot, és mentse; és
5. csak egy olyan verzió telepítése után használja a **Refresh**-et, amely
   megváltoztatja a tool listát.

Használjon abszolút executable/script utakat és egy érvényes JSON tombot a
**Args** mezőben.

---

## 2. mcp-os-doctor

### Funkciók és forrás

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) egy csak olvasható
.NET MCP kiszolgáló Windows diagnosztikához. Az alábbi eszközöket teszi
elérhetővé:

| Eszköz | Cél |
| --- | --- |
| `get_capabilities` | Jelenti az elérhető eszközöket, platformot, elevation state-et, és parameter hint-eket |
| `query_system_log` | Keres a Windows Event Log bejegyzésekben idő, severity, source, és kulcsszavak alapján |
| `list_log_sources` | Kilistázza az elérhető event log source-okat |
| `get_service_status` | Lekérdezi a Windows service-eket név, minta, vagy state alapján |
| `list_top_processes` | Kilistázza a top process-eket CPU vagy memória használat szerint |
| `get_system_info` | Visszaad hardver és OS snapshot információt |
| `get_boot_history` | Jelenti a boot, shutdown, crash, és sleep/wake eseményeket |
| `get_gpu_info` | Jelenti az NVIDIA GPU infót `nvidia-smi`-n keresztül, ha elérhető |
| `get_directx_info` | Jelenti a DirectX/display/sound infót `dxdiag`-on keresztül, ha elérhető |
| `start_sensor_monitoring` | Elindítja a háttérbeli hardver sensor polling-ot |
| `stop_sensor_monitoring` | Leállítja a sensor monitoring-ot; a begyűjtött adat elérhető marad |
| `get_sensor_data` | Lekéri a begyűjtött sensor statisztikákat |

Opcionális függőségek: `nvidia-smi` a GPU részletekhez, `dxdiag` a DirectX
részletekhez, és Administrator jogok a teljes sensor/event-log lefedettséghez.
A kiszolgáló csak Windows-on fut, és stdio felett működik.

### A release bináris telepítése

Töltse le a hivatalos Windows x64 release-t, és csomagolja ki az app-on belüli
MCP mappába:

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

Az utolsó ellenőrzésnek `True`-t kell visszaadnia. A prebuilt self-contained
release-hez nincs szükség .NET SDK-ra.

### Setup séma

A hozzáadott séma a `static/tool-setup-mcp-os-doctor.json`. Üres (`{}`),
mivel a kiszolgálónak nincs konfigurálható setup mezője.

### Adja hozzá a Custom service-t

| Mező | Érték |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Az `$OsDoctorCommand`-ként kiírt érték |
| Args | `[]` |

Hagyja üresen az endpoint, username, és password mezőket.

Egyenértékű `services/mcp.json` deklaráció:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

### mcp-os-doctor teszt promptok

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

### mcp-os-doctor hibaelhárítás

- Ha a service offline, ellenőrizze, hogy a **Command** az
  `McpOsDoctor.Server.exe` abszolút útjára mutat-e.
- Egyes event log source-okhoz és teljes sensor adatokhoz Administrator
  jogok kellenek. Szükség esetén futtassa a kiszolgálót emelt
  jogkörben (például `gsudo`-on keresztül), és frissítse a Custom command-t
  ennek megfelelően.
- A `get_gpu_info` a `nvidia-smi`-től függ; a `get_directx_info` a
  `dxdiag`-től függ. A hiányzó eszközök elvártak azokon a rendszereken,
  amelyek nem tartalmazzák ezeket a komponenseket.
- A sensor monitoring state-ful a kiszolgáló futása alatt; a begyűjtött
  adatokat a kiszolgáló a `%TEMP%/mcp-os-doctor/` alatt tárolja.
- Ha a tool lista megváltozik a frissítés után, használja a **Refresh**-et az
  MCP settings-ben.

---

## 3. windows-mcp-server

### Funkciók és forrás

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) egy
kis Python MCP kiszolgáló, amely Windows rendszerinformációs eszközöket tesz
elérhetővé:

| Eszköz | Cél |
| --- | --- |
| `Windows-system-info` | OS, release, version, architecture, hostname |
| `Windows-last-boot-time` | Utolsó boot timestamp |
| `Windows-uptime` | Uptime az utolsó boot óta |
| `Windows-drives` | Elérhető drive letter-ek |
| `Windows-drive-status` | Használt/szabad hely egy drive-hoz |
| `Windows-drives-status-simple` | Használt/szabad hely vesszővel elválasztott drive-okhoz |
| `Windows-memory-info` | Teljes, elérhető, és használt RAM |
| `Windows-network-info` | IPv4 címek interfészenként |
| `Windows-cpu-info` | CPU model, logikai szám, frequency |
| `Windows-gpu-info` | GPU nevek és driver verziók |
| `Windows-top-processes-by-memory` | Top process-ek memória használat szerint |
| `Windows-top-processes-by-cpu` | Top process-ek CPU használat szerint |

Könnyűsúlyú, és hasznos gyors gépsnapshotokhoz, de nem nyújt event log-okat,
service control/state lekérdezéseket, boot-crash history-t, vagy sensor
monitoring-ot az mcp-os-doctor-hoz hasonlóan.

### A forrás telepítése

Klónozza vagy másolja a forrást az app-on belüli MCP mappába:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

A projekt Python 3.13+ -t igényel, és a függőségeket a
`pyproject.toml`-ban deklarálja (`mcp[cli]`, `psutil`, `pydantic`).
A legegyszerűbb mód a CairnMark-ból való futtatására a `uv`, amely az első
futtatáskor feloldhatja a függőségeket.

Ellenőrizze a uv-t:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

Ha a `uv` hiányzik, telepítse, és nyissa meg újra a PowerShell-t:

```powershell
winget install --id=astral-sh.uv -e
```

> Az első indítás Python csomagokat tölthet le. Ha a környezetnek nincs
> Internetelérése, telepítse előre a függőségeket a projekt környezetbe a
> service hozzáadása előtt.

### Setup séma

A hozzáadott séma a `static/tool-setup-windows-mcp-server.json`. Üres (`{}`),
mivel a kiszolgálónak nincs konfigurálható setup mezője.

### Adja hozzá a Custom service-t

| Mező | Érték |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Az `$Uv`-ként kiírt érték (például `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON tomb: `["--directory","E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Hagyja üresen az endpoint, username, és password mezőket.

Egyenértékű `services/mcp.json` deklaráció:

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

Állítsa a command-t és a directory-t a helyi abszolút útra.

### windows-mcp-server teszt promptok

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

### windows-mcp-server hibaelhárítás

- Az `ENOENT` vagy offline state általában azt jelenti, hogy a **Command** nem
  az `uv.exe` abszolút útja, vagy a `--directory` út helytelen.
- Az első indítás lassú lehet, amíg a `uv` feloldja a függőségeket. Növelje a
  timeout-ot `120000` ms-ra, ha szükséges.
- Ha a függőség letöltése nem sikerül, futtassa a command-t manuálisan
  PowerShell-ben a teljes hiba megtekintéséhez:

  ```powershell
  uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
  ```

  Nyomja meg a `Ctrl+C`-t, miután elindul.
- A kiszolgáló helyi rendszerinformációt jelent; ne tegye ki nem megbízható
  kliensek felé.
- Ha az upstream tool nevek megváltoznak egy frissítés után, használja a
  **Refresh**-et az MCP settings-ben, és engedélyezze újra csak a szükséges
  subtool-okat.

---

## 4. Válasszon a két eszköz között

| Igény | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Gyors rendszer/drive/memória/CPU snapshot | Igen | Igen |
| Windows Event Log lekérdezések | Igen | Nem |
| Windows service state | Igen | Nem |
| Boot/shutdown/crash history | Igen | Nem |
| GPU/DirectX diagnosztika | Igen (nvidia-smi/dxdiag függő) | Csak GPU nevek/driverek |
| Hardver sensor monitoring | Igen | Nem |
| Egyszerű Python/uv telepítés | Nem (.NET bináris) | Igen |
| A legjobb mélyebb hibaelhárításhoz | Igen | Csak alap snapshot |

A normál chathez engedélyezze csak azt az eszközt, amelyre szüksége van.
Engedélyezze mindkettőt, ha a lefedettséget hasonlítja össze, vagy ha gyors
snapshot-ot plusz mélyebb Windows diagnosztikát szeretne.

---

## 5. Teszt példák mindkét eszközhöz

Ezeket akkor használja, mindkét Custom service engedélyezve van, és a szükséges
subtool-ok ki vannak választva. A CairnMarkban preferable, ha a modellt kéri
meg, hogy nevezze meg az exact tool-okat, amelyeket hívott.

### A. Képesség és snapshot összehasonlítás

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Várt eredmény:** a modell egyértelműen szétválasztja a
`custom::mcp-os-doctor::*` és `custom::windows-mcp-server::*` hívásokat,
jelenti az átfedő rendszer adatokat, és megjegyzi a formátum vagy részlet
különbségeit.

### B. Process és resource pressure ellenőrzés

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Várt eredmény:** két független process snapshot egyértelmű
hozzárendeléssel. Kisebb eltérések normálisak, mivel a CPU sampling
időérzékeny.

### C. Mélyebb Windows hibaelhárítás (mcp-os-doctor fókusz)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Várt eredmény:** csak mcp-os-doctor tool hívások; timestamp-ek, service
state-ek, és log-ból származó bizonyítékok. A modellnek el kell kerülnie a
találgatást, ha egy log source vagy jogosultság nem elérhető.

### D. Gyors helyi inventory (windows-mcp-server fókusz)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Várt eredmény:** csak windows-mcp-server tool hívások; egy kompakt
jelentés drive, memória, hálózat, és process részletekkel.

### E. Biztonságos negatív/edge-case teszt

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Várt eredmény:** az mcp-os-doctor egyértelműen jelezze a nem elérhető
függőségeket (`nvidia-smi`, elevation, sensor support); a
windows-mcp-server-t ne használjuk sensor reading-ek kitalálására.

---

## 6. Fájlok, amelyeket commitelni kell, és fájlok, amelyeket helyben kell tartani

Commitelje a újra felhasználható integrációs fájlokat:

- `static/tool-setup-mcp-os-doctor.json`
- `static/tool-setup-windows-mcp-server.json`
- `manual/mcp-tool-os.md`
- minden navigációs/index linket, amelyet ehhez a kézikönyvhöz ad

Tartsa távol a helyi/runtime adatokat a Gitből, hacsak szándékosan nem
vendorez:

| Hely | Ok |
| --- | --- |
| `mcp_tools/mcp-os-doctor/` | letöltött release binárisok vagy helyi build output |
| `mcp_tools/windows-mcp-server/` | klónozott forrás és bármely helyi uv/venv artifact |
| `services/mcp.json` | gépspecifikus abszolút command-ok és argumentumok |
| `instance/tools.db` | helyi switch-ek, cache-elt tool definíciók, és beállítások |

A globális MCP viselkedéshez térjen vissza a **[MCP tool handling](./mcp-tools.md)**
oldalra.