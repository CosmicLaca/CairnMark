# CairnMark

---

<a href="README.md"><img src="static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="manual/DE/README.md"><img src="static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 

<!-- <img src="static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> <img src="static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32"> <img src="static/icons/flags/es.svg" alt="Español" title="Español" width="32"> <img src="static/icons/flags/pt.svg" alt="Português" title="Português" width="32"> -->

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows 11 | Linux](https://img.shields.io/badge/platform-Windows%2011%20%7C%20Linux-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](manual/mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Privát, localhost chat munkaterület helyi és hosztolt AI modellekhez, MCP eszköztámogatással.

**Előzetes kiadás · egy felhasználó · helyi adatok**

Készítette a **Primere Development** · [GitHub tároló](https://github.com/CosmicLaca/CairnMark) · [MIT License](LICENSE)

A CairnMark egyetlen böngészős felületbe egyesíti a helyi és hosztolt modell szolgáltatókat. A kéréstörzsek, a chat kontextus, a beállítások és a chat előzmények a számítógépén maradnak, és mindig ellenőrizhetők.

---

<img src="./manual/homepage.jpg" width="98%" alt="Dashboard">

---

## Kiemelések

- **Tabos chatek** és **választabok**: futtasson párhuzamos beszélgetéseket, és ugyanazt a promptot választhatja meg egy másik modellel vagy beállításokkal. Laponkénti egyedi beállítások a generálási paraméterekhez.
- **Kontextuskezelés:** kézi előzménykorlát kis kontextusú modellekhez (vagy minden üzenet elküldése), kézi és automatikus tömörítés, visszavonható tömörítés, kontextusmérés, valamint 👍/👎 előzményvezérlés válaszonként.
- **MCP eszközök:** llama.cpp által kezelt és CairnMark által kezelt szerverek egymás mellett, opcionális import az OpenCode-ból, kérésenkénti eszközhöz rendelés, valamint helyi végpontok automatikus indítása és leállítása.
- **Gazdag válaszok:** szintaxiskiemelt kód mentésgombokkal, HTML és SVG előnézet a buborékban, dokumentumletöltő kártyák, beágyazott kép-, hang- és videóelőnézet, valamint weboldal-link képernyőkép.
- **Modelllista:** képességjelzők (média, eszközök, érvelés) és relatív sebességértékelés, mindkettő szűrésként használható.
- **Mellékletek:** képek, dokumentumok, hang- és videómellékletek FPS-vezérléssel és külön hangelemzéssel, helyi vagy távoli MinerU dokumentum-feldolgozás, valamint chat mellékletek accordion nézetben.
- **Opcionális súlyok:** segít a modellnek a jelenlegi kérést és a újabb beszélgetési kontextust előnyben részesíteni a régebbi fordulókkal szemben.
- **Keresés a chatben:** automatikus vagy kézi válasz#-címkék, kulcsszavas keresés és opcionális szemantikus keresés helyi vagy távoli embeddinggel
- **LoRA támogatás** LoRA adapterek beállítása a llama.cpp-n keresztül, majd használatuk vagy letiltásuk az alkalmazásban
- **Felület sablonok:** azonnal válthat a Default, Minimalist és Modern designok között anélkül, hogy az oldal funkciói változnának.
- **Válaszbiztonsági védelem:** gyanús parancs/címke mintákat érzékel a modellválaszokban, letiltja a megjelölt válaszokat, és engedi a regisztrált alkalmazáson belüli MCP eszközök/frissítési folyamatot. A Kezdőlapon lévő piros **Thr. Det.** kapcsoló alapértelmezetten be van kapcsolva, és modellenként tárolódik, amikor egy kérést elküld. Az állapota globálisan érvényes minden olyan válasz-folyamatra, amely ebben a modellben dolgozik, ideértve a chatet, a benchmark létrehozását, a benchmark futtatását és egyéb funkciókat; a kapcsoló nélküli oldalak pajzs jelvényen mutatják az állapotát. Lásd a [chat kézikönyv](manual/chat.md#21-streaming-cache-threat-detection-and-abort) 2.1 fejezetét.

---

## Fő funkciók

### Modellbeállítás

<img src="manual/setup/setup-models.jpg" width="50%" alt="Model setup workspace">

Csatlakozzon a llama.cpp-hoz, a vLLM-hez, a nagy hosztolt API-khoz, vagy egy egyedi OpenAI-kompatibilis végponthoz. Fedezze fel a modellkatalógusokat, kapcsoljon modelleket egyénesen be és ki, ellenőrizze az élhető elérhetőséget, és tartsa titkosítva pihenő állapotban a hosztolt API kulcsokat.

**[Modellszolgáltató beállítása és hibaelhárítás →](manual/model-setup.md)**

### Chat munkaterület

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Chat workspace">

Beszélgetés bármely engedélyezett modellel mentett rendszerpromptokkal, generálásivezérléssel, streamelt Markdownnal, mellékletekkel és kontextusmérésével. Mentse, importálja és exportálja a beszélgetéseket. A sikertelen kérések diagnosztikus válaszokként, a teljes kéréstörzzel láthatók maradnak.

**[Chat, mellékletek, kontextus és mentett beszélgetések →](manual/chat.md)**

### Felület sablonok

A **Template** választó a bal oldalsáv alsó része közelében azonnal megváltoztatja a felületet. A kiválasztott sablon a laterábbi oldalak és böngészőmunkamenetek számára is megmarad.

- **Default** megőrzi az eredeti CairnMark designt.
- **Minimalist** letisztult, nagy kontrasztú munkaterületet nyújt.
- **Modern** sötét, futurisztikus munkaterületet külön panellel és vezérlőkkel.

A sablonok ugyanazokat az oldalakat, vezérlőket, HTML-t és JavaScriptet használják. Csak a kiválasztott sablonkönyvtárból töltődnek a megfelelő CSS fájlok, így az alkalmazás összes funkciója és eleman azonosítója konzisztens marad a designok között.

### MCP eszközök

<img src="manual/tools/tool-setting.jpg" width="50%" alt="MCP tool setting">

Globális, szolgáltatási és aleszközkapcsolókkal korlátozható, mit hívhat a modell. A futtatási korlátok, az eszközhasználati szabályzat és a weboldal-előnézet beállításai helyben tárolódnak. Minden válasz megjeleníti, mely eszközöket használta.

- **[MCP eszközkezelés](manual/mcp-tools.md)**
- **[Helyi SearXNG beállítása és közvetlen tesztek](manual/tool-setup.md)**
- **[Időjárás, Stock, AntV Chart, LibreOffice](manual/mcp-tools-examples.md)**
- **[Wikipedia és Yahoo Finance példák](manual/mcp-tools-examples-2.md)**
- **[Official Time MCP példa](manual/mcp-tools-examples-3.md)**
- **[MinerU MCP telepítése és tesztek](manual/mcp-tools-examples-mineru.md)**
- **[ComfyUI MCP beállítások és használat](manual/mcp-tools-examples-comfyui.md)**
- **[OS info MCP beállítások és használat](manual/mcp-tools-examples-os.md)**
- **[ffmpeg MCP beállítások és használat](manual/mcp-tools-example-ffmpeg.md)**
- **[LanguageTool MCP telepítése és beállítása](manual/mcp-tools-examples-languagetool.md)**

### Benchmark létrehozása és ellenőrzése

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Benchmark creator">

Készítsen benchmark JSON-t témákból és egyedi promptokból, rendezze a fájlokat kategória és nehézség szerint, szerkessze a metaadatokat, és futtasson minden kérést egy engedélyezett modellen.

**[Benchmark létrehozása, böngészése és futtatása →](manual/benchmarks.md)**

Az értékelés, a benchmark eredmények előzménye és exportja, a fiókok, valamint a több felhasználós hosztolás ebben az előzetes kiadásban nincs megvalósítva.

---

## Gyors indítás

Követelmények: Python 3.14, helyi modellkiszolgáló vagy hosztolt szolgáltató API kulcsa, valamint FFmpeg a `PATH`-on hang- és videókonverzióhoz.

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

Nyissa meg a [http://127.0.0.1:5000](http://127.0.0.1:5000) címet. A CairnMark csak a `127.0.0.1`-re köt.

**[Telepítés, mentések, hibaelhárítás és fejlesztés →](manual/getting-started.md)**

### Első munkafolyamat

1. Állítson be és engedélyezzen egy szolgáltatót a **Setup models** lapon.
2. Válasszon modellt a **Home** lapon, és küldjön egy tesztüzenetet.
3. Opcionális: generáljon prompt halmazt a **Create benchmark JSON** lapon, és futtassa azt a **Run benchmark** lapon.

A beállítások, a chat előzmények és a benchmark fájlok a számítógépén maradnak. A hosztolt modellekhez küldött kérések az adott szolgáltató feltételeire és adatvédelmi szabályzatára vonatkoznak.

---

## Verzió és frissítések

A felső sáv a **Local workspace** mellett megjeleníti a kiadás címkejét és verzióját. A Git ikon megnyitja a tárolót. A verziók `Major.Minor.Patch` formátumúak; a patch szám a Git commitokhoz igazodik.

A `git clone`-nal telepített példányoknál a CairnMark naponta egyszer összehasonlítja a helyi `main` ágat a nyilvános tárolóval. Ha újabb commit létezik, megjelenik egy **Update** gomb. A gomb fast-forwardot hajt végre a tárolón, majd újraindítja a kiszolgálót a `run.bat` vagy `run.sh` segítségével; a `--dev` kapcsolóval indított kiszolgáló fejlesztési módban indul újra.

A frissítés letiltott, ha a telepítés nincs a `main` ágon, a nyilvántartott fájloknak helyi módosításaik vannak, vagy a telepítés nem Git clone. A frissítés kimenete és az újraindítási hibák a `instance/application-update.log` fájlba íródnak.

---

## Kézikönyv

- [Telepítés, helyi adatok, mentések és fejlesztés](manual/getting-started.md)
- [Modellszolgáltató beállítása](manual/model-setup.md)
- [Chat munkaterület](manual/chat.md)
- [MCP eszközkezelés](manual/mcp-tools.md)
- [MCP eszköz és helyi SearXNG beállítása](manual/tool-setup.md)
- [Időjárás, Stock, AntV Chart, LibreOffice példák](manual/mcp-tools-examples.md)
- [Wikipedia és Yahoo Finance MCP példák](manual/mcp-tools-examples-2.md)
- [Official Time MCP példa](manual/mcp-tools-examples-3.md)
- [MinerU MCP telepítése és tesztek](manual/mcp-tools-examples-mineru.md)
- [ComfyUI MCP beállítások és használat](manual/mcp-tools-examples-comfyui.md)
- [Benchmark munkafolyamat](manual/benchmarks.md)

---

## Licenc

A CairnMark az [MIT License](LICENSE) alatt kerül kiadásra. Copyright (c) 2026 Primere Development.