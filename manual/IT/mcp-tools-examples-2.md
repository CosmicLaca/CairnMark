| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-2.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="./mcp-tools-examples-2.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/mcp-tools-examples-2.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-2.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-2.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-2.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Questa guida installa e configura tre servizi MCP senza chiave direttamente in CairnMark:

- Wikipedia MCP: ricerca di articoli, riassunti, sezioni, collegamenti, dati chiave e argomenti correlati
- `yfmcp`: il server Yahoo Finance ricco di funzioni
- `yahoo-finance-mcp-server`: un server Yahoo Finance alternativo più piccolo

Tutti e tre sono servizi CairnMark di tipo **Custom** e non vengono aggiunti a OpenCode né a llama.cpp. I pacchetti installati, le cache di uv e il file privato `services/mcp.json` sono dati locali. Un clone nuovo di repository richiede che vengano ricreati.

Wikipedia non richiede una chiave API. Entrambi i server finanziari utilizzano endpoint non ufficiali di Yahoo Finance tramite `yfinance`. Si applicano i termini, la disponibilità, il ritardo dei dati e i limiti di richiesta di Yahoo. Il risultato ha solo scopo informativo e non costituisce un consiglio finanziario.

---

<a id="1-prepare-cairnmark"></a>
## 1. Preparare CairnMark

Si esegue prima l'installazione normale di CairnMark. PowerShell viene aperto nella radice del repository e il percorso assoluto del progetto viene conservato per i comandi successivi:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Ogni server viene aggiunto tramite **Add new custom MCP service**, nell'icona dello strumento sotto il campo di input della chat in **Home**. Dopo l'accettazione di un servizio:

1. L'interruttore genitore Custom viene attivato.
2. Il servizio viene espanso e i subtool necessari vengono attivati.
3. **Save** nelle impostazioni MCP salva la configurazione.
4. Un clic con il tasto destro sull'icona dello strumento abilita l'uso globale dello strumento, seguito da un salvataggio.
5. **Refresh** ha effetto solo dopo l'installazione di una versione che modifica l'elenco degli strumenti.

La prima fase di individuazione può richiedere più tempo, perché pipx o uv crea un ambiente Python isolato. **Command** accetta un percorso assoluto di un eseguibile e **Args** un array JSON valido.

---

<a id="2-wikipedia-mcp"></a>
## 2. Wikipedia MCP

<a id="features-and-source"></a>
### Funzioni e origine

[Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) espone la ricerca in Wikipedia, gli articoli completi, i riassunti, le sezioni, i collegamenti, le coordinate, i dati chiave e gli argomenti correlati. Supporta più lingue di Wikipedia e una memorizzazione nella cache delle risposte facoltativa.

<a id="install-python-and-pipx"></a>
### Installare Python e pipx

Wikipedia MCP viene installato in `mcp_tools/wikipedia-mcp`, separatamente dall'ambiente virtuale principale di CairnMark. Richiede Python 3.11 o successivo e pipx. Installazione di un `pipx` mancante:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

`ensurepath` può richiedere il riavvio di PowerShell. I comandi seguenti utilizzano `py -m pipx` e funzionano anche prima che la shell riavviata trovi `pipx.exe`.

Viene creata una home pipx locale all'applicazione e il server viene installato:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"

py -m pipx install wikipedia-mcp

$WikipediaCommand = (
    Resolve-Path (Join-Path $env:PIPX_BIN_DIR "wikipedia-mcp.exe")
).Path
$WikipediaCommand
Test-Path $WikipediaCommand
```

Il controllo finale restituisce `True`. Le quattro variabili `PIPX_*` restano impostate per `py -m pipx upgrade wikipedia-mcp` e per disinstallare la copia locale.

<a id="add-the-custom-service"></a>
### Aggiungere il servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Valore stampato come `$WikipediaCommand` |
| Args | `[]` |

Endpoint, nome utente e password restano vuoti. `--language` e `--enable-cache` non sono inseriti direttamente in **Args**. Il modulo di configurazione fornisce:

- un selettore della lingua con inglese come impostazione predefinita
- un interruttore **Enable response cache**, attivo per impostazione predefinita

CairnMark converte questi due campi salvati negli argomenti `--language` e `--enable-cache` del server. Per modificare la lingua servono soltanto **Set up**, la selezione della lingua e **Save**.

Il server upstream pubblica ogni operazione con un nome breve e un secondo alias con il prefisso `wikipedia_`. Entrambi sono strumenti MCP pubblici equivalenti. Viene attivato un solo insieme. I nomi più brevi sono più facili da selezionare per un modello, quindi gli alias con prefisso restano disattivati.

<a id="wikipedia-test-prompts"></a>
### Prompt di prova per Wikipedia

> Cerca “Budapest”, recuperane il riassunto, estrai cinque dati chiave e
> suggerisci tre argomenti Wikipedia correlati. Rispondi in inglese ed elenca gli
> strumenti esatti chiamati.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

Con la lingua di configurazione modificata in ungherese e salvata:

> Cerca “Béla Bartók”, riassumi l'articolo in ungherese, elenca cinque dati importanti 
> e poi elenca tre argomenti correlati. Alla fine, elenca gli strumenti utilizzati.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

<a id="wikipedia-troubleshooting"></a>
### Risoluzione dei problemi di Wikipedia

| Problema | Causa e soluzione |
| --- | --- |
| `spawn ... ENOENT` oppure un servizio offline | **Command** non è il percorso assoluto di `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`. |
| **Args** vuoto o non valido | Il valore viene corretto nell'array JSON `[]`. |
| Risposta da un'edizione di Wikipedia sbagliata | Si riapre **Set up**, si conferma la lingua e si salvano le impostazioni del servizio. |
| Titolo dell'articolo ambiguo | Si esegue prima una ricerca. Un titolo esatto restituito viene poi passato agli strumenti di riassunto o articolo. |
| Strumenti duplicati | Di ogni coppia di alias breve/con prefisso resta attivato solo uno. |

---

<a id="3-install-uv-for-the-yahoo-finance-servers"></a>
## 3. Installare uv per i server Yahoo Finance

Entrambi i server Yahoo Finance utilizzano `uvx`. Verifica dell'installazione esistente:

```powershell
uv --version
uvx --version
```

Un comando mancante viene installato con Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

Dopo l'installazione PowerShell viene chiuso e riaperto, la radice del repository viene aperta di nuovo e `$ProjectRoot` viene ricreato. Percorso assoluto del runner:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

Nelle sezioni seguenti la cache di ciascun pacchetto viene collocata nella propria sottocartella `mcp_tools`.

---

<a id="4-yfmcp"></a>
## 4. yfmcp

<a id="features-and-local-installation"></a>
### Funzioni e installazione locale

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) espone la ricerca di ticker, le informazioni sulla società, lo storico dei prezzi, le notizie, i bilanci, i dati sui fondi, gli holder, le opzioni, i dati degli analisti, i leader di settore e i screener.

La cache locale viene creata e la versione corrente viene prescaricata:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

L'ultimo comando avvia il server MCP stdio e attende un client. `Ctrl+C` lo interrompe al termine del download e all'avvio del server. L'installazione nella cache resta.

Array di argomenti JSON per CairnMark:

```powershell
$YfmcpArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YfmcpCache,
    "yfmcp@latest"
)
ConvertTo-Json -InputObject $YfmcpArgs -Compress
```

<a id="add-the-custom-service"></a>
### Aggiungere il servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Valore stampato come `$Uvx` |
| Args | JSON stampato da `$YfmcpArgs` |

Endpoint, nome utente e password restano vuoti. L'argomento `--offline` fa sì che gli avvisi normali utilizzino la cache locale e omettano il controllo su PyPI.

Il modulo di configurazione fornisce valori predefiniti per:

- periodo dello storico e intervallo dei prezzi
- inclusione dei dati pre-market e post-market
- bilanci annuali, trimestrali o degli ultimi 12 mesi
- opzioni call, put o entrambi i tipi
- tipo di ricerca quotazioni/notizie
- numero di risultati principali per settore
- area geografica dello screener

Questi sono valori predefiniti per le chiamate agli strumenti e non argomenti di avvio di uvx. Un valore salvato viene trasmesso solo agli strumenti il cui schema di input MCP prevede quel campo. Ha la priorità un argomento scelto dal modello per la richiesta corrente.

<a id="yfmcp-test-prompts"></a>
### Prompt di prova per yfmcp

> Individua il ticker USA di Toyota, recuperane le informazioni
> sulla società, le notizie più recenti e lo storico dei prezzi giornalieri degli
> ultimi cinque giorni. Presenta i prezzi in una tabella Markdown ed elenca ogni
> strumento chiamato.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

> Recupera le date di scadenza delle opzioni AAPL, seleziona la data
> disponibile più vicina e riassumi sia le call sia le put per quella data. Indica
> chiaramente la data di scadenza e identifica gli strumenti utilizzati.
> 
> <img src="../tools/tool-yfmcp-02.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

> Mostra le dieci società più grandi del settore Technology e poi
> recupera informazioni dettagliate sul ticker della prima società. Specifica che
> la fonte Yahoo Finance non è ufficiale.
> 
> <img src="../tools/tool-yfmcp-03.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

<a id="yfmcp-troubleshooting"></a>
### Risoluzione dei problemi di yfmcp

| Problema | Causa e soluzione |
| --- | --- |
| **Add tool** va in timeout al primo avvio | Il pre-download deve essere stato completato. Il timeout resta a `120000`. |
| Errore uv offline | La cache è incompleta. `--offline` viene rimosso temporaneamente, il server viene avviato una volta con successo e l'argomento viene ripristinato. |
| Lo storico intraday non riesce | Gli intervalli intraday richiedono periodi brevi compatibili. Un intervallo di un minuto non può recuperare molti mesi di storico. |
| Elenco regionale imprevisto | La ricerca del ticker può restituire elenchi regionali diversi. La borsa o il Paese viene indicato quando la società ha più simboli. |
| Il modello ha difficoltà a scegliere uno strumento | Vengono attivati solo gli strumenti necessari al flusso di lavoro. |

---

<a id="5-yahoo-finance-mcp-server"></a>
## 5. yahoo-finance-mcp-server

<a id="features-and-local-installation"></a>
### Funzioni e installazione locale

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) è un'alternativa più piccola. Espone informazioni sulle azioni, prezzi storici, notizie, operazioni societarie, bilanci, holder, date e catene delle opzioni e raccomandazioni degli analisti.

La sua cache separata viene creata e riscaldata:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

`Ctrl+C` interrompe il server dopo che ha segnalato l'avvenuto avvio. Argomenti del modulo:

```powershell
$YahooServerArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YahooServerCache,
    "yahoo-finance-mcp-server"
)
ConvertTo-Json -InputObject $YahooServerArgs -Compress
```

<a id="add-the-custom-service"></a>
### Aggiungere il servizio Custom

| Campo | Valore |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Valore stampato come `$Uvx` |
| Args | JSON stampato da `$YahooServerArgs` |

Endpoint, nome utente e password restano vuoti. Il modulo di configurazione fornisce valori predefiniti per:

- periodo e intervallo dello storico
- conti economici, stato patrimoniale e rendiconto finanziario annuali o trimestrali
- tipo di informazione sugli holder
- opzioni call o put
- raccomandazioni oppure upgrade/downgrade
- storico delle raccomandazioni in mesi

Come per `yfmcp`, un valore predefinito viene aggiunto solo quando lo strumento chiamato prevede il campo e il modello non ha fornito un valore.

<a id="alternative-server-test-prompts"></a>
### Prompt di prova per il server alternativo

> Per MSFT, recupera le informazioni sull'azione,
> lo storico giornaliero di un mese, le notizie recenti, le operazioni societarie e le
> raccomandazioni degli analisti degli ultimi sei mesi. Elenca ogni strumento chiamato.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

> Recupera il conto economico trimestrale
> di NVIDIA e gli holder istituzionali. Riassumi i valori importanti senza
> presentarli come consigli di investimento.
> 
> <img src="../tools/tool-jfmcp-02.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

> Individua le date di scadenza disponibili delle opzioni
> SPY, seleziona la data più vicina e recupera la relativa catena di opzioni call. Indica la
> data di scadenza selezionata e gli strumenti esatti utilizzati.
> 
> <img src="../tools/tool-jfmcp-03.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

<a id="alternative-server-troubleshooting"></a>
### Risoluzione dei problemi del server alternativo

| Problema | Causa e soluzione |
| --- | --- |
| I valori predefiniti della configurazione non vengono applicati | Il nome esatto del servizio carica il modulo di configurazione corrispondente. |
| La richiesta della catena di opzioni non riesce | Vengono prima recuperate le date di scadenza valide. |
| Bilanci, holder, raccomandazioni o opzioni mancanti | Non sono disponibili per ogni ticker. |
| Lo storico intraday è incompleto | Lo storico intraday di Yahoo è limitato e può essere ritardato o soggetto a limiti di frequenza. |

---

<a id="6-compare-the-two-yahoo-finance-servers"></a>
## 6. Confrontare i due server Yahoo Finance

Entrambi i server utilizzano `yfinance`, quindi i servizi si sovrappongono. Le loro interfacce MCP sono diverse. `yfmcp` è più ampio e comprende la ricerca di ticker, i fondi, gli screener e operazioni sugli analisti più dettagliate. `yahoo-finance-mcp-server` è più piccolo e più semplice da percorrere per un modello.

La chat normale utilizza un solo servizio finanziario, il che riduce l'ambiguità tra gli strumenti. Entrambi restano attivati quando si confrontano gli schemi, si verifica se un server gestisce meglio un ticker o si dimostrano fonti equivalenti.

Prompt di confronto:

> Interroga entrambi i servizi MCP Yahoo Finance Custom per ottenere le informazioni
> sulla società AAPL e lo storico dei prezzi giornalieri di un mese. Confronta i valori
> restituiti, indica chiaramente quale servizio ha fornito ciascun risultato, segnala
> eventuali differenze ed elenca ogni strumento chiamato. Non fornire consigli di investimento.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

Le due risposte possono essere diverse, perché i server possono selezionare campi `yfinance` diversi, formattazioni, versioni delle dipendenze o momenti della richiesta diversi. La concordanza tra i due wrapper non è una conferma indipendente, perché entrambi utilizzano Yahoo Finance.

---

<a id="7-updating-the-local-installations"></a>
## 7. Aggiornamento delle installazioni locali

Wikipedia viene aggiornato con le variabili pipx locali all'applicazione utilizzate durante l'installazione:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Ogni cache uv viene aggiornata rieseguendo il relativo comando di riscaldamento online con `--refresh`, seguito da `Ctrl+C` dopo l'avvio:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Dopo qualsiasi aggiornamento, **Refresh** nelle impostazioni MCP ricarica l'elenco degli strumenti. Gli strumenti appena aggiunti o rinominati vengono esaminati prima di essere attivati. Il modulo di configurazione potrebbe dover essere aggiornato quando un server upstream modifica i valori di argomento accettati.

Per gli interruttori globali, i limiti di esecuzione, lo stato dei servizi, il comportamento di aggiornamento e la risoluzione generale dei problemi, vedere **[Gestione degli strumenti MCP](./mcp-tools.md)**. Il primo gruppo di esempi locali è in **[Esempi di strumenti MCP personalizzati](./mcp-tools-examples.md)**.