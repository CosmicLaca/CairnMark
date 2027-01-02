# CairnMark

---

| <a href="README.md"><img src="static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="manual/DE/README.md"><img src="static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="manual/FR/README.md"><img src="static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="manual/IT/README.md"><img src="static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="manual/ES/README.md"><img src="static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="manual/PT/README.md"><img src="static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="manual/NL/README.md"><img src="static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="manual/FI/README.md"><img src="static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <img src="static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="manual/HU/README.md"><img src="static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> |                                                  <sub>DEU</sub>                                                   | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[![Licens: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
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

Et privat, lokalt chat-arbejdsområde til lokale og hostede AI-modeller med understøttelse af MCP-værktøjer.

**Beta relase · enkeltbruger · lokale data**

Udviklet af **Primere Development** · [GitHub-repository](https://github.com/CosmicLaca/CairnMark) · [MIT-licens](LICENSE)

CairnMark tilbyder ét browsergrænseflade til lokale og hostede modeludbydere. Anmodningskroppe, chat-kontekst, indstillinger og chathistorik gemmes på den lokale computer og kan undersøges der. Anmodninger til hostede modeller følger udbyderens vilkår og privatlivspolitik.

---

<img src="./manual/homepage.jpg" width="98%" alt="Dashboard">

---

## Hovedfunktioner

### Modelopsætning

<img src="manual/setup/setup-models.jpg" width="50%" alt="Arbejdsområde til modelopsætning">

Understøttede udbydere: llama.cpp, vLLM, større hostede API'er og brugerdefinerede OpenAI-kompatible endpoints. Siden finder modelkataloger, tænder og slukker modeller individuelt og kontrollerer den aktuelle nåbarhed. Nøgler til hostede API'er gemmes krypteret.

**[Opsætning og fejlfinding af modeludbydere →](manual/model-setup.md)**

---

### Chat-arbejdsområde

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Chat-arbejdsområde">

Chat-arbejdsområdet virker med alle aktive modeller. Det tilbyder gemte systemprompts, genereringskontroller, Markdown-svar i streaming, vedhæftninger og kontekstmåling. Samtaler kan gemmes, importeres og eksporteres. En mislykket anmodning forbliver synlig som en diagnostisk besvarelse med den fulde anmodningskrop.

- **Faner:** parallele samtaler med individuelle genereringsindstillinger pr. fane. **Svarfaner** indeholder gentagne svar på ét prompt fra andre modeller eller indstillinger.
- **Kontekst:** manuelt historikgrænse eller fuld historik, manuel og automatisk komprimering (kan fortrydes), kontekstmåling og 👍/👎-historikkontrol pr. besvarelse. Valgfrie **Weights** prioriterer den aktuelle anmodning og nyere kontekst frem for ældre ture.
- **Besvarelser:** kode med syntaksfremhævning og gemmeknapper, HTML- og SVG-forhåndsvisning, dokumenter som downloadkort, inline-visning af billeder, lyd og video samt skærmbilleder af webstedlinks. Besvarelser eksporteres som `.txt`, `.md`, `.rtf` og `.pdf`.
- **Modelliste:** funktionsflag (medier, værktøjer, ræsonnement) og relative hastighedsvurderinger, begge kan bruges som filtre.
- **Vedhæftninger:** billeder, dokumenter, lyd og video med FPS-kontrol og separat lydanalyse for video. Dokumenter behandles lokalt eller af en ekstern MinerU-instans. En accordion for chat-vedhæftninger viser filerne i en fane.
- **Loop Document Processor**: Gentagelsesbehandling af dokumenter pr. mappe. Vælg individuelle filnavne fra den valgte sti.
- **Søgning:** automatiske eller manuelle svar-`#tags`, søgning efter nøgleord og valgfri semantisk søgning med en lokal eller ekstern embedding-model.
- **LoRA:** LoRA-adaptere konfigureret gennem llama.cpp kan aktiveres eller deaktiveres i applikationen.
- **Spekulativ afkodning:** **MTP** (herunder integreret MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** og **n-gram**.
- **Sikkerhedsvagt for besvarelser:** registrerer mistænkelige kommando- og tag-mønstre i modelbesvarelser og blokerer markerede besvarelser. Registrerede MCP-værktøjer i appen og opdateringsforløbet forbliver tilladt. Den røde kontakt **Thr. Det.** på-siden Home er tændt som standard. Den gemmes pr. model, når en anmodning sendes, og gælder for alle besvarelsesforløb for den model, herunder chat og benchmarks. Sider uden kontakten viser dens tilstand som et skjoldemblem. Detaljer: [chat-manual](manual/chat.md#21-streaming-cache-threat-detection-and-abort).
- **Clean branch** opretter en ren ny chat-krop i en ny fane med kun faktiske `Response [n]`-faner, indtil den klikkede anmodning, og uden ekskluderede anmodnings-besvarelse-par i historikken
- **Grundlæggende vedligeholdelse på data niveau** af modelegenskaber, benchmarks og chats.
- **Support for færdigheder** på app-niveau og brugerdefinerede brugdefinerede færdigheder i **Agent Skills-format** samt understøttelse af indexeret vidensbase

**[Chat, vedhæftninger, kontekst og gemte samtaler →](manual/chat.md)**

---

### Grænsefladeskabeloner

**Template**-vælgeren nær bunden af venstre sidepanel ændrer grænsefladen med det samme. Valget huskes på senere sider og i browser-sessioner.

- **Default:** det oprindelige CairnMark-design.
- **Minimalist:** et enkelt, kontrastrigt arbejdsområde.
- **Modern:** et mørkt arbejdsområde med tydelige paneler og kontroller.

Alle skabeloner tilbyder de samme sider og kontroller.

---

### MCP-værktøjer

<img src="manual/tools/tool-setting.jpg" width="50%" alt="Indstilling for MCP-værktøj">

MCP-servere administreret af llama.cpp og af CairnMark er tilgængelige side om side. Servere kan importeres fra OpenCode. Lokale endpoints startes og standses automatisk. Globale, service- og subtool-kontroller begrænser, hvad en model kan kalde, og værktøjsomfanget kan angives pr. anmodning. Køringsgrænser, politik for brug af værktøjer og indstillinger for websteds-forhåndsvisning gemmes lokalt. Hver besvarelse viser de værktøjer, den har brugt.

**[Håndtering af MCP-værktøjer →](manual/mcp-tools.md)**

Vejledninger til opsætning og eksempler er listet under [Manual](#manual).

---

### Oprettelse og gennemgang af benchmarks

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Benchmark-skaber">

Benchmark-forløbet genererer benchmark-JSON-filer fra emner og brugerdefinerede prompts og organiserer dem efter kategori og sværhedsgrad. Metadata kan redigeres. Hvert element køres mod en aktiv model. Optagne svar scoren og sammenlignes i diagrammer og tabeller.

**[Oprettelse, gennemgang, kørsel, evaluering og resultater af benchmarks →](manual/benchmarks.md)**

---

## Hurtig start

Krav: Python 3.14, en lokal modelserver eller en API-nøgle fra en hostet udbyder samt FFmpeg på `PATH` til lyd- og videokonvertering.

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

Applikationen er tilgængelig på [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark binder kun til `127.0.0.1`.

**[Installation, sikkerhedskopier, fejlfinding og udvikling →](manual/getting-started.md)**

---

### Første forløb

1. Der konfigureres og aktiveres en udbyder på **Setup models**.
2. Der vælges en model på **Home**, og en testmeddelelse sendes.
3. Valgfrit: Der genereres et prompt-sæt på **Create benchmark JSON**, og det køres fra **Run benchmark**.

Indstillinger, chathistorik og benchmark-filer forbliver på den lokale computer.

---

## Version og opdateringer

Topbjælken viser udgivelsesmærkat og version ved siden af **Local workspace**. Git-ikonet åbner repositoryet. Versioner bruger `Major.Minor.Patch`. Patch-nummeret følger Git-commits.

For installationer foretaget med `git clone` sammenligner CairnMark den lokale `main`-gren med det offentlige repository én gang om dagen. Der vises en **Update**-knap, når der findes et nyere commit. Opdateringen foretager en fast-forward af repositoryet og genstarter serveren via `run.bat` eller `run.sh`. En server startet med `--dev` genstarter i udviklingstilstand.

Opdateringer blokeres, når installationen ikke er på `main`, når sporede filer har lokale ændringer, eller når installationen ikke er en Git-clone. Output fra opdateringer og fejl ved genstart skrives til `instance/application-update.log`.

---

### Vedligeholdelse

Undersøger og retter lokale data: gemte preset-profiler til llama.cpp (opdatering, sletning, vennelige navne), benchmark-JSON-filer (nulstilling af svar eller scores, sletning) samt gemte eller eksporterede chats. En JSON-editor til kun værdier ændrer benchmark- og chat-filer uden at ændre deres struktur.

**[Siden Vedligeholdelse →](manual/maintenance.md)**

---

## Manual

- [Installation, lokale data, sikkerhedskopier og udvikling](manual/getting-started.md)
- [Opsætning af modeludbydere](manual/model-setup.md)
- [Chat-arbejdsområde](manual/chat.md)
- [Håndtering af MCP-værktøjer](manual/mcp-tools.md)
- [Opsætning af MCP-værktøj og lokal SearXNG](manual/tool-setup.md)
- [Eksempler for Weather, Stock, AntV Chart og LibreOffice](manual/mcp-tools-examples.md)
- [MCP-eksempler for Wikipedia og Yahoo Finance](manual/mcp-tools-examples-2.md)
- [MCP-eksempel for Official Time](manual/mcp-tools-examples-3.md)
- [Installation og tests af MinerU MCP](manual/mcp-tools-examples-mineru.md)
- [Indstillinger og brug af ComfyUI MCP](manual/mcp-tools-examples-comfyui.md)
- [Indstillinger og brug af OS info MCP](manual/mcp-tools-examples-os.md)
- [Indstillinger og brug af ffmpeg MCP](manual/mcp-tools-example-ffmpeg.md)
- [Installation og opsætning af LanguageTool MCP](manual/mcp-tools-examples-languagetool.md)
- [Benchmark-forløb](manual/benchmarks.md)
- [Vedligeholdelse](manual/maintenance.md)

---

## Licens

CairnMark udgives under [MIT-licensen](LICENSE). Copyright (c) 2026 Primere Development.