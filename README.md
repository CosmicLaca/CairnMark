# CairnMark

---

| <a href="README.md"><img src="static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="manual/DE/README.md"><img src="static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="manual/FR/README.md"><img src="static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="manual/IT/README.md"><img src="static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="manual/ES/README.md"><img src="static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="manual/PT/README.md"><img src="static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="manual/NL/README.md"><img src="static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="manual/FI/README.md"><img src="static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="manual/DA/README.md"><img src="static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="manual/HU/README.md"><img src="static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> |                                                  <sub>DEU</sub>                                                   | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: Beta relase](https://img.shields.io/badge/status-Beta%20relase-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](manual/mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/forks)
[![Contributors](https://img.shields.io/github/contributors/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/contributors)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Open PRs](https://img.shields.io/github/issues-pr/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/pulls)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

A private, localhost chat workspace for local and hosted AI models, with MCP tool support.

**Beta relase · single user · local data**

Created by **Primere Development** · [GitHub repository](https://github.com/CosmicLaca/CairnMark) · [MIT License](LICENSE)

CairnMark provides one browser interface for local and hosted model providers. Request bodies, chat context, settings, and chat history are stored on the local computer and can be inspected there. Requests to hosted models follow the terms and privacy policy of the provider.

---

<img src="./manual/homepage.jpg" width="98%" alt="Dashboard">

---

## Main features

### Model setup

<img src="manual/setup/setup-models.jpg" width="50%" alt="Model setup workspace">

Supported providers: llama.cpp, vLLM, major hosted APIs, and custom OpenAI-compatible endpoints. The page discovers model catalogs, switches models on and off individually, and checks live reachability. Hosted API keys are stored encrypted.

**[Model provider setup and troubleshooting →](manual/model-setup.md)**

---

### Chat workspace

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Chat workspace">

The chat workspace works with any enabled model. It provides saved system prompts, generation controls, streaming Markdown replies, attachments, and context metering. Conversations can be saved, imported, and exported. A failed request stays visible as a diagnostic reply with the full request body.

- **Tabs:** parallel conversations with individual generation settings per tab. **Response tabs** hold repeated answers to one prompt from other models or settings.
- **Context:** manual history limit or full history, manual and automatic compaction (undoable), context metering, and 👍/👎 history control per reply. Optional **Weights** prioritize the current request and newer context over older turns.
- **Replies:** syntax-highlighted code with save buttons, HTML and SVG preview, document download cards, inline image, audio, and video previews, and webpage link screenshots. Replies export as `.txt`, `.md`, `.rtf`, and `.pdf`.
- **Model list:** capability flags (media, tools, reasoning) and relative speed ratings, both usable as filters.
- **Attachments:** images, documents, audio, and video, with FPS control and separate audio analysis for video. Documents are processed locally or by a remote MinerU instance. A chat attachments accordion lists the files of a tab.
- **Loop Document Processor**: Loop document processing by folder. Select individual filenames from the selected path.
- **Search:** automatic or manual response `#tags`, keyword search, and optional semantic search with a local or remote embedding model.
- **LoRA:** LoRA adapters configured through llama.cpp can be enabled or disabled in the application.
- **Speculative decoding:** **MTP** (including integrated MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr**, and **n-gram**.
- **Response safety guard:** detects suspicious command and tag patterns in model responses and blocks flagged replies. Registered in-app MCP tools and the update flow stay allowed. The red **Thr. Det.** switch on the Home page is on by default. It is saved per model when a request is sent and applies to every response workflow of that model, including chat and benchmarks. Pages without the switch show its state as a shield badge. Details: [chat manual](manual/chat.md#21-streaming-cache-threat-detection-and-abort).
- **Clean branch** create clean new chat body on new tab with only actual `Response [n]` tabs, up to clicked request, and without history excluded request-reponse pairs 
- **Deep, data level maintenance** for model properties, benchmarks and chats.
- **Skill support** app level and custom user skills in **Agent Skills format** and indexed knowledge base support

**[Chat, attachments, context, and saved conversations →](manual/chat.md)**

---

### Interface templates

The **Template** selector near the bottom of the left sidebar changes the interface immediately. The selection is remembered for later pages and browser sessions.

- **Default:** the original CairnMark design.
- **Minimalist:** a restrained, high-contrast workspace.
- **Modern:** a dark workspace with distinct panels and controls.

All templates offer the same pages and controls.

---

### MCP tools

<img src="manual/tools/tool-setting.jpg" width="50%" alt="MCP tool setting">

MCP servers managed by llama.cpp and by CairnMark are available side by side. Servers can be imported from OpenCode. Local endpoints start and stop automatically. Global, service, and subtool switches limit what a model can call, and the tool scope can be set per request. Execution limits, tool-use policy, and webpage-preview settings are saved locally. Each reply shows the tools it used.

**[MCP tool handling →](manual/mcp-tools.md)**

Setup guides and examples are listed under [Manual](#manual).

---

### Benchmark creation and checking

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Benchmark creator">

The benchmark workflow generates benchmark JSON files from topics and custom prompts and organizes them by category and difficulty. Metadata is editable. Every item runs against an enabled model. Recorded answers are scored and compared in charts and tables.

**[Benchmark creation, browsing, execution, evaluation, and results →](manual/benchmarks.md)**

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

**macOS**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

The application is available at [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark binds only to `127.0.0.1`.

**[Installation, backups, troubleshooting, and development →](manual/getting-started.md)**

---

### First workflow

1. A provider is configured and enabled on **Setup models**.
2. A model is selected on **Home** and a test message is sent.
3. Optional: a prompt set is generated on **Create benchmark JSON** and run from **Run benchmark**.

Settings, chat history, and benchmark files stay on the local computer.

---

## Version and updates

The top bar shows the release label and version next to **Local workspace**. The Git icon opens the repository. Versions use `Major.Minor.Patch`. The patch number follows Git commits.

For installations made with `git clone`, CairnMark compares the local `main` branch with the public repository once a day. An **Update** button appears when a newer commit exists. The update fast-forwards the repository and restarts the server through `run.bat` or `run.sh`. A server started with `--dev` restarts in development mode.

Updates are blocked when the installation is not on `main`, when tracked files have local changes, or when the installation is not a Git clone. Update output and restart errors are written to `instance/application-update.log`.

---

### Maintenance

Inspects and corrects local data: saved llama.cpp preset profiles (refresh, delete, friendly names), benchmark JSON files (reset answers or scores, delete), and saved or exported chats. A value-only JSON editor changes benchmark and chat files without altering their structure.

**[Maintenance page →](manual/maintenance.md)**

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
- [OS info MCP settings and usage](manual/mcp-tools-examples-os.md)
- [ffmpeg MCP settings and usage](manual/mcp-tools-example-ffmpeg.md)
- [LanguageTool MCP installation and setup](manual/mcp-tools-examples-languagetool.md)
- [Benchmark workflow](manual/benchmarks.md)
- [Maintenance](manual/maintenance.md)

---

## License

CairnMark is released under the [MIT License](LICENSE). Copyright (c) 2026 Primere Development.
