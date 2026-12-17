# Telepítés, helyi adatok és fejlesztés

---

<a href="getting-started.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="DE/getting-started.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 

<!-- <img src="../static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32"> <img src="../static/icons/flags/es.svg" alt="Español" title="Español" width="32"> <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" width="32"> -->

---

## Követelmények

- Python 3.14;
- Git a repó klónozásához;
- futó helyi modellkiszolgáló vagy egy hosted-provider API-kulcs; és
- FFmpeg a `PATH`-on a videó- és audiókonverzióhoz.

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

Nyisd meg a [http://127.0.0.1:5000](http://127.0.0.1:5000) címet. Tartsd nyitva az indító terminált,
és nyomd meg a **Ctrl+C** billentyűket a CairnMark leállításához.

Egy másik port használatához:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

A CairnMark szándékosan csak a `127.0.0.1` címen figyel. Nem hosted vagy
többfelhasználós szolgáltatás.

## Első munkamenet

1. Állítsd be és engedélyezz egy providert a **Setup models** lapon.
2. Válassz egy engedélyezett modellt a **Home** lapon, és küldj el egy tesztüzenetet.
3. Készíts egy kis benchmark JSON-t.
4. Nézd meg előnézetben a **Run benchmark** lapon.
5. Futtasd egy engedélyezett modellen, ha a tartalom helyes.

## Helyi adatok

| Hely | Tartalom |
| --- | --- |
| `instance/cairnmark.db` | Provider konfiguráció, benchmark metaadatok, kategóriák és chat beállítás |
| `instance/chathistory.db` | Aktív előzmény, mentett chatek és mentett system promptok |
| `instance/parameters.db` | Gyorsítótárazott helyi generálási paraméterek |
| `instance/tools.db` | MCP kapcsolók, beállítások, titkosított jelszavak és gyorsítótárazott definíciók |
| `.secret/` | Titkosítási kulcs a provider- és MCP-hitelesítő adatokhoz |
| `Benchmark-prompts/` | Felhasználói benchmark JSON fájlok és opcionális naplók |
| `System-prompts/` | Szerkeszthető generálási, futtatási, kiértékelési és tömörítési promptok |
| `Exported-chat/` | Importra kész beszélgetés-exportok |
| `services/mcp.json` | Privát Custom MCP deklarációk |

Állítsd le a CairnMarkot egy teljes mentés előtt. Másold ki együtt az `instance/`, `.secret/`,
`Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` mappákat, valamint a
`services/mcp.json` fájlt. Ne tedd közzé őket; hitelesítő adatokat,
privát promptokat, csatolmányokat és modellválaszokat tartalmazhatnak.

## Hibaelhárítás

### A 5000-es port foglalt

Állítsd le a használatban lévő folyamatot, vagy állíts be egy másik `PORT`-ot az indítás előtt.

### Egy benchmark fájl hiányzik

Győződj meg róla, hogy érvényes `.json` fájl közvetlenül a `Benchmark-prompts/` mappában van.

### További diagnosztikai naplókra van szükség

Kezdd a `CAIRNMARK_LOG_LEVEL=DEBUG` beállítással. A provider kulcsok és a kérések tartalma
ki van zárva az alkalmazás naplóiból.

## Fejlesztés

Fejlesztésre szánt helyőrző oldalak megjelenítése:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

Futtasd az elkülönített automatikus tesztcsomagot:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

Az automatikus tesztek elkülönített ideiglenes adatbázisokat és mockolt providereket használnak.
Nem igényelnek élő llama.cpp, vLLM, MCP vagy hosted API szolgáltatásokat.