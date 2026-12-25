<a id="model-provider-setup"></a>
# Modellszolgáltató-beállítás

---

| <a href="../model-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/model-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/model-setup.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/model-setup.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/model-setup.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/model-setup.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="model-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

---

Egy szolgáltatói munkaterület lefedi a helyi szervereket, a felhős API-kat és az OpenAI-kompatibilis egyedi végpontokat. Egy modell akkor érhető el a chaten és a benchmark-oldalakon, ha a szolgáltatója elérhető, és mind a szolgáltató, mind a modell engedélyezve van.

<img src="../setup/setup-models.jpg" width="82%" alt="A modellszolgáltató-beállítás oldala">

---

<a id="supported-provider-types"></a>
## Támogatott szolgáltatótípusok

| Típus | Szolgáltatók | Viselkedés                                                                                                                                           |
| --- | --- |------------------------------------------------------------------------------------------------------------------------------------------------------|
| Helyi, többmodell | llama.cpp | Elolvassa az aktuális katalógust, és elmenti az egyes modellkapcsolókat                                                                              |
| Helyi, egymodell | vLLM | Elmenti a végpontot, és az aktuálisan betöltött modellt valós időben olvassa                                                                         |
| Felhős API-k | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | API-kulccsal elolvassa a szolgáltató katalógusát, és elmenti a modellkapcsolókat. A kiválasztott szolgáltatók helyett telepített CLI-t használhatnak |
| Egyedi | Bármely kompatibilis helyi végpont | OpenAI-kompatibilis modellkatalógust olvas be                                                                                                        |

A **Model providers** választó a beállítókártyákat szűri. A kiválasztott szűrő azonnal elmentődik, és a következő látogatáskor visszaáll. A **Show all providers** törli a szűrőt. Az **Add custom provider** megnyitja az egyedi szolgáltató párbeszédpaneljét, a szűrőt változatlanul hagyva.

<a id="provider-state-marker"></a>
### Szolgáltatói állapotjelző

A szűrőnkénti számozott kör a szolgáltató állapotát foglalja össze. A szűrőgomb maga változatlan.

<img src="../setup/setup-models-top.jpg" width="95%" alt="A modellszolgáltató-beállítás oldala">

| Szolgáltatói állapot | Számozott kör |
| --- | --- |
| Offline | Inaktív megjelenés |
| Online, a szolgáltató ki van kapcsolva | Inaktív középpont vékony sárga kerettel |
| Online, a szolgáltató be van kapcsolva | Sárgával kitöltött aktív megjelenés |

A jelző a szolgáltató elérhetőségét és a szolgáltatói kapcsolót mutatja. A modellkapcsolók függetlenek, és a szolgáltató-beállításon belül kezelhetők.

---

| Ismert szolgáltató beállítása                                                         | Egyedi beállítás                                                                 | Egyedi szolgáltató                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="../setup/setup-models-01.jpg" height="300px" alt="Modellbeállítási munkaterület"> | <img src="../setup/setup-models-02.jpg" height="300px" alt="Modellbeállítási munkaterület"> | <img src="../setup/setup-models-03.jpg" height="300px" alt="Modellbeállítási munkaterület"> |

---

<a id="connect-a-provider"></a>
## Szolgáltató csatlakoztatása

A beállítási folyamat a **Setup models** oldalon:

1. Kiválasztásra kerül egy szolgáltató, az **Open setup** pedig megnyitja a párbeszédpaneljét.
2. Megadható a helyi cím és port, vagy a felhős szolgáltató API-kulcsa.
3. A **Read Models** betölti a katalógust.
4. Engedélyezhetők a katalógus azon bejegyzései, amelyeket meg kíván tartani.
5. A **Save Configuration** elmenti a beállítást.
6. A szolgáltató bekapcsolása az állapot online jelzését követően történik.

Az új szolgáltató-konfigurációk letiltva indulnak. Az elérhetetlenné vált, engedélyezett szolgáltató automatikusan kikapcsol, így egy nem elérhető modell nem maradhat aktív.

<img src="../setup/setup-models-04.jpg" width="600px" alt="Modellbeállítási munkaterület">

<a id="use-an-installed-provider-cli"></a>
### Telepített szolgáltató-CLI használata

Az OpenAI, az Anthropic, a Google Gemini, az OpenCode és a Grok futtatható a helyben telepített parancssori klienseken. A CairnMark ilyenkor nem küld közvetlen API-kéréseket. A parancsok rendre: `codex`, `claude`, `gemini`, `opencode` és `grok`.

A CLI-t a CairnMarkon kívül telepítik, hitelesítik és konfigurálják. A **Configure provider** párbeszédpanelen a **Read Models** területen a **Via CLI** kapcsoló engedélyezi a CLI-átvitelt. A **Read Models** kilistázza a CLI által szolgáltatott modellbejegyzéseket, a **Save Configuration** elmenti őket, a szolgáltató pedig a szokásos módon engedélyezhető.

A kapcsoló **CLI installed** feliratot mutat, ha a futtatható fájl megtalálható. Ellenkező esetben letiltva marad, és a **CLI not installed** feliratot mutatja. A CLI elérhetősége dönti el egy elmentett CLI-szolgáltató esetében is, hogy jelezhet-e online állapotot, és engedélyezhető-e.

<img src="../setup/provider-cli.jpg" width="600px" alt="Modellbeállítási munkaterület">

Bekapcsolt **Via CLI** esetén:

- Az API-kulcs mező figyelmen kívül marad. A CLI saját hitelesítést és konfigurációt használ. A korábban elmentett CairnMark API-kulcs a későbbi, közvetlen API-használatra megmarad, és nem kerül átadásra a CLI-folyamatnak.
- A **Read Models** a telepített kliensből olvas. A Codex, a Claude és a Gemini a helyi konfigurációjában megtalált modellt használja, vagy a **Client-configured default** feliratot mutatja, ha nincs explicit modell. Az OpenCode és a Grok visszaadhatja a CLI-jükben elérhető modelllistákat.
- A visszaadott bejegyzések a szokásos modellkapcsolókat használják. A **Client-configured default** a szolgáltató-kliens teljes egészében kezelt modellválasztást jelenti.
- A modellválasztók megnevezik az átvitelt, például `OpenCode.CLI::model-name` vagy `OpenAI.CLI::Client-configured default` alakban.
- A chat, a benchmark létrehozása, a benchmark-futtatások és a modellalapú kiértékelés a CLI-átvitelt használja, ha a kiválasztott szolgáltató CLI módban van elmentve.

Kikapcsolt **Via CLI** esetén, egy új katalógusbeolvasás és mentés után visszatér a közvetlen API-kulcsos mód. Mindkét átvitel egyetlen szolgáltatói be/ki állapotot oszt. A mentett átvitel dönti el, hogy melyik katalógus és végrehajtási út használatos.

A CLI-mód csak szövegkéréseket támogat. A CairnMark-csatolmányok és a CairnMark MCP-eszközhívások a CLI-adaptereken keresztül nem érhetők el.

<a id="local-endpoint-examples"></a>
### Helyi végpontok példái

Tipikus helyi értékek:

- llama.cpp: `http://127.0.0.1` és `8080` port
- vLLM: `http://127.0.0.1` és `8001` port
- egy asztali, OpenAI-kompatibilis szerver: a megjelenített host és port, gyakran `http://127.0.0.1:1234`

A futó szerver által megadott értékek az érvényesek. A CairnMark maga localhoston marad kötve, miközben egy másik helyi végpontot ér el.

---

<a id="add-a-custom-provider"></a>
## Egyedi szolgáltató hozzáadása

Az **Add custom provider** olyan helyi alkalmazásokhoz szolgál, amelyek OpenAI-kompatibilis modellkatalógust és chat-completions API-t nyújtanak. A párbeszédpanel a következőket kéri:

1. Egyedi megjelenítendő nevet.
2. A szerver címét és portját.
3. API-kulcsot, csak ha a helyi szerver kéri azt.

A katalógus beolvasása, a modellek kiválasztása és mentése fejezi be a beállítást.

---

<a id="api-key-handling"></a>
## Az API-kulcsok kezelése

A felhős szolgáltatók kulcsai titkosítva kerülnek tárolásra a helyi gépen. A titkosítókulcs külön helyen, a `.secret/encryption.key` fájlban tárolódik. A mentett kulcsok nem kerülnek vissza a böngészőbe.

Az `instance/` és a `.secret/` együttesen kerül mentésre. Csak az adatbázisok visszaállítása olvashatatlanná teszi a titkosított hitelesítő adatokat.

---

<a id="model-parameters"></a>
## Modellparaméterek

A helyi llama.cpp- és vLLM-modellek alapértelmezett mintavételezési paramétereket adhatnak ki. A CairnMark szerverenként, `provider::model` kulccsal gyorsítótárazza őket. A paraméterablak későbbi megnyitásakor a gyorsítótárat olvassa.

Egy helyi modell gyorsítótárazott sorának törlése esetén az ablak következő megnyitásakor friss alapértékek kerülnek beolvasásra. Az ablakban módosított extra paraméterek csak az adott munkamenetre érvényesek. A **Save setup** csak a **[chat guide](chat.md)**-ban ismertetett fő chat mezőket menti.

---

<a id="model-setup-and-capabilities"></a>
## Modellbeállítás és képességek

A szolgáltató-beállítás minden modellnél található egy **Model setup** gomb. Ez megnyitja a **Model settings** modális ablakot, amelyben a kontextusméret és a képességjelölők akkor határozhatók meg, ha a szolgáltató nem adja őket API-n keresztül (felhős szolgáltatók).

<img src="../setup/model-setup.jpg" width="400px" alt="Modellbeállítási munkaterület">

- **n_ctx**: a kontextusméret tokenben. A llama.cpp esetén a kiszűrt kiindulási módot követi (`n_ctx`, `fit_off` vagy `fit_on`). Felhős szolgáltatóknál a kiválasztott API-szinthez tartozóan tárolódik (alapértelmezés: `Free`).
- **Modalities**: kép-, videó- és hangbemenet támogatása. A mentett értékek irányítják a chaten a médiafeltöltés gombjait.
- **Chat template capabilities**: eszköshívás- és eszköztámogatási jelölők. A mentett értékek irányítják az eszközképességet jelző ikont és az eszközszimbólumot a modellválasztókban.
- **API tier**: csak felhős szolgáltatóknál. A szint a hozzáférési kulcshoz illik, a kontextusméret szintenként kerül mentésre. A chat állapotsora az `API::<tier>` formátumot mutatja (például `API::Plus`).

Alapértelmezések: `4096` token az `n_ctx` esetén, minden modális- és eszközkapcsoló kikapcsolva, szint: `Free`. A mentett képességadatok ikonként is megjelennek a modellnevek mellett a beállítási listában, valamint az alkalmazás egészében a modellválasztó-legördítőkben.

---

<a id="model-selector-provider-filter"></a>
## Szűrő a modellválasztóban

A chat, a benchmark létrehozása és a benchmark-futtatás oldalain a modellválasztó-legördítőkben a lista felett kompakt szolgáltatószűrő található.

<img src="../chat/model-filter.jpg" width="400px" alt="Modellbeállítási munkaterület">

- Az **All** mindig elérhető, és minden aktív modellt megjelenít.
- További gombok csak az online és engedélyezett szolgáltatók esetén jelennek meg.
- Egy szolgáltató gomb a legördítőt annak a szolgáltatónak a modelljeire szűkíti.
- Minden oldal megjegyzi a saját szűrőjét, és újramegnyitáskor visszaállítja azt.

<a id="troubleshooting"></a>
## Hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| Egy szolgáltató nem engedélyezhető | Ellenőrizni kell, hogy a konfiguráció mentve van-e, továbbá a címet, a portot, az API-kulcs típusát, a fiókjogosultságokat és a szolgáltató elérhetőségét. Hitelesítő adatok módosítása után a katalógust újra be kell olvasni. vLLM esetén a szervernek betöltött modellel kell rendelkeznie. |
| Egy modell hiányzik a chat- vagy benchmark-oldalról | A szolgáltató legyen online és engedélyezve, a modellkapcsoló pedig bekapcsolva. Modellkapcsolók módosítása után a konfigurációt el kell menteni. Élő, egymodell-szolgáltatónál a szerver modellváltása után az oldal újratöltése szükséges. |
| Egy felhős katalóguslekérés nem sikerül | A szolgáltatói hibák titkos adatok feltárása nélkül foglalhatók össze. A kulcs a kiválasztott szolgáltatóhoz kell tartozzon. Egy Groq kulcs például nem használható xAI Grok kulcsként. Ha a kulcsot elfogadják, de a katalógus-hozzáférés megtagadásra kerül, akkor a szolgáltató irányítópultjában található számlázási és használati jogosultságok az érvényesek. |
| Egy CLI-szolgáltató nem tud modellt beolvasni vagy kérést futtatni | Ellenőrizni, hogy a CLI a `PATH`-on van-e, és a beállítási párbeszédpanel a **CLI installed** feliratot mutatja-e. A szolgáltató-klienst közvetlenül futtatva igazolni kell, hogy hitelesítve van, és a jelenlegi konfigurációjával kérést hajt végre. A szolgáltató-beállítást újra megnyitva a **Read Models** parancs futtatása és a frissített CLI-katalógus mentése szükséges. A **Client-configured default** a szolgáltató-CLI konfigurációjában módosítható. A **Via CLI** kikapcsolása egy mentett API-kulcs-konfigurációval helyreállítja a közvetlen API-hozzáférést. |