# Esempio di strumento MCP personalizzato: Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-3.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/mcp-tools-examples-3.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="./mcp-tools-examples-3.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/mcp-tools-examples-3.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-3.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Il server MCP Time ufficiale è installato e configurato direttamente in CairnMark. Restituisce l'ora corrente in un fuso orario IANA e converte un'ora tra due fusi orari IANA. Non richiede una chiave API né un account esterno. I suoi due strumenti comportano un costo ridotto in termini di prompt.

Si tratta di un servizio CairnMark **Custom** e non viene aggiunto a OpenCode o llama.cpp. La cache di uv e il file `services/mcp.json` privato sono dati locali. Un clone fresco del repository richiede che vengano ricreati.

---

## 1. Preparare CairnMark

Si esegue prima l'installazione normale di CairnMark. PowerShell viene aperto nella radice del repository e il percorso assoluto del progetto viene conservato per i comandi successivi:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Il servizio viene aggiunto tramite **Add new custom MCP service**, sotto l'icona degli strumenti sotto il campo di input della chat in **Home**. Dopo l'accettazione del servizio:

1. L'interruttore padre Custom viene abilitato.
2. Il servizio viene espanso e `get_current_time` e `convert_time` vengono abilitati.
3. **Save** nelle impostazioni MCP salva la configurazione.
4. Un clic destro sull'icona degli strumenti abilita l'uso globale degli strumenti, seguito da un salvataggio.

**Command** accetta un percorso assoluto dell'eseguibile e **Args** un array JSON valido.

---

## 2. Installare Python e uv

Il server Time utilizza Python e il runner `uvx` fornito da uv. Verifica delle installazioni correnti:

```powershell
py --version
uv --version
uvx --version
```

Un'installazione mancante di uv o uvx viene installata con Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell viene chiuso e riaperto dopo l'installazione, la radice del repository viene aperta di nuovo e `$ProjectRoot` viene ricreato. Il percorso assoluto del runner:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. Preparare il server Time locale dell'applicazione

La cache locale dei pacchetti viene creata in `mcp_tools/time` e il server viene prescaricato:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

L'ultimo comando avvia il server MCP stdio e attende un client. `Ctrl+C` lo interrompe dopo che il download termina e il server si avvia. L'installazione nella cache viene conservata.

Il valore JSON su una riga per il campo **Args** di CairnMark:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

La riga di output completa, incluse le parentesi quadre di apertura e chiusura, viene copiata. Il modulo accetta solo un array JSON di stringhe, quindi `$TimeArgs`, `$TimeCache` e altri nomi di variabili PowerShell non sono voci valide.

Per un'installazione di CairnMark in `E:\!Works\AI\!Applications\ClairnMark`, **Args** contiene:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

L'esempio utilizza barre diagonali, che evitano l'escaping JSON delle barre rovesciate di Windows. L'output PowerShell generato può contenere barre rovesciate con escape, che sono comunque JSON validi.

Il server non viene installato nell'ambiente virtuale principale di CairnMark. Il pacchetto e l'ambiente restano in `mcp_tools/time/cache`.

---

## 4. Aggiungere il servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Valore stampato come `$Uvx` |
| Args | JSON completo su una riga stampato dal comando nella sezione 3 |

Endpoint, nome utente e password restano vuoti. L'argomento `--offline` fa sì che gli avvisi normali utilizzino la cache locale dell'applicazione e omettano il controllo su PyPI.

`--local-timezone` non fa parte di **Args**. Dopo l'inserimento del nome `Time`, il menu a discesa **Local IANA timezone** appare sotto i campi di connessione. Il suo valore predefinito è `Europe/Budapest`. CairnMark aggiunge l'opzione e il valore salvati all'avvio del server, equivalente a `--local-timezone=Europe/Budapest`. Il valore è un nome di fuso orario IANA come `Europe/Budapest`, `America/New_York` o `Asia/Tokyo`, e non un'abbreviazione come `CET` o `EST`.

Il fuso orario locale definisce il significato di un "now" non specificato. `get_current_time` accetta comunque qualsiasi fuso orario IANA valido in una richiesta.

---

## 5. Prompt di test

Test dell'ora corrente:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="Spazio di lavoro della chat CairnMark">

Test di conversione:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="Spazio di lavoro della chat CairnMark">

Test del fuso orario locale:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="Spazio di lavoro della chat CairnMark">

Con **Local IANA timezone** impostato su `America/New_York` e il servizio salvato, il test del fuso orario locale restituisce il nuovo fuso orario. Il campo **Args** base resta invariato.

---

## 6. Risoluzione dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| `spawn ... ENOENT` | **Command** non è il percorso assoluto stampato come `$Uvx`. |
| **Args must be a JSON array of strings** | Il campo contiene una variabile PowerShell, un comando, un percorso semplice o un JSON non valido. L'array completo su una riga della sezione 3 viene incollato e ogni voce utilizza doppi apici. |
| Errore uv offline | La cache è incompleta. `--offline` viene rimosso temporaneamente, il servizio viene avviato una volta con successo e l'argomento viene ripristinato. Il valore **Args** online temporaneo inizia con `"--isolated"`. |
| Errore di fuso orario | Il valore impostato non è un nome di fuso orario IANA valido. Nomi come `Europe/Budapest` sono validi, i nomi visualizzati e le abbreviazioni no. |
| Differenza oraria imprevista | Gli offset dei fusi orari cambiano in base alle regole dell'ora legale. Si applica il risultato dello strumento, non una differenza fissa tra due località. |

---

## 7. Aggiornamento dell'installazione locale

La cache viene aggiornata rieseguendo il comando online con `--refresh`, seguito da `Ctrl+C` dopo l'avvio:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Dopo un aggiornamento, **Refresh** nelle impostazioni MCP ricarica l'elenco degli strumenti. Gli strumenti aggiunti o rinominati di recente vengono esaminati prima di essere abilitati.

Per gli interruttori globali, i limiti di esecuzione, lo stato del servizio, il comportamento di aggiornamento e la risoluzione generale dei problemi, vedere **[MCP tool handling](./mcp-tools.md)**. Gli esempi di Wikipedia e Yahoo Finance sono in **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.