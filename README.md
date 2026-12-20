# CairnMark

---

| <a href="README.md"><img src="static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="manual/DE/README.md"><img src="static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="manual/HU/README.md"><img src="static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> |                                                  <sub>DEU</sub>                                                   | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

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

A private, localhost chat workspace for local and hosted AI models, with MCP tool support.

**Preview release · single user · local data**

Created by **Primere Development** · [GitHub repository](https://github.com/CosmicLaca/CairnMark) · [MIT License](LICENSE)

CairnMark puts local and hosted model providers in one browser interface. Request bodies, chat context, settings, and chat history stay on your computer and remain inspectable.

---

<img src="./manual/homepage.jpg" width="98%" alt="Dashboard">

---

## Highlights

- **Tabbed chats** and **response tabs**: run parallel conversations, and answer one prompt again with another model or settings. Individual per tab settings for generation parameters.
- **Context control:** manual history limit for small-context models (or send everything), manual and automatic compaction, undoable compaction, context metering, and 👍/👎 history control per reply.
- **MCP tools:** llama.cpp-managed and CairnMark-managed servers side by side, optional import from OpenCode, per-request tool scope, and automatic start and stop of local endpoints.
- **Rich replies:** syntax-highlighted code with save buttons, HTML and SVG preview in the bubble, document download cards, inline image, audio and video previews, and webpage link screenshots.
- **Model list:** capability flags (media, tools, reasoning) and relative speed ratings, both usable as filters.
- **Attachments:** images, documents, audio, and video with FPS control and separate audio analysis, local or remote MinerU document processing, and a chat attachments accordion.
- **Optional weights:** Helps the model prioritize the current request and newer conversation context over older turns.
- **Search on chat:** Auto or manual response #tags, keyword search and optional semantic search using local or remote embedding
- **LoRA support** Setup LoRA adapters via llama.cpp and use or disable on the application
- **Speculative decoding support:** **MTP** (including integrated MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr**, and **n-gram**
- **Interface templates:** switch instantly between the Default, Minimalist, and Modern designs without changing page functionality.
- **Response safety guard:** detects suspicious command/tag patterns in model responses, blocks flagged replies, and keeps registered in-app MCP tools/update flow allowed. The red **Thr. Det.** switch on the Home page is on by default and saved per model when a request is sent. Its state applies globally to every response workflow using that model, including chat, benchmark creation, benchmark runs, and other features; pages without the switch show its state with a shield badge. See the [chat manual](manual/chat.md#21-streaming-cache-threat-detection-and-abort).
- **Save/Export:** **.txt** plain text, **.md** markdown formatted, **.rtf** and **.pdf** export for the whole reponse

---

## Main features

### Model setup

<img src="manual/setup/setup-models.jpg" width="50%" alt="Model setup workspace">

Connect llama.cpp, vLLM, major hosted APIs, or a custom OpenAI-compatible endpoint. Discover model catalogs, switch models on and off individually, check live reachability, and keep hosted API keys encrypted at rest.

**[Model provider setup and troubleshooting →](manual/model-setup.md)**

### Chat workspace

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Chat workspace">

Chat with any enabled model using saved system prompts, generation controls, streaming Markdown, attachments, and context metering. Save, import, and export conversations. Failed requests stay visible as diagnostic replies with the full request body.

**[Chat, attachments, context, and saved conversations →](manual/chat.md)**

### Interface templates

Use the **Template** selector near the bottom of the left sidebar to change the interface immediately. The selected template is remembered for later pages and browser sessions.

- **Default** keeps the original CairnMark design.
- **Minimalist** provides a restrained, high-contrast workspace.
- **Modern** provides a dark, futuristic workspace with distinct panels and controls.

Templates use the same pages, controls, HTML, and JavaScript. Only the matching CSS files are loaded from the selected template directory, so all application features and element identifiers remain consistent across designs.

### MCP tools

<img src="manual/tools/tool-setting.jpg" width="50%" alt="MCP tool setting">

Global, service, and subtool switches limit what the model can call. Execution limits, tool-use policy, and webpage-preview settings are saved locally. Each reply shows which tools it used.

- **[MCP tool handling](manual/mcp-tools.md)**
- **[Local SearXNG setup and direct tests](manual/tool-setup.md)**
- **[Weather, Stock, AntV Chart, LibreOffice](manual/mcp-tools-examples.md)**
- **[Wikipedia and Yahoo Finance examples](manual/mcp-tools-examples-2.md)**
- **[Official Time MCP example](manual/mcp-tools-examples-3.md)**
- **[MinerU MCP installation and tests](manual/mcp-tools-examples-mineru.md)**
- **[ComfyUI MCP settings and usage](manual/mcp-tools-examples-comfyui.md)**
- **[OS info MCP settings and usage](manual/mcp-tools-examples-os.md)**
- **[ffmpeg MCP settings and usage](manual/mcp-tools-example-ffmpeg.md)**
- **[LanguageTool MCP installation and setup](manual/mcp-tools-examples-languagetool.md)**

### Benchmark creation and checking

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Benchmark creator">

Generate benchmark JSON from topics and custom prompts, organize files by category and difficulty, edit metadata, and run every request against an enabled model.

**[Benchmark creation, browsing, and execution →](manual/benchmarks.md)**

Evaluation, benchmark result history and export, accounts, and multi-user hosting are not implemented in this preview.

---

## Quick start

Requirements: Python 3.14, a local model server or a hosted-provider API key, and FFmpeg on `PATH` for audio and video conversion.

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

Open [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark binds only to `127.0.0.1`.

**[Installation, backups, troubleshooting, and development →](manual/getting-started.md)**

### First workflow

1. Configure and enable a provider on **Setup models**.
2. Select a model on **Home** and send a test message.
3. Optional: generate a prompt set on **Create benchmark JSON** and run it from **Run benchmark**.

Settings, chat history, and benchmark files stay on your computer. Requests to hosted models follow that provider's terms and privacy policy.

---

## Version and updates

The top bar shows the release label and version next to **Local workspace**. The Git icon opens the repository. Versions use `Major.Minor.Patch`; the patch number follows Git commits.

For installations made with `git clone`, CairnMark compares the local `main` branch with the public repository once a day. An **Update** button appears when a newer commit exists. It fast-forwards the repository and restarts the server through `run.bat` or `run.sh`; a server started with `--dev` restarts in development mode.

Updates are blocked when the installation is not on `main`, tracked files have local changes, or the installation is not a Git clone. Update output and restart errors are written to `instance/application-update.log`.

---

## Manual

- [Installation, local data, backups, and development](manual/getting-started.md)
- [Model provider setup](manual/model-setup.md)
- [Chat workspace](manual/chat.md)
- [MCP tool handling](manual/mcp-tools.md)
- [MCP tool and local SearXNG setup](manual/tool-setup.md)
- [Weather, Stock, AntV Chart, LibreOffice examples](manual/mcp-tools-examples.md)
- [Wikipedia and Yahoo Finance MCP examples](manual/mcp-tools-examples-2.md)
- [Official Time MCP example](manual/mcp-tools-examples-3.md)
- [MinerU MCP installation and tests](manual/mcp-tools-examples-mineru.md)
- [ComfyUI MCP settings and usage](manual/mcp-tools-examples-comfyui.md)
- [Benchmark workflow](manual/benchmarks.md)

---

## License

CairnMark is released under the [MIT License](LICENSE). Copyright (c) 2026 Primere Development.
