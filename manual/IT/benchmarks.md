<a id="benchmark-workflow"></a>
# Flusso di lavoro dei benchmark

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/benchmarks.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/benchmarks.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="./benchmarks.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/benchmarks.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/benchmarks.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/benchmarks.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/benchmarks.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/benchmarks.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/benchmarks.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

I set di domande dei benchmark sono archiviati come file JSON semplici di proprietà dell'utente. Il flusso di lavoro comprende la creazione di un set, la sua consultazione e modifica, l'esecuzione nei confronti dei modelli, la valutazione delle risposte registrate e il confronto dei risultati.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Browser e anteprima del benchmark">

<hr>

## Indice

1. [Panoramica](#1-overview)
2. [Creare un benchmark](#2-create-a-benchmark)
3. [Consultare e modificare i file](#3-browse-and-edit-files)
4. [Eseguire un benchmark](#4-run-a-benchmark)
5. [Revisione automatica (facoltativa)](#5-auto-review-optional)
6. [Valutare un benchmark](#6-evaluate-a-benchmark)
7. [Mostrare i risultati](#7-show-results)
8. [Formato del file](#8-file-format)
9. [Limiti attuali](#9-current-limits)
10. [Risoluzione dei problemi](#10-troubleshooting)

**Ricerca rapida**

| Argomento | Sezione |
| --- | --- |
| Termini e tipi di risposta | [1.3](#13-key-terms) |
| Generazione di un set di domande | [2.1](#21-steps) |
| Modifica di una risposta attesa o dell'impostazione di un elemento | [3.3](#33-edit-an-item) |
| Esecuzione di un file nei confronti di un modello | [4.1](#41-steps) |
| Verifica di un elemento basata sul modello | [5](#5-auto-review-optional) |
| Valutazione delle risposte registrate | [6.1](#61-steps) |
| Metodo di valutazione per ciascuna risposta | [6.2](#62-how-each-answer-is-scored) |
| Marchi "Needs review" | [6.3](#63-scores-and-review-marks) |
| Confronto dei modelli in grafici o tabelle | [7](#7-show-results) |
| Effetto di esecuzioni e valutazioni ripetute | [1.5](#15-reruns-and-locks) |
| File mancanti | [10](#10-troubleshooting) |

---

<a id="1-overview"></a>
## 1. Panoramica

<a id="11-the-process-at-a-glance"></a>
### 1.1 Il processo in sintesi

| Fase | Pagina | Risultato |
| --- | --- | --- |
| 1. Crea | **Create benchmark JSON** | Un nuovo file `.json` |
| 2. Consulta e modifica | **Run benchmark** | Anteprima, dettagli del file, impostazioni degli elementi modificate |
| 3. Esegui | **Run benchmark** | Risposte del modello e tempi di risposta salvati nel file |
| 4. Rivedi (facoltativo) | **Run benchmark**, intestazione dell'elemento | Correzioni proposte per un elemento |
| 5. Valuta | **Evaluate benchmark** | Punteggi aggiunti alle risposte registrate |
| 6. Mostra | **Show benchmarks** | Grafici, tabelle ed esportazioni |

<a id="12-prerequisites"></a>
### 1.2 Prerequisiti

- Un provider è configurato ed è abilitato almeno un modello in **Setup models**. La creazione, l'esecuzione, la revisione e la valutazione richiedono ciascuna un modello abilitato.
- La valutazione di risposte `open` dettagliate mediante punti chiave richiede il modello di embedding locale `Qwen3-Embedding-0.6B` ([6.2](#62-how-each-answer-is-scored)).

<a id="13-key-terms"></a>
### 1.3 Termini principali

| Termine | Significato |
| --- | --- |
| **Elemento** | Una domanda con la relativa risposta di riferimento e le impostazioni, all'interno di un argomento. |
| **Risposta di riferimento** | La risposta corretta convalidata (il campo `response`). Non viene mai inviata al modello sottoposto a benchmark. |
| **Risposte accettate** | Altri modi corretti di scrivere la stessa risposta, ad esempio `x = 10` per `10`. |
| **Tipo di risposta** | `exact`: un valore o un nome corretto. `numeric`: un numero che può essere arrotondato entro una tolleranza. `open`: una spiegazione con molte formulazioni valide. `code`: un'implementazione in codice sorgente la cui sintassi e il cui comportamento vengono verificati. |
| **Tolleranza numerica** | La deviazione consentita di una risposta numerica, espressa come frazione (`0.01` corrisponde all'1%). Vuota significa nessuna tolleranza. |
| **Punti chiave** | Affermazioni brevi che una buona risposta `open` deve contenere. Misurano quanto contenuto atteso viene coperto da una risposta. |
| **Punteggio** | Un numero intero da `0` a `100` aggiunto a una risposta del modello dalla valutazione. |
| **Needs review** | Un punteggio incerto. Resta utilizzabile e reca un marchio per l'ispezione manuale ([6.3](#63-scores-and-review-marks)). |

<a id="14-where-files-are-kept"></a>
### 1.4 Dove vengono archiviati i file

| Posizione | Contenuto |
| --- | --- |
| `Benchmark-prompts/` | File `.json` dei benchmark. Viene letta solo questa cartella, non le sue sottocartelle. |
| `Benchmark-prompts/logs/` | Log facoltativi di creazioni, esecuzioni e valutazioni. |
| `System-prompts/` | Modelli di prompt modificabili: `create_benchmark-SYSTEM.md` e `create_benchmark-USER.md`, `review_system.md` e `review_user.md`, `evaluate_benchmark-SYSTEM.md` e `evaluate_benchmark-USER.md`. |

<a id="15-reruns-and-locks"></a>
### 1.5 Nuove esecuzioni e blocchi

| Azione | Cosa accade |
| --- | --- |
| Eseguire di nuovo un file | Vengono aggiunte nuove risposte. Le risposte precedenti restano. |
| Valutare di nuovo | Vengono valutati solo i privi di `score`. I punteggi esistenti vengono conservati, anche se vuoti. |
| Interrompere una valutazione | I punteggi già scritti restano. Una valutazione successiva prosegue con le risposte rimanenti. |
| Rivedere automaticamente un elemento | Non disponibile se una qualsiasi risposta dell'elemento ha un punteggio oppure se l'elemento ha superato la revisione. |
| Applicare una revisione | Salva lo stato della revisione. Le modifiche ai campi proposte restano visibili solo nella vista finché il **Save** dell'elemento non le scrive. |
| Valutare di nuovo lo stesso file | Il log di valutazione precedente di quel file viene sostituito. |

---

<a id="2-create-a-benchmark"></a>
## 2. Creare un benchmark

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Pagina Create benchmark">

<a id="21-steps"></a>
### 2.1 Procedura

La pagina di creazione richiede questi dati, in ordine:

1. Una categoria esistente o una nuova.
2. Difficoltà: Easy, Normal o Hard.
3. Un modello abilitato.
4. I tipi di risposta consentiti e se le risposte `open` dettagliate possono usare i punti chiave.
5. Uno o più argomenti, ciascuno con il numero di coppie domanda-risposta.
6. I prompt di sistema e utente. Le modifiche si applicano solo alla creazione corrente.
7. La barra laterale **Benchmark setup** ([2.2](#22-settings)).
8. Generazione del file.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Pagina Create benchmark">

L'avanzamento segue gli argomenti mentre il modello scrive. **Abort** nell'avviso di avanzamento interrompe la creazione. Il nuovo file viene salvato in `Benchmark-prompts/` insieme alla sua categoria, difficoltà, prompt di generazione e modello.

<a id="22-settings"></a>
### 2.2 Impostazioni

La barra laterale **Benchmark setup** a destra si applica solo alla creazione del benchmark, non a Chat o a Run benchmark.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Pagina Create benchmark">

| Impostazione | Effetto |
| --- | --- |
| **Desired answer type** | Qualsiasi combinazione di `open`, `exact`, `numeric` e `code`, con almeno una selezionata. I tipi scelti vengono distribuiti uniformemente nel file. Un riferimento che è codice sorgente viene sempre salvato come `code`. All'inizio di ogni visita tutte e quattro sono attive. |
| **Allow detailed, long answers** | Disponibile con `open`. Attivo: gli elementi open possono includere punti chiave. Disattivo: gli elementi open non hanno punti chiave. All'inizio è attivo. |
| **Generation parameters** | Temperature, Top P, Top K e Min P. Ogni tentativo usa un seed casuale nuovo. |
| **More variants** | Attivo: ogni tentativo estrae in modo casuale Temperature, Top P, Top K e Min P da intervalli ([di seguito](#random-parameter-ranges)). Disattivo: i valori inseriti vengono usati esattamente. |
| **Similarity cutoff** | Da `0.1` a `1.0`, predefinito `0.8`. Un nuovo elemento troppo simile a un elemento precedente dello stesso argomento viene rigenerato. Valori più bassi sono più severi. Se tre tentativi restano sopra la soglia, viene conservato il candidato meno simile e la generazione prosegue. |
| **Set more parameters** | Apre la finestra di dialogo *Additional model parameters*. **Set** aggiunge i suoi valori alle richieste di creazione. **Unset** li rimuove. |
| **Use LoRA** (llama.cpp) | Appare quando il modello selezionato ha impostazioni LoRA salvate. Attivo: vengono usate le scale salvate. Disattivo: gli adapter restano caricati con scala `0`. |
| **Quick tool setting** | Seleziona gli strumenti che il modello può usare durante la generazione. Vengono elencati solo gli strumenti abilitati a livello di sistema. È possibile selezionare un servizio nel suo complesso o per singolo strumento. All'inizio è disattivo. |
| **Create log** | Scrive in `Benchmark-prompts/logs/` ogni tentativo di richiesta, risposta e candidato rifiutato, raggruppati per argomento principale. Una creazione interrotta lascia il proprio log. |
| **Save setup** | Conserva i parametri di generazione, More variants e i relativi intervalli, Similarity cutoff e la scelta Create log per la visita successiva. |

Il modello selezionato, gli strumenti e la scelta LoRA vengono memorizzati durante la creazione.

<a id="random-parameter-ranges"></a>
#### Intervalli dei parametri casuali

La rotella delle impostazioni accanto a **More variants** apre l'editor degli intervalli.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Pagina Create benchmark">

- Valori predefiniti: Temperature `0,55–1,30`, Top P `0,75–1,00`, Top K `20–90`, Min P `0,00–0,12`.
- Limiti: Temperature `0–2`, Top P e Min P `0–1`, Top K `0–200`. Il valore minimo non deve superare quello massimo.
- **Save** nell'editor applica gli intervalli solo alla pagina corrente. **Save setup** li conserva per la visita successiva. **Cancel** scarta le modifiche.

<a id="23-how-generation-works"></a>
### 2.3 Come funziona la generazione

- Ogni elemento è una richiesta indipendente al modello. Vengono inviati solo i prompt, senza cronologia della conversazione.
- Ogni elemento generato viene controllato prima del salvataggio. Richiede una domanda e una risposta di riferimento. I campi a elenco devono contenere testo. Gli elementi numerici richiedono una tolleranza da `0,001` a `0,05`, gli altri nessuna. Gli elementi non validi vengono rigenerati (fino a quattro tentativi) e sostituiti, così viene rispettato il numero di coppie richiesto.
- Le risposte accettate duplicate e vuote vengono rimosse. I riferimenti di codice vengono salvati come codice semplice senza delimitatori Markdown. I compiti di codice numerico devono contenere un valore di input reale.
- Gli strumenti vengono usati solo se selezionati in **Quick tool setting** e consentiti dalla policy globale degli strumenti.

---

<a id="3-browse-and-edit-files"></a>
## 3. Consultare e modificare i file

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Browser e anteprima del benchmark">

<a id="31-browse-and-preview"></a>
### 3.1 Consultazione e anteprima

La pagina **Run benchmark** elenca i file `.json` in `Benchmark-prompts/`. I suoi filtri per categoria e difficoltà usano i dettagli salvati in ciascun file.

- Una scheda di file mostra il provider e il modello che ha creato il file (`provider::model`).
- Il suggerimento al passaggio del mouse mostra categoria, difficoltà, note (se disponibili), ciascun argomento principale con il numero di elementi e il numero totale di elementi.
- **View benchmark** apre un'anteprima di argomenti, domande, risposte di riferimento e risposte registrate. Nessuna esecuzione di modelli.

<a id="32-edit-file-details"></a>
### 3.2 Modifica dei dettagli del file

Selezionando un file è possibile modificarne categoria, difficoltà, note, prompt di generazione e nome del modello. I nomi delle categorie non distinguono tra maiuscole e minuscole. Una categoria creata prima che alcun file la utilizzi viene conservata.

<a id="33-edit-an-item"></a>
### 3.3 Modifica di un elemento

Nell'anteprima, ogni elemento mostra campi modificabili sotto la domanda e la risposta di riferimento. Sono modificabili solo i valori. La domanda resta invariata.

| Campo | Editor |
| --- | --- |
| `answer_type` | Selezione tra `open`, `exact`, `numeric` o `code` |
| `numeric_tolerance` | Un numero, oppure vuoto |
| `accepted_answers` | Elenco di righe (aggiunta e rimozione di righe) |
| `key_points` | Elenco di righe (aggiunta e rimozione di righe) |

- **Save** scrive le modifiche dell'elemento corrente nel file.
- **Reset** ripristina i valori che l'elemento aveva al momento del caricamento.
- Le modifiche non salvate si perdono quando l'anteprima viene chiusa o ricaricata.
- L'editor di testo della risposta di riferimento salva immediatamente.

---

<a id="4-run-a-benchmark"></a>
## 4. Eseguire un benchmark

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Pagina Run benchmark">

<a id="41-steps"></a>
### 4.1 Procedura

L'esecuzione segue questo ordine:

1. Si seleziona un file e si fa clic su **Create benchmark**. Nonostante l'etichetta, il pulsante apre la configurazione dell'esecuzione per il file.
2. Nel pannello **Create benchmark setup** a sinistra si sceglie un modello. Vengono elencati solo i modelli abilitati.
3. Si esamina il prompt di sistema.
4. Si regola la barra laterale **Benchmark setup** a destra.
5. La registrazione del log è facoltativa.
6. **Run benchmark** avvia l'esecuzione.

L'avviso di avanzamento sopra la configurazione mostra l'elemento corrente. **Abort** interrompe l'esecuzione.

**Create benchmark setup** (a sinistra) contiene modello e prompt. **Benchmark setup** (a destra) contiene i parametri di generazione e le opzioni che si applicano solo alle esecuzioni.

<a id="42-run-settings"></a>
### 4.2 Impostazioni di esecuzione

- La barra laterale contiene Temperature, Top P, Top K, Seed e Min P, con un interruttore per rendere casuale il seed.
- **Save setup** conserva questi valori e la scelta **Create log** per la visita successiva. Sono separati dalle impostazioni di Chat e Create benchmark.
- **Set more parameters** fornisce parametri aggiuntivi supportati per i modelli che li richiedono. **Set** aggiunge i valori della finestra di dialogo alle richieste di esecuzione. **Unset** li rimuove.
- **Use LoRA** (llama.cpp) appare quando il modello selezionato ha impostazioni LoRA salvate. Attivo: le scale degli adapter salvate vengono usate per l'esecuzione. Disattivo: gli adapter restano inattivi. L'impostazione viene salvata con la configurazione della pagina.
- **Quick tool setting** seleziona quali strumenti MCP abilitati a livello globale il modello può usare durante l'esecuzione. È possibile selezionare un intero servizio o singoli strumenti. La selezione viene salvata con la configurazione della pagina.
- Con **Create log** attivo, i log vengono scritti in `Benchmark-prompts/logs/`.

<a id="43-what-is-sent-and-saved"></a>
### 4.3 Cosa viene inviato e salvato

- Ogni richiesta invia solo la domanda dell'elemento. La risposta di riferimento e tutti gli altri campi restano locali.
- La risposta del modello, il suo nome e il tempo di risposta vengono aggiunti alle risposte dell'elemento. Un'esecuzione successiva aggiunge altre risposte e non sovrascrive mai quelle precedenti.
- Tutto l'altro contenuto del file viene conservato.

---

<a id="5-auto-review-optional"></a>
## 5. Revisione automatica (facoltativa)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Pagina Run benchmark">

La revisione automatica controlla le domande e i dati di riferimento del benchmark prima della valutazione. È disponibile in **View benchmark**, all'interno di un argomento espanso:

- **Auto review** nell'intestazione di un elemento controlla una singola coppia domanda-risposta.
- **Auto review topic** nell'intestazione dell'argomento controlla ogni elemento idoneo dell'argomento.

Gli elementi con un `score` di risposta del modello sono bloccati. Gli elementi che hanno superato la revisione vengono ignorati. Una revisione successiva dell'argomento controlla quindi solo gli elementi non revisati e quelli con una modifica raccomandata in sospeso.

<a id="51-settings"></a>
### 5.1 Impostazioni

Il pulsante a forma di rotella apre **Auto review settings**.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Pagina Run benchmark">

| Impostazione | Effetto |
| --- | --- |
| **Review model** | Il modello che esegue la revisione. |
| **Auto review system prompt** | Modificabile. **Reset to default** ripristina il prompt originale. |
| **Auto review user prompt** | Un'anteprima modificabile, compilata con l'elemento (domanda, altri campi, categoria, argomento, difficoltà). Non viene salvata. |
| **Set review generation parameters** | Parametri solo per le revisioni. |
| **Use LoRA** | Appare solo quando il modello di revisione ha impostazioni LoRA salvate (vedi [chat.md, sezione 1.4](chat.md#14-lora-adapters-llamacpp)). Disattivo per impostazione predefinita. Il suggerimento dell'icona elenca i nomi e le scale salvati. LoRA si applica solo se il modello llama.cpp in esecuzione lo supporta. |

**Save settings** conserva il modello di revisione, il prompt di sistema, i parametri e la scelta LoRA. La revisione degli elementi e quella degli argomenti condividono queste impostazioni. La rotella in una delle due intestazioni apre la stessa configurazione.

<a id="52-the-review-result"></a>
### 5.2 Il risultato della revisione

La revisione automatica apre **Check the review**.

1. **Abort** interrompe la revisione mentre il modello sta rispondendo.
2. Una revisione conclusa mostra una breve spiegazione e la modifica proposta come diff con numeri di riga.
3. L'icona della richiesta mostra la richiesta inviata. Non viene salvata.
4. **Edit**, **Save** e **Cancel** modificano la proposta solo all'interno della finestra di dialogo.
5. **Apply** aggiorna l'elemento nella vista, inclusa la risposta di riferimento. Non scrive il file.
6. **Cancel** chiude la finestra di dialogo senza modifiche.

Il salvataggio avviene in due fasi. Dopo **Apply**, il pulsante **Save** dell'elemento scrive le modifiche nel file ([3.3](#33-edit-an-item)).

- **Save** scrive la proposta visualizzata e contrassegna l'elemento come superato.
- **Reset** scarta la proposta visualizzata e ripristina gli ultimi valori letti dal file. La raccomandazione della revisione resta.
- Chiudere o ricaricare l'anteprima scarta una proposta applicata ma non salvata.

Una revisione non riuscita mostra l'errore e disabilita **Apply**. Il pulsante di debug (occhio) mostra la risposta grezza.

<a id="53-review-a-complete-topic"></a>
### 5.3 Rivedere un argomento completo

1. L'accordion dell'argomento si apre e la sua rotella delle impostazioni modifica, se necessario, la configurazione di revisione condivisa.
2. **Auto review topic** avvia la revisione.
3. Ogni risultato appare nella finestra di dialogo di revisione esistente. La proposta viene applicata ai campi visibili di quell'elemento, seguita da una breve pausa prima dell'elemento successivo.
4. Un argomento completato chiude automaticamente la finestra di dialogo. Gli elementi rossi restano nella pagina per un **Save** o **Reset** individuale.

Durante l'esecuzione, la pagina e la barra laterale sono bloccate. **Abort** interrompe gli elementi rimanenti e lascia la finestra di dialogo aperta per consentire l'esame dell'ultimo risultato.

La revisione degli argomenti non salva mai i campi di riferimento proposti. Registra solo lo stato della revisione nel JSON. Ogni modifica di contenuto proposta resta una modifica non salvata finché non si esegue il **Save** dell'elemento.

<a id="54-status-lights"></a>
### 5.4 Spie di stato

| Spia | Significato | Azione richiesta |
| --- | --- | --- |
| Grigia | L'elemento non ha uno stato di revisione. | Revisione dell'elemento o dell'argomento. |
| Rossa | Il revisore raccomanda una modifica. | Esaminare la proposta visibile, quindi **Save** o **Reset** dell'elemento. |
| Verde | La revisione è superata, oppure la correzione raccomandata è stata salvata. | Nessuna. |

---

<a id="6-evaluate-a-benchmark"></a>
## 6. Valutare un benchmark

La pagina **Evaluate benchmark** aggiunge punteggi alle risposte registrate.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Pagina Run benchmark">

<a id="61-steps"></a>
### 6.1 Procedura

La valutazione segue questo ordine:

1. Si seleziona un file. Il suggerimento elenca categoria, difficoltà, note e numero di elementi.
2. **Evaluate benchmark** apre la configurazione.
3. Si sceglie un modello linguistico per i confronti basati su modello linguistico.
4. Si sceglie un modello di embedding locale quando il file contiene elementi `open` in prosa breve con punti chiave. Il modello richiede una calibrazione integrata. Il modello calibrato iniziale è `Qwen3-Embedding-0.6B`.
5. I prompt di sistema e utente vengono esaminati in **Prompt customization**. Le modifiche si applicano alle richieste di valutazione.
6. La configurazione **Evaluation setup** a destra (parametri di generazione e **Create log**) viene regolata e facoltativamente salvata.
7. La valutazione inizia.

Le impostazioni di valutazione sono separate da quelle di Chat, Create benchmark e Run benchmark. L'avviso di avanzamento mostra argomento, elemento e risposta correnti e offre **Abort**.

La configurazione del modello di valutazione include gli stessi controlli **Use LoRA** e **Quick tool setting** di Create benchmark: scale degli adapter LoRA salvate (llama.cpp, quando disponibili) e una selezione di strumenti MCP abilitati a livello globale. Queste scelte vengono salvate con la configurazione Evaluation setup e si applicano solo a questa pagina.

<a id="62-how-each-answer-is-scored"></a>
### 6.2 Come viene valutata ciascuna risposta

Ciascuna risposta è valutata con un metodo. Il metodo dipende dal tipo di elemento, dai suoi punti chiave e tolleranza, dal suo contenuto e dalla lunghezza della risposta. Le risposte dello stesso elemento possono usare metodi diversi.

| Elemento | Metodo di valutazione |
| --- | --- |
| `exact`, senza tolleranza | **Confronto testuale:** corrispondenza normalizzata e strutturata, corrispondenza di risposte brevi all'interno di un testo più lungo e similarità testuale |
| `exact` con tolleranza, oppure `numeric` | **Valutazione numerica** con unità e tolleranza (una tolleranza `numeric` vuota conta come zero) |
| `open`, risultato strutturato breve | **Confronto ordinato:** ogni output richiesto riceve un credito proporzionale, ad esempio `50` per uno dei due output |
| `open`, prosa breve con punti chiave | **Confronto con embedding:** il modello locale misura quanto sono coperti i punti chiave e i riferimenti accettabili |
| `open`, prosa lunga | **Confronto con modello linguistico:** il modello giudica il significato rispetto a tutte le fonti di riferimento |
| `open`, compito di codice | **Valutazione del codice con modello linguistico:** sintassi e comportamento richiesto |
| `code`, Python | **Controllo della sintassi, quindi modello linguistico:** il Python non valido ottiene `0`. Il codice valido viene poi giudicato per il comportamento richiesto |
| `code`, altri linguaggi | **Valutazione del codice con modello linguistico** senza il controllo della sintassi |
| Qualsiasi altra combinazione | Lasciata senza punteggio |

- Un segno di divisione all'interno di una formula fa parte della formula.
- La similarità testuale aiuta con le varianti di formulazione e di formula. Non decide la correttezza numerica, perché una risposta numericamente errata può apparire simile come testo.
- Una sintassi Python valida non dimostra che il codice funzioni, quindi un controllo della sintassi da solo non può assegnare `100`.
- Il codice nei delimitatori Markdown viene letto dall'interno dei delimitatori. Un elemento `exact` la cui richiesta e il cui riferimento richiedono chiaramente codice Python riceve lo stesso controllo della sintassi. Nessun altro elemento viene trattato come codice.

**Confronto con embedding in dettaglio**

- Il modello viene eseguito sul computer locale. La valutazione non scarica nulla e non esegue nulla in remoto.
- Ciascun punto chiave e ciascun riferimento accettabile vengono confrontati con la risposta. Categoria e domanda fungono da contesto condiviso su entrambi i lati.
- Vengono combinati la copertura dei punti chiave, la similarità rispetto al miglior riferimento accettabile e la sovrapposizione di parole. Numeri, acronimi o nomi mancanti nei punti chiave limitano il punteggio.
- Una inversione diretta per negazione tra affermazioni sovrapposte ottiene `0`. Gli usi non correlati di una parola di negazione non invalidano la risposta.
- In assenza di supporto reale per qualsiasi punto chiave, il punteggio è `0` se non c'è sovrapposizione di parole e al massimo `40` (needs review) negli altri casi. Una copertura debole o in conflitto mantiene il proprio punteggio ed è contrassegnata come needs review.
- Ciascun modello supportato ha la propria calibrazione integrata. I modelli sconosciuti vengono rifiutati.
- Se il modello non può essere caricato o eseguito, la valutazione ripiega solo sulla sovrapposizione di parole. I punteggi da `25` a `75` richiedono allora una revisione.

<a id="63-scores-and-review-marks"></a>
### 6.3 Punteggi e marchi di revisione

**Punteggi**

- I punteggi sono numeri interi da `0` a `100`. Una corrispondenza esatta assegna normalmente `100`, una mancata corrispondenza chiara `0`, e la similarità testuale può assegnare un valore intermedio.
- Codice: un codice completamente funzionante ottiene `100`, un codice inutilizzabile o un difetto centrale `0`, e un codice parzialmente funzionante può ricevere un punteggio intermedio. Lo stile e gli extra non richiesti non abbassano una soluzione funzionante.
- Le risposte che differiscono solo per spazi bianchi circostanti, spazi bianchi ripetuti, fine di riga o maiuscole (nella prosa) ricevono lo stesso punteggio all'interno di un elemento.
- Una spiegazione lunga che contiene la breve risposta esatta mantiene il suo punteggio di corrispondenza ed è contrassegnata come needs review, perché le affermazioni aggiuntive non possono essere verificate automaticamente.
- Se tutte le risposte di un elemento hanno ottenuto `0` nei controlli automatici, il modello linguistico ricontrolla l'intero elemento. I risultati positivi sostituiscono gli zeri.
- Risposta di riferimento, risposte accettate e punti chiave vengono usati insieme. Le risposte di riferimento e le risposte accettate sono alternative valide. I punti chiave descrivono il contenuto di una buona risposta.

**Needs review**

Una risposta needs review mantiene il proprio punteggio numerico. Il marchio consente l'ispezione manuale e il filtraggio nei risultati ([7](#7-show-results)). Possibili motivi:

| Motivo della revisione | Significato |
| --- | --- |
| `reference_conflict` | La risposta di riferimento, le risposte accettate o i punti chiave sembrano contraddirsi tra loro o contraddire i fatti. La risposta viene comunque valutata. Un riferimento difettoso da solo non può trasformare una risposta corretta in uno zero. |
| `invalid_evidence_quote` | Una citazione fornita dal modello linguistico a supporto del punteggio non è stata trovata nella risposta. Il punteggio viene conservato. |
| `expanded_exact_answer` | Una spiegazione lunga contiene la breve risposta esatta. |
| `unmatched_key_point_coverage` | La valutazione con embedding ha riscontrato una copertura debole o poco chiara dei punti chiave. |
| `semantic_lexical_disagreement` | Nella valutazione con embedding, la somiglianza semantica e la sovrapposizione di parole indicano direzioni diverse. |

**Cosa viene inviato**

- Una richiesta a un modello linguistico contiene un elemento e una risposta. Gli elementi non vengono mai combinati.
- Ciascun elemento con punti chiave riceve anche un controllo di riferimento separato, senza risposte del modello.
- I dati di riferimento vengono usati solo per il confronto e non vengono mai inviati al modello sottoposto a benchmark. Con un modello linguistico remoto per la valutazione, i dati di riferimento e la risposta vengono inviati a quel servizio.
- I prompt mostrati nella configurazione sono i prompt utilizzati. Le modifiche salvate fanno parte della configurazione di valutazione.

**Cosa viene salvato**

- `score`, `evaluation_status` e `scoring_method` vengono aggiunti a ciascuna risposta nel file. Le risposte di revisione ricevono anche `review_reason`.
- I dettagli aggiuntivi (versione del metodo, identità del valutatore, confidenza, controlli) vengono conservati nel log di valutazione. La valutazione ripetuta di un file sostituisce il log precedente.
- I fallimenti temporanei del modello vengono ritentati automaticamente, fino a tre volte.

**Protezione dalle ripetizioni**

Una risposta con un `score` viene ignorata, incluso un punteggio vuoto. Ciò impedisce una doppia valutazione. Per valutare di nuovo una simile risposta è necessario rimuovere a mano il suo punteggio dal file.

---

<a id="7-show-results"></a>
## 7. Mostrare i risultati

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Pagina Run benchmark">

**Show benchmarks** elenca i file che contengono risposte valutate. Un file selezionato viene confrontato per modello in base al punteggio e al tempo di risposta.

<a id="71-controls"></a>
### 7.1 Controlli

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Pagina Run benchmark">

| Controllo | Funzione |
| --- | --- |
| **Chart type** | Colonne, barre orizzontali, linee, dispersione, bolle, radar, ciambella, misto, impilato, tabella standard o tabella Fancy. |
| **Table** | Un riepilogo compatto del modello con lo stesso ambito, le stesse metriche, la stessa aggregazione e gli stessi filtri dei grafici. |
| **Fancy table** | Una matrice di confronto per compito e modello. Le celle usano i colori del punteggio e mostrano il punteggio, un'anteprima della risposta, il tempo di risposta o la velocità, lo stato della valutazione e il metodo di valutazione. I risultati medi o mediani appaiono sopra e sotto le righe dei compiti. |
| **Results scope** | Riepilogo per categoria, uno o più argomenti, o entrambi. I valori di riepilogo restano visivamente distinti dai valori degli argomenti. |
| **Answer types** | Include solo gli elementi `exact`, `numeric`, `open` o `code`. I tipi assenti dal file sono disattivati. |
| **Method** | Filtra in base al metodo di valutazione registrato. I metodi basati sul modello usano etichette compatte come **LLM**, **Embedding** e **AST + LLM** (il controllo della sintassi Python più il modello linguistico). Il suggerimento mostra il nome del modello. Vengono mostrati solo i metodi presenti nel file. |
| **Evaluation status** | Mostra le risposte con uno o più stati di valutazione, ad esempio **Scored** o **Needs review**. Vengono mostrati solo gli stati presenti nel file selezionato. |
| **Score banding** | Riconduce le percentuali visualizzate a bande: **None** (valori esatti), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** o **Halves**. È attivo un solo modo. Il banding modifica solo la visualizzazione. I punteggi nel file restano invariati. |
| **Merge** | Quando i risultati di un benchmark sono aperti, altri file della stessa collezione mostrano un interruttore **Merge**. Attivo: i risultati di quel file si uniscono alla vista corrente di grafico e tabella. È possibile unire più file della stessa collezione. La vista si aggiorna immediatamente quando si attiva un'unione. I risultati uniti non vengono salvati come nuovo file. Quando i file uniti usano livelli di difficoltà diversi, appare un filtro **Difficulty** per i risultati combinati. |
| **Quality / Speed** | Quality mostra i punteggi. Speed viene mostrato come percentuale relativa (`%`, risultato più veloce = `100%`) o come token al secondo (`t/sec`), selezionabile con la piccola levetta accanto a **Speed**. È possibile mostrare una delle due o entrambe. La modalità `%` / `t/sec` selezionata viene ricordata per la successiva vista dei risultati aperta. |
| **Speed weight** | Il piccolo numero sotto **Speed** determina quanto la velocità conta nel risultato combinato Quality + Speed. `100` è il bilanciamento normale. Valori più bassi riducono l'influenza della velocità. `0` esclude la velocità dalla classificazione combinata, così un modello veloce ma di qualità inferiore non supera risposte migliori. Il valore viene ricordato per la successiva vista del benchmark aperta. |
| **Average / Median** | Seleziona l'aggregazione. La tabella usa lo stesso ambito, le stesse metriche e la stessa aggregazione dei grafici. |

---

| Vista tabella normale                                                          | Vista tabella Fancy                                                         | Vista grafico                                                         |
|----------------------------------------------------------------------------|--------------------------------------------------------------------------|--------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Tabella normale"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Tabella Fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Grafico"> |

---

**Clic sui filtri.** Un clic normale alterna i valori in **Results scope**, **Answer types**, **Method** ed **Evaluation status**. **Ctrl+clic** rende il valore cliccato l'unico attivo nel proprio gruppo. Ogni gruppo mantiene almeno un valore selezionato. I filtri si applicano a grafici, tabelle, esportazioni e sia ai dati di qualità sia a quelli di velocità.

**Lettura delle tabelle.** Nella tabella standard, i vincitori di qualità sono in grassetto rosso scuro e i vincitori di velocità in grassetto blu scuro. I valori migliori nella colonna di riepilogo sono sottolineati. Nella **Fancy table**, ogni riga è un compito del benchmark e ogni modello ha la propria colonna. Il passaggio del mouse su un compito o su un'anteprima di risposta ne mostra il contenuto completo. L'anteprima è abbreviata solo sullo schermo. Le esportazioni contengono la domanda originale completa e la risposta del modello.

<a id="72-export"></a>
### 7.2 Esportazione

Le esportazioni usano gli argomenti, il riepilogo, le metriche e l'aggregazione correnti.

| Formato | Risultato |
| --- | --- |
| **SVG** | Il grafico come grafica vettoriale con testo modificabile, nelle dimensioni e nel layout visualizzati |
| **JPG** | Un'immagine larga 2048 pixel con le proporzioni del grafico |
| **PDF**, **DOC**, **XLS**, **MD** | I dati del grafico come tabella, senza dover prima passare a una vista tabellare. Le esportazioni PDF e DOC della tabella Fancy conservano i suoi colori dei punteggi e la gerarchia visiva su pagine A4 in orizzontale. DOC usa il formato RTF, ampiamente compatibile. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Pagina Run benchmark">

Le esportazioni del grafico prendono il nome dal file selezionato. Le esportazioni dalla tabella visibile conservano il loro nome specifico della tabella. Le esportazioni di tabella contengono il testo completo della domanda e della risposta anche quando la vista del browser mostra un'anteprima più breve.

---

<a id="8-file-format"></a>
## 8. Formato del file

Un file di benchmark è un file `.json` posizionato direttamente in `Benchmark-prompts/`. Elenca gli argomenti. Ciascun argomento contiene i propri elementi. Ciascun elemento usa questi campi:

| Campo | Obbligatorio | Significato |
| --- | --- | --- |
| `request` | sì | La domanda mostrata al modello sottoposto a benchmark |
| `response` | sì | La risposta di riferimento convalidata |
| `accepted_answers` | no | Risposte corrette equivalenti |
| `answer_type` | consigliato | `open`, `exact`, `numeric` o `code` |
| `numeric_tolerance` | elementi numerici | Deviazione consentita, oppure vuota |
| `key_points` | elementi `open` dettagliati | Affermazioni che la risposta dovrebbe coprire, oppure vuota |
| `answers` | aggiunto da Run | Le risposte registrate (vedi sotto) |

I campi che non si applicano a un elemento restano nel file con un valore vuoto.

Ciascuna risposta registrata contiene `model_name`, `model_answer` e `response_time`. La valutazione aggiunge `score`, `evaluation_status` e `scoring_method`, oltre a `review_reason` per le risposte needs review.

Il contenuto proveniente da file e modelli viene mostrato come testo semplice e non può eseguire nulla nel browser.

---

<a id="9-current-limits"></a>
## 9. Limiti attuali

- La valutazione dei punti chiave con il modello di embedding richiede un modello locale calibrato. Le contraddizioni vengono rilevate solo come inversioni dirette per negazione.
- I modelli di embedding sconosciuti vengono rifiutati.
- Non disponibili: risoluzione manuale dei punteggi needs review, uno storico dei risultati dei benchmark precedenti e gli account.

---

<a id="10-troubleshooting"></a>
## 10. Risoluzione dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| Un file manca dall'elenco | Controllare l'estensione `.json`, che il file si trovi direttamente in `Benchmark-prompts/`, e la sintassi JSON. Quindi ricaricare la pagina. |
| Le modifiche della revisione sono scomparse dopo la riapertura del file | **Apply** non scrive il file. Lo fa il **Save** dell'elemento ([5.2](#52-the-review-result)). |
| I campi modificati dell'elemento sono scomparsi | Le modifiche non salvate si perdono quando l'anteprima viene chiusa o ricaricata. **Save** viene prima ([3.3](#33-edit-an-item)). |
| **Apply** è disabilitato | La revisione non è riuscita. Il pulsante di debug (occhio) mostra la risposta grezza. |
| **Auto review** è disabilitato per un elemento | L'elemento ha un punteggio oppure lo stato verde **Review passed**. Le risposte di riferimento valutate o superate sono protette da un'altra revisione automatica. |
| **Use LoRA** manca | Il modello selezionato non ha impostazioni LoRA salvate. Vengono configurate nella chat (vedi chat.md, sezione 1.4). |
| La valutazione ignora una risposta | Qualsiasi `score` esistente conta come elaborato, incluso uno vuoto. |
| Un elemento resta senza punteggio | La sua combinazione di tipo di risposta, punti chiave e tolleranza non è supportata ([6.2](#62-how-each-answer-is-scored)). I valori vengono modificati in [3.3](#33-edit-an-item). |
| La valutazione dei punti chiave segnala un modello non calibrato | `Qwen3-Embedding-0.6B` è il modello calibrato. La calibrazione non può essere condivisa tra modelli di embedding. |
| La valutazione si interrompe dopo **Abort** | Comportamento atteso. I punteggi già scritti restano nel file e una valutazione successiva prosegue con i rimanenti. |
| Un file manca da **Show benchmarks** | Vengono elencati solo i file con risposte valutate. È necessario eseguire prima una valutazione. |
| Un pulsante di filtro è disattivato | Il tipo di risposta non è presente nel file selezionato. I pulsanti di stato e metodo appaiono solo quando i rispettivi valori sono presenti nel file. |