<a id="custom-mcp-tool-examples-windows-os-diagnostics"></a>
# Esempi di strumenti MCP personalizzati: diagnostica del sistema operativo Windows

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-os.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="./mcp-tools-examples-os.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/mcp-tools-examples-os.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-os.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-os.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-os.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

In CairnMark sono installati e configurati direttamente due server MCP di diagnostica per Windows in sola lettura:

- **mcp-os-doctor:** log degli eventi di Windows, servizi, processi, cronologia di avvio, informazioni su GPU/DirectX e monitoraggio facoltativo dei sensori hardware
- **windows-mcp-server:** informazioni su sistema, uptime, unità, memoria, CPU, GPU, rete e processi con il maggiore utilizzo

Entrambi sono servizi CairnMark di tipo **Custom** e non vengono aggiunti a OpenCode né a llama.cpp. I file installati e le dichiarazioni private in `services/mcp.json` sono dati locali. Un nuovo clone del repository richiede la loro ricreazione.

> **Sicurezza e ambito:** entrambi gli strumenti sono destinati a una diagnostica locale in sola lettura. CairnMark e i server MCP non devono essere esposti su interfacce non attendibili. La sorgente e la licenza di ciascun strumento vengono esaminate prima dell'attivazione.

> **Nota sulla licenza:** entrambi i progetti upstream distribuiscono attualmente un file di licenza GPL-3.0. CairnMark preferisce dipendenze permissive, quindi la licenza GPL-3.0 deve essere confermata come accettabile per l'uso previsto prima che gli strumenti possano restare in un'installazione locale. Il README di `windows-mcp-server` contiene anche un testo di chiusura MIT, ma il suo `LICENSE.md` è GPL-3.0. Il progetto è trattato come GPL-3.0, salvo chiarimenti dell'autore upstream in senso contrario.

---

## 1. Preparazione di CairnMark

Si esegue prima l'installazione normale di CairnMark. PowerShell viene aperto nella radice del repository e viene conservato il percorso assoluto del progetto:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Ciascun servizio viene aggiunto tramite **Add new custom MCP service**, sotto l'icona dello strumento sotto il campo di input della chat in **Home**, oppure tramite la configurazione manuale equivalente. Dopo l'accettazione del servizio:

1. L'interruttore padre Custom viene attivato.
2. Il servizio viene espanso e vengono attivati i sottostrumenti necessari.
3. **Save** nelle impostazioni MCP salva la configurazione.
4. Un clic destro sull'icona dello strumento abilita l'uso globale dello strumento, seguito da un salvataggio.
5. **Refresh** ha effetto solo dopo l'installazione di una versione che modifica l'elenco degli strumenti.

I percorsi degli eseguibili e degli script sono assoluti e **Args** è un array JSON valido.

---

## 2. mcp-os-doctor

### Funzioni e sorgente

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) è un server MCP in sola lettura basato su .NET per la diagnostica di Windows. Espone questi strumenti:

| Strumento | Scopo |
| --- | --- |
| `get_capabilities` | Riporta gli strumenti disponibili, la piattaforma, lo stato di elevazione e i suggerimenti sui parametri |
| `query_system_log` | Cerca voci nel Windows Event Log per intervallo di tempo, gravità, origine e parole chiave |
| `list_log_sources` | Elenca le origini del log degli eventi disponibili |
| `get_service_status` | Interroga i servizi di Windows per nome, criterio o stato |
| `list_top_processes` | Elenca i processi con il maggiore utilizzo di CPU o memoria |
| `get_system_info` | Restituisce informazioni istantanee su hardware e sistema operativo |
| `get_boot_history` | Riporta eventi di avvio, arresto, crash e sospensione/riattivazione |
| `get_gpu_info` | Riporta le informazioni sulla GPU NVIDIA tramite `nvidia-smi` quando disponibile |
| `get_directx_info` | Riporta le informazioni su DirectX/display/suono tramite `dxdiag` quando disponibile |
| `start_sensor_monitoring` | Avvia il polling in background dei sensori hardware |
| `stop_sensor_monitoring` | Arresta il monitoraggio dei sensori. I dati raccolti restano disponibili |
| `get_sensor_data` | Recupera le statistiche dei sensori raccolte |

Dipendenze facoltative: `nvidia-smi` per i dettagli sulla GPU, `dxdiag` per i dettagli su DirectX e privilegi di amministratore per una copertura completa dei sensori e del log degli eventi. Il server è destinato esclusivamente a Windows e funziona tramite stdio.

### Installazione del binario della release

La release ufficiale per Windows x64 viene scaricata ed estratta nella cartella MCP dell'applicazione:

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

Il controllo finale restituisce `True`. La release precompilata self-contained non richiede il .NET SDK. Il server non ha campi nel modulo di configurazione.

### Aggiunta del servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Valore stampato come `$OsDoctorCommand` |
| Args | `[]` |

Endpoint, nome utente e password restano vuoti.

Dichiarazione equivalente in `services/mcp.json`:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "[path to ClairnMark]\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

### Prompt di prova per mcp-os-doctor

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

### Risoluzione dei problemi di mcp-os-doctor

| Problema | Causa e soluzione |
| --- | --- |
| Il servizio è offline | **Command** deve essere il percorso assoluto di `McpOsDoctor.Server.exe`. |
| Le origini del log degli eventi o i dati dei sensori sono incompleti | Alcune origini e i dati completi dei sensori richiedono privilegi di amministratore. Il server viene eseguito con elevazione (ad esempio tramite `gsudo`) e il comando Custom viene aggiornato di conseguenza. |
| `get_gpu_info` o `get_directx_info` non restituiscono nulla | `get_gpu_info` dipende da `nvidia-smi` e `get_directx_info` da `dxdiag`. I sistemi privi di questi componenti li segnalano come mancanti. |
| I dati dei sensori persistono dopo un riavvio | Il monitoraggio dei sensori mantiene uno stato durante l'esecuzione del server. Il server conserva i dati raccolti in `%TEMP%/mcp-os-doctor/`. |
| L'elenco degli strumenti è cambiato dopo un aggiornamento | **Refresh** nelle impostazioni MCP lo ricarica. |

---

## 3. windows-mcp-server

### Funzioni e sorgente

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) è un piccolo server MCP in Python che espone strumenti per le informazioni di sistema di Windows:

| Strumento | Scopo |
| --- | --- |
| `Windows-system-info` | Sistema operativo, release, versione, architettura, nome host |
| `Windows-last-boot-time` | Timestamp dell'ultimo avvio |
| `Windows-uptime` | Uptime dall'ultimo avvio |
| `Windows-drives` | Lettere delle unità disponibili |
| `Windows-drive-status` | Spazio usato/libero di un'unità |
| `Windows-drives-status-simple` | Spazio usato/libero di unità separate da virgole |
| `Windows-memory-info` | RAM totale, disponibile e usata |
| `Windows-network-info` | Indirizzi IPv4 per interfaccia |
| `Windows-cpu-info` | Modello della CPU, numero logico, frequenza |
| `Windows-gpu-info` | Nomi delle GPU e versioni dei driver |
| `Windows-top-processes-by-memory` | Processi con il maggiore utilizzo di memoria |
| `Windows-top-processes-by-cpu` | Processi con il maggiore utilizzo di CPU |

Il server è leggero e fornisce istantanee rapide della macchina. Non offre log degli eventi, interrogazioni sullo stato dei servizi, cronologia di avvio/crash né monitoraggio dei sensori. Queste funzioni appartengono a mcp-os-doctor.

### Installazione della sorgente

La sorgente viene clonata o copiata nella cartella MCP dell'applicazione:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

Il progetto richiede Python 3.13 o successivo. `uv` risolve le proprie dipendenze al primo avvio, che è il modo più semplice per eseguirlo da CairnMark.

Controllo di uv:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

Se `uv` manca, viene installato come segue, con un successivo riavvio di PowerShell:

```powershell
winget install --id=astral-sh.uv -e
```

> Il primo avvio può scaricare pacchetti Python. Un ambiente senza accesso a Internet richiede le dipendenze preinstallate nell'ambiente del progetto prima dell'aggiunta del servizio.

Il server non ha campi nel modulo di configurazione.

### Aggiunta del servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Valore stampato come `$Uv` (ad esempio `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | Array JSON: `["--directory","[path to ClairnMark]\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Endpoint, nome utente e password restano vuoti.

Dichiarazione equivalente in `services/mcp.json`:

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

Il comando e la directory usano i percorsi assoluti locali.

### Prompt di prova per windows-mcp-server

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

### Risoluzione dei problemi di windows-mcp-server

| Problema | Causa e soluzione |
| --- | --- |
| `ENOENT` o stato offline | **Command** non è il percorso assoluto di `uv.exe`, oppure il percorso `--directory` è errato. |
| Avvio iniziale lento | `uv` risolve le dipendenze al primo avvio. Il timeout viene aumentato a `120000` ms. |
| Il download delle dipendenze non riesce | Il comando viene eseguito manualmente in PowerShell per mostrare l'errore completo, con `Ctrl+C` dopo l'avvio. Vedi il comando sottostante. |
| Esposizione delle informazioni di sistema | Il server riporta informazioni di sistema locali e non viene esposto a client non attendibili. |
| I nomi degli strumenti sono cambiati dopo un aggiornamento | **Refresh** nelle impostazioni MCP li ricarica. Vengono riattivati solo i sottostrumenti necessari. |

```powershell
uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
```

---

## 4. Scelta tra i due strumenti

| Esigenza | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Istantanea rapida di sistema/unità/memoria/CPU | Sì | Sì |
| Interrogazioni del Windows Event Log | Sì | No |
| Stato dei servizi di Windows | Sì | No |
| Cronologia di avvio/arresto/crash | Sì | No |
| Diagnostica GPU/DirectX | Sì (dipende da nvidia-smi/dxdiag) | Solo nomi GPU/driver |
| Monitoraggio dei sensori hardware | Sì | No |
| Distribuzione semplice con Python/uv | No (binario .NET) | Sì |
| Più adatto a una diagnostica approfondita | Sì | Solo istantanee di base |

Per la chat normale viene attivato solo lo strumento necessario. Entrambi vengono attivati quando si confronta la copertura oppure quando si desidera un'istantanea rapida unita a una diagnostica approfondita di Windows.

---

## 5. Esempi di prova per entrambi gli strumenti

Le prove si applicano dopo l'attivazione di entrambi i servizi Custom e la selezione dei rispettivi sottostrumenti necessari. Ciascun prompt chiede al modello di indicare gli strumenti esatti utilizzati.

### A. Confronto tra funzionalità e istantanee

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Risultato atteso:** il modello distingue le chiamate `custom::mcp-os-doctor::*` e `custom::windows-mcp-server::*`, riporta i dati di sistema sovrapposti e segnala le differenze di formato o di dettaglio.

### B. Verifica dei processi e della pressione sulle risorse

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Risultato atteso:** due istantanee indipendenti dei processi con un'attribuzione chiara. Piccole differenze sono normali, perché il campionamento della CPU dipende dal momento dell'acquisizione.

### C. Diagnostica approfondita di Windows (con focus su mcp-os-doctor)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Risultato atteso:** solo chiamate agli strumenti di mcp-os-doctor, con timestamp, stati dei servizi ed evidenze derivanti dai log. Il modello evita di formulare ipotesi quando una origine del log o un'autorizzazione non è disponibile.

### D. Inventario locale rapido (con focus su windows-mcp-server)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Risultato atteso:** solo chiamate agli strumenti di windows-mcp-server, con un report compatto di unità, memoria, rete e dettagli sui processi.

### E. Prova sicura di caso negativo/limite

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Risultato atteso:** mcp-os-doctor segnala con chiarezza le dipendenze non disponibili (`nvidia-smi`, elevazione, supporto dei sensori). windows-mcp-server non viene utilizzato per inventare letture dei sensori.

---

Per il comportamento MCP globale, vedi **[Gestione degli strumenti MCP](./mcp-tools.md)**.