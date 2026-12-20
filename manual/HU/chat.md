# Chat munkaterület

---

| <a href="../chat.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/chat.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="chat.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

A Kezdőlap (Home) oldal egyesíti a modellkiválasztást, a rendszerpromptot, a generálásvezérlőket, a csatolmányokat, a chat lapokat, a mentett beszélgetéseket, a keresést és az MCP eszközöket.

<img src="../chat/chat-main.jpg" width="82%" alt="A CairnMark Kezdőlap oldala a chat munkaterülettel, modell-listával és szerkesztővel">

## Tartalom

1. [Első lépések](#1-els%C5%91-l%C3%A9p%C3%A9sek)
2. [Generálásvezérlők](#2-gener%C3%A1l%C3%A1svez%C3%A9rl%C5%91k)
3. [Beszélgetések](#3-besz%C3%A9lget%C3%A9sek)
4. [Válaszok](#4-v%C3%A1laszok)
5. [Csatolmányok](#5-csatolm%C3%A1nyok)
6. [MCP eszközök](#6-mcp-eszk%C3%B6z%C3%B6k)
7. [Keresés és címkék](#7-keres%C3%A9s-%C3%A9s-c%C3%ADmk%C3%A9k)
8. [Hibaelhárítás](#8-hibaelh%C3%A1r%C3%ADt%C3%A1s)

**Gyors kereső**

| Aki akar | Ugrás ide |
| --- | --- |
| Modell keresése képesség, sebesség vagy minőség szerint | [1.2](#12-modelllista-sz%C5%B1r%C5%91k) |
| LoRA adapter használata | [1.4](#14-lora-adapterek-llamacpp) |
| Spekulatív dekódolás használata vagy ellenőrzése | [1.5](#15-spekulat%C3%ADv-dek%C3%B3dol%C3%A1s-llamacpp) |
| A kontextus kis méretben tartása | [2.3](#23-kontextus-%C3%A9s-t%C3%B6m%C3%B6r%C3%ADt%C3%A9s), [3.5](#35-el%C5%91zm%C3%A9ny-visszajelz%C3%A9s) |
| Különböző beállítások használata chatenként | [3.2](#32-laponk%C3%A9nti-be%C3%A1ll%C3%ADt%C3%A1s) |
| Modellek összehasonlítása egyetlen prompton | [3.4](#34-v%C3%A1lasz-lapok), [4.5](#45-sebess%C3%A9g), [4.6](#46-modell-min%C5%91s%C3%ADt%C3%A9s) |
| A válaszmegyeztetés (threat detection) be- vagy kikapcsolása | [2.1](#21-streaming-gyors%C3%ADt%C3%B3t%C3%A1r-s%C3%BAlyok-vesz%C3%A9lyfelismer%C3%A9s-%C3%A9s-megszak%C3%ADt%C3%A1s) |
| Régi üzenet megtalálása | [7](#7-keres%C3%A9s-%C3%A9s-c%C3%ADmk%C3%A9k) |
| Chat mentése vagy áthelyezése | [3.6](#36-ment%C3%A9s-bet%C3%B6lt%C3%A9s-import%C3%A1l%C3%A9s-%C3%A9s-export%C3%A1l%C3%A1s) |
| Nyelvhelyesség ellenőrzése szövegben/Markdown csatolmányban | [5.2](#52-nyelvhelyess%C3%A9g-ellen%C5%91rz%C3%A9se-languagetool) |
| Az eszközök korlátozása, amit a modell lát | [6](#6-mcp-eszk%C3%B6z%C3%B6k) |

---

## 1. Első lépések

### 1.1 Első üzenet

1. Engedélyezze a szolgáltatókat és modelleket a **[Setup models](model-setup.md)** oldalon.
2. Válasszon modellt a **Active model for the chat** (Aktív modell a chathez) alatt.
3. Adjon meg opcionális rendszerpromptot és generálási beállításokat.
4. Írjon be egy üzenetet, és válassza a **Send** (Küldés) gombot.

Minden asszisztens buborék megjeleníti a szolgáltatót, a modellt, a válaszidőt, a tokenszámokat és a kérés törzsét (**Show API request body**). A **Use this model** (Ennek a modellnek a használata) újra kiválasztja a buborék modelljét, ha az még elérhető.

<img src="../chat/dialog-01.jpg" width="82%" alt="Chat beszélgetés asszisztens válaszrészletekkel">

### 1.2 Modelllista szűrők

A lista feletti szolgáltató gombok egyszerre egy szolgáltatót mutatnak. A model-lista alatti ikonok képesség, sebesség és minőség szerint szűrnek. Válasszon ki egy ikont a szűrő bekapcsolásához (zöld), és válassza újra kikapcsolásához.

| Szűrő | Szintek | Logika |
| --- | --- | --- |
| Képesség | image, video, audio, tools, reasoning, speculative decoding | **AND**: image + speculative decoding csak azokat a modelleket listázza, amelyek mindkettővel rendelkeznek |
| Sebesség | öt szint (4.5) | **OR**: nincs kiválasztás vagy az mind az öt szűrő kikapcsolja a szűrőt |
| Minőség | boldog arc 4 felett, semleges arc 3 és 4 között, szomorú arc 3 alatt (4.6) | **OR**: a minőségértékkel nem rendelkező modellek rejtve vannak, amíg bármelyik ikon be van kapcsolva. Mindhárom ikon minden, minőségértékkel rendelkező modellt listáz. A kiválasztás hiánya kikapcsolja a szűrőt |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Modelllista szolgáltató, képesség, sebesség és minőség ikonok szerinti szűréssel">

A szolgáltató, képesség, sebesség, minőség és név keresés **AND** feltétellel kombinálódik. Üres eredmény lehetséges.

### 1.3 Mentett beállítás

A **Save setup** (Beállítás mentése) elmenti a kiválasztott modellt, a rendszerpromptot, a temperature, top p, top k, min p, seed értékeket, valamint az üzenetkorlátot. A további paraméterek modál nem tartozik bele.

<img src="../chat/chat-setup.jpg" width="30%" alt="Save setup gomb és mentett űrlapértékek">

### 1.4 LoRA adapterek (llama.cpp)

A **LoRA setup** (LoRA beállítás) a modell-lista alatt a kiválasztott llama.cpp modell LoRA adaptereit kezeli.

<img src="../chat/chat-lora.jpg" width="40%" alt="Chat vezérlők: streaming, reasoning, context és compaction beállítások">

| Művelet | Viselkedés |
| --- | --- |
| Open (Megnyitás) | Ellenőrzi a modellt a llama.cpp szerveren (`/v1/models`) LoRA adatok szempontjából. LoRA adatok nélkül a modál üzenetet mutat, és nem küld kérést a lassabb adapter végpontra. |
| Load (Betöltés) | A modell mentett LoRA beállításait használja. Mentett beállítások nélkül beolvassa a betöltött adaptereket a llama.cpp-től (`/lora-adapters?model=...`). |
| Reload LoRA list (LoRA lista újratöltése) | Újra beolvassa az adapterlistát a llama.cpp-től, és kicseréli a modálban lévő listát. |
| Adapter sor | Be/Ki kapcsoló és `scale` (lépés `0.1`). A Ki a scale-t `0`-ra állítja és letiltja a mezőt. A Be alapértelmezetten scale `1`-gyel engedélyezi a mezőt. |
| Save LoRA setting (LoRA beállítás mentése) | Elmenti a kapcsolókat és skálákat modellenként. |

Minden chat kérés ellenőrzi a `--lora` állapotot a `/v1/models` végponton. A kérés törzse csak akkor kap `lora` kulcsot, ha a LoRA megerősítést nyert és léteznek mentett beállítások. Az engedélyezett adapterek a mentett skálájukat küldik, a letiltottak `0`-t.

A válasz egy LoRA ikont mutat a kéréstörzs ikon mellett, ha valamelyik használt scale `0` felett van. Az emoji súgó a neveket és skálákat sorolja fel. A LoRA setup keret ugyanazt az ikont mutatja, ha léteznek mentett beállítások.

### 1.5 Spekulatív dekódolás (llama.cpp)

A spekulatív dekódolás felgyorsíthatja a generálást úgy, hogy több tokent piszkoz meg, és csak a fő modell által elfogadottakat tartja meg. A CairnMark felismeri a konfigurált **MTP**-t (az integrált MTP-t is beleértve), a **DFlash/DFlash2**-t, az **EAGLE-3**-at, a **DSpark**-ot, a **LiLiCorr**-t, és az **n-gram** spekulációt. Ezek a mechanizmusok egyetlen képességikon alatt osztoznak; az emoji súgó azonosítja az észlelt mechanizmust.

Nyissa meg egyszer a **Set more parameters** (További paraméterek beállítása) lehetőséget egy helyi llama.cpp modellnél a spekulatív dekódolás támogatásának észleléséhez és mentéséhez. A mentett eredmény újra felhasználásra kerül a későbbi megnyitásoknál, beleértve a mentett nem támogatott eredményt is, így a CairnMark nem vizsgálja ismételten a szervert. Ha a llama.cpp indítási konfigurációja megváltozik, használja a **Delete from local DB** (Törlés a helyi DB-ből) lehetőséget, majd nyissa meg újra a modált a modell újbóli észleléséhez.

<img src="../chat/model-params.jpg" width="80%" alt="Chat vezérlők: streaming, reasoning, context és compaction beállítások">

A megosztott ikon megjelenik a támogatott modellek mellett, a **Additional model parameters** (További modellparaméterek) fejlécben, valamint szűrőként a chat modellválasztó alatt. Válassza a szűrőt, hogy csak az észlelt spekulatív dekódolás támogatással rendelkező modelleket listázza. Az ikon azt jelzi, hogy a betöltött modell spekulációra van konfigurálva; nem garantálja, hogy egy adott válasz elfogadott piszkoz tokeneket.

Amikor a válasz valóban spekulációt használ, az asszisztens buboréka ugyanazt az ikont mutatja. Vigye az egeret fölé a mechanizmus nevének és a kérésenként elérhető részletek megtekintéséhez, mint a piszkozott tokenek száma, elfogadott tokenek száma, és az elfogadási arány, amit a llama.cpp jelent.

Néhány piszkoz modell egy adott alapmodellhez vagy LoRA-hoz van tervezve. Csak dokumentált, kompatibilis kombinációt használjon; párosított LoRA és MTP esetén mindkettőt töltse be ugyanabba a llama.cpp presetbe a javasolt LoRA skálával. A piszkoz modell rögzítődik, amikor a modellpéldány elindul, noha a LoRA skálák kérésenként módosíthatók.

A llama.cpp router automatikusan felfedezhet egy `mtp-*.gguf` sidecar fájlt a fő modell mellett, akkor is, ha az aktív preset nem nevezi meg egyértelműen. A külön spekulatív és nem spekulatív indítási konfigurációk megtartásához tárolja a sidecar fájlokat a fő modell könyvtáron kívül, és hivatkozzon rájuk csak a spekulatív presetből. A spekulációt jelenleg nem lehet megbízhatóan kikapcsolni egyetlen chat kérésre; használjon piszkoz mechanizmus nélkül indított llama.cpp konfigurációt, ha garantáltan nem spekulatív futtatásra van szüksége.

---

## 2. Generálásvezérlők

<img src="../chat/chat-controls.jpg" width="80%" alt="Chat vezérlők: streaming, reasoning, context és compaction beállítások">

### 2.1 Streaming, gyorsítótár, súlyok, veszélyfelismerés és megszakítás

| Vezérlő | Hatás |
| --- | --- |
| **Stream responses** (Válaszok streamelése) | A választ Markdownként jeleníti meg, miközben az generálódik. Ki: egy töltési buborék mutatja a karakterek haladását. Elmentődik, amikor kérést küld. |
| **Cache** (Gyorsítótár) | Prompt gyorsítótárazás. Be: a szerver újra felhasználja a beszélgetés változatlan kezdetét, így a folytatások általában gyorsabban indulnak. Ki: minden kérés az elejétől feldolgozásra kerül, ami tisztességes időmérést ad. |
| **Weights** (Súlyok) | Segít a modellnek a jelenlegi kérést és az újabb beszélgetési kontextust előnyben részesíteni a régebbi fordulatokhoz képest. A több felhasználói kéréssel rendelkező csevegésekre van hatással. Ki (alapértelmezett): a beszélgetési előzményeket súlyozás nélkül küldi. A globális beállítás elmentődik, amikor kérést küld. |
| **Thr. Det.** (Vesz. Fel.) | Veszély- és rejtett kártyaszoftver felismerés a modell válaszaihoz. Alapértelmezetten be van kapcsolva. Csak akkor kapcsolja ki, ha szándékosan szűretlen válaszra van szüksége biztonsági kutatáshoz. |
| **Abort** (Megszakítás) | Leállítja az aktív kérést, és eltávolítja a váratlanul maradt utolsó üzenetét. A befejezett asszisztens üzenetek megmaradnak. |

A piros **Thr. Det.** kapcsoló a **Cache** mellett található, a többi vezérlőtől egy függőleges vonal választja el. A beállítása csak a kiválasztott modell számára mentődik el, amikor a **Send** (Küldés) gombot választja; a kapcsoló megváltoztatása küldés nélkül nem mentődik el. Egy másik modell kiválasztása annak modelljének mentett beállítását tölti be, vagy alapértelmezett **Be** állapotát használja, ha az még nem mentődött el.

A mentett beállítás a modellre vonatkozik a CairnMarkban, beleértve a chatet, benchmark létrehozását, benchmark futtatásokat és egyéb modellválasz munkafolyamatokat. A kapcsoló nélküli oldalak egy pajzs jelvényt mutatnak a modellválasztójuk közelében: a bejelölt pajzs azt jelenti, hogy a felismerés be van kapcsolva, az áthúzott pajzs pedig azt, hogy ki van kapcsolva. A felismerés csökkenti a gyanús tartalommal járó kockázatot, de nem garancia arra, hogy minden kártékony válasz azonosítva lesz.

### 2.2 Reasoning

A llama.cpp modellek, amelyek támogatják a reasoning effort (gondolkodási erőfeszítés) beállítást, egy **Reasoning** (Gondolkodás) kapcsolót jelenítenek meg a **Stream responses** mellett. Be: válasszon egy szintet, amit a modell kínál (például **low**, **medium**, **xhigh**). Ki: a gondolkodás letiltva van a kérésre. A kapcsoló minden oldal újratöltése után ki van kapcsolva.

A reasoning effort a rejtett gondolkodást irányítja. Korlátozza a válasz hosszát egy maximum-token paraméterrel.

### 2.3 Kontextus és tömörítés

A kontextus mérő a bemeneti és kimeneti tokeneket becsüli a modell kontextusméretéhez képest.

- **Prev. messages** (Előző üzenetek) ennyi közeli felhasználó/asszisztens párt tart meg. **Send all previous** (Összes előző küldése) eltávolítja a korlátot.
- **Compact** (Tömörítés) a modelllel összefoglalja a beszélgetést. Az összefoglaló lesz az új kezdőpont. Automatikus tömörítés egy kiválasztott százaléknál fut, ha a kontextusméret ismert. Szerkessze a promptokat a `System-prompts/compress_system.md` és `compress_user.md` fájlokban.
- A szem ikon az összefoglaló buborékon törli az összefoglalót. A korábbi üzenetek újra aktív kontextussá válnak, és mindkét mérő újra kiszámításra kerül az aktuális **Prev. messages** értékkel.

---

## 3. Beszélgetések

### 3.1 Chat lapok

Minden lap egy független beszélgetés a saját üzeneteivel, kontextusmérőjével és csatolmánylistájával.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Chat lapok a beszélgetés felett a lap hozzáadása gombbal">

- **+** egy üres lapot hoz létre (`Chat 1`, `Chat 2`, …). Legfeljebb 10 lap lehet megnyitva.
- Kattintson duplán egy címre az átnevezéshez. Az `Enter` vagy egy kattintás máshová menti.
- A lapok és beszélgetéseik túlélnek egy újratöltést. Egy üzenet nélküli lap nem marad meg. Egy üres lap jelenik meg, ha egyik lapon sincsenek üzenetek.
- Az első lapot nem lehet bezárni. A **×** a többi lapon törli a lapot és az üzeneteit. A **Clear chat** (Chat törlése) ugyanezt teszi az aktív lappal.

A keresés (7), a csatolmányok accordion (5.2), a kontextusértékek és a mentett-chat műveletek (3.6) az aktív laphoz igazodnak.

### 3.2 Laponkénti beállítás

A lapterjede bal oldalán lévő fogaskerék ikon megnyitja a **[tab name] tab related settings** ([lap neve] lappal kapcsolatos beállítások) lehetőséget.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Felhasználói üzenet Copy, Re-use és Answer again ikonokkal">

- **Enable tab setup** (Lapbeállítás engedélyezése): be = a lap a saját beállítását használja, ki = a globális **Chat setup** (Chat beállítás) használata a jobb oldalsávban.
- A lapbeállítás tartalmazza a modellt, a LoRA-t (be/ki és scale, a modell mentett LoRA beállításaiból), a rendszerpromptot, a generálási paramétereket, és a további modellparamétereket.
- **Prev. messages** / **Send all previous messages** (Összes előző üzenet küldése) felülírja a globális előzménybeállítást a lapon. A globális előzményvezérlők zárolva vannak, amíg a lapbeállítás be van kapcsolva, és a kontextus számláló a lap értékét használja.
- **Weights** (Súlyok) a **Generation parameters** (Generálási paraméterek) alatt felülírja a globális **Weights** kapcsolót, amíg a lapbeállítás engedélyezve van.
- **Set more parameters** (További paraméterek beállítása) a globálisan mentett modellparaméterekből indul. A **Set** (Beállítás) lapon belüli értékeket ment, az **Unset** (Beállítás törlése) törli őket. A globális paraméterek változatlanok maradnak.
- **Save setup** (Beállítás mentése) elmenti a beállítást a lappal együtt. A lap törlése törli a beállítását is.

### 3.3 Üzenetműveletek

Az üzenetei három ikonnal rendelkeznek:

- **Copy** (Másolás) a szöveget a vágólapra helyezi.
- **Re-use** (Újrahasznosítás) az üzenetet visszahelyezi az üzenetdobozba szerkesztés és újraküldés céljából.
- **Answer again** (Válasz újra) újraküldi az üzenetet az aktuális modellel és beállításokkal, és a választ válaszlapként adja hozzá (3.4).

<img src="../chat/chat-icons.jpg" width="90%" alt="Felhasználói üzenet Copy, Re-use és Answer again ikonokkal">

Az **Answer again** fölé vigve az egeret a kontextus előnézete jelenik meg: mindkét mérő azt a kérést mutatja, amit küldeni kellene (az adott üzenet előtti előzmény, legfrissebb tömörítés-összefoglaló, **Prev. messages** (2.3), nincs 👎 pár (3.5), nincsenek ki nem választott válaszlapok). Ha elmozdítja a mutatót, visszaállnak az aktuális értékek.

Az asszisztens buborékokon **Raw** (Nyers) (formázatlan válasz) és **Copy** (Másolás) található.

Gyorsbillentyűk, az üzenetdoboz felett felsorolva: `Enter` küld, `Shift+Enter` új sort ad, `↑` az utolsó üzenetet szerkeszti.

### 3.4 Válasz lapok

Minden **Answer again** (Válasz újra) egy **Response n** (Válasz n) lapot ad hozzá az üzenet alá, kérésenként legfeljebb 10-et.

<img src="../chat/chat-responses.jpg" width="90%" alt="Válasz lapok egy felhasználói üzenet alatt">

- Kattintson egy lapra a válaszok közti váltáshoz. Az emoji súgó a modellt nevezi meg.
- Az utolsóként kattintott lap a kérés alapértelmezettje, és újratöltés után is aktív marad.
- Egy későbbi kérés csak az alapértelmezett választ küldi (az elsőt, ha nem választottak) minden korábbi üzenethez, a **Prev. messages** (Előző üzenetek) korláton belül (2.3).
- Az **Answer again** (Válasz újra) újra felhasználja az eredeti csatolmányokat, és eldobja azokat a típusokat, amelyeket a kiválasztott modell nem kezel (image, audio, video).

### 3.5 Előzmény-visszajelzés

Minden asszisztens válasznak két hüvelykujj ikona van az alsó sor jobb végén, a **#** tag ikon mellett (7.3):

- **👍 Use in history** (Használat az előzményben) (alapértelmezett) a választ az előzményben és a kontextus számításban tartja.
- **👎 Exclude from history** (Kizárás az előzményből) eltávolítja a választ és a felhasználói üzenetét a modellnek küldött előzményből, és a kontextusmérőkből.

<img src="../chat/chat-history.jpg" width="90%" alt="Sor egy válasz alatt Raw, Copy, értékelő csillagokkal és előzmény hüvelykujjakkal">

A hüvelykujj bármikor megváltoztatható. Az aktív hüvelykujj kék, az inaktív szürke, és a mérők azonnal frissülnek.

### 3.6 Mentés, betöltés, importálás és exportálás

Minden művelet az aktív laphoz tartozik.

| Művelet | Hatás |
| --- | --- |
| **Save chat** (Chat mentése) | Elment egy elnevezett másolatot. A lap címe az alapértelmezett név. |
| **Load** (Betöltés) | A kiválasztott mentett chatet helyezi a lapba, és átnevezi a lapot. |
| **Replace** (Csere) | Felülírja a kiválasztott mentett chatet a lap beszélgetésével. |
| **Delete** (Törlés) | Eltávolítja a kiválasztott mentett chatet, és törli a lapot. |
| **Export** (Exportálás) | Importálásra kész JSON fájlt ír az `Exported-chat/` mappába. |
| **Import** (Importálás) | Ellenőrzi az exportált fájlt, majd kicseréli a lap előzményét. |

Hibabuborékok, link képernyőkép (4.8), és dokumentum kártyák (4.9) megmaradnak újratöltéskor, betöltéskor, exportáláskor és importáláskor.

Egy példa kipróbálásához válassza az **Import** (Importálás) lehetőséget, és nyissa meg az `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` fájlt.

<img src="../chat/chat-controls.jpg" width="70%" alt="Save chat, Load, Replace, Delete, Export és Import gombok">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Mentett chat kiválasztás és import vagy export párbeszédpanel">

---

## 4. Válaszok

### 4.1 Code, HTML és SVG

A válaszok Markdownként jelennek meg szintaxissal kiemelt kódblokkokkal.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Kódblokk fejléc nyelvi címkével, Copy, Save és accordion nyíllal">

| Blokk | Vezérlő | Hatás                                                                                                                 |
| --- | --- |-----------------------------------------------------------------------------------------------------------------------|
| Összes kód | **Copy** (Másolás) | A kódot másolja.                                                                                                      |
| Összes kód | **Save** (Mentés) | Megnyitja a rendszer mentési párbeszédpaneljét, és csak a kódot tárolja, a nyelvnek megfelelő kiterjesztéssel.        |
| Összes kód | accordion nyíl | Kinyitja a forráskód boxot. A blokkok 400 px-nél kezdődnek összecsukva, függőleges görgetősávval.                     |
| HTML | **Show** (Megjelenítés) / **Code** (Kód) | Szanitált előnézetet jelenít meg egy sandboxolt keretben, vagy visszatér a forráshoz.                                 |
| HTML | Földgömb ikon | A nyers HTML-t egy új böngészőlapon nyitja meg.                                                                       |
| HTML | Kép ikon (**Preview HTML** - HTML előnézet) | Az egész oldalt lebegő előnézetként mutatja. Egy kattintás megnyitja a mentési párbeszédpaneljét egy JPEG mentéséhez. |
| SVG (` ```svg `) | **Show** (Megjelenítés) / **Code** (Kód) | Az SVG-t vektoros képként jeleníti meg, vagy visszatér a forráshoz.                                                   |

Egy megjelenített HTML vagy SVG előnézet megőrzi a teljes magasságát. A accordion nyíl letiltott, amíg vissza nem tér a **Code** (Kód) nézetre.

<img src="../chat/html-preview.jpg" width="90%" alt="HTML kódblokk Show, Save, Copy, új lapon megnyitás és Preview HTML vezérlőkkel, és egy lebegő oldal-előnézettel">

<img src="../chat/chat-code02.jpg" width="90%" alt="HTML válasz megjelenített előnézetként a chat buborékban">

<img src="../chat/chat-code01.jpg" width="90%" alt="HTML válasz kiemelt forráskódként a chat buborékban">

### 4.2 Táblázat export

Megjelenített Markdown táblázatoknak van egy export lábrész. Csak azt a táblázatot exportálja:

| Ikon | Kimenet |
| --- | --- |
| **PDF** | A4 álló PDF |
| **DOC** | Word-kompatibilis RTF (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Markdown táblázat (`.md`) |

Minden ikon megnyitja a szabványos mentési párbeszédpaneljét, vagy egy böngészős letöltést, ha a párbeszédpanel nem érhető el. A PDF exporthoz az `fpdf2` Python csomag szükséges.

### 4.3 Válasz export

Az asszisztens válasz lábrészének szintén négy export ikonja van (a **Use history** (Előzmény használata) / **Exclude history** (Előzmény kizárása) bal oldalán):

| Ikon | Kimenet |
| --- | --- |
| **TXT** | Egyszerű, olvasható szöveg (`.txt`, a jelölést törölve) |
| **MD** | Eredeti Markdown (`.md`) |
| **PDF** | A4 álló PDF (`.pdf`) |
| **RTF** | Word-kompatibilis RTF (`.rtf`) |

Minden ikon megnyitja a szabványos mentési párbeszédpaneljét, vagy egy böngészős letöltést, ha a párbeszédpanel nem érhető el. A fájlnév az aktív chat lap nevét használja. A PDF/RTF exportok olvasható struktúrát tartanak meg (fejezetek, listák, idézetek, kódblokkok) Markdown/HTML jelölések nélkül. A PDF exporthoz az `fpdf2` Python csomag szükséges.

### 4.4 Válasz részletek

- Egy sikertelen kérés piros hibabuborékot ad hozzá, ugyanazokkal a részletekkel, mint egy sikeres válasznál (szolgáltató, modell, rendszerprompt, kéréstörzs, idő).
- Egy eszköz ikon jelenik meg a **Show API request body** (API kérés törzsének megjelenítése) mellett, ha a válasz MCP eszközöket használt. Vigye fölé az egeret a hívott eszközök listázásához, `provider::tool` alakban.
- Egy spekulatív dekódolás ikon jelenik meg, ha az adott válasz támogatott piszkoz mechanizmust használt. Vigye fölé az egeret a típus és a elérhető piszkozott token, elfogadott token, és elfogadási részletek megtekintéséhez.

Két vékony vonal a buborék fejlécében mutatja:

- **Felső vonal:** a bemeneti + kimeneti tokenek ebből a cseréből a modell maximális kontextusméretéhez képest. Zöldtől kéken és narancson át pirosig halad, ahogy telik.
- **Alsó vonal:** a válasz sebessége a modell szokásos sebességéhez képest (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Asszisztens buborék fejléce kontextus és sebességmérő vonalakkal, és eszköz ikonnal">

Vigye az egeret egy vonal fölé a pontos értékekhez. A kontextus vonal szürke, ha a kontextusméret ismeretlen. Nyissa meg egyszer a **Set more parameters** (További paraméterek beállítása) lehetőséget, hogy beolvassa egy helyi modellből.

### 4.5 Sebesség

A sebesség másodpercenkénti kimeneti token. A sikertelen válaszok, a 30 kimeneti token alatti válaszok, és az MCP eszközöket használó válaszok nem számítanak bele.

**Modell sebességmérő.** Egy sebességmérő jelenik meg a modell neve mellett az asszisztens buborékokban és modell legördülő listákban.

- Modell sebesség = teljes kimeneti token / teljes válaszidő.
- Egy modell jogosult, ha legalább 1 000 teljes kimeneti tokennel rendelkezik. Szintek akkor jelennek meg, ha legalább három modell jogosult. Előtte az emoji súgó csak tokens/s-t mutat.
- A szint a modellt a jogosult modellek medián sebességéhez képest hasonlítja össze:

| Szint | Sebesség a mediánhoz képest |
| --- | --- |
| Nagyon gyors | 2.0× vagy annál több |
| Gyors | 1.3× és 2.0× alatt |
| Átlagos | 0.77× és 1.3× alatt |
| Lassú | 0.5× és 0.77× alatt |
| Nagyon lassú | 0.5× alatt |

Az emoji súgó a tokens/s-t, a mediánhoz viszonyított arányt, és a válaszok számát mutatja. A szintek változnak, amíg több válasz meg nem mérésre kerül. A modelllista sebesség szűrője (1.2) ezeket a szinteket használja.

<img src="../chat/speedomaters.jpg" width="50%" alt="Sebességmérő ikonok a relatív modellsebességi szintek megjelenítésére">

**Válasz sebesség vonal.** Az alsó fejlécvonal egy választ hasonlít össze a modell szokásos sebességével (a modell összesítéseiből azt a választ kivéve):

| Válasz sebessége a szokásoshoz képest | Vonal kitöltöttsége |
| --- | --- |
| 0.25× | üres |
| 0.5× | 25% |
| 1× | 50% |
| 2× | 75% |
| 4× vagy több | 100% |

Ha a modellnek 1 000 kimeneti tokenje maradna a válasz nélkül, a jogosult modellek mediánja a referenciapont. Az emoji súgó a tokens/s-t, az arányt, a referenciát, és a válasz tokenjeit és idejét mutatja. Modellváltás után hozzáadhatja, hogy "Includes model load." (Tartalmazza a modell betöltését.)

### 4.6 Modell minősítés

Minden asszisztens válasznak, kivéve a sikertelen egyet, öt csillagos értékelése van az alsó sorban. A **Raw** (Nyers) és **Copy** (Másolás) bal oldalon, az előzmény hüvelykujjai és a **#** tag ikon jobb oldalon vannak.

- A csillagok szürkék, és kékké válnak, ha föléjük viszi az egeret. Az értékek 0.5-től 5-ig 0.5 lépésekben haladnak.
- Egy kattintás elmenti az értékelést. Ugyanazon az értékelésen egy kattintás törli azt.

Egy minőséggyűrű jelenik meg a sebességmérő mellett, ha egy modellnek legalább 3 értékelése van. A score-val arányosan töltődik ki, és a középen kerekített pontszámot mutatja.

- **Score** (Pontszám): súlyozott átlag. Minden modell úgy számít, mintha három extra 3.5-ös értékelése lenne, így egyetlen értékelés sem teheti egy modellt a legjobbinak vagy legrosszabbnak. A valódi értékelések felülírják őket, ahogy gyűlnek.
- **Szűrő:** a modelllista három mosolygó arcot használ: 4 felett, 3 és 4 között, 3 alatt (1.2).
- **Összesítések:** az értékelések a modell összesítéseiben megmaradnak, miután egy chatet törölnek. Egy chat importálása nem adja hozzá újra az értékeléseit.

### 4.7 Képek, audio és video a válaszokban

- **Képek:** közvetlen nyilvános kép URL-ek előnézetként jelennek meg, és megtartják a linkjüket (25 MB letöltési korlát). Privát hálózati célpontok és oldalak, amelyek bejelentkezést, CAPTCHA-t, hotlink engedélyt vagy lejáró tokent igényelnek, egyszerű linkek maradnak.
- **Audio és video:** közvetlen audio URL-ek kompakt lejátszókká válnak. Támogatott YouTube és Vimeo megtekintési URL-ek videolejátszókká válnak. A keresési oldalak és a nem támogatott hosztok linkek maradnak.
- **Fordított keresés:** a feltöltött kép előnézetek **Google Lens**, **TinEye**, és **Yandex** lehetőségeket kínálnak. A CairnMark megnyitja a szolgáltató feltöltési oldalát, és Ön küldi el a képet. Nyilvános külső képek esetén a CairnMark átadja a kép URL-jét a szolgáltató számára.

<img src="../chat/embedd-images.jpg" width="80%" alt="Kép előnézet egy válaszban letöltési és fordított keresési gombokkal">

### 4.8 Weboldal link képernyőképek

Ha egy nyilvános HTTP/HTTPS link fölé viszi az egeret, egy 320 pixel magas képernyőkép jelenhet meg. A CairnMark válaszoronként legfeljebb öt különböző oldalt rögzít, és kihagyja azokat az oldalakat, amelyek nem HTTP 200-mal térnek vissza, nem biztonságos nyilvános célpontok, vagy túl lassan töltődnek be.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Képernyőkép előnézet, amely egy weboldal link fölé vive jelenik meg">

Jobb kattintással válthatja a **Capture webpage preview** (Weboldal előnézetének rögzítése) be- vagy ki kapcsolását, és beállíthatja az időtúllépését (1–30 másodperc, alapértelmezetten be, 2 másodperc). A párbeszédpanel egyéb lehetőségei a **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)** szekcióban találhatók.

### 4.9 Generált dokumentumok

Amikor egy MCP eszköz dokumentumot hoz létre a `Generated-documents/` mappában, a válasz egy kártyát mutat a fájlnévvel és egy letöltési művelettel. A tartalom és a kártyák egy elválasztó vonal felett jelennek meg, a **Raw** (Nyers) és **Copy** (Másolás) alatta.

Ha egy kártya, vagy egy dokumentum a csatolmányok harmonikában (5.2) fölé viszi az egeret, egy lebegő előnézet nyílik meg, maximum 480 × 600 pixel méretben. Vigye a mutatót a panelbe a görgetéshez. Bezáródik, amikor a mutató elhagyja mind a nevet, mind a panelt.

- **PDF** közvetlenül megjelenik.
- **DOCX, ODT, text, Markdown, JSON, és CSV** egyszerű HTML nézetként jelenik meg, fejezetekkel, szövegformázással, listákkal és táblázatokkal.

Az előnézetekhez nem szükséges LibreOffice. Töltse le az eredeti fájlt a pontos lapozáshoz, beágyazott médiumokhoz, haladó stílusokhoz, vagy régi formátumokhoz, mint a `.doc`.

---

## 5. Csatolmányok

### 5.1 Fájlok csatolása

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Csatolmány gomb a chat szerkesztőben">

A támogatott fájlokat ellenőrzik, mielőtt elküldené őket egy szolgáltatóhoz.

| Típus | Kezelés |
| --- | --- |
| Képek | Átméretezésre kerülnek a kéréshez. Egy helyi előnézet megtartható. |
| Video | Átalakítás a kiválasztott FPS-mel. Opcionális audio elemzés másodlagos kérésként kerül küldésre. |
| Audio | Szolgáltató-kompatibilis formátummá alakítva. |
| Dokumentumok | Kivont szövegként kerülnek küldésre. A MinerU támogatott bináris dokumentumokat olvas, ha a végpontja konfigurálva van. |

Az `ffmpeg`-nek a `PATH`-on kell lennie az audio és video átalakításhoz.

A média preferencia kapcsolók külön mentődnek. A paraméter modál megszakítása eldobja az ideiglenes mezőit. A mentés megőrzi őket, amíg az oldal újratöltődik.

**Kép**

<img src="../chat/media-01.jpg" width="70%" alt="Kép egy chat üzenethez csatolva">
<img src="../chat/media-01a.jpg" width="70%" alt="A modell elemzése a csatolt képről">

**Video**

<img src="../chat/media-02.jpg" width="70%" alt="Video FPS beállítással csatolva">
<img src="../chat/media-02a.jpg" width="70%" alt="A modell elemzése a csatolt videóról">

**Audio**

<img src="../chat/media-03.jpg" width="70%" alt="Audio fájl egy chat üzenethez csatolva">
<img src="../chat/media-03a.jpg" width="70%" alt="A modell elemzése a csatolt audio fájlról">

### 5.2 Nyelvhelyesség ellenőrzése (LanguageTool)

Amikor egy `.txt` vagy `.md` fájl van csatolva, és a konfigurált LanguageTool végpont elérhető, egy **Grammar check** (Nyelvhelyesség ellenőrzése) lehulló lista jelenik meg a csatolmány vezérlők közelében.

- **None** (Nincs) (alapértelmezett): nincs nyelvhelyesség-ellenőrzés.
- **Auto** (Automatikus): a nyelv automatikus felismerése.
- **Language code** (Nyelvkód): ellenőrzés a kiválasztott nyelvvel.

<img src="../chat/language-tool01.jpg" width="40%" alt="Language tool">

Használja a **Level** (Szint) kapcsolót a szigorúbb ellenőrzéshez (`picky`). Hagyja kikapcsolva a normál ellenőrzéshez, ami általában jobb a technikai szövegekhez.

Kattintson a fogaskerék gombra a **LanguageTool settings** (LanguageTool beállítások) megnyitásához:

- **API access** (API hozzáférés): állítsa be az **Endpoint URL** (végpont URL) (kötelező). A **Username** (Felhasználónév) és **Access token** (Hozzáférési token) opcionális, és csak hivatalos LanguageTool API fiókhoz szükséges. A mentett beállításokat használjuk, amikor legközelebb megnyit vagy futtat egy nyelvhelyesség-ellenőrzést.
- **Request parameters** (Kérés paraméterek): opcionális ellenőrzések, mint a **Mother tongue** (Anyanyelv), **Preferred variants** (Preferált változatok), **Disabled/Enabled categories** (Tiltott/Engedélyezett kategóriák), **Disabled/Enabled rules** (Tiltott/Engedélyezett szabályok), **Enabled only** (Csak engedélyezettek), és **Dictionary** (Szótár). A technikai kézikönyveknél a `TYPOS` kikapcsolása csökkentheti a terméknév és kódszerű kifejezések hamis pozitív találatát.

<img src="../chat/language-tool02.jpg" width="50%" alt="Language tool">

Amikor a **None** (Nincs) helyett egy másik nyelv van kiválasztva, a csatolt szöveg/Markdown fájl ellenőrzésre kerül küldés előtt. A javított szöveget használjuk a kéréshez, és a javított fájlt elmentjük, sertalettként ajánljuk fel letölthető dokumentumként a válaszban.

### 5.3 Chat csatolmányok accordion

Amikor az aktív lap fájlokat vagy linkeket tartalmaz, egy összecsukott **Chat attachments** (Chat csatolmányok) sor jelenik meg a beszélgetés felett. Felsorolja a **Images** (Képek), **Audios** (Audiók), **Videos** (Videók), **Documents** (Dokumentumok), és **External links** (Külső linkek) elemeket.

- A helyi elemek a fájlnévvel és egy letöltési művelettel jelennek meg.
- Ha egy kép fájlnév fölé viszi az egeret, egy lebegő előnézet jelenik meg.
- Egy áthelyezett vagy törölt fájl megőrzi a nevét egy **Missing** (Hiányzó) jelzéssel.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Chat csatolmányok accordion képek, dokumentumok és linkek listázásával">

Egy lap törlése vagy ürítése csak az előnézeti másolatokat távolítja el, amelyeket más lap vagy mentett chat nem használ. A `Generated-documents/` mappában lévő fájlokat soha nem töröljük chat-tel együtt. A mappát maga kezelje.

---

## 6. MCP eszközök

Az eszköz gomb azokon a modelleken jelenik meg, amelyek támogatják az eszköz hívásokat. Ha az **Automatic tool scope** (Automatikus eszközhatókör) be van kapcsolva, egy gyors sáv sorakozik mellette minden engedélyezett szolgáltatással. Válasszon ki egy szolgáltatást a eszközeinek megnyitásához, majd kapcsolja be (piros LED) vagy ki (szürke LED) az egyes eszközöket a következő kéréshez. Csak a kiválasztott eszközök kerülnek küldésre a modellnek, ami kicsiben tartja az eszköz definíciókat.

<img src="../tools/tool-connect.jpg" width="35%" alt="Chat eszköz gomb MCP eszközök csatlakoztatásához">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Gyors eszköz sáv az üzenetdoboz alatt szolgáltatás LED-ekkel és egy eszköz legördítővel">

- **[MCP tool handling](mcp-tools.md)**: kapcsolók, állapot, és globális irányelv
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: a gyors sáv részletesen
- **[Local SearXNG setup](tool-setup.md)**
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**

---

## 7. Keresés és címkék

A chat lapok feletti keresősáv az aktív lapot keresi. A **Word search** (Szavas keresés) a begépelt szövegre illeszkedik. A **Semantic search** (Szemantikus keresés) a válaszcímkék jelentésére illeszkedik.

<img src="../chat/searchbar.jpg" width="90%" alt="Keresősáv szemantikus keresés kapcsolóval, Body, tags, user, case, és match kapcsolókkal, és találat számlálóval">

### 7.1 Chat keresése

1. Írjon be egy lekérdezést, és válassza a **Search** (Keresés) gombot, vagy nyomja meg az `Enter`-t. A keresés nem fut begépelés közben.
2. Mozogjon a találatok között a **▲** és **▼** gombokkal (megmutatják a pozíciót, például 3/5), vagy az `Enter` és `Shift+Enter` billentyűkkel.
3. Nyomja meg az `Escape`-t, vagy törölje a mezőt a teljes chat visszaállításához. Amíg a keresés aktív, a találat nélküli felhasználó/asszisztens párok rejtve vannak.

Szavas keresés szintaxis: az egyszerű kifejezéseknek mind meg kell egyezniük (AND), a `-kifejezés` kizár, a `"kifejezés"` pontos egyezést jelent. A találatok ki vannak emelve. A keresés nem érhető el, ha a lekérdezés üres, vagy ha a **Body** (Törzs), **#Tags** (#Címkék), és **User** (Felhasználó) kapcsolók mindegyike ki van kapcsolva.

| Vezérlő | Hatás |
| --- | --- |
| **Semantic search** (Szemantikus keresés) kapcsoló | Be: a címkék jelentése szerint talál válaszhelyeket. Ki: szavas keresés. Letiltva, ha az aktív chatnek nincs tag embedding-je. Ha léteznek embedding-ek, az utolsó állapot visszaáll. |
| **Body** (Törzs) | Az asszisztens válaszok szövegét keresi. |
| **#Tags** (#Címkék) | A mentett válaszcímkéket keresi. Letiltva, ha az aktív chatnek nincs mentett címkéje. Ha léteznek címkék, az utolsó állapot visszaáll. |
| **User** (Felhasználó) | A saját üzeneteit is beleérti (csak szavakat és kifejezéseket). |
| **C. Sens.** (Nagy/kis) | Kis-/nagyérzékeny egyezés. |
| **Match** (Egyezés) | Szóhatárolt egyezés. |
| **▲ ▼** és számláló | Előző vagy következő találat, és a pozíció az összes találaton belül. |
| Fogaskerék gomb | Megnyitja a **Tag and search settings** (Címke és keresési beállítások) panelt (7.2). |

A szemantikus keresés a lekérdezést hasonlítja össze minden asszisztens válasz címkéivel, így egy válasz eltérő szavakkal is egyezhet. Csak a címkéket keresi. A használható embedding nélküli válaszok figyelmeztetést váltanak ki (például "Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used") és a szavas kereséssel kerülnek keresésre. Generáljon címkéket, vagy regenerálja az embedding-et (7.3), hogy azokat beleértse.

<img src="../chat/search-results.jpg" width="90%" alt="Keresési találatok nem egyező üzenetpárok elrejtésével és találat számlálóval">

### 7.2 Címke és keresési beállítások

A keresősáv jobb oldalán lévő fogaskerék gomb megnyitja a **Tag and search settings** (Címke és keresési beállítások) panelt. A **Save settings** (Beállítások mentése) elmenti, és bezárja a párbeszédpanelt.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Címke és keresési beállítások párbeszédpanel címke generálási és embedding opciókkal">

A szemantikus keresés beállításához:

1. Kapcsolja be az **Auto-generate tags** (Címkék automatikus generálása) lehetőséget, és válasszon egy **Tag model** (Címke modellt).
2. Kapcsolja be az **Enable embeddings** (Embedding-ek engedélyezése) lehetőséget, és válasszon egy **Embedding model** (Embedding modellt).
3. Válassza a **Save settings** (Beállítások mentése) gombot.

Az új válaszok automatikusan kapnak címkéket és embedding-eket. A meglévő válaszok a címke ikonnál kapják meg őket (7.3).

**Címke generálás**

| Beállítás | Hatás |
| --- | --- |
| **Auto-generate tags** (Címkék automatikus generálása) | Címkéket hoz létre minden új asszisztens válasz után. Címke modellt igényel. Ki: a címkék csak igény szerint jönnek létre (7.3). |
| **Tag model** (Címke modell) | A modell, amely a címkéket írja. A listán szereplő bármely chat modell működik, és egy kicsi, gyors is elegendő. |
| **Set tag generation parameters** (Címke generálási paraméterek beállítása) | Paraméterek csak a címke generáláshoz. A llama.cpp az összes paramétert listázza, amit a szerver jelent, más szolgáltatók a temperature, top p, top k, min p, és max tokens értékeket mutatják. A címke generálás reasoning, streaming, vagy MCP eszközök nélkül fut, és prompt gyorsítótárazással. |
| **Tag generation prompt** (Címke generálási prompt) | Utasítások, amelyeket a címke modellnek küldünk. Az alapértelmezett 3 és 30 között, tömör, normalizált kulcsszót kér `kulcsszó1; kulcsszó2; kulcsszó3;` formátumban. |

**Embedding-ek és szemantikus keresés**

| Beállítás | Hatás |
| --- | --- |
| **Enable embeddings** (Embedding-ek engedélyezése) | Embedding-eket generál és tárol a válaszcímkékhez. Kikapcsolva marad, amíg egy embedding modellt ki nem választ. |
| **Embedding model** (Embedding modell) | Az `embedding/` mappában lévő modelleket listázza. A mappát maga kezeli. Egy kis modell, mint a Qwen3-Embedding-0.6B jól működik. |
| **Similarity threshold** (Hasonlósági küszöb) | Minimális pontszám (0 és 1 között) egy szemantikus egyezéshez. Magasabb értékek kevesebb, de közelebbi találatot adnak. |
| **Max semantic results** (Max. szemantikus találatok) | Szemantikus egyezések korlátja (1 és 100 között). |
| **Normalize embeddings** (Embedding-ek normalizálása) | Vektorokat normalizálja az összehasonlítás előtt. |

### 7.3 Válaszcímkék

Az asszisztens válaszok egy **#** tag ikont mutatnak az előzmény hüvelykujjai mellett. Az ikon a válasz címkéinek és embedding-jének állapotával változik.

- **Bal kattintás** címkéket generál a válaszhoz. Egy pörgettyű jelenik meg, amíg dolgozik.
- **Jobb kattintás** megnyitja a **Response tags** (Válaszcímkék) panelt:

| Művelet | Hatás |
| --- | --- |
| Címkelista | A címkék kézi szerkesztése. |
| **Generate tags** (Címkék generálása) | Csak előnézetként mutat új címkéket. |
| **Save tags** (Címkék mentése) | Elmenti őket, bezárja a párbeszédpanelt, és ha az embedding-ek engedélyezve vannak, létrehozza az embedding-et. |
| **Regenerate embedding** (Embedding regenerálása) | Az embeddinget újraépíti a mentett címkékből a jelenlegi embedding beállításokkal. Mentett címkéket igényel. |
| **Delete tags** (Címkék törlése) | Eltávolítja a címkéket és az embedding-et. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Válaszcímkék párbeszédpanel címkelistával, és Generate tags, Regenerate embedding, Save tags, Delete tags gombokkal">

A címkék normalizált kulcsszavak, pontosvesszővel és szóközzel elválasztva, például `python; async-io; error-handling;`. A mentett címkék mindkét keresést szolgálják: az embedding-jeik a szemantikus keresést hajtják, a címke szövege pedig kulcsszavas kereséssel kereshető, ha a **#Tags** be van kapcsolva (7.1).

---

## 8. Hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| A kontextusmérőnek nincs maximuma | A kontextusméret ismeretlen. Nyissa meg egyszer a helyi modell paraméter modálját a beolvasásához. A hosztolt modellek nem jelenthetnek ilyet. |
| MTP jelenik meg egy nem-MTP llama.cpp preset indítása után | A llama.cpp router automatikusan felfedezhet egy `mtp-*.gguf` sidecar fájlt a fő modell mellett. Vigye a sidecar fájlt egy külön könyvtárba, hivatkozzon rá csak az MTP presetből, és indítsa újra a llama.cpp-t. A CairnMarkban törölje a modell mentett helyi paraméteradatait, és nyissa meg újra a **Set more parameters** (További paraméterek beállítása) lehetőséget az észlelés frissítéséhez. |
| A spekulatív támogatás hiányzik, vagy régi típust mutat | Az észlelés gyorsítótárazva van az első ellenőrzés után, beleértve a nem támogatott eredményt is. Használja a **Delete from local DB** (Törlés a helyi DB-ből) lehetőséget a **Set more parameters** (További paraméterek beállítása) panelon, majd nyissa meg újra, amíg a szándékos llama.cpp preset aktív. |
| A média átalakítás sikertelen | Ellenőrizze, hogy az `ffmpeg` elérhető-e a terminálban, amely elindította a CairnMarkot. Próbálja újra kisebb fájllal vagy alacsonyabb video FPS-sel. |
| Az importált chat elutasításra kerül | Importáljon egy CairnMark által exportált JSON fájlt. Az érvénytelen vagy túl nagy tartalmat elutasítja, és a jelenlegi beszélgetés változatlan marad. |
| A **Semantic search** (Szemantikus keresés) kapcsoló letiltva | Az aktív chatnek nincs tag embedding-je. Engedélyezze az embedding-eket (7.2), és generáljon címkéket (7.3). |
| A **#Tags** (#Címkék) kapcsoló letiltva | Az aktív chatnek nincs mentett címkéje. Generáljon és mentse címkéket (7.3). |
| A szemantikus keresés kihagy egyes válaszokat | Ezeknek a válaszoknak nincs használható embedding-jük, és a szavas kereséssel kerülnek keresésre. Generáljon címkéket, vagy regenerálja az embedding-et (7.3). |