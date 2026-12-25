# Manutenzione

---

| <a href="../maintenance.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/maintenance.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/maintenance.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="./maintenance.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/maintenance.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/maintenance.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/maintenance.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:-------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                    <sub>ENG</sub>                                                     | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

La pagina di manutenzione verifica e corregge i dati locali: profili dei modelli, file JSON di benchmark e conversazioni di chat salvate o esportate. Serve per la risoluzione dei problemi.

---

## Indice

1. [Panoramica](#1-overview)
2. [Informazioni di sistema](#2-system-info)
3. [Dati del modello](#3-model-data)
4. [Benchmark](#4-benchmarks)
5. [Editor di valori JSON](#5-json-value-editor)
6. [Conversazioni](#6-conversations)
7. [Note e sicurezza](#7-notes-and-safety)

**Ricerca rapida**

| Argomento | Sezione |
| --- | --- |
| Barra OS/CPU/RAM/GPU/VRAM | [2](#2-system-info) |
| Dettagli e azioni su preset/profilo | [3.2](#32-preset-actions) |
| Badge LoRA e configurazione LoRA | [3.3](#33-lora) |
| Righe di preset non riuscito/non compatibile | [3.4](#34-failed-presets) |
| Nome leggibile del preset (in alternativa all'hash) | [3.5](#35-friendly-preset-name) |
| Elimina / rimuovi risposte / rimuovi punteggi | [4.2](#42-file-actions) |
| Modifica dei soli valori JSON | [5](#5-json-value-editor) |
| Chat salvate (database) | [6.1](#61-saved) |
| File JSON di chat esportate | [6.2](#62-exported) |

---

## 1. Panoramica

Il selettore **Features** consente di passare tra tre viste. La pagina si apre su **Model data**.

| Area | Scopo |
| --- | --- |
| **Model data** | Elenca le famiglie di modelli llama.cpp individuate e i relativi dati di preset/profilo salvati. I preset possono essere aggiornati o eliminati. |
| **Benchmarks** | Elenca i file JSON di benchmark in base allo stato di avanzamento. Manutenzione a livello di file: eliminazione, reset delle risposte o dei punteggi, modifica dei valori JSON. |
| **Conversations** | Elenca le conversazioni di chat salvate ed esportate e ne modifica il contenuto JSON. |

---

## 2. Informazioni di sistema

La barra **System** in alto mostra un'istantanea statica della macchina locale:

`OS | CPU | RAM | GPU | VRAM`

I valori sono in sola lettura. La barra documenta l'ambiente di esecuzione per confrontare il comportamento dei modelli e dei profili.

---

## 3. Dati del modello

I dati del modello sono raggruppati per famiglia di modelli. L'espansione di una famiglia mostra le relative righe di preset/profilo salvate.

| Colonna | Significato |
| --- | --- |
| **Preset** | Hash del preset/profilo salvato, oppure il nome leggibile del preset quando è impostato. L'icona informative apre un tooltip con i dettagli del profilo. Il passaggio del mouse su un nome leggibile mostra l'hash originale. |
| **Size** | Dimensione del file del modello, quando disponibile. |
| **VRAM (MiB)** | Valore VRAM stimato o registrato, quando disponibile. |
| **Ctx.** | Dimensione del contesto. |
| **Inp.** | Impostazione relativa all'input. |
| **Flash Att.** | Stato della flash attention. |
| **MMap** | Stato della memory-map. |
| **Kv. off.** | Stato dell'offload KV. |
| **LoRA** | Indicatore della configurazione LoRA salvata. |
| **Spec. dec.** | Supporto e stato della decodifica speculativa. |
| **Refresh** | Rilegge i dati del preset attivo dall'endpoint del modello locale. |
| **Delete** | Elimina la riga del preset/profilo salvato. |

### 3.1 Tooltip del preset

L'icona informative accanto a un preset mostra i dettagli del profilo salvato: nome del modello, VRAM, contesto, flag, decodifica speculativa e altri valori. Il tooltip scorre quando il contenuto è lungo.

### 3.2 Azioni sul preset

| Azione | Disponibilità | Effetto |
| --- | --- | --- |
| **Refresh active preset** | Solo per la riga del preset llama.cpp attivo | Legge le proprietà correnti del modello e aggiorna i dati del preset/profilo salvato. |
| **Delete preset** | Per le righe in cui l'eliminazione è consentita | Rimuove definitivamente il file JSON del preset/profilo salvato, dopo la conferma. |

### 3.3 LoRA

- `-` indica che la riga non contiene dati LoRA salvati.
- Un badge LoRA indica che esiste una configurazione LoRA salvata. Il passaggio del mouse sul badge mostra la configurazione LoRA salvata.
- Nella riga del preset **attivo**, il badge apre la finestra modale di configurazione LoRA, che segue lo stesso flusso di Chat. Nelle altre righe è disponibile solo la visualizzazione.

### 3.4 Preset non riusciti

Una riga di preset non riuscito appare quando non è stato possibile caricare un preset/profilo llama.cpp salvato per il modello o la configurazione corrente. La causa è una situazione di incompatibilità tra modello e preset e non un errore dell'applicazione.

| Aspetto | Significato |
| --- | --- |
| **Riga in grigio** | Il preset/profilo salvato è contrassegnato come non riuscito o non compatibile. |
| **`-` nelle colonne service e n_ctx** | Non esistono dati di capacità o di contesto utilizzabili per quel preset. |
| **Delete** | Rimuove i dati del preset/profilo salvato non riuscito. |
| **Refresh** | Disponibile solo quando il preset non riuscito è il preset llama.cpp attivo corrente. Rilegge i dati del preset e del modello dal modello in esecuzione. |

### 3.5 Nome leggibile del preset

Gli hash dei preset restano invariati per garantire una corrispondenza esatta del preset. Accanto a essi può essere aggiunto un nome leggibile:

- Un doppio clic sull'hash o sul nome del preset nella colonna **Preset** avvia la modifica.
- **Enter** oppure un clic altrove salva il nome. **Esc** annulla.
- Un valore vuoto, se salvato, rimuove il nome leggibile.

Con un nome leggibile impostato:

- Maintenance mostra il nome leggibile al posto dell'hash.
- Chat lo mostra nell'etichetta del preset del modello, ad esempio `fit_on::<preset_name>`.
- Un tooltip sul nome mostra l'hash originale.

---

## 4. Benchmark

La vista Benchmarks raggruppa i file JSON di `Benchmark-prompts/` in base allo stato di avanzamento:

| Gruppo | Significato |
| --- | --- |
| **Created** | Il file di benchmark non contiene ancora `answers`. |
| **Answered** | Gli elementi del benchmark contengono risposte ma nessun punteggio. |
| **Scored** | Le risposte del benchmark contengono dati di punteggio. |

I gruppi sono compressi per impostazione predefinita e si aprono per mostrare i file.

Una riga di file mostra il nome del file, l'etichetta del modello creatore ("Creator model not recorded" se mancante) e le icone delle azioni. Il passaggio del mouse su una riga mostra i metadati salvati: categoria, difficoltà, numero di argomenti, numero totale di elementi e note.

### 4.1 Apertura dell'editor JSON

L'icona **Edit JSON values** su una riga di file apre il pannello di editor a destra. L'elenco dei file resta a sinistra.

### 4.2 Azioni sui file

| Azione | Dove è mostrata | Effetto |
| --- | --- | --- |
| **Edit JSON values** | Tutti i gruppi | Apre l'editor di valori JSON per il file. |
| **Remove scores** | Scored | Rimuove `score`, `evaluation_status` e `scoring_method` da tutte le risposte, dopo la conferma. Il file passa a **Answered**. |
| **Remove answers** | Answered, Scored | Rimuove tutte le `answers` dagli elementi del benchmark, dopo la conferma. Il file passa a **Created**. |
| **Delete** | Tutti i gruppi | Elimina definitivamente il file JSON del benchmark, dopo la conferma. |

Le azioni distruttive richiedono conferma.

---

## 5. Editor di valori JSON

L'editor modifica **soltanto i valori**. Le chiavi e la struttura sono in sola lettura.

### 5.1 Flusso di modifica

1. **Edit JSON values** apre il file.
2. L'albero JSON può essere espanso e compresso.
3. L'icona a **forma di penna** accanto a un valore lo apre per la modifica come testo grezzo in un campo di input multilinea.
4. **Save (dischetto)** applica il valore nell'editor. **Revert (freccia)** annulla quella modifica del valore.
5. **Save JSON** nel piè di pagina dell'editor scrive le modifiche nel file.

### 5.2 Comportamento

- **Save** e **Revert** per la modifica del singolo valore alterano solo lo stato dell'editor. Il file resta invariato fino a **Save JSON**.
- **Reset** nel piè di pagina ripristina nell'editor il contenuto dell'ultimo file caricato o salvato.
- **Close** nel piè di pagina chiude il pannello di editor.
- I valori stringa con interruzioni di riga mostrano gli a capo in modalità di visualizzazione.
- Le stringhe con blocco di codice delimitato e i valori di risposta con `answer_type: "code"` vengono visualizzati come blocchi di codice in modalità di visualizzazione. La modifica passa al testo grezzo.

---

## 6. Conversazioni

La vista Conversazioni consente di accedere ai dati JSON delle chat in due gruppi:

| Gruppo | Origine |
| --- | --- |
| **Saved** | Chat salvate memorizzate nel database locale |
| **Exported** | File JSON nella cartella `Exported-chat` |

I gruppi sono compressi per impostazione predefinita e si aprono per mostrare gli elementi. Le intestazioni delle schede sono ordinate in ordine alfabetico, ignorando le maiuscole e le minuscole.

### 6.1 Salvate

Ogni scheda di chat salvata mostra un riepilogo:

| Campo | Significato |
| --- | --- |
| **Request-response pairs** | Numero di coppie richiesta-risposta nella chat salvata |
| **Requests** | Numero di messaggi dell'utente |
| **Responses** | Numero di messaggi dell'assistente |
| **Last saved** | Timestamp dell'ultimo salvataggio nel database locale |
| **First request** | Timestamp della prima richiesta dell'utente |
| **Last request** | Timestamp dell'ultima richiesta dell'utente |

Sotto il riepilogo, l'editor **JSON file editing** mostra il JSON della chat salvata selezionata. Funziona come l'editor JSON dei benchmark (sezione 5): vista ad albero, modifica inline dei soli valori, **Save JSON** e **Reset**. **Save JSON** aggiorna il record della chat salvata nel database locale.

### 6.2 Esportate

Una scheda di chat esportata mostra gli stessi campi di riepilogo. **Last exported** assume il valore del timestamp del file JSON esportato.

Sotto il riepilogo, l'editor **JSON file editing** mostra il contenuto del file JSON esportato selezionato. **Save JSON** aggiorna il file corrispondente in `Exported-chat/`.

---

## 7. Note e sicurezza

- Le azioni di manutenzione modificano o eliminano file e dati locali. Le azioni Delete e Remove sono irreversibili.
- L'editor JSON corregge i valori. Non rinomina chiavi e non ristruttura il JSON.
- Le modifiche alle conversazioni alterano i record delle chat salvate nel database o i file JSON esportati.
- Un'azione distruttiva eseguita per errore può essere annullata solo a partire da un backup o da una copia dei file di benchmark o dei profili.