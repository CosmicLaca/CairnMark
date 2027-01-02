# Spazio di lavoro della chat

---

| <a href="../chat.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/chat.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/chat.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="./chat.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/chat.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/chat.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/chat.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/chat.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/chat.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/chat.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

La pagina Home è lo spazio di lavoro della chat. Contiene il selettore del modello, il system prompt, i controlli di generazione, gli allegati, le schede della chat, le conversazioni salvate, la ricerca e gli strumenti MCP.

<img src="../chat/chat-main.jpg" width="82%" alt="Pagina Home di CairnMark con lo spazio di lavoro della chat, il selettore del modello e il compositore">

## Indice

1. [Per iniziare](#1-getting-started)
2. [Controlli di generazione](#2-generation-controls)
3. [Conversazioni](#3-conversations)
4. [Risposte](#4-replies)
5. [Allegati](#5-attachments)
6. [Strumenti MCP](#6-mcp-tools)
7. [Ricerca e tag](#7-search-and-tags)
8. [Risoluzione dei problemi](#8-troubleshooting)

**Ricerca rapida**

| Argomento | Sezione |
| --- | --- |
| Selezione del modello per capacità, velocità o qualità | [1.2](#12-model-list-filters) |
| Adattatori LoRA | [1.4](#14-lora-adapters-llamacpp) |
| Decodifica speculativa | [1.5](#15-speculative-decoding-llamacpp) |
| Limitazione delle dimensioni del contesto | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Impostazioni separate per chat | [3.2](#32-per-tab-setup) |
| Confronto dei modelli su un prompt | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Rilevamento di minacce nelle risposte | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Individuazione di messaggi vecchi | [7](#7-search-and-tags) |
| Backup e trasferimento delle chat | [3.6](#36-save-load-import-and-export) |
| Controllo grammaticale di allegati di testo/Markdown | [5.2](#52-grammar-check-languagetool) |
| Limitazione degli strumenti offerti a un modello | [6](#6-mcp-tools) |

---

## 1. Per iniziare

### 1.1 Primo messaggio

Un messaggio richiede un modello abilitato. I provider e i modelli si abilitano in **[Setup models](model-setup.md)**. Il modello si sceglie in **Active model for the chat**. System prompt e impostazioni di generazione sono facoltativi. **Send** invia il messaggio.

Ogni bolla dell'assistente mostra provider, modello, tempo di risposta, conteggio dei token e il corpo della richiesta (**Show API request body**). **Use this model** riseleziona il modello della bolla se è ancora disponibile.

<img src="../chat/dialog-01.jpg" width="82%" alt="Conversazione della chat con i dettagli della risposta dell'assistente">

### 1.2 Filtri dell'elenco dei modelli

I pulsanti del provider sopra il selettore limitano l'elenco a un solo provider. La riga di icone sottostante filtra per capacità, velocità e qualità. Un'icona diventa verde quando il relativo filtro è attivo e grigia quando è disattivo.

| Filtro | Livelli | Logica |
| --- | --- | --- |
| Capacità | image, video, audio, tools, reasoning, speculative decoding | **AND**: image + speculative decoding elenca solo i modelli con entrambe |
| Velocità | cinque livelli (4.5) | **OR**: nessuna selezione o tutti e cinque selezionati disattiva il filtro |
| Qualità | faccina felice sopra 4, faccina neutra da 3 a 4, faccina triste sotto 3 (4.6) | **OR**: i modelli senza un valore di qualità vengono nascosti finché un'icona è attiva. Tutte e tre le icone elencano ogni modello con un valore di qualità. Nessuna selezione disattiva il filtro |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Elenco dei modelli filtrato per provider, icone di capacità, velocità e qualità">

Provider, capacità, velocità, qualità e ricerca per nome si combinano con **AND**. Il risultato può essere vuoto.

### 1.3 Configurazione salvata

**Save setup** memorizza il modello selezionato, il system prompt, temperature, top p, top k, min p, seed e il limite dei messaggi recenti. La finestra modale dei parametri aggiuntivi è esclusa.

<img src="../chat/chat-setup.jpg" width="30%" alt="Pulsante Save setup e valori del modulo salvati">

### 1.4 Adattatori LoRA (llama.cpp)

**LoRA setup**, sotto il selettore del modello, gestisce gli adattatori LoRA del modello llama.cpp selezionato.

<img src="../chat/chat-lora.jpg" width="40%" alt="Controlli della chat: streaming, reasoning, contesto e opzioni di compattazione">

| Azione | Effetto |
| --- | --- |
| Open | Verifica se il modello fornisce dati LoRA. Senza dati LoRA la finestra modale mostra un messaggio. |
| Load | Applica le impostazioni LoRA salvate del modello. Senza impostazioni salvate, vengono elencati gli adattatori attualmente caricati in llama.cpp. |
| Reload LoRA list | Rilegge l'elenco degli adattatori da llama.cpp e sostituisce l'elenco nella finestra modale. |
| Riga dell'adattatore | Interruttore On/Off e `scale` (passo `0.1`). Off imposta scale `0` e disabilita il campo. On abilita il campo con scale `1` come valore predefinito. |
| Save LoRA setting | Memorizza gli interruttori e gli scale per modello. |

Una richiesta della chat include le impostazioni LoRA quando il modello ha LoRA abilitato e esistono impostazioni salvate. Gli adattatori abilitati usano il loro scale salvato, quelli disabilitati usano `0`.

Una risposta mostra un'icona LoRA accanto all'icona del corpo della richiesta quando uno scale utilizzato è superiore a `0`. Il tooltip elenca nomi e scale. Il riquadro LoRA setup mostra la stessa icona quando esistono impostazioni salvate.

### 1.5 Decodifica speculativa (llama.cpp)

La decodifica speculativa accelera la generazione. Un meccanismo draft propone diversi token e il modello principale mantiene quelli accettati. CairnMark riconosce la speculazione **MTP** configurata (incluso MTP integrato), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** e **n-gram**. Tutti i meccanismi condividono un'unica icona di capacità. Il relativo tooltip indica il meccanismo rilevato.

L'apertura di **Set more parameters** per un modello llama.cpp locale rileva e salva il relativo supporto alla decodifica speculativa. Il risultato salvato, incluse le voci "unsupported", viene riutilizzato alle aperture successive. Dopo una modifica della configurazione di avvio di llama.cpp, **Delete from local DB** seguito dalla riapertura della finestra modale ripete il rilevamento.

<img src="../chat/model-params.jpg" width="80%" alt="Controlli della chat: streaming, reasoning, contesto e opzioni di compattazione">

L'icona appare accanto ai modelli supportati, nell'intestazione **Additional model parameters** e come filtro sotto il selettore del modello della chat. Il filtro elenca solo i modelli con supporto rilevato. L'icona indica che il modello caricato è configurato per la speculazione. Non indica che una determinata risposta ha accettato token draft.

Una bolla dell'assistente mostra l'icona quando la sua risposta ha usato la speculazione. Il tooltip fornisce il nome del meccanismo e i dettagli riportati da llama.cpp: numero di token draft, numero di token accettati e percentuale di accettazione.

Alcuni modelli draft funzionano solo con un particolare modello base o LoRA. Sono compatibili solo le combinazioni documentate. Un LoRA abbinato e MTP vengono caricati nello stesso preset llama.cpp, con lo scale LoRA consigliato. Il modello draft è fisso all'avvio dell'istanza del modello. Gli scale LoRA possono cambiare per ogni richiesta.

llama.cpp può individuare automaticamente un sidecar `mtp-*.gguf` memorizzato accanto al modello principale, anche quando il preset attivo non lo nomina. Configurazioni speculative e non speculative separate richiedono che i sidecar siano memorizzati fuori dalla directory del modello principale e referenziati solo dal preset speculativo. La speculazione non può essere disattivata in modo affidabile per una singola richiesta. Un'esecuzione garantita non speculativa richiede una configurazione llama.cpp avviata senza il meccanismo draft.

### 1.6 Contesto e parametri per preset llama.cpp

Le dimensioni del contesto di un modello llama.cpp dipendono dal preset di avvio attivo (impostazioni di memoria, GPU, cache o speculative). CairnMark salva il contesto e i parametri del modello separatamente per ogni preset.

**Set more parameters** legge e salva le dimensioni del contesto correnti e i parametri del modello locale selezionato. L'etichetta del modello mostra il contesto salvato per il preset attivo. L'icona informativa accanto all'id del preset mostra i dettagli del preset.

Un preset diverso conta come una configurazione diversa. Il misuratore del contesto mostra quindi un contesto sconosciuto e l'indicatore di **Set more parameters** diventa rosso finché i parametri non vengono letti di nuovo per quel preset.

Nell'elenco dei modelli della chat, un punto rosso e uno sfondo caldo contrassegnano i modelli i cui parametri non sono letti per il preset corrente. Il contrassegno scompare dopo la lettura.

Un modello che llama.cpp non può caricare con il preset corrente è contrassegnato come non disponibile nell'elenco dei modelli. Il piccolo pulsante di sblocco accanto al modello rimuove il contrassegno. I parametri vengono quindi letti di nuovo.

---

## 2. Controlli di generazione

<img src="../chat/chat-controls.jpg" width="80%" alt="Controlli della chat: streaming, reasoning, contesto e opzioni di compattazione">

### 2.1 Streaming, cache, pesi, rilevamento di minacce e interruzione

| Controllo | Effetto |
| --- | --- |
| **Stream responses** | Rende l'output in Markdown durante la generazione. Off: una bolla di caricamento mostra l'avanzamento dei caratteri. Salvato all'invio. |
| **Cache** | Caching del prompt. On: la parte iniziale immutata della conversazione viene riutilizzata, quindi i messaggi successivi iniziano di solito più velocemente. Off: ogni richiesta viene elaborata da zero, il che produce tempi comparabili. |
| **Weights** | Dà priorità alla richiesta corrente e al contesto più recente rispetto ai turni precedenti. Rilevante per le chat con diverse richieste utente. Off (predefinito): la cronologia viene inviata senza pesi. L'impostazione globale viene salvata all'invio. |
| **Thr. Det.** | Rilevamento di minacce e malware nascosti nelle risposte del modello. Attivo per impostazione predefinita. Off restituisce risposte non filtrate, per esempio per la ricerca sulla sicurezza. |
| **Abort** | Interrompe la richiesta attiva e rimuove l'ultimo messaggio senza risposta. I messaggi dell'assistente completati restano. |

L'interruttore rosso **Thr. Det.** si trova accanto a **Cache**, separato dagli altri controlli da una linea verticale. La sua impostazione viene salvata per modello su **Send**. Modificare l'interruttore senza inviare non lo salva. La selezione di un altro modello carica l'impostazione salvata di quel modello, oppure **On** se non esiste.

L'impostazione salvata si applica al modello in tutto CairnMark: chat, creazione di benchmark, esecuzioni di benchmark e altri flussi di lavoro con risposte del modello. Le pagine prive dell'interruttore mostrano un badge a forma di scudo vicino al selettore del modello. Uno scudo con la spunta significa che il rilevamento è attivo, uno scudo barrato significa che è disattivo. Il rilevamento riduce il rischio derivante da contenuti sospetti nelle risposte. Non identifica ogni risposta malevola.

### 2.2 Reasoning

Per i modelli llama.cpp che supportano lo sforzo di reasoning, un interruttore **Reasoning** appare accanto a **Stream responses**. On: è selezionabile un livello offerto dal modello (per esempio **low**, **medium**, **xhigh**). Off: il thinking è disabilitato per la richiesta. L'interruttore è off dopo ogni ricaricamento della pagina.

Lo sforzo di reasoning controlla il thinking nascosto. La lunghezza della risposta si limita con un parametro di token massimi.

### 2.3 Contesto e compattazione

Il misuratore del contesto stima i token di input e di output rispetto alle dimensioni del contesto del modello. Per un modello llama.cpp locale, le dimensioni sono salvate per preset di avvio (1.6).

- **Prev. messages** mantiene il numero indicato di coppie utente/assistente recenti. **Send all previous** rimuove il limite.
- **Compact** riassume la conversazione con il modello. Il riassunto diventa il nuovo punto di partenza. La compattazione automatica viene eseguita a una percentuale scelta quando le dimensioni del contesto sono note. I prompt si modificano in `System-prompts/compress_system.md` e `compress_user.md`.
- L'icona del cestino su una bolla di riassunto elimina il riassunto. I messaggi precedenti tornano a essere contesto attivo e entrambi i misuratori vengono ricalcolati con il valore corrente di **Prev. messages**.

---

## 3. Conversazioni

### 3.1 Schede della chat

Ogni scheda è una conversazione indipendente con i propri messaggi, il proprio misuratore del contesto e il proprio elenco di allegati.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Schede della chat sopra la conversazione con il pulsante per aggiungere una scheda">

- **+** crea una scheda vuota (`Chat 1`, `Chat 2`, …). Possono essere aperte fino a 10 schede.
- Il doppio clic su un titolo rinomina la scheda. `Enter` o un clic altrove salva.
- Le schede e le loro conversazioni sopravvivono a un ricaricamento. Una scheda senza messaggi viene scartata. Viene mostrata una scheda vuota quando nessuna scheda contiene messaggi.
- La prima scheda non può essere chiusa. **×** sulle altre schede elimina la scheda e i suoi messaggi. **Clear chat** fa lo stesso per la scheda attiva.

La ricerca (7), l'accordion degli allegati (5.3), i valori del contesto e le azioni sulla chat salvata (3.6) si applicano alla scheda attiva.

### 3.2 Configurazione per scheda

L'icona dell'ingranaggio a sinistra dell'intestazione di una scheda apre **[tab name] tab related settings**.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Messaggio utente con le icone Copy, Re-use e Answer again">

- **Enable tab setup:** on, la scheda usa la propria configurazione. Off, la scheda usa la configurazione globale **Chat setup** nella barra laterale destra.
- La configurazione della scheda contiene modello, LoRA (on/off e scale, dalle impostazioni LoRA salvate del modello), system prompt, parametri di generazione e parametri aggiuntivi del modello.
- **Prev. messages** / **Send all previous messages** sovrascrivono l'impostazione globale della cronologia per la scheda. I controlli globali della cronologia sono bloccati finché la configurazione della scheda è attiva. Il contatore del contesto usa il valore della scheda.
- **Weights** in **Generation parameters** sovrascrive l'interruttore globale **Weights** finché la configurazione della scheda è abilitata.
- **Set more parameters** parte dai parametri globali salvati del modello. **Set** salva i valori locali della scheda, **Unset** li cancella. I parametri globali restano invariati.
- **Save setup** memorizza la configurazione con la scheda. L'eliminazione della scheda elimina anche la sua configurazione.

### 3.3 Azioni sui messaggi

I messaggi utente hanno cinque icone:

- **Copy** copia il testo negli appunti.
- **Re-use** riporta il messaggio nella casella dei messaggi per la modifica e il reinvio.
- **Answer again** reinvia il messaggio con il modello e le impostazioni correnti e aggiunge la risposta come scheda di risposta (3.4).
- **Edit** apre il testo della richiesta in un editor inline. **Resend** invia il testo modificato con il modello e le impostazioni correnti e sostituisce la risposta attiva per quella richiesta. **Cancel** chiude l'editor senza modificare la richiesta né la risposta. Se la richiesta modificata non può ricevere una risposta, la richiesta originale resta invariata.
- **Delete** rimuove la richiesta e tutte le risposte dell'assistente correlate dalla chat. Se la richiesta ha più schede di risposta, tutte vengono rimosse insieme. L'eliminazione di una richiesta reimposta anche la selezione di **Saved conversations** sul valore predefinito.

<img src="../chat/chat-icons.jpg" width="90%" alt="Messaggio utente con le icone Copy, Re-use e Answer again">

Il passaggio del puntatore su **Answer again** mostra un'anteprima del contesto. Entrambi i misuratori mostrano i valori della richiesta che verrebbe inviata: cronologia precedente a quel messaggio, ultimo riassunto di compattazione, **Prev. messages** (2.3), nessuna coppia con 👎 (3.5), nessuna scheda di risposta non selezionata. Allontanando il puntatore si ripristinano i valori correnti.

Quando una richiesta modificata viene reinviata, la risposta viene aggiornata nella risposta attiva e la selezione di **Saved conversations** torna al valore predefinito.

Le bolle dell'assistente hanno **Raw** (risposta non formattata) e **Copy**.

Le scorciatoie, elencate sopra la casella dei messaggi: `Enter` invia, `Shift+Enter` aggiunge una nuova riga, `↑` modifica l'ultimo messaggio.

### 3.4 Schede di risposta

Ogni **Answer again** aggiunge una scheda **Response n** sotto il messaggio, fino a 10 per richiesta.

<img src="../chat/chat-responses.jpg" width="90%" alt="Schede di risposta sotto un messaggio utente">

- Un clic su una scheda cambia la risposta. Il tooltip indica il modello.
- L'ultima scheda su cui si è fatto clic è quella predefinita della richiesta e resta attiva dopo un ricaricamento.
- Una richiesta successiva invia solo la risposta predefinita di ogni messaggio precedente (la prima se non ne è stata scelta alcuna), entro il limite di **Prev. messages** (2.3).
- Quando esiste più di una risposta, ogni bolla di risposta mostra una piccola icona del cestino nell'angolo in alto a destra. Elimina solo quella risposta. Se l'eliminazione lascia una sola risposta, quella risposta residua resta e la sua icona di eliminazione viene nascosta; l'ultima risposta residua può essere rimossa solo con l'icona di eliminazione della richiesta utente.
- **Answer again** riutilizza gli allegati originali e scarta i tipi che il modello selezionato non può gestire (image, audio, video).

### 3.5 Feedback sulla cronologia

Ogni risposta dell'assistente ha due pollici all'estremità destra della riga inferiore, accanto all'icona del tag **#** (7.3):

- **👍 Use in history** (predefinito) mantiene la risposta nella cronologia e nel calcolo del contesto.
- **👎 Exclude from history** rimuove la risposta e il suo messaggio utente dalla cronologia inviata al modello e dai misuratori del contesto.

<img src="../chat/chat-history.jpg" width="90%" alt="Riga sotto una risposta con Raw, Copy, stelle di valutazione e pollici per la cronologia">

Un pollice può essere cambiato in qualsiasi momento. Il pollice attivo è blu, quello inattivo è grigio. I misuratori si aggiornano immediatamente.

### 3.6 Salvataggio, caricamento, importazione ed esportazione

Tutte le azioni si applicano alla scheda attiva.

| Azione | Effetto |
| --- | --- |
| **Save chat** | Memorizza una copia con un nome. Il titolo della scheda è il nome predefinito. |
| **Load** | Carica la chat salvata selezionata nella scheda e rinomina la scheda. |
| **Replace** | Sostituisce la chat salvata selezionata con la conversazione della scheda. |
| **Delete** | Rimuove la chat salvata selezionata e svuota la scheda. |
| **Export** | Scrive un file JSON pronto per l'importazione in `Exported-chat/`. |
| **Import** | Valida un file esportato, quindi sostituisce la cronologia della scheda. |

Le bolle di errore, gli screenshot dei link (4.8) e le schede dei documenti (4.9) persistono attraverso ricaricamento, caricamento, esportazione e importazione.

Il file `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` è un esempio per **Import**.

<img src="../chat/chat-controls.jpg" width="70%" alt="Pulsanti Save chat, Load, Replace, Delete, Export e Import">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Selezione della chat salvata e finestra di dialogo di importazione o esportazione">

---

## 4. Risposte

### 4.1 Codice, HTML e SVG

Le risposte rendono il Markdown con blocchi di codice con evidenziazione della sintassi.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Intestazione del blocco di codice con etichetta della lingua, Copy, Save e freccia dell'accordion">

| Blocco | Controllo | Effetto |
| --- | --- | --- |
| Tutto il codice | **Copy** | Copia il codice. |
| Tutto il codice | **Save** | Apre la finestra di dialogo di salvataggio del sistema e memorizza solo il codice, con un'estensione corrispondente alla lingua. |
| Tutto il codice | Freccia dell'accordion | Riduce o espande il sorgente. I blocchi iniziano ridotti a 400 px con una barra di scorrimento verticale. |
| HTML | **Show** / **Code** | Alterna tra un'anteprima sanificata in un frame sandbox e il sorgente. |
| HTML | Icona del globo | Apre l'HTML grezzo in una nuova scheda del browser. |
| HTML | Icona immagine (**Preview HTML**) | Mostra l'intera pagina come anteprima fluttuante al passaggio del puntatore. Un clic apre la finestra di dialogo di salvataggio per un JPEG della pagina. |
| SVG (` ```svg `) | **Show** / **Code** | Alterna tra l'immagine vettoriale renderizzata e il sorgente. |

Un'anteprima HTML o SVG renderizzata mantiene la sua altezza completa. La freccia dell'accordion è disabilitata finché non si mostra di nuovo **Code**.

<img src="../chat/html-preview.jpg" width="90%" alt="Blocco di codice HTML con i controlli Show, Save, Copy, open-in-new-tab e Preview HTML e un'anteprima fluttuante della pagina">

<img src="../chat/chat-code02.jpg" width="90%" alt="Risposta HTML mostrata come anteprima renderizzata nella bolla della chat">

<img src="../chat/chat-code01.jpg" width="90%" alt="Risposta HTML mostrata come codice sorgente evidenziato nella bolla della chat">

### 4.2 Esportazione della tabella

Le tabelle Markdown renderizzate hanno un footer di esportazione. Ogni icona esporta solo quella tabella:

| Icona | Output |
| --- | --- |
| **PDF** | PDF A4 in verticale |
| **DOC** | RTF compatibile con Word (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Tabella Markdown (`.md`) |

Ogni icona apre la finestra di dialogo di salvataggio standard, oppure un download del browser quando la finestra di dialogo non è disponibile. L'esportazione PDF richiede il pacchetto Python `fpdf2`.

### 4.3 Esportazione della risposta

Il footer della risposta dell'assistente ha quattro icone di esportazione, a sinistra di **Use history** / **Exclude history**:

| Icona | Output |
| --- | --- |
| **TXT** | Testo semplice leggibile (`.txt`, markup rimosso) |
| **MD** | Markdown originale (`.md`) |
| **PDF** | PDF A4 in verticale (`.pdf`) |
| **RTF** | RTF compatibile con Word (`.rtf`) |

Ogni icona apre la finestra di dialogo di salvataggio standard, oppure un download del browser quando la finestra di dialogo non è disponibile. Il nome del file è quello della scheda di chat attiva. Le esportazioni PDF e RTF mantengono titoli, elenchi, citazioni e blocchi di codice senza tag Markdown/HTML. L'esportazione PDF richiede il pacchetto Python `fpdf2`.

### 4.4 Dettagli della risposta

- Una richiesta non riuscita aggiunge una bolla di errore rossa con gli stessi dettagli di una risposta riuscita: provider, modello, system prompt, corpo della richiesta, tempo.
- Un'icona a forma di strumento accanto a **Show API request body** contrassegna le risposte che hanno usato strumenti MCP. Il tooltip elenca gli strumenti chiamati nella forma `provider::tool`.
- Un'icona di decodifica speculativa contrassegna le risposte che hanno usato un meccanismo draft supportato. Il tooltip mostra il relativo tipo e i dettagli disponibili su token draft, token accettati e accettazione.

Due linee sottili nell'intestazione della bolla mostrano:

- **Linea superiore:** token di input + output dello scambio rispetto alle dimensioni massime del contesto del modello. Il colore passa dal verde, attraverso il blu e l'arancione, al rosso man mano che la linea si riempie.
- **Linea inferiore:** velocità della risposta rispetto alla velocità abituale del suo modello (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Intestazione della bolla dell'assistente con le linee del misuratore di contesto e velocità e l'icona dello strumento">

Un tooltip su ciascuna linea fornisce i valori esatti. La linea del contesto è grigia quando le dimensioni del contesto sono sconosciute. **Set more parameters** legge le dimensioni da un modello locale.

### 4.5 Velocità

La velocità è espressa in token di output al secondo. Le risposte non riuscite, le risposte con meno di 30 token di output e le risposte che hanno usato strumenti MCP sono escluse.

**Tachimetro del modello.** Un tachimetro appare accanto al nome del modello nelle bolle dell'assistente e nei menu a discesa dei modelli.

- Velocità del modello = token di output totali / tempo di risposta totale.
- Un modello è idoneo a partire da 1.000 token di output totali. I livelli appaiono quando almeno tre modelli sono idonei. Prima di allora, il tooltip mostra solo i token/s.
- Il livello confronta il modello con la velocità mediana dei modelli idonei:

| Livello | Velocità rispetto alla mediana |
| --- | --- |
| Molto veloce | 2,0× o superiore |
| Veloce | da 1,3× a meno di 2,0× |
| Media | da 0,77× a meno di 1,3× |
| Lenta | da 0,5× a meno di 0,77× |
| Molto lenta | inferiore a 0,5× |

Il tooltip mostra i token/s, il rapporto con la mediana e il numero di risposte. I livelli variano finché non vengono misurate più risposte. Il filtro di velocità dell'elenco dei modelli (1.2) usa questi livelli.

<img src="../chat/speedomaters.jpg" width="50%" alt="Icone del tachimetro che mostrano i livelli di velocità relativa dei modelli">

**Linea della velocità della risposta.** La linea inferiore dell'intestazione confronta una singola risposta con la velocità abituale del suo modello (i totali del modello senza quella risposta):

| Velocità della risposta rispetto all'abituale | Riempimento della linea |
| --- | --- |
| 0,25× | vuoto |
| 0,5× | 25% |
| 1× | 50% |
| 2× | 75% |
| 4× o più | 100% |

Se il modello ha meno di 1.000 token di output senza la risposta, il riferimento è la mediana dei modelli idonei. Il tooltip mostra i token/s, il rapporto, il riferimento e i token e il tempo della risposta. Dopo un cambio di modello può aggiungere "Includes model load."

### 4.6 Qualità del modello

Ogni risposta dell'assistente, tranne una non riuscita, ha una valutazione a cinque stelle nella riga inferiore. **Raw** e **Copy** sono a sinistra, i pollici per la cronologia e l'icona del tag **#** a destra.

- Le stelle sono grigie e diventano blu al passaggio del puntatore. I valori vanno da 0,5 a 5 a passi di 0,5.
- Un clic salva la valutazione. Un clic sulla stessa valutazione la cancella.

<img src="../chat/qualitymeters.jpg" width="50%" alt="Icone del tachimetro che mostrano i livelli di velocità relativa dei modelli">

Un anello di qualità appare accanto al tachimetro quando un modello ha almeno 3 valutazioni. Si riempie in proporzione al punteggio e mostra il punteggio arrotondato al centro.

- **Punteggio:** media ponderata. Ogni modello conta come se avesse tre valutazioni aggiuntive di 3,5, quindi una singola valutazione non decide tra il migliore e il peggiore. Le valutazioni reali prevalegono su quelle aggiuntive man mano che si accumulano.
- **Filtro:** l'elenco dei modelli usa tre faccine sorridenti: sopra 4, da 3 a 4, sotto 3 (1.2).
- **Totali:** le valutazioni restano nei totali del modello anche dopo l'eliminazione di una chat. L'importazione di una chat non aggiunge di nuovo le sue valutazioni.

### 4.7 Immagini, audio e video nelle risposte

- **Immagini:** gli URL di immagini pubbliche diretti vengono mostrati come anteprime e mantengono il loro link (limite di download di 25 MB). Le destinazioni in reti private e i siti che richiedono un login, un CAPTCHA, l'autorizzazione a hotlink o un token in scadenza restano link ordinari.
- **Audio e video:** gli URL audio diretti diventano reader compatti. Gli URL di visualizzazione di YouTube e Vimeo supportati diventano player video. Le pagine di ricerca e gli host non supportati restano link.
- **Ricerca inversa:** le anteprime delle immagini caricate offrono **Google Lens**, **TinEye** e **Yandex**. Per le immagini caricate, CairnMark apre la pagina di caricamento del provider e l'immagine viene inviata lì. Per le immagini esterne pubbliche, CairnMark passa l'URL dell'immagine al provider.

<img src="../chat/embedd-images.jpg" width="80%" alt="Anteprima di un'immagine in una risposta con i pulsanti di download e ricerca inversa">

### 4.8 Screenshot dei link a pagine web

Il passaggio del puntatore su un link HTTP/HTTPS pubblico può mostrare uno screenshot alto 320 pixel. CairnMark cattura fino a cinque pagine distinte per risposta. Vengono saltate le pagine che non restituiscono HTTP 200, che non sono destinazioni pubbliche sicure o che si caricano troppo lentamente.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Anteprima dello screenshot mostrata al passaggio del puntatore su un link a una pagina web">

Un clic destro sull'icona dello strumento della chat attiva o disattiva **Capture webpage preview** e ne imposta il timeout (1–30 secondi, predefinito on e 2 secondi). Le altre opzioni di quella finestra di dialogo sono descritte in **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.9 Documenti generati

Un documento creato da uno strumento MCP in `Generated-documents/` appare nella risposta come una scheda con il nome del file e un'azione di download. Il contenuto e le schede sono mostrati sopra un separatore, **Raw** e **Copy** sotto di esso.

Il passaggio del puntatore su una scheda, o su un documento nell'accordion degli allegati (5.3), apre un'anteprima fluttuante di un massimo di 480 × 600 pixel. Il puntatore entra nel pannello per scorrere. L'anteprima si chiude quando il puntatore abbandona sia il nome sia il pannello.

- **PDF** viene visualizzato direttamente.
- **DOCX, ODT, testo, Markdown, JSON e CSV** vengono visualizzati come una semplice vista HTML con titoli, formattazione del testo, elenchi e tabelle.

Le anteprime funzionano senza LibreOffice. L'originale scaricato fornisce la paginazione esatta, i media integrati, stili avanzati e formati legacy come `.doc`.

---

## 5. Allegati

### 5.1 Allegare file

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Pulsante di allegato nel compositore della chat">

I file supportati vengono controllati prima di essere inviati a un provider.

| Tipo | Gestione |
| --- | --- |
| Immagini | Ridimensionate per la richiesta. Può essere mantenuta un'anteprima locale. |
| Video | Convertito al FPS selezionato. L'analisi audio facoltativa viene inviata come seconda richiesta. |
| Audio | Convertito in un formato compatibile con il provider. |
| Documenti | Inviati come testo estratto. Senza un endpoint MinerU configurato, sono disponibili solo i file `.txt`, `.md` e `.json`. Quando un endpoint MinerU è configurato, un controllo di disponibilità abilita i tipi di documenti binari supportati; se l'endpoint non è disponibile, la selezione ripiega su `.txt`, `.md` e `.json`. Fare clic destro sull'icona del documento o della cartella per aprire le impostazioni di MinerU. |

La conversione di audio e video richiede `ffmpeg` nel `PATH`.

Gli interruttori delle preferenze multimediali sono salvati separatamente. L'annullamento della finestra modale dei parametri scarta i suoi campi temporanei. Il salvataggio li mantiene finché la pagina non viene ricaricata.

**Immagine**

<img src="../chat/media-01.jpg" width="70%" alt="Immagine allegata a un messaggio della chat">
<img src="../chat/media-01a.jpg" width="70%" alt="Analisi del modello dell'immagine allegata">

**Video**

<img src="../chat/media-02.jpg" width="70%" alt="Video allegato con impostazione FPS">
<img src="../chat/media-02a.jpg" width="70%" alt="Analisi del modello del video allegato">

**Audio**

<img src="../chat/media-03.jpg" width="70%" alt="File audio allegato a un messaggio della chat">
<img src="../chat/media-03a.jpg" width="70%" alt="Analisi del modello dell'audio allegato">

### 5.2 Controllo grammaticale (LanguageTool)

Un selettore **Grammar check** appare vicino ai controlli degli allegati quando è allegato un file `.txt` o `.md` e l'endpoint LanguageTool configurato è raggiungibile.

- **None** (predefinito): nessun controllo grammaticale.
- **Auto**: rileva la lingua automaticamente.
- **Level**: abilita un controllo più rigoroso (`picky`). Il controllo normale, quello predefinito, di solito è adatto ai testi tecnici.

Il pulsante dell'ingranaggio apre **LanguageTool settings**:

- **API access**: **Endpoint URL** (obbligatorio). **Username** e **Access token** sono facoltativi e si applicano a un account ufficiale dell'API LanguageTool. Le impostazioni salvate vengono usate per i controlli grammaticali successivi.
- **Request parameters**: controlli facoltativi come **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** e **Dictionary**. Per i manuali tecnici, disattivare `TYPOS` riduce i falsi positivi su nomi di prodotto e termini simili a codice.

<img src="../chat/language-tool02.jpg" width="50%" alt="Language tool">

Con una lingua diversa da **None** selezionata, il file di testo/Markdown allegato viene controllato prima dell'invio. Il testo corretto viene usato per la richiesta. Il file corretto viene salvato e offerto come documento scaricabile nella risposta.

### 5.3 Accordion degli allegati della chat

Una riga **Chat attachments** ridotta appare sopra la conversazione quando la scheda attiva contiene file o link. Elenca **Images**, **Audios**, **Videos**, **Documents** e **External links**.

- Gli elementi locali mostrano il nome del file e un'azione di download.
- Il passaggio del puntatore sul nome di un file immagine mostra un'anteprima fluttuante.
- Un file spostato o eliminato mantiene il suo nome con un avviso **Missing**.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Accordion degli allegati della chat con immagini, documenti e link">

L'eliminazione o lo svuotamento di una scheda rimuove solo le copie di anteprima che nessun'altra scheda o chat salvata utilizza. I file in `Generated-documents/` non vengono mai eliminati con una chat. La cartella viene gestita manualmente.

### 5.4 Batch di cartelle

L'icona della cartella accanto a **Upload document** seleziona una cartella per l'elaborazione in batch. Il clic sinistro avvia la selezione della cartella. Quando un endpoint MinerU è configurato, viene usato lo stesso controllo di disponibilità dell'upload dei documenti: con MinerU online, vengono contati i tipi di documento supportati; se non disponibile, vengono contati solo i file `.txt`, `.md` e `.json`. Senza un endpoint MinerU configurato, vengono contati solo i file `.txt`, `.md` e `.json`. Vengono inclusi solo i file nella cartella selezionata; le sottocartelle vengono ignorate.

Quando vengono trovati file supportati, appare un riquadro della cartella con il nome della cartella e `X files / N selected`. La freccia verso l'alto apre l'elenco dei file supportati. I file possono essere selezionati o deselezionati singolarmente; quando sono elencati più di 3 file, un interruttore **All files** seleziona o deseleziona tutti.

Su **Send**, i file selezionati vengono elaborati uno alla volta con lo stesso prompt e la stessa configurazione. L'avanzamento è mostrato sopra il campo di input come `Processing: filename size 1/N`, con **Abort** per interrompere il batch. I file basati su testo vengono inviati come testo estratto. I file binari compatibili vengono elaborati tramite MinerU prima della richiesta quando MinerU è disponibile, come per l'upload di un singolo documento. Il riquadro della cartella viene rimosso al termine del batch.

---

## 6. Strumenti MCP

Il pulsante degli strumenti appare per i modelli che supportano le chiamate a strumenti. Con **Automatic tool scope** attivo, una barra rapida accanto al pulsante elenca ciascun servizio abilitato. Un servizio apre il proprio elenco di strumenti. I singoli strumenti si attivano (LED rosso) o disattivano (LED grigio) per la richiesta successiva. Solo gli strumenti selezionati vengono inviati al modello, il che mantiene piccole le definizioni degli strumenti.

<img src="../tools/tool-connect.jpg" width="35%" alt="Pulsante degli strumenti della chat per collegare gli strumenti MCP">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Barra rapida degli strumenti sotto la casella dei messaggi con LED dei servizi e un menu a discesa degli strumenti">

- **[Gestione degli strumenti MCP](mcp-tools.md)**: interruttori, stato e policy globale
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: la barra rapida in dettaglio
- **[Configurazione di SearXNG locale](tool-setup.md)**
- **[Esempi con Weather, Stock, AntV Chart e LibreOffice](mcp-tools-examples.md)**

---

## 7. Ricerca e tag

La barra di ricerca sopra le schede della chat cerca nella scheda attiva. **Word search** confronta il testo digitato. **Semantic search** confronta il significato dei tag di risposta.

<img src="../chat/searchbar.jpg" width="90%" alt="Barra di ricerca con interruttore di semantic search, interruttori Body, tags, user, case e match, e contatore dei risultati">

### 7.1 Ricerca in una chat

1. **Search** o `Enter` esegue la query. La ricerca non viene eseguita durante la digitazione.
2. **▲** e **▼** (che mostrano la posizione, per esempio 3/5), oppure `Enter` e `Shift+Enter`, si muovono tra le corrispondenze.
3. `Escape` o la cancellazione del campo di input ripristina la chat completa. Finché una ricerca è attiva, le coppie utente/assistente senza una corrispondenza vengono nascoste.

Sintassi della ricerca per parole: i termini semplici devono corrispondere tutti (AND), `-term` esclude, `"phrase"` corrisponde esattamente. Le corrispondenze vengono evidenziate. La ricerca non è disponibile quando la query è vuota o quando **Body**, **#Tags** e **User** sono tutti disattivi.

| Controllo | Effetto |
| --- | --- |
| Interruttore **Semantic search** | On: trova le risposte in base al significato dei loro tag. Off: ricerca per parole. Disabilitato quando la chat attiva non ha embedding dei tag. Quando esistono embedding, viene ripristinato l'ultimo stato. |
| **Body** | Cerca nel testo delle risposte dell'assistente. |
| **#Tags** | Cerca nei tag di risposta salvati. Disabilitato quando la chat attiva non ha tag salvati. Quando esistono tag, viene ripristinato l'ultimo stato. |
| **User** | Include i messaggi dell'utente stesso (solo parole e frasi). |
| **C. Sens.** | Corrispondenza sensibile alle maiuscole. |
| **Match** | Corrispondenza a parola intera. |
| **▲ ▼** e contatore | Corrispondenza precedente o successiva e la posizione tra tutte le corrispondenze. |
| Pulsante dell'ingranaggio | Apre **Tag and search settings** (7.2). |

La ricerca semantica confronta la query con i tag di ogni risposta dell'assistente, quindi una risposta può corrispondere con parole diverse. Cerca solo nei tag. Le risposte prive di un embedding utilizzabile generano un avviso (per esempio "Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used") e vengono cercate per parole nel testo. La generazione dei tag o la rigenerazione dell'embedding (7.3) le include.

<img src="../chat/search-results.jpg" width="90%" alt="Risultati della ricerca con le coppie di messaggi non corrispondenti nascoste e un contatore di corrispondenze">

### 7.2 Impostazioni di tag e ricerca

Il pulsante dell'ingranaggio a destra della barra di ricerca apre **Tag and search settings**. **Save settings** salva e chiude la finestra di dialogo.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Finestra di dialogo Tag and search settings con opzioni di generazione dei tag e degli embedding">

La ricerca semantica richiede tre passaggi:

1. Attivare **Auto-generate tags** e selezionare un **Tag model**.
2. Attivare **Enable embeddings** e selezionare un **Embedding model**.
3. Selezionare **Save settings**.

Le nuove risposte ricevono quindi tag ed embedding automaticamente. Le risposte esistenti li ricevono tramite l'icona del tag (7.3).

**Generazione dei tag**

| Impostazione | Effetto |
| --- | --- |
| **Auto-generate tags** | Crea i tag dopo ogni nuova risposta dell'assistente. Richiede un modello per i tag. Off: i tag vengono creati solo su richiesta (7.3). |
| **Tag model** | Il modello che scrive i tag. È utilizzabile qualsiasi modello di chat presente nell'elenco. Un modello piccolo e veloce è sufficiente. |
| **Set tag generation parameters** | Parametri solo per la generazione dei tag. llama.cpp elenca tutti i parametri riportati dal server. Gli altri provider mostrano temperature, top p, top k, min p e max tokens. La generazione dei tag viene eseguita senza reasoning, streaming o strumenti MCP, e con il caching del prompt attivo. |
| **Tag generation prompt** | Istruzioni inviate al modello per i tag. Quello predefinito richiede da 3 a 30 parole chiave concise e normalizzate nel formato `keyword1; keyword2; keyword3;`. |

**Embedding e ricerca semantica**

| Impostazione | Effetto |
| --- | --- |
| **Enable embeddings** | Genera e memorizza gli embedding per i tag di risposta. Resta disattivato finché non viene selezionato un modello di embedding. |
| **Embedding model** | Elenca i modelli nella cartella `embedding/`. La cartella viene gestita manualmente. Un modello piccolo come Qwen3-Embedding-0.6B è sufficiente. |
| **Similarity threshold** | Punteggio minimo (da 0 a 1) per una corrispondenza semantica. Valori più alti restituiscono meno corrispondenze ma più vicine. |
| **Max semantic results** | Limite delle corrispondenze semantiche (da 1 a 100). |
| **Normalize embeddings** | Normalizza i vettori prima del confronto. |

### 7.3 Tag di risposta

Le risposte dell'assistente mostrano un'icona del tag **#** accanto ai pollici per la cronologia. L'icona cambia in base allo stato dei tag e dell'embedding della risposta.

- **Clic sinistro** genera i tag per la risposta. Un spinner mostra l'avanzamento.
- **Clic destro** apre **Response tags**:

| Azione | Effetto |
| --- | --- |
| Elenco dei tag | Modifica manuale dei tag. |
| **Generate tags** | Mostra i nuovi tag solo come anteprima. |
| **Save tags** | Li salva, chiude la finestra di dialogo e crea l'embedding quando gli embedding sono abilitati. |
| **Regenerate embedding** | Ricostruisce l'embedding dai tag salvati con le impostazioni correnti di embedding. Richiede tag salvati. |
| **Delete tags** | Rimuove i tag e l'embedding. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Finestra di dialogo Response tags con elenco dei tag e i pulsanti Generate tags, Regenerate embedding, Save tags e Delete tags">

I tag sono parole chiave normalizzate separate da un punto e virgola e uno spazio, per esempio `python; async-io; error-handling;`. I tag salvati servono per entrambe le ricerche: i loro embedding alimentano la ricerca semantica e il testo dei tag viene cercato per parola chiave quando **#Tags** è attivo (7.1).

---

## 8. Risoluzione dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| Il misuratore del contesto non ha un valore massimo | Le dimensioni del contesto sono sconosciute. **Set more parameters** del modello locale le legge. Per llama.cpp, i parametri vengono letti di nuovo dopo una modifica del preset di avvio. I modelli ospitati potrebbero non riportare una dimensione. |
| MTP appare dopo l'avvio di un preset llama.cpp non MTP | Il router llama.cpp può individuare automaticamente un sidecar `mtp-*.gguf` accanto al modello principale. Spostare il sidecar in una directory separata, referenziarlo solo dal preset MTP e riavviare llama.cpp lo impedisce. In CairnMark, eliminare i dati locali dei parametri salvati del modello e riaprire **Set more parameters** aggiorna il rilevamento. |
| Il supporto speculativo manca o mostra un tipo vecchio | Il rilevamento viene memorizzato nella cache dopo il primo controllo, incluso un risultato non supportato. **Delete from local DB** in **Set more parameters**, seguito dalla riapertura mentre il preset llama.cpp desiderato è attivo, ripete il rilevamento. |
| La conversione dei file multimediali non riesce | `ffmpeg` deve essere disponibile nel terminale che ha avviato CairnMark. Un file più piccolo o un FPS video più basso possono aiutare. |
| La chat importata viene rifiutata | Vengono accettati solo file JSON esportati da CairnMark. Un contenuto non valido o di dimensioni eccessive viene rifiutato e la conversazione corrente resta invariata. |
| L'interruttore **Semantic search** è disabilitato | La chat attiva non ha embedding dei tag. Abilitare gli embedding (7.2) e generare i tag (7.3). |
| L'interruttore **#Tags** è disabilitato | La chat attiva non ha tag salvati. Generare e salvare i tag (7.3). |
| La ricerca semantica salta alcune risposte | Queste risposte non hanno un embedding utilizzabile e vengono cercate per parole nel testo. Generare i tag o rigenerare l'embedding (7.3). |