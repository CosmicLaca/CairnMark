# Keskustelutyötila

---

| <a href="../chat.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/chat.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/chat.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/chat.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/chat.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/chat.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/chat.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./chat.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/chat.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/chat.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Kotisivu on keskustelutyötila. Siinä ovat mallinvalitsin, järjestelmäkehotteet, generointisäätimet, liitteet, keskusteluvälilehdet, tallennetut keskustelut, haku ja MCP-työkalut.

<img src="../chat/chat-main.jpg" width="82%" alt="CairnMarkin kotisivu, jossa keskustelutyötila, mallinvalitsin ja viestinmuodostin">

## Sisällysluettelo

1. [Aloittaminen](#1-getting-started)
2. [Generointisäätimet](#2-generation-controls)
3. [Keskustelut](#3-conversations)
4. [Vastaukset](#4-replies)
5. [Liitteet](#5-attachments)
6. [MCP-työkalut](#6-mcp-tools)
7. [Haku ja tunnisteet](#7-search-and-tags)
8. [Vianmääritys](#8-troubleshooting)

**Nopeat löydökset**

| Aihe | Kappale |
| --- | --- |
| Mallin valinta kyvykkyyden, nopeuden tai laadun mukaan | [1.2](#12-model-list-filters) |
| LoRA-sovitteet | [1.4](#14-lora-adapters-llamacpp) |
| Spekulatiivinen dekoodaus | [1.5](#15-speculative-decoding-llamacpp) |
| Context koon rajaaminen | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Keskustelukohtaiset asetukset | [3.2](#32-per-tab-setup) |
| Mallien vertailu samalla kehotteella | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Vastausten uhanilmaisin | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Vanhojen viestien löytäminen | [7](#7-search-and-tags) |
| Keskustelujen varmuuskopiointi ja siirto | [3.6](#36-save-load-import-and-export) |
| Teksti- ja Markdown-liitteiden kieliopintarkistus | [5.2](#52-grammar-check-languagetool) |
| Mallille tarjottavien työkalujen rajaaminen | [6](#6-mcp-tools) |

---

## 1. Aloittaminen

### 1.1 Ensiviesti

Viesti edellyttää kytkettyä mallia. Palveluntarjoajat ja mallit kytketään kohdassa **[Setup models](model-setup.md)**. Malli valitaan kohdassa **Active model for the chat**. Järjestelmäkehotteet ja generointiasetukset ovat valinnaisia. **Send** lähettää viestin.

Jokainen avustajan kupla näyttää palveluntarjoajan, mallin, vastausajan, token-määrät ja pyyntösisällön (**Show API request body**). **Use this model** valitsee kuplan mallin uudelleen, jos se on vielä käytettävissä.

<img src="../chat/dialog-01.jpg" width="82%" alt="Keskusteluavustajan vastauksen tiedot">

### 1.2 Malliluettelon suodattimet

Valitsimen yläpuolella olevat palveluntarjoajapainikkeet rajaavat luettelon yhteen palveluntarjoajaan. Alla oleva kuvakerivi suodattaa kyvykkyyden, nopeuden ja laadun mukaan. Kuvake muuttuu vihreäksi, kun sen suodatin on päällä, ja harmaaksi, kun se on pois päältä.

| Suodatin | Tasot | Logiikka |
| --- | --- | --- |
| Kyvykkyys | image, video, audio, tools, reasoning, speculative decoding | **AND**: image + speculative decoding luettelee vain mallit, joilla on molemmat |
| Nopeus | viisi tasoa (4.5) | **OR**: ei valintaa tai kaikki viisi valittuna kytkee suodattimen pois päältä |
| Laatu | hymiö arvoa yli 4, neutraali naamio 3–4, surullinen naamio alle 3 (4.6) | **OR**: mallit, joilla ei ole laatuarvoa, piilotetaan, kun mikä tahansa kuvake on päällä. Kaikki kolme kuvaketta luettelevat jokaisen mallin, jolla on laatuarvo. Ei valintaa kytkee suodattimen pois päältä |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Malliluettelo, joka on suodatettu palveluntarjoajan, kyvykkyyden, nopeuden ja laadun kuvakkeiden mukaan">

Palveluntarjoaja, kyvykkyys, nopeus, laatu ja nimenhaku yhdistyvät **AND**-operaattorilla. Tulos voi olla tyhjä.

### 1.3 Tallennettu asetelma

**Save setup** tallentaa valitun mallin, järjestelmäkehotteet, temperature, top p, top k, min p, seed ja viimeisten viestien rajan. Lisäparametrin modaalia ei tallenneta.

<img src="../chat/chat-setup.jpg" width="30%" alt="Save setup -painike ja tallennetut lomakkeen arvot">

### 1.4 LoRA-sovitteet (llama.cpp)

**LoRA setup** mallinvalitsimen alapuolella hallinnoi valitun llama.cpp-mallin LoRA-sovitteita.

<img src="../chat/chat-lora.jpg" width="40%" alt="Keskustelun säätimet: streaming, reasoning, context ja compaction -valinnat">

| Toiminto | Käyttäytyminen |
| --- | --- |
| Open | Tarkistaa, onko mallilla LoRA-tietoja. Ilman LoRA-tietoja modaali näyttää viestin. |
| Load | Ottaa mallin tallennetut LoRA-asetukset käyttöön. Jos tallennettuja asetuksia ei ole, luettelo esittää llama.cpp:ssä parhaillaan ladatut sovitteet. |
| Reload LoRA list | Lukee sovitteet luettelon uudelleen llama.cpp:stä ja korvaa modaalin luettelon. |
| Soviterivi | On/Off-kytkin ja `scale` (askel `0.1`). Off asettaa skaalaksi `0` ja poistaa syötön käytöstä. On ottaa syötön käyttöön oletuksella skaalalla `1`. |
| Save LoRA setting | Tallentaa kytkimet ja skaalat mallikohtaisesti. |

Keskustelupyyntö sisältää LoRA-asetukset, kun mallissa on LoRA päällä ja tallennettuja asetuksia on olemassa. Käytössä olevat sovitteet käyttävät tallennettua skaalaansa, pois käytöstä olevat sovitteet käyttävät arvoa `0`.

Vastaus näyttää LoRA-kuvakkeen pyyntösisällön kuvakkeen vieressä, kun jokin käytetty skaala on yli `0`. Kuvakeikkunasta ilmenee nimet ja skaalat. LoRA setup -kehyksessä näkyy sama kuvake, jos tallennettuja asetuksia on olemassa.

### 1.5 Spekulatiivinen dekoodaus (llama.cpp)

Spekulatiivinen dekoodaus nopeuttaa generointia. Luonnosmechanismi ehdottaa useita tokeneja, ja päämalli pitää vastaanotetut. CairnMark tunnistaa määritetyt **MTP** (mukaan lukien integroitu MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** ja **n-gram** -spekulaation. Kaikki mekanismit jakavat yhden kyvykkyyskuvakkeen. Kuvakeikkunasta ilmenee tunnistetun mekanismin nimi.

**Set more parameters** paikalliselle llama.cpp-mallille avattaessa tunnistetaan ja tallennetaan sen spekulatiivisen dekoodauksen tuki. Tallennettu tulos, mukaan lukien "unsupported", käytetään uudelleen myöhemmissä avauksissa. llama.cpp-käynnistysmäärityksen muutoksen jälkeen **Delete from local DB** ja modaalin avaaminen uudelleen toistaa tunnistuksen.

<img src="../chat/model-params.jpg" width="80%" alt="Keskustelun säätimet: streaming, reasoning, context ja compaction -valinnat">

Kuvake näkyy tuettujen mallien vieressä, otsikossa **Additional model parameters** ja suodattimena keskustelun mallinvalitsimen alla. Suodatin luettelee vain mallit, joilla on tunnistettu tuki. Kuvake kertoo, että ladattu malli on määritetty spekulaatiota varten. Se ei kerro, hyväksyikö tietty vastaus luonnostokeneja.

Avustajan kupla näyttää kuvakkeen, kun sen vastaus käytti spekulaatiota. Kuvakeikkunasta ilmenee mekanismin nimi ja llama.cpp:n ilmoittamat tiedot: luotujen tokenien määrä, hyväksyttyjen tokenien määrä ja hyväksymisprosentti.

Jotkut luonnosmallit toimivat vain tietyntyyppisen perusmallin tai LoRA:n kanssa. Vain dokumentoidut yhdistelmät ovat yhteensopivia. Paritettu LoRA ja MTP ladataan samassa llama.cpp-presetissä, suositellulla LoRA-skaalalla. Luonnosmalli kiinnitetään, kun malliinstanssi käynnistyy. LoRA-skaalat voivat muuttua pyyntökohtaisesti.

llama.cpp voi automaattisesti poimia `mtp-*.gguf`-sivutiedoston, joka on tallennettu päämallin vierelle, vaikka aktiivinen preset ei nimeäisi sitä. Erilliset spekulaatiota ja spekulaatiota käyttämättömät määritykset edellyttävät, että sivutiedostot tallennetaan päämallin kansion ulkopuolelle ja viitataan niihin vain spekulaatiopresetistä. Spekulaatiota ei voi luotettavasti kytkeä pois päältä yksittäiselle pyynnölle. Taattu ei-spekulatiivinen ajo edellyttää llama.cpp-määritystä, joka käynnistetään ilman luonnosmekanismia.

### 1.6 Context ja parametrit llama.cpp-presetiä kohti

llama.cpp-mallin context-koko riippuu aktiivisesta käynnistyspresetistä (muisti, GPU, välimuisti tai spekulaatiomääritykset). CairnMark tallentaa contextin ja malliparametrit erikseen kutakin presetiä varten.

**Set more parameters** lukee ja tallentaa valitun paikallisen mallin nykyisen context koon ja parametrit. Mallimerkinnässä näkyy aktiivisen presetin tallennettu context. Preset-tunnuksen vieressä oleva tietokuvake näyttää presetin tiedot.

Toinen preset lasketaan eri asetelmaksi. Context-mittari näyttää tällöin tuntemattoman contextin, ja **Set more parameters** -indikaattori muuttuu punaiseksi, kunnes parametrit luetaan uudelleen kyseiselle presetille.

Keskustelun malliluettelossa punainen piste ja lämmin tausta merkitsevät malleja, joiden parametrit ovat lukemattomia nykyiselle presetille. Merkki katoaa lukemisen jälkeen.

Malli, jota llama.cpp ei voi ladata nykyisellä presetillä, merkitään saatavattomaksi malliluettelossa. Pieni avauspainike mallin vieressä poistaa merkin. Parametrit luetaan sen jälkeen uudelleen.

---

## 2. Generointisäätimet

<img src="../chat/chat-controls.jpg" width="80%" alt="Keskustelun säätimet: streaming, reasoning, context ja compaction -valinnat">

### 2.1 Streaming, välimuisti, painot, uhanilmaisin ja keskeytys

| Säädin | Vaikutus |
| --- | --- |
| **Stream responses** | Renderöi vastauksen Markdown-muodossa sen generoidessa. Pois: latauskupla näyttää merkkien edistymisen. Tallennetaan lähetyksen yhteydessä. |
| **Cache** | Kehotteen välimuisti. Päällä: keskustelun muuttumaton alku käytetään uudelleen, joten jatkokysymykset alkavat yleensä nopeammin. Pois: jokainen pyyntö käsitellään alusta asti, mikä antaa vertailukelpoiset ajat. |
| **Weights** | Antaa nykyisen pyynnön ja uudemman contextin etusijan vanhempiin vuoroihin verrattuna. Merkityksellistä keskusteluissa, joissa on useita käyttäjäpyyntöjä. Pois (oletus): historia lähetetään painottamatta. Yleinen asetus tallennetaan lähetyksen yhteydessä. |
| **Thr. Det.** | Uhan ja piilotetun haittaohjelmanilmaisin mallivastauksille. Oletuksena päällä. Pois palauttaa suodattamattomat vastaukset, esimerkiksi tietoturvatutkimusta varten. |
| **Abort** | Pysäyttää aktiivisen pyynnön ja poistaa vastaamattoman viimeisimmän viestin. Valmiit avustajan viestit säilyvät. |

Punainen **Thr. Det.** -kytkin on **Cache**-kytkimen vieressä, erillään muista säätimistä pystyviivalla. Sen asetus tallennetaan mallikohtaisesti painikkeella **Send**. Kytkimen muuttaminen ilman lähetystä ei tallenna asetusta. Toisen mallin valinta lataa sen mallin tallennetun asetuksen tai **On**, jos sellaista ei ole.

Tallennettu asetus koskee mallia CairnMarkin kaikkialla: keskustelua, mittausasetusten luontia, mittausajoja ja muita mallivastaustyönkulkuja. Sivustoilla, joissa kytkintä ei ole, mallinvalitsimen lähellä näkyy kilpimerkki. Ympyröity kilpi tarkoittaa, että ilmaisin on päällä, ja ristitty kilpi tarkoittaa, että se on pois päältä. Ilmaisin vähentää epäilyttävästä vastaussisällöstä aiheutuvaa riskiä. Se ei tunnista jokaista haitallista vastausta.

### 2.2 Reasoning

llama.cpp-malleilla, jotka tukevat reasoning effort -asetusta, **Reasoning** -kytkin ilmestyy **Stream responses** -kytkimen viereen. Päällä: mallin tarjoama taso (esimerkiksi **low**, **medium**, **xhigh**) on valittavissa. Pois: miettiminen on poistettu käytöstä pyynnölle. Kytkin on pois päältä jokaisen sivun latauksen jälkeen.

Reasoning effort ohjaa piilotettua miettimistä. Vastauksen pituus rajataan enimmäistoken-parametrilla.

### 2.3 Context ja compaction

Context-mittari arvioi syöte- ja tulostokenit mallin context koon suhteen. Paikallisella llama.cpp-mallilla koko tallennetaan käynnistyspresetiä kohti (1.6).

- **Prev. messages** pitää annettavan määrän viimeisimpiä käyttäjä/avustaja-pareja. **Send all previous** poistaa rajan.
- **Compact** tiivistää keskustelun mallin avulla. Tiivistelmästä tulee uusi lähtökohta. Automaattinen compaction suoritetaan valitussa prosentissa, kun context koko on tiedossa. Kehotteita muokataan tiedostoissa `System-prompts/compress_system.md` ja `compress_user.md`.
- Roskakuvake tiivistelmäkuplassa poistaa tiivistelmän. Aiemmat viestit tulevat uudelleen aktiiviseen contextiin, ja molemmat mittarit lasketaan uudelleen nykyisellä **Prev. messages** -arvolla.

---

## 3. Keskustelut

### 3.1 Keskusteluvälilehdet

Jokainen välilehti on itsenäinen keskustelu omilla viesteillään, context-mittarillaan ja liite luettelollaan.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Keskusteluvälilehdet keskustelun yläpuolella ja uuden välilehden lisäyspainike">

- **+** luo tyhjän välilehden (`Chat 1`, `Chat 2`, …). Enintään 10 välilehteä voi olla auki.
- Kaksinkertainen napsautus otsikolla nimeää välilehden uudelleen. `Enter` tai napsautus muualle tallentaa.
- Välilehdet ja niiden keskustelut säilyvät sivun latauksen. Ilman viestejä oleva välilehti hylätään. Yksi tyhjä välilehti näytetään, kun millään välilehdellä ei ole viestejä.
- Ensimmäistä välilehteä ei voi sulkea. **×** muilla välilehdillä poistaa välilehden ja sen viestit. **Clear chat** tekee saman aktiiviselle välilehdelle.

Haku (7), liiteakkordion (5.3), context-arvot ja tallennettujen keskustelujen toiminnot (3.6) koskevat aktiivista välilehteä.

### 3.2 Välilehtikohtainen asetelma

Välilehden otsikon vasemmalla puolella oleva hammaspyöräkuvake avaa kohdan **[välilehden nimi] tab related settings**.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Käyttäjän viesti, jossa Copy-, Re-use- ja Answer again -kuvakkeet">

- **Enable tab setup:** päällä välilehti käyttää omaa asetelmaansa. Pois päältä välilehti käyttää yleistä **Chat setup** -asetusta oikeassa sivupaneelissa.
- Välilehdellä oleva asetelma sisältää mallin, LoRA:n (päällä/pois ja skaala, mallin tallennetuista LoRA-asetuksista), järjestelmäkehotteet, generointiparametrit ja lisämalliparametrit.
- **Prev. messages** / **Send all previous messages** ohittavat välilehden yleisen historia-asetuksen. Yleiset historia-säätimet ovat lukittuna, kun välilehdellä oleva asetelma on päällä. Context-laskuri käyttää välilehden arvoa.
- **Weights** kohdassa **Generation parameters** ohittaa yleisen **Weights** -kytkimen, kun välilehdellä oleva asetelma on käytössä.
- **Set more parameters** lähtee yleisistä tallennetuista malliparametreista. **Set** tallentaa välilehtikohtaiset arvot, **Unset** tyhjentää ne. Yleiset parametrit pysyvät muuttumattomina.
- **Save setup** tallentaa asetelman välilehden kanssa. Välilehden poistaminen poistaa sen asetelman.

### 3.3 Viestitoiminnot

Käyttäjän viesteissä on kuusi kuvaketta:

- **Copy** asettaa tekstin leikepöydälle.
- **Re-use** palauttaa viestin viestikenttään muokattavaksi ja lähetettäväksi uudelleen.
- **Answer again** lähettää viestin uudelleen nykyisellä mallilla ja asetuksilla ja lisää vastauksen vastausvälilehteen (3.4).
- **Edit** avaa pyyntötekstin inline-muoktimessa. **Resend** lähettää muokatun tekstin nykyisellä mallilla ja asetuksilla ja korvaa aktiivisen vastauksen kyseiseen pyyntöön. **Cancel** sulkee muokkaimen muuttamatta pyyntöä tai vastausta. Jos muokattua pyyntöä ei voi vastata, alkuperäinen pyyntö pysyy muuttumattomana.
- **Open as new tab** luo uuden keskusteluvälilehden, joka sisältää keskustelun siihen pyyntöön/vastaus-pariin asti ja se mukaan lukien. Uutta välilehteä ei aktivoida automaattisesti. Se pitää vain valitun vastauksen kutakin pyyntöä kohti (ei ei-aktiivisia `Response n` -välilehtiä) ja jättää pois pyyntöön/vastaus-parit, jotka on rajattu pois historiasta. Pyynnön jälkeen lähetetyt viestit eivät sisälly.
- **Delete** poistaa pyynnön ja kaikki siihen liittyvät avustajan vastaukset keskustelusta. Jos pyynnössä on useita vastausvälilehtiä, kaikki ne poistetaan yhdessä. Pyynnön poistaminen palauttaa myös **Saved conversations** -valinnan oletusarvoon.

<img src="../chat/chat-icons.jpg" width="90%" alt="Käyttäjän viesti, jossa Copy-, Re-use- ja Answer again -kuvakkeet">

**Answer again** -kuvakkeen päällä käyminen esikäsittelee contextin. Molemmat mittarit näyttävät niiden arvojen pyynnön arvot, joka lähetettäisiin: historia ennen tuota viestiä, viimeisin compaction-tiivistelmä, **Prev. messages** (2.3), ei 👎-pareja (3.5), ei valitsemattomia vastausvälilehtiä. Osoittimen siirtäminen pois palauttaa nykyiset arvot.

Kun muokattua pyyntöä lähetetään uudelleen, vastaus päivitetään aktiiviseen vastaukseen ja **Saved conversations** -valinta palautuu oletusarvoon.

Avustajan kuplissa on **Raw** (muotoilematon vastaus) ja **Copy**.

Pikanäppäimet, jotka on lueteltu viestikentän yläpuolella: `Enter` lähettää, `Shift+Enter` lisää uuden rivin, `↑` muokkaa viimeisintä viestiä.

### 3.4 Vastausvälilehdet

Jokainen **Answer again** lisää **Response n** -välilehden viestin alle, enintään 10 per pyyntö.

<img src="../chat/chat-responses.jpg" width="90%" alt="Vastausvälilehdet käyttäjän viestin alla">

- Napsautus välilehdellä vaihtaa vastausta. Kuvakeikkunasta ilmenee mallin nimi.
- Viimeksi napsautettu välilehti on pyynnön oletus ja pysyy aktiivisena sivun latauksen jälkeen.
- Myöhempi pyyntö lähettää vain kunkin aiemman viestin oletusvastauksen (ensimmäisen, jos mitään ei ole valittu), **Prev. messages** -rajojen puitteissa (2.3).
- Kun vastauksia on enemmän kuin yksi, jokainen vastauskupla näyttää pienen roskakuvakkeen oikeassa yläkulmassa. Se poistaa vain sen vastauksen. Jos poistaminen jättää yhden vastauksen, jäljelle jäävä vastaus säilyy ja sen poistokuvake piilotetaan; viimeisin jäljellä oleva vastaus voidaan poistaa vain käyttäjäpyynnön poistokuvakkeella.
- **Answer again** käyttää uudelleen alkuperäiset liitteet ja pudottaa ne tyypit, joita valittu malli ei käsittele (image, audio, video).

### 3.5 Historian palaute

Jokaisessa avustajan vastauksessa on kaksi peukaloa alarivin oikeassa päässä, **#** -tunnistekuvakkeen vieressä (7.3):

- **👍 Use in history** (oletus) pitää vastauksen historiassa ja context-laskelmassa.
- **👎 Exclude from history** poistaa vastauksen ja sen käyttäjäviestin malliin lähetetystä historiasta ja context-mittareista.

<img src="../chat/chat-history.jpg" width="90%" alt="Rivi vastauksen alla, jossa Raw, Copy, tähtiarviot ja historiapeukalot">

Peukaloa voi vaihtaa milloin tahansa. Aktiivinen peukalo on sininen, passiivinen harmaa. Mittarit päivittyvät välittömästi.

### 3.7 Tallennus, lataus, tuonti ja vienti

Kaikki toiminnot koskevat aktiivista välilehteä.

| Toiminto | Vaikutus |
| --- | --- |
| **Save chat** | Tallentaa nimitetyn kopion. Välilehden otsikko on oletusnimi. |
| **Load** | Lataa valitun tallennetun keskustelun välilehdelle ja nimeää välilehden uudelleen. |
| **Replace** | Korvaa valitun tallennetun keskustelun välilehden keskustelulla. |
| **Delete** | Poistaa valitun tallennetun keskustelun ja tyhjentää välilehden. |
| **Export** | Kirjoittaa tuontikelpoisen JSON-tiedoston hakemistoon `Exported-chat/`. |
| **Import** | Tarkastaa viedyn tiedoston ja korvaa sitten välilehden historian. |

Virhekuplat, linkkien kuvakaappaukset (4.8) ja asiakirjakortit (4.9) säilyvät sivun latauksen, latauksen, viennin ja tuonnin yli.

Tiedosto `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` on esimerkki kohdasta **Import**.

<img src="../chat/chat-controls.jpg" width="70%" alt="Save chat-, Load-, Replace-, Delete-, Export- ja Import-painikkeet">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Tallennetun keskustelun valinta ja tuonti- tai vientivalintaikkuna">

---

## 4. Vastaukset

### 4.1 Code, HTML ja SVG

Vastaukset renderöivät Markdownin syntaksikorostetuilla koodilohkoilla.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Koodilohkon otsikko, jossa kielimerkintä, Copy, Save ja akkordion-nuoli">

| Lohko | Säädin | Vaikutus |
| --- | --- | --- |
| Kaikki koodi | **Copy** | Kopioi koodin. |
| Kaikki koodi | **Save** | Avaa järjestelmän tallennusvalintaikkunan ja tallentaa vain koodin, sillä päätteellä, joka vastaa kieltä. |
| Kaikki koodi | Akkordion-nuoli | Kutistaa tai laajentaa lähdetekstin. Lohkat alkavat kutistettuna 400 px korkeudella, jossa on pystysuuntainen vierityspalkki. |
| HTML | **Show** / **Code** | Vaihtaa puhdistetun esikatselun sandboxed-kehyksessä ja lähdetekstin välillä. |
| HTML | Maapallokuvake | Avaa raakana HTML:n uudessa selainvälilehdessä. |
| HTML | Kuvakuvake (**Preview HTML**) | Näyttää koko sivun kelluvana esikatseluna osoittimen ollessa päällä. Napsautus avaa tallennusvalintaikkunan sivun JPEG-kuvasta. |
| SVG (` ```svg `) | **Show** / **Code** | Vaihtaa renderöidyn vektorikuvan ja lähdetekstin välillä. |

Renderöity HTML- tai SVG-esikatselu pitää täyden korkeutensa. Akkordion-nuoli on poistettu käytöstä, kunnes **Code** näytetään uudelleen.

<img src="../chat/html-preview.jpg" width="90%" alt="HTML-koodilohko, jossa Show-, Save-, Copy-, open-in-new-tab- ja Preview HTML -säätimet ja kelluva sivuesikatselu">

<img src="../chat/chat-code02.jpg" width="90%" alt="HTML-vastaus renderöitynä esikatseluna keskustelukuplassa">

<img src="../chat/chat-code01.jpg" width="90%" alt="HTML-vastaus korostettuna lähdetekstinä keskustelukuplassa">

### 4.2 Taulun vienti

Renderöidyillä Markdown-tauluilla on vientialatunnus. Jokainen kuvake vie vain sen taulun:

| Kuvake | Tulos |
| --- | --- |
| **PDF** | A4-portsasasuuntainen PDF |
| **DOC** | Word-yhteensopiva RTF (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Markdown-taulu (`.md`) |

Jokainen kuvake avaa tavanomaisen tallennusvalintaikkunan tai selaimen latauksen, kun valintaikkuna ei ole käytettävissä. PDF-vienti edellyttää `fpdf2` Python-pakettia.

### 4.3 Vastauksen vienti

Avustajan vastauksen alatunnisteessa on neljä vientikuvaketta, kohdan **Use history** / **Exclude history** vasemmalla puolella:

| Kuvake | Tulos |
| --- | --- |
| **TXT** | Pelkkä luettava teksti (`.txt`, merkinnät poistettu) |
| **MD** | Alkuperäinen Markdown (`.md`) |
| **PDF** | A4-portsasasuuntainen PDF (`.pdf`) |
| **RTF** | Word-yhteensopiva RTF (`.rtf`) |

Jokainen kuvake avaa tavanomaisen tallennusvalintaikkunan tai selaimen latauksen, kun valintaikkuna ei ole käytettävissä. Tiedoston nimi on aktiivisen keskusteluvälilehden nimi. PDF- ja RTF-vientidokumentit pitävät otsikot, luettelot, lainaukset ja koodilohkat ilman Markdown/HTML-tageja. PDF-vienti edellyttää `fpdf2` Python-pakettia.

### 4.4 Vastauksen tiedot

- Epäonnistunut pyyntö lisää punaisen virhekuplan, jossa on samat tiedot kuin onnistuneella vastauksella: palveluntarjoaja, malli, järjestelmäkehotteet, pyyntösisältö, aika.
- MCP-työkaluja käyttäneiden vastausten vieressä **Show API request body** -kohdassa on työkalukuvake. Kuvakeikkunasta ilmenee kutsutut työkalut muodossa `provider::tool`.
- Spekulatiivisen dekoodauksen kuvake merkitsee vastaukset, jotka käyttivät tuettua luonnosmekanismia. Kuvakeikkuna näyttää sen tyypin ja saatavilla olevat luotujen tokenien, hyväksyttyjen tokenien ja hyväksymistiedot.

Kuplan otsikossa on kaksi ohutta viivaa:

- **Ylempi viiva:** vaihdon syöte- ja tulostokenit mallin enimmäiscontext koon suhteessa. Väri kulkee vihreästä sinisen ja oranssin kautta punaiseksi viivan täyttyessä.
- **Alempi viiva:** vastauksen nopeus verrattuna mallin tavanomaiseen nopeuteen (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Avustajan kuplan otsikko, jossa context- ja nopeusmittariviivat ja työkalukuvake">

Kunkin viivan kuvakeikkunasta ilmenee tarkat arvot. Context-viiva on harmaa, kun context koko on tuntematon. **Set more parameters** lukee koon paikallisesta mallista.

### 4.5 Nopeus

Nopeus on tulo­tokeneja sekunnissa. Epäonnistuneet vastaukset, alle 30 tulo­tokenia sisältävät vastaukset ja MCP-työkaluja käyttäneet vastaukset on sulettu pois.

**Mallinopeusmittari.** Nopeusmittari ilmestyy mallin nimen viereen avustajan kupliin ja mallipudotusvalikoihin.

- Mallin nopeus = kokonaistulostokenit / kokonaisvastausaika.
- Malli on kelpaava vähintään 1 000 kokonaistulostokenista. Tasot ilmestyvät, kun vähintään kolme mallia on kelpaavia. Ennen sitä kuvakeikkuna näyttää vain tokeneja/sekunti.
- Taso vertaa mallia kelpaavien mallien mediaaninopeuteen:

| Taso | Nopeus suhteessa mediaaniin |
| --- | --- |
| Very fast | 2,0× tai enemmän |
| Fast | 1,3×–alle 2,0× |
| Average | 0,77×–alle 1,3× |
| Slow | 0,5×–alle 0,77× |
| Very slow | alle 0,5× |

Kuvakeikkunasta ilmenee tokenia/sekunti, suhde mediaaniin ja vastausten määrä. Tasot siirtyvät, kunnes useampia vastauksia on mitattu. Malliluettelon nopeussuodatin (1.2) käyttää näitä tasoja.

<img src="../chat/speedomaters.jpg" width="50%" alt="Nopeusmittarikuvakkeet, jotka näyttävät suhteelliset mallinopeustasot">

**Vastausnopeusviiva.** Alempi otsikkoviiva vertaa yhtä vastausta mallin tavanomaiseen nopeuteen (mallin kokonaissummat ilman tuota vastausta):

| Vastausnopeus vs. tavanomainen | Viivan täyttö |
| --- | --- |
| 0,25× | tyhjä |
| 0,5× | 25 % |
| 1× | 50 % |
| 2× | 75 % |
| 4× tai enemmän | 100 % |

Jos mallilla on alle 1 000 tulostokenia ilman vastausta, kelpaavien mallien mediaani on viitearvo. Kuvakeikkunasta ilmenevät tokenia/sekunti, suhde, viitearvo sekä vastauksen tokenit ja aika. Mallinvaihdon jälkeen se voi lisätä "Includes model load."

### 4.6 Mallin laatu

Jokaisella avustajan vastauksella paitsi epäonnistuneella on viiden tähden arviointi alarivillä. **Raw** ja **Copy** ovat vasemmalla, historiapeukalot ja **#** -tunnistekuvake oikealla.

- Tähdet ovat harmaita ja muuttuvat sinisiksi osoitin osoittaessa. Arvot ovat 0,5–5 0,5:n askelin.
- Napsautus tallentaa arvioinnin. Napsautus samalla arvioinnilla tyhjentää sen.

<img src="../chat/qualitymeters.jpg" width="50%" alt="Nopeusmittarikuvakkeet, jotka näyttävät suhteelliset mallinopeustasot">

Laatukehä ilmestyy nopeusmittarin viereen, kun mallilla on vähintään 3 arviointia. Se täyttyy suhteessa pisteisiin ja näyttää pyöristetyn pisteet keskipisteessä.

- **Pisteet:** painotettu keskiarvo. Jokainen malli lasketaan kuin sillä olisi kolme ylimääräistä 3,5-arviointia, jotta yksittäinen arviointi ei ratkaise parhaimman ja huonoimman välillä. Oikeat arvioinnit painottavat ylimääräisiä arvioita enemmän niiden kertyessä.
- **Suodatin:** malliluettelo käyttää kolmea hymiötä: yli 4, 3–4, alle 3 (1.2).
- **Kokonaissummat:** arvioinnit pysyvät mallien kokonaissummissa keskustelun poistamisen jälkeen. Keskustelun tuonti ei lisää sen arviointeja uudelleen.

### 4.7 Kuvat, ääni ja video vastauksissa

- **Kuvat:** suorat julkiset kuvan URL-osoitteet näytetään esikatseluina ja pitävät linkkinsä (25 MB latausraja). Yksityisen verkon kohteet ja sivustot, jotka edellyttävät kirjautumista, CAPTCHA:aa, hotlink-lupaa tai vanhenemiskelpoista tokenia, pysyvät tavallisina linkkeinä.
- **Ääni ja video:** suorat ääni-URL-osoitteet muuttuvat kompakteiksi soittimiksi. Tuetut YouTube- ja Vimeo watch-URL-osoitteet muuttuvat videosoittimiksi. Hakusivut ja tukemattomat palvelimet pysyvät linkkeinä.
- **Käänteishaku:** ladattujen kuvien esikatselut tarjoavat **Google Lens**, **TinEye** ja **Yandex**. Ladatuista kuvista CairnMark avaa palveluntarjoajan lataussivun ja kuva lähetetään sinne. Julkisista ulkoisista kuvista CairnMark välittää kuvan URL-osoitteen palveluntarjoajalle.

<img src="../chat/embedd-images.jpg" width="80%" alt="Kuvan esikatselu vastauksessa, jossa lataus- ja käänteishakupainikkeet">

### 4.8 Verkkosivun linkkien kuvakaappaukset

Julkisen HTTP/HTTPS-linkin päällä käyminen voi näyttää kuvakaappauksen, jonka korkeus on 320 pikseliä. CairnMark kaappaa enintään viisi eri sivua per vastaus. Sivut, jotka eivät palauta HTTP 200 -tilaa, eivät ole turvallisia julkisia kohteita tai latautuvat liian hitaasti, ohitetaan.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Kuvakaappausesikatselu, joka näytetään verkkosivulinkin päällä käyminen">

Oikea napsautus keskustelun työkalukuvakkeella kytkee **Capture webpage preview** -asetuksen päälle tai pois ja asettaa sen aikakatan (1–30 sekuntia, oletuksena päällä ja 2 sekuntia). Muut sen valintaikkunan vaihtoehdot kuvataan kohdassa **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.9 Generoidut asiakirjat

MCP-työkalun luoma asiakirja hakemistossa `Generated-documents/` ilmestyy vastaukseen korttina, jossa on tiedostonimi ja lataustoiminto. Sisältö ja kortit näytetään jakajan yläpuolella, **Raw** ja **Copy** sen alapuolella.

Kortin tai liiteakkordion (5.3) asiakirjan päällä käyminen avaa kelluvan esikatselun, jonka koko on enintään 480 × 600 pikseliä. Osoitin siirtyy paneeliin vierittämistä varten. Esikatselu sulkeutuu, kun osoitin poistuu sekä nimestä että paneelista.

- **PDF** näytetään suoraan.
- **DOCX, ODT, teksti, Markdown, JSON ja CSV** näytetään yksinkertaisena HTML-näkymänä, jossa on otsikot, tekstin muotoilu, luettelot ja taulukot.

Esikatselut toimivat ilman LibreOfficea. Alkuperäisen tiedoston lataaminen antaa tarkan sivutuksen, upotetun median, edistyneet tyylit ja vanhentuneet muodot kuten `.doc`.

---

## 5. Liitteet

### 5.1 Tiedostojen liittäminen

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Liitepainike keskustelun viestinmuodostimessa">

Tuetut tiedostot tarkistetaan ennen niiden lähettämistä palveluntarjoajalle.

| Tyyppi | Käsittely |
| --- | --- |
| Kuvat | Muutetaan kokoa pyyntöä varten. Paikallinen esikatselu voidaan pitää. |
| Video | Muunnetaan valitulla FPSillä. Valinnainen äänianalyysi lähetetään toisena pyyntönä. |
| Ääni | Muunnetaan palveluntarjoajayhteensopivaan muotoon. |
| Asiakirjat | Lähetetään poimituna tekstinä. Ilman määritettyä MinerU-päätepistettä vain `.txt`, `.md` ja `.json` -tiedostot ovat käytettävissä. Kun MinerU-päätepiste on määritetty, saatavuustarkistus ottaa käyttöön tuetut binääriasiakirjatyypit; jos päätepiste ei ole käytettävissä, valinta palautuu arvoon `.txt`, `.md` ja `.json`. Napsauta asiakirja- tai kansiokuvaketta oikealla painikkeella avataksesi MinerU-asetukset. |

Äänen ja videon muunnos edellyttää `ffmpeg`-komennon olevan `PATH`:ssa.

Median asetuskypälikkimet tallennetaan erikseen. Parametrin modaalin peruuttaminen hyltää sen väliaikaiset kentät. Tallennus pitää ne, kunnes sivu ladataan uudelleen.

**Image**

<img src="../chat/media-01.jpg" width="70%" alt="Kuva liitetty keskusteluviestiin">
<img src="../chat/media-01a.jpg" width="70%" alt="Mallin analyysi liitetystä kuvasta">

**Video**

<img src="../chat/media-02.jpg" width="70%" alt="Video liitetty FPS-asetuksella">
<img src="../chat/media-02a.jpg" width="70%" alt="Mallin analyysi liitetystä videosta">

**Audio**

<img src="../chat/media-03.jpg" width="70%" alt="Äänitiedosto liitetty keskusteluviestiin">
<img src="../chat/media-03a.jpg" width="70%" alt="Mallin analyysi liitetystä äänitteestä">

### 5.2 Kieliopintarkistus (LanguageTool)

**Grammar check** -valitsin ilmestyy liitesäätimien lähelle, kun `.txt`- tai `.md`-tiedosto on liitetty ja määritetty LanguageTool-päätepiste on tavoitettavissa.

- **None** (oletus): ei kieliopintarkistusta.
- **Auto**: tunnistaa kielen automaattisesti.
- **Language code**: tarkistaa valitulla kielellä.

<img src="../chat/language-tool01.jpg" width="40%" alt="Language tool">

**Level** -kytkin ottaa käyttöön tiukemman tarkistuksen (`picky`). Tavanomainen tarkistus, oletus, soveltuu yleensä tekniseen tekstiin.

Hammaspyöräpainike avaa kohdan **LanguageTool settings**:

- **API access**: **Endpoint URL** (pakollinen). **Username** ja **Access token** ovat valinnaisia ja koskevat virallista LanguageTool API -tiliä. Tallennettuja asetuksia käytetään myöhemmissä kieliopintarkistuksissa.
- **Request parameters**: valinnaisia tarkistuksia kuten **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** ja **Dictionary**. Teknisissä ohjekirjoissa `TYPOS`-luokan poistaminen käytöstä vähentää virheellisiä osumia tuotenimistä ja koodimaisten termien osalta.

<img src="../chat/language-tool02.jpg" width="50%" alt="Language tool">

Kun jotain kieltä muuta kuin **None** on valittu, liitetty teksti-/Markdown-tiedosto tarkistetaan ennen lähetystä. Korjattua tekstiä käytetään pyyntöön. Korjattu tiedosto tallennetaan ja tarjotaan ladattavana asiakirjana vastauksessa.

### 5.3 Keskustelun liiteakkordion

Kutistettu **Chat attachments** -rivi ilmestyy keskustelun yläpuolelle, kun aktiivisella välilehdellä on tiedostoja tai linkkejä. Siinä luetellaan **Images**, **Audios**, **Videos**, **Documents** ja **External links**.

- Paikalliset kohteet näyttävät tiedostonimen ja lataustoiminnon.
- Kuvatiedoston nimen päällä käyminen näyttää kelluvan esikatselun.
- Siirretty tai poistettu tiedosto pitää nimensä **Missing**-ilmoituksella.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Keskustelun liiteakkordion, joka luettelee kuvat, asiakirjat ja linkit">

Välilehden poistaminen tai tyhjentäminen poistaa vain ne esikatselukopiot, joita mikään muu välilehti tai tallennettu keskustelu ei käytä. Tiedostoja hakemistossa `Generated-documents/` ei poisteta koskaan keskustelun mukana. Kansiota hallinnoidaan manuaalisesti.

### 5.4 Kansion erä

**Upload document** -painikkeen vieressä oleva kansiokuvake valitsee kansion eräkäsittelyä varten. Vasemman painikkeen napsautus aloittaa kansion valinnan. Kun MinerU-päätepiste on määritetty, samaa saatavuustarkistusta käytetään kuin asiakirjan latauksessa: kun MinerU on verkossa, tuetut asiakirjatyypit lasketaan; jos ei ole käytettävissä, vain `.txt`, `.md` ja `.json` -tiedostot lasketaan. Ilman määritettyä MinerU-päätepistettä vain `.txt`, `.md` ja `.json` -tiedostot lasketaan. Vain valitun kansion tiedostot sisältyvät; alikansiot jätetään huomiotta.

Kun tuettuja tiedostoja löytyy, kansiolaatikko ilmestyy kansion nimellä ja tekstillä `X files / N selected`. Ylänuoli avaa tuettujen tiedostojen luettelon. Tiedostot voi valita tai poistaa valinnasta yksitellen; kun luettelossa on yli 3 tiedostoa, **All files** -kytkin valitsee tai poistaa kaikkien valinnan.

Painikkeella **Send** valitut tiedostot käsitellään yksi kerrallaan samalla kehotteella ja asetelmalla. Edistymistä näytetään syöttökentän yläpuolella muodossa `Processing: filename size 1/N`, ja **Abort** pysäyttää erän. Tekstipohjaiset tiedostot lähetetään poimituna tekstinä. Yhteensopivat binääritiedostot käsitellään MinerU:n kautta ennen pyyntöä, kun MinerU on käytettävissä, samoin kuin yksittäisen asiakirjan latauksessa. Kansiolaatikko poistetaan, kun erä valmistuu.

---

## 6. MCP-työkalut

Työkalupainike ilmestyy malleille, jotka tukevat työkalukutsuja. Kun **Automatic tool scope** on päällä, nopeapalkki painikkeen vieressä luettelee jokaisen kytketyn palvelun. Palvelu avaa työkaluluettelonsa. Yksittäiset työkalut kytketään päälle (punainen LED) tai pois (harmaa LED) seuraavaa pyyntöä varten. Vain valitut työkalut lähetetään mallille, mikä pitää työkalumääritykset pieninä.

<img src="../tools/tool-connect.jpg" width="35%" alt="Keskustelun työkalupainike MCP-työkalujen yhdistämiseen">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Nopea työkalupalkki viestikentän alla, jossa palvelujen LEDit ja työkalupudotusvalikko">

- **[MCP-työkalujen käsittely](mcp-tools.md)**: kytkimet, tila ja yleinen käytäntö
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: nopeapalkki tarkemmin
- **[Paikallinen SearXNG-asetelma](tool-setup.md)**
- **[Weather-, Stock-, AntV Chart- ja LibreOffice-esimerkit](mcp-tools-examples.md)**

---

## 7. Haku ja tunnisteet

Keskusteluvälilehtien yläpuolella oleva hakupalkki hakee aktiiviselta välilehdeltä. **Word search** vertaa kirjoitettua tekstiä. **Semantic search** vertaa vastaus­­tunnisteiden merkitystä.

<img src="../chat/searchbar.jpg" width="90%" alt="Hakupalkki, jossa semantic search -kytkin, Body-, tunniste-, käyttäjä-, kirjainkoko- ja osumakytkimet sekä tuloslaskuri">

### 7.1 Keskustelun haku

1. **Search** tai `Enter` suorittaa kyselyn. Haku ei_suorita kirjoittamisen aikana.
2. **▲** ja **▼** (näyttävät sijainnin, esimerkiksi 3/5) tai `Enter` ja `Shift+Enter` siirtyvät osumien välillä.
3. `Escape` tai syötön tyhjentäminen palauttaa koko keskustelun. Kun haku on aktiivinen, käyttäjä/avustaja-parit, joissa ei ole osumaa, piilotetaan.

Sana­haun syntaksi: pelkät termit täytyvät osua kaikki (AND), `-termi` sulkee pois, `"lauseke"` osuu täsmälleen. Osumat korostetaan. Haku ei ole käytettävissä, kun kysely on tyhjä tai kun **Body**, **#Tags** ja **User** ovat kaikki pois päältä.

| Säädin | Vaikutus |
| --- | --- |
| **Semantic search** -kytkin | Päällä: löytää vastaukset tunnisteidensa merkityksen mukaan. Pois: sana­haku. Poistettu käytöstä, kun aktiivisessa keskustelussa ei ole tunniste-upotuksia. Kun upotuksia on, viimeisin tila palautetaan. |
| **Body** | Hakee avustajan vastausten tekstistä. |
| **#Tags** | Hakee tallennetuista vastaus­tunnisteista. Poistettu käytöstä, kun aktiivisessa keskustelussa ei ole tallennettuja tunnisteita. Kun tunnisteita on, viimeisin tila palautetaan. |
| **User** | Sisältyy käyttäjän omat viestit (vain sanat ja lausekkeet). |
| **C. Sens.** | Kirjainkoon herkkyys. |
| **Match** | Koko sanan osuma. |
| **▲ ▼** ja laskuri | Edellinen tai seuraava osuma ja sijainti kaikkien osumien joukossa. |
| **▲ ▼** ja pyyntönumero | Siirtyy edelliseen tai seuraavaan käyttäjäpyyntöön aktiivisessa keskustelussa ja näyttää nykyisen pyyntönumeron. Numero päivittyy, kun lähetetään pyyntö tai vaihdetaan/ladataan tuodaan keskustelua; vieritys ei muuta sitä. |
| Hammaspyöräpainike | Avaa kohdan **Tag and search settings** (7.2). |

Semantic search vertaa kyselyä kunkin avustajan vastauksen tunnisteisiin, joten vastaus voi osua eri sanoilla. Se hakee vain tunnisteita. Vastaukset, joilla ei ole käytettävissä olevaa upotusta, laukaisevat ilmoituksen (esimerkiksi "Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used") ja ne haetaan tekstisanoin. Tunnisteiden generointi tai upotuksen uudelleengenerointi (7.3) sisältää ne.

<img src="../chat/search-results.jpg" width="90%" alt="Hakutulokset, joissa osumattomat viestiparit on piilotettu ja osumalaskuri">

### 7.2 Tunniste- ja hakuhallinta

Hakupalkin oikealla puolella oleva hammaspyöräpainike avaa kohdan **Tag and search settings**. **Save settings** tallentaa ja sulkee valintaikkunan.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Tunniste- ja hakuhallinnan valintaikkuna, jossa tunnisteiden generointi- ja upotusvaihtoehdot">

Semantic search edellyttää kolmea vaihetta:

1. Kytke **Auto-generate tags** päälle ja valitse **Tag model**.
2. Kytke **Enable embeddings** päälle ja valitse **Embedding model**.
3. Valitse **Save settings**.

Uudet vastaukset saavat sitten tunnisteet ja upotukset automaattisesti. Olemassa olevat vastaukset saavat ne tunniste­kuvakkeen kautta (7.3).

**Tunnisteiden generointi**

| Asetus | Vaikutus |
| --- | --- |
| **Auto-generate tags** | Luo tunnisteet kunkin uuden avustajan vastauksen jälkeen. Edellyttää tunnistemallin. Pois: tunnisteet luodaan vain pyydettäessä (7.3). |
| **Tag model** | Malli, joka kirjoittaa tunnisteet. Mikä tahansa luettelon keskustelumalli kelpaa. Pieni, nopea malli riittää. |
| **Set tag generation parameters** | Parametrit vain tunnisteiden generointia varten. llama.cpp luettelee kaikki parametrit, jotka palvelin ilmoittaa. Muut palveluntarjoajat näyttävät temperaturen, top p:n, top k:n, min p:n ja enimmäistokenit. Tunnisteiden generointi suoritetaan ilman reasoningia, streamingia tai MCP-työkaluja ja prompt-välimuisti päällä. |
| **Tag generation prompt** | Ohjeet, jotka lähetetään tunnistemallille. Oletus pyytää 3–30 ytimekästä, normalisoitua avainsanaa muodossa `keyword1; keyword2; keyword3;`. |

**Upotukset ja semantic search**

| Asetus | Vaikutus |
| --- | --- |
| **Enable embeddings** | Generoi ja tallentaa upotukset vastaus­tunnisteille. Pysyy pois päältä, kunnes embedding model valitaan. |
| **Embedding model** | Luettelee mallit `embedding/`-hakemistossa. Kansiota hallinnoidaan manuaalisesti. Pieni malli kuten Qwen3-Embedding-0.6B riittää. |
| **Similarity threshold** | Piste­rajat (0–1) semanttiselle osumalle. Korkeammat arvot palauttavat vähemmän, lähempiä osumia. |
| **Max semantic results** | Semanttisten osumien raja (1–100). |
| **Normalize embeddings** | Normalisoi vektorit ennen vertailua. |

### 7.3 Vastaus­tunnisteet

Avustajan vastaukset näyttävät **#** -tunniste­kuvakkeen historiapeukalojen vieressä. Kuvake muuttuu vastauksen tunnisteiden ja upotuksen tilan mukaan.

- **Vasen napsautus** generoi vastaukselle tunnisteet. Latauskuvake näyttää edistymistä.
- **Oikea napsautus** avaa kohdan **Response tags**:

| Toiminto | Vaikutus |
| --- | --- |
| Tunnisteluettelo | Tunnisteiden manuaalinen muokkaus. |
| **Generate tags** | Näyttää uudet tunnisteet vain esikatseluna. |
| **Save tags** | Tallentaa ne, sulkee valintaikkunan ja luo upotuksen, kun upotukset on käytössä. |
| **Regenerate embedding** | Rakentaa upotuksen uudelleen tallennetuista tunnisteista nykyisillä upotus­asetuksilla. Edellyttää tallennettuja tunnisteita. |
| **Delete tags** | Poistaa tunnisteet ja upotuksen. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Vastaus­tunnisteiden valintaikkuna, jossa tunnisteluettelo ja Generate tags-, Regenerate embedding-, Save tags- ja Delete tags -painikkeet">

Tunnisteet ovat normalisoituja avainsanoja, jotka on erotettu puolulla ja välilyönnillä, esimerkiksi `python; async-io; error-handling;`. Tallennetut tunnisteet palvelevat molempia hakuja: niiden upotukset tuottavat semanttisen haun ja tunniste­tekstiä haetaan avainsanoilla, kun **#Tags** on päällä (7.1).

---

## 8. Vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| Context-mittarissa ei ole enimmäisarvoa | Context koko on tuntematon. Paikallisen mallin **Set more parameters** lukee sen. llama.cpp:ssä parametrit luetaan uudelleen käynnistyspresetin muutoksen jälkeen. Isännöity malli ei välttämättä ilmoita kokoa. |
| MTP ilmestyy ei-MTP llama.cpp-presetin käynnistämisen jälkeen | llama.cpp-reititin voi automaattisesti löytää `mtp-*.gguf`-sivutiedoston päämallin vierestä. Sivutiedoston siirtäminen erilliseen hakemistoon, viittaaminen siihen vain MTP-presetistä ja llama.cpp:n uudelleenkäynnistys estää tämän. CairnMarkissa mallin tallennettujen paikallisten parametrin tietojen poistaminen ja **Set more parameters** -valinnan avaaminen uudelleen päivittää tunnistuksen. |
| Spekulatiivinen tuki puuttuu tai näyttää vanhan tyypin | Tunnistus välimuistoidaan ensimmäisen tarkistuksen jälkeen, mukaan lukien ei-tuettu tulos. **Delete from local DB** kohdassa **Set more parameters** ja sen jälkeen avaaminen uudelleen, kun tarkoitettu llama.cpp-preset on aktiivinen, toistaa tunnistuksen. |
| Median muunnos epäonnistuu | `ffmpeg` on oltava saatavilla terminaalissa, joka käynnisti CairnMarkin. Pienempi tiedosto tai alempi videon FPS voi auttaa. |
| Tuotu keskustelu hylätään | Vain CairnMarkin vientiä JSON-tiedostot hyväksytään. Virheellinen tai liian suuri sisältö hylätään ja nykyinen keskustelu pysyy muuttumattomana. |
| **Semantic search** -kytkin on poistettu käytöstä | Aktiivisessa keskustelussa ei ole tunniste-upotuksia. Ota upotukset käyttöön (7.2) ja generoi tunnisteet (7.3). |
| **#Tags** -kytkin on poistettu käytöstä | Aktiivisessa keskustelussa ei ole tallennettuja tunnisteita. Generoi ja tallenna tunnisteet (7.3). |
| Semantic search ohittaa joitakin vastauksia | Nämä vastaukset eivät ole käytettävää upotusta ja ne haetaan tekstisanoin. Generoi tunnisteet tai generoi upotus uudelleen (7.3). |