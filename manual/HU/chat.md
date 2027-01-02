# Csevegő munkaterület

---

| <a href="../chat.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/chat.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/chat.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/chat.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/chat.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/chat.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/chat.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/chat.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/chat.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="chat.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

A Home (kezdő) oldal a csevegő munkaterület. Tartalmazza a modellválasztót, a rendszerpromptot, a generálásvezérlőket, a csatolmányokat, a csevegőfüleket, a mentett beszélgetéseket, a keresést és az MCP-eszközöket.

<img src="../chat/chat-main.jpg" width="82%" alt="A CairnMark Home oldala a csevegő munkaterülettel, a modellválasztóval és az összeállítóval">

## Tartalom

1. [Első lépések](#1-getting-started)
2. [Generálásvezérlők](#2-generation-controls)
3. [Beszélgetések](#3-conversations)
4. [Válaszok](#4-replies)
5. [Csatolmányok](#5-attachments)
6. [MCP-eszközök](#6-mcp-tools)
7. [Keresés és címkék](#7-search-and-tags)
8. [Hibaelhárítás](#8-troubleshooting)

**Gyors kereső**

| Téma | Részleg |
| --- | --- |
| Modellkiválasztás képesség, sebesség vagy minőség szerint | [1.2](#12-model-list-filters) |
| LoRA-adapterek | [1.4](#14-lora-adapters-llamacpp) |
| Spekulatív dekódolás | [1.5](#15-speculative-decoding-llamacpp) |
| A kontextusméret korlátozása | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Fülekenkénti külön beállítások | [3.2](#32-per-tab-setup) |
| Modellek összehasonlítása egyetlen prompttal | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Válasz fenyegetésérzékelés | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Régi üzenetek megtalálása | [7](#7-search-and-tags) |
| Csevegések mentése és átvitele | [3.6](#36-save-load-import-and-export) |
| Szöveg/Markdown-csatolmány nyelvhelyesség-ellenőrzése | [5.2](#52-grammar-check-languagetool) |
| A modellnek nyújtott eszközök korlátozása | [6](#6-mcp-tools) |

---

## 1. Első lépések

### 1.1 Első üzenet

Az üzenethez engedélyezett modell szükséges. A szolgáltatókat és modelleket a **[Setup models](model-setup.md)** oldalon lehet engedélyezni. A modellt a **Active model for the chat** beállításnál lehet kiválasztani. A rendszerprompt és a generálási beállítások opcionálisak. A **Send** gomb beküldi az üzenetet.

Minden asszisztens-buborék megjeleníti a szolgáltatót, a modellt, a válaszidőt, a tokenszámokat és a kérés törzsét (**Show API request body**). A **Use this model** újra kiválasztja a buborék modelljét, ha az továbbra is elérhető.

<img src="../chat/dialog-01.jpg" width="82%" alt="Csevegőbeszélgetés az asszisztens válasz részleteivel">

### 1.2 Modelllista-szűrők

A választó feletti szolgáltatógombok a listát egyetlen szolgáltatóra szűkítik. A lenti ikonok sor capability, speed és quality szerint szűrnek. Az ikon zölddé válik, amikor a szűrő be van kapcsolva, és szürkévé, amikor ki van kapcsolva.

| Szűrő | Szintek | Logika |
| --- | --- | --- |
| Képesség | image, video, audio, tools, reasoning, speculative decoding | **ÉS**: image + speculative decoding csak azokat a modelleket listázza, amelyek mindkettővel rendelkeznek |
| Sebesség | öt szint (4.5) | **VAGY**: nincs kiválasztás, vagy az mind az öt ki van jelölve, kikapcsolja a szűrőt |
| Minőség | mosolygós arc 4 felett, semleges arc 3 és 4 között, szomorú arc 3 alatt (4.6) | **VAGY**: bármely ikon be van kapcsolva, a minőségérték nélküli modellek rejtve maradnak. Mind a három ikon minden, minőségértékkel rendelkező modellt listáz. Nincs kiválasztás, kikapcsolja a szűrőt |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Modelllista szolgáltató, képesség, sebesség és minőség ikonok szerinti szűrése">

A szolgáltató, a képesség, a sebesség, a minőség és a név szerinti keresés **ÉS** kapcsolattal kombinálódik. Az eredmény lehet üres.

### 1.3 Mentett beállítás

A **Save setup** elmenti a kiválasztott modellt, a rendszerpromptot, a temperature, top p, top k, min p, seed és a legutóbbi üzenetek korlátjának értékét. A modellhez tartozó további paraméterek nincsenek benne.

<img src="../chat/chat-setup.jpg" width="30%" alt="Save setup gomb és a mentett \&#363;rlapértékek">

### 1.4 LoRA-adapterek (llama.cpp)

A modellválasztó alatti **LoRA setup** a kiválasztott llama.cpp modell LoRA-adaptereit kezeli.

<img src="../chat/chat-lora.jpg" width="40%" alt="Csevegővezérlők: streaming, reasoning, context és compaction beállítások">

| Művelet | Viselkedés |
| --- | --- |
| Open | Ellenőrzi, hogy a modell biztosít-e LoRA-adatot. LoRA-adat nélkül a modál hibaüzenetet jelenít meg. |
| Load | Alkalmazza a modell mentett LoRA-beállításait. Mentett beállítás nélkül a llama.cpp-ben jelenleg betöltött adapterek listázódnak. |
| Reload LoRA list | Újra beolvassa az adapterlistát a llama.cpp-ből, és kicseréli a modálban szereplő listát. |
| Adapter sora | Be/Ki kapcsoló és `scale` (lépés `0.1`). A Ki a scale-t `0`-ra állítja és letiltja a mezőt. A Be alapértelmezés szerint a `1` scale értékkel engedi engedélyezi a mezőt. |
| Save LoRA setting | Elmenti a kapcsolókat és a scale-értékeket modellenként. |

A csevegési kérés akkor tartalmazza a LoRA-beállításokat, ha a modellnél a LoRA engedélyezve van és léteznek mentett beállítások. Az engedélyezett adapterek a mentett scale-értéküket használják, a letiltottak a `0`-t.

A válasz a kérés-törzs ikonja mellett LoRA-ikonot mutat, ha a használt scale-értékek közül bármelyik `0` felett van. Az eszköztipp a neveket és a scale-értékeket sorolja fel. A LoRA setup keret ugyanazt az ikont mutatja, ha léteznek mentett beállítások.

### 1.5 Spekulatív dekódolás (llama.cpp)

A spekulatív dekódolás felgyorsítja a generálást. Egy draft-mechanizmus több tokent javasol, a fő modell pedig az elfogadottakat tartja meg. A CairnMark felismeri a konfigurált **MTP**-t (az integrált MTP-t is), a **DFlash/DFlash2**-t, az **EAGLE-3**-at, a **DSpark**-ot, a **LiLiCorr**-t és az **n-gram** spekulációt. Minden mechanizmus egyetlen képességikonhoz tartozik. Az eszköztooltip a felismert mechanizmus nevét írja ki.

A helyi llama.cpp modellnél a **Set more parameters** megnyitása felderíti és elmenti a spekulatív dekódolás támogatását. A mentett eredmény, beleértve az „unsupported” értéket is, a későbbi megnyitásoknál újra felhasználásra kerül. A llama.cpp indítási konfigurációjának megváltoztatása után a **Delete from local DB**, majd a modál újbóli megnyitása ismételi a felderítést.

<img src="../chat/model-params.jpg" width="80%" alt="Csevegővezérlők: streaming, reasoning, context és compaction beállítások">

Az ikon a támogatott modellek mellett, az **Additional model parameters** fejlécben, valamint a csevegő modellválasztója alatti szűrőként jelenik meg. A szűrő csak a felderített támogatással rendelkező modelleket listázza. Az ikon azt jelzi, hogy a betöltött modell spekulációra van konfigurálva. Nem jelzi, hogy egy adott válasz draft-tokeneket fogadott-e el.

Az asszisztens-buborék akkor mutatja az ikont, ha a válasza spekulációt használt. Az eszköztooltip a mechanizmus nevét és a llama.cpp által jelentett részleteket adja: a draftolt tokenek számát, az elfogadott tokenek számát és az elfogadási arányt.

Egyes draft-modellek csak meghatározott alapmodellel vagy LoRA-val működnek. Csak a dokumentált kombinációk kompatibilisek. A párosított LoRA-t és MTP-t ugyanabban a llama.cpp presetben tölti be, a javasolt LoRA-scale értékkel. A draft-modell a modellpéldány indulásakor rögzül. A LoRA-scale-értékek kérésenként változhatnak.

A llama.cpp automatikusan fel tudja venni a fő modell mellett tárolt `mtp-*.gguf` sidecar fájlt, akkor is, ha az aktív preset nem hivatkozik rá. A külön spekulatív és nem spekulatív konfigurációkhoz a sidecar fájlokat a fő modell könyvtáron kívül kell tárolni, és csak a spekulatív presetből kell hivatkozni rájuk. A spekulációt egyetlen kérésre nem lehet megbízhatóan kikapcsolni. A garantáltan nem spekulatív futáshoz olyan llama.cpp konfiguráció szükséges, amely a draft-mechanizmus nélkül indul.

### 1.6 Kontextus és paraméterek llama.cpp presetenként

Egy llama.cpp modell kontextusmérete az aktív indítási presettől (memory, GPU, cache vagy spekulatív beállítások) függ. A CairnMark a kontextust és a modellparamétereket presetenként külön menti.

A **Set more parameters** beolvassa és elmenti a kiválasztott helyi modell aktuális kontextusméretét és paramétereit. A modellcímke az aktív presetre mentett kontextust mutatja. A preset azonosítója melletti info ikon a preset részleteit jeleníti meg.

Különböző preset esetében a beállítás eltérőnek minősül. A kontextusmérő ekkor ismeretlen kontextust mutat, és a **Set more parameters** jelzője pirosra válik, amíg a paramétereket arra a presetre újra be nem olvassa.

A csevegő modelllistájában a piros pont és a meleg háttér azokat a modelleket jelöli, amelyek paraméterei az aktuális presetre nincsenek beolvasva. A jelölés az beolvasás után eltűnik.

A llama.cpp által az aktuális presettel be nem tölthető modell a modelllistában nem elérhetőként van jelölve. A modell melletti kis feloldó gomb törli a jelölést. Ezután a paraméterek újra beolvassra kerülnek.

---

## 2. Generálásvezérlők

<img src="../chat/chat-controls.jpg" width="80%" alt="Csevegővezérlők: streaming, reasoning, context és compaction beállítások">

### 2.1 Streaming, cache, weights, threat detection és abort

| Vezérlő | Hatás |
| --- | --- |
| **Stream responses** | A választ Markdownként jeleníti meg, miközben az keletkezik. Kikapcsolva egy töltési buborék mutatja a karakterek előrehaladását. Elküldéskor mentődik. |
| **Cache** | Promptgyorsítótárazás. Bekapcsolva: a beszélgetés változatlan eleme újra felhasználásra kerül, így a folytatások általában gyorsabban indulnak. Kikapcsolva: minden kérés a nulláról feldolgozásra kerül, ami összemérhető időket ad. |
| **Weights** | Az aktuális kérést és az újabb kontextust helyezi előtérbe a régebbi fordulatokhoz képest. Több felhasználói kéréssel rendelkező csevegéseknél releváns. Kikapcsolva (alapértelmezett): a történet súlyozás nélkül kerül elküldésre. A globális beállítás elküldéskor mentődik. |
| **Thr. Det.** | Fenyegetés- és rejtett kártyázás-érzékelés a modellválaszokhoz. Alapértelmezetten be van kapcsolva. Kikapcsolva szűretlen válaszok adódnak, például biztonsági kutatáshoz. |
| **Abort** | Leállítja az aktív kérést, és eltávolítja a váratlanul maradt utolsó üzenetet. A befejeződött asszisztens-üzenetek megmaradnak. |

A piros **Thr. Det.** kapcsoló a **Cache** mellett helyezkedik el, a többi vezérlőtől függőleges vonal választja el. A beállítása modellenként mentődik a **Send** gombbal. A kapcsoló elküldés nélküli megváltoztatása nem mentődik. Egy másik modell kiválasztása annak mentett beállítását tölti be, vagy **On**, ha nincs ilyen.

A mentett beállítás a modellre az egész CairnMarkban érvényes: csevegés, benchmark-készítés, benchmark-futtatás és egyéb modellválasz-munkafolyamatok esetén. A kapcsoló nélküli oldalakon a modellválasztó közelében pajzs-jelvény jelenik meg. A bejelölt pajzs azt jelenti, hogy az érzékelés be van kapcsolva, az áthúzott pajzs pedig azt, hogy ki van kapcsolva. Az érzékelés csökkenti a gyanús tartalommal járó kockázatot. Nem azonosítja minden kártékony választ.

### 2.2 Reasoning

A reasoning effortot támogató llama.cpp modellek esetén a **Stream responses** mellett **Reasoning** kapcsoló jelenik meg. Bekapcsolva: a modell által ajánlott szint (például **low**, **medium**, **xhigh**) választható. Kikapcsolva: a gondolkodás letiltásra kerül a kérésre. A kapcsoló minden oldal újratöltése után ki van kapcsolva.

A reasoning effort a rejtett gondolkodást irányítja. A válasz hossza a maximum-token paraméterrel korlátozható.

### 2.3 Context és compaction

A kontextusmérő a bemeneti és kimeneti tokeneket becsüli a modell kontextusméretéhez képest. Helyi llama.cpp modell esetén a méret indítási presetenként van mentve (1.6).

- A **Prev. messages** a megadott számú legutóbbi felhasználó/asszisztens párt tartja meg. A **Send all previous** eltávolítja a korlátot.
- A **Compact** a modellel összefoglalja a beszélgetést. Az összefoglalás lesz az új kiindulópont. Az automatikus compaction a kiválasztott százalékban fut, ha a kontextusméret ismert. A promptok a `System-prompts/compress_system.md` és a `compress_user.md` fájlokban szerkeszthetők.
- Az összefoglaló buborékon lévő kukás ikon törli az összefoglalót. A korábbi üzenetek ismét aktív kontextussá válnak, és mindkét mérő az aktuális **Prev. messages** értékkel újra kiszámításra kerül.

---

## 3. Beszélgetések

### 3.1 Csevegőfülek

Minden fül egy önálló beszélgetés a saját üzeneteivel, kontextusmérőjével és csatolmánylistájával.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Csevegőfülek a beszélgetés felett a fül hozzáadásának gombjával">

- A **+** egy üres fület hoz létre (`Chat 1`, `Chat 2`, …). Legfeljebb 10 fül lehet megnyitva.
- A cím duplakattintása átnevezi a fület. Az `Enter` vagy egy kattintás máshová menti.
- A fülek és a beszélgetéseik az újratöltés után is megmaradnak. Az üzenet nélküli fül eldobásra kerül. Ha egyik fülön sincs üzenet, egy üres fül jelenik meg.
- Az első fül nem zárható be. A többi fülön a **×** törli a fület és az üzeneteit. A **Clear chat** ugyanezt teszi az aktív füllel.

A keresés (7), a csatolmányok harmonika (5.3), a kontextusértékek és a mentett csevegés műveletek (3.6) az aktív fülre vonatkoznak.

### 3.2 Fülre vonatkozó beállítás

A fül fejlécének bal oldalán lévő fogaskerék-ikon a **[tab name] tab related settings** menüpontot nyitja.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Felhasználói üzenet Copy, Re-use és Answer again ikonokkal">

- **Enable tab setup:** bekapcsolva a fül a saját beállítását használja. Kikapcsolva a fül a jobb oldalsáv **Chat setup** globális beállítását használja.
- A fülbeállítás tartalmazza a modellt, a LoRA-t (be/ki és scale, a modell mentett LoRA-beállításaiból), a rendszerpromptot, a generálási paramétereket és a további modellparamétereket.
- A **Prev. messages** / **Send all previous messages** felülírja a fülre a globális történetbeállítást. A globális történetvezérlők zárolva vannak, amíg a fülbeállítás be van kapcsolva. A kontextus számláló a fül értékét használja.
- A **Generation parameters** alatti **Weights** felülírja a globális **Weights** kapcsolót, amíg a fülbeállítás engedélyezve van.
- A **Set more parameters** a globálisan mentett modellparaméterekből indul. A **Set** a fülre jellemző értékeket menti, az **Unset** törli őket. A globális paraméterek változatlanok maradnak.
- A **Save setup** a beállítást a füllel tárolja. A fül törlése a beállítását is törli.

### 3.3 Üzenetműveletek

A felhasználói üzeneteknek öt ikonja van:

- A **Copy** a szöveget a vágólapra helyezi.
- A **Re-use** az üzenetet az üzenetdobozba visszatéti szerkesztés és újbóli elküldés céljából.
- Az **Answer again** az üzenetet az aktuális modellel és beállításokkal újra elküldi, és a választ válaszfülként adja hozzá (3.4).
- Az **Edit** a kérés szövegét beágyazott szerkesztőben nyitja meg. A **Resend** a szerkesztett szöveget az aktuális modellel és beállításokkal elküldi, és kicseréli az adott kérés aktív válaszát. A **Cancel** anélkül zárja be a szerkesztőt, hogy a kérést vagy a választ módosítaná. Ha a szerkesztett kérésre nincs válasz, az eredeti kérés változatlan marad.
- A **Delete** eltávolítja a kérést és az összes kapcsolódó asszisztens-választ a csevegésből. Ha a kérésnek több válaszfüle van, azok együtt kerülnek eltávolításra. A kérés törlése a **Saved conversations** kiválasztását is az alapértelmezett értékre állítja vissza.

<img src="../chat/chat-icons.jpg" width="90%" alt="Felhasználói üzenet Copy, Re-use és Answer again ikonokkal">

Az **Answer again** fölé vitve mutatja a kontextust. Mindkét mérő annak a kérésnek az értékeit mutatná, amely el lenne küldve: az adott üzenet előtti történet, a legutóbbi compaction-összefoglaló, a **Prev. messages** (2.3), nincs 👎 pár (3.5), nincsenek ki nem választott válaszfülek. A mutató elmozdítása helyreállítja az aktuális értékeket.

Szerkesztett kérés újbóli elküldésekor a válasz az aktív válaszban frissül, és a **Saved conversations** kiválasztása visszatér az alapértelmezett értékhez.

Az asszisztens-buborékoknak **Raw** (formázatlan válasz) és **Copy** gombja van.

Az üzenetdoboz felett felsorolt gyorsbillentyűk: az `Enter` elküld, a `Shift+Enter` új sort ad, a `↑` az utolsó üzenetet szerkeszti.

### 3.4 Válaszfülek

Minden **Answer again** üzenet alá egy **Response n** fület ad, kérésenként legfeljebb 1-et.

<img src="../chat/chat-responses.jpg" width="90%" alt="Válaszfülek egy felhasználói üzenet alatt">

- Egy fülre kattintva a válasz vált. Az eszköztooltip a modellt nevezi meg.
- Az utoljára kattintott fül a kérés alapértelmezett értéke, és az újratöltés után is aktív marad.
- A későbbi kérés csak minden korábbi üzenet alapértelmezett válaszát küldi el (az elsőt, ha nem választottak másikat), a **Prev. messages** korláton belül (2.3).
- Ha több válasz van, minden válasz-buborék jobb felső sarkában egy kis kukás ikon jelenik meg. Csak azt a választ törli. Ha a törlés után egy válasz marad, a megmaradt válasz megmarad, és a törlésikonja rejtve van; az utolsó megmaradt választ csak a felhasználói kérés törlésikonjával lehet eltávolítani.
- Az **Answer again** újra felhasználja az eredeti csatolmányokat, és eldobja azokat a típusokat (image, audio, video), amelyeket a kiválasztott modell nem kezel.

### 3.5 Történet-visszajelzés

Minden asszisztens-válasznak két hüvelykujj-ikonja van az alsó sor jobb végén, a **#** címkéikon mellett (7.3):

- **👍 Use in history** (alapértelmezett) a választ a történetben és a kontextus-számításban tartja.
- **👎 Exclude from history** eltávolítja a választ és a felhasználói üzenetét a modellnek elküldött történetből, valamint a kontextusmérőkből.

<img src="../chat/chat-history.jpg" width="90%" alt="Sor egy válasz alatt Raw, Copy, értékelőcsillagokkal és történet-hüvelykujjakkal">

A hüvelykujj bármikor megváltoztatható. Az aktív hüvelykujj kék, az inaktív szürke. A mérők azonnal frissülnek.

### 3.6 Mentés, betöltés, import és export

Minden művelet az aktív fülre vonatkozik.

| Művelet | Hatás |
| --- | --- |
| **Save chat** | Elment egy nevezett másolatot. A fül címe az alapértelmezett név. |
| **Load** | A kiválasztott mentett csevegést a fülbe helyezi, és átnevezi a fület. |
| **Replace** | Felülírja a kiválasztott mentett csevegést a fül beszélgetésével. |
| **Delete** | Eltávolítja a kiválasztott mentett csevegést, és kitisztítja a fület. |
| **Export** | Importra alkalmas JSON fájlt ír az `Exported-chat/` mappába. |
| **Import** | Ellenőrzi az exportált fájlt, majd kicseréli a fül történetét. |

A hiba-buborékok, a link képernyőképek (4.8) és a dokumentumkártyák (4.9) az újratöltés, betöltés, export és import után is megmaradnak.

Az `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` fájl példaként szolgál a **Import** művelethez.

<img src="../chat/chat-controls.jpg" width="70%" alt="Save chat, Load, Replace, Delete, Export és Import gombok">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Mentett csevegés kiválasztása és import vagy export párbeszédpanel">

---

## 4. Válaszok

### 4.1 Code, HTML és SVG

A válaszok Markdownként jelennek meg, szintaxiskiemelt kódblokkokkal.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Kódblokk fejléc nyelvi címkével, Copy, Save és harmonika nyíllal">

| Blokk | Vezérlő | Hatás |
| --- | --- | --- |
| Összes kód | **Copy** | A kódot másolja. |
| Összes kód | **Save** | Megnyitja a rendszer mentési párbeszédpaneljét, és csak a kódot tárolja, a nyelvnek megfelelő kiterjesztéssel. |
| Összes kód | Harmonika nyíl | Összecsukja vagy kinyitja a forrást. A blokkok 400 px-nél összecsukva indulnak, függőleges görgetősávval. |
| HTML | **Show** / **Code** | Szűrt előnézet és forrás között vált, sandboxolt keretben. |
| HTML | Földgömb ikon | A nyers HTML-t új böngészőfülben nyitja meg. |
| HTML | Kép ikon (**Preview HTML**) | Lebegő előnézetben mutatja az egész oldalt, ha fölé viszik a mutatót. Egy kattintás a JPEG-képhez megnyitja a mentési párbeszédpaneljét. |
| SVG (` ```svg `) | **Show** / **Code** | A megjelenített vektoros kép és a forrás között vált. |

A megjelenített HTML- vagy SVG-előnézet a teljes magasságát megtartja. A harmonika nyíl addig letiltott, amíg a **Code** ismét meg nem jelenik.

<img src="../chat/html-preview.jpg" width="90%" alt="HTML kódblokk Show, Save, Copy, open-in-new-tab és Preview HTML vezérlőkkel, valamint lebegő oldal-előnézettel">

<img src="../chat/chat-code02.jpg" width="90%" alt="HTML-válasz megjelenített előnézetként a csevegés-buborékban">

<img src="../chat/chat-code01.jpg" width="90%" alt="HTML-válasz kiemelt forráskódként a csevegés-buborékban">

### 4.2 Táblázat export

A megjelenített Markdown-táblázatok export-lábészt tartalmaznak. Minden ikon csak azt a táblázatot exportálja:

| Ikon | Kimenet |
| --- | --- |
| **PDF** | A4 álló PDF |
| **DOC** | Word-kompatibilis RTF (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Markdown-táblázat (`.md`) |

Minden ikon megnyitja a standard mentési párbeszédpaneljét, vagy böngészős letöltést, ha a párbeszédpanel nem érhető el. A PDF-exporthoz az `fpdf2` Python csomag szükséges.

### 4.3 Válasz export

Az asszisztens-válasz lábrésze négy export ikont tartalmaz, a **Use history** / **Exclude history** bal oldalán:

| Ikon | Kimenet |
| --- | --- |
| **TXT** | Egyszerű, olvasható szöveg (`.txt`, a jelölés eltávolítva) |
| **MD** | Eredeti Markdown (`.md`) |
| **PDF** | A4 álló PDF (`.pdf`) |
| **RTF** | Word-kompatibilis RTF (`.rtf`) |

Minden ikon megnyitja a standard mentési párbeszédpaneljét, vagy böngészős letöltést, ha a párbeszédpanel nem érhető el. A fájlnév az aktív csevegőfül neve. A PDF- és RTF-export a címsorakat, listákat, idézeteket és kódblokkokat Markdown/HTML-címkék nélkül tartja meg. A PDF-exporthoz az `fpdf2` Python csomag szükséges.

### 4.4 Válasz részletei

- Egy sikertelen kérés piros hiba-buborékot ad hozzá, ugyanazokkal a részletekkel, mint egy sikeres válasz: szolgáltató, modell, rendszerprompt, kérés törzse, idő.
- A **Show API request body** melletti eszközikon azokat a válaszokat jelöli, amelyek MCP-eszközöket használtak. Az eszköztípus a `provider::tool` alakban sorolja fel a hívott eszközöket.
- A spekulatív dekódolás ikonja azokat a válaszokat jelöli, amelyek támogatott draft-mechanizmust használtak. Az eszköz a típusát, valamint a draftolt-token, elfogadott-token és elfogadási részleteket mutatja.

A buborék fejlécében két vékony vonal jelenik meg:

- **Felső vonal:** a kérés bemeneti + kimeneti tokenjei a modell maximális kontextusméretéhez képest. A szín zöldtől kéken és narancson át pirosig halad, ahogy a vonal kitöltődik.
- **Alsó vonal:** a válasz sebessége a modell szokásos sebességéhez képest (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Asszisztens-buborék fejléc kontextus- és sebességmérő vonalakkal, valamint eszközzel">

Minden vonalon az eszköztooltip pontos értékeket ad. A kontextus-vonal szürke, ha a kontextusméret ismeretlen. A **Set more parameters** a méretet helyi modellből olvassa be.

### 4.5 Sebesség

A sebesség másodpercenkénti kimeneti token. A sikertelen válaszok, a 30 kimeneti token alatti válaszok és az MCP-eszközöket használó válaszok nincs figyelembe véve.

**Modell-sebességmérő.** A modell neve mellett sebességmérő jelenik meg az asszisztens-buborékokban és a modell-legördítőmenükben.

- Modell-sebesség = teljes kimeneti token / teljes válaszidő.
- Egy modell 1000 teljes kimeneti tokentől minősül jogosultnak. A szintek akkor jelennek meg, ha legalább három modell jogosult. Előtte az eszköztooltip csak a tokens/s értéket mutatja.
- A szint a modellt a jogosult modellek medián sebességéhez képest hasonlítja össze:

| Szint | Sebesség a mediánhoz képest |
| --- | --- |
| Nagyon gyors | 2.0× vagy annál több |
| Gyors | 1.3× és 2.0× között |
| Átlagos | 0.77× és 1.3× között |
| Lassú | 0.5× és 0.77× között |
| Nagyon lassú | 0.5× alatt |

Az eszköztooltip a tokens/s értéket, a mediánhoz viszonyított arányt és a válaszok számát mutatja. A szintek eltolódnak, amíg több válasz nincs mérve. A modelllista sebességszűrője (1.2) ezeket a szinteket használja.

<img src="../chat/speedomaters.jpg" width="50%" alt="Sebességmérő ikonok a relatív modell-sebességi szinteket mutatva">

**Válasz-sebességvonal.** Az alsó fejléc-vonal egy választ hasonlít össze a modell szokásos sebességével (a modell összesítése a válasz nélkül):

| Válasz-sebesség a szokásoshoz képest | Vonal kitöltöttsége |
| --- | --- |
| 0.25× | üres |
| 0.5× | 25% |
| 1× | 50% |
| 2× | 75% |
| 4× vagy több | 100% |

Ha a modellnek a válasz nélkül 1000 kimeneti tokennél kevesebb van, a jogosult modellek mediánja a referencia. Az eszköztooltip a tokens/s értéket, az arányt, a referenciát, valamint a válasz tokenjeit és idejét mutatja. Modellváltás után a „Includes model load.” szöveg jelenhet meg.

### 4.6 Modell minősége

Minden asszisztens-válasz, kivéve a sikertelent, ötcsillagos értékeléssel rendelkezik az alsó sorban. A **Raw** és **Copy** bal oldalon, a történet-hüvelykujjak és a **#** címkéikon jobb oldalon van.

- A csillagok szürkék, és hover esetén kékre válnak. Az értékek 0.5-től 5-ig 0.5 lépésekkel haladnak.
- Egy kattintás elmenti az értékelést. Ugyanarra az értékelésre kattintva az törlődik.

<img src="../chat/qualitymeters.jpg" width="50%" alt="Sebességmérő ikonok a relatív modell-sebességi szinteket mutatva">

A modell mellett minőséggyűrű jelenik meg a sebességmérő mellett, amint a modellnek legalább 3 értékelése van. Az arányosan a pontszámhoz igazodik, és a középpontban a kerekített pontszámot mutatja.

- **Pontszám:** súlyozott átlag. Minden modell úgy számít, mintha három extra 3.5-ös értékelése lenne, így egyetlen értékelés nem dönt a legjobb és a legrosszabb között. A valódi értékelések felülírják az extrákat, ahogy azok gyűlnek.
- **Szűrő:** a modelllista három mosolygós arcot használ: 4 felett, 3 és 4 között, 3 alatt (1.2).
- **Összesítések:** az értékelések a modell összesítéseiben megmaradnak egy csevegés törlése után. Egy csevegés importálása nem adja hozzá ismét az értékeléseit.

### 4.7 Képek, hang- és videó a válaszokban

- **Képek:** a közvetlen nyilvános kép-URL-ek előnézetként jelennek meg, és megőrzik a linkjüket (25 MB letöltési korlát). A privát hálózati célpontok, valamint a bejelentkezést, CAPTCHA-t, hotlink-engedélyt vagy lejáró tokent igénylő oldalak linkként maradnak.
- **Hang és videó:** a közvetlen hang-URL-ek kompakt lejátszókká válnak. A támogatott YouTube- és Vimeo-megtekintő URL-ek videójátszókká válnak. A keresőoldalak és a nem támogatott szolgáltatók linkként maradnak.
- **Fordított keresés:** a feltöltött kép-előnézetek **Google Lens**, **TinEye** és **Yandex** lehetőségeket kínálnak. Feltöltött képeknél a CairnMark megnyitja a szolgáltató feltöltési oldalát, és a kép oda kerül elküldésre. Nyilvános külső képeknél a CairnMark a kép URL-jét adja át a szolgáltató-nak.

<img src="../chat/embedd-images.jpg" width="80%" alt="Kép-előnézet egy válaszban letöltés- és fordított-keresés gombokkal">

### 4.8 Weboldal-link képernyőképek

Egy nyilvános HTTP/HTTPS link fölé vitve 320 pixel magas képernyőkép jelenhet meg. A CairnMark válaszanként legfeljebb öt különböző oldalt rögzít. Azokat az oldalakat, amelyek nem HTTP 200-nal válaszolnak, nem biztonságos nyilvános célpontok, vagy túl lassan töltődnek be, kihagyja.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Képernyőkép-előnézet, amely egy weboldal-link fölé vitve jelenik meg">

A csevegés-eszközikon jobb egérgombos kattintása a **Capture webpage preview** be- vagy kikapcsolását, valamint az időtúllépés beállítását (1–30 másodperc, alapértelmezetten bekapcsolva és 2 másodperc) végzi. A párbeszédpanel egyéb lehetőségeit a **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)** leírásban találja.

### 4.9 Generált dokumentumok

Egy MCP-eszköz által a `Generated-documents/` mappában létrehozott dokumentum a válaszban kártyaként jelenik meg a fájlnévvel és letöltési művelettel. A tartalom és a kártyák egy elválasztó felett, a **Raw** és **Copy** alatta jelenik meg.

Egy kártya, vagy a csatolmányok harmonikában (5.3) egy dokumentum fölé vitve legfeljebb 480 × 600 pixel-es lebegő előnézetet nyit. A mutató a panelbe mozgatva görget. Az előnézet bezáródik, ha a mutató elhagyja a nevet és a panelt is.

- **PDF** közvetlenül jelenik meg.
- **DOCX, ODT, text, Markdown, JSON és CSV** egyszerű HTML-ként jelenik meg címsorokkal, szövegformázással, listákkal és táblázatokkal.

Az előnézetek LibreOffice nélkül működnek. A letöltött eredeti pontos oldaltörést, beágyazott médiaeszközöket, fejlettebb stílusokat és régebbi formátumokat, például a `.doc` fájlokat biztosítja.

---

## 5. Csatolmányok

### 5.1 Fájlok csatolása

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Csatolmány gomb a csevegés-összeállítóban">

A támogatott fájlokat ellenőrzés alá vonják, mielőtt a szolgáltatóhoz lennének küldve.

| Típus | Kezelés |
| --- | --- |
| Képek | A kéréshez átméretezésre kerülnek. A helyi előnézet megtartható. |
| Videó | A kiválasztott FPS-sel konvertálva. Opcionális hangelemzés másodlagos kérésként kerül elküldésre. |
| Hang | Szolgáltató-kompatibilis formátumba konvertálva. |
| Dokumentumok | Kivont szövegként küldve. Beállított MinerU-végpont hiányában csak a `.txt`, `.md` és `.json` fájltípusok érhetők el. Ha be van állítva egy MinerU-végpont, egy elérhetőségi ellenőrzés engedélyezi a támogatott bináris dokumentumtípusokat; amennyiben a végpont nem elérhető, a választási lehetőségek visszatérnek a `.txt`, `.md` és `.json` fájltípusokra. Kattintson a jobb gombbal a dokumentum vagy mappa ikonjára a MinerU beállításainak megnyitásához. |

A hang- és videókonvertáláshoz az `ffmpeg`-nek a `PATH`-on kell lennie.

A média-preferencia kapcsolók külön mentődnek. A paraméter-modál megszakítása eldobja az ideiglenes mezőit. A mentés megőrzi őket, amíg az oldal újratölt.

**Kép**

<img src="../chat/media-01.jpg" width="70%" alt="Kép egy csevegőüzenethez csatolva">
<img src="../chat/media-01a.jpg" width="70%" alt="A modell elemzése a csatolt képről">

**Videó**

<img src="../chat/media-02.jpg" width="70%" alt="Videó FPS-beállítással csatolva">
<img src="../chat/media-02a.jpg" width="70%" alt="A modell elemzése a csatolt videóról">

**Hang**

<img src="../chat/media-03.jpg" width="70%" alt="Hangfájl egy csevegőüzenethez csatolva">
<img src="../chat/media-03a.jpg" width="70%" alt="A modell elemzése a csatolt hangfelvételről">

### 5.2 Nyelvhelyesség-ellenőrzés (LanguageTool)

**Grammar check** választó jelenik meg a csatolmányvezérlők közelében, ha `.txt` vagy `.md` fájl van csatolva, és a konfigurált LanguageTool-végpont elérhető.

- **None** (alapértelmezett): nincs nyelvhelyesség-ellenőrzés.
- **Auto**: a nyelvet automatikusan érzékel.
- **Language code**: a kiválasztott nyelvvel ellenőriz.

<img src="../chat/language-tool01.jpg" width="40%" alt="Language tool">

A **Level** kapcsoló a szigorúbb ellenőrzést (`picky`) engedi engedélyezni. A normális ellenőrzés, amely az alapértelmezett, általában megfelelő a szöveges technikai szövegekhez.

A fogaskerék-gomb a **LanguageTool settings** menüpontot nyitja:

- **API access**: **Endpoint URL** (kötelező). A **Username** és **Access token** opcionális, és hivatalos LanguageTool API-fiókra vonatkozik. A mentett beállításokat a későbbi nyelvhelyesség-ellenőrzéseknél használja.
- **Request parameters**: opcionális ellenőrzések, mint a **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** és **Dictionary**. Technikai kézikönyveknél a `TYPOS` kikapcsolása csökkenti a terméknéveknél és kódszerű kifejezéseknél fellépő téves pozitív találatokat.

<img src="../chat/language-tool02.jpg" width="50%" alt="Language tool">

Ha a **None**-nél eltérő nyelv van kiválasztva, a csatolt szöveg/Markdown-fájl ellenőrzésre kerül elküldés előtt. A javított szöveget használja a kérés. A javított fájl mentésre kerül, és letölthető dokumentumként kerül felajánlásra a válaszban.

### 5.3 Csevegés-csatolmányok harmonika

Összecsukott **Chat attachments** sor jelenik meg a beszélgetés felett, ha az aktív fül fájlokat vagy linkeket tartalmaz. Felsorolja a **Images**, **Audios**, **Videos**, **Documents** és **External links** elemeket.

- A helyi elemek a fájlnévvel és letöltési művelettel jelennek meg.
- Egy kép fájlnévén fölé vitve lebegő előnézet jelenik meg.
- Egy áthelyezett vagy törölt fájl megőrzi a nevét **Missing** jelzéssel.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Csevegés-csatolmányok harmonika képekkel, dokumentumokkal és linkekkel">

Egy fül törlése vagy kitisztítása csak azokat az előnézeti másolatokat távolítja el, amelyeket semmilyen másik fül vagy mentett csevegés nem használ. A `Generated-documents/` mappában lévő fájlok soha nem törlődnek egy csevegéssel együtt. A mappa kézzel van kezelve.

### 5.4 Mappák tömeges feldolgozása

A **Dokumentum feltöltése** mellett található mappa ikon segítségével választhat ki egy mappát a tömeges feldolgozáshoz. A bal egérgombbal indítható el a mappa kiválasztása. Ha be van állítva egy MinerU végpont, ugyanaz a rendelkezésre állás-ellenőrzés kerül alkalmazásra, mint a dokumentumfeltöltésnél: ha a MinerU online állapotban van, a támogatott dokumentumtípusok kerülnek számításba; ha nem elérhető, csak a `.txt`, `.md` és `.json` fájlok kerülnek számításba. Beállított MinerU végpont hiányában csak a `.txt`, `.md` és `.json` fájlok kerülnek számításba. Csak a kiválasztott mappában található fájlok kerülnek figyelembevételre; az almappákat a rendszer figyelmen kívül hagyja.

Ha támogatott fájlokat talál, megjelenik egy mappamező a mappa nevével és az `X fájl / N kiválasztott` felirattal. A felfelé mutató nyíl megnyitja a támogatott fájlok listáját. A fájlok egyenként választhatók ki vagy vonhatók vissza; ha 3-nál több fájl szerepel a listában, az **Összes fájl** kapcsolóval az összes fájl kijelölhető vagy visszavonható.

A **Küldés** gombra kattintva a kiválasztott fájlok egyenként kerülnek feldolgozásra, ugyanazzal a felugró ablakkal és beállítással. A folyamat állása a beviteli mező felett jelenik meg `Feldolgozás: fájlnév méret 1/N` formában, az **Abort** gombbal pedig leállítható a kötegelt feldolgozás. A szövegalapú fájlok kivont szövegként kerülnek elküldésre. A kompatibilis bináris fájlok – amennyiben a MinerU elérhető – a kérés előtt a MinerU-n keresztül kerülnek feldolgozásra, ugyanúgy, mint egy egyetlen dokumentum feltöltése esetén. A kötegelt feldolgozás befejezése után a mappaablak eltűnik.

---

## 6. MCP-eszközök

Az eszköz-gomb azoknál a modelleknél jelenik meg, amelyek eszközhívásokat támogatnak. Ha az **Automatic tool scope** be van kapcsolva, a gomb melletti gyors sáv minden engedélyezett szolgáltatást felsorol. Egy szolgáltatás megnyitja az eszközlistáját. Az egyes eszközök a következő kérésre kapcsolódnak be (piros LED) vagy ki (szürke LED). Csak a kiválasztott eszközök kerülnek elküldésre a modellnek, ami kicsiben tartja az eszközmeghatározásokat.

<img src="./tools/tool-connect.jpg" width="35%" alt="Csevegés-eszköz gomb MCP-eszközök csatlakoztatásához">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Gyors eszközsáv az üzenetdoboz alatt szolgáltatás-LED-ekkel és eszközlégördítőmenüvel">

- **[MCP tool handling](mcp-tools.md)**: kapcsolók, állapot és globális irányelv
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: a gyors sáv részletesen
- **[Local SearXNG setup](tool-setup.md)**
- **[Weather, Stock, AntV Chart és LibreOffice példák](mcp-tools-examples.md)**

---

## 7. Keresés és címkék

A csevegőfülek feletti keresősáv az aktív fülben keres. A **Word search** a begépelt szövegre illeszkedik. A **Semantic search** a válasz-címkék jelentésére illeszkedik.

<img src="../chat/searchbar.jpg" width="90%" alt="Keresősáv szemantikus keresési kapcsolóval, Body, címkék, felhasználó, kis-/nagybetű és találat kapcsolókkal, valamint találat-számlálóval">

### 7.1 Csevegés keresése

1. A **Search** vagy az `Enter` futtatja a lekérdezést. A keresés gépelés közben nem fut.
2. A **▲** és **▼** (a pozíciót mutatva, például 3/5), vagy az `Enter` és `Shift+Enter` a találatok között mozgat.
3. Az `Escape` vagy a mező kitisztítása visszaállítja a teljes csevegést. Amíg a keresés aktív, a találat nélküli felhasználó/asszisztens párok rejtve vannak.

Szavas keresés szintaxisa: a sima kifejezéseknek mind meg kell egyezniük (ÉS), a `-kifejezés` kizár, a `"kifejezés"` pontos egyezést jelent. A találatok ki vannak emelve. A keresés nem érhető el, ha a lekérdezés üres, vagy ha a **Body**, **#Tags** és **User** mind ki van kapcsolva.

| Vezérlő | Hatás |
| --- | --- |
| **Semantic search** kapcsoló | Bekapcsolva: a címkék jelentése szerint talál válaszokat. Kikapcsolva: szavas keresés. Letiltott, ha az aktív csevegésnek nincs címke-embeddingje. Ha léteznek embeddingek, az utolsó állapot helyreáll. |
| **Body** | Az asszisztens-válaszok szövegében keres. |
| **#Tags** | A mentett válasz-címkékben keres. Letiltott, ha az aktív csevegésnek nincs mentett címkéje. Ha léteznek címkék, az utolsó állapot helyreáll. |
| **User** | A felhasználó saját üzeneteit is beleérti (csak szavakat és kifejezéseket). |
| **C. Sens.** | Kis- és nagybetű-érzékeny egyeztetés. |
| **Match** | Szóhatárok közti egyeztetés. |
| **▲ ▼** és számláló | Előző vagy következő találat, valamint a pozíció az összes találaton belül. |
| Fogaskerék-gomb | A **Tag and search settings** (7.2) megnyitása. |

A szemantikus keresés a lekérdezést az egyes asszisztens-válaszok címkéihez hasonlítja, így egy válasz eltérő szavakkal is illeszkedhet. Csak a címkéket keresi. A használható embedding nélküli válaszok esetén értesítés jelenik meg (például „Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used”), és őket a szavas kereséssel keresi. A címkék generálása vagy az embedding újragenerálása (7.3) őket is tartalmazza.

<img src="../chat/search-results.jpg" width="90%" alt="Keresési találatok a nem egyező üzenetpárok rejtésével és találat-számlálóval">

### 7.2 Címke- és keresési beállítások

A keresősáv jobb oldalán lévő fogaskerék-gomb a **Tag and search settings** menüpontot nyitja. A **Save settings** elmenteri, és bezárja a párbeszédpanel.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Címke- és keresési beállítások párbeszédpanel címkégenerálási és embedding-lehetőségekkel">

A szemantikus keresés három lépést igényel:

1. Kapcsolja be az **Auto-generate tags** lehetőséget, és válasszon **Tag model**-t.
2. Kapcsolja be az **Enable embeddings** lehetőséget, és válasszon **Embedding model**-t.
3. Válassza a **Save settings** lehetőséget.

Az új válaszok ezután automatikusan kapnak címkéket és embeddingeket. A meglévő válaszok a címkeikonon keresztül (7.3) kapják meg őket.

**Címkegenerálás**

| Beállítás | Hatás |
| --- | --- |
| **Auto-generate tags** | Minden új asszisztens-válasz után címkéket hoz létre. Címke-modellt igényel. Kikapcsolva: a címkék csak igény szerint jönnek létre (7.3). |
| **Tag model** | A címkeket író modell. A listán szereplő bármely csevegő-modell használható. Egy kis, gyors modell elegendő. |
| **Set tag generation parameters** | Csak a címkégenerálás paraméterei. A llama.cpp az összes paramétert listázza, amit a szerver jelez. Egyéb szolgáltatóknál a temperature, top p, top k, min p és max tokens látható. A címkégenerálás reasoning, streaming vagy MCP-eszközök nélkül, promptgyorsítótárazással fut. |
| **Tag generation prompt** | Utasítások, amelyeket a címke-modellnek elküld. Az alapértelmezett 3–10 tömör, normalizált kulcsszót kér `keyword1; keyword2; keyword3;` alakban. |

**Embeddingek és szemantikus keresés**

| Beállítás | Hatás |
| --- | --- |
| **Enable embeddings** | A válasz-címkék embeddingjeit generálja és tárolja. Addig marad kikapcsolva, amíg embedding-modellt nem választanak. |
| **Embedding model** | Az `embedding/` mappában lévő modelleket listázza. A mappa kézzel van kezelve. Egy kis modell, mint a Qwen3-Embedding-0.6B, elegendő. |
| **Similarity threshold** | Minimális pontszám (0 és 1 között) szemantikus egyeztetéshez. A magasabb értékek kevesebb, de közelebbi találatot adnak. |
| **Max semantic results** | Szemantikus találatok korlátja (1 és 100 között). |
| **Normalize embeddings** | Normalizálja a vektorokat az összehasonlítás előtt. |

### 7.3 Válasz-címkék

Az asszisztens-válaszok **#** címkeikonja a történet-hüvelykujjak mellett jelenik meg. Az ikon a válasz címkéinek és embeddingjének állapotával változik.

- **Bal kattintás** címkéket generál a válaszhoz. Pörgető jelzi az előrehaladást.
- **Jobb kattintás** megnyitja a **Response tags** menüpontot:

| Művelet | Hatás                                                                                                         |
| --- |---------------------------------------------------------------------------------------------------------------|
| Címkelista | A címkék kézi szerkesztése.                                                                                   |
| **Generate tags** | Az új címkéket csak előnézetként mutatja.                                                                     |
| **Save tags** | Elmenti őket, bezárja a párbeszédpanelt, és ha az embeddingek engedélyezve vannak, létrehozza az embeddinget. |
| **Regenerate embedding** | A mentett címkékből az aktuális embedding-beállításokkal újraépíti az embeddinget. Mentett címkéket igényel.  |
| **Delete tags** | Eltávolítja a címkéket és az embeddinget.                                                                     |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Válasz-címkék párbeszédpanel címkelistával, valamint Generate tags, Regenerate embedding, Save tags és Delete tags gombokkal">

A címkék ponttal és szóközzel elválasztott normalizált kulcsszavak, például `python; async-io; error-handling;`. A mentett címkék mindkét keresést szolgálják: az embeddingjeik a szemantikus keresést hajtják, a címke-szöveget pedig kulcsszó szerint keresi, ha a **#Tags** be van kapcsolva (7.1).

---

## 8. Hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| A kontextusmérőnek nincs maximuma | A kontextusméret ismeretlen. A helyi modell **Set more parameters** beolvassa. A llama.cpp esetén a paraméterek az indítási preset megváltoztatása után újra beolvassra kerülnek. A hosztolt modellek esetleg nem jeleznek méretet. |
| Nem-MTP llama.cpp preset indítása után MTP jelenik meg | A llama.cpp router automatikusan felfedezheti a fő modell melletti `mtp-*.gguf` sidecar fájlt. A sidecar áthelyezése egy külön könyvtárba, csak az MTP presetből való hivatkozás, és a llama.cpp újraindítása ezt megakadályozza. A CairnMark-ben a modell mentett helyi paraméteradatainak törlése, majd a **Set more parameters** újbóli megnyitása frissíti a felderítést. |
| A spekulatív támogatás hiányzik, vagy régi típust mutat | A felderítés az első ellenőrzés után gyorsítótárazásra kerül, beleértve a nem támogatott eredményt is. A **Delete from local DB** a **Set more parameters**-ben, majd a szándékosan llama.cpp preset aktív közbeni újbóli megnyitása ismételi a felderítést. |
| A média konvertálása sikertelen | Az `ffmpeg`-nek elérhetőnek kell lennie abban a terminálban, amely elindította a CairnMark-ot. Egy kisebb fájl vagy alacsonyabb videós FPS segíthet. |
| Az importált csevegést elutasítják | Csak a CairnMark által exportált JSON-fájlokat fogadja el. Az érvénytelen vagy túl nagy tartalmat elutasítja, és a jelenlegi beszélgetés változatlan marad. |
| A **Semantic search** kapcsoló letiltott | Az aktív csevegésnek nincs címke-embeddingje. Engedélyezze az embeddingeket (7.2), és generáljon címkéket (7.3). |
| A **#Tags** kapcsoló letiltott | Az aktív csevegésnek nincs mentett címkéje. Generáljon és mentse a címkéket (7.3). |
| A szemantikus keresés kihagy egyes válaszokat | Ezeknek a válaszoknak nincs használható embeddingjük, és őket a szavas kereséssel keresi. Generáljon címkéket, vagy generálja újra az embeddinget (7.3). |