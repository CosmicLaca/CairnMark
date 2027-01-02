<a id="custom-mcp-tool-examples"></a>
# Esempi di strumenti MCP personalizzati

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="./mcp-tools-examples.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/mcp-tools-examples.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Questa guida configura quattro servizi MCP direttamente in CairnMark:

- l'esempio Python incluso sul meteo
- l'esempio Python incluso sulle informazioni di borsa
- un server AntV Chart MCP installato localmente
- un server LibreOffice MCP installato localmente

Tutti e quattro sono servizi CairnMark di tipo **Custom**. Non richiedono alcuna configurazione MCP in llama.cpp e nessuno strumento viene configurato all'interno di llama.cpp.

Il database MCP, gli interruttori salvati, le credenziali, i pacchetti Node installati e il file privato `services/mcp.json` sono dati locali. Ogni installazione aggiunge i servizi tramite l'applicazione e salva le proprie impostazioni.

---

<a id="1-prepare-cairnmark"></a>
## 1. Preparare CairnMark

Si esegue prima l'installazione normale di CairnMark. I comandi presuppongono un terminale PowerShell aperto nella directory principale del repository:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

L'ambiente Python principale fornisce già il pacchetto Python MCP utilizzato da `weather_server.py` e `stock_server.py`. Questi due esempi non richiedono ambienti virtuali separati.

**Add new custom MCP service** si trova nell'icona dello strumento sotto il campo di input della chat in **Home**. Un servizio locale stdio richiede i seguenti campi:

| Campo | Scopo |
| --- | --- |
| Name | Nome univoco del servizio mostrato in CairnMark |
| Timeout (ms) | Durata massima di avvio, individuazione e chiamata |
| Command | Percorso assoluto di Python, Node.js o di un altro eseguibile |
| Args (JSON array) | Matrice JSON contenente lo script del server e gli argomenti |

I campi endpoint, username e password sono presenti per impostazione predefinita. I quattro server stdio non utilizzano endpoint e username, quindi l'endpoint resta vuoto. L'esempio sulle azioni borsistiche utilizza il campo password per la propria chiave API.

**Add tool** avvia il comando, esegue l'individuazione MCP e aggiunge il servizio solo quando questo è raggiungibile. Successivamente:

1. Il servizio genitore Custom viene attivato.
2. Il servizio viene espanso e vengono attivati solo i sottostrumenti necessari.
3. **Save** nelle impostazioni MCP salva la configurazione.
4. Un clic destro sull'icona dello strumento attiva l'uso globale degli strumenti, seguito dal salvataggio delle impostazioni globali.

Per i flussi di lavoro con i documenti, una configurazione iniziale utile prevede 15 cicli di chiamata degli strumenti, 30 chiamate totali e due errori consecutivi. Le richieste brevi di meteo e dati di borsa richiedono normalmente una o due chiamate.

---

<a id="2-weather-example"></a>
## 2. Esempio sul meteo

<a id="what-it-uses"></a>
### Che cosa utilizza

`mcp_tools/weather_server.py` è un server MCP stdio Python locale. Contatta le API pubbliche di geocodifica e previsioni Open-Meteo tramite HTTPS. Necessita di accesso a Internet e non richiede una chiave API.

| Strumento | Scopo |
| --- | --- |
| `get_current_weather` | Condizioni attuali per un luogo indicato per nome |
| `get_weather_forecast` | Una previsione giornaliera da uno a sette giorni |

Il meteo attuale supporta i gradi Celsius o Fahrenheit e le unità di velocità del vento `kmh`, `mph`, `ms` e `kn`. Le richieste di previsione supportano da uno a sette giorni.

<a id="verify-the-files"></a>
### Verificare i file

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Entrambi i comandi restituiscono `True`. Dopo i requisiti normali di CairnMark non è necessaria alcuna ulteriore installazione di pacchetti.

<a id="add-the-custom-service"></a>
### Aggiungere il servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

PowerShell genera i valori esatti locali:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

Il primo output viene inserito in **Command**, la matrice JSON in **Args**. Endpoint, username e password restano vuoti. **Add tool** aggiunge il servizio. Entrambi i sottostrumenti meteo vengono attivati e la configurazione viene salvata.

<a id="test-prompts"></a>
### Prompt di prova

> Usa lo strumento Weather per riportare il meteo attuale di Budapest, Ungheria.
> Includi l'orario dell'osservazione, la temperatura, la temperatura percepita,
> l'umidità, le precipitazioni, la velocità del vento e la fonte.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="Area di lavoro della chat CairnMark">

> Usa lo strumento Weather forecast per una previsione di cinque giorni per
> Londra, Regno Unito. Restituisci una tabella Markdown con data, condizioni,
> temperatura minima e massima e probabilità massima di precipitazione.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="Area di lavoro della chat CairnMark">

---

<a id="weather-troubleshooting"></a>
### Risoluzione dei problemi del meteo

| Problema | Causa e soluzione |
| --- | --- |
| Nome del luogo ambiguo | Si aggiunge il Paese o la regione al prompt. |
| `No location was found` | La geocodifica di Open-Meteo non ha restituito alcuna corrispondenza. |
| Errore di raggiungibilità | Di solito si tratta di un problema di Internet, DNS, proxy o firewall, non di un problema di configurazione MCP. |
| Errore nella previsione | Il valore `days` deve essere compreso tra 1 e 7. |

---

<a id="3-stock-information-example"></a>
## 3. Esempio sulle informazioni di borsa

<a id="what-it-uses-1"></a>
### Che cosa utilizza

`mcp_tools/stock_server.py` è un server MCP stdio Python locale basato su Alpha Vantage. Richiede l'accesso a Internet e una chiave API Alpha Vantage. I dati finanziari restituiti hanno scopo informativo e non costituiscono un consiglio di investimento.

| Strumento | Scopo |
| --- | --- |
| `search_stock_symbols` | Indica i simboli ticker di azioni, ETF o fondi comuni di investimento |
| `get_stock_quote` | Recupera la quotazione di fine giornata più recente disponibile |
| `get_daily_stock_prices` | Recupera da una a 100 righe OHLCV giornaliere recenti |

Il livello API gratuito può restituire dati in ritardo o di fine giornata e può applicare limiti alle richieste. CairnMark segnala gli errori del fornitore e non inventa valori.

<a id="verify-the-files-1"></a>
### Verificare i file

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

<a id="add-the-custom-service-1"></a>
### Aggiungere il servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | La chiave API Alpha Vantage |

PowerShell genera i valori del comando e degli argomenti:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Endpoint e username restano vuoti. La chiave API viene inserita solo in **Password**. CairnMark archivia i campi password in forma cifrata e fornisce il valore al processo del server. La chiave non viene inserita nel comando, negli argomenti, nell'URL né nella risposta della chat.

**Add tool** aggiunge il servizio. Il servizio genitore e i sottostrumenti di borsa necessari vengono attivati e la configurazione viene salvata.

<a id="test-prompts-1"></a>
### Prompt di prova

> Usa lo strumento Stock per cercare il simbolo ticker di International Business
> Machines. Restituisci simbolo, nome dell'azienda, regione, valuta e punteggio
> di corrispondenza.

> Usa lo strumento Stock per recuperare la quotazione IBM più recente disponibile.
> Includi la data di negoziazione, apertura, massimo, minimo, prezzo, chiusura
> precedente, variazione, variazione percentuale, volume, aggiornamento dei dati
> e fonte.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="Area di lavoro della chat CairnMark">

> Usa lo strumento Stock per recuperare i dieci prezzi giornalieri più recenti di
> MSFT e presenta data, apertura, massimo, minimo, chiusura e volume in una tabella.

<a id="stock-troubleshooting"></a>
### Risoluzione dei problemi delle azioni borsistiche

| Problema | Causa e soluzione |
| --- | --- |
| `An Alpha Vantage API key is required` | Il campo password è vuoto o non è stato salvato. |
| Risposte `Information` o `Note` del fornitore | Di solito si tratta di un limite dell'API. |
| Ticker incerto | Una ricerca del simbolo prima della richiesta della quotazione risolve il problema. |
| Chiave API nell'endpoint o nel prompt | La chiave appartiene solo a **Password**. |

---

<a id="4-antv-chart-mcp"></a>
## 4. AntV Chart MCP

<a id="install-locally"></a>
### Installare localmente

Un manifesto di pacchetti con versioni fissate è archiviato in `mcp_tools/antv-chart`. La cartella `node_modules` è dato dell'installazione locale. È richiesto Node.js 18 o successivo.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

Il comando finale restituisce `True`. Il manifesto fissa `@antv/mcp-server-chart` alla versione `0.9.10`.

<a id="add-the-custom-service-2"></a>
### Aggiungere il servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Percorso assoluto restituito da `(Get-Command node).Source` |
| Args | Percorso del server dei grafici, seguito da `--transport`, `stdio` |

PowerShell genera i valori per il modulo:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Endpoint, username e password restano vuoti. **Add tool** aggiunge il servizio. Il servizio genitore e solo i generatori di grafici previsti vengono attivati.

<a id="test-prompts-2"></a>
### Prompt di prova

> Usa AntV Chart per creare un grafico a linee dei ricavi mensili: gennaio 12000,
> febbraio 14500, marzo 13200, aprile 17800, maggio 19300, giugno 22100.
> Intitola il grafico "First Half Revenue", etichetta l'asse Y come "USD" e
> restituisci il grafico generato.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="Area di lavoro della chat CairnMark">

> Usa AntV Chart per creare un grafico con due assi. Mesi: Jan, Feb, Mar, Apr,
> May. Vendite: 120, 150, 135, 180, 210. Percentuali del margine di profitto:
> 12, 15, 14, 18, 21. Usa colonne per le vendite e una linea per il margine di
> profitto.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="Area di lavoro della chat CairnMark">

<a id="chart-responses-and-downloads"></a>
### Risposte e download dei grafici

Il processo MCP viene eseguito localmente e il risultato del grafico può essere ospitato in un URL di immagine esterno. CairnMark controlla il tipo MIME della risposta. Quando l'URL restituisce un'immagine, con o senza estensione del file, la bolla dell'assistente mostra un'anteprima dell'immagine, un'azione di ricerca inversa per immagine e un pulsante di download.

Quando l'host remoto successivamente scade o blocca l'URL, una chat salvata conserva il collegamento mentre l'immagine non è più disponibile. Le immagini dei grafici importanti vengono scaricate finché sono accessibili.

<a id="antv-troubleshooting"></a>
### Risoluzione dei problemi di AntV

| Problema | Causa e soluzione |
| --- | --- |
| **Add tool** non riesce | Il percorso assoluto di Node e il percorso `build/index.js` devono essere verificati. |
| `node_modules` mancante | Si esegue di nuovo `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` dopo un clone recente o l'eliminazione della directory `node_modules`. |
| Appare un hyperlink invece di un'immagine | L'URL non ha restituito un tipo MIME di immagine oppure non è stato raggiungibile. |
| Il modello sceglie il tipo di grafico sbagliato | Vengono attivati solo i sottostrumenti di grafici necessari per il prompt. |

---

<a id="5-libreoffice-mcp"></a>
## 5. LibreOffice MCP

<a id="requirements-and-local-files"></a>
### Requisiti e file locali

LibreOffice viene installato prima localmente. L'integrazione utilizza il Python integrato in LibreOffice, poiché tale interpretatore include il bridge UNO necessario.

L'integrazione locale è composta da:

- `mcp_tools/libreoffice_server.py`, il launcher di CairnMark
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, il server MCP
- `mcp_tools/lo-profile-custom/`, dati di profilo locale generati
- `Generated-documents/`, documenti generati in output

Il profilo e i documenti generati sono dati locali. Il server LibreOffice MCP incluso è con licenza Apache-2.0. Non sono richiesti un contenitore Docker né l'installazione separata di pacchetti Python.

I comandi seguenti verificano l'installazione e individuano il Python integrato in LibreOffice. Il percorso è una posizione comune di Windows e cambia quando LibreOffice viene installato in un'altra posizione:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

Tutte e tre le verifiche restituiscono `True`.

<a id="add-the-custom-service-3"></a>
### Aggiungere il servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Percorso assoluto di `program/python.exe` di LibreOffice |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

PowerShell genera il valore dell'argomento:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Endpoint, username e password restano vuoti. **Add tool** aggiunge il servizio. La generazione di documenti Writer richiede almeno questi sottostrumenti:

- `lo_new`
- `writer_append`
- `writer_insert_table`, per le tabelle
- `writer_list_styles` e `writer_set_paragraph`, per gli stili di paragrafo
- `lo_save`
- `lo_close`

Gli strumenti Calc, Impress, Draw, di conversione, di immagini e di lettura dei documenti vengono attivati solo quando un prompt li richiede.

<a id="stateful-document-workflows"></a>
### Flussi di lavoro con documenti con stato

`lo_new` o `lo_open` restituisce un ID documento. CairnMark mantiene attivo il processo MCP stdio Custom per l'intero ciclo degli strumenti dell'assistente, quindi lo stesso ID resta valido per le chiamate di aggiunta, tabella, salvataggio e chiusura. La sessione si chiude dopo la risposta dell'assistente. Un prompt crea quindi, modifica, salva e chiude il documento nell'ambito di una singola risposta.

I 15 cicli e le 30 chiamate totali consigliati consentono un flusso di lavoro Writer più lungo. Quando l'esecuzione si interrompe prima di `lo_save`, i limiti globali, l'impostazione sugli errori consecutivi e la trascrizione delle chiamate degli strumenti dell'assistente indicano la causa.

<a id="output-collision-safe-names-and-downloads"></a>
### Output, nomi a prova di collisione e download

I nomi di salvataggio relativi vengono scritti all'interno di `Generated-documents`. Il launcher limita l'accesso ai file di LibreOffice a quella directory di output.

Il salvataggio con nome di LibreOffice non sovrascrive mai una destinazione esistente. Il primo salvataggio conserva il nome richiesto. Quando il nome esiste, il server aggiunge la data e l'ora locali fino ai secondi:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Una seconda collisione entro lo stesso secondo riceve un suffisso numerico aggiuntivo. Il risultato dello strumento restituisce il percorso effettivo. CairnMark mostra quel nome file nella bolla dell'assistente come una carta documento con una freccia di download.

Le carte documento vengono ripristinate quando si ricarica una chat attiva, si riprende una conversazione salvata o si importa un'esportazione di chat di CairnMark, purché il file a cui si fa riferimento esista all'interno di `Generated-documents`. Il JSON della chat non integra i byte del documento. Per spostare una conversazione in un'altra installazione è necessario copiare separatamente `Generated-documents`.

<a id="writer-test-prompt"></a>
### Prompt di prova per Writer

> Usa gli strumenti LibreOffice per creare un documento Writer formattato
> professionalmente sul tema delle energie rinnovabili. Aggiungi il titolo
> "Renewable Energy Outlook 2035" utilizzando uno stile titolo o intestazione.
> Scrivi sezioni consistenti sull'energia solare, l'energia eolica e l'accumulo
> di energia. Inserisci una tabella con le colonne Technology, Typical
> Efficiency, Main Advantage, Main Challenge e Outlook. Aggiungi una
> conclusione. Salva il documento come `renewable-energy-outlook-2035.docx`,
> quindi chiudilo.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="Area di lavoro della chat CairnMark">

Il server supporta gli stili di paragrafo e le tabelle strutturate. Il suo strumento `writer_insert_table` non espone colori di sfondo granulari delle celle né formattazione in grassetto delle singole celle. Il modello segnala la formattazione non supportata e non afferma di averla applicata.

<a id="libreoffice-troubleshooting"></a>
### Risoluzione dei problemi di LibreOffice

| Problema | Causa e soluzione |
| --- | --- |
| `unknown doc_id` | Un processo CairnMark precedente non aveva conservato la sessione MCP Custom. CairnMark viene riavviato dopo l'aggiornamento e il prompt completo viene ripetuto. |
| Nessuna carta documento | `lo_save` non si è completato, il percorso restituito si trova all'esterno di `Generated-documents` oppure il file è stato spostato o eliminato. |
| Nome file con timestamp | Atteso quando la destinazione richiesta esiste già. |
| Conflitto di porta o di profilo | Un'altra integrazione utilizza lo stesso profilo di LibreOffice. Il launcher di CairnMark utilizza la propria pipe nominata e la directory `lo-profile-custom`. |
| LibreOffice installato fuori da `C:\Program Files\LibreOffice` | Il comando del servizio Custom è il reale `program/python.exe` e il valore predefinito `LO_MCP_SOFFICE` in `mcp_tools/libreoffice_server.py` viene aggiornato quando necessario. |

---

<a id="6-general-troubleshooting"></a>
## 6. Risoluzione generale dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| Il servizio viene rifiutato da **Add tool** | Il percorso del comando deve essere assoluto. **Args** deve essere una matrice JSON valida di stringhe, non una matrice PowerShell né una riga di comando semplice. I percorsi JSON utilizzano barre oblique o barre rovesciate escape. I comandi `Test-Path` verificano l'eseguibile e il punto di ingresso del server. Un avvio lento di LibreOffice richiede un timeout più lungo. |
| Il servizio è online ma il modello non lo utilizza | L'uso globale degli strumenti, l'interruttore genitore Custom e l'interruttore del singolo sottostrumento devono essere tutti attivati. **Refresh** va applicato dopo l'installazione di una versione diversa del pacchetto o la modifica degli strumenti esposti. Il prompt di prova indica lo strumento esplicitamente. |
| Nella risposta dell'assistente appare del testo grezzo di chiamata degli strumenti | Il modello necessita di un supporto affidabile per le chiamate degli strumenti. CairnMark supporta i modelli di chiamata grezza supportati da llama.cpp, incluso il testo Writer su più righe. L'esecuzione si interrompe comunque al limite di cicli, di chiamate totali o di errori configurato. |
| Una chat salvata o importata non dispone di download | Le carte documento vengono ricostruite dai risultati di salvataggio di LibreOffice verificati. Il file a cui si fa riferimento deve esistere in `Generated-documents`. Il record della conversazione non è un backup del documento. |

Per l'interruttore globale, la policy di esecuzione, gli stati dei servizi e il comportamento di aggiornamento, vedere **[Gestione degli strumenti MCP](./mcp-tools.md)**. SearXNG dispone della propria **[guida per la configurazione locale di SearXNG](./tool-setup.md)**.