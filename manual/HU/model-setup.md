# Modell-szolgáltató beállítása

---

| <a href="../model-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/model-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="model-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

---

A CairnMark egy szolgáltató-munkaterületet használ a helyi kiszolgálók, a
hostolt API-k és az OpenAI-kompatibilis egyedi végpontokhoz. Egy modell csak
akkor válik elérhetővé a chat és a benchmark oldalakon, amikor a szolgáltatója
elérhető, és mind a szolgáltató, mind a modell engedélyezve van.

<img src="../setup/setup-models.jpg" width="82%" alt="A modell-szolgáltató beállítási oldal">

---

## Támogatott szolgáltatótípusok

| Típus | Szolgáltatók | Felfedezési viselkedés |
| --- | --- | --- |
| Helyi, több modell | llama.cpp | Elolvassa az aktuális katalógust, és elmenti az egyes modellkapcsolókat |
| Helyi, egy modell | vLLM | Elmenti a végpontot, és az aktuálisan betöltött modellt valós időben olvassa |
| Hostolt API-k | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | API-kulccsal elolvassa a szolgáltató katalógusát, és elmenti a modellkapcsolókat; a kiválasztott szolgáltatók alternatívaként telepített CLI-t is használhatnak |
| Egyedi | Bármely kompatibilis helyi végpont | Egy OpenAI-kompatibilis `/v1/models` katalógust olvas be |

A **Model providers** (modell-szolgáltatók) választó a beállítási kártyákat
szűri. A kiválasztott szűrő azonnal elmentődik, és a következő látogatáskor
visszaáll. A **Show all providers** (Összes szolgáltató megjelenítése) törli a
szűrőt; az **Add custom provider** (Egyedi szolgáltató hozzáadása) a
szűrőt változtatás nélkül nyitja meg az egyedi-szolgáltató párbeszédpanelen.

### Szolgáltatói állapotjelző

A szűrő minden szolgáltatójában lévő számozott kör a szűrőgomb megváltoztatása
nélkül tömör állapot-összefoglalót ad:

<img src="../setup/setup-models-top.jpg" width="95%" alt="A modell-szolgáltató beállítási oldal">

| Szolgáltatói állapot | Számozott kör |
| --- | --- |
| Offline | Inaktív megjelenés |
| Online, a szolgáltató ki van kapcsolva | Inaktív középpont vékony sárga kerettel |
| Online, a szolgáltató be van kapcsolva | Sárgával kitöltött, aktív megjelenés |

A jelző a szolgáltató elérhetőségét és a szolgáltató szintű kapcsolóját tükrözi.
A modellkapcsolók függetlenek maradnak, és a szolgáltató beállításán belül
kezeljük őket.

---

| Ismert szolgáltató beállítása                                                         | Egyedi beállítás                                                                 | Egyedi szolgáltató                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="../setup/setup-models-01.jpg" height="300px" alt="Modell beállítási munkaterület"> | <img src="../setup/setup-models-02.jpg" height="300px" alt="Modell beállítási munkaterület"> | <img src="../setup/setup-models-03.jpg" height="300px" alt="Modell beállítási munkaterület"> |

---

## Szolgáltató csatlakoztatása

1. Nyisd meg a **Setup models** (Modellek beállítása) elemet, és válassz
   szolgáltatót.
2. Válaszd a **Open setup** (Beállítás megnyitása) lehetőséget.
3. Add meg a helyi címet és portot, vagy a hostolt szolgáltató API-kulcsát.
4. Válaszd a **Read Models** (Modellek beolvasása) lehetőséget.
5. Engedélyezd a katalógusbejegyzéseket, amelyeket a CairnMark meg akar tartani.
6. Válaszd a **Save Configuration** (Konfiguráció mentése) lehetőséget.
7. Kapcsold be a szolgáltatót, miután az állapota online értéket jelez.

Az új szolgáltató-konfigurációk kikapcsolt állapotban indulnak. Ha egy
engedélyezett szolgáltató nem érhető el, a CairnMark kikapcsolja, hogy egy
nem elérhető modell ne maradhasson véletlenül aktív.

<img src="../setup/setup-models-04.jpg" width="600px" alt="Modell beállítási munkaterület">

### Telepített szolgáltató-CLI használata

Az OpenAI, az Anthropic, a Google Gemini, az OpenCode és a Grok futtatható a
helyileg telepített parancssori klienseiken keresztül is, ahelyett, hogy a
CairnMark közvetlen API-kéréseket küldene. A támogatott szolgáltatók a
`codex`, `claude`, `gemini`, `opencode` és a `grok`.

1. Telepítsd, hitelesítsd és konfiguráld a szolgáltató CLI-ját a CairnMarkon
   kívül.
2. Nyisd meg a szolgáltató **Configure provider** (Szolgáltató konfigurálása)
   párbeszédpaneljét.
3. A **Read Models** (Modellek beolvasása) területen kapcsold be a **Via CLI**
   (CLI-n keresztül) kapcsolót.
4. Válaszd a **Read Models** (Modellek beolvasása) lehetőséget, tekints át a
   CLI által megadott modellbejegyzést vagy bejegyzéseket, majd válaszd a
   **Save Configuration** (Konfiguráció mentése) lehetőséget.
5. Engedélyezd a szolgáltatót a szokásos módon.

A CairnMark ellenőrzi, hogy a megfelelő futtatható fájl elérhető-e. A kapcsoló
akkor mutat **CLI installed** (CLI telepítve) feliratot, ha használható;
ellenkező esetben kikapcsolt marad, és a **CLI not installed** (CLI nincs
telepítve) feliratot mutatja. A CLI elérhetősége határozza meg azt is, hogy a
mentett CLI-szolgáltató jelezhet-e online állapotot, és engedélyezhető-e.

<img src="../setup/provider-cli.jpg" width="600px" alt="Modell beállítási munkaterület">

Amíg a **Via CLI** (CLI-n keresztül) be van kapcsolva:

- A CairnMark figyelmen kívül hagyja az API-kulcs mezőjét, és a CLI saját
  hitelesítését és konfigurációját használja. A korábban mentett CairnMark
  API-kulcs a későbbi közvetlen API-használatra megmarad, de nem kerül átadásra
  a CLI folyamatnak.
- A **Read Models** (Modellek beolvasása) a telepített kliensből olvas. A Codex,
  a Claude és a Gemini a helyi konfigurációjában megtalált modellt használja,
  vagy akkor adja ki a **Client-configured default** (Kliens által
  konfigurált alapértelmezett) értéket, ha nincs explicit modell található. Az
  OpenCode és a Grok a rendelkezésre álló CLI-modelllistáit adhatja vissza.
- A visszaadott bejegyzések a CairnMark normál modellkapcsolóit használják.
  Engedélyezd azokat a modelleket, amelyek meg kelljen jelenniük a választókban;
  a **Client-configured default** (Kliens által konfigurált alapértelmezett)
  azt a modellválasztást jelenti, amelyet teljesen a szolgáltató-kliens kezel.
- A modellválasztók explicit módon azonosítják az átvitelt, például
  `OpenCode.CLI::model-name` vagy `OpenAI.CLI::Client-configured default`.
- A chat, a benchmark létrehozása, a benchmark futtatása és a modellalapú
  kiértékelés a CLI átvitelt használja, amikor a kiválasztott szolgáltató CLI
  módban van mentve.

Kapcsold ki a **Via CLI** (CLI-n keresztül) kapcsolót, olvasd be újra az API
katalógust, és mentsd, hogy visszatérj a közvetlen API-kulcs módba. A két
átvitel megosztja egyetlen szolgáltató-szintű be/ki állapotot, de a mentett
átvitel-választás határozza meg, hogy a CairnMark melyik katalógust és
végrehajtási utat használja.

A CLI mód jelenleg csak szövegkéréseket támogat. A CairnMark csatolmányai és a
CairnMark MCP eszköshívásai nem érhetők el ezeken a CLI-adaptereken keresztül.

### Helyi végpont példák

Tipikus helyi értékek:

- llama.cpp: `http://127.0.0.1` és `8080` port;
- vLLM: `http://127.0.0.1` és `8001` port; és
- egy asztali OpenAI-kompatibilis kiszolgáló: a megjelenített host és port,
  gyakran `http://127.0.0.1:1234`.

Használd a futó kiszolgáló által jelentett értékeket. A CairnMark a localhosthoz
kötött, akkor is, ha másik helyi végpontot ér el.

---

## Egyedi szolgáltató hozzáadása

A **Add custom provider** (Egyedi szolgáltató hozzáadása) opciót akkor használd,
ha egy helyi alkalmazás OpenAI-kompatibilis modellkatalógust és
chat-completions API-t biztosít.

1. Adj meg egy egyedi megjelenítési nevet.
2. Add meg a kiszolgáló címét és portját.
3. Csak akkor adj API-kulcsot, ha az a helyi kiszolgáló igényli.
4. Olvasd be a katalógust, válassz modelleket, és mentsd.

---

## API-kulcs kezelése

A hostolt szolgáltatók kulcsai titkosítva kerülnek írásra a
`instance/cairnmark.db` fájlba. A titkosító kulcs külön helyen, a
`.secret/encryption.key` fájlban tároljuk. A mentett kulcsok soha nem kerülnek
vissza a böngésző JavaScriptjébe.

Mentsd ki az `instance/` és a `.secret/` mappákat együtt. Ha csak az
adatbázisokat állítod vissza, a titkosított hitelesítő adatok nem lesznek
olvashatók.

---

## Modellparaméterek

A helyi llama.cpp és vLLM modellek egy `/props` végpontból alapértelmezett
minta-vételparamétereket is közzétehetnek. A CairnMark ezeket az értékeket
szolgáltatóanként `provider::model` kulccsal gyorsítótáazza az
`instance/parameters.db` fájlban. A paraméter párbeszédpanel későbbi
megnyitása a gyorsítótárból olvas.

Ha kitörölsz egy gyorsítótárazott helyi sort, a következő megnyitáskor a
párbeszédpanel friss alapértelmezéseket tölt be. A párbeszédpanel extra
paraméterei csak a munkamenetre érvényesek; a **Save setup** (Beállítás mentése)
csak a **[chat guide](chat.md)** (chat útmutató)ban dokumentált fő chat mezőket
menti.

---

## Modellbeállítás és képességek

A szolgáltató beállításánkénti minden modell sorhoz tartozik egy **Model setup**
(Modell beállítása) gomb. Ez egy **Model settings** (Modellbeállítások)
párbeszédpanelt nyit meg, ahol a kontextusméret és a képességet jelző kapcsolók
meghatározhatók, ha a szolgáltató nem teszi őket API-n keresztül elérhetővé
(hostolt szolgáltatók).

<img src="../setup/model-setup.jpg" width="400px" alt="Modell beállítási munkaterület">

- **n_ctx** – a kontextusméret tokenben. A llama.cpp esetén a felismert induló
  módot követi (`n_ctx`, `fit_off` vagy `fit_on`); a hostolt szolgáltatóknál a
  kiválasztott API-szinthez tároljuk (alapértelmezés: `Free`).
- **Modalities** (Modalitások) – vizuális, videós és hangos bemenet támogatása.
  A mentett értékek irányítják a chatben a médiafeltöltés gombokat.
- **Chat template capabilities** (Chat-sablon képességek) – eszköshívás- és
  eszköztámogatás-jelzők. A mentett értékek irányítják az eszközképességet
  jelző indikátort és az eszközigont a modellválasztókban.
- **API tier** (API-szint) – csak hostolt szolgáltatóknál. Válaszd ki a
  hozzáférési kulcsnak megfelelő szintet; a kontextusméret szintenként van
  mentve. A chat állapotsora az `API::<tier>` értéket mutatja (például
  `API::Plus`).

Az alapértelmezések: `4096` token az `n_ctx` esetén, minden
modalitás/eszközkapcsoló kikapcsolva, valamint a `Free` szint. A mentett
képességi adatok ikonként is megjelennek a modellnevek mellett a beállítási
listában, valamint az alkalmazás modellválasztó-legördülőlistáiban.

---

## Modellválasztó szolgáltatószűrő

A chat, a benchmark létrehozása és a benchmark futtatása oldalakon lévő
modellválasztó-legördülőlisták a lista felett egy tömör szolgáltatószűrőt
tartalmaznak.

<img src="../chat/model-filter.jpg" width="400px" alt="Modell beállítási munkaterület">

- Az **All** (Összes) mindig elérhető, és minden aktív modellt megjelenít.
- A további gombok csak azokra a szolgáltatókra jelennek meg, amelyek online
  és engedélyezve vannak.
- Ha kiválasztasz egy szolgáltatót, a legördülőlista arra a szolgáltatóra
  szűkíti a modelleket.
- Minden oldal a helyi adatbázisban megjegyzi a saját kiválasztott szűrőjét, és
  az oldal újbóli megnyitásakor visszaállítja azt.

## Hibaelhárítás

### Egy szolgáltatót nem lehet engedélyezni

- Erősítsd meg, hogy a konfiguráció mentve lett.
- Ellenőrizd a címet, a portot, az API-kulcs típusát, a fiókok jogosultságait és
  a szolgáltató elérhetőségét.
- Olvasd be újra a katalógust a hitelesítő adatok megváltoztatása után.
- vLLM esetén erősítsd meg, hogy a kiszolgálónak jelenleg van betöltött modellje.

### Egy modell hiányzik a chat vagy a benchmark oldalakról

- Erősítsd meg, hogy a szolgáltató online és engedélyezve van.
- Erősítsd meg, hogy a modellkapcsoló engedélyezve van.
- Mentsd a konfigurációt a modellkapcsolók megváltoztatása után.
- Élő, egy modellt kiszolgáló szolgáltató esetén töltsd újra az oldalt, miután a
  kiszolgáló megváltoztatta a modellt.

### Egy hostolt katalóguskérés nem sikerül

A szolgáltatói hibák szándékosan összefoglalva jelennek meg, hogy ne
szivároghassanak titkok. Ellenőrizd, hogy a kulcs a kiválasztott
szolgáltatóhoz tartozik-e; például egy Groq kulcs nem xAI Grok kulcs. Ha a kulcs
elfogadott, de a katalógus-hozzáférés megtagadott, ellenőrizd a számlázási vagy
használati jogosultságokat a szolgáltató irányítópultján.

### Egy CLI-szolgáltató nem tud modelleket beolvasni vagy kérést futtatni

- Erősítsd meg, hogy a CLI elérhető a `PATH`-on, és a beállítási párbeszédpanel
  a **CLI installed** (CLI telepítve) feliratot mutatja.
- Futtasd közvetlenül a szolgáltató-klienst, és erősítsd meg, hogy hitelesítve
  van, valamint hogy a jelenlegi helyi konfigurációjával kérést be tud fejezni.
- Nyisd meg újra a szolgáltató beállítását, válaszd a **Read Models** (Modellek
  beolvasása) lehetőséget, és mentsd a frissített CLI-katalógust.
- Ha a CairnMark a **Client-configured default** (Kliens által konfigurált
  alapértelmezett) értéket mutatja, váloztasd meg a modellt a szolgáltató-CLI
  konfigurációjában, ha másik modell szükséges.
- Kapcsold ki a **Via CLI** (CLI-n keresztül) kapcsolót, és mentsd API-kulcs
  konfigurációt, ha közvetlen API-hozzáférés preferable.