# Installazione, dati locali e sviluppo

---

| <a href="../getting-started.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/getting-started.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/getting-started.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="./getting-started.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/getting-started.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/getting-started.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/getting-started.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

## Requisiti

- Python 3.14
- Git, per il cloning del repository
- Un server di modelli locale in esecuzione oppure una chiave API di un provider hosted
- FFmpeg nel `PATH`, per la conversione di video e audio

## Windows 11

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

## Linux

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

## macOS

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Se `python3` non è disponibile, Python 3.14 è reperibile da python.org oppure tramite Homebrew (`brew install python@3.14`).

## Esecuzione

L'applicazione è disponibile all'indirizzo [http://127.0.0.1:5000](http://127.0.0.1:5000). Il terminale del launcher resta aperto finché CairnMark è in esecuzione. **Ctrl+C** lo interrompe.

La variabile d'ambiente `PORT` consente di impostare un'altra porta:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark ascolta esclusivamente su `127.0.0.1`. Si tratta di un'applicazione locale a singolo utente, non di un servizio hosted o multiutente.

## Prima sessione

1. Un provider viene configurato e abilitato in **Setup models**.
2. In **Home** viene selezionato un modello abilitato e viene inviato un messaggio di prova.
3. Viene creato un piccolo JSON di benchmark.
4. Il file viene anteprima in **Run benchmark**.
5. Dopo averne verificato il contenuto, il file viene eseguito nei confronti di un modello abilitato.

## Dati locali

| Posizione | Contenuti |
| --- | --- |
| `instance/cairnmark.db` | Configurazione dei provider, metadati dei benchmark, categorie e configurazione della chat |
| `instance/chathistory.db` | Cronologia attiva, chat salvate e system prompt salvati |
| `instance/parameters.db` | Parametri di generazione locale memorizzati nella cache |
| `instance/tools.db` | Interruttori MCP, impostazioni, password cifrate e definizioni memorizzate nella cache |
| `.secret/` | Chiave di cifratura per le credenziali dei provider e degli MCP |
| `Benchmark-prompts/` | File JSON di benchmark e log facoltativi |
| `System-prompts/` | Prompt modificabili per generazione, esecuzione, valutazione e compattazione |
| `Exported-chat/` | Esportazioni di conversazioni pronte per l'importazione |
| `services/mcp.json` | Dichiarazioni di MCP personalizzate private |

Un backup completo copia `instance/`, `.secret/`, `Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` e `services/mcp.json` nel loro insieme, con CairnMark arrestato. Questi elementi possono contenere credenziali, prompt privati, allegati e risposte del modello e non sono adatti alla pubblicazione.

---

> Configurazione universale locale di llama.cpp: (https://github.com/CosmicLaca/local_llama) 

---

## Risoluzione dei problemi

| Problema | Causa e soluzione |
| --- | --- |
| La porta 5000 è occupata | Un altro processo utilizza la porta. Interromperlo oppure impostare un'altra `PORT` prima dell'avvio risolve il conflitto. |
| Manca un file di benchmark | Il file deve essere un `.json` valido e trovarsi direttamente all'interno di `Benchmark-prompts/`. |
| Sono necessari log diagnostici più dettagliati | L'avvio con `CAIRNMARK_LOG_LEVEL=DEBUG` aumenta il dettaglio dei log. Le chiavi dei provider e il contenuto delle richieste vengono esclusi dai log dell'applicazione. |

## Sviluppo

`--dev` mostra pagine segnaposto riservate allo sviluppo:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

La suite di test automatizzata:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

I test utilizzano database temporanei isolati e provider simulati. Non è richiesto alcun servizio llama.cpp, vLLM, MCP o API hosted in esecuzione.