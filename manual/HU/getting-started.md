# Telepítés, helyi adatok és fejlesztés

---

| <a href="getting-started.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/getting-started.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/getting-started.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

## Rendszerkövetelmények

- Python 3.14
- Git a repozitórium klónozásához
- Futó helyi modellkísérő (server) vagy egy hosztolt szolgáltató API-kulcsa
- FFmpeg a `PATH`-on, videó- és audiókonverzióhoz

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

A `python3` nélkül a Python 3.14 beszerezhető a python.org-ról, vagy a Homebrew-n keresztül (`brew install python@3.14`).

## Futtatás

Az alkalmazás a [http://127.0.0.1:5000](http://127.0.0.1:5000) címen érhető el. A launcher terminál nyitva marad, amíg a CairnMark fut. A **Ctrl+C** leállítja.

A `PORT` környezeti változó más portot állít be:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

A CairnMark csak a `127.0.0.1` címen figyel. Egyfelhasználós, helyi alkalmazás, nem hosztolt vagy többfelhasználós szolgáltatás.

## Első munkamenet

1. A **Setup models** lapon egy szolgáltató being configured and enabled.
2. A **Home** lapon ki van választva egy engedélyezett modell, és elküldésre kerül egy tesztüzenet.
3. Készül egy kis méretű benchmark JSON.
4. A fájl előnézete a **Run benchmark** lapon tekinthető meg.
5. A tartalom ellenőrzése után a fájl futtatásra kerül egy engedélyezett modelltől.

## Helyi adatok

| Hely | Tartalom |
| --- | --- |
| `instance/cairnmark.db` | Szolgáltató-konfiguráció, benchmark-metaadatok, kategóriák és chat-beállítás |
| `instance/chathistory.db` | Aktív előzmény, mentett chat-ek és mentett rendszerpromptok |
| `instance/parameters.db` | Gyorsítótárazott helyi generálási paraméterek |
| `instance/tools.db` | MCP-kapcsolók, beállítások, titkosított jelszavak és gyorsítótárazott definíciók |
| `.secret/` | Titkosító kulcs szolgáltatói és MCP-hitelesítő adatokhoz |
| `Benchmark-prompts/` | Benchmark JSON-fájlok és opcionális naplók |
| `System-prompts/` | Szerkeszthető generálási, futtatási, kiértékelési és tömörítési promptok |
| `Exported-chat/` | Importálható beszélgetés-exportok |
| `services/mcp.json` | Privát, egyedi MCP-deklarációk |

A teljes biztonsági mentés a leállított CairnMark mellett egyszerre másolja az `instance/`, `.secret/`, `Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` mappákat, valamint a `services/mcp.json` fájlt. Ezek a tételek hitelesítő adatokat, privát promptokat, csatolmányokat és modellválaszokat tartalmazhatnak, így nem alkalmasak nyilvános közzétételre.

---

> Helyi llama.cpp univerzális setup: (https://github.com/CosmicLaca/local_llama) 

---

## Hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| A 5000-es port foglalt | Another process uses the port. Stopping it, or setting another `PORT` before launching, resolves the conflict. |
| Egy benchmark-fájl hiányzik | A fájlnak érvényes `.json` fájlnak kell lennie, és közvetlenül a `Benchmark-prompts/` mappán belül kell helyezkednie. |
| További diagnosztikai naplókra van szükség | A `CAIRNMARK_LOG_LEVEL=DEBUG` beállításával indulva nagyobb a napló részletezettsége. A szolgáltatói kulcsok és a kérések tartalma kimarad az alkalmazásnaplókból. |

## Fejlesztés

A `--dev` kapcsoló csak fejlesztésre szánt helyőrző-oldalakat jelenít meg:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

Az automatikus tesztkészlet:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

A tesztek elkülönített ideiglenes adatbázisokat és mockolt szolgáltatókat használnak. Élő llama.cpp, vLLM, MCP vagy hosztolt API-szolgáltatás nem szükséges.