# CairnMark

---

<a href="README.md"><img src="static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="manual/DE/README.md"><img src="static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 
<img src="static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> 
<img src="static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32">
<img src="static/icons/flags/es.svg" alt="Español" title="Español" width="32"> 
<img src="static/icons/flags/pt.svg" alt="Português" title="Português" width="32">

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](manual/mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Uno spazio di lavoro di chat privato e su localhost per modelli AI locali e ospitati, con supporto per gli strumenti MCP.

**Release di anteprima · utente singolo · dati locali**

Creato da **Primere Development** · [Repository GitHub](https://github.com/CosmicLaca/CairnMark) · [Licenza MIT](LICENSE)

CairnMark raduna in un'unica interfaccia browser i fornitori di modelli locali e ospitati. I corpi delle richieste, il contesto della chat, le impostazioni e la cronologia delle chat restano sul tuo computer e remain consultabili.

---

<img src="./manual/homepage.jpg" width="98%" alt="Dashboard">

---

## Punti di forza

- **Chat a schede** e **schede di risposta**: conduci conversazioni in parallelo e rispondi di nuovo a un prompt con un altro modello o con altre impostazioni. Impostazioni individuali per scheda relative ai parametri di generazione.
- **Controllo del contesto:** limite manuale della cronologia per i modelli con contesto ridotto (o invio di tutto), compattazione manuale e automatica, compattazione annullabile, misurazione del contesto e controllo della cronologia con 👍/👎 per ogni risposta.
- **Strumenti MCP:** server gestiti da llama.cpp e server gestiti da CairnMark fianco a fianco, importazione facoltativa da OpenCode, ambito degli strumenti per singola richiesta e avvio e arresto automatici degli endpoint locali.
- **Risposte ricche:** codice con evidenziazione della sintassi e pulsanti di salvataggio, anteprima HTML e SVG nella bolla, schede per il download dei documenti, anteprime inline di immagini, audio e video e screenshot dei link alle pagine web.
- **Elenco dei modelli:** indicatori di capacità (media, strumenti, ragionamento) e valutazioni di velocità relative, entrambi utilizzabili come filtri.
- **Allegati:** immagini, documenti, audio e video con controllo FPS e analisi audio separata, elaborazione dei documenti con MinerU locale o remoto e un accordion per gli allegati della chat.
- **Pesi facoltativi:** aiutano il modello a dare priorità alla richiesta corrente e al contesto più recente della conversazione rispetto ai turni precedenti.
- **Ricerca nella chat:** #tag automatici o manuali delle risposte, ricerca per parola chiave e ricerca semantica facoltativa con embedding locale o remoto
- **Supporto LoRA** Configura gli adapter LoRA tramite llama.cpp e usali o disabilitali nell'applicazione
- **Supporto per la decodifica speculativa:** **MTP** (incluso MTP integrato), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** e **n-gram**
- **Template di interfaccia:** passa istantaneamente tra i design Default, Minimalist e Modern senza modificare la funzionalità delle pagine.
- **Protezione della sicurezza delle risposte:** rileva schemi sospetti di comandi/tag nelle risposte del modello, blocca le risposte segnalate e consente gli strumenti MCP registrati nell'app e il flusso di aggiornamento. L'interruttore rosso **Thr. Det.** nella pagina Home è attivo per impostazione predefinita e viene salvato per singolo modello quando si invia una richiesta. Il suo stato si applica globalmente a ogni flusso di risposta che utilizza quel modello, incluse chat, creazione di benchmark, esecuzioni di benchmark e altre funzioni; le pagine prive dell'interruttore mostrano il suo stato con un badge a forma di scudo. Vedi il [manuale della chat](manual/chat.md#21-streaming-cache-threat-detection-and-abort).
- **Salvataggio/Esportazione:** testo semplice **.txt**, formattato in markdown **.md**, esportazione **.rtf** e **.pdf** dell'intera risposta

---

## Funzionalità principali

### Configurazione dei modelli

<img src="manual/setup/setup-models.jpg" width="50%" alt="Ambiente di configurazione dei modelli">

Connetti llama.cpp, vLLM, le principali API ospitate o un endpoint personalizzato compatibile con OpenAI. Esplora i cataloghi dei modelli, attiva e disattiva i modelli singolarmente, verifica la raggiungibilità in tempo reale e conserva le chiavi API dei provider ospitati cifrate a riposo.

**[Configurazione e risoluzione dei problemi dei fornitori di modelli →](manual/model-setup.md)**

### Ambiente di lavoro della chat

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Ambiente di lavoro della chat">

Chatta con qualsiasi modello abilitato usando prompt di sistema salvati, controlli di generazione, Markdown in streaming, allegati e misurazione del contesto. Salva, importa ed esporta le conversazioni. Le richieste non riuscite restano visibili come risposte diagnostiche con il corpo completo della richiesta.

**[Chat, allegati, contesto e conversazioni salvate →](manual/chat.md)**

### Template di interfaccia

Usa il selettore **Template** in fondo alla barra laterale sinistra per cambiare immediatamente l'interfaccia. Il template selezionato viene memorizzato per le pagine successive e per le sessioni del browser.

- **Default** mantiene il design originale di CairnMark.
- **Minimalist** offre un ambiente di lavoro sobrio e ad alto contrasto.
- **Modern** offre un ambiente di lavoro scuro e futuristico con pannelli e controlli distinti.

I template utilizzano le stesse pagine, controlli, HTML e JavaScript. Vengono caricati solo i file CSS corrispondenti alla directory del template selezionato, quindi tutte le funzionalità dell'applicazione e gli identificatori degli elementi restano coerenti tra i vari design.

### Strumenti MCP

<img src="manual/tools/tool-setting.jpg" width="50%" alt="Impostazione degli strumenti MCP">

Gli interruttori globali, di servizio e di sottostrumento limitano ciò che il modello può chiamare. I limiti di esecuzione, la policy sull'uso degli strumenti e le impostazioni dell'anteprima delle pagine web vengono salvati localmente. Ogni risposta mostra quali strumenti ha utilizzato.

- **[Gestione degli strumenti MCP](manual/mcp-tools.md)**
- **[Configurazione di SearXNG locale e test diretti](manual/tool-setup.md)**
- **[Meteo, Stock, AntV Chart, LibreOffice](manual/mcp-tools-examples.md)**
- **[Esempi con Wikipedia e Yahoo Finance](manual/mcp-tools-examples-2.md)**
- **[Esempio con l'MCP ufficiale dell'ora](manual/mcp-tools-examples-3.md)**
- **[Installazione e test di MinerU MCP](manual/mcp-tools-examples-mineru.md)**
- **[Impostazioni e uso di ComfyUI MCP](manual/mcp-tools-examples-comfyui.md)**
- **[Impostazioni e uso di OS info MCP](manual/mcp-tools-examples-os.md)**
- **[Impostazioni e uso di ffmpeg MCP](manual/mcp-tools-example-ffmpeg.md)**
- **[Installazione e configurazione di LanguageTool MCP](manual/mcp-tools-examples-languagetool.md)**

### Creazione e verifica dei benchmark

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Creatore di benchmark">

Genera file JSON di benchmark a partire da argomenti e prompt personalizzati, organizza i file per categoria e difficoltà, modifica i metadati ed esegui ogni richiesta verso un modello abilitato.

**[Creazione, consultazione ed esecuzione dei benchmark →](manual/benchmarks.md)**

La valutazione, la cronologia e l'esportazione dei risultati dei benchmark, gli account e l'hosting multiutente non sono implementati in questa anteprima.

---

## Avvio rapido

Requisiti: Python 3.14, un server di modelli locale o una chiave API di un provider ospitato e FFmpeg nel `PATH` per la conversione di audio e video.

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

Apri [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark si collega solo a `127.0.0.1`.

**[Installazione, backup, risoluzione dei problemi e sviluppo →](manual/getting-started.md)**

### Primo flusso di lavoro

1. Configura e abilita un fornitore in **Setup models**.
2. Seleziona un modello in **Home** e invia un messaggio di prova.
3. Facoltativo: genera un set di prompt in **Create benchmark JSON** ed eseguilo da **Run benchmark**.

Le impostazioni, la cronologia delle chat e i file dei benchmark restano sul tuo computer. Le richieste verso modelli ospitati seguono i termini e l'informativa sulla privacy di quel fornitore.

---

## Versione e aggiornamenti

La barra superiore mostra l'etichetta della release e la versione accanto a **Local workspace**. L'icona di Git apre il repository. Le versioni usano il formato `Major.Minor.Patch`; il numero di patch segue i commit di Git.

Per le installazioni effettuate con `git clone`, CairnMark confronta una volta al giorno il branch locale `main` con il repository pubblico. Un pulsante **Update** appare quando esiste un commit più recente. Il pulsante esegue un fast-forward del repository e riavvia il server tramite `run.bat` o `run.sh`; un server avviato con `--dev` si riavvia in modalità di sviluppo.

Gli aggiornamenti vengono bloccati quando l'installazione non si trova su `main`, i file tracciati presentano modifiche locali oppure l'installazione non è un clone Git. L'output degli aggiornamenti e gli errori di riavvio vengono scritti in `instance/application-update.log`.

---

## Manuale

- [Installazione, dati locali, backup e sviluppo](manual/getting-started.md)
- [Configurazione dei fornitori di modelli](manual/model-setup.md)
- [Ambiente di lavoro della chat](manual/chat.md)
- [Gestione degli strumenti MCP](manual/mcp-tools.md)
- [Configurazione degli strumenti MCP e di SearXNG locale](manual/tool-setup.md)
- [Esempi con Meteo, Stock, AntV Chart e LibreOffice](manual/mcp-tools-examples.md)
- [Esempi MCP con Wikipedia e Yahoo Finance](manual/mcp-tools-examples-2.md)
- [Esempio con l'MCP ufficiale dell'ora](manual/mcp-tools-examples-3.md)
- [Installazione e test di MinerU MCP](manual/mcp-tools-examples-mineru.md)
- [Impostazioni e uso di ComfyUI MCP](manual/mcp-tools-examples-comfyui.md)
- [Flusso di lavoro dei benchmark](manual/benchmarks.md)

---

## Licenza

CairnMark è distribuito con la [Licenza MIT](LICENSE). Copyright (c) 2026 Primere Development.