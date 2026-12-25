# Karbantartás

---

| <a href="../maintenance.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/maintenance.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/maintenance.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/maintenance.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/maintenance.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/maintenance.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="maintenance.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:-------------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                         <sub>ENG</sub>                                                          | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

A Karbantartás (Maintenance) oldal ellenőrzi és javítja a helyi adatokat: a modellprofilokat, a benchmark JSON-fájlokat, valamint a mentett vagy exportált chatbeszélgetéseket. Hibaelhárítási célt szolgál.

---

## Tartalom

1. [Áttekintés](#1-áttekintés)
2. [Rendszerinformáció](#2-rendszerinformáció)
3. [Modelladatok](#3-modelladatok)
4. [Benchmarkok](#4-benchmarkok)
5. [JSON-érték-szerkesztő](#5-json-érték-szerkesztő)
6. [Beszélgetések](#6-beszélgetések)
7. [Megjegyzések és biztonság](#7-megjegyzések-és-biztonság)

**Gyorskereső**

| Téma | Szelvény |
| --- | --- |
| OS/CPU/RAM/GPU/VRAM sáv | [2](#2-rendszerinformáció) |
| Preset/profil részletek és frissítés | [3.2](#32-preset-műveletek) |
| LoRA-jelvény és LoRA-beállítás | [3.3](#33-lora) |
| Hibás/nem kompatibilis preset sorok | [3.4](#34-hibás-presetek) |
| Érthető presetNév (hash helyett) | [3.5](#35-érthető-presetnév) |
| Törlés / válaszok eltávolítása / pontszámok eltávolítása | [4.2](#42-fájlműveletek) |
| Csak a JSON-értékek szerkesztése | [5](#5-json-érték-szerkesztő) |
| Mentett chatok (adatbázis) | [6.1](#61-mentett) |
| Exportált chat JSON-fájlok | [6.2](#62-exportált) |

---

## 1. Áttekintés

A **Features** (Funkciók) választó három nézet között vált. Az oldal a **Modelladatok** nézettel nyílik.

| Terület | Cél |
| --- | --- |
| **Modelladatok** | Felsorolja a felfedezett llama.cpp modellcsaládokat és azok mentett preset/profil adatait. A presetek frissíthetők vagy törölhetők. |
| **Benchmarkok** | A benchmark JSON-fájlokat a haladási állapot szerint sorolja fel. Fájlszintű karbantartás: törlés, válaszok vagy pontszámok visszaállítása, JSON-értékek szerkesztése. |
| **Beszélgetések** | Felsorolja a mentett és exportált chatbeszélgetéseket, és szerkeszti azok JSON-tartalmát. |

---

## 2. Rendszerinformáció

A felül lévő **System** (Rendszer) sáv a helyi gép statikus pillanatképét mutatja:

`OS | CPU | RAM | GPU | VRAM`

Az értékek csak olvashatók. A sáv a futtatói környezetet dokumentálja a modell- és profilviselkedés összehasonlításához.

---

## 3. Modelladatok

A modelladatok modellcsaládonként vannak csoportosítva. Egy család kifejtése megjeleníti a mentett preset/profil mint sorait.

| Oszlop | Jelentés |
| --- | --- |
| **Preset** | A mentett preset/profil hash-ja, vagy az érthető presetNév, ha be van állítva. Az infó-ikon profílrészleteket tartalmazó tooltipet nyit. Az érthető név fölé vitve mutatóujj jelenik meg, amely az eredeti hash-t mutatja. |
| **Size** | A modellfájl mérete, ha elérhető. |
| **VRAM (MiB)** | Becsült vagy rögzített VRAM-érték, ha elérhető. |
| **Ctx.** | Kontextusméret. |
| **Inp.** | Bemenettel kapcsolatos beállítás. |
| **Flash Att.** | Flash Attention állapota. |
| **MMap** | Memory-map állapota. |
| **Kv. off.** | KV offload állapota. |
| **LoRA** | Mentett LoRA-konfigurációt jelző kijelző. |
| **Spec. dec.** | Spekulatív dekódolás támogatása és állapota. |
| **Refresh** | Az aktív preset adatait újra beolvassa a helyi modell végpontból. |
| **Delete** | Törli a mentett preset/profil sort. |

### 3.1 Preset tooltip

A preset melletti infó-ikon megjeleníti a mentett profil részleteit: modellnév, VRAM, kontextus, flag-ek, spekulatív dekódolás, valamint további értékek. A tooltip görgethető, ha a tartalom hosszú.

### 3.2 Preset-műveletek

| Művelet | Elérhetőség | Hatás |
| --- | --- | --- |
| **Aktív preset frissítése** | Csak az aktív llama.cpp preset sor esetében | Beolvassa a modell jelenlegi tulajdonságait, és frissíti a mentett preset/profil adatokat. |
| **Preset törlése** | Azokon a sorokon, ahol a törlés engedélyezett | A megerősítés után véglegesen eltávolítja a mentett preset/profil JSON-fájlt. |

### 3.3 LoRA

- A `-` azt jelenti, hogy a sorhoz nincs mentett LoRA-adat.
- A LoRA-jelvény azt jelenti, hogy létezik mentett LoRA-beállítás. A jelvény fölé vitve mutatóujj jelenik meg, amely a mentett LoRA-konfigurációt mutatja.
- Az **aktív** preset soron a jelvény megnyitja a LoRA-beállítást, amely ugyanazt a folyamat követi, mint a Chatben. A többi sor csak megtekintésre szolgál.

### 3.4 Hibás presetek

Hibás preset sor jelenik meg, ha a mentett llama.cpp preset/profilt nem sikerült betölteni a jelenlegi modellhez vagy beállításhoz. Az ok a modell/preset kompatibilitási helyzetéből adódik, nem alkalmazáshiba.

| Megjelenés | Jelentés |
| --- | --- |
| **Szürke sor** | A mentett preset/profil hibásként vagy nem kompatibilisként van megjelölve. |
| **`-` a service és n_ctx oszlopokban** | Ehhez a presethez nincs használható képesség- vagy kontextusadata. |
| **Delete** | Eltávolítja a mentett, hibás preset/profil adatokat. |
| **Refresh** | Csak akkor érhető el, ha a hibás preset a jelenleg aktív llama.cpp preset. Újra beolvassa a preset és a modell adatait a futó modellből. |

### 3.5 Érthető presetNév

A preset hash-ek a helyükön maradnak a pontos preset-illesztéshez. Mellettük olvasható, érthető Név is hozzáadható:

- A **Preset** oszlopban a preset hashére vagy nevére duplán kattintva indul a szerkesztés.
- Az **Enter** vagy egy kattintás máshol elmenti a nevet. Az **Esc** megszakítja.
- Ha mentéskor üres az érték, akkor eltávolítja az érthető Nevet.

Beállított érthető Név esetén:

- A Karbantartás az érthető Nevet mutatja a hash helyett.
- A Chat a modellpreset-címkében jeleníti meg, például `fit_on::<preset_name>`.
- A Név feletti tooltip megjeleníti az eredeti hash-t.

---

## 4. Benchmarkok

A Benchmarkok nézet a `Benchmark-prompts/` mappából származó JSON-fájlokat csoportosítja a haladási állapot szerint:

| Csoport | Jelentés |
| --- | --- |
| **Created** | A benchmarkfájlban még nincs `answers`. |
| **Answered** | A benchmark elemek tartalmaznak válaszokat, de pontszámok nincsenek. |
| **Scored** | A benchmark válaszai pontszám-adatot is tartalmaznak. |

A csoportok alapértelmezetten összecsukva vannak, és kinyitva mutatják a fájlaikat.

Egy fájlsor megjeleníti a fájlnevet, a létrehozó modell címkéjét („Creator model not recorded”, ha hiányzik), valamint a műveletikonokat. Egy sor fölé vitve mutatóujj jelenik meg, amely a mentett metaadatokat mutatja: kategória, nehézségi szint, témaszámláló, összeméret (total items) és megjegyzések.

### 4.1 JSON-szerkesztő megnyitása

A fájlsoron lévő **Edit JSON values** ikon megnyitja a szerkesztő panelt a jobb oldalon. A fájllista a bal oldalon marad.

### 4.2 Fájlműveletek

| Művelet | Hol látható | Hatás |
| --- | --- | --- |
| **Edit JSON values** | Minden csoportban | Megnyitja a fájl JSON-érték-szerkesztőjét. |
| **Remove scores** | Scored | A megerősítés után eltávolítja a `score`, `evaluation_status` és `scoring_method` mezőket az összes válaszból. A fájl az **Answered** csoportba kerül. |
| **Remove answers** | Answered, Scored | A megerősítés után eltávolítja az összes `answers`-t a benchmark elemekből. A fájl a **Created** csoportba kerül. |
| **Delete** | Minden csoportban | A megerősítés után véglegesen törli a benchmark JSON-fájlt. |

A destruktív műveletek megerősítést igényelnek.

---

## 5. JSON-érték-szerkesztő

A szerkesztő **csak az értékeket** módosítja. A kulcsok és a struktúra csak olvasható.

### 5.1 Szerkesztési munkafolyamat

1. Az **Edit JSON values** megnyitja a fájlt.
2. A JSON fa kinyitható és összecsukható.
3. Az érték melletti **toll** ikon nyers szövegként, több soros beviteli mezőben nyitja meg szerkesztésre.
4. A **Save (floppy)** alkalmazza az értéket a szerkesztőben. A **Revert (arrow)** megszakítja az adott érték szerkesztését.
5. A szerkesztő láblécében a **Save JSON** elmenti a módosításokat a fájlba.

### 5.2 Viselkedés

- Az értékenkénti **Save** és **Revert** csak a szerkesztő állapotát változtatja. A fájl a **Save JSON** végrehajtásáig változatlan marad.
- A láblécben a **Reset** a szerkesztőben visszaállítja a legutoljára betöltött vagy mentett fájltartalmat.
- A láblécben a **Close** bezárja a szerkesztő panelt.
- A sortöréseket tartalmazó szövegértékek nézet módban sortörésekkel jelennek meg.
- Kódra keretezett kódblokk-szövegek és az `answer_type: "code"` válaszértékek nézet módban kódblokkként jelennek meg. Szerkesztéskor nyers szöveggé válnak.

---

## 6. Beszélgetések

A Beszélgetések nézet chat JSON-adatokhoz ad hozzáférést két csoportban:

| Csoport | Forrás |
| --- | --- |
| **Saved** | A helyi adatbázisban tárolt mentett chatok |
| **Exported** | Az `Exported-chat` mappában lévő JSON-fájlok |

A csoportok alapértelmezetten összecsukva vannak, és kinyitva mutatják elemeiket. A lapfülek fejlécét kis- és nagybetűk megkülönböztetése nélkül ábécérendbe rendezzük.

### 6.1 Mentett

Minden mentett chat lapfül egy összefoglalót mutat:

| Mező | Jelentés |
| --- | --- |
| **Request-response pairs** | A mentett chatben lévő felhasználói kérések száma |
| **Requests** | A felhasználói üzenetek száma |
| **Responses** | Az asszisztens üzenetek száma |
| **Last saved** | A helyi adatbázisból származó utolsó mentés időbélyege |
| **First request** | Az első felhasználói kérés időbélyege |
| **Last request** | Az utolsó felhasználói kérés időbélyege |

Az összefoglaló alatt a **JSON file editing** szerkesztő a kiválasztott mentett chat JSON-tartalmát mutatja. A benchmark JSON-szerkesztőhöz hasonlóan működik (5. szelvény): fa nézet, csak értékek szerkesztése helyben, **Save JSON**, és **Reset**. A **Save JSON** frissíti a mentett chat adatbázisbejegyzését a helyi adatbázisban.

### 6.2 Exportált

Egy exportált chat lapfül ugyanazokat az összefoglaló mezőket mutatja. A **Last exported** értékét az exportált JSON-fájl időbélyege adja.

Az összefoglaló alatt a **JSON file editing** szerkesztő a kiválasztott exportált JSON-fájl tartalmát mutatja. A **Save JSON** frissíti a hozzá tartozó fájlt az `Exported-chat/` mappában.

---

## 7. Megjegyzések és biztonság

- A Karbantartás műveletei módosítják vagy törlik a helyi fájlokat és adatokat. A Delete és Remove műveletek visszafordíthatatlanok.
- A JSON-szerkesztő az értékeket javítja. Nem nevez át kulcsokat, és nem alakítja át a JSON struktúráját.
- A beszélgetések szerkesztése a mentett chat adatbázisbejegyzéseket vagy az exportált JSON-fájlokat változtatja.
- Egy tévesen végrehajtott destruktív művelet csak a benchmark- vagy profilfájlok mentéséből, illetve másolatából vonható vissza.