<a id="mineru-mcp-installation-and-test-examples"></a>
# MinerU MCP: esempi di installazione e test

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="./mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Per CairnMark sono disponibili quattro opzioni MinerU MCP:

1. `mineru-selfhosted-mcp`: un bridge verso un'API MinerU sotto il controllo dell'utente
2. `mineru-mcp`: il pacchetto community più datato, con modalità locale e cloud
3. `mineru-open-mcp`: il servizio MCP cloud ufficiale di MinerU
4. `mineru-fastmcp-wrapper`: un piccolo wrapper locale per un endpoint MinerU sincrono compatibile

I comandi riportati di seguito sono solo istruzioni. CairnMark non installa automaticamente nessuno di questi pacchetti e nel repository non sono presenti pacchetti MCP scaricati, dichiarazioni di servizi privati, token o documenti generati.

Le descrizioni dei pacchetti sono disponibili su PyPI per [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) e [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/). L'API self-hosted attuale è documentata nel [repository ufficiale di MinerU](https://github.com/opendatalab/MinerU).

> **Riservatezza dei documenti:** `mineru-open-mcp` invia i documenti al cloud MinerU. `mineru-selfhosted-mcp`, `mineru-mcp` in modalità locale e il wrapper inviano i documenti all'indirizzo API esatto salvato nei relativi campi di configurazione di CairnMark. L'indirizzo viene verificato prima che un servizio venga abilitato.

<a id="comparison"></a>
## Confronto

Le opzioni MCP rendono MinerU utilizzabile dall'assistente di chat, quindi non è necessario un flusso separato di caricamento e copia manuale.

| Opzione | Luogo di elaborazione | Vantaggio principale | API compatibile | Uso più indicato | Limite principale |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Server self-hosted locale o remoto | Set di strumenti più completo (health, parsing, caricamenti a fasi, librerie, manutenzione) e migliore automazione | Le attuali API MinerU basate su task, come `/v1/tasks` | Flussi ripetuti con documenti privati controllati dalla chat | Più strumenti e più configurazione di quanto richieda un semplice caricamento |
| `mineru-mcp` | API locale in modalità locale, cloud in modalità remota | Interfaccia con due strumenti e individuazione delle lingue OCR | Le API locali legacy che espongono `/file_parse` | Test di una distribuzione MinerU compatibile più datata | La versione 1.0.0 richiede workaround per le dipendenze e per stdio e non esegue il parsing con MinerU 4.1.7 |
| `mineru-open-mcp` | Cloud MinerU | Servizio ufficiale senza un server MinerU locale da mantenere | L'API cloud MinerU | Test rapidi con file pubblici o non riservati | I documenti lasciano la macchina. La modalità Flash ha limiti di file e di output |
| `mineru-fastmcp-wrapper` | Il server MinerU configurato | Codice ridotto e verificabile, con un solo strumento dedicato | `/file_parse` o `/v1/file_parse` sincroni | Un'API personalizzata o legacy con un formato di risposta noto | Richiede un adattamento per le API basate su task e per altri formati di risposta |
| MinerU locale senza MCP | Server MinerU locale | Minor numero di componenti, dipendenze e livelli di protocollo | Ciò che il client di caricamento locale supporta direttamente | Caricamenti occasionali per i quali serve solo il documento convertito | L'assistente non può avviare il parsing, selezionare strumenti, verificare lo stato o automatizzare i passaggi successivi |

Per un singolo documento caricato, di norma è preferibile MinerU locale senza MCP. Si avvia più rapidamente, presenta meno punti di errore, evita l'overhead di selezione degli strumenti e del contesto e mostra gli errori dell'API in modo più diretto. MCP si applica quando l'assistente sceglie ripetutamente i documenti, avvia il parsing, verifica lo stato di salute, elabora più file o prosegue automaticamente con il Markdown restituito. Per MinerU 4.1.7, `mineru-selfhosted-mcp` fornisce queste capacità automatizzate.

---

<a id="1-prepare-powershell-and-uv"></a>
## 1. Preparazione di PowerShell e uv

PowerShell viene aperto nella radice del repository CairnMark:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Verifica di Python e uv:

```powershell
py --version
uv --version
uvx --version
```

Se uv non è presente, viene installato come segue, seguito dal riavvio di PowerShell e dalla ricreazione di `$ProjectRoot`:

```powershell
winget install --id=astral-sh.uv -e
```

Il campo **Command** di CairnMark accetta sempre un percorso assoluto:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

**Home → MCP settings → Add new custom MCP service** aggiunge ogni servizio. Il nome del servizio viene inserito esattamente come indicato in questa guida, perché il nome seleziona il pannello di configurazione corrispondente. Dopo il salvataggio di un nuovo servizio, **Refresh** ne carica gli strumenti, gli strumenti secondari necessari vengono abilitati e le impostazioni MCP vengono salvate.

---

<a id="2-self-hosted-bridge-mineru-selfhosted-mcp"></a>
## 2. Bridge self-hosted: `mineru-selfhosted-mcp`

Questa è l'opzione consigliata quando l'API MinerU è in esecuzione sulla macchina locale o su un server sotto il controllo dell'utente. Il pacchetto attuale espone strumenti per health, documenti, directory, caricamenti a fasi, lingue OCR e pulizia.

<a id="prepare-the-uv-cache"></a>
### Preparazione della cache di uv

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

Con `Ctrl+C` si arresta il server dopo che il pacchetto è stato scaricato e il server stdio si è avviato. Il valore Args per la modalità offline:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

<a id="cairnmark-service-values"></a>
### Valori del servizio in CairnMark

| Campo | Valore |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Percorso assoluto stampato come `$Uvx` |
| Args | JSON completo su una riga stampato sopra |

Il pannello di configurazione fornisce questi valori al processo avviato:

| Campo di configurazione | Valore per il test locale | Valore per il test self-hosted remoto |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (rilasci attuali) | Vuoto, se non richiesto | Token del server, se richiesto |
| MinerU API token (rilasci legacy) | Vuoto | Solo per un rilascio che documenta un token |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Off | Off, a meno che il bridge debba usare un proxy configurato |
| Log directory | Percorso assoluto locale facoltativo | Percorso assoluto locale facoltativo |
| Published download directory | Vuoto per stdio locale | Da impostare solo per la modalità HTTP ospitata |
| Published download base URL | Vuoto per stdio locale | URL di download pubblico per la modalità HTTP ospitata |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio` quando CairnMark avvia il bridge |
| HTTP bind host / port | Valori predefiniti | Utilizzato solo quando il server MCP è ospitato separatamente |
| Staged upload directory | Facoltativo | Directory lato server nella modalità HTTP ospitata |

**MinerU API base URL viene sempre impostato in modo esplicito.** Alcuni rilasci pubblicati usano per impostazione predefinita un indirizzo IP esterno e un indirizzo omesso può inviare i documenti a un server fuori dal controllo dell'utente. I rilasci attuali usano un'API key, quelli più datati un API token. Viene impostato solo il campo supportato dal rilascio installato.

Un'API remota viene prima verificata, senza caricare un documento:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

È preferibile una VPN, un tunnel SSH o un reverse proxy HTTPS. Un'API MinerU non autenticata non viene esposta direttamente su Internet pubblico.

<a id="test-prompts"></a>
### Prompt di test

Test limitato all'health check:

> Chiama `mineru_health`. Riporta l'indirizzo API configurato, lo stato della risposta e la
> versione del servizio o le sue capacità. Non caricare né analizzare alcun documento.

Test di parsing locale:

> Analizza il documento locale `C:/absolute/path/test.pdf`. Restituisci il Markdown,
> conserva intestazioni e tabelle e riporta lo strumento MinerU chiamato esattamente,
> il tempo trascorso, il numero di file completati e il numero di file non riusciti.

Test del bridge remoto:

> Usa il servizio MinerU self-hosted configurato per analizzare
> `C:/absolute/path/test.pdf`. Restituisci solo le prime due intestazioni e il primo
> paragrafo, quindi riporta se è stato creato un file ZIP o un URL di download.

Test di pulizia:

> Elenca ciò che lo strumento di pulizia dei log MinerU eliminerebbe mantenendo gli ultimi
> sette giorni. Non eliminare nulla a meno che lo strumento non supporti una simulazione; in caso
> contrario, spiega la situazione e interrompi.

---

<a id="3-community-package-mineru-mcp"></a>
## 3. Pacchetto community: `mineru-mcp`

Il pacchetto fornisce `parse_documents` e `get_ocr_languages`. La sua modalità locale viene attivata dal campo di configurazione **Use local MinerU API**. Su PyPI sono presenti pacchetti e fork con nomi simili. Il pacchetto installato viene verificato come esattamente [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) e il suo manutentore e i suoi percorsi vengono esaminati prima di elaborare file privati.

<a id="install-into-an-isolated-application-local-environment"></a>
### Installazione in un ambiente locale isolato dell'applicazione

```powershell
$CommunityRoot = Join-Path $ProjectRoot "mcp_tools\mineru-mcp"
$CommunityVenv = Join-Path $CommunityRoot ".venv"
New-Item -ItemType Directory -Path $CommunityRoot -Force | Out-Null

py -m venv $CommunityVenv
$CommunityPython = Join-Path $CommunityVenv "Scripts\python.exe"
& $CommunityPython -m pip install --upgrade pip
& $CommunityPython -m pip install "mineru-mcp==1.0.0" "pydantic==2.13.5"
& $CommunityPython -m mineru.cli --help
```

L'output dell'help conferma che il pacchetto viene importato correttamente, senza avviare il server.

<a id="cairnmark-service-values-1"></a>
### Valori del servizio in CairnMark

| Campo | Valore |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Percorso assoluto memorizzato in `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Valori di configurazione per un servizio locale:

| Campo di configurazione | Valore |
| --- | --- |
| Use local MinerU API | On |
| Local MinerU API base URL | `http://127.0.0.1:8100` per l'esempio con MinerU 4.1.7 locale |
| Remote MinerU API base URL | Predefinito. Ignorato in modalità locale |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

La CLI del pacchetto scrive banner di avvio sullo standard output, il che compromette il protocollo MCP stdio. Il valore Args alternativo indicato sopra avvia il server direttamente e mantiene lo standard output riservato ai messaggi MCP. La versione 1.0.0 inoltre rifiuta di avviarsi senza un'API key, anche in modalità locale. Il segnaposto non vuoto `local` soddisfa tale controllo di avvio e non viene inviato al percorso `/file_parse` locale.

`mineru-mcp==1.0.0` installa un SDK MCP più datato, non compatibile con Pydantic 2.14. Il vincolo di Pydantic alla versione 2.13.5 impedisce un errore durante l'importazione. Un ambiente locale dell'applicazione esistente viene riparato con:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

Il vincolo risolve solo l'avvio del processo. Il pacchetto community invia i documenti a `/file_parse`, mentre MinerU 4.1.7 espone il proprio flusso di elaborazione tramite `/v1/tasks`. Il pacchetto community non può quindi analizzare i documenti con l'API MinerU 4.1.7 `http://127.0.0.1:8100`, anche se `/v1/health` segnala uno stato di funzionamento regolare. `mineru-selfhosted-mcp` fornisce questa API. Per testare il pacchetto community è necessaria un'API MinerU legacy che implementi `/file_parse`.

Prompt di test:

> Chiama `get_ocr_languages` e mostra cinque codici lingua, incluso l'inglese se
> disponibile. Non analizzare alcun documento.

> Usando la modalità di API locale, analizza `C:/absolute/path/test.pdf` con OCR disattivato e
> lingua `en`. Restituisci il titolo e il primo paragrafo in Markdown e indica la
> directory di output.

---

<a id="4-official-cloud-service-mineru-open-mcp"></a>
## 4. Servizio cloud ufficiale: `mineru-open-mcp`

Questo è il pacchetto MCP ufficiale di MinerU. Non è self-hosted e invia il documento selezionato al cloud MinerU. Senza un token utilizza la modalità Flash: output solo in Markdown con un massimo di 20 pagine e 10 MB. La [documentazione dell'API MinerU](https://mineru.net/apiManage/docs) descrive questi limiti della modalità Flash. La modalità non è adatta a documenti riservati.

<a id="prepare-the-uv-cache-1"></a>
### Preparazione della cache di uv

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

Con `Ctrl+C` si arresta il server. Il valore Args per la modalità offline:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

<a id="cairnmark-service-values-2"></a>
### Valori del servizio in CairnMark

| Campo | Valore |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Percorso assoluto stampato come `$Uvx` |
| Args | JSON completo su una riga stampato sopra |

| Campo di configurazione | Valore |
| --- | --- |
| MinerU cloud API token | Vuoto per la modalità Flash, altrimenti il token personale |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Ignorato in modalità stdio |

Test in modalità Flash con un documento non riservato:

> Analizza le pagine 1-2 di `C:/absolute/path/public-test.pdf` usando la modalità Flash di MinerU.
> Restituisci le intestazioni in Markdown, indica lo strumento chiamato e riporta eventuali URL cloud
> o percorsi di output salvati localmente.

Test con URL remoto:

> Analizza in Markdown le prime due pagine di questo URL di un PDF pubblico. Conserva
> tabelle e formule ed elenca lo strumento MinerU chiamato esattamente: `PUBLIC_PDF_URL`.

---

<a id="5-minimal-fastmcp-wrapper-mineru-fastmcp-wrapper"></a>
## 5. Wrapper FastMCP minimo: `mineru-fastmcp-wrapper`

Il wrapper si applica quando un'API self-hosted espone un percorso multipart sincrono compatibile con `/file_parse` o `/v1/file_parse`. L'API generale `/v1/tasks` di MinerU 4.x utilizza i passaggi di creazione, caricamento, interrogazione e download. `mineru-selfhosted-mcp` fornisce tale API e il wrapper leggero non viene esteso.

Viene creato un ambiente isolato:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Un ambiente wrapper creato con Pydantic 2.14 viene riparato prima dell'avvio del server:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

FastMCP 2.11.2 installa MCP SDK 1.10.1, che importa un helper interno di Pydantic rimosso in Pydantic 2.14. Il vincolo alla versione 2.13.5 mantiene l'SDK importabile.

Il wrapper viene salvato come `mcp_tools/mineru-fastmcp-wrapper/server.py`:

```python
import io
import os
import zipfile
from pathlib import Path

import httpx
from fastmcp import FastMCP


mcp = FastMCP("MinerU local wrapper")


@mcp.tool
def parse_document(file_path: str) -> str:
    """Parse one local document through the configured MinerU endpoint."""
    source = Path(file_path).resolve(strict=True)
    base_url = os.environ["MINERU_BASE_URL"].rstrip("/")
    parse_path = os.getenv("MINERU_PARSE_PATH", "/file_parse")
    timeout = float(os.getenv("MINERU_TIMEOUT", "1800"))
    token = os.getenv("MINERU_API_TOKEN", "").strip()
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    with source.open("rb") as document:
        response = httpx.post(
            f"{base_url}{parse_path}",
            headers=headers,
            files={"files": (source.name, document, "application/octet-stream")},
            timeout=timeout,
        )
    response.raise_for_status()
    if response.content.startswith(b"PK"):
        with zipfile.ZipFile(io.BytesIO(response.content)) as archive:
            markdown_name = next(
                name for name in archive.namelist() if name.endswith(".md")
            )
            markdown = archive.read(markdown_name).decode("utf-8", "replace")
    else:
        payload = response.json()
        results = payload.get("results") or []
        markdown = results[0].get("md_content", "") if results else ""
    if not markdown.strip():
        raise RuntimeError("MinerU response did not contain Markdown")
    output_dir = Path(os.getenv("OUTPUT_DIR", "./mineru-out"))
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"{source.stem}.md"
    output_path.write_text(markdown, encoding="utf-8")
    return f"{markdown}\n\nSaved to: {output_path.resolve()}"


if __name__ == "__main__":
    mcp.run()
```

Un avvio del wrapper, seguito da `Ctrl+C` quando raggiunge lo stato di attesa stdio:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

<a id="cairnmark-service-values-3"></a>
### Valori del servizio in CairnMark

| Campo | Valore |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Percorso assoluto memorizzato in `$WrapperPython` |
| Args | Matrice JSON contenente il percorso assoluto di `server.py` |

PowerShell genera il campo Args, evitando di digitare backslash escapati:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Campo di configurazione | Valore |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Vuoto, se il servizio non lo richiede |
| Synchronous parse route | Corrisponde all'API: `/file_parse` o `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Test del wrapper:

> Usa `parse_document` su `C:/absolute/path/test.pdf`. Restituisci il titolo in Markdown,
> il primo paragrafo e il percorso assoluto del Markdown salvato.

---

<a id="6-updating-secrets-and-troubleshooting"></a>
## 6. Aggiornamenti, dati riservati e risoluzione dei problemi

I valori di configurazione vengono trasmessi solo al processo MCP avviato. I campi di tipo password vengono salvati cifrati e non compaiono né in Args né nel modulo dopo il salvataggio.

Il timeout di CairnMark è espresso in millisecondi. `1800000` corrisponde al comune timeout di parsing di 1800 secondi dei pacchetti.

| Problema | Causa e soluzione |
| --- | --- |
| `spawn ... ENOENT` | **Command** non è un percorso assoluto di un eseguibile. |
| **Args must be a JSON array of strings** | La matrice JSON su una riga non è valida, oppure è stato incollato il nome di una variabile PowerShell invece del suo output. |
| Un health check riesce, ma il parsing non riesce | Un health check riuscito non dimostra la compatibilità dell'API. I percorsi attesi dal pacchetto MCP installato vengono confrontati con la versione del server MinerU. |
| Un avvio offline di uv non riesce | Si riesegue il comando della cache online e si consente l'avvio, seguito da `Ctrl+C`. A quel punto vengono ripristinati gli Args `--offline`. |
| Strumenti modificati dopo un aggiornamento del pacchetto | **Refresh** nelle impostazioni MCP ricarica l'elenco degli strumenti. I nomi dei nuovi strumenti individuati vengono esaminati prima di essere abilitati. |

Per gli interruttori globali degli strumenti, l'ambito automatico rapido, i limiti di esecuzione e il comportamento di aggiornamento dei servizi, vedere **[MCP tool handling](./mcp-tools.md)**.