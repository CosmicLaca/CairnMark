# Esempio di strumento MCP personalizzato: ffmpeg-mcp

---

| <a href="mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="FR/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <a href="ES/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-example-ffmpeg.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) è installato e configurato come servizio MCP **Custom** di CairnMark. Espone le operazioni FFmpeg locali come strumenti MCP. Un modello di chat in grado di farlo può quindi cercare, ispezionare, ritagliare, concatenare, ridimensionare, sovrapporre, riprodurre ed estrarre fotogrammi da file multimediali locali.

Il servizio viene aggiunto solo a CairnMark, non a OpenCode o a llama.cpp. Il pacchetto installato, l'ambiente virtuale locale e la dichiarazione privata in `services/mcp.json` sono dati locali. Una clone fresca della repository richiede che vengano ricreati.

> **Sicurezza e ambito:** ffmpeg-mcp legge e scrive file multimediali locali e invoca i binari FFmpeg/FFplay locali. Devono essere abilitati solo i sottostrumenti necessari, con prompt attendibili. CairnMark e il server MCP non devono essere esposti su interfacce non attendibili.

> **Nota sulla licenza:** a monte ffmpeg-mcp è concesso in licenza MIT, il che è compatibile con la policy di dipendenze con licenze permissive di CairnMark.

---

## 1. Prerequisiti

### FFmpeg / FFplay

ffmpeg-mcp richiede `ffmpeg` e `ffplay` nel `PATH`. Verifica in PowerShell:

```powershell
ffmpeg -version
ffplay -version
```

Un'installazione mancante si risolve installando FFmpeg (la build completa include `ffplay`) e riaprendo PowerShell. Su Windows, le opzioni comuni sono winget, Chocolatey oppure una build statica manuale posizionata nel `PATH`.

### uv e Python

Il progetto a monte usa `uv` e dichiara `requires-python >=3.10`. Su Windows, per la prima installazione è preferibile un interprete Python 3.13 stabile. Interpretatori all'avanguardia (ad esempio Python 3.15) possono non riuscire a compilare dipendenze come `pydantic-core`.

Verifica di uv:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Installazione di un `uv` mancante:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell viene chiuso e riaperto dopo l'installazione.

---

## 2. Installazione di ffmpeg-mcp nella cartella dell'app

PowerShell viene aperto nella radice della repository CairnMark:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Il sorgente viene clonato nella cartella MCP dell'app:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Un pre-riscaldamento facoltativo crea un `.venv` locale, installa le dipendenze ed evita un timeout alla prima verifica:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

Il comando avvia un server MCP stdio in attesa di un client. `Ctrl+C` lo interrompe dopo che si è avviato senza errori di dipendenze.

> Senza `--python 3.13`, uv può scegliere un interprete più recente tra quelli installati. Quando la compilazione delle dipendenze non riesce, `--python 3.13` o un altro interprete Python 3.10–3.13 compatibile risolve il problema.

---

## 3. Schema di configurazione

ffmpeg-mcp non ha campi nel modulo di configurazione di CairnMark. Usa i binari FFmpeg locali dal `PATH`.

---

## 4. Aggiunta del servizio Custom

L'icona dello strumento sotto il campo di input della chat in **Home** apre le impostazioni MCP, dove il servizio MCP Custom viene aggiunto manualmente.

| Campo | Valore |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` per la prima esecuzione senza pre-riscaldamento) |
| Command | Valore stampato come `$Uv` (ad esempio `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | Array JSON: `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Endpoint, nome utente e password restano vuoti.

Dichiarazione equivalente in `services/mcp.json`:

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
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

Il comando e la directory usano i percorsi assoluti locali. Un Python compatibile dedicato può sostituire `3.13` tramite il percorso assoluto del proprio interprete.

Dopo il salvataggio:

1. L'interruttore principale del Custom `ffmpeg-mcp` viene abilitato.
2. Il servizio viene espanso e vengono abilitati solo i sottostrumenti necessari.
3. **Save** nelle impostazioni MCP memorizza la configurazione.
4. Un clic destro sull'icona dello strumento abilita l'uso globale degli strumenti, seguito da un salvataggio.
5. **Refresh** si applica solo dopo un aggiornamento di ffmpeg-mcp che modifica nomi o schemi degli strumenti.

---

## 5. Strumenti disponibili

ffmpeg-mcp a monte espone attualmente questi strumenti:

| Strumento | Scopo |
| --- | --- |
| `find_video_path` | Cerca ricorsivamente in una directory un file video per nome completo o parziale |
| `get_video_info` | Restituisce i metadati del video, come durata, fps, codec, larghezza e altezza |
| `clip_video` | Taglia un video in base a tempo iniziale/finale o durata |
| `concat_videos` | Concatena i video. Usa la modalità rapida quando i formati sono compatibili |
| `play_video` | Riproduce video/audio tramite `ffplay` |
| `overlay_video` | Sovrappone un video a un altro con posizione/offset |
| `scale_video` | Ridimensiona un video. `-2` conserva le proporzioni |
| `extract_frames_from_video` | Estrae i fotogrammi in PNG/JPG/WEBP a un intervallo scelto |

> Il README a monte segnala il supporto per macOS. Su Windows, gli strumenti possono funzionare quando `ffmpeg`/`ffplay` sono installati e accessibili. Il comportamento richiede verifica nell'ambiente target prima dell'uso in flussi di lavoro importanti.

---

## 6. Esempi di test

I test si applicano dopo che il servizio è raggiungibile e i sottostrumenti necessari sono abilitati. Ogni prompt chiede al modello di indicare gli strumenti esatti chiamati.

### A. Trovare e ispezionare un video

> Trova un video denominato `sample.mp4` in `D:\Media` (o nella cartella scelta), quindi
> ispezionalo e riporta durata, risoluzione, fps e codec. Elenca gli strumenti MCP
> esatti chiamati.
> 
> <img src="./tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Risultato atteso:** `find_video_path` seguito da `get_video_info`, con un percorso chiaro e un riepilogo dei metadati. Con più file corrispondenti, il modello indica quale ha selezionato.

### B. Ritagliare un segmento

> Usa ffmpeg-mcp per ritagliare `D:\Media\input.mp4` da 00:00:10 a 00:00:25 e
> restituisci il percorso del file di output. Indica quale strumento è stato usato e i parametri
> passati.

**Risultato atteso:** una chiamata a `clip_video` con inizio/fine o durata. Il percorso di output viene riportato esattamente.

### C. Estrarre i fotogrammi

> Estrai un fotogramma al secondo da `D:\Media\input.mp4` in
> `D:\Media\frames`, in JPG, massimo 10 fotogrammi. Riporta la cartella di output e i
> dettagli della chiamata allo strumento.

**Risultato atteso:** `extract_frames_from_video` con `fps=1`, `format=1` (JPG), `total_frames=10`. La cartella di output esiste dopo l'esecuzione.

### D. Ridimensionare e concatenare

> Ridimensiona `D:\Media\a.mp4` a larghezza 1280 conservando le proporzioni, quindi
> concatenare l'output ridimensionato con `D:\Media\b.mp4` in
> `D:\Media\joined.mp4`. Elenca ogni chiamata allo strumento in ordine.

**Risultato atteso:** `scale_video` seguito da `concat_videos`. Quando gli input non sono compatibili per la concatenazione rapida, il modello riporta il risultato o l'errore dello strumento senza fare congetture.

### E. Test sicuro di caso limite

> Prova a riprodurre `D:\Media\missing-file.mp4` con ffmpeg-mcp. Se l'operazione fallisce, riporta
> l'errore in modo chiaro e non inventare risultati di riproduzione.

**Risultato atteso:** un errore chiaro dello strumento oppure un risultato "non trovato", senza output multimediali inventati.

---

## 7. Risoluzione dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| `MCP service is not accessible` / timeout alla prima verifica | Si risolve con il pre-riscaldamento tramite `uv --directory ... run --python 3.13 ffmpeg-mcp`, seguito da `Ctrl+C` dopo l'avvio. Il timeout viene aumentato a `120000` ms. |
| La compilazione delle dipendenze fallisce su Python 3.15+ | Si usa un interprete compatibile, ad es. `--python 3.13`. Il `.venv` difettoso viene rimosso prima di riprovare. |
| `ffmpeg` o `ffplay` non trovati | Entrambi i binari devono essere nel `PATH`. CairnMark viene riaperto dopo una modifica del PATH. |
| File non trovato / output errato | I prompt usano percorsi assoluti. Il modello deve aver cercato nella directory prevista. |
| `play_video` non apre alcuna finestra o non riesce in una sessione remota/headless | FFplay richiede una sessione locale con supporto GUI. |
| Elenco degli strumenti modificato dopo un aggiornamento | **Refresh** nelle impostazioni MCP aggiorna l'elenco. |
| Richiesta del firewall | L'eseguibile locale `uv.exe`/Python viene consentito secondo necessità. Il server MCP stesso funziona tramite stdio. uv richiede l'accesso in uscita solo durante l'installazione delle dipendenze. |

Per il comportamento MCP globale, vedere **[Gestione degli strumenti MCP](./mcp-tools.md)**.