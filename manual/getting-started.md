# Installation, local data, and development

---

| <a href="getting-started.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/getting-started.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="FR/getting-started.md"><img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/getting-started.md"><img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/getting-started.md"><img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/getting-started.md"><img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/getting-started.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

## Requirements

- Python 3.14
- Git, for cloning the repository
- A running local model server or a hosted-provider API key
- FFmpeg on `PATH`, for video and audio conversion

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

Without `python3`, Python 3.14 is available from python.org or through Homebrew (`brew install python@3.14`).

## Running

The application is available at [http://127.0.0.1:5000](http://127.0.0.1:5000). The launcher terminal stays open while CairnMark runs. **Ctrl+C** stops it.

The `PORT` environment variable sets another port:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark listens only on `127.0.0.1`. It is a single-user local application, not a hosted or multi-user service.

## First session

1. A provider is configured and enabled on **Setup models**.
2. An enabled model is selected on **Home** and a test message is sent.
3. A small benchmark JSON is created.
4. The file is previewed on **Run benchmark**.
5. After the content is verified, the file runs against an enabled model.

## Local data

| Location | Contents |
| --- | --- |
| `instance/cairnmark.db` | Provider configuration, benchmark metadata, categories, and chat setup |
| `instance/chathistory.db` | Active history, saved chats, and saved system prompts |
| `instance/parameters.db` | Cached local generation parameters |
| `instance/tools.db` | MCP switches, settings, encrypted passwords, and cached definitions |
| `.secret/` | Encryption key for provider and MCP credentials |
| `Benchmark-prompts/` | Benchmark JSON files and optional logs |
| `System-prompts/` | Editable generation, run, evaluation, and compaction prompts |
| `Exported-chat/` | Import-ready conversation exports |
| `services/mcp.json` | Private Custom MCP declarations |

A complete backup copies `instance/`, `.secret/`, `Benchmark-prompts/`, `System-prompts/`, `Exported-chat/`, and `services/mcp.json` together, with CairnMark stopped. These items can contain credentials, private prompts, attachments, and model responses, and are not suitable for publication.

---

> Local llama.cpp universal setup: (https://github.com/CosmicLaca/local_llama) 

---

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| Port 5000 is busy | Another process uses the port. Stopping it, or setting another `PORT` before launching, resolves the conflict. |
| A benchmark file is missing | The file must be valid `.json` and located directly inside `Benchmark-prompts/`. |
| More diagnostic logs are needed | Starting with `CAIRNMARK_LOG_LEVEL=DEBUG` increases log detail. Provider keys and request content are excluded from application logs. |

## Development

`--dev` shows development-only placeholder pages:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

The automated test suite:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

The tests use isolated temporary databases and mocked providers. No live llama.cpp, vLLM, MCP, or hosted API service is required.
