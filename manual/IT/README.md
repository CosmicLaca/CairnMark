# CairnMark

---

| <a href="../../README.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/README.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/README.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="./README.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/README.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/README.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/README.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> |                                                  <sub>DEU</sub>                                                   | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](./mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Uno spazio di lavoro di chat privato in locale per modelli AI locali e ospitati, con supporto per gli strumenti MCP.

**Versione di anteprima · utente singolo · dati locali**

Creato da **Primere Development** · [Repository GitHub](https://github.com/CosmicLaca/CairnMark) · [Licenza MIT](LICENSE)

CairnMark offre un'unica interfaccia browser per provider di modelli locali e ospitati. Corpi delle richieste, contesto della chat, impostazioni e cronologia della chat vengono memorizzati nel computer locale e possono essere ispezionati in tale sede. Le richieste ai modelli ospitati seguono i termini e l'informativa sulla privacy del provider.

---

<img src="../homepage.jpg" width="98%" alt="Dashboard">

---

<a id="main-features"></a>

## Funzioni principali

<a id="model-setup"></a>

### Configurazione dei modelli

<img src="../setup/setup-models.jpg" width="50%" alt="Spazio di lavoro per la configurazione dei modelli">

Provider supportati: llama.cpp, vLLM, principali API ospitate ed endpoint personalizzati compatibili con OpenAI. La pagina individua i cataloghi dei modelli, attiva e disattiva i singoli modelli e verifica la raggiungibilità in tempo reale. Le chiavi API dei provider ospitati vengono memorizzate in forma cifrata.

**[Configurazione dei provider di modelli e risoluzione dei problemi →](./model-setup.md)**

---

<a id="chat-workspace"></a>

### Spazio di lavoro della chat

<img src="../chat/chat-main.jpg" width="50%" alt="Spazio di lavoro della chat">

Lo spazio di lavoro della chat funziona con qualsiasi modello abilitato. Fornisce prompt di sistema salvati, controlli di generazione, risposte Markdown in streaming, allegati e misurazione del contesto. Le conversazioni possono essere salvate, importate ed esportate. Una richiesta non riuscita resta visibile come risposta di diagnostica con il corpo completo della richiesta.

- **Schede:** conversazioni parallele con impostazioni di generazione individuali per ogni scheda. Le **schede di risposta** contengono risposte ripetute a un unico prompt da altri modelli o impostazioni.
- **Contesto:** limite manuale della cronologia o cronologia completa, compattazione manuale e automatica (annullabile), misurazione del contesto e valutazione della cronologia con 👍/👎 per ogni risposta. I **Weights** opzionali danno priorità alla richiesta corrente e al contesto più recente rispetto ai turni precedenti.
- **Risposte:** codice con evidenziazione della sintassi e pulsanti di salvataggio, anteprima HTML e SVG, schede per il download di documenti, anteprime inline di immagini, audio e video e screenshot dei link alle pagine web. Le risposte vengono esportate in `.txt`, `.md`, `.rtf` e `.pdf`.
- **Elenco dei modelli:** indicatori di funzionalità (media, strumenti, ragionamento) e valutazioni relative della velocità, entrambi utilizzabili come filtri.
- **Allegati:** immagini, documenti, audio e video, con controllo FPS e analisi audio separata per i video. I documenti vengono elaborati localmente o da un'istanza MinerU remota. Un accordion degli allegati della chat elenca i file di una scheda.
- **Loop Document Processor**: elaborazione dei documenti in loop per cartella. È possibile selezionare singoli nomi di file dal percorso selezionato.
- **Ricerca:** tag `#tags` delle risposte automatici o manuali, ricerca per parola chiave e ricerca semantica opzionale con un modello di embedding locale o remoto.
- **LoRA:** gli adapter LoRA configurati tramite llama.cpp possono essere attivati o disattivati nell'applicazione.
- **Decodifica speculativa:** **MTP** (incluso MTP integrato), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** e **n-gram**.
- **Protezione della sicurezza delle risposte:** rileva schemi sospetti di comandi e tag nelle risposte del modello e blocca le risposte segnalate. Gli strumenti MCP registrati nell'app e il flusso di aggiornamento restano consentiti. L'interruttore rosso **Thr. Det.** nella pagina Home è attivo per impostazione predefinita. Viene salvato per singolo modello al momento dell'invio di una richiesta e si applica a ogni flusso di risposta di quel modello, incluse chat e benchmark. Le pagine prive dell'interruttore ne mostrano lo stato mediante un badge a forma di scudo. Dettagli: [manuale della chat](./chat.md#21-streaming-cache-threat-detection-and-abort).
- **Manutenzione approfondita a livello di dati** per le proprietà dei modelli, i benchmark e le chat.

**[Chat, allegati, contesto e conversazioni salvate →](./chat.md)**

---

<a id="interface-templates"></a>

### Template dell'interfaccia

Il selettore **Template** situato nella parte inferiore della barra laterale sinistra modifica immediatamente l'interfaccia. La selezione viene ricordata per le pagine successive e per le sessioni del browser.

- **Default:** il design originale di CairnMark.
- **Minimalist:** uno spazio di lavoro sobrio ad alto contrasto.
- **Modern:** uno spazio di lavoro scuro con pannelli e controlli distinti.

Tutti i template offrono le stesse pagine e gli stessi controlli.

---

<a id="mcp-tools"></a>

### Strumenti MCP

<img src="../tools/tool-setting.jpg" width="50%" alt="Impostazione di uno strumento MCP">

I server MCP gestiti da llama.cpp e da CairnMark sono disponibili fianco a fianco. I server possono essere importati da OpenCode. Gli endpoint locali si avviano e si arrestano automaticamente. Gli interruttori globali, di servizio e di sottostrumento limitano ciò che un modello può chiamare e l'ambito dello strumento può essere impostato per singola richiesta. I limiti di esecuzione, la policy sull'uso degli strumenti e le impostazioni dell'anteprima delle pagine web vengono salvati localmente. Ogni risposta mostra gli strumenti utilizzati.

**[Gestione degli strumenti MCP →](./mcp-tools.md)**

Guide alla configurazione ed esempi sono elencati nella sezione [Manuale](#manual).

---

<a id="benchmark-creation-and-checking"></a>

### Creazione ed esecuzione dei benchmark

<img src="../benchmark/create-benchmark.jpg" width="50%" alt="Creazione di un benchmark">

Il flusso di lavoro dei benchmark genera file JSON di benchmark a partire da argomenti e prompt personalizzati e li organizza per categoria e livello di difficoltà. I metadati sono modificabili. Ogni voce viene eseguita nei confronti di un modello abilitato. Le risposte registrate vengono valutate e confrontate in grafici e tabelle.

**[Creazione, consultazione, esecuzione, valutazione dei benchmark e risultati →](./benchmarks.md)**

---

<a id="quick-start"></a>

## Avvio rapido

Requisiti: Python 3.14, un server di modelli locale o una chiave API di un provider ospitato e FFmpeg nel `PATH` per la conversione audio e video.

**Windows 11**

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

**Linux**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

**macOS**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

L'applicazione è disponibile all'indirizzo [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark si collega esclusivamente a `127.0.0.1`.

**[Installazione, backup, risoluzione dei problemi e sviluppo →](./getting-started.md)**

---

<a id="first-workflow"></a>

### Primo flusso di lavoro

1. Un provider viene configurato e abilitato in **Setup models**.
2. Un modello viene selezionato in **Home** e viene inviato un messaggio di prova.
3. Facoltativo: un set di prompt viene generato in **Create benchmark JSON** ed eseguito da **Run benchmark**.

Le impostazioni, la cronologia della chat e i file dei benchmark restano nel computer locale.

---

<a id="version-and-updates"></a>

## Versione e aggiornamenti

La barra superiore mostra l'etichetta della release e la versione accanto a **Local workspace**. L'icona di Git apre il repository. Le versioni utilizzano lo schema `Major.Minor.Patch`. Il numero di patch segue i commit Git.

Per le installazioni effettuate con `git clone`, CairnMark confronta una volta al giorno il branch `main` locale con il repository pubblico. Un pulsante **Update** appare quando esiste un commit più recente. L'aggiornamento esegue un fast-forward del repository e riavvia il server tramite `run.bat` o `run.sh`. Un server avviato con `--dev` si riavvia in modalità di sviluppo.

Gli aggiornamenti vengono bloccati quando l'installazione non si trova su `main`, quando i file tracciati presentano modifiche locali o quando l'installazione non è un clone Git. L'output dell'aggiornamento e gli errori di riavvio vengono registrati in `instance/application-update.log`.

---

<a id="maintenance"></a>

### Manutenzione

Ispeziona e corregge i dati locali: profili preset di llama.cpp salvati (aggiornamento, eliminazione, nomi descrittivi), file JSON dei benchmark (reimpostazione di risposte o punteggi, eliminazione) e chat salvate o esportate. Un editor JSON solo per i valori modifica i file dei benchmark e delle chat senza alterarne la struttura.

**[Pagina di manutenzione →](./maintenance.md)**

---

<a id="manual"></a>

## Manuale

- [Installazione, dati locali, backup e sviluppo](./getting-started.md)
- [Configurazione dei provider di modelli](./model-setup.md)
- [Spazio di lavoro della chat](./chat.md)
- [Gestione degli strumenti MCP](./mcp-tools.md)
- [Configurazione degli strumenti MCP e di SearXNG locale](./tool-setup.md)
- [Esempi con Weather, Stock, AntV Chart e LibreOffice](./mcp-tools-examples.md)
- [Esempi MCP con Wikipedia e Yahoo Finance](./mcp-tools-examples-2.md)
- [Esempio MCP Official Time](./mcp-tools-examples-3.md)
- [Installazione e test di MinerU MCP](./mcp-tools-examples-mineru.md)
- [Impostazioni e uso di ComfyUI MCP](./mcp-tools-examples-comfyui.md)
- [Impostazioni e uso di OS info MCP](./mcp-tools-examples-os.md)
- [Impostazioni e uso di ffmpeg MCP](./mcp-tools-example-ffmpeg.md)
- [Installazione e configurazione di LanguageTool MCP](./mcp-tools-examples-languagetool.md)
- [Flusso di lavoro dei benchmark](./benchmarks.md)
- [Manutenzione](./maintenance.md)

---

<a id="license"></a>

## Licenza

CairnMark è distribuito con la [Licenza MIT](LICENSE). Copyright (c) 2026 Primere Development.