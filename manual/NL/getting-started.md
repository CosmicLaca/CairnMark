# Installatie, lokale gegevens en ontwikkeling

---

| <a href="../getting-started.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/getting-started.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/getting-started.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/getting-started.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/getting-started.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/getting-started.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./getting-started.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/getting-started.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/getting-started.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/getting-started.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

## Vereisten

- Python 3.14
- Git, voor het klonen van de repository
- Een actieve lokale modelserver of een API-sleutel van een gehoste provider
- FFmpeg op `PATH`, voor video- en audioconversie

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

Zonder `python3` is Python 3.14 beschikbaar via python.org of via Homebrew (`brew install python@3.14`).

## Uitvoeren

De applicatie is beschikbaar op [http://127.0.0.1:5000](http://127.0.0.1:5000). De terminal van de launcher blijft open zolang CairnMark draait. **Ctrl+C** stopt het.

De omgevingsvariabele `PORT` stelt een andere poort in:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark luistert alleen op `127.0.0.1`. Het is een lokale applicatie voor één gebruiker, geen gehoste of multi-user-service.

## Eerste sessie

1. Er wordt een provider geconfigureerd en ingeschakeld op **Setup models**.
2. Er wordt een ingeschakeld model geselecteerd op **Home** en wordt een testbericht verzonden.
3. Er wordt een kleine benchmark-JSON aangemaakt.
4. Het bestand wordt vooraf weergegeven op **Run benchmark**.
5. Nadat de inhoud is gecontroleerd, wordt het bestand uitgevoerd tegen een ingeschakeld model.

## Lokale gegevens

| Locatie | Inhoud |
| --- | --- |
| `instance/cairnmark.db` | Providerconfiguratie, benchmarkmetadata, categorieën en chatinstellingen |
| `instance/chathistory.db` | Actieve geschiedenis, opgeslagen chats en opgeslagen system prompts |
| `instance/parameters.db` | Gecachte lokale generatieparameters |
| `instance/tools.db` | MCP-schakelaars, instellingen, versleutelde wachtwoorden en gecachte definities |
| `.secret/` | Versleutelings sleutel voor provider- en MCP-referenties |
| `Benchmark-prompts/` | Benchmark-JSON-bestanden en optionele logboeken |
| `System-prompts/` | Bewerkbare prompts voor generatie, run, evaluatie en compacting |
| `Exported-chat/` | Importeerbare gespreksexporten |
| `services/mcp.json` | Private Custom MCP-verklaringen |

Voor een volledige back-up wordt met gestopte CairnMark `instance/`, `.secret/`, `Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` en `services/mcp.json` gekopieerd. Deze onderdelen kunnen referenties, private prompts, bijlagen en modelresponsen bevatten en zijn niet geschikt voor publicatie.

---

> Universele lokale llama.cpp-configuratie: (https://github.com/CosmicLaca/local_llama) 

---

## Probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| Poort 5000 is bezet | Een ander proces gebruikt de poort. Het stoppen ervan, of het instellen van een andere `PORT` vóór het starten, lost het conflict op. |
| Een benchmarkbestand ontbreekt | Het bestand moet geldig `.json` zijn en zich rechtstreeks in `Benchmark-prompts/` bevinden. |
| Er zijn meer diagnostische logboeken nodig | Starten met `CAIRNMARK_LOG_LEVEL=DEBUG` verhoogt de logdetails. Provider sleutels en request-inhoud zijn uitgesloten van de applicatielogboeken. |

## Ontwikkeling

`--dev` toont tijdpagina's alleen voor ontwikkeling:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

De geautomatiseerde testsuite:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

De tests gebruiken geïsoleerde tijdelijke databases en gemockte providers. Er is geen actieve llama.cpp-, vLLM-, MCP- of gehoste API-service vereist.