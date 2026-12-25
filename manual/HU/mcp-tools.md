<a id="mcp-tool-handling"></a>
# MCP-eszközök kezelése

---

| <a href="../mcp-tools.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/mcp-tools.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:-----------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                        <sub>ENG</sub>                                                         | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Az engedélyezett MCP-eszközök kompatibilis chat-modellek számára elérhetők lehetnek. Az eszközhozzáférés első futáskor ki van kapcsolva. Kapcsolószinten három elem szabályozza: a globális kapcsoló, a főservice-kapcsoló és az egyes alműveleti (subtool) kapcsolók.

---

| Főeszköz-beállítások                                                                   | Eszközbeállítások                                                                   | Végpontbeállítás                                                                      |
|----------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------|
| <img src="../tools/tool-setting-01.jpg" height="300px" alt="MCP-eszköz beállítása"> | <img src="../tools/tool-setting-02.jpg" height="300px" alt="MCP-eszköz beállítása"> | <img src="../tools/tool-setting-03.jpg" height="300px" alt="MCP-eszköz beállítása"> |

---

<a id="connection-sources"></a>
## Kapcsolási források

| Forrás | Tulajdonos | Felfedezés |
| --- | --- | --- |
| llama.cpp | Az aktív llama.cpp szerver | A szerver a saját MCP-konfigurációjával indul |
| Custom | CairnMark | A deklarációk a `services/mcp.json` fájlban tárolódnak (stdio vagy streamable HTTP) |

Egy service mindkét forráson keresztül létezhet. A `llama::searxng` és `custom::searxng` típusú minősített nevek a mentett beállításaikat külön tartják meg.

---

<a id="first-setup"></a>
## Első beállítás

A Kezdőlap eszköz gombja megnyitja az **MCP settings** (MCP-beállításokat). Az első beállítás a következőképpen zajlik:

1. Custom konfiguráció hiányában új jön létre, vagy használható MCP-deklarációk importálódnak az OpenCode-ból.
2. Egy elérhető service kibontásra kerül.
3. Bekapcsolásra kerül a főkapcsolója, és csak a szükséges alműveletek.
4. Kiosztásra kerülnek a service-specifikus beállítási mezők.
5. A **Save** elmenti a beállítást.
6. Az eszköz gombra jobb kattintással bekapcsolható a globális eszközhasználat, ezt újabb mentés követi.

<img src="../tools/first-mcp.jpg" height="400px" alt="MCP-eszköz beállítása">

Az OpenCode-import csak az első beállításkor van felkínálva, és soha nem fut automatikusan. A privát kapcsolási deklarációk a `services/mcp.json` fájlban maradnak.

---

<a id="service-specific-setup-forms"></a>
## Service-specifikus beállítási űrlapok

Néhány service biztosít beállítási űrlapot. Támogatott mezőtípusok: szöveg, jelszó, egész szám, lista, logikai kapcsoló és végpont. Űrlapok vannak a SearXNG, a PostgreSQL, a ComfyUI, a Wikipedia, a `yfmcp` és a `yahoo-finance-mcp-server` esetében.

A jelszómezők titkosítva tárolódnak. Az értékeket csak service-hívásokhoz használja a rendszer, és nem kerülnek vissza a böngészőbe.

---

<a id="save-status-check-and-refresh"></a>
## Mentés, állapotellenőrzés és frissítés

- A **Save** elmenti a service-ek beállításait és kapcsolóállapotait, amelyek a jelenlegi modulsessionszakasz alatt elérhetők voltak.
- A **Status check** ismétli az elérhetőség-ellenőrzéseket. A gyorsítótárazott eszközdefiníciók és a mentett kapcsolók változatlanok maradnak.
- A **Refresh** újra felfedezi a Custom alműveleteket, és kicseréli az adott service gyorsítótárazott definícióit.
- A **Cancel** mentés nélkül zárja be a modult, és elveti a szerkesztett mezőket.

<img src="../tools/tool-setup.jpg" height="400px" alt="MCP-eszköz globális beállítása">

A **Status check** elérhetőségi problémák esetén szolgál. A **Refresh** akkor alkalmazzuk, ha a service hozzáad, eltávolít vagy átnevez eszközöket.

---

<a id="global-tool-status-and-execution-policy"></a>
## Globális eszközállapot és végrehajtási szabályzat

A chatbeviteli mező alatti ikonra jobb kattintással megnyílik a **Tool status** (Eszközállapot). A beállítások minden MCP-forrásra érvényesek, és a **Save** gombbal menthetők:

| Beállítás | Alapértelmezés | Cél |
| --- | ---: | --- |
| Enable/Disable tools (Eszközök engedélyezése/tiltása) | Off | Minden mentett tool-service felfüggesztése vagy engedélyezése anélkül, hogy az egyéni kapcsolóikat megváltoztatná |
| Automatic tool scope (Automatikus eszközhatókör) | Off | A Kezdőlap gyors hatókörének engedélyezése a modellnek nyújtott eszközök pontos kiválasztásához |
| Maximum tool-call rounds (Eszköshívási körök maximuma) | 15 | Meghatározza a modell–eszköz folytatási körök számát válaszonként; tartomány 1–20 |
| Maximum total tool calls (Összes eszköshívás maximuma) | 30 | Meghatározza az egy válaszra eső összes hívást, beleértve a párhuzamos hívásokat is; tartomány 1–100 |
| Stop after consecutive failures (Leállás egymást követő hibák után) | 2 | Az eszkösvégrehajtás leállítása ismétlődő hibák után; tartomány 1–10 |
| Maximum result characters (Eredménykarakterek maximuma) | 20 000 | Csonkítja minden eszköseredményt, mielőtt az visszatérne a modellhez; tartomány 1000–500 000 |
| Tool-use policy (Eszközhasználati szabályzat) | Automatic | Szabályozza, mikor kerülnek az engedélyezett definíciók a modellhez |
| Add tool guidance to system prompt (Eszközirányítás hozzáadása a rendszerprompthoz) | On | Csak futásidőre szóló utasításokat és az engedélyezett eszközneveket fűzi hozzá |
| Tool guidance template (Eszközirányítási sablon) | Built in | A futásidőbeli irányítás testreszabása; a `{tools}` a gyors hatörkök listáját vagy a teljes minősített eszkölistát kapja |
| Capture webpage preview (Weboldal-előnép rögzítése) | On | Egyszerű, nyilvános oldalhivatkozásokhoz hover képernyőkép-készítést a asszisztens-válaszokban |
| Webpage preview timeout (Weboldal-előnép idejétúllépése) | 2 másodperc | Korlátozza az egyes oldalrögzítéseket; tartomány 1–30 másodperc |

<img src="../tools/tool-global.jpg" height="550px" alt="MCP-eszköz globális beállítása">

A globális kapcsoló a service- és alművelet-kiválasztásokat változatlanul hagyja. Az Off felfüggeszti őket. Az On visszaállítja a korábban kiválasztott halmazt.

<a id="automatic-tool-scope"></a>
### Automatikus eszközhatókör

Az eszközdefiníciók fogyasztják a bemeneti kontextust, és minden modellfolytatási körben újra elküldésre kerülnek. Sok engedélyezett service esetén a sémaik lényegesen több bemeneti tokent igénybe vehetnek, mint a felhasználói prompt.

Az **Automatic tool scope** egy gyorsbeállítási nyilat vezet be a Kezdőlapon az eszközikon mellett. A vízszintes harmonika minden engedélyezett főservice-t felsorol. A piros LED legalább egy kiválasztott alművelettel rendelkező service-t jelöl, a szürke LED az egyikkel sem rendelkezőt. A service nevére kattintva megnyílik az alművelet-menü. Egy alműveletre kattintva az piros és szürke között vált.

Az a service, amelynek négynél több alművelete van, az első legördítősorban **All sub-tools** (Összes alművelet) kapcsolót mutat. Az On az összes felsorolt alműveletet bekapcsolja, az Off kikapcsolja őket. A négy vagy kevesebb alművelettel rendelkező service-eknél a kapcsoló kimarad.

A gyors hatókör a **MCP settings** (MCP-beállítások) tetején működő kérésengedélyezési listaként funkcionál:

<img src="../tools/tool-autoscope.jpg" width="95%" alt="MCP-eszköz globális beállítása">

- Soha nem kapcsol be olyan service-t vagy alműveletet, amely az MCP settingsben tiltott.
- A főservice automatikusan szürkére válik, ha minden alművelete ki van kapcsolva.
- Ha minden gyors hatörkök alművelet ki van kapcsolva, a főeszközikon inaktívvá válik, és eszközdefiníció sem kerül küldésre.
- Egy LED megváltoztatása csak a jelenlegi böngészőállapotot módosítja.
- A **Send** elmenti a jelenlegi gyors hatkört. A Kezdőlap újratöltése ugyanazt a kiválasztást állítja vissza.

Ha az Automatic tool scope be van kapcsolva, a `{tools}` az irányítási sablonban csak a kiválasztott neveket kapja, szolgáltató megjelölése nélkül:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

Ez az irányítás a kimenő rendszerprompthoz fűződik, és csak azok az eszközök válnak elérhetővé, amelyeknek a `Service: tool` nevei szerepelnek a generált listában. A felhasználói prompt megfogalmazása nincs hatással az eszközök kiválasztására. A modellnek látható sémák és a rendszerirányítás így megegyezik a harmonikával.

<img src="../tools/auto-scope.jpg" width="95%" alt="MCP-eszköz globális beállítása">

Ha az **Automatic tool scope** ki van kapcsolva, a harmonika rejtve marad, és a teljes engedélyezett eszközhalmaz aktív marad. Ekkor a `{tools}` a minősített azonosítókat tartja meg, például a `custom::Time::get_current_time` formában.

Eszközhasználati szabályzatok:

- **Automatic:** a modell hasznos esetén kiválasztja az engedélyezett eszközöket.
- **Ask before each response:** a prompt engedélyt kér, mielőtt az engedélyezett eszközök elküldésre kerülnének a kéréssel együtt.
- **Manual only:** az eszközök csak akkor válnak elérhetővé, ha a felhasználói üzenet `/tool` vagy `/tools` paranccsal kezdődik.

Az eszközirányítás csak kérés idején fűződik hozzá. A látható és mentett rendszerprompt változatlan marad. Egy `{tools}` nélkül megadott egyéni sablonhoz a kérésnek látható eszkölista automatikusan hozzáadódik.

---

<a id="tool-execution"></a>
## Eszkösvégrehajtás

Ha mindhárom kapcsolósint be van kapcsolva, az engedélyezett definíciók elküldésre kerülnek a modellhez, az **Automatic tool scope** aktív volta esetén leszűkítve. A modell kiválaszt egy látható eszközt, a CairnMark ellenőrzi és végrehajtja azt, az eredményt a modell átírásához fűzi, és a modellt folytatásra kéri. A különböző forrásokból származó, azonos nevű eszközök megkülönböztetve maradnak.

A végrehajtás a beállított kör-, összhívás- vagy egymást követő hiba-határnál leáll. A CairnMark ezután eltávolítja az eszközdefiníciókat, és végleges választ kér. A végrehajtás közben a betöltési buborék a `provider::tool call... [n]` szöveget mutatja. Az eszközmunka után visszatér a normál gondolkodási állapotba.

A befejeződött asszisztens-buborék mellett, a **Show API request body** (API kéréstörzs megjelenítése) közelében eszközikon jelenik meg, ha legalább egy eszközt hívtak. Az eszköztipp az adott válasz által használt egyes `provider::tool` azonosítókat sorolja fel. A jelölő az aktív előzményekkel, a mentett chatekkel és az exportált beszélgetésekkel együtt tárolódik.

A Custom stdio service-ek csatlakozva maradnak a teljes asszisztens-eszközciklus alatt. Az állapotos szerverek, mint a LibreOffice, így dokumentumot hozhatnak létre, a dokumentumazonosítót a szerkesztőhívásokban újra felhasználhatják, menthetik és bezárhatják azt, mielőtt az MCP-folyamat véget érne.

A `Generated-documents` mappón belüli sikeres LibreOffice-mentés dokumentumkártyát jelenít meg letöltési művelettel. A kártya visszaáll az aktív előzmények betöltésekor, egy mentett beszélgetés folytatásakor vagy egy chat importálásakor, amíg a fájl lokálisan létezik. A már létező „mentés másként” célhelyet időbélyeggel ellátott fájlnév kap, és nem íródik felül.

---

<a id="searxng"></a>
## SearXNG

A helyi SearXNG-telepítést, a motor konfigurációját, a közvetlen API-ellenőrzéseket, a kép-, hang- és videókeresési példákat, valamint az hibaelhárítást a **[MCP tool and local SearXNG setup guide](./tool-setup.md)** (MCP-eszköz és helyi SearXNG beállítási útmutató) ismerteti.

<a id="custom-tool-examples"></a>
## Egyéni eszközök példái

- **[Custom MCP tool examples](./mcp-tools-examples.md)** (Egyéni MCP-eszközök példái): a tartalmilag mellékelt Weather és Stock példák, az AntV Chart és a LibreOffice telepítése, űrlapértékei, tesztpromptjai, kimenetkezelése és hibaelhárítása.
- **[Wikipedia and Yahoo Finance MCP examples](./mcp-tools-examples-2.md)** (Wikipedia és Yahoo Finance MCP-példák): alkalmazáson belüli Wikipedia és két kulcsmentes Yahoo Finance-alternatíva PowerShell-telepítéssel, séma által ellenőrzött alapértelmezésekkel, tesztpromptokkal és frissítési utasításokkal.
- **[LanguageTool MCP installation and setup](./mcp-tools-examples-languagetool.md)** (LanguageTool MCP telepítése és beállítása): helyesírás-, nyelvtan-, központozás- és stílusellenőrzés meglévő LanguageTool szerveren keresztül.

---

| Rádióállomás keresése (lejátszó az eredménnyel)                           | Valós idejű információ keresése                                         |
|-----------------------------------------------------------------------------|-----------------------------------------------------------------------------|
| <img src="../tools/tool-example-01.jpg" height="400px" alt="MCP-eszköz példa"> | <img src="../tools/tool-example-02.jpg" height="400px" alt="MCP-eszköz példa"> |

| Tartalom olvasása helyről és a webről                                    | Összefoglalás webkeresés alapján                                         |
|-----------------------------------------------------------------------------|---------------------------------------------------------------------------------|
| <img src="../tools/tool-example-03.jpg" height="400px" alt="MCP-eszköz példa"> | <img src="../tools/tool-example-04.jpg" height="400px" alt="MCP-eszköz példa"> |

<a id="troubleshooting"></a>
## Hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| Az eszköz gomb nem jelenik meg | Az aktív modell a mentett modellparamétereiben nem jelez eszköshívási képességet. A helyi paramétermodul újranyitása frissíti a képességeket. Alternatív módon egy olyan modell kiválasztása, amely rendelkezik ezzel a képességgel. |
| A service offline | A parancs, az argumentumok, az URL és az időtúllépés ellenőrzése a `services/mcp.json` fájlban történik. Végpont séma esetén a **Test access** (Hozzáférés tesztelése) a nem mentett értékeket ellenőrzi. A llama.cpp-eszközök esetén a szervernek a szándékos MCP-konfigurációval kellett elindulnia. A végpont javítása után a **Status check** (Állapotellenőrzés) következik. |
| Egy eszköz látható, de soha nem hívják meg | A globális, a service- és az alműveleti kapcsolókat is be kell kapcsolni. A eszközhasználatra vonatkozó kifejezett kérés, valamint az a követelmény, hogy forrás-URL-ek vagy eszközökből származó tények kerüljenek vissza szimulált példák helyett, növeli a hívás valószínűségét. |