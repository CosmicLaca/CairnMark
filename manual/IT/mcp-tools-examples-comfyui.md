# Impostazioni e uso di ComfyUI in MCP

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="./mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark si connette a un'installazione ComfyUI esistente tramite il servizio `comfyui-mcp`. L'installazione di ComfyUI, dei modelli, dei custom node e del pacchetto MCP non rientra nell'ambito di questa guida e viene completata prima della configurazione di CairnMark.

ComfyUI espone la propria API locale, normalmente all'indirizzo `http://127.0.0.1:8188`. CairnMark utilizza tale endpoint per i controlli di integrità, il monitoraggio della generazione e il recupero delle immagini.

> **Accesso locale:** un endpoint ComfyUI locale resta vincolato a localhost, a meno che l'autenticazione e l'accesso remoto sicuro non vengano configurati deliberatamente. Un endpoint remoto riceve prompt, workflow, input caricati e media generati.

## Impostazioni del servizio a livello di applicazione

**Home → MCP settings** elenca il servizio `comfyui` con questi valori a livello di applicazione:

| Campo | Valore |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | Il comando esistente che avvia `comfyui-mcp`, comunemente `npx` |
| Args | Gli argomenti esistenti per `comfyui-mcp`, comunemente `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` è sufficiente per le normali chiamate MCP |

Il pannello di configurazione di ComfyUI contiene questi campi:

| Campo di configurazione | Esempio | Scopo |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | Indirizzo API utilizzato per le richieste di integrità, coda, cronologia e media |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Comando facoltativo che avvia ComfyUI quando l'API è offline al momento della chiamata dello strumento |
| API stop command | Vuoto | Script di arresto facoltativo. Un campo vuoto è valido |
| Test access | Pulsante | Verifica che l'endpoint sia raggiungibile, senza generare media |

I comandi di avvio e arresto utilizzano percorsi assoluti. Sono accettate sia le barre oblique sia i backslash di Windows.

Il timeout MCP e l'attesa della generazione dell'immagine sono separati. `comfyui-mcp` restituisce normalmente rapidamente un prompt ID, quindi un timeout MCP di 10 secondi è sufficiente. CairnMark attende quindi fino a 300 secondi il prompt ComfyUI inviato, ne legge l'output dalla cronologia di ComfyUI e scarica l'immagine.

## Avvio e arresto automatici

I comandi di avvio e arresto sono facoltativi. CairnMark verifica l'endpoint quando viene chiamato uno strumento ComfyUI abilitato:

- **Endpoint online:** ComfyUI viene considerato avviato esternamente. CairnMark non esegue il comando di avvio, non rivendica il processo e non lo arresta successivamente.
- **Endpoint offline, comando di avvio salvato:** CairnMark avvia ComfyUI senza aprire un'altra finestra di terminale. L'etichetta di attività dell'assistente mostra **Starting ComfyUI...**. La chiamata dello strumento MCP segue dopo la risposta dell'API.
- **Durata:** una dipendenza avviata per una richiesta resta disponibile in tutti i cicli di chiamata degli strumenti di quella richiesta. Si arresta dopo la risposta dell'assistente o dopo un errore. Viene arrestato solo il processo avviato da CairnMark per quella richiesta. Un servizio già online resta invariato.
- **Arresto:** un comando di arresto dell'API salvato viene eseguito prima che CairnMark termini il proprio albero di processi. Con un campo di arresto vuoto, CairnMark invia un'interruzione di tipo Ctrl+C al gruppo di processi e utilizza la terminazione forzata solo come soluzione alternativa.

Nel menu rapido dell'ambito strumenti automatico, un servizio offline con un comando di avvio configurato resta selezionabile e mostra lo stato di avvio automatico. Un servizio offline senza un comando di avvio non è disponibile fino a quando il relativo endpoint non è raggiungibile.

## Scelta dei sottostumenti di ComfyUI

`comfyui-mcp` espone molti strumenti. Non si consiglia di abilitarli tutti per la normale generazione di immagini, perché ogni schema abilitato consuma il contesto del modello e aggiunge possibili azioni tra cui il modello deve scegliere.

Profili ridotti consigliati:

| Obiettivo | Abilitare questi sottostumenti | Note |
| --- | --- | --- |
| Generare con un checkpoint noto | `generate_image` | Profilo più piccolo e consigliato. CairnMark attende e allega automaticamente il risultato |
| Individuare i checkpoint installati | `list_local_models` | Abilitato temporaneamente, quindi disabilitato dopo la copia del nome file esatto |
| Ispezionare manualmente un job o un'immagine più vecchia | `queue`, `get_image` | Non necessario per la generazione normale gestita da CairnMark |
| Salvare i valori predefiniti di generazione | `get_defaults` | Abilitato temporaneamente per leggere o conservare i valori predefiniti di checkpoint e campionamento |
| Creare ed eseguire un workflow API | `create_workflow`, `enqueue_workflow` | Controllo avanzato del grafo invece del generatore di alto livello |
| Utilizzare un workflow esistente | `get_workflow`, `enqueue_workflow` | Carica un workflow e invia il suo grafo in formato API |
| Conservare un workflow generato | `save_workflow` | Scrive nella libreria di workflow utente di ComfyUI e può sovrascrivere lo stesso nome file |
| Input image-to-image o di riferimento | `upload_image`, `generate_image` | L'input viene prima caricato, quindi richiamato tramite il suo nome file di ComfyUI |
| Ispezionare i file dei modelli installati | `list_local_models`, `model_metadata` | L'ispezione dei metadati è più costosa. L'elenco dei candidati resta ridotto |

Gli strumenti distruttivi o amministrativi (rimozione dei modelli, svuotamento della coda, riavvio, installazione di custom node, applicazione di un manifest) vengono abilitati solo per la richiesta che li necessita. Gli argomenti esatti vengono esaminati prima di consentire la chiamata.

Con **Automatic tool scope** abilitato, l'accordion rapido sotto il campo di chat consente di selezionare il profilo corrente. Un LED rosso contrassegna un sottostumento incluso, un LED grigio uno escluso. La selezione viene salvata quando il messaggio viene inviato e ripristinata dopo un ricaricamento della pagina. Fare clic su un LED da solo non la salva.

## Test di base text-to-image

Questi prompt richiedono solo `generate_image`.

Test SD 1.x con un checkpoint esatto:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="CairnMark chat workspace">

Test con un seed diverso:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="CairnMark chat workspace">

Test SDXL, con il segnaposto sostituito da un nome file installato esatto:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="CairnMark chat workspace">

Un seed esplicito rende una generazione riproducibile. Lo stesso grafo, prompt, checkpoint e seed consentono a ComfyUI di riutilizzare i propri nodi memorizzati nella cache. Un tempo di esecuzione nel terminale vicino a `0.01 seconds` è quindi un risultato memorizzato nella cache riuscito e non un errore. Un seed modificato produce un'esecuzione nuova.

## Elencare i modelli senza intasare la risposta

Questi prompt richiedono solo `list_local_models`, abilitato temporaneamente.

Candidati SDXL:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="CairnMark chat workspace">

Candidati SD 1.x:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="CairnMark chat workspace">

Candidati raggruppati:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="CairnMark chat workspace">

`list_local_models` restituisce principalmente nomi file e categorie di modelli. Un'architettura desunta da un nome file è solo un'attendibile classificazione. Per un insieme ridotto di candidati, `model_metadata` viene abilitato temporaneamente e l'assistente verifica non più di cinque nomi file esatti.

## Valori predefiniti e workflow riutilizzabili

`get_defaults` viene abilitato temporaneamente per salvare un checkpoint utilizzato frequentemente:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="CairnMark chat workspace">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="CairnMark chat workspace">


I valori espliciti in una successiva chiamata `generate_image` hanno la precedenza sui valori predefiniti salvati.

Un workflow API generato richiede `create_workflow` e `enqueue_workflow`:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Un workflow salvato richiede `get_workflow` e `enqueue_workflow`:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Gli strumenti per i workflow servono al controllo a livello di nodo. Per le normali richieste text-to-image, `generate_image` offre una sequenza di chiamate più piccola e più affidabile.

## Visualizzazione del risultato e file locali

Dopo che `generate_image` ha restituito il prompt ID, CairnMark completa i passaggi rimanenti senza che il modello esegua il polling o indovini un nome file:

1. Attende il record corrispondente nella cronologia di ComfyUI.
2. Legge il primo riferimento all'immagine generata.
3. Recupera i byte dell'immagine originale da ComfyUI.
4. Li conserva senza ridimensionarli né ridurli in una nuova codifica come copia di anteprima nella cartella `instance/preview`.

La bolla dell'assistente mostra l'anteprima con i comandi di anteprima ingrandita, ricerca inversa dell'immagine e download. L'output originale di ComfyUI resta nella propria directory di output. La chat fa riferimento alla copia di anteprima, quindi le conversazioni salvate e importate mantengono la loro associazione ai media locali.

## Risoluzione dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| Il servizio è grigio e non disponibile | Non è salvato alcun comando di avvio e l'endpoint configurato è offline. Avviare ComfyUI manualmente oppure salvare un percorso assoluto per il comando di avvio. |
| **Starting ComfyUI...** resta visibile | ComfyUI non ha risposto entro la finestra di avvio. Il relativo terminale mostra errori di avvio o di custom node. Vengono verificati l'endpoint e la porta. |
| Prompt eseguito in 0,01 secondi | La cronologia viene esaminata prima di essere considerata un errore. Con lo stesso seed fisso e lo stesso workflow, tutti i nodi possono essere memorizzati nella cache e l'output precedente viene restituito immediatamente. |
| L'assistente invia più volte la stessa generazione | Per la generazione di base viene abilitato solo `generate_image` e CairnMark viene riavviato. |
| Checkpoint non trovato | Si utilizza il nome file relativo esatto segnalato da `list_local_models`, comprese le sottocartelle e l'estensione `.safetensors`. |
| Non appare alcuna immagine | Nella cronologia di ComfyUI deve essere presente un'immagine in output recuperabile. L'output deve essere PNG, JPEG, WebP o GIF. |
| Contesto dello strumento troppo ampio | Gli strumenti di individuazione, coda, workflow, gestione dei modelli e diagnostica vengono disattivati dopo l'uso. La selezione rapida dell'ambito automatico contiene solo gli strumenti necessari per il prompt successivo. |
| La guida menziona un altro servizio | **Tool guidance template** utilizza una formulazione generica e conserva `{tools}`. Vedi l'esempio di seguito. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

Per gli interruttori globali degli strumenti, i limiti di esecuzione e il comportamento dell'ambito automatico, vedere **[Gestione degli strumenti MCP](./mcp-tools.md)**.