# Configurazione dei provider di modelli

---

| <a href="../model-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/model-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/model-setup.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="./model-setup.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/model-setup.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/model-setup.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/model-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Un workspace di un provider copre server locali, API hosted ed endpoint personalizzati compatibili con OpenAI. Un modello è disponibile nelle pagine di chat e benchmark quando il relativo provider è raggiungibile e sia il provider sia il modello sono abilitati.

<img src="../setup/setup-models.jpg" width="82%" alt="Pagina di configurazione dei provider di modelli">

---

## Tipi di provider supportati

| Tipo | Provider | Comportamento di individuazione |
| --- | --- | --- |
| Multi-modello locale | llama.cpp | Legge il catalogo attivo e salva le interruzioni dei singoli modelli |
| Monomodello locale | vLLM | Salva l'endpoint e legge in tempo reale il modello attualmente caricato |
| API hosted | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Legge il catalogo del provider con una chiave API e salva le interruzioni dei modelli. I provider selezionati possono utilizzare al suo posto una CLI installata |
| Personalizzato | Qualsiasi endpoint locale compatibile | Legge un catalogo di modelli compatibile con OpenAI |

Il selettore **Model providers** filtra le schede di configurazione. Il filtro selezionato viene salvato immediatamente e ripristinato alla visita successiva. **Show all providers** azzera il filtro. **Add custom provider** apre la finestra di dialogo per il provider personalizzato e lascia il filtro invariato.

### Indicatore di stato del provider

Il cerchio numerato in ogni filtro di provider sintetizza lo stato del provider. Il pulsante del filtro stesso non subisce modifiche.

<img src="../setup/setup-models-top.jpg" width="95%" alt="Pagina di configurazione dei provider di modelli">

| Stato del provider | Cerchio numerato |
| --- | --- |
| Offline | Aspetto inattivo |
| Online, provider disattivato | Centro inattivo con un sottile bordo giallo |
| Online, provider attivato | Aspetto attivo con riempimento giallo |

L'indicatore mostra la raggiungibilità del provider e l'interruttore a livello di provider. Le interruzioni dei modelli sono indipendenti e vengono gestite all'interno della configurazione del provider.

---

| Configurazione di un provider noto                                                         | Configurazione personalizzata                                                                 | Provider personalizzato                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="../setup/setup-models-01.jpg" height="300px" alt="Workspace di configurazione dei modelli"> | <img src="../setup/setup-models-02.jpg" height="300px" alt="Workspace di configurazione dei modelli"> | <img src="../setup/setup-models-03.jpg" height="300px" alt="Workspace di configurazione dei modelli"> |

---

## Collegare un provider

Sequenza di configurazione in **Setup models**:

1. Si sceglie un provider e **Open setup** ne apre la finestra di dialogo.
2. Si inseriscono l'indirizzo e la porta locali, oppure la chiave API del provider hosted.
3. **Read Models** carica il catalogo.
4. Vengono abilitate le voci del catalogo da conservare.
5. **Save Configuration** archivia la configurazione.
6. Il provider viene attivato dopo che il suo stato riporta online.

Le nuove configurazioni di provider iniziano disabilitate. Un provider abilitato che diventa irraggiungibile viene disattivato automaticamente, così un modello non disponibile non può restare attivo.

<img src="../setup/setup-models-04.jpg" width="600px" alt="Workspace di configurazione dei modelli">

### Utilizzare una CLI di un provider installata

OpenAI, Anthropic, Google Gemini, OpenCode e Grok possono funzionare tramite i rispettivi client a riga di comando installati localmente. CairnMark, in tal caso, non invia alcuna richiesta API diretta. I comandi sono rispettivamente `codex`, `claude`, `gemini`, `opencode` e `grok`.

La CLI viene installata, autenticata e configurata all'esterno di CairnMark. Nella finestra di dialogo **Configure provider**, l'interruttore **Via CLI** nell'area **Read Models** abilita il trasporto tramite CLI. **Read Models** elenca le voci di modello fornite dalla CLI, **Save Configuration** le archivia e il provider viene abilitato nel modo abituale.

L'interruttore mostra **CLI installed** quando l'eseguibile viene trovato. In caso contrario resta disabilitato e mostra **CLI not installed**. La disponibilità della CLI determina anche se un provider CLI salvato può riportare lo stato online ed essere abilitato.

<img src="../setup/provider-cli.jpg" width="600px" alt="Workspace di configurazione dei modelli">

Con **Via CLI** attivo:

- Il campo di inserimento della chiave API viene ignorato. La CLI utilizza la propria autenticazione e la propria configurazione. Una chiave API CairnMark salvata in precedenza viene conservata per un successivo utilizzo con le API dirette e non viene passata al processo CLI.
- **Read Models** legge dal client installato. Codex, Claude e Gemini utilizzano il modello presente nella loro configurazione locale, oppure mostrano **Client-configured default** quando non viene trovato un modello esplicito. OpenCode e Grok possono restituire i propri elenchi di modelli CLI disponibili.
- Le voci restituite utilizzano le interruzioni di modello normali. **Client-configured default** indica una scelta del modello gestita interamente dal client del provider.
- I selettori di modello indicano il trasporto, ad esempio `OpenCode.CLI::model-name` oppure `OpenAI.CLI::Client-configured default`.
- La chat, la creazione di benchmark, l'esecuzione di benchmark e la valutazione basata sui modelli utilizzano il trasporto CLI ogni volta che il provider selezionato è salvato in modalità CLI.

La modalità con chiave API diretta viene ripristinata con **Via CLI** disattivato, una nuova lettura del catalogo e un salvataggio. Entrambi i trasporti condividono un unico stato di attivazione/disattivazione a livello di provider. Il trasporto salvato stabilisce quale catalogo e quale percorso di esecuzione vengono utilizzati.

La modalità CLI supporta solo richieste di testo. Gli allegati di CairnMark e le chiamate agli strumenti CairnMark MCP non sono disponibili tramite gli adapter CLI.

### Esempi di endpoint locali

Valori locali tipici:

- llama.cpp: `http://127.0.0.1` e porta `8080`
- vLLM: `http://127.0.0.1` e porta `8001`
- un server desktop compatibile con OpenAI: l'host e la porta visualizzati, spesso `http://127.0.0.1:1234`

Fanno fede i valori riportati dal server in esecuzione. CairnMark stesso resta vincolato a localhost mentre contatta un altro endpoint locale.

---

## Aggiungere un provider personalizzato

**Add custom provider** è destinato alle applicazioni locali che espongono un catalogo di modelli compatibile con OpenAI e un'API di chat completions. La finestra di dialogo richiede:

1. Un nome visualizzato univoco.
2. L'indirizzo e la porta del server.
3. Una chiave API, solo se il server locale la richiede.

La lettura del catalogo, la selezione dei modelli e il salvataggio completano la configurazione.

---

## Gestione delle chiavi API

Le chiavi dei provider hosted vengono cifrate prima di essere archiviate localmente. La chiave di cifratura viene archiviata separatamente in `.secret/encryption.key`. Le chiavi salvate non vengono restituite al browser.

`instance/` e `.secret/` vengono sottoposte a backup insieme. Il ripristino dei soli database rende illeggibili le credenziali cifrate.

---

## Parametri del modello

I modelli locali llama.cpp e vLLM possono esporre parametri di campionamento predefiniti. CairnMark li memorizza nella cache per `provider::model`. L'apertura successiva della finestra dei parametri legge la cache.

L'eliminazione della riga in cache di un modello locale fa sì che la successiva apertura della finestra recuperi i valori predefiniti aggiornati. I parametri aggiuntivi della finestra valgono solo per la sessione. **Save setup** archivia soltanto i campi principali della chat descritti nella **[guida alla chat](chat.md)**.

---

## Configurazione del modello e funzionalità

Ogni riga di modello in una configurazione di provider dispone di un pulsante **Model setup**. Esso apre la finestra **Model settings**, in cui vengono definiti la dimensione del contesto e i flag delle funzionalità quando il provider non li riporta tramite un'API (provider hosted).

<img src="../setup/model-setup.jpg" width="400px" alt="Workspace di configurazione dei modelli">

- **n_ctx**: dimensione del contesto in token. Per llama.cpp segue la modalità iniziale rilevata (`n_ctx`, `fit_off` oppure `fit_on`). Per i provider hosted viene archiviata per il livello API selezionato (predefinito `Free`).
- **Modalities**: supporto per input visivi, video e audio. I valori salvati controllano i pulsanti di caricamento dei supporti nella chat.
- **Chat template capabilities**: flag di supporto per le chiamate a strumenti e per gli strumenti. I valori salvati controllano l'indicatore delle funzionalità per gli strumenti e l'icona degli strumenti nei selettori di modello.
- **API tier**: solo per i provider hosted. Il livello corrisponde alla chiave di accesso e la dimensione del contesto viene archiviata per livello. La riga di stato della chat mostra `API::<tier>` (ad esempio `API::Plus`).

Valori predefiniti: `4096` token per `n_ctx`, tutte le interruzioni di modalità e strumenti disattivate, livello `Free`. I dati sulle funzionalità salvati appaiono anche come icone accanto ai nomi dei modelli nell'elenco di configurazione e nei menu a discesa dei selettori di modello in tutta l'applicazione.

---

## Filtro per provider nel selettore di modelli

I menu a discesa del selettore di modello nelle pagine della chat, di creazione del benchmark ed esecuzione del benchmark includono un filtro compatto per il provider sopra l'elenco.

<img src="../chat/model-filter.jpg" width="400px" alt="Workspace di configurazione dei modelli">

- **All** è sempre disponibile e mostra tutti i modelli attivi.
- Ulteriori pulsanti appaiono solo per i provider che sono online e abilitati.
- Un pulsante di provider limita il menu a discesa ai modelli di quel provider.
- Ogni pagina memorizza il proprio filtro e lo ripristina alla riapertura.

## Risoluzione dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| Non è possibile abilitare un provider | Verificare che la configurazione sia salvata, nonché l'indirizzo, la porta, il tipo di chiave API, le autorizzazioni dell'account e la disponibilità del provider. Leggere di nuovo il catalogo dopo aver modificato le credenziali. Per vLLM, il server necessita di un modello caricato. |
| Un modello manca nelle pagine della chat o del benchmark | Il provider deve essere online e abilitato e l'interruttore del modello deve essere attivo. La configurazione deve essere salvata dopo la modifica delle interruzioni dei modelli. Per un provider monomodello in tempo reale, la pagina richiede un ricaricamento dopo che il server ha cambiato modello. |
| Una richiesta al catalogo di un provider hosted non riesce | Gli errori del provider vengono sintetizzati senza esporre dati riservati. La chiave deve appartenere al provider selezionato. Una chiave Groq, ad esempio, non funziona come chiave xAI Grok. Quando la chiave viene accettata ma l'accesso al catalogo viene negato, si applicano la fatturazione e le autorizzazioni d'uso presenti nel pannello del provider. |
| Un provider CLI non riesce a leggere i modelli o a eseguire una richiesta | Verificare che la CLI sia nel `PATH` e che la finestra di configurazione mostri **CLI installed**. Eseguire il client del provider direttamente per confermare che sia autenticato e completi una richiesta con la sua configurazione attuale. Riaprire la configurazione del provider, eseguire **Read Models** e salvare il catalogo CLI aggiornato. **Client-configured default** viene modificato nella configurazione della CLI del provider. **Via CLI** disattivato con una configurazione con chiave API salvata ripristina l'accesso API diretto. |