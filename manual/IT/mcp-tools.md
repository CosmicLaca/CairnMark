# Gestione degli strumenti MCP

---

| <a href="../mcp-tools.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/mcp-tools.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="./mcp-tools.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/mcp-tools.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Gli strumenti MCP abilitati possono essere messi a disposizione dei modelli di chat compatibili. L'accesso agli strumenti è disattivato al primo avvio. Tre livelli di interruttore lo controllano: l'interruttore globale, l'interruttore del servizio principale e i singoli interruttori delle sottoutilità.

---

| Configurazione dello strumento principale                                                                             | Configurazione dello strumento                                                                                | Impostazione dell'endpoint                                                                          |
|--------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="../tools/tool-setting-01.jpg" height="300px" alt="Impostazione dello strumento MCP"> | <img src="../tools/tool-setting-02.jpg" height="300px" alt="Impostazione dello strumento MCP"> | <img src="../tools/tool-setting-03.jpg" height="300px" alt="Impostazione dello strumento MCP"> |
 
---

## Fonti di connessione

| Fonte | Proprietà | Rilevamento |
| --- | --- | --- |
| llama.cpp | Il server llama.cpp attivo | Il server si avvia con la propria configurazione MCP |
| Personalizzata | CairnMark | Le dichiarazioni sono archiviate in `services/mcp.json` (stdio o HTTP streamable) |

Un servizio può esistere in entrambe le fonti. I nomi qualificati quali `llama::searxng` e `custom::searxng` mantengono separate le relative impostazioni salvate.

---

## Prima configurazione

Il pulsante degli strumenti nella schermata Home apre le **impostazioni MCP**. La prima configurazione si svolge nel modo seguente:

1. In assenza di una configurazione personalizzata, ne viene creata una nuova oppure vengono importate da OpenCode le dichiarazioni MCP utilizzabili.
2. Un servizio raggiungibile viene espanso.
3. Vengono abilitati il relativo interruttore principale e soltanto le sottoutilità necessarie.
4. Vengono compilati i campi di configurazione specifici del servizio.
5. **Save** archivia la configurazione.
6. Un clic con il tasto destro sul pulsante degli strumenti abilita l'uso globale degli strumenti, seguito da un nuovo salvataggio.

<img src="../tools/first-mcp.jpg" height="400px" alt="Impostazione dello strumento MCP">

L'importazione da OpenCode è proposta soltanto durante la prima configurazione e non viene mai eseguita automaticamente. Le dichiarazioni di connessione private restano in `services/mcp.json`.

---

## Moduli di configurazione specifici del servizio

Alcuni servizi forniscono un modulo di configurazione. Tipi di campo supportati: testo, password, intero, elenco, interruttore booleano ed endpoint. I moduli esistono per SearXNG, PostgreSQL, ComfyUI, Wikipedia, `yfmcp` e `yahoo-finance-mcp-server`.

I campi password sono archiviati in forma cifrata. I valori vengono utilizzati soltanto per le chiamate al servizio e non vengono restituiti al browser.

---

## Salvataggio, verifica dello stato e aggiornamento

- **Save** archivia le impostazioni e gli stati degli interruttori dei servizi che erano raggiungibili durante la sessione corrente della finestra modale.
- **Status check** ripete le verifiche di raggiungibilità. Le definizioni degli strumenti nella cache e gli interruttori salvati restano invariati.
- **Refresh** rileva di nuovo le sottoutilità personalizzate e sostituisce le definizioni nella cache relative a quel servizio.
- **Cancel** chiude la finestra modale senza archiviare i campi modificati.

<img src="../tools/tool-setup.jpg" height="400px" alt="Impostazione globale dello strumento MCP">

**Status check** serve in caso di problemi di disponibilità. **Refresh** va usato quando un servizio aggiunge, rimuove o rinomina degli strumenti.

---

## Stato globale degli strumenti e politica di esecuzione

Un clic con il tasto destro sull'icona degli strumenti sotto il campo di immissione della chat apre **Tool status**. Le impostazioni si applicano a ogni fonte MCP e vengono archiviate con **Save**:

| Impostazione | Predefinito | Scopo |
| --- | ---: | --- |
| Enable/Disable tools | Off | Sospende o consente tutti i servizi di strumenti archiviati senza modificarne i singoli interruttori |
| Automatic tool scope | Off | Abilita l'ambito rapido della schermata Home per scegliere gli strumenti specifici messi a disposizione del modello |
| Maximum tool-call rounds | 15 | Limita i cicli di continuazione modello-strumento per ogni risposta; intervallo 1–20 |
| Maximum total tool calls | 30 | Limita tutte le chiamate in una risposta, incluse le chiamate parallele; intervallo 1–100 |
| Stop after consecutive failures | 2 | Interrompe l'esecuzione degli strumenti dopo errori ripetuti; intervallo 1–10 |
| Maximum result characters | 20.000 | Tronca ogni risultato dello strumento prima che venga restituito al modello; intervallo 1.000–500.000 |
| Tool-use policy | Automatic | Controlla quando le definizioni abilitate vengono inviate al modello |
| Add tool guidance to system prompt | On | Aggiunge istruzioni valide solo per l'esecuzione e i nomi degli strumenti abilitati |
| Tool guidance template | Built in | Consente di personalizzare le istruzioni di esecuzione; `{tools}` riceve l'elenco dell'ambito rapido o l'elenco completo degli strumenti qualificati |
| Capture webpage preview | On | Crea screenshot al passaggio del puntatore per i collegamenti ordinari a pagine pubbliche nelle risposte dell'assistente |
| Webpage preview timeout | 2 secondi | Limita la cattura di ogni pagina; intervallo 1–30 secondi |

<img src="../tools/tool-global.jpg" height="550px" alt="Impostazione globale dello strumento MCP">

L'interruttore globale lascia invariati la scelta del servizio e delle sottoutilità. Off le sospende. On ripristina l'insieme selezionato in precedenza.

### Ambito automatico degli strumenti

<a id="automatic-tool-scope"></a>
Le definizioni degli strumenti consumano il contesto di input e vengono inviate di nuovo in ogni ciclo di continuazione del modello. Con molti servizi abilitati, gli schemi possono richiedere una quantità di token di input notevolmente superiore a quella del prompt dell'utente.

**Automatic tool scope** aggiunge una freccia di configurazione rapida accanto all'icona degli strumenti nella schermata Home. Il menu a fisarmonica orizzontale elenca tutti i servizi principali abilitati. Un LED rosso contrassegna un servizio con almeno una sottoutilità selezionata, un LED grigio un servizio privo di sottoutilità selezionate. Un clic sul nome di un servizio ne apre il menu delle sottoutilità. Un clic su una sottoutilità la alterna tra rosso e grigio.

Un servizio con più di quattro sottoutilità mostra un interruttore **All sub-tools** nella prima riga del menu a discesa. On seleziona tutte le sottoutilità elencate, Off le deseleziona. I servizi con quattro o meno sottoutilità omettono l'interruttore.

L'ambito rapido è una lista di autorizzazioni per la richiesta, applicata alle **impostazioni MCP**:

<img src="../tools/tool-autoscope.jpg" width="95%" alt="Impostazione globale dello strumento MCP">

- Non abilita mai un servizio o una sottoutilità disabilitato nelle impostazioni MCP.
- Un servizio principale diventa grigio automaticamente quando tutte le sue sottoutilità sono su Off.
- Con tutte le sottoutilità dell'ambito rapido su Off, l'icona principale degli strumenti diventa inattiva e nessuna definizione di strumento viene inviata.
- La modifica di un LED altera soltanto lo stato corrente del browser.
- **Send** archivia l'ambito rapido corrente. Al ricaricamento della schermata Home viene ripristinata la stessa selezione.

Con **Automatic tool scope** abilitato, `{tools}` nel modello di istruzioni riceve soltanto i nomi selezionati, senza provider:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

Queste istruzioni vengono aggiunte al prompt di sistema in uscita e soltanto gli strumenti i cui nomi `Service: tool` compaiono nell'elenco generato vengono messi a disposizione. La formulazione del prompt dell'utente non ha alcun ruolo nella selezione degli strumenti. Gli schemi visibili al modello e le istruzioni di sistema corrispondono quindi al menu a fisarmonica.

<img src="../tools/auto-scope.jpg" width="95%" alt="Impostazione globale dello strumento MCP">

Con **Automatic tool scope** su Off, il menu a fisarmonica viene nascosto e l'insieme completo degli strumenti abilitati resta attivo. `{tools}` conserva allora le identità qualificate, quali `custom::Time::get_current_time`.

Politiche di uso degli strumenti:

- **Automatic:** il modello sceglie gli strumenti abilitati quando risulta utile.
- **Ask before each response:** un prompt richiede il permesso prima che gli strumenti abilitati vengano inviati con la richiesta.
- **Manual only:** gli strumenti vengono messi a disposizione soltanto quando il messaggio dell'utente inizia con `/tool` o `/tools`.

Le istruzioni sugli strumenti vengono aggiunte soltanto al momento della richiesta. Il prompt di sistema visibile e archiviato resta invariato. A un modello personalizzato privo di `{tools}` viene automaticamente aggiunto l'elenco degli strumenti visibile nella richiesta.

---

## Esecuzione degli strumenti

Con tutti e tre i livelli di interruttore abilitati, le definizioni abilitate vengono inviate al modello, ridotte da **Automatic tool scope** quando quest'ultimo è attivo. Il modello seleziona uno strumento visibile, CairnMark lo convalida ed esegue, aggiunge il risultato alla trascrizione del modello e chiede al modello di continuare. Gli strumenti con lo stesso nome provenienti da fonti diverse restano distinti.

L'esecuzione si interrompe al limite configurato di cicli, chiamate totali o errori consecutivi. CairnMark rimuove quindi le definizioni degli strumenti e richiede una risposta finale. Durante l'esecuzione, la bolla di caricamento mostra `provider::tool call... [n]`. Al termine dell'attività dello strumento, essa ritorna allo stato di riflessione normale.

In una bolla dell'assistente completata viene mostrata un'icona degli strumenti accanto a **Show API request body** quando è stato chiamato almeno uno strumento. Il suggerimento overtool elenca ciascuna identità distinta `provider::tool` utilizzata dalla risposta. Il contrassegno viene archiviato con la cronologia attiva, con le chat salvate e con le conversazioni esportate.

I servizi personalizzati stdio restano connessi per l'intero ciclo di strumenti dell'assistente. I server con stato, come LibreOffice, possono quindi creare un documento, riutilizzarne l'ID del documento nelle chiamate di modifica, salvarlo e chiuderlo prima della terminazione del processo MCP.

Un salvataggio riuscito in LibreOffice all'interno di `Generated-documents` genera una scheda del documento con un'azione di download. La scheda viene ripristinata al caricamento della cronologia attiva, alla ripresa di una conversazione salvata o all'importazione di una chat, purché il file esista localmente. Una destinazione di salvataggio esistente riceve un nome file con marca temporale e non viene sovrascritta.

---

## SearXNG

L'installazione locale di SearXNG, la configurazione dei motori, le verifiche dirette dell'API, gli esempi di ricerca di immagini, audio e video e la risoluzione dei problemi sono descritti nella **[guida alla configurazione dello strumento MCP e di SearXNG locale](./tool-setup.md)**.

## Esempi di strumenti personalizzati

- **[Esempi di strumenti MCP personalizzati](./mcp-tools-examples.md)**: installazione, valori del modulo, prompt di prova, gestione dell'output e risoluzione dei problemi per gli esempi inclusi Weather e Stock, AntV Chart e LibreOffice.
- **[Esempi MCP di Wikipedia e Yahoo Finance](./mcp-tools-examples-2.md)**: Wikipedia locale all'applicazione e due alternative a Yahoo Finance senza chiave, con installazione PowerShell, valori predefiniti controllati dallo schema, prompt di prova e istruzioni di aggiornamento.
- **[Installazione e configurazione di LanguageTool MCP](./mcp-tools-examples-languagetool.md)**: verifiche locali di ortografia, grammatica, punteggiatura e stile tramite un server LanguageTool esistente.

---

| Ricerca di una stazione radio (riproduttore sul risultato)                             | Ricerca di informazioni aggiornate                                               |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="../tools/tool-example-01.jpg" height="400px" alt="Esempio di strumento MCP"> | <img src="../tools/tool-example-02.jpg" height="400px" alt="Esempio di strumento MCP"> |


| Lettura del contenuto da locale e dal web                                    | Sintesi delle informazioni mediante ricerca web                                            |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="../tools/tool-example-03.jpg" height="400px" alt="Esempio di strumento MCP"> | <img src="../tools/tool-example-04.jpg" height="400px" alt="Esempio di strumento MCP"> |

## Risoluzione dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| Il pulsante degli strumenti è assente | Il modello attivo non segnala la capacità di chiamata degli strumenti nei parametri del modello archiviati. La riapertura della finestra modale dei parametri locali aggiorna le capacità. In alternativa, viene selezionato un modello in grado di supportarla. |
| Un servizio è offline | Comando, argomenti, URL e timeout vengono controllate in `services/mcp.json`. Per uno schema di endpoint, **Test access** controlla i valori non archiviati. Per gli strumenti llama.cpp, il server deve essere stato avviato con la configurazione MCP prevista. **Status check** va eseguito dopo la correzione dell'endpoint. |
| Uno strumento è visibile ma non viene mai chiamato | Gli interruttori globale, del servizio e della sottoutilità devono essere tutti abilitati. Una richiesta esplicita di utilizzare lo strumento, unita all'obbligo di restituire gli URL delle fonti o i fatti derivati dagli strumenti invece di esempi simulati, rende la chiamata più probabile. |