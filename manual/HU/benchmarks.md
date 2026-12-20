# Benchmark munkafolyamat

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/benchmarks.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="benchmarks.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

A CairnMark a benchmark kérdésadathalmazokat sima JSON fájlokban tartja meg, amelyek a tieid. Ez a kézikönyv a teljes folyamatot bemutatja: halmaz létrehozása, böngészése és szerkesztése, futtatása modelleken, a rögzített válaszok kiértékelése, valamint az eredmények összehasonlítása.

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

**Gyors kereső**

| Aki szeretné | Ugrás ide |
| --- | --- |
| Megérteni a fogalmakat és a választípusokat | [1.3](#13-fogalmak) |
| Kérdéshalmaz generálása | [2.1](#21-lépések) |
| Válasz vagy elembeállítás módosítása | [3.3](#33-elem-szerkesztése) |
| Fájl futtatása modellen | [4.1](#41-lépések) |
| Hagyni, hogy egy modell ellenőrizzen egy elemet | [5](#5-automatikus-áttekintés-opcionális) |
| A rögzített válaszok kiértékelése | [6.1](#61-lépések) |
| Megérteni, hogyan kerül pontozásra egy válasz | [6.2](#62-hogyan-kerül-pontozásra-egy-válasz) |
| Megérteni egy „áttekintendő” jelzést | [6.3](#63-pontszámok-és-áttekintési-jelzések) |
| Modellek összehasonlítása diagramokban vagy táblázatokban | [7](#7-eredmények-megjelenítése) |
| Megtudni, mi történik, ha valamit újrafuttatok | [1.5](#15-újrafuttatások-és-zárolások) |
| Hiányzó fájl javítása | [10](#10-hibaelhárítás) |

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

### 1.2 Mielőtt elkezdenéd

- Állítsd be egy szolgáltatót (provider), és engedélyezz legalább egy modellt a **Setup models** lapon. Rá van szükség a létrehozáshoz, futtatáshoz, áttekintéshez és kiértékeléshez.
- A részletes `open` válaszok pontozásához kulcspontokkal a helyi `Qwen3-Embedding-0.6B` embedding modellnek kell elérhetőnek lennie (lásd [6.2](#62-hogyan-kerül-pontozásra-egy-válasz)).

### 1.3 Fogalmak

| Fogalom | Jelentés |
| --- | --- |
| **Elem (item)** | Egy kérdés a referencia válaszával és beállításaival, egy témán belül. |
| **Referencia válasz** | Az ellenőrzött helyes válasz (a `response` mező). Soha nem kerül elküldésre a benchmarkolt modellnek. |
| **Elfogadott válaszok** | Egyéb helyes megfogalmazások ugyanarra a válaszra, például `x = 10` a `10` helyett. |
| **Választípus** | `exact`: egy helyes érték vagy név. `numeric`: szám, amely megengedett eltérésen belül kerekített lehet. `open`: magyarázat, amelynek sok megfogalmazása érvényes. `code`: forráskód-implementáció, amelynek szintaxisa és viselkedése ellenőrzésre kerül. |
| **Numerikus eltérés (tolerance)** | A numerikus válasz megengedett eltérése, törtként megadva (`0.01` az 1%-ot jelenti). Üresen hagyva nincs eltérés. |
| **Kulcspontok** | Rövid állítások, amelyeket egy jó `open` válasz tartalmaznia kell. Segítenek megmérni, hogy a válasz mennyi várt tartalmat fed le. |
| **Pontszám** | Egész szám `0`-tól `100`-ig, amelyet a kiértékelés fűz a modellválaszhoz. |
| **Áttekintendő** | Olyan pontszám, amely bizonytalan. Használható marad, és meg van jelölve, hogy meg tudod nézni (lásd [6.3](#63-pontszámok-és-áttekintési-jelzések)). |

### 1.4 Hol tárolódnak a fájlok

| Hely | Tartalom |
| --- | --- |
| `Benchmark-prompts/` | A benchmark `.json` fájljaid. A CairnMark csak ebben a mappában keres, nem az almappákban. |
| `Benchmark-prompts/logs/` | Opcionális naplók a létrehozásról, futtatásokról és kiértékelésekről. |
| `System-prompts/` | Prompt sablonok, amelyeket minden lépésben áttekinthetsz és szerkeszthetsz: `create_benchmark-SYSTEM.md` és `create_benchmark-USER.md`, `review_system.md` és `review_user.md`, `evaluate_benchmark-SYSTEM.md` és `evaluate_benchmark-USER.md`. |

### 1.5 Újrafuttatások és zárolások

| Művelet | Mi történik |
| --- | --- |
| Fájl ismételt futtatása | Új válaszok adódnak hozzá. A korábbi válaszok megmaradnak. |
| Újraértékelés | Csak azok a válaszok kerülnek pontozásra, amelyeknek nincs `score` értéke. A meglévő pontszámok megmaradnak, még ha üresek is. |
| Kiértékelés megszakítása | A már írt pontszámok megmaradnak. A későbbi kiértékelés a fennmaradó válaszokkal folytatódik. |
| Elem automatikus áttekintése | Nem lehetséges, ha az adott elem bármely válaszához tartozik `score`, vagy az elem már átesett az áttekintésen. |
| Áttekintés alkalmazása | Elmenti az áttekintés állapotát, de a javasolt mezőmódosítások csak a nézetben maradnak meg. A módosítások írásához használd az elem **Save** gombját. |
| Ugyanazon fájl ismételt kiértékelése | Az előző kiértékelési napló felülíródik, nem fűződik hozzá. |

---

## 2. Benchmark létrehozása

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Benchmark létrehozás oldala">

### 2.1 Lépések

1. Válassz egy meglévő kategóriát, vagy hozz létre egy újat.
2. Válaszd ki a nehézségi szintet: Easy, Normal vagy Hard.
3. Válassz egy engedélyezett modellt.
4. Jelöld ki a megengedett választípusokat, és jelöld meg, hogy a részletes `open` típusú válaszok használhatnak-e kulcspontokat.
5. Adj hozzá egy vagy több témát, és add meg mindegyikhez a kérdés-válasz párok számát.
6. Tekintsd át a rendszer- és felhasználói promptokat. A módosításaid erre a létrehozásra lesznek használva.
7. Szükség esetén állítsd be a **Benchmark setup** oldalsávot ([2.2](#22-beállítások)).
8. Generáld le a fájlt.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Benchmark létrehozás oldala">

A modell írása közben a haladás a témák szerint követi a folyamatot. A **Abort** a haladási értesítésben leállítja a létrehozást. Az új fájl a `Benchmark-prompts/` mappában tárolódik, a kategóriájával, nehézségi szintjével, generációs promptjával és modelljével együtt.

### 2.2 Beállítások

A jobb oldali **Benchmark setup** oldalsáv csak a benchmark létrehozására van hatással, nem a Chat vagy a Run benchmark funkciókra.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Benchmark létrehozás oldala">

| Beállítás | Hatás |
| --- | --- |
| **Desired answer type** | Tetszőleges keveréke az `open`, `exact`, `numeric` és `code` típusoknak, legalább egy kiválasztva. A kiválasztott típusok egyenletesen keverednek a fájlban. A forráskódot tartalmazó referencia mindig `code`-ként tárolódik, akkor is, ha a `code` nincs kiválasztva. Minden látogatás kezdetén mind a négy be van kapcsolva. |
| **Allow detailed, long answers** | `open` típussal érhető el. Be: az open elemek tartalmazhatnak kulcspontokat. Ki: az open elemeknek nincs kulcspontjuk. Alapértelmezetten be van kapcsolva. |
| **Generation parameters** | Temperature, Top P, Top K és Min P. Minden kísérlethez új véletlenszerű seed tartozik. |
| **More variants** | Be: minden kísérletnél a Temperature, Top P, Top K és Min P értékek véletlenszerűen kerülnek kiválasztásra a tartományokból ([lent](#véletlenszerű-paraméter-tartományok)). Ki: a megadott értékek pontosan kerülnek használatra. |
| **Similarity cutoff** | `0.1`-től `1.0`-ig, alapértelmezett `0.8`. Egy új elem, amely túl hasonló egy korábbihoz ugyanabban a témában, újrapróbálásra kerül. Az alacsonyabb értékek szigorúbbak. Ha három próbálkozás után is a cutoff felett marad, a legkevésbé hasonló jelölt marad meg, és a generálás folytatódik. |
| **Set more parameters** | Megnyitja az *Additional model parameters* párbeszédpanel. A **Set** hozzáadja az értékeket a létrehozási kérésekhez. Az **Unset** eltávolítja őket. |
| **Use LoRA** (llama.cpp) | Akkor jelenik meg, ha a kiválasztott modellnek mentett LoRA beállításai vannak. Be: a mentett skálákat használja. Ki: az adapterek skálája `0` értéken marad betöltve. |
| **Quick tool setting** | Kiválasztja az eszközöket, amelyeket a modell használhat generálás közben. Csak a rendszerszinten engedélyezett eszközök jelennek meg. Válassz egy szolgáltatást az egyedi eszközeinek kiválasztásához. Alapértelmezetten ki van kapcsolva. |
| **Create log** | Minden kérést, választ és elutasított jelöltet leír a `Benchmark-prompts/logs/` mappába, a fő téma szerint csoportosítva. A megszakított futtatás is hátrahagyja a naplóját. |
| **Save setup** | Elmenti a generációs paramétereket, a More variants beállítást és tartományait, a Similarity cutoff-ot, valamint a Create log választ a következő látogatásodra. |

A kiválasztott modell, eszközök és LoRA választás megmaradnak, ha újabb benchmarkot hozol létre.

#### Véletlenszerű paraméter-tartományok

A **More variants** melletti fogaskerék gomb megnyitja a tartományszerkesztőt.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Benchmark létrehozás oldala">

- Alapértelmezett értékek: Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Határok: Temperature `0–2`, Top P és Min P `0–1`, Top K `0–200`. Egy minimumérték sem haladhatja meg a maximumát.
- A szerkesztőben a **Save** csak az aktuális oldalra érvényesíti a tartományokat. A **Save setup** használatával tarthatod meg őket a következő látogatásra. A **Cancel** eldobja a módosításaidat.

### 2.3 Hogyan működik a generálás

- Minden elem egy önálló modellkérés. Csak a promptok kerülnek elküldésre, beszélgetési előzmények nélkül.
- Minden generált elemet ellenőriznek, mielőtt elmentenék. Kérdésre és referenciaválaszra van szükség, a listamezőknek szöveget kell tartalmzniuk, a numerikus elemeknek `0.001`-től `0.05`-ig terjedő eltéréssel kell rendelkezniük, a többieknek pedig nem lehet. Az érvénytelen elemek újrapróbálásra kerülnek (legfeljebb négy kísérlet), és helyettesítésre, így a kért párok száma fennmarad.
- A duplikált és üres elfogadott válaszok eltávolításra kerülnek. A kódreferenciák Markdown keretezés nélkül, sima forráskódként tárolódnak, a numerikus kód feladatoknak pedig valódi bemeneti értékkel kell rendelkezniük.
- Az eszközök csak akkor kerülnek használatra, ha kiválasztottad őket a **Quick tool setting** beállításban, és a globális eszközhasználati szabályzat engedi őket.

---

## 3. Fájlok böngészése és szerkesztése

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Benchmark böngésző és előnézet">

### 3.1 Böngészés és előnézet

A **Run benchmark** oldal felsorolja a `Benchmark-prompts/` mappában lévő `.json` fájlokat. A kategória- és nehézségszűrők az egyes fájlok mentett adataiból származnak.

- A fájl kártyája megjeleníti, hogy mely szolgáltató és modell hozta létre (`provider::model`).
- Az egeret fölé pozícionálva megjelenő tooltipben a kategória, nehézségi szint, megjegyzések (ha vannak), minden fő téma elemszáma, valamint a teljes elemszám látható.
- A **View benchmark** megnyitja a témák, kérdések, referenciaválaszok és rögzített válaszok előnézetét. Nem futtat modellt.

### 3.2 Fájl adatainak szerkesztése

Válassz ki egy fájlt, hogy szerkeszd a kategóriáját, nehézségi szintjét, megjegyzéseit, generációs promptját és modellnevét. A kategórianevek nem érzékenyek a kis-/nagybetűkre. Az a kategória, amelyet még egyetlen fájl sem használ, megmarad.

### 3.3 Elem szerkesztése

Az előnézetben minden elem szerkeszthető mezőket mutat a kérdése és referenciaválasza alatt. Csak az értékek szerkeszthetők. A kérdés maga változatlan marad.

| Mező | Szerkesztő |
| --- | --- |
| `answer_type` | Válassz: `open`, `exact`, `numeric` vagy `code` |
| `numeric_tolerance` | Szám, vagy üres |
| `accepted_answers` | Sorok listája (sorok hozzáadása és eltávolítása) |
| `key_points` | Sorok listája (sorok hozzáadása és eltávolítása) |

- A **Save** az aktuális elem módosításait írja a fájlba.
- A **Reset** visszaállítja az elem betöltésekor meglévő értékeket.
- A mentetlen módosítások elvesznek, amikor az előnézet bezárul vagy újratöltődik.
- A referenciaválasz szövegszerkesztőjének saját azonnali mentése van.

---

## 4. Benchmark futtatása

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Benchmark futtatás oldala">

### 4.1 Lépések

1. Válassz ki egy fájlt, és kattints a **Create benchmark** gombra. A feliratával ellentétben ez a gomb a fájl futtatásának beállításait nyitja meg, nem a létrehozási oldalt.
2. A bal oldali **Create benchmark setup** panelben válassz egy engedélyezett modellt.
3. Tekintsd át a rendszerpromptot.
4. Állítsd be a jobb oldali **Benchmark setup** oldalsávot.
5. Opcionálisan kapcsold be a naplózást.
6. Kattints a **Run benchmark** gombra.

A beállítások feletti haladási értesítés megjeleníti az éppen feldolgozott elemet. A **Abort** leállítja a futtatást.

Az oldalon két beállítási terület található: a **Create benchmark setup** (bal) a modellt és a promptot tartalmazza, a **Benchmark setup** (jobb) pedig a csak futtatásra vonatkozó generációs paramétereket és opciókat.

### 4.2 Futtatási beállítások

- Az oldalsávban a Temperature, Top P, Top K, Seed és Min P található, valamint egy kapcsoló a seed véletlenszerűsítéséhez.
- A **Save setup** elmenti ezeket az értékeket és a **Create log** választ a következő látogatásodra. Ezek elkülönülnek a Chat és Create benchmark beállításaitól.
- A **Set more parameters** olyan modellekhez való, amelyeknek kiegészített, támogatott paraméterekre van szükségük. A **Set** hozzáadja a párbeszédpanel értékeit a futtatási kérésekhez. Az **Unset** eltávolítja őket.
- Ha a **Create log** be van kapcsolva, a naplók a `Benchmark-prompts/logs/` mappába íródnak.

### 4.3 Mi kerül elküldésre és elmentésre

- Minden kérés csak az elem kérdését küldi el a modellnek. A referenciaválasz és minden más mező helyben marad.
- A modell válaszát, a modell nevét és a válaszidőt hozzáadjuk az elem válaszaihoz. A későbbi futtatás új válaszokat ad hozzá, és soha nem írja felül a korábbiakat.
- A fájl minden más tartalma megőrzésre kerül.

---

## 5. Automatikus áttekintés (opcionális)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Benchmark futtatás oldala">

Az automatikus áttekintés a benchmark kérdéseit és referenciadatait ellenőrzi a kiértékelés előtt. Nyisd meg a **View benchmark**-ot, bontsd ki egy témát, majd használd a következőket:

- **Auto review** az elem fejlécében egy kérdés-válasz pár ellenőrzéséhez; vagy
- **Auto review topic** a téma fejlécében a témán belüli összes jogosult elem ellenőrzéséhez.

Azok az elemek, amelyek már tartalmazzák a modellválasz `score` értékét, zárolva vannak. Azok az elemek is átugrára kerülnek, amelyek már átestek az áttekintésen, így a későbbi témaáttekintés csak az áttekintetlen elemeket és azokat az elemeket ellenőrzi, amelyekhez még mindig változtatásokat javasolnak.

### 5.1 Beállítások

A fogaskerék gomb megnyitja az **Auto review settings** panelt.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Benchmark futtatás oldala">

| Beállítás | Hatás |
| --- | --- |
| **Review model** | A modell, amely az áttekintést végzi. |
| **Auto review system prompt** | Szerkeszthető. A **Reset to default** visszaállítja az eredeti promptot. |
| **Auto review user prompt** | Előnézet, amelyet futtatás előtt szerkeszthetsz. Az elem adataival van kitöltve (kérdés, egyéb mezők, kategória, téma, nehézségi szint), és nem kerül mentésre. |
| **Set review generation parameters** | Csak az áttekintéshez használt paraméterek. |
| **Use LoRA** | Csak akkor jelenik meg, ha az áttekintő modellnek mentett LoRA beállításai vannak (lásd [chat.md, 1.4. szakasz](chat.md#14-lora-adapters-llamacpp)). Alapértelmezetten ki van kapcsolva. Az ikon tooltipje fel sorolja a mentett neveket és skálákat. A LoRA csak akkor használatos, ha a futó llama.cpp modell támogatja. |

A **Save settings** megőrzi az áttekintő modellt, a rendszerpromptot, a paramétereket és a LoRA választ. Az elemi és témaáttekintés megosztja ezeket a beállításokat; mindkét fejlécben lévő fogaskerék ugyanazt a beállítást nyitja meg.

### 5.2 Az áttekintés eredménye

Az Auto review futtatása megnyitja a **Check the review** panelt.

1. Amíg a modell válaszol, a **Abort** leállítja az áttekintést.
2. A befejeződött áttekintés egy rövid magyarázatot és a javasolt változtatást mutatja diff formában sorszámmal.
3. A kérés ikon megjeleníti az elküldött kérést. Nem kerül mentésre.
4. Az **Edit**, **Save** és **Cancel** a javaslatot csak a párbeszédpanelen belül módosítja.
5. Az **Apply** frissíti az elemet a nézetben, beleértve a referenciaválaszt is. Nem írja a fájlt.
6. A **Cancel** változtatások nélkül zárja be a párbeszédpanelt.

**A mentés két lépésben történik.** Az **Apply** után használd az elem **Save** gombját a változtatások fájlba írásához ([3.3](#33-elem-szerkesztése)).

- A **Save** a megjelenített javaslatot írja, és az elemet ellenőrzöttként jelöli.
- A **Reset** eldobja a megjelenített javaslatot, és visszaállítja a fájlból legutoljára beolvasott értékeket. Nem törli az áttekintési javaslatot.
- Az előnézet bezárása vagy újratöltése eldobja az alkalmazott, de mentetlen javaslatokat.

Ha az áttekintés sikertelen, a hiba megjelenik, az **Apply** pedig letiltott. A hibakereső (szem) gomb a nyers választ mutatja.

### 5.3 Teljes téma áttekintése

1. Nyisd ki a téma harmonikáját, és ha szükséges, használd a beállítások fogaskerekét a megosztott áttekintési beállítások módosításához.
2. Kattints az **Auto review topic** gombra.
3. Kövesd az egyes eredményeket a meglévő áttekintési párbeszédpanelen. A CairnMark a javaslatot az elem látható mezőire alkalmazza, és röviden megáll, mielőtt folytatná.
4. A téma befejeződésekor a párbeszédpanel automatikusan bezárul. Tekintsd át az oldal piros elemeit, és használd az egyes **Save** vagy **Reset** gombjaikat.

A futtatás alatt az oldal és az oldalsáv zárolva van, megakadályozva, hogy a navigáció megszakítsa a sorrendet. A **Abort** leállítja a fennmaradó elemeket, és a párbeszédpanel nyitva marad, hogy megtekinthesd az utolsó eredményt.

A témaáttekintés soha nem menti automatikusan a javasolt referenciamezőket. Csak az áttekintés állapotát rögzíti a JSON-ben; minden javasolt tartalomváltoztatás mentetlen front-end szerkesztésként marad, amíg az adott elem **Save** gombját meg nem nyomod.

### 5.4 Állapotjelzők

| Jelző | Jelentés | Mit tegyél |
| --- | --- | --- |
| Szürke | Az elemnek még nincs áttekintési állapota. | Futtass elemi vagy témaáttekintést. |
| Piros | Az áttekintő változtatást javasol. | Tekintsd át a látható javaslatot, majd **Save** vagy **Reset** az elemre. |
| Zöld | Az áttekintés sikeres volt, vagy elmentetted a javasolt javítást. | További áttekintés nem szükséges. |

---

## 6. Benchmark kiértékelése

A **Evaluate benchmark** oldal pontszámokat ad a rögzített válaszokhoz.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Benchmark futtatás oldala">

### 6.1 Lépések

1. Válassz ki egy fájlt. A tooltipben a kategória, nehézségi szint, megjegyzések és elemszámok láthatók.
2. Kattints az **Evaluate benchmark** gombra a beállítások megnyitásához.
3. Válaszd ki a nyelvmodellhez használt modellt a nyelvmodell alapú összehasonlításokhoz.
4. Válassz helyi embedding modellt, ha a fájl rövid szöveges `open` elemet tartalmaz kulcspontokkal. A modellnek beépített kalibrációval kell rendelkeznie; a kezdeti kalibrált modell a `Qwen3-Embedding-0.6B`.
5. Tekintsd át a rendszer- és felhasználói promptokat a **Prompt customization** alatt. A módosításaid a kiértékelési kérésekben lesznek használva.
6. Állítsd be a jobb oldali **Evaluation setup**-ot (generációs paraméterek és **Create log**), és mentsd el, ha meg akarod tartani.
7. Indítsd el a kiértékelést.

A kiértékelési beállítások elkülönülnek a Chat, Create benchmark és Run benchmark beállításaitól. A haladási értesítés megjeleníti az aktuális témát, elemet és választ, valamint lehetőséget ad a **Abort** használatára.

### 6.2 Hogyan kerül pontozásra egy válasz

Minden választ egy módszerrel pontozunk, amelyet az elem típusa, kulcspontjai és eltérése, tartalma, valamint a válasz hossza határoz meg. Ezért ugyanazon elemen belüli válaszok különböző módszereket használhatnak.

| Elem | Pontozási módszer |
| --- | --- |
| `exact`, eltérés nélkül | **Szövegösszehasonlítás:** normalizált és strukturált egyeztetés, rövid válaszok egy hosszabb szövegen belüli egyeztetése, valamint szöveghasonlóság |
| `exact` eltéréssel, vagy `numeric` | **Számpontozás** mértékegységekkel és eltéréssel (üres `numeric` eltérés nullának számít) |
| `open`, rövid strukturált eredmény | **Rendezett összehasonlítás:** minden követelt kimenet arányos pontot kap, például `50`-et két kimenet egyike esetén |
| `open`, rövid szöveges tartalom kulcspontokkal | **Embedding összehasonlítás:** a helyi modell méri, hogy a kulcspontok és az elfogadható referenciák mennyire vannak lefedve |
| `open`, hosszú szöveges tartalom | **Nyelvmodell-összehasonlítás:** a modell az összes referenciára vonatkozóan ítéli meg a jelentést |
| `open`, kód feladat | **Nyelvmodell kódkiértékelés:** szintaxis és kért viselkedés |
| `code`, Python | **Szintaxisellenőrzés, majd nyelvmodell:** érvénytelen Python esetén `0` pontszám; az érvényes kódot ezután a kért viselkedés szerint ítéljük meg |
| `code`, egyéb nyelvek | **Nyelvmodell kódkiértékelés** szintaxisellenőrzés nélkül |
| Minden más kombináció | Pontozatlanul marad |

- Az osztályjel a képletben a képlet részét képezi.
- A szöveghasonlóság segít a megfogalmazás- és képletvariánsoknál, de soha nem dönti el a numerikus helyességet: numerikusan helytelen válasz szövegként nagyon hasonlónak tűnhet.
- A helyes Python szintaxis önmagában soha nem bizonyítja a kód működését, ezért a szintaxisellenőrzés önmagában nem adhat `100`-at.
- A Markdown keretezésben lévő kód a keretezésből olvasható ki. A hibásan megadott `exact` elemek, amelyek kérése és referenciája egyértelműen Python kódot igényel, szintén megkapják a szintaxisellenőrzést. A többi elemet soha nem kezeljük kódként, csak azért, mert parserrel feldolgozhatók.

**Embedding összehasonlítás részletesen**

- A modell a számítógépeden fut. A kiértékelés során semmit sem töltünk le és futtatunk távolról.
- Minden kulcspontot és minden elfogadható referenciát a válasszal hasonlítunk össze. A kategória és a kérdés mindkét oldalon közös kontextusként szolgál.
- A kulcspont-lefedettség, a legjobb elfogadott referenciához való hasonlóság és a szóátfedés kerül kombinálásra. Ha a kulcspontokból származó számok, rövidítések vagy nevek hiányoznak, a pontszám felső korlátot kap.
- Az átfedő állítások közötti közvetlen tagadás-fordítás `0` pontszámot eredményez. A tagadószó nem kapcsolódó használata nem érvényteleníti a választ.
- Ha egyetlen kulcspontnak sincs valódi alátámasztása, a pontszám `0`, ha nincs szóátfedés, egyébként legfeljebb `40` (áttekintendő). A gyenge vagy ellentmondásos lefedettség megtartja a pontszámát, és áttekintendőként van megjelölve.
- Minden támogatott modellnek saját beépített kalibrációja van. Az ismeretlen modellek elutasításra kerülnek.
- Ha a modell nem tölthető be vagy nem futtatható, a CairnMark csak a szóátfedésre támaszkodik. A `25`-től `75`-ig terjedő pontszámok áttekintést igényelnek.

### 6.3 Pontszámok és áttekintési jelzések

**Pontszámok**

- A pontszámok egész számok `0`-tól `100`-ig. A pontos egyezés általában `100`, egyértelmű eltérés `0`, a szöveghasonlóság köztes értéket adhat.
- Kód: teljesen működő kód `100`, használhatatlan kód vagy központi hiba `0`, részben működő kód kaphat köztes pontszámot. A stílus és a nem kért extrák nem csökkentik egy működő megoldás pontszámát.
- Azok a válaszok, amelyek csak a válasz körül lévő whitespace-ben, ismételt whitespace-ben, sortörés-vegetekben vagy (szöveges tartalomban) kis-/nagybetűkülönbségben különböznek, az elemen belül azonos pontszámot kapnak.
- Hosszú magyarázat, amely tartalmazza a rövid pontos választ, megtartja az egyezési pontszámot, de áttekintendőként van megjelölve, mert az extra állításokat nem lehet automatikusan ellenőrizni.
- Ha minden válasz egy elemben `0`-t kapott az automatikus ellenőrzésektől, a nyelvmodell újra ellenőrzi az egész elemet, és a pozitív eredmények felváltják a nullákat.
- A referenciaválasz, az összes elfogadott válasz és a kulcspontok együtt kerülnek használatra. A referenciaválaszok és az elfogadott válaszok érvényes alternatívák. A kulcspontok azt írják le, mit kellene tartalmaznia egy jó válasznak.

**Áttekintendő**

Az áttekintendő válasz **megtartja numerikus pontszámát**. Meg van jelölve, hogy meg tudod nézni, és szűrhető az eredményekben ([7](#7-eredmények-megjelenítése)). Lehetséges okok:

| Áttekintési ok | Jelentés |
| --- | --- |
| `reference_conflict` | A referenciaválasz, az elfogadott válaszok vagy a kulcspontok ellentmondani látszanak egymásnak vagy a tényeknek. A válasz továbbra is meg van pontozva, és egy hibás referencia önmagában nem fordíthat helyes választ nullára. |
| `invalid_evidence_quote` | Egy idézetet, amit a nyelvmodell a pontszám alátámasztására adott, nem lehetett megtalálni a válaszban. A pontszám megmarad. |
| `expanded_exact_answer` | Hosszú magyarázat tartalmazza a rövid pontos választ. |
| `unmatched_key_point_coverage` | Az embedding pontozás gyenge vagy nem egyértelmű kulcspont-lefedettséget talált. |
| `semantic_lexical_disagreement` | Embedding pontozásnál a jelentés-hasonlóság és a szóátfedés ellentétes irányba mutat. |

**Mi kerül elküldésre**

- Egy nyelvmodell kérés egy elemet és egy választ tartalmaz. Az elemek soha nem kerülnek összevonásra.
- Minden kulcsponttal rendelkező elem külön referenci-ellenőrzést is kap, modellválaszok nélkül.
- A referenciadata csak összehasonlításra használatos, és soha nem kerül elküldésre a benchmarkolt modellnek. Ha távoli nyelvmodellt választasz, a referenciadata és a válasz ehhez a szolgáltatáshoz kerül elküldésre.
- A beállításokban megjelenített promptok a használt promptok, így a mentett módosításaid a kiértékelési konfiguráció részét képezik.

**Mi kerül mentésre**

- A `score`, `evaluation_status` és `scoring_method` a fájl minden válaszához hozzáadódik. Az áttekintési válaszok a `review_reason`-t is megkapják.
- Az extra részletek (módszerverzió, kiértékelő azonosító, megbízhatóság, ellenőrzések) a kiértékelési naplóban maradnak meg. A fájl ismételt kiértékelése felváltja a korábbi naplót.
- Az ideiglenes modellhibák automatikusan újrapróbálásra kerülnek, legfeljebb háromszor.

**Ismétlődésvédelem**

Az a válasz, amelynek már van `score` értéke, átugrára kerül, akkor is, ha a pontszám üres. Ez megakadályozza a kétszeres pontozást. Ilyen válasz ismételt pontozásához javítsd kézzel a fájlt, és először távolítsd el a pontszámát.

---

## 7. Eredmények megjelenítése

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Benchmark futtatás oldala">

A **Show benchmarks** felsorolja azokat a fájlokat, amelyek kiértékelt válaszokat tartalmaznak. Válassz ki egy fájlt a modellek pontszám és válaszidő szerinti összehasonlításához.

### 7.1 Vezérlők

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Benchmark futtatás oldala">

| Vezérlő | Mit csinál                                                                                                                                                                                                                                                                                                            |
| --- |-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Chart type** | Oszlop, vízszintes sáv, vonaldiagram, pontfelhő, buborék, radar, fánk, vegyes, halmozott, szabványos táblázat vagy Fancy table.                                                                                                                                                                                       |
| **Table** | Tömör modellösszegzés ugyanazzal az aktív hatókörrel, metrikákkal, aggregációval és szűrőkkel, mint a diagramok.                                                                                                                                                                                                      |
| **Fancy table** | Feladatonkénti-modellenkénti összehasonlítási mátrix. A cellák pontszíneket használnak, és tartalmazzák a pontszámot, egy válasz előnézetet, válaszidőt vagy sebességet, kiértékelési állapotot és pontozási módszert. Az átlag- vagy medián eredmények a feladatsorok felett és alatt jelennek meg.                  |
| **Results scope** | Kategória-összegzés, egy vagy több téma, vagy mindkettő. Az összegzési értékek vizuálisan elkülönülnek a témaértékektől.                                                                                                                                                                                              |
| **Answer types** | Csak `exact`, `numeric`, `open` vagy `code` elemek megjelenítése. A fájlban nem előforduló típusok szürkén jelennek meg.                                                                                                                                                                                              |
| **Method** | Szűrés a rögzített pontozási módszer szerint. A modellalapú módszerek tömör címkéket használnak, például **LLM**, **Embedding** és **AST + LLM** (a Python szintaxisellenőrzés plusz a nyelvmodell). Az egeret fölé pozícionálva a modell neve jelenik meg. Csak a fájlban jelenlévő módszerek láthatók.              |
| **Evaluation status** | Azok a válaszok megjelenítése, amelyeknek egy vagy több kiértékelési állapota van, például **Scored** vagy **Needs review**. Csak a kiválasztott fájlban jelenlévő állapotok láthatók.                                                                                                                                |
| **Score banding** | A megjelenített százalékértékeket sávokhoz rendeli: **None** (pontos értékek), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** vagy **Halves**. Egy mód aktív. A sávozás csak a megjelenített értékeket befolyásolja. A fájlban lévő pontszámokat soha nem változtatja. |
| **Quality / Speed** | A Quality a pontszámokat mutatja. A Speed a válaszidőt relatív százalékba alakítja, ahol a leggyorsabb megjelenített eredmény `100%`. Mutass az egyiket vagy mindkettőt.                                                                                                                                              |
| **Average / Median** | Válaszd ki az aggregációt. A táblázat ugyanazt a hatókört, metrikákat és aggregációt használja, mint a diagramok.                                                                                                                                                                                                     |


---

| Szabványos táblázat nézet                                                          | Fancy table nézet                                                         | Diagram nézet                                                         |
|----------------------------------------------------------------------------|--------------------------------------------------------------------------|--------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Table normal"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Table fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Chart"> |
 
---

**Szűrők kattintással.** Egy normál kattintás a **Results scope**, **Answer types**, **Method** és **Evaluation status** értékeit kapcsolja. A **Ctrl+click** a kattintott értéket az egyetlen aktívvá teszi a csoportban. Minden csoportban legalább egy érték kiválasztva marad. A szűrők a diagramokra, táblázatokra, exportokra, valamint a minőségi és sebességi adatokra egyaránt érvényesek.

**A táblázatok olvasása.** A szabványos táblázatban a minőségi győztesek vastag sötétpirok, a sebességi győztesek vastag sötétkékek. Az összegzési oszlop legjobb értékei aláhúzottak. A **Fancy table**-ben minden sor egy benchmark feladat, és minden modellnek saját oszlopa van. Vidd az egeret egy feladat vagy válasz előnézete fölé a teljes tartalom elolvasásához. Az előnézet csak a képernyőn van rövidítve; az exportok mindig a teljes eredeti kérdést és modellválaszt tartalmazzák.

### 7.2 Export

Az exportok a jelenlegi témáidat, összegzésedet, metrikáidat és aggregációdat használják.

| Formátum | Eredmény |
| --- | --- |
| **SVG** | A diagram vektorgrafikusként, szerkeszthető szöveggel, a megjelenített méretben és elrendezésben |
| **JPG** | 2048 pixel szélességű kép a diagram oldalarányával |
| **PDF**, **DOC**, **XLS**, **MD** | A diagram adatai táblázatként. Nem kell előbb táblázat nézetre váltani. A Fancy-table PDF és DOC exportok megőrzik a pontszíneket és a vizuális hierarchiát fekvő A4-es oldalon. A DOC a széles körben kompatibilis RTF formátumot használja. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Benchmark futtatás oldala">

A diagramexportok a kiválasztott fájlról kapják a nevüket. A látható táblázatból származó exportok megőrzik a táblázatra jellemző nevüket. A táblázatexportok a teljes kérdés- és válaszszöveget tartalmazzák akkor is, ha a böngészős nézet rövidebb előnézetet mutat.

---

## 8. Fájlformátum

A benchmark fájl egy `.json` fájl, amely közvetlenül a `Benchmark-prompts/` mappában helyezkedik el. Felsorolja a témákat, minden téma tartalmazza az elemeit, és minden elem a következő mezőket használja:

| Mező | Kötelező | Jelentés |
| --- | --- | --- |
| `request` | igen | A kérdés, amely a benchmarkolt modellnek megjelenik |
| `response` | igen | Az ellenőrzött referenciaválasz |
| `accepted_answers` | nem | Ekvivalens helyes válaszok |
| `answer_type` | javasolt | `open`, `exact`, `numeric` vagy `code` |
| `numeric_tolerance` | numerikus elemeknél | Megengedett eltérés, vagy üres |
| `key_points` | részletes `open` elemeknél | Állítások, amelyeket a válasznak tartalmaznia kell, vagy üres |
| `answers` | a Run által hozzáadva | A rögzített válaszok (lásd alább) |

Azok a mezők, amelyek nem vonatkoznak az elemre, üresen maradnak, nem kerülnek eltávolításra.

Minden rögzített válasz tartalmazza a `model_name`, `model_answer` és `response_time` mezőket. A kiértékelés után a `score`, `evaluation_status` és `scoring_method` is tartalmazva van, valamint az áttekintendő válaszoknál a `review_reason`.

A fájlokból és modellekből származó tartalom sima szövegként jelenik meg, így nem tud semmit futtatni a böngésződben.

---

## 9. Jelenlegi korlátok

- A kulcspont-alapú pontozás az embedding modellel kalibrált helyi modellt igényel, és nem érzékeli az ellentmondásokat a közvetlen tagadás-fordításokon túl.
- Az ismeretlen embedding modellek elutasításra kerülnek.
- Még nem érhető el: az áttekintendő pontszámok kézi feloldása, a korábbi benchmark-eredmények előzménye, valamint fiókok.

---

## 10. Hibaelhárítás

| Probléma | Ok és javítás |
| --- | --- |
| Egy fájl hiányzik a listából | Ellenőrizd a `.json` kiterjesztést, hogy a fájl közvetlenül a `Benchmark-prompts/` mappában van-e, valamint a JSON szintaxisát. Ezután töltsd újra az oldalt. |
| Az áttekintési változtatások eltűntek a fájl újbóli megnyitása után | Az **Apply** nem írja a fájlt. Használd az elem **Save** gombját ([5.2](#52-az-áttekintés-eredménye)). |
| A szerkesztett elemmezők eltűntek | A mentetlen módosítások elvesznek, amikor az előnézet bezárul vagy újratöltődik. Először használd a **Save**-t ([3.3](#33-elem-szerkesztése)). |
| Az **Apply** letiltott | Az áttekintés sikertelen volt. Használd a hibakereső (szem) gombot a nyers válasz elolvasásához. |
| Az **Auto review** letiltott egy elemnél | Az adott elemnek már van pontszáma, vagy zöld **Review passed** állapota. A kiértékelt vagy sikeresen átesett referenciaválaszok zárolva vannak egy újabb automatikus áttekintéssel szemben. |
| A **Use LoRA** nem jelenik meg | A kiválasztott modellnek nincs mentett LoRA beállítása. Állítsd be a chatben (lásd chat.md, 1.4. szakasz). |
| A kiértékelés átugrik egy választ | A meglévő `score` értéke feldolgozottnak számít, ideértve az üreset is. |
| Egy elem pontozatlanul marad | A választípus, kulcspontok és eltérés kombinációja nem támogatott ([6.2](#62-hogyan-kerül-pontozásra-egy-válasz)). Ellenőrizd őket a [3.3](#33-elem-szerkesztése) alatt. |
| A kulcspont-pontozás kalibrálatlan modellel jelent | Válaszd a `Qwen3-Embedding-0.6B`-t. A kalibráció nem osztható meg embedding modellek között. |
| A kiértékelés leáll a **Abort** után | Ez elvárt viselkedés. A már írt pontszámok a fájlban maradnak, és a későbbi kiértékelés a többiekkel folytatódik. |
| Egy fájl hiányzik a **Show benchmarks** listából | Csak a kiértékelt válaszokat tartalmazó fájlok jelennek meg. Előbb futtass kiértékelést. |
| Egy szűrőgomb szürkén jelenik meg | Az adott választípus nem fordul elő a kiválasztott fájlban. Az állapot- és módszer gombok csak akkor jelennek meg, ha az értékeik előfordulnak a fájlban. |