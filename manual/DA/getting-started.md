# Installation, lokale data og udvikling

---

| <a href="getting-started.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/getting-started.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/getting-started.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/getting-started.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/getting-started.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/getting-started.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/getting-started.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/getting-started.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/getting-started.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

## Krav

- Python 3.14
- Git, til kloning af repositoryet
- En kørende lokal modelserver eller en API-nøgle fra en hosted-udbyder
- FFmpeg på `PATH`, til konvertering af video og lyd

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

Uden `python3` kan Python 3.14 hentes fra python.org eller via Homebrew (`brew install python@3.14`).

## Kørsel

Programmet er tilgængeligt på [http://127.0.0.1:5000](http://127.0.0.1:5000). Launcher-terminalen forbliver åben, mens CairnMark kører. **Ctrl+C** stopper den.

Miljøvariablen `PORT` angiver en anden port:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark lytter kun på `127.0.0.1`. Det er en lokal applikation til enkeltbrugere, ikke en hosted eller multiuser-tjeneste.

## Første session

1. Der konfigureres og aktiveres en udbyder på **Setup models**.
2. Der vælges en aktiveret model på **Home**, og en testbesked sendes.
3. Der oprettes en lille benchmark-JSON.
4. Filen forhåndsvises på **Run benchmark**.
5. Når indholdet er verificeret, køres filen mod en aktiveret model.

## Lokale data

| Placering | Indhold |
| --- | --- |
| `instance/cairnmark.db` | Udbyderkonfiguration, benchmark-metadata, kategorier og chat-opsætning |
| `instance/chathistory.db` | Aktiv historik, gemte chats og gemte systemprompts |
| `instance/parameters.db` | Cache'de lokale parametre for generering |
| `instance/tools.db` | MCP-forbindelser, indstillinger, krypterede adgangskoder og cache'de definitioner |
| `.secret/` | Krypteringsnøgle til udbyder- og MCP-legitimationsoplysninger |
| `Benchmark-prompts/` | Benchmark-JSON-filer og eventuelle logfiler |
| `System-prompts/` | Redigerbare prompts til generering, kørsel, evaluering og komprimering |
| `Exported-chat/` | Eksporterede samtaler, klar til import |
| `services/mcp.json` | Private erklæringer for Custom MCP |

En fuld sikkerhedskopi med CairnMark stoppet kopierer `instance/`, `.secret/`, `Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` og `services/mcp.json` samlet. Disse elementer kan indeholde legitimationsoplysninger, private prompts, vedhæftede filer og modelsvar, og er ikke egnede til offentliggørelse.

---

> Lokal llama.cpp universal setup: (https://github.com/CosmicLaca/local_llama) 

---

## Fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| Port 5000 er optaget | En anden proces bruger porten. At standse den, eller at angive en anden `PORT` før opstart, løser konflikten. |
| En benchmark-fil mangler | Filen skal være en gyldig `.json` og ligge direkte i `Benchmark-prompts/`. |
| Der er brug for flere diagnostiske logfiler | Opstart med `CAIRNMARK_LOG_LEVEL=DEBUG` øger logdetaljerne. Udbydernøgler og anmodningsindhold er udeladt fra programlogs. |

## Udvikling

`--dev` viser pladsholdersider, der kun er til udvikling:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

Den automatiserede testsuite:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

Testsne bruger isolerede midlertidige databaser og mocked-udbydere. Der kræves ingen kørende llama.cpp, vLLM, MCP eller hosted API-tjeneste.