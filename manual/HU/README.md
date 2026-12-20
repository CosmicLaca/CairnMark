# CairnMark

---

| <a href="../../README.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/README.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="README.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](../../LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Privát, localhost chat munkaterület helyben és "remote" AI modellekhez, MCP eszköztámogatással.

**Előzetes kiadás · egyetlen felhasználó · helyi adatok**

Készítette: **Primere Development** · [GitHub tároló](https://github.com/CosmicLaca/CairnMark) · [MIT License](../../LICENSE)

A CairnMark egy böngészős felület, amely egyesíti a helyben és "remote" API modell szolgáltatókat. A kérések törzsei, a chat kontextus, a beállítások és a chat előzmények a számítógépén maradnak, és mindig ellenőrizhetők.

---

<img src="../homepage.jpg" width="98%" alt="Irányítópult">

---

## Kiemelések

- **Füles chatek** és **válaszfülek**: futtasson párhuzamos beszélgetéseket, és egy prompt-ra adjon választ egy másik modellel vagy beállításokkal. Fülönként egyedi beállítások a generálási paraméterekhez.
- **Kontextuskezelés:** kézi előzménykorlát kis kontextusú modellekhez (vagy minden elküldése), kézi és automatikus tömörítés, visszavonható tömörítés, kontextusmérés, valamint 👍/👎 előzménykezelés válaszonként.
- **MCP eszközök:** llama.cpp által kezelt és CairnMark által kezelt szerverek egymás mellett, opcionális import az OpenCode-ból, kérésenkénti eszközhözrendelés, valamint helyi végpontok automatikus indítása és leállítása.
- **Gazdag válaszok:** szintaxiskiemelt kód mentésgombokkal, HTML és SVG előnézet a buborékban, dokumentumletöltő kártyák, beágyazott kép-, hang- és videóelőnézet, valamint weboldalhivatkozás-képernyőkép.
- **Modelllista:** képességbélyegek (média, eszközök, érvelés) és relatív sebességértékelés, mindkettő szűrésként használható.
- **Mellékletek:** képek, dokumentumok, hang- és videó FPS-vezérléssel és külön hangelemzéssel, helyi vagy távoli MinerU dokumentumfeldolgozás, valamint chat mellékletek harmonika.
- **Opcionális súlyok:** segít a modellnek a jelenlegi kérést és az újabb beszélgetési kontextust előtérbe helyezni a régebbi fordulatokhoz képest.
- **Keresés a chatben:** automatikus vagy kézi válasz#-címkék, kulcsszavas keresés és opcionális szemantikus keresés helyi vagy beágyazáson alapulóan
- **LoRA támogatás:** LoRA adapterek beállítása a llama.cpp-n keresztül, majd használatuk vagy letiltásuk az alkalmazásban
- **Spekulatív dekódolás támogatása:** **MTP** (integrált MTP-vel együtt), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr**, és **n-gram**
- **Felület sablonok:** azonnal válthat a Default, Minimalist és Modern designok között anélkül, hogy az oldal funkciói változnának.
- **Válaszbiztonsági védelem:** gyanús parancs/címke mintákat érzékel a modellválaszokban, letiltja a megjelölt válaszokat, és engedi a regisztrált alkalmazáson belüli MCP eszközök/frissítési folyamatot. A Kezdőlap oldal piros **Thr. Det.** kapcsolója alapból be van kapcsolva, és modellenként tárolódik, amikor egy kérést elküld. Állapota globálisan érvényes minden olyan válasz munkafolyamatra, amely ebben a modellben dolgozik, ideértve a chatet, a benchmark létrehozását, a benchmark futtatását és egyéb funkciókat; a kapcsoló nélküli oldalak pajzs jelvénnyel mutatják az állapotát. Lásd a [chat kézikönyv](chat.md#21-streaming-cache-threat-detection-and-abort).
- **Mentés/Export:** **.txt** egyszerű szöveg, **.md** markdown formázással, **.rtf** és **.pdf** export a teljes válaszra

---

## Fő funkciók

### Modellbeállítás

<img src="../setup/setup-models.jpg" width="50%" alt="Modellbeállítási munkaterület">

Csatlakoztasson llama.cpp-t, vLLM-et, nagyobb szolgáltatói API-kat, vagy egy egyedi, OpenAI-kompatibilis végpontot. Fedezze fel a modellkatalógusokat, kapcsoljon modelleket egyénenként be és ki, ellenőrizze az élő elérhetőséget, és tartsa titkosítva a tárolt szolgáltatói API-kulcsokat.

**[Modellszolgáltató beállítása és hibaelhárítás →](model-setup.md)**

### Chat munkaterület

<img src="../chat/chat-main.jpg" width="50%" alt="Chat munkaterület">

Beszélgetés bármely engedélyezett modellel mentett rendszerpromptokkal, generálásivezérléssel, streamelt Markdownnal, mellékletekkel és kontextusmérésével. Mentse, importálja és exportálja a beszélgetéseket. A sikertelen kérések diagnosztikai válaszokként, a teljes kéréstörzzel láthatók maradnak.

**[Chat, mellékletek, kontextus és mentett beszélgetések →](chat.md)**

### Felület sablonok

A bal oldalsáv alsó része közelében a **Template** választóval azonnal megváltoztathatja a felületet. A kiválasztott sablon a későbbi oldalakhoz és böngészőmunkamenetekhez is megmarad.

- **Default** megőrzi az eredeti CairnMark designt.
- **Minimalist** letisztult, nagy kontrasztú munkaterületet nyújt.
- **Modern** sötét, futurisztikus munkaterületet nyújt különálló panelekkel és vezérlőkkel.

A sablonok ugyanazokat az oldalakat, vezérlőket, HTML-t és JavaScriptet használják. Csak a kiválasztott sablon könyvtárából töltődnek a megfelelő CSS fájlok, így az alkalmazás összes funkciója és eleman azonosítója designek között is következetes marad.

### MCP eszközök

<img src="../tools/tool-setting.jpg" width="50%" alt="MCP eszközbeállítás">

A globális, szolgáltatási és alműködési kapcsolatok korlátozzák, mit hívhat meg a modell. A futtatási korlátok, az eszközhasználati szabályzat és a weboldal-előnézet beállításai helyben tárolódnak. Minden válasz megjeleníti, mely eszközöket használta.

- **[MCP eszközkezelés](mcp-tools.md)**
- **[Helyi SearXNG beállítása és közvetlen tesztek](tool-setup.md)**
- **[Időjárás, Stock, AntV Chart, LibreOffice](mcp-tools-examples.md)**
- **[Wikipedia és Yahoo Finance példák](mcp-tools-examples-2.md)**
- **[Official Time MCP példa](mcp-tools-examples-3.md)**
- **[MinerU MCP telepítése és tesztjei](mcp-tools-examples-mineru.md)**
- **[ComfyUI MCP beállítások és használat](mcp-tools-examples-comfyui.md)**
- **[OS info MCP beállítások és használat](mcp-tools-examples-os.md)**
- **[ffmpeg MCP beállítások és használat](mcp-tools-example-ffmpeg.md)**
- **[LanguageTool MCP telepítése és beállítása](mcp-tools-examples-languagetool.md)**

### Benchmark létrehozása és ellenőrzése

<img src="../benchmark/create-benchmark.jpg" width="50%" alt="Benchmark készítő">

Készítsen benchmark JSON-t témákból és egyedi promptokból, rendezze a fájlokat kategória és nehézség szerint, szerkessze a metaadatokat, és futtasson minden kérést egy engedélyezett modellen.

**[Benchmark létrehozása, böngészése és futtatása →](benchmarks.md)**

Az értékelés, a benchmark eredményeinek előzményei és exportja, a fiókok, valamint a több felhasználós üzemeltetés ebben az előzetes kiadásban nincs megvalósítva.

---

## Gyors indítás

Követelmények: Python 3.14, helyi modellkiszolgáló vagy szolgáltatói API-kulcs, valamint FFmpeg a `PATH`-on hang- és videókonverzióhoz.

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

**[Telepítés, biztonsági mentések, hibaelhárítás és fejlesztés →](getting-started.md)**

### Első munkafolyamat

1. Állítson be és engedélyezzen egy szolgáltatót a **Setup models** lapon.
2. Válasszon modellt a **Home** lapon, és küldjön egy tesztüzenetet.
3. Opcionális: generáljon egy prompt halmazt a **Create benchmark JSON** lapon, és futtassa azt a **Run benchmark** oldalon.

A beállítások, a chat előzmények és a benchmark fájlok a számítógépén maradnak. A "remote" modellekhez küldött kérések a szolgáltató feltételeire és adatvédelmi szabályzataira azazak.

---

## Verzió és frissítések

A felső sáv a **Local workspace** mellett mutatja a kiadás jelzését és verzióját. A Git ikon megnyitja a tárolót. A verziók `Major.Minor.Patch` formátumúak; a patch szám a Git commitokat követi.

`git clone`-nal telepített változatoknál a CairnMark naponta egyszer összehasonlítja a helyi `main` ágat a nyilvános tárolóval. Ha újabb commit létezik, megjelenik egy **Update** gomb. A gomb fast-forwardot hajt végre a tárolón, és a `run.bat` vagy `run.sh` segítségével újraindítja a kiszolgálót; a `--dev` kapcsolóval indított kiszolgáló fejlesztési módban indul újra.

A frissítés letiltott, ha a telepítés nincs a `main` ágon, a nyilvántartott fájloknak helyi változtatásai vannak, vagy a telepítés nem Git clone. A frissítés kimenete és az újraindítási hibák az `instance/application-update.log` fájlba íródnak.

---

## Kézikönyv

- [Telepítés, helyi adatok, biztonsági mentések és fejlesztés](getting-started.md)
- [Modellszolgáltató beállítása](model-setup.md)
- [Chat munkaterület](chat.md)
- [MCP eszközkezelés](mcp-tools.md)
- [MCP eszköz és helyi SearXNG beállítása](tool-setup.md)
- [Időjárás, Stock, AntV Chart, LibreOffice példák](mcp-tools-examples.md)
- [Wikipedia és Yahoo Finance MCP példák](mcp-tools-examples-2.md)
- [Official Time MCP példa](mcp-tools-examples-3.md)
- [MinerU MCP telepítése és tesztjei](mcp-tools-examples-mineru.md)
- [ComfyUI MCP beállítások és használat](mcp-tools-examples-comfyui.md)
- [Benchmark munkafolyamat](benchmarks.md)

---

## Licenc

A CairnMark az [MIT License](../../LICENSE) alatt kerül kiadásra. Copyright (c) 2026 Primere Development.