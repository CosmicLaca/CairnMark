# CairnMark

---

| <a href="../../README.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/README.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="README.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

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

Privát, localhost chat munkaterület helyi és felhős (hosted) AI modellekhez, MCP eszköztámogatással.

**Előzetes (preview) kiadás · egy felhasználó · helyi adatok**

Készítette a **Primere Development** · [GitHub tároló](https://github.com/CosmicLaca/CairnMark) · [MIT License](LICENSE)

A CairnMark egyetlen böngészőalapú felületet biztosít helyi és felhős modellszolgáltatókhoz. A kéréstörzsek, a chat kontextus, a beállítások és a chat előzmények a helyi gépen tárolódnak, és ott tekinthetők meg. A felhős modellekhez küldött kérések a szolgáltató feltételeire és adatvédelmi szabályzataira vonatkoznak.

---

<img src="./manual/homepage.jpg" width="98%" alt="Irányítópult">

---

## Főbb funkciók

### Modellbeállítás

<img src="manual/setup/setup-models.jpg" width="50%" alt="Modellbeállítási munkaterület">

Támogatott szolgáltatók: llama.cpp, vLLM, a nagy szolgáltatók API-i, valamint egyedi, OpenAI-kompatibilis végpontok. Az oldal felfedezi a modellkatalógusokat, modelleket egyenként be- és kikapcsol, valamint élő elérhetőséget ellenőriz. A felhős API-kulcsok titkosítva tárolódnak.

**[Modellszolgáltató beállítása és hibaelhárítás →](manual/model-setup.md)**

---

### Chat munkaterület

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Chat munkaterület">

A chat munkaterület bármely engedélyezett modellel működik. Elmentett rendszerpromptokat, generálásvezérlőket, streamelt Markdown-válaszokat, csatolmányokat és kontextus-mérést nyújt. A beszélgetések menthetők, importálhatók és exportálhatók. A sikertelen kérés diagnosztikus válaszként, a teljes kéréstörzzel együtt látható marad.

- **Fülek:** párhuzamos beszélgetések, fülönként egyedi generálási beállításokkal. A **válaszfülek** ugyanarra a promptra egy másik modelltől vagy más beállításoktól származó ismételt válaszokat tartják.
- **Kontextus:** kézi előzménykorlát vagy teljes előzmény, kézi és automatikus tömörítés (visszavonható), kontextus-mérés, valamint 👍/👎 előzmény-vezérlés válaszonként. A **Weights** (súlyok) opció a jelenlegi kérést és az újabb kontextust helyezi előtérbe a régebbi fordulatokhoz képest.
- **Válaszok:** szintaxiskiemelt kód mentés gombokkal, HTML- és SVG-előnézet, dokumentumletöltő kártyák, beágyazott kép-, hang- és videóelőnézetek, valamint weboldal-link képernyőképek. A válaszok `.txt`, `.md`, `.rtf` és `.pdf` formátumban exportálhatók.
- **Modelllista:** képességbélyegek (média, eszközök, érvelés) és relatív sebességértékelések, mindkettő szűrésként használható.
- **Csatolmányok:** képek, dokumentumok, hang- és videó, FPS-vezérléssel és külön hangelemzéssel videónál. A dokumentumok helyben vagy egy távoli MinerU-példány által dolgozódnak fel. A chat csatolmány-akkordeon egy fül fájljait sorolja fel.
- **Keresés:** automatikus vagy kézi `#tag`-ek a válaszokon, kulcsszavas keresés, és opcionális szemantikus keresés helyi vagy távoli embedding modellel.
- **LoRA:** a llama.cpp-n keresztül konfigurált LoRA adapterek az alkalmazásban be- és kikapcsolhatók.
- **Spekulatív dekódolás:** **MTP** (beépített MTP-vel együtt), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** és **n-gram**.
- **Válaszbiztonsági őr:** gyanús parancs- és címkemintázatokat érzékel a modellválaszokban, és letiltja a megjelölt válaszokat. A regisztrált alkalmazáson belüli MCP-eszközök és a frissítési folyamat engedélyezve marad. A Kezdőlapon található piros **Thr. Det.** kapcsoló alapértelmezetten be van kapcsolva. Kérés elküldésekor modellenként mentődik, és a modell minden válasz-folyamatra érvényes, beleértve a chatet és a benchmarkokat is. A kapcsoló nélküli oldalak pajzs-jelvényként mutatják az állapotát. Részletek: [chat kézikönyv](manual/chat.md#21-streaming-cache-threat-detection-and-abort).

**[Chat, csatolmányok, kontextus és mentett beszélgetések →](manual/chat.md)**

---

### Felület-sablonok

A bal oldalsáv alsó részéhez közeli **Template** (sablon) választó azonnal megváltoztatja a felületet. A kiválasztást a későbbi oldalakhoz és böngésző-munkamenetekhez megjegyzi.

- **Default:** az eredeti CairnMark-kialakítás.
- **Minimalist:** letisztult, nagy kontrasztú munkaterület.
- **Modern:** sötét munkaterület elkülönült panelekkel és vezérlőkkel.

Minden sablon ugyanazokat az oldalakat és vezérlőket használja.

---

### MCP eszközök

<img src="manual/tools/tool-setting.jpg" width="50%" alt="MCP eszközbeállítás">

A llama.cpp és a CairnMark által kezelt MCP-szerverek egymás mellett érhetők el. A szerverek importálhatók az OpenCode-ból. A helyi végpontok automatikusan indulnak és állnak le. A globális, szolgáltatás- és alműveleti kapcsolatok korlátozzák, mit hívhat meg egy modell, az eszköz pedig kérésenként állítható be. A futtatási korlátok, az eszközhasználati szabályzat és a weboldal-előnézet beállításai helyben mentődnek. Minden válasz megjeleníti a használt eszközöket.

**[MCP-eszközök kezelése →](manual/mcp-tools.md)**

A beállítási útmutatók és példák a [Kézikönyv](#manual) alatt találhatók.

---

### Benchmark létrehozása és futtatása

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Benchmark létrehozója">

A benchmark-folyamat témákból és egyedi promptokból JSON benchmarkfájlokat generál, és kategória, szett és nehézség szerint szervezi őket. A metaadat szerkeszthető. Minden elem engedélyezett modell ellen fut le. A rögzített válaszok pontozása diagramokon és táblázatokon összehasonlítható.

**[Benchmark létrehozása, böngészése, futtatása, kiértékelése és eredményei →](manual/benchmarks.md)**

Ebben az előzetes kiadásban nem valósult meg: benchmark-eredmény-előzmények, fiókok és többfelhasználós üzemeltetés.

---

### Gyors indítás

Követelmények: Python 3.14, helyi modellkiszolgáló vagy felhős szolgáltató API-kulcsa, valamint FFmpeg a `PATH`-on hang- és videókonverzióhoz.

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

Az alkalmazás a [http://127.0.0.1:5000](http://127.0.0.1:5000) címen érhető el. A CairnMark csak a `127.0.0.1`-hez köt.

**[Telepítés, biztonsági mentések, hibaelhárítás és fejlesztés →](manual/getting-started.md)**

---

### Első munkafolyamat

1. Egy szolgáltatót a **Setup models** lapon konfigurál és engedélyez.
2. A **Home** lapon kiválaszt egy modellt, és küld egy tesztüzenetet.
3. Opcionális: a **Create benchmark JSON** lapon promptkészletet generál, majd a **Run benchmark** lapon futtatja.

A beállítások, a chat előzmények és a benchmarkfájlok a helyi gépen maradnak.

---

### Verzió és frissítések

A felső sáv a **Local workspace** felirat mellett megjeleníti a kiadás jelzését és verzióját. A Git ikon a tárolót nyitja meg. A verziók `Major.Minor.Patch` formátumúak. A patch szám a Git commit-okat követi.

A `git clone`-nal telepített változatoknál a CairnMark naponta egyszer összehasonlítja a helyi `main` ágat a nyilvános tárolóval. Ha újabb commit létezik, egy **Update** (frissítés) gomb jelenik meg. A frissítés fast-forward módon gyorsítótárazza a GIT repó-t, majd a `run.bat` vagy `run.sh` segítségével újraindítja az applikációt. A `--dev` kapcsolóval indított kiszolgáló fejlesztési módban indul újra.

A frissítés letiltott, ha a telepítés nem a `main` ágon van, ha a nyomon követett fájloknak helyi módosításai vannak, vagy ha a telepítés nem Git clone. A frissítés kimenete és az újraindítási hibák az `instance/application-update.log` fájlba íródnak.

---

## Kézikönyv

- [Telepítés, helyi adatok, biztonsági mentések és fejlesztés](manual/getting-started.md)
- [Modellszolgáltató beállítása](manual/model-setup.md)
- [Chat munkaterület](manual/chat.md)
- [MCP-eszközök kezelése](manual/mcp-tools.md)
- [MCP-eszköz és helyi SearXNG beállítása](manual/tool-setup.md)
- [Weather, Stock, AntV Chart, LibreOffice példák](manual/mcp-tools-examples.md)
- [Wikipedia és Yahoo Finance MCP példák](manual/mcp-tools-examples-2.md)
- [Official Time MCP példa](manual/mcp-tools-examples-3.md)
- [MinerU MCP telepítés és tesztek](manual/mcp-tools-examples-mineru.md)
- [ComfyUI MCP beállítások és használat](manual/mcp-tools-examples-comfyui.md)
- [OS info MCP beállítások és használat](manual/mcp-tools-examples-os.md)
- [ffmpeg MCP beállítások és használat](manual/mcp-tools-example-ffmpeg.md)
- [LanguageTool MCP telepítés és beállítás](manual/mcp-tools-examples-languagetool.md)
- [Benchmark munkafolyamat](manual/benchmarks.md)

---

## Licenc

A CairnMark az [MIT License](LICENSE) alatt jelent meg. Copyright (c) 2026 Primere Development.

---

**Végrehajtott javítások:**

- „böngészős felületet” → „böngészőalapú felületet”
- „promptra” → „promptra”; „származóismételt” → „származó ismételt” (hiányzó szóköz)
- „mentésgombokkal” → „mentés gombokkal”
- „MinerU példány” → „MinerU-példány” (kötőjel idegen név és köznév között)
- „cimkemintázatokat” → „címkemintázatokat”
- „kéréssént” → „kérésszenként”
- „kategória serta nehezsség szerint” → „kategória, szett és nehézség szerint”
- „fast-forward manneri gyorsítótár a tárolót” → „fast-forward módon gyorsítótáazza a tárolót” (ANGOL szó és igei ragozás javítása)