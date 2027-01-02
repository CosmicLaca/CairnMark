# Benchmark munkafolyamat

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/benchmarks.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/benchmarks.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/benchmarks.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/benchmarks.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/benchmarks.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/benchmarks.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/benchmarks.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/benchmarks.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="benchmarks.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

A benchmark kérdéseinek és válaszainak halmaza lokális (JSON) fájlként tárolódnak, amelyeket a felhasználó birtokol. A munkafolyamat magában foglalja egy adatlak létrehozását, böngészését és szerkesztését, futtatását modellek ellen, a rögzített válaszok kiértékelését, valamint az eredmények összehasonlítását.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Benchmark böngésző és előnézet">

<hr>

## Tartalom

1. [Áttekintés](#1-áttekintés)
2. [Benchmark létrehozása](#2-benchmark-létrehozása)
3. [Fájlok böngészése és szerkesztése](#3-fájlok-böngészése-és-szerkesztése)
4. [Benchmark futtatása](#4-benchmark-futtatása)
5. [Automatikus áttekintés (opcionális)](#5-automatikus-áttekintés-opcionális)
6. [Benchmark kiértékelése](#6-benchmark-kiértékelése)
7. [Eredmények megjelenítése](#7-eredmények-megjelenítése)
8. [Fájlformátum](#8-fájlformátum)
9. [Jelenlegi korlátok](#9-jelenlegi-korlátok)
10. [Hibaelhárítás](#10-hibaelhárítás)

**Gyors keresés**

| Téma | Szakasz |
| --- | --- |
| Fogalmak és választípusok | [1.3](#13-kulcsfogalmak) |
| Kérdéshalmaz generálása | [2.1](#21-lépések) |
| Várt válasz vagy elembeállítás módosítása | [3.3](#33-elem-szerkesztése) |
| Fájl futtatása modellel | [4.1](#41-lépések) |
| Modellalapú elem-ellenőrzés | [5](#5-automatikus-áttekintés-opcionális) |
| A rögzített válaszok kiértékelése | [6.1](#61-lépések) |
| Kiértékelési módszer válaszonként | [6.2](#62-hogyan-történik-a-kiértékelés) |
| „Áttekintést igényel” jelölések | [6.3](#63-pontszámok-és-áttekintési-jelölések) |
| Modellek összehasonlítása diagramokban vagy táblázatokban | [7](#7-eredmények-megjelenítése) |
| Ismételt futtatások és kiértékelések hatása | [1.5](#15-ismételt-futtatások-és-zárolások) |
| Hiányzó fájlok | [10](#10-hibaelhárítás) |

---

## 1. Áttekintés

### 1.1 A folyamat egy pillantásra

| Lépés | Oldal | Eredmény |
| --- | --- | --- |
| 1. Létrehozás | **Create benchmark JSON** | Egy új `.json` fájl |
| 2. Böngészés és szerkesztés | **Run benchmark** | Előnézet, fájlrészletek, szerkesztett elembeállítások |
| 3. Futtatás | **Run benchmark** | A modellválaszok és a válaszidők a fájlban tárolva |
| 4. Áttekintés (opcionális) | **Run benchmark**, elemfejléc | Egy elemre javasolt javítások |
| 5. Kiértékelés | **Evaluate benchmark** | Pontszámok fűződnek a rögzített válaszokhoz |
| 6. Megjelenítés | **Show benchmarks** | Diagramok, táblázatok és exportok |

### 1.2 Előfeltételek

- Egy szolgáltató (provider) van beállítva, és legalább egy modell engedélyezve a **Setup models** lapon. A létrehozáshoz, futtatáshoz, áttekintéshez és kiértékeléshez egyaránt szükséges egy engedélyezett modell.
- A részletes `open` válaszok kulcspontokkal történő kiértékelése a helyi beágyazó (embedding) modellt igényli: `Qwen3-Embedding-0.6B` ([6.2](#62-hogyan-történik-a-kiértékelés)).

### 1.3 Kulcsfogalmak

| Fogalom | Jelentés |
| --- | --- |
| **Elem (item)** | Egy kérdés a hivatkozási válaszával és beállításaival, egy témán belül. |
| **Hivatkozási válasz (reference answer)** | A hitelesített helyes válasz (a `response` mező). Soha nem kerül küldésre a tesztelt modellnek. |
| **Elfogadott válaszok (accepted answers)** | Egyéb helyes megfogalmazások ugyanazra a válaszra, például `x = 10` a `10` helyett. |
| **Választípus (answer type)** | `exact`: egy helyes érték vagy név. `numeric`: egy szám, amely megengedett eltérésen belül kerekíthető. `open`: magyarázat, amelynek sok érvényes megfogalmazása lehet. `code`: forráskód-implementáció, amelynek szintaxisa és viselkedése ellenőrzésre kerül. |
| **Numerikus tűrés (numeric tolerance)** | Egy numerikus válasz megengedett eltérése, törtként megadva (`0.01` az 1%-ot jelenti). Üres érték esetén nincs tűrés. |
| **Kulcspontok (key points)** | Rövid állítások, amelyeket egy jó `open` válasz tartalmaz. Megmutatják, hogy a válasz mennyi várható tartalmat fed le. |
| **Pontszám (score)** | Egész szám `0`-tól `100`-ig, amelyet a kiértékelés fűz a modellválaszhoz. |
| **Áttekintést igényel (needs review)** | Bizonytalan pontszám. Használható marad, és jelölést kap a kézi ellenőrzéshez ([6.3](#63-pontszámok-és-áttekintési-jelölések)). |

### 1.4 Hol tárolódnak a fájlok

| Hely | Tartalom |
| --- | --- |
| `Benchmark-prompts/` | Benchmark `.json` fájlok. Csak ez a mappa olvasódik be, nem az almappái. |
| `Benchmark-prompts/logs/` | Opcionális naplók a létrehozásról, futtatásokról és kiértékelésekről. |
| `System-prompts/` | Szerkeszthető prompt-sablonok: `create_benchmark-SYSTEM.md` és `create_benchmark-USER.md`, `review_system.md` és `review_user.md`, `evaluate_benchmark-SYSTEM.md` és `evaluate_benchmark-USER.md`. |

### 1.5 Ismételt futtatások és zárolások

| Művelet | Mi történik |
| --- | --- |
| A fájl ismételt futtatása | Új válaszok adódnak hozzá. A korábbi válaszok megmaradnak. |
| Újraértékelés | Csak azok a válaszok értékelődnek, amelyeknek nincs `score` értéke. A meglévő pontszámok megmaradnak, beleértve az üreset is. |
| Kiértékelés megszakítása | A már írt pontszámok megmaradnak. A későbbi kiértékelés a fennmaradó válaszokkal folytatódik. |
| Elem automatikus áttekintése | Nem érhető el, ha az elem bármely válaszához tartozik `score`, vagy ha az elem áttekintése már teljesült. |
| Áttekintés alkalmazása | Elmenti az áttekintési állapotot. A javasolt mezőmódosítások csak a nézetben maradnak, amíg az elem **Save** gombja el nem menti őket. |
| Ugyanazon fájl ismételt kiértékelése | Az adott fájl korábbi kiértékelési naplója felülíródik. |

---

## 2. Benchmark létrehozása

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Create benchmark oldal">

### 2.1 Lépések

A létrehozási oldal a következő bemeneteket kéri, sorrendben:

1. Egy meglévő kategória vagy egy új.
2. Nehézségi szint: Easy, Normal vagy Hard.
3. Egy engedélyezett modell.
4. A megengedett választípusok, valamint hogy a részletes `open` válaszok használhatnak-e kulcspontokat.
5. Egy vagy több téma, mindegyikhez kérdés-válasz párok száma.
6. A rendszer- és felhasználói prompt. A módosítások csak a jelenlegi létrehozásra vonatkoznak.
7. A **Benchmark setup** oldalsáv ([2.2](#22-beállítások)).
8. A fájl generálása.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Create benchmark oldal">

A haladást a modellel írás közben a témák követik. A **Abort** a haladási jelzésben leállítja a létrehozást. Az új fájl a `Benchmark-prompts/` mappában tárolódik, a kategóriájával, nehézségi szintjével, generálási promptjával és modelljével együtt.

### 2.2 Beállítások

A jobb oldali **Benchmark setup** oldalsáv csak a benchmark létrehozására vonatkozik, nem a Chat vagy a Run benchmark funkcióra.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Create benchmark oldal">

| Beállítás | Hatás |
| --- | --- |
| **Desired answer type** | Tetszőleges keveréke az `open`, `exact`, `numeric` és `code` típusoknak, legalább egy kiválasztva. A kiválasztott típusok egyenletesen keverednek a fájlban. A forráskódból álló hivatkozás mindig `code`-ként tárolódik. Minden látogatás kezdetén mind a négy be van kapcsolva. |
| **Allow detailed, long answers** | `open` típussal érhető el. Be: az open elemek tartalmazhatnak kulcspontokat. Ki: az open elemeknek nincs kulcspontjuk. Alapértelmezetten be van kapcsolva. |
| **Generation parameters** | Temperature, Top P, Top K és Min P. Minden kísérlet új, véletlenszerű seed-del dolgozik. |
| **More variants** | Be: minden kísérletben a Temperature, Top P, Top K és Min P értékek véletlenszerűen kerülnek kiválasztásra a tartományokból ([lent](#véletlenszerű-paraméter-tartományok)). Ki: a megadott értékek pontosan kerülnek használatra. |
| **Similarity cutoff** | `0.1`-től `1.0`-ig, alapértelmezett `0.8`. Egy új elem, amely túl hasonlít ugyanannak a témának egy korábbi eleméhez, újra generálásra kerül. Az alacsonyabb értékek szigorúbbak. Ha három kísérlet is a cutoff felett marad, a legkevésbé hasonló jelölt marad meg, és a generálás folytatódik. |
| **Set more parameters** | Megnyitja az *Additional model parameters* párbeszédpanel. A **Set** hozzáadja az értékeket a létrehozási kérésekhez. Az **Unset** eltávolítja őket. |
| **Use LoRA** (llama.cpp) | Akkor jelenik meg, ha a kiválasztott modellnek mentett LoRA beállításai vannak. Be: a mentett skálák kerülnek használatra. Ki: az adapterek scale `0` értéken maradnak betöltve. |
| **Quick tool setting** | Kiválasztja azokat az eszközöket, amelyeket a modell használhat generálás közben. Csak a rendszer-szinten engedélyezett eszközök listázódnak. Egy szolgáltatás egészben vagy eszközönként is kiválasztható. Alapértelmezetten ki van kapcsolva. |
| **Create log** | Minden kérés-kísérletet, választ és elutasított jelöltet a `Benchmark-prompts/logs/` mappába ír, a fő témák szerint csoportosítva. A megszakadt létrehozás hátrahagyja a naplóját. |
| **Save setup** | Elmenti a generálási paramétereket, a More variants beállítást és tartományait, a Similarity cutoff-ot, valamint a Create log választ a következő látogatásra. |

A kiválasztott modell, eszközök és LoRA választás a létrehozáskor megmarad.

#### Véletlenszerű paraméter-tartományok

A **More variants** melletti fogaskerék gomb megnyitja a tartományszerkesztőt.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Create benchmark oldal">

- Alapértelmezett értékek: Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Határok: Temperature `0–2`, Top P és Min P `0–1`, Top K `0–200`. Minden minimumérték nem haladhatja meg a maximumát.
- A szerkesztőben a **Save** a tartományokat csak az aktuális oldalra alkalmazza. A **Save setup** a következő látogatásra is megőrzi őket. A **Cancel** elveti a módosításokat.

### 2.3 Hogyan működik a generálás

- Minden elem egy önálló modellkérés. Csak a promptok kerülnek elküldésre, beszélgetési előzmények nélkül.
- Minden generált elem mentés előtt ellenőrzésre kerül. Egy kérdésre és egy hivatkozási válaszra van szükség. A lista mezőknek szöveget kell tartalmazzák. A numerikus elemeknek `0.001`-től `0.05`-ig terjedő tűréssel kell rendelkezniük, a többieknek nincs. Az érvénytelen elemek újrapróbáljuk (legfeljebb négy kísérlet), majd kicseréljük, így a kért párszám megmarad.
- A duplikált és üres elfogadott válaszok eltávolításra kerülnek. A kódhivatkozások nyers forráskódként tárolódnak, Markdown jelölők nélkül. A numerikus kód-feladatoknak valós bemeneti értékkel kell rendelkezniük.
- Az eszközök csak akkor kerülnek használatra, ha ki vannak választva a **Quick tool setting** beállításban, és a globális eszközhasználati szabályzat engedi őket.

---

## 3. Fájlok böngészése és szerkesztése

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Benchmark böngésző és előnézet">

### 3.1 Böngészés és előnézet

A **Run benchmark** oldal listázza a `Benchmark-prompts/` mappában lévő `.json` fájlokat. A kategória- és nehézségszűrők az egyes fájlokban tárolt adatokat használják.

- Egy fájlkkártya megjeleníti a fájlt létrehozó szolgáltatót és modellt (`provider::model`).
- Az egeret fölé vitve a tooltip megjeleníti a kategóriát, a nehézségi szintet, a megjegyzéseket (ha vannak), az egyes fő témákat elem­számukkal, valamint az összeméletelem-számot.
- A **View benchmark** megnyit egy előnézetet a témákról, kérdésekről, hivatkozási válaszokról és rögzített válaszokról. Nem futtat modellt.

### 3.2 Fájl-részletek szerkesztése

Egy fájl kiválasztása lehetővé teszi a kategória, nehézségi szint, megjegyzések, generálási prompt és modellnév szerkesztését. A kategóranév nem érzékeny a kis-/nagybetűkre. Egy olyan kategória, amelyet még egyetlen fájl sem használt, megmarad.

### 3.3 Elem szerkesztése

Az előnézetben minden elem alatt szerkeszthető mezők találhatók a kérdés és a hivatkozási válasz alatt. Csak az értékek szerkeszthetők. A kérdés változatlan marad.

| Mező | Szerkesztő |
| --- | --- |
| `answer_type` | `open`, `exact`, `numeric` vagy `code` kiválasztása |
| `numeric_tolerance` | Egy szám, vagy üres |
| `accepted_answers` | Sorok listája (sorok hozzáadása és eltávolítása) |
| `key_points` | Sorok listája (sorok hozzáadása és eltávolítása) |

- A **Save** az aktuális elem módosításait írja a fájlba.
- A **Reset** visszaállítja az elemet a betöltéskor meglévő értékekre.
- A mentetlen módosítások elvesznek, amikor az előnézet bezárul vagy újratöltődik.
- A hivatkozási válasz szövegszerkesztője azonnal ment.

---

## 4. Benchmark futtatása

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Run benchmark oldal">

### 4.1 Lépések

A futtatás a következő sorrendben zajlik:

1. Kiválasztásra kerül egy fájl, majd a **Create benchmark** gombra kattintunk. A feliratával ellentétben a gomb a fájl futtatási beállításait nyitja meg.
2. A bal oldali **Create benchmark setup** panelben egy modellt választunk. Csak az engedélyezett modellek listázódnak.
3. Áttekintésre kerül a rendszer-prompt.
4. A jobb oldali **Benchmark setup** oldalsáv beállításai módosíthatók.
5. A naplózás opcionális.
6. A **Run benchmark** elindítja a futtatást.

A beállítások feletti haladási jelzés megjeleníti az aktuális elemet. A **Abort** leállítja a futtatást.

A **Create benchmark setup** (bal oldalt) a modellt és a promptot tartalmazza. A **Benchmark setup** (jobb oldalt) csak a futtatásokra vonatkozó generálási paramétereket és opciókat tartalmazza.

### 4.2 Futtatási beállítások

- Az oldalsáv tartalmazza a Temperature, Top P, Top K, Seed és Min P értékeket, valamint egy kapcsolót a seed véletlenszerűsítéséhez.
- A **Save setup** elmenti ezeket az értékeket és a **Create log** választ a következő látogatásra. Ezek a Chat és Create benchmark beállításoktól elkülönülnek.
- A **Set more parameters** olyan kiegészítő, támogatott paramétereket biztosít, amelyekre bizonyos modelleknek lehet szükségük. A **Set** hozzáadja a párbeszédpanel értékeit a futtatási kérésekhez. Az **Unset** eltávolítja őket.
- A **Use LoRA** (llama.cpp) akkor jelenik meg, ha a kiválasztott modellnek mentett LoRA beállításai vannak. Be: a futtatás során a mentett adapter-skálák kerülnek használatra. Ki: az adapterek inaktívak maradnak. A beállítás az oldal beállításával együtt mentődik.
- A **Quick tool setting** kiválasztja, hogy a modell a futtatás során mely globálisan engedélyezett MCP-eszközöket használhatja. Egy egész szolgáltatás vagy egyes eszközök is kiválaszthatók. A kiválasztás az oldal beállításával együtt mentődik.
- A **Create log** bekapcsolva naplókat ír a `Benchmark-prompts/logs/` mappába.

### 4.3 Mi kerül elküldésre és mentésre

- Minden kérés csak az elem kérdését küldi el. A hivatkozási válasz és az összes többi mező helyben marad.
- A modell válaszát, a modell nevét és a válaszidőt hozzáadja az elem válaszaihoz. A későbbi futtatás további válaszokat ad hozzá, és soha nem írja felül a korábbiakat.
- A fájl minden más tartalma megőrződik.

---

## 5. Automatikus áttekintés (opcionális)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Run benchmark oldal">

Az automatikus áttekintés (auto review) a kiértékelés előtt ellenőrzi a benchmark kérdéseit és hivatkozási adatait. A **View benchmark** lapon érhető el, egy kibontott témán belül:

- Az elem fejlécében az **Auto review** egy kérdés-válasz párt ellenőriz.
- A téma fejlécében az **Auto review topic** a téma minden jogosult elemét ellenőrzi.

Azok az elemek, amelyeknek van modellválasz `score` értéke, zárolva vannak. Azok az elemek, amelyek már teljesítettek áttekintést, kihagyásra kerülnek. Egy későbbi téma-áttekintés ezért csak az áttekintetlen elemeket és a függő javasolt módosítással rendelkező elemeket ellenőrzi.

### 5.1 Beállítások

A fogaskerék gomb megnyitja az **Auto review settings** panelt.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Run benchmark oldal">

| Beállítás | Hatás |
| --- | --- |
| **Review model** | A modell, amely az áttekintést végzi. |
| **Auto review system prompt** | Szerkeszthető. A **Reset to default** visszaállítja az eredeti promptot. |
| **Auto review user prompt** | Szerkeszthető előnézet, amely az elem adataival van kitöltve (kérdés, egyéb mezők, kategória, téma, nehézségi szint). Nem mentődik. |
| **Set review generation parameters** | Csak az áttekintésekhez használt paraméterek. |
| **Use LoRA** | Csak akkor jelenik meg, ha az áttekintő modellnek mentett LoRA beállításai vannak (lásd [chat.md, 1.4. szakasz](chat.md#14-lora-adapters-llamacpp)). Alapértelmezetten ki van kapcsolva. Az ikon tooltipje fel sorja fel a mentett neveket és skálákat. A LoRA csak akkor érvényesül, ha a futó llama.cpp modell támogatja. |

A **Save settings** elmenti az áttekintő modellt, a rendszer-promptot, a paramétereket és a LoRA választ. Az elemi áttekintés és a téma-áttekintés ezeket a beállításokat használja közösen. Mindkét fejlécben lévő fogaskerék ugyanazt a beállítást nyitja meg.

### 5.2 Az áttekintés eredménye

Az automatikus áttekintés megnyitja a **Check the review** panelt.

1. A **Abort** leállítja az áttekintést, amíg a modell válaszol.
2. A befejeződött áttekintés egy rövid magyarázatot és a javasolt módosítást mutatja diff formában, sorszámozott sorokkal.
3. A kérés ikon megjeleníti az elküldött kérést. Nem mentődik.
4. Az **Edit**, **Save** és **Cancel** csak a párbeszédpanelen belül módosítja a javaslatot.
5. Az **Apply** frissíti az elemet a nézetben, beleértve a hivatkozási választ is. Nem írja a fájlt.
6. A **Cancel** módosítások nélkül zárja be a párbeszédpanelt.

A mentés két lépésben történik. Az **Apply** után az elem **Save** gombja írja a módosításokat a fájlba ([3.3](#33-elem-szerkesztése)).

- A **Save** a megjelenített javaslatot írja, és az elemet teljesítettnek jelöli.
- A **Reset** elveti a megjelenített javaslatot, és visszaállítja a fájlból legutoljára beolvasott értékeket. Az áttekintési javaslat megmarad.
- Az előnézet bezárása vagy újratöltése elveti azokat a javaslatokat, amelyeket alkalmaztak, de nem mentettek.

Egy sikertelen áttekintés megjeleníti a hibát, és letiltja az **Apply** gombot. A hibakereső (szem) gomb megjeleníti a nyers választ.

### 5.3 Teljes téma áttekintése

1. A téma kinyílik (accordion), és szükség esetén a beállítási fogaskerék megváltoztatja a megosztott áttekintési beállításokat.
2. Az **Auto review topic** elindítja az áttekintést.
3. Minden eredmény a meglévő áttekintési párbeszédpanelben jelenik meg. A javaslat az adott elem látható mezőire kerül alkalmazásra, ezt egy rövid szünet követi a következő elemig.
4. Egy befejeződött téma automatikusan bezárja a párbeszédpanelt. A piros elemek az oldalon maradnak az egyedi **Save** vagy **Reset** művelethez.

A futtatás alatt az oldal és az oldalsáv zárolt. A **Abort** leállítja a fennmaradó elemeket, és a párbeszédpanelben hagyja az utolsó eredmény áttekintéséhez.

A téma-áttekintés soha nem menti a javasolt hivatkozási mezőket. Csak az áttekintési állapotot rögzíti a JSON-ben. Minden javasolt tartalomsmódosítás mentetlen szerkesztés marad, amíg az elem **Save** gombja el nem menti.

### 5.4 Állapotjelzők

| Jelző | Jelentés | Szükséges művelet |
| --- | --- | --- |
| Szürke | Az elemnek nincs áttekintési állapota. | Elemi vagy téma-áttekintés. |
| Piros | Az áttekintő módosítást javasol. | A látható javaslat áttekintése, majd az elem **Save** vagy **Reset** gombjának megnyomása. |
| Zöld | Az áttekintés teljesült, vagy a javasolt javítás elmentésre került. | Nincs. |

---

## 6. Benchmark kiértékelése

Az **Evaluate benchmark** oldal pontszámokat fűz a rögzített válaszokhoz.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Run benchmark oldal">

### 6.1 Lépések

A kiértékelés a következő sorrendben zajlik:

1. Kiválasztásra kerül egy fájl. A tooltip fel sorja fel a kategóriát, nehézségi szintet, megjegyzéseket és elemszámokat.
2. Az **Evaluate benchmark** megnyitja a beállításokat.
3. Egy nyelvi modell (language model) kerül kiválasztásra a nyelvi-modell-összehasonlításokhoz.
4. Egy helyi beágyazó (embedding) modell kerül kiválasztásra, ha a fájlban rövid szöveges `open` elemek vannak kulcspontokkal. A modell beépített kalibrációra szorul. A kezdeti kalibrált modell a `Qwen3-Embedding-0.6B`.
5. A rendszer- és felhasználói prompt a **Prompt customization** alatt tekinthető át. A módosítások a kiértékelési kérésekre vonatkoznak.
6. A jobb oldali **Evaluation setup** (generálási paraméterek és **Create log**) beállítható, és opcionálisan menthető.
7. A kiértékelés elindul.

A kiértékelési beállítások elkülönülnek a Chat, Create benchmark és Run benchmark beállításaitól. A haladási jelzés megjeleníti az aktuális témát, elemet és választ, valamint lehetőséget ad a **Abort** műveletre.

A kiértékelő modell beállítása tartalmazza ugyanezt a **Use LoRA** és **Quick tool setting** vezérlőket, mint a Create benchmark: mentett LoRA adapter-skálákat (llama.cpp, ha elérhető) és a globálisan engedélyezett MCP-eszközök kiválasztását. Ezek a választások az Evaluation setup mentésével együtt tárolódnak, és csak erre az oldalra vonatkoznak.

### 6.2 Hogyan történik a kiértékelés

Minden válasz egy módszerrel értékelődik. A módszer függ az elem típusától, kulcspontjaitól és tűréseitől, a tartalmától, valamint a válasz hosszától. Ugyanannak az elemnek a válaszai különböző módszereket is használhatnak.

| Elem | Kiértékelési módszer |
| --- | --- |
| `exact`, nincs tűrés | **Szövegösszehasonlítás:** normalizált és strukturált illesztés, rövid válaszok illesztése hosszabb szövegen belül, valamint szöveghasonlóság |
| `exact` tűréssel, vagy `numeric` | **Számkiiértékelés** mértékegységekkel és tűréssel (az üres `numeric` tűrés nullának számít) |
| `open`, rövid strukturált eredmény | **Rendezett összehasonlítás:** minden elvárt kimenet arányos pontot kap, például `50`-et két kimenet egyike esetén |
| `open`, rövid szöveges tartalom kulcspontokkal | **Beágyazás-összehasonlítás:** a helyi modell méri, mennyire fedik le a kulcspontokat és az elfogadható hivatkozásokat |
| `open`, hosszú szöveges tartalom | **Nyelvi-modell-összehasonlítás:** a modell az összes hivatkozási forráshoz viszonyítva ítéli meg a jelentést |
| `open`, kód-feladat | **Nyelvi-modell kódkiértékelés:** szintaxis és elvárt viselkedés |
| `code`, Python | **Szintaxis-ellenőrzés, majd nyelvi modell:** az érvénytelen Python `0` pontot kap. A érvényes kód ezután a viselkedés szempontjából kerül megítélésre |
| `code`, egyéb nyelvek | **Nyelvi-modell kódkiértékelés** a szintaxis-ellenőrzés nélkül |
| Minden más kombináció | Kiértékelés nélkül marad |

- Az osztályjel egy képletben a képlet részének marad.
- A szöveghasonlóság a megfogalmazás- és képletvariánsoknál segít. Nem dönti el a numerikus helyességet, mert egy numerikusan helytelen válasz szövegben hasonlónak tűnhet.
- A érvényes Python-szintaxis nem bizonyítja a kód működését, ezért egy szintaxis-ellenőrzés önmagában nem adhat `100` pontot.
- A Markdown jelölők közötti kód a jelölők belsejéből olvasódik be. Egy olyan `exact` elem, amelynek kérése és hivatkozása egyértelműen Python kódot igényel, szintén megkapja ugyanezt a szintaxis-ellenőrzést. Egy más elem nem kerül kódkezelésbe.

**Beágyazás-összehasonlítás részletesen**

- A modell a helyi gépen fut. A kiértékelés semmit sem tölt le és semmit sem futtat távolról.
- Minden kulcspont és minden elfogadható hivatkozás összevetésre kerül a válasszal. A kategória és a kérdés mindkét oldalon közös kontextusként szolgál.
- A kulcspont-lefedettség, a legjobban illeszkedő elfogadható hivatkozáshoz való hasonlóság, valamint a szóátfedés kombinálva kerül figyelembe. A kulcspontokból hiányzó számok, betűszavak vagy nevek korlátozzák a pontszámot.
- Egy közvetlen tagadás-megfordulás a átfedő állítások között `0` pontot eredményez. A tagadószó nem kapcsolatos használata nem érvényteleníti a választ.
- Ha nincs valódi alátámasztás egyetlen kulcsponthoz sem, a pontszám `0`, ha nincs szóátfedés, egyébkent legfeljebb `40` (áttekintést igényel). Gyenge vagy ellentmondásos lefedettség megőrzi a pontszámát, és áttekintést igénylőnek van jelölve.
- Minden támogatott modellnek saját beépített kalibrációja van. Az ismeretlen modellek elutasításra kerülnek.
- Ha a modell nem tölthető be vagy nem futtatható, a kiértékelés csak a szóátfedésre támaszkodik. A `25`-től `75`-ig terjedő pontszámok ekkor áttekintést igényelnek.

### 6.3 Pontszámok és áttekintési jelölések

**Pontszámok**

- A pontszámok egész számok `0`-tól `100`-ig. Egy pontos egyezés általában `100`, egy egyértelmű eltérés `0`, a szöveghasonlóság pedig köztes értéket is adhat.
- Kód: a teljesen működő kód `100`-et, a használhatatlan kód vagy központi hiba `0`-t kap, a részben működő kód köztes pontszámot kaphat. A stílus és a nem kért extrák nem csökkentik egy működő megoldás pontszámát.
- Azok a válaszok, amelyek csak körülvevő whitespace-ben, ismételt whitespace-ben, sörvégekben vagy (szöveges tartalomban) kis-/nagybetűkben különböznek, ugyanazt a pontszámot kapják ugyanazon elemen belül.
- Egy hosszú magyarázat, amely tartalmazza a rövid, pontos választ, megtartja egyezési pontszámát, és áttekintést igénylőnek van jelölve, mert a extra állításokat nem lehet automatikusan ellenőrizni.
- Ha egy elem minden válaszára `0` pont járt az automatikus ellenőrzésekben, a nyelvi modell újra ellenőrzi az egész elemet. A pozitív eredmények felváltják a nullákat.
- A hivatkozási válasz, az elfogadott válaszok és a kulcspontok együtt kerülnek használatra. A hivatkozási válaszok és az elfogadott válaszok érvényes alternatívák. A kulcspontok egy jó válasz tartalmát írják le.

**Áttekintést igényel**

Az áttekintést igénylő válasz megtartja numerikus pontszámát. A jelölés lehetővé teszi a kézi ellenőrzést és szűrést az eredmények között ([7](#7-eredmények-megjelenítése)). Lehetséges okok:

| Áttekintési ok | Jelentés |
| --- | --- |
| `reference_conflict` | A hivatkozási válasz, az elfogadott válaszok vagy a kulcspontok ellentmondani látszanak egymásnak vagy a tényeknek. A válasz ennek ellenében is kiértékelésre kerül. Egy hibás hivatkozás önmagában nem fordíthat helyes választ nullára. |
| `invalid_evidence_quote` | A nyelvi modell által a pontszám alátámasztására idézett idézet nem található meg a válaszban. A pontszám megmarad. |
| `expanded_exact_answer` | Egy hosszú magyarázat tartalmazza a rövid, pontos választ. |
| `unmatched_key_point_coverage` | A beágyazás-kiértékelés gyenge vagy nem egyértelmű kulcspont-lefedettséget talált. |
| `semantic_lexical_disagreement` | A beágyazás-kiértékelésben a jelentés-hasonlóság és a szóátfedés ellentétes irányba mutat. |

**Mi kerül elküldésre**

- Egy nyelvi-modell-kérés egy elemet és egy választ tartalmaz. Az elemek soha nem kerülnek összevonásra.
- Minden kulcsponttal rendelkező elem egy külön hivatkozás-ellenőrzést is kap, modellválaszok nélkül.
- A hivatkozási adatok csak összehasonlításra használódnak, és soha nem kerülnek elküldésre a tesztelt modellnek. Távoli nyelvi modell használata esetén a kiértékeléshez a hivatkozási adatok és a válasz erről a szolgáltatásra kerülnek elküldésre.
- A beállításokban megjelenített promptok a használt promptok. A mentett módosítások a kiértékelési konfiguráció részét képezik.

**Mi kerül mentésre**

- A `score`, `evaluation_status` és `scoring_method` mezők fűződnek a fájl minden válaszához. Az áttekintési válaszok a `review_reason` mezőt is megkapják.
- A további részletek (módszerverzió, kiértékelő azonosító, megbízhatóság, ellenőrzések) a kiértékelési naplóban maradnak. Egy fájl újraértékelése felváltja a korábbi naplóját.
- Az átmeneti modellhibák automatikusan újrapróbáljuk kerülnek, legfeljebb háromszor.

**Ismételt futtatás elleni védelem**

Az a válasz, amelynek van `score` értéke, kihagyásra kerül, beleértve az üres pontszámot is. Ez megakadályozza a kétszeri kiértékelést. Ilyen válasz újbóli kiértékeléséhez a pontszámot kézzel kell eltávolítani a fájlból.

---

## 7. Eredmények megjelenítése

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Run benchmark oldal">

A **Show benchmarks** felsorolja azokat a fájlokat, amelyek kiértékelt válaszokat tartalmaznak. Egy kiválasztott fájl modell szerinti összehasonlítása történik meg pontszám és válaszidő szempontjából.

### 7.1 Vezérlők

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Run benchmark oldal">

| Vezérlő | Mit csinál |
| --- | --- |
| **Chart type** | Oszlop, vízszintes sáv, vonaldiagram, pontfelhő, buborék, radar, fánk, vegyes, halmozott, standard táblázat vagy Fancy table. |
| **Table** | Tömör modell-összefoglaló ugyanazzal az aktív hatókörrel, metrikákkal, aggregációval és szűrőkkel, mint a diagramok. |
| **Fancy table** | Feladat-modell összehasonlítási mátrix. A cellák pontszíneket használnak, és megjelenítik a pontszámot, egy válasz-előnézetet, a válaszidőt vagy sebességet, az kiértékelési állapotot és a kiértékelési módszert. Az átlag- vagy medián-eredmények a feladatsorok felett és alatt jelennek meg. |
| **Results scope** | Kategória-összefoglaló, egy vagy több téma, vagy mindkettő. Az összefoglaló értékek vizuálisan elkülönülnek a téma-értékektől. |
| **Answer types** | Csak a(z) `exact`, `numeric`, `open` vagy `code` elemeket veszi figyelembe. A fájlban nem előforduló típusok szürkék. |
| **Method** | A rögzített kiértékelési módszer szerint szűr. A modellalapú módszerek tömör jelöléseket használnak, például **LLM**, **Embedding** és **AST + LLM** (a Python szintaxis-ellenőrzés plusz a nyelvi modell). A tooltip megjeleníti a modell nevét. Csak a fájlban jelenlévő módszerek jelennek meg. |
| **Evaluation status** | Azokat a válaszokat mutatja, amelyeknek egy vagy több kiértékelési állapotuk van, például **Scored** vagy **Needs review**. Csak a kiválasztott fájlban előforduló állapotok jelennek meg. |
| **Score banding** | A megjelenített százalékértékeket sávokhoz igazítja: **None** (pontos értékek), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** vagy **Halves**. Egy mód aktív. A sávozás csak a megjelenítést változtatja. A fájlban lévő pontszámok változatlanok maradnak. |
| **Merge** | Amíg egy benchmark eredményei nyitva vannak, ugyanabból a gyűjteményből származó többi fájlnál egy **Merge** kapcsoló jelenik meg. Be: az adott fájl eredményei csatlakoznak a jelenlegi diagram- és táblázatformához. Ugyanabból a gyűjteményből több fájl is összevonható. A nézet azonnal frissül, amikor egy összevonás be van kapcsolva. Az összevont eredmények nem mentődnek új fájlként. Ha az összevont fájlok különböző nehézségi szinteket használnak, egy **Difficulty** szűrő jelenik meg az kombinált eredményekhez. |
| **Quality / Speed** | A Quality a pontszámokat mutatja. A Speed relatív százalékban (`%`, a leggyorsabb eredmény = `100%`) vagy másodpercenkénti tokenben (`t/sec`) jelenik meg, a **Speed** melletti kis kapcsolóval választható. Az egyik vagy mindkettő megjeleníthető. A kiválasztott `%` / `t/sec` mód a következő megnyitott eredménynézetben megmarad. |
| **Speed weight** | A **Speed** alatti kis szám határozza meg, hogy mennyire számít a sebesség a kombinált Quality + Speed eredményben. `100` a normális arány. Az alacsonyabb értékek csökkentik a sebesség hatását. A `0` eltávolítja a sebességet a kombinált rangsorolásból, így egy gyors, de alacsonyabb minőségű modell nem előzi meg a jobb válaszokat. Az érték a következő megnyitott benchmark nézetben megmarad. |
| **Average / Median** | Kiválasztja az aggregációt. A táblázat ugyanazt a hatókört, metrikákat és aggregációt használja, mint a diagramok. |

---

| Standard táblázat nézet                                              | Fancy table nézet                                                       | Diagram nézet                                                        |
|---------------------------------------------------------------------|-------------------------------------------------------------------------|----------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Table normal"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Table fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Chart"> |

---

**Szűrőkattintások.** Egy normális kattintás kapcsolja az értékeket a **Results scope**, **Answer types**, **Method** és **Evaluation status** csoportokban. A **Ctrl+click** a kattintott értéket az egyetlen aktívvá teszi a csoportban. Minden csoportban legalább egy érték kiválasztva marad. A szűrők a diagramokra, táblázatokra, exportokra, valamint a minőségi és sebességi adatokra egyaránt érvényesek.

**A táblázatok olvasása.** A standard táblázatban a minőségi győztesek vastag, sötétpirosak, a sebességi győztesek vastag, sötétkékek. Az összefoglaló oszlop legjobb értékei aláhúzottak. A **Fancy table**-ben minden sor egy benchmark-feladat, és minden modellnek saját oszlopa van. Egy feladat vagy válasz-előnézet fölé vitve a mutató a teljes tartalmát megjeleníti. Az előnézet csak a képernyőn rövidített. Az exportok a teljes eredeti kérdést és modellválaszt tartalmazzák.

### 7.2 Export

Az exportok a jelenlegi témákat, összefoglalót, metrikákat és aggregációt használják.

| Formátum | Eredmény |
| --- | --- |
| **SVG** | A diagram vektorgrafikusként, szerkeszthető szöveggel, a megjelenített méretben és elrendezésben |
| **JPG** | 2048 képpont szélességű kép a diagram oldalarányával |
| **PDF**, **DOC**, **XLS**, **MD** | A diagram adatai táblázatként, anélkül hogy előbb táblázatnézetre kellene váltani. A Fancy-table PDF és DOC exportok megőrzik a pontszíneket és a vizuális hierarchiát függőleges A4-es oldalon. A DOC a széles körben kompatibilis RTF formátumot használja. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Run benchmark oldal">

A diagram-exportok a kiválasztott fájlról kapják a nevüket. A látható táblázatból származó exportok megőrzik a táblázatra jellemző nevüket. A táblázat-exportok a teljes kérdés- és válaszszöveget tartalmazzák, akkor is, ha a böngészős nézet rövidebb előnézetet mutat.

---

## 8. Fájlformátum

Egy benchmark fájl egy `.json` fájl, amely közvetlenül a `Benchmark-prompts/` mappában helyezkedik el. Felsorolja a témákat. Minden téma tartalmazza az elemeit. Minden elem a következő mezőket használja:

| Mező | Kötelező | Jelentés |
| --- | --- | --- |
| `request` | igen | A kérdés, amely a tesztelt modellnek megjelenik |
| `response` | igen | A hitelesített hivatkozási válasz |
| `accepted_answers` | nem | Egyenértékű helyes válaszok |
| `answer_type` | javasolt | `open`, `exact`, `numeric` vagy `code` |
| `numeric_tolerance` | numerikus elemeknél | Megengedett eltérés, vagy üres |
| `key_points` | részletes `open` elemeknél | Állítások, amelyeket a válasznak tartalmaznia kellene, vagy üres |
| `answers` | a Run által adják hozzá | A rögzített válaszok (lásd alább) |

Azok a mezők, amelyek nem vonatkoznak egy elemre, üres értékkel a fájlban maradnak.

Minden rögzített válasz tartalmazza a `model_name`, `model_answer` és `response_time` mezőket. A kiértékelés hozzáadja a `score`, `evaluation_status` és `scoring_method` mezőket, valamint az áttekintést igénylő válaszoknál a `review_reason`-t.

A fájlokból és modellekből származó tartalom nyers szövegként jelenik meg, és a böngészőben semmit sem futtat.

---

## 9. Jelenlegi korlátok

- A beágyazó modellel történő kulcspont-kiértékelés kalibrált helyi modellt igényel. Az ellentmondások csak közvetlen tagadás-megfordulásként észlelhetők.
- Az ismeretlen beágyazó modellek elutasításra kerülnek.
- Nem érhető el: az áttekintést igénylő pontszámok kézi feloldása, a korábbi benchmark-eredmények előzménye, valamint fiókok.

---

## 10. Hibaelhárítás

| Probléma | Ok és javítás |
| --- | --- |
| Egy fájl hiányzik a listából | Ellenőrizd a `.json` kiterjesztést, hogy a fájl közvetlenül a `Benchmark-prompts/` mappában van-e, és a JSON szintaxisa helyes-e. Ezután töltsd újra az oldalt. |
| Az áttekintési módosítások eltűntek a fájl újbóli megnyitása után | Az **Apply** nem írja a fájlt. Az elem **Save** gombja igen ([5.2](#52-az-áttekintés-eredménye)). |
| A szerkesztett elemmezők eltűntek | A mentetlen módosítások elvesznek, amikor az előnézet bezárul vagy újratöltődik. Előbb meg kell nyomni a **Save** gombot ([3.3](#33-elem-szerkesztése)). |
| Az **Apply** letiltott | Az áttekintés sikertelen volt. A hibakereső (szem) gomb megjeleníti a nyers választ. |
| Az **Auto review** egy elemnél letiltott | Az elemnek van pontszáma, vagy zöld **Review passed** állapota. A kiértékelt, vagy teljesített hivatkozási válaszok zárolva vannak egy újabb automatikus áttekintéssel szemben. |
| A **Use LoRA** hiányzik | A kiválasztott modellnek nincs mentett LoRA beállítása. Ezeket a chatben lehet beállítani (lásd chat.md, 1.4. szakasz). |
| A kiértékelés kihagy egy választ | Minden meglévő `score` feldolgozottnak számít, beleértve az üreset is. |
| Egy elem kiértékeletlen marad | A választípus, kulcspontok és tűrés kombinációja nem támogatott ([6.2](#62-hogyan-történik-a-kiértékelés)). Az értékek a [3.3](#33-elem-szerkesztése) szakaszban szerkeszthetők. |
| A kulcspont-kiértékelés kalibrálatlan modellt jelez | A `Qwen3-Embedding-0.6B` a kalibrált modell. A kalibráció nem osztható meg beágyazó modellek között. |
| A kiértékelés leáll a **Abort** után | Elvárt viselkedés. A már írt pontszámok a fájlban maradnak, és a későbbi kiértékelés a többel folytatódik. |
| Egy fájl hiányzik a **Show benchmarks** listából | Csak a kiértékelt válaszokat tartalmazó fájlok listázódnak. Előbb egy kiértékelés le kell fusson. |
| Egy szűrőgomb szürke | A választípus nem fordul elő a kiválasztott fájlban. Az állapot- és módszer-gombok csak akkor jelennek meg, ha az értékeik előfordulnak a fájlban. |