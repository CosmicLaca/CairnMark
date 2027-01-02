# CairnMark

---

| <a href="../../README.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/README.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/README.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/README.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/README.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/README.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./README.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/README.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/README.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/README.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> |                                                  <sub>DEU</sub>                                                   | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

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

Een privé, lokale chatwerkruimte voor lokale en gehoste AI-modellen, met ondersteuning voor MCP-tools.

**Preview-release · één gebruiker · lokale gegevens**

Gemaakt door **Primere Development** · [GitHub-repository](https://github.com/CosmicLaca/CairnMark) · [MIT-licentie](LICENSE)

CairnMark biedt één browserinterface voor lokale en gehoste modelproviders. Requestbody's, chatcontext, instellingen en chatgeschiedenis worden lokaal op de computer opgeslagen en kunnen daar worden ingezien. Requests naar gehoste modellen volgen de voorwaarden en het privacybeleid van de provider.

---

<img src="../homepage.jpg" width="98%" alt="Dashboard">

---

## Belangrijkste functies

### Modelconfiguratie

<img src="../setup/setup-models.jpg" width="50%" alt="Werkruimte voor modelconfiguratie">

Ondersteunde providers: llama.cpp, vLLM, belangrijke gehoste API's en aangepaste OpenAI-compatibele endpoints. De pagina vindt modelcatalogen, schakelt modellen individueel in en uit en controleert de live bereikbaarheid. Gehoste API-sleutels worden versleuteld opgeslagen.

**[Configuratie en probleemoplossing van modelproviders →](./model-setup.md)**

---

### Chatwerkruimte

<img src="../chat/chat-main.jpg" width="50%" alt="Chatwerkruimte">

De chatwerkruimte werkt met elk ingeschakeld model. Het biedt opgeslagen system prompts, generatiebesturingselementen, streamende Markdown-antwoorden, bijlagen en contextmeting. Conversaties kunnen worden opgeslagen, geïmporteerd en geëxporteerd. Een mislukt request blijft zichtbaar als een diagnostisch antwoord met de volledige requestbody.

- **Tabs:** parallelle conversaties met individuele generatie-instellingen per tab. **Antwoordtabs** bevatten herhaalde antwoorden op één prompt van andere modellen of instellingen.
- **Context:** handmatige geschiedenislimiet of volledige geschiedenis, handmatige en automatische compacting (onmogelijk te maken), contextmeting en 👍/👎-geschiedeniscontrole per antwoord. Optionele **Weights** geven prioriteit aan het huidige request en nieuwere context boven oudere beurten.
- **Antwoorden:** syntaxgehighlightte code met opslagknoppen, HTML- en SVG-weergave, documentdownloadkaarten, inline afbeelding-, audio- en videoweergaven, en screenshots van webpaginalinks. Antwoorden worden geëxporteerd als `.txt`, `.md`, `.rtf` en `.pdf`.
- **Modellijst:** capability-vlaggen (media, tools, redeneren) en relatieve snelheidsbeoordelingen, beide bruikbaar als filters.
- **Bijlagen:** afbeeldingen, documenten, audio en video, met FPS-besturing en aparte audio-analyse voor video. Documenten worden lokaal of door een remote MinerU-instantie verwerkt. Een chatbijlagen-accordeon somt de bestanden van een tab op.
- **Loop Document Processor**: lusmatige documentverwerking per map. Selecteer individuele bestandsnamen uit het geselecteerde pad.
- **Zoeken:** automatische of handmatige `#tags` voor antwoorden, trefwoordzoeken en optioneel semantisch zoeken met een lokaal of remote embedding-model.
- **LoRA:** LoRA-adapters geconfigureerd via llama.cpp kunnen in de applicatie worden in- of uitgeschakeld.
- **Speculatief decoderen:** **MTP** (inclusief geïntegreerde MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** en **n-gram**.
- **Beveiligingscontrole voor antwoorden:** detecteert verdachte commando- en tagpatronen in modelantwoorden en blokkeert gemarkeerde antwoorden. In-app geregistreerde MCP-tools en het updateproces blijven toegestaan. De rode **Thr. Det.**-schakelaar op de Home-pagina staat standaard aan. Deze wordt per model opgeslagen wanneer een request wordt verzonden en geldt voor elke antwoordworkflow van dat model, inclusief chat en benchmarks. Pagina's zonder de schakelaar tonen de status als schildbadge. Details: [chatgids](./chat.md#21-streaming-cache-threat-detection-and-abort).
- **Diepgaande, gegevensniveau-onderhoud** voor modelkenmerken, benchmarks en chats.

**[Chat, bijlagen, context en opgeslagen conversaties →](./chat.md)**

---

### Interfacetemplates

De **Template**-selector onderaan de linkerzijbalk verandert de interface onmiddellijk. De selectie wordt onthouden voor latere pagina's en browsersessies.

- **Default:** het oorspronkelijke CairnMark-ontwerp.
- **Minimalist:** een sobere, hoogcontrast werkruimte.
- **Modern:** een donkere werkruimte met duidelijke panelen en besturingselementen.

Alle templates bieden dezelfde pagina's en besturingselementen.

---

### MCP-tools

<img src="../tools/tool-setting.jpg" width="50%" alt="MCP-toolinstelling">

MCP-servers beheerd door llama.cpp en door CairnMark zijn naast elkaar beschikbaar. Servers kunnen worden geïmporteerd uit OpenCode. Lokale endpoints starten en stoppen automatisch. Globale, service- en subtool-schakelaars beperken wat een model kan aanroepen, en de toolscope kan per request worden ingesteld. Uitvoeringslimieten, toolgebruikbeleid en webpagina-weergave-instellingen worden lokaal opgeslagen. Elk antwoord toont de tools die zijn gebruikt.

**[MCP-toolafhandeling →](./mcp-tools.md)**

Installatiehandleidingen en voorbeelden staan onder [Handleiding](#manual).

---

### Benchmark maken en controleren

<img src="../benchmark/create-benchmark.jpg" width="50%" alt="Benchmarkcreator">

De benchmarkworkflow genereert benchmark-JSON-bestanden uit onderwerpen en aangepaste prompts en organiseert ze naar categorie en moeilijkheidsgraad. Metadata is bewerkbaar. Elk item wordt uitgevoerd tegen een ingeschakeld model. Vastgelegde antwoorden worden beoordeeld en vergeleken in grafieken en tabellen.

**[Benchmark maken, bladeren, uitvoeren, evaluatie en resultaten →](./benchmarks.md)**

---

## Snelstart

Vereisten: Python 3.14, een lokale modelserver of een API-sleutel van een gehoste provider, en FFmpeg op `PATH` voor audio- en videoconversie.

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

De applicatie is beschikbaar op [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark bindt alleen aan `127.0.0.1`.

**[Installatie, back-ups, probleemoplossing en ontwikkeling →](./getting-started.md)**

---

### Eerste workflow

1. Een provider wordt geconfigureerd en ingeschakeld op **Setup models**.
2. Een model wordt geselecteerd op **Home** en een testbericht wordt verzonden.
3. Optioneel: een promptset wordt gegenereerd op **Create benchmark JSON** en uitgevoerd via **Run benchmark**.

Instellingen, chatgeschiedenis en benchmarkbestanden blijven op de lokale computer.

---

## Versie en updates

De bovenbalk toont het releaselabel en de versie naast **Local workspace**. Het Git-pictogram toont de repository. Versies gebruiken `Major.Minor.Patch`. Het patchnummer volgt Git-commits.

Voor installaties gemaakt met `git clone` vergelijkt CairnMark de lokale `main`-branch eenmaal per dag met de openbare repository. Er verschijnt een **Update**-knop wanneer een nieuwere commit bestaat. De update forwardt de repository fast-forward en start de server opnieuw op via `run.bat` of `run.sh`. Een server gestart met `--dev` start opnieuw op in ontwikkelmodus.

Updates worden geblokkeerd wanneer de installatie niet op `main` staat, wanneer gevolgde bestanden lokale wijzigingen hebben, of wanneer de installatie geen Git-clone is. Update-uitvoer en herstartfouten worden geschreven naar `instance/application-update.log`.

---

### Onderhoud

Inspecteert en corrigeert lokale gegevens: opgeslagen llama.cpp presetprofielen (verversen, verwijderen, vriendelijke namen), benchmark-JSON-bestanden (antwoorden of scores resetten, verwijderen) en opgeslagen of geëxporteerde chats. Een JSON-editor voor waarden wijzigt benchmark- en chatbestanden zonder hun structuur te wijzigen.

**[Onderhoudspagina →](./maintenance.md)**

---

## Handleiding

- [Installatie, lokale gegevens, back-ups en ontwikkeling](./getting-started.md)
- [Configuratie van modelproviders](./model-setup.md)
- [Chatwerkruimte](./chat.md)
- [MCP-toolafhandeling](./mcp-tools.md)
- [MCP-tool- en lokale SearXNG-configuratie](./tool-setup.md)
- [Voorbeelden voor Weather, Stock, AntV Chart en LibreOffice](./mcp-tools-examples.md)
- [MCP-voorbeelden voor Wikipedia en Yahoo Finance](./mcp-tools-examples-2.md)
- [MCP-voorbeeld voor Official Time](./mcp-tools-examples-3.md)
- [MinerU MCP-installatie en tests](./mcp-tools-examples-mineru.md)
- [ComfyUI MCP-instellingen en gebruik](./mcp-tools-examples-comfyui.md)
- [OS info MCP-instellingen en gebruik](./mcp-tools-examples-os.md)
- [ffmpeg MCP-instellingen en gebruik](./mcp-tools-example-ffmpeg.md)
- [LanguageTool MCP-installatie en configuratie](./mcp-tools-examples-languagetool.md)
- [Benchmarkworkflow](./benchmarks.md)
- [Onderhoud](./maintenance.md)

---

## Licentie

CairnMark wordt uitgebracht onder de [MIT-licentie](LICENSE). Copyright (c) 2026 Primere Development.