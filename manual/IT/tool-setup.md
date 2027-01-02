# Configurazione dello strumento MCP e di SearXNG locale

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/tool-setup.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/tool-setup.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="./tool-setup.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/tool-setup.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/tool-setup.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/tool-setup.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/tool-setup.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/tool-setup.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/tool-setup.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Questa guida descrive la configurazione di un'istanza locale di SearXNG e la sua connessione a CairnMark tramite strumenti MCP gestiti da llama.cpp o strumenti MCP personalizzati. SearXNG controlla quali motori di ricerca vengono utilizzati. CairnMark controlla quali servizi, sottoutilivi e valori predefiniti della richiesta un modello può utilizzare. Entrambi i lati richiedono una configurazione.

Tutti i servizi restano associati a localhost. La configurazione è destinata all'ambiente locale a utente singolo di CairnMark e non è adatta a una distribuzione pubblica di SearXNG.

<a id="1-configure-locale-searxng"></a>
## 1. Configurare SearXNG locale

Ha effetto il file `settings.yml` del processo SearXNG in esecuzione. Può essere diverso dal file presente nella directory del codice sorgente o dell'installer scaricato. Il launcher o la variabile di ambiente `SEARXNG_SETTINGS_PATH` indicano il file attivo. SearXNG viene riavviato dopo ogni modifica.

Un punto di partenza locale pratico:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - mwmbl
      - wikipedia
      - github
      - stackoverflow

general:
  debug: false
  instance_name: "Local SearXNG"

server:
  bind_address: "127.0.0.1"
  port: 8888
  secret_key: "GENERATE_A_RANDOM_SECRET"
  limiter: false
  public_instance: false
  image_proxy: false

search:
  safe_search: 0
  default_lang: "all"
  formats:
    - html
    - json
    - csv
    - rss

outgoing:
  request_timeout: 10.0
  max_request_timeout: 20.0
  pool_connections: 100
  pool_maxsize: 20
  enable_http2: true

engines:
  - name: bing
    disabled: false
  - name: yahoo
    disabled: false
  - name: mwmbl
    disabled: false
  - name: wikipedia
    disabled: false
  - name: github
    disabled: false
  - name: stackoverflow
    disabled: false
```

Il segnaposto del secret viene sostituito con un valore univoco, ad esempio:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

L'elenco dei motori è un punto di partenza conservativo. I motori pubblici possono modificare il comportamento, rifiutare il traffico automatizzato, applicare restrizioni regionali o sospendere temporaneamente le richieste. Un piccolo insieme funzionante, regolato dopo i test, è più affidabile dell'attivazione di tutti i motori.

`safe_search: 0` significa senza restrizioni/disattivato, `1` moderato, `2` rigoroso. La disattivazione del limiter è adatta solo a un'istanza privata su localhost.

<a id="2-verificare-searxng-prima-di-configurare-cairnmark"></a>
## 2. Verificare SearXNG prima di configurare CairnMark

Un controllo diretto conferma che l'API JSON è raggiungibile e restituisce risultati in modo indipendente da CairnMark:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

La risposta della ricerca contiene un elenco `results` non vuoto. Un motore presente in `unresponsive_engines` può essere bloccato, soggetto a limiti di frequenza o sospeso temporaneamente. Se anche la richiesta diretta non restituisce risultati, la configurazione di SearXNG viene corretta prima di esaminare la chat o il modello.

<a id="3-configurare-e-verificare-la-ricerca-di-immagini"></a>
## 3. Configurare e verificare la ricerca di immagini

La ricerca di immagini di SearXNG è una **ricerca di immagini tramite query di testo**. Lo strumento MCP riceve una query come `Axel Rudi Pell concert` e restituisce le pagine di origine corrispondenti, gli URL delle miniature e gli URL delle immagini dirette. Non riceve byte di immagini caricate ed esegue nessuna corrispondenza di immagini inverse basata sui pixel.

Il file `settings.yml` attivo mantiene il formato di risposta JSON e almeno un motore di immagini funzionante. Con `keep_only`, i motori di immagini vengono elencati accanto ai motori generali necessari. Esempio minimo:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - bing images
      - google images

search:
  safe_search: 0
  formats:
    - html
    - json
```

I nomi dei motori e la loro disponibilità dipendono dalla versione di SearXNG installata. Altre versioni possono rendere disponibili motori come `duckduckgo images` o `openverse`. Sono validi solo i nomi segnalati da `http://127.0.0.1:8888/config` del server in esecuzione. Un motore può comunque essere bloccato, soggetto a limiti di frequenza o sospeso, quindi nomi aggiuntivi non garantiscono risultati aggiuntivi.

Dopo una modifica di `settings.yml` e un riavvio di SearXNG, eseguire un test diretto della ricerca di immagini:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Una risposta funzionante presenta un elenco `results` non vuoto. Le risposte dirette vuote e le `unresponsive_engines` segnalate vengono corrette in SearXNG prima di testare CairnMark.

In **MCP settings** vengono attivati il servizio principale SearXNG e il relativo sottoutilivo per la ricerca di immagini. Una selezione dei motori vuota consente al server di utilizzare tutti i motori di immagini della propria configurazione attiva, il che è adatto al primo test. Esempio di richiesta nella chat:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="Esempio di strumento MCP">

Lo stato della chiamata allo strumento SearXNG nella bolla dell'assistente conferma che lo strumento è stato eseguito. Frasi come "risultati simulati" oppure URL di esempio privi di un ciclo di chiamata allo strumento indicano che il modello ha scelto di non invocare lo strumento. Tali risultati non costituiscono una prova di una ricerca riuscita.

La ricerca per immagine inversa utilizza l'icona di ricerca sulla miniature dell'immagine caricata in una bolla della chat dell'utente. CairnMark salva una copia locale e apre Google Lens, TinEye o Yandex Images in una nuova scheda. Caricare la copia salvata in quella pagina è un'azione dell'utente che condivide l'immagine con tale soggetto terzo. CairnMark non trasmette nulla automaticamente. Questo flusso nel browser è indipendente da SearXNG e non richiede modifiche a `settings.yml`.

<a id="4-configurare-e-verificare-la-ricerca-audio-e-video"></a>
## 4. Configurare e verificare la ricerca audio e video

SearXNG suddivide le ricerche multimediali in categorie. Gli strumenti video interrogano normalmente la categoria `videos`. Gli strumenti musicali e radio interrogano normalmente `music`. Un motore di ricerca web generale non fornisce risultati in nessuna delle due categorie multimediali.

Con `keep_only`, i motori multimediali vengono aggiunti al file `settings.yml` attivo. Un punto di partenza pratico, da combinare con i motori generali e per le immagini già in uso:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - bing videos
      - youtube
      - dailymotion
      - vimeo
      - bandcamp
      - genius
      - mixcloud
      - soundcloud
      - radio browser

search:
  safe_search: 0
  formats:
    - html
    - json

engines:
  - name: bing videos
    disabled: false
  - name: youtube
    disabled: false
  - name: dailymotion
    disabled: false
  - name: vimeo
    disabled: false
  - name: bandcamp
    disabled: false
  - name: genius
    disabled: false
  - name: mixcloud
    disabled: false
  - name: soundcloud
    disabled: false
  - name: radio browser
    disabled: false
```

I nomi dei motori, le categorie e la disponibilità variano in base alla versione di SearXNG. La risposta `/config` del server in esecuzione è il riferimento. Un motore non disponibile nella versione attiva viene rimosso da `keep_only`. SearXNG viene riavviato dopo ogni modifica di `settings.yml`.

Test diretto della ricerca video:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Test diretto della ricerca musicale e radio:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Una risposta non vuota conferma che SearXNG ha restituito risultati multimediali. Un URL di un risultato può comunque essere una pagina web, non uno stream o un file multimediale riproducibile direttamente. Radio Browser serve per individuare le stazioni. Una pagina playlist restituita potrebbe richiedere l'analisi della pagina oppure l'uso di un altro sottoutilivo SearXNG per ottenere l'URL dello stream diretto di una stazione.

In **MCP settings**:

1. Il servizio principale SearXNG viene attivato.
2. Vengono attivati i sottoutilivi per la ricerca video e/o per la ricerca musicale. I nomi degli strumenti derivano dal servizio MCP connesso e possono riportare il prefisso `searxng_`.
3. **Search engine names** resta vuoto per il primo test, in modo che SearXNG utilizzi tutti i motori attivati per la categoria richiesta.
4. Dopo un test riuscito possono essere selezionati diversi nomi esatti di motori. Il campo accetta più valori e li invia come elenco.
5. **Response Format** resta su JSON per l'uso degli strumenti. Viene scelto il livello di SafeSearch, la finestra modale viene salvata e l'uso globale degli strumenti viene attivato.

Esempio di richiesta video:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="Esempio di strumento MCP">

Esempio di richiesta musicale:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="Esempio di strumento MCP">

Esempio di richiesta radio:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="Esempio di strumento MCP">

I collegamenti diretti a stream riconosciuti diventano controlli audio lazy. Un collegamento diretto viene riconosciuto tramite un'estensione audio comune o un'etichetta esplicita come **Stream URL**. Le pagine playlist e i collegamenti ordinari ai siti web restano collegamenti. Gli URL delle pagine video di YouTube e Vimeo diventano player incorporati. Gli altri fornitori video restano collegamenti esterni, a meno che non restituiscano un URL multimediale diretto supportato.

<a id="5-i-due-tipi-di-connessione-a-cairnmark"></a>
## 5. I due tipi di connessione a CairnMark

CairnMark può mostrare un servizio MCP tramite due provider indipendenti:

- Gli strumenti **llama.cpp** vengono individuati dal provider llama.cpp attivo. Il server llama.cpp deve essere già avviato con la propria configurazione MCP, ad esempio `--mcp-servers-config <path-to-mcp.json>`.
- Gli strumenti **Custom** (personalizzati) vengono dichiarati in `services/mcp.json` e avviati o contattati da CairnMark.

Le due voci possono coesistere e dispongono di impostazioni salvate separate. Il tooltip nella pagina principale le identifica come `[provider]::[service]`, ad esempio `llama.cpp::searxng` e `custom::searxng`. Le modifiche si applicano alla voce del provider in uso.

<a id="6-impostazioni-searxng-consigliate-per-cairnmark"></a>
## 6. Impostazioni SearXNG consigliate per CairnMark

L'icona dello strumento nella pagina della chat apre **MCP settings** per il servizio SearXNG:

| Impostazione | Valore |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. **Test access** conferma che l'endpoint è online. |
| Page | `1` per le ricerche ordinarie. |
| Time range | **Any time**, a meno che la domanda richieda un intervallo di date. |
| SafeSearch | `0` significa senza restrizioni/disattivato. |
| Engine selection | Inizialmente vuota. Una selezione vuota utilizza i motori attivati dalla configurazione attiva di SearXNG. I motori vengono selezionati solo dopo aver confermato i loro nomi esatti e la loro disponibilità. |
| Interruttori di servizio e sottoutilivi | L'interruttore del servizio principale e solo i sottoutilivi di cui il modello ha bisogno, ad esempio `search`. La finestra modale viene salvata. |
| Global tool use | Attivato con un clic destro sull'icona dello strumento nella pagina principale. L'icona resta cliccabile anche quando l'esecuzione degli strumenti è globalmente disattivata. |

Quando un campo della configurazione supporta più valori, CairnMark invia la selezione come elenco. Selezionare diversi motori non li installa né li attiva su SearXNG. Limita una richiesta ai nomi già disponibili sul server.

**Status check** ripete i controlli dell'endpoint senza ridescrivere ogni strumento MCP. **Refresh** si applica quando servizi o sottoutilivi sono stati aggiunti, rimossi o rinominati. Aggiorna i metadati memorizzati nella cache degli strumenti personalizzati.

<a id="7-verificare-luso-dello-strumento-nella-chat"></a>
## 7. Verificare l'uso dello strumento nella chat

Dopo il salvataggio della configurazione, una richiesta di test:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

Durante l'esecuzione, la bolla dell'assistente mostra il provider, lo strumento e il ciclo di chiamata allo strumento. Gli URL validi nella risposta finale vengono visualizzati come collegamenti.

<a id="risoluzione-dei-problemi"></a>
## Risoluzione dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| Le richieste dirette a SearXNG non restituiscono risultati | Il problema è esterno a CairnMark. `unresponsive_engines` elenca i motori che non funzionano. I motori bloccati vengono rimossi, il file `settings.yml` attivo viene verificato e SearXNG viene riavviato. I motori di ricerca possono restituire risposte HTTP 403/429 oppure essere sospesi dopo una precedente richiesta riuscita. |
| La ricerca generale funziona, ma la ricerca di immagini non restituisce risultati | La categoria `images` viene interrogata direttamente come nella sezione 3. Il file `settings.yml` attivo richiede almeno un motore per le immagini, perché un motore di ricerca generale con un nome simile non fornisce immagini. `unresponsive_engines` mostra gli errori di accesso negato, sospensione, timeout o limite di frequenza. La selezione dei motori in CairnMark resta vuota finché la ricerca di immagini predefinita del server non funziona, quindi viene limitata ai nomi esatti da `/config`. È utile più di un motore di immagini funzionante, perché i motori pubblici rifiutano le richieste automatizzate in modo indipendente. |
| Un'immagine compare nei dati di ricerca ma non si carica nella bolla della chat | Il sito di origine limita l'immagine tramite CAPTCHA, token in scadenza, restrizione ai collegamenti diretti o accesso con login. La connessione MCP funziona. |
| La ricerca generale funziona, ma la ricerca audio o video non restituisce risultati | La categoria `music` o `videos` viene interrogata direttamente con gli esempi PowerShell nella sezione 4. Il file `settings.yml` attivo richiede motori che forniscano quella categoria. `unresponsive_engines` elenca i motori bloccati, sospesi, soggetti a limiti di frequenza o non supportati, che vengono rimossi o sostituiti. La selezione dei motori in CairnMark resta vuota finché la ricerca diretta per categoria non funziona, quindi viene limitata ai nomi esatti da `/config`. Il sottoutilivo per la ricerca musicale o video, il relativo servizio principale e l'uso globale degli strumenti devono essere tutti attivati. |
| I risultati compaiono ma non viene mostrato alcun player | Le pagine di ricerca, le pagine indice delle playlist e gli host video non supportati restano collegamenti ordinari. Una richiesta di un URL di stream diretto o di un URL di visualizzazione diretto di YouTube/Vimeo, con l'istruzione di non inventare collegamenti multimediali, restituisce URL riproducibili. |
| Le richieste dirette funzionano, ma CairnMark non restituisce risultati | `llama.cpp::searxng` e `custom::searxng` hanno impostazioni indipendenti, quindi deve essere attivata la voce del provider corretto. Cancellare la selezione dei motori e salvare ripristina i valori predefiniti del server. Il sottoutilivo `search`, l'interruttore del relativo servizio principale e l'uso globale degli strumenti devono essere attivati. **Status check** ripete i controlli dell'endpoint e **Refresh** si applica dopo modifiche alla definizione del servizio o ai suoi strumenti. |
| Un motore compare nell'elenco della configurazione ma non funziona | Lo schema della configurazione può proporre un nome che l'istanza SearXNG in esecuzione non rende disponibile o non consente. Il server in esecuzione è il riferimento autorevole. La sua risposta `/config` o lo strumento per l'elenco dei motori del servizio MCP mostra i nomi validi. |

<a id="aspettative-sul-formato"></a>
### Aspettative sul formato

SearXNG rende generalmente disponibili `json`, `csv` e `rss` come formati di risposta leggibili da macchina, oltre alla propria interfaccia HTML. Un server MCP può trasformare un risultato in Markdown per il modello e accetta solo i campi dichiarati dal proprio schema dello strumento. CairnMark inoltra i valori predefiniti salvati supportati e non aggiunge alcun argomento di formato non supportato a una chiamata allo strumento.