# Benchmark-työnkulku

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/benchmarks.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/benchmarks.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/benchmarks.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/benchmarks.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/benchmarks.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/benchmarks.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./benchmarks.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/benchmarks.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/benchmarks.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | 

---

Benchmark-kysymysjoukot tallennetaan käyttäjään kuuluvina tavallisina JSON-tiedostoina. Työnkulku kattaa joukon luomisen, sen selaamisen ja muokkaamisen, ajaminen malleja vasten, tallennettujen vastausten pisteyttämisen ja tulosten vertailun.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Benchmark-selain ja esikatselu">

<hr>

## Sisällysluettelo

1. [Yleiskatsaus](#1-overview)
2. [Benchmarkin luominen](#2-create-a-benchmark)
3. [Tiedostojen selaaminen ja muokkaaminen](#3-browse-and-edit-files)
4. [Benchmarkin ajaminen](#4-run-a-benchmark)
5. [Automaattinen tarkastus (valinnainen)](#5-auto-review-optional)
6. [Benchmarkin arviointi](#6-evaluate-a-benchmark)
7. [Tulosten näyttäminen](#7-show-results)
8. [Tiedostomuoto](#8-file-format)
9. [Nykyiset rajat](#9-current-limits)
10. [Vianhaku](#10-troubleshooting)

**Nopea haku**

| Aihe | Osa |
| --- | --- |
| Termit ja vastaustyypit | [1.3](#13-key-terms) |
| Kysymysjoukon luominen | [2.1](#21-steps) |
| Odotetun vastauksen tai kohtan asetuksen muuttaminen | [3.3](#33-edit-an-item) |
| Tiedoston ajaminen mallia vasten | [4.1](#41-steps) |
| Mallipohjainen kohtatarkastus | [5](#5-auto-review-optional) |
| Tallennettujen vastausten pisteyttäminen | [6.1](#61-steps) |
| Pisteytysmenetelmä per vastaus | [6.2](#62-how-each-answer-is-scored) |
| **Needs review** -merkinnät | [6.3](#63-scores-and-review-marks) |
| Mallien vertaileminen kaavioissa tai taulukoissa | [7](#7-show-results) |
| Uusien ajojen ja lukitusten vaikutus | [1.5](#15-reruns-and-locks) |
| Puuttuvat tiedostot | [10](#10-troubleshooting) |

---

## 1. Yleiskatsaus

### 1.1 Prosessi lyhyesti

| Vaihe | Sivu | Tulos |
| --- | --- | --- |
| 1. Luominen | **Create benchmark JSON** | Uusi `.json`-tiedosto |
| 2. Selaaminen ja muokkaus | **Run benchmark** | Esikatselu, tiedoston tiedot, muokatut kohtojen asetukset |
| 3. Ajaminen | **Run benchmark** | Mallien vastaukset ja vastausajat tallennetaan tiedostoon |
| 4. Tarkastus (valinnainen) | **Run benchmark**, kohtan otsikko | Ehdotetut korjaukset yhdelle kohteelle |
| 5. Arviointi | **Evaluate benchmark** | Pisteytykset lisätään tallennettuihin vastauksiin |
| 6. Näyttäminen | **Show benchmarks** | Kaaviot, taulukot ja vienti |

### 1.2 Edellytykset

- Palveluntarjoaja on määritetty ja vähintään yksi malli on käytössä kohdassa **Setup models**. Luominen, ajaminen, tarkastus ja arviointi vaativat kukin yhden käytössä olevan mallin.

### 1.3 Keskeiset termit

| Termi | Merkitys |
| --- | --- |
| **Item** | Yksi kysymys yhdessä viitevastauksensa ja asetuksensa kanssa, aiheen sisällä. |
| **Reference answer** | Todennettu oikea vastaus (`response`-kenttä). Sitä ei lähetetä koskaan benchmarkattavalle mallille. |
| **Accepted answers** | Muita oikeita tapioita kirjoittaa sama vastaus, kuten `x = 10` arvolle `10`. |
| **Answer type** | `exact`: yksi oikea arvo tai nimi. `numeric`: luku, joka saa olla pyöristetty sallitun toleranssin puitteissa. `open`: selitys, jolla voi olla monia kelvollisia sanamuotoja. `code`: lähdekoodin toteutus, jonka syntaksi ja toiminta tarkistetaan. |
| **Numeric tolerance** | Numeerisen vastauksen sallittu poikkeama osuutena (`0.01` = 1 %). Tyhjä tarkoittaa, ettei toleranssia ole. |
| **Key points** | Lyhyet väitteet, jotka hyvä `open`-vastaus sisältää. Niillä mitataan, kuinka suuren osan odotetusta sisällöstä vastaus kattaa. |
| **Score** | Kokonaisluku väliltä `0`–`100`, jonka arviointi lisää mallin vastaukseen. |
| **Needs review** | Epävarma pisteytys. Se säilyy käytettävissä ja siinä on merkki manuaalista tarkastusta varten ([6.3](#63-scores-and-review-marks)). |

### 1.4 Tiedostojen sijainti

| Sijainti | Sisältö |
| --- | --- |
| `Benchmark-prompts/` | Benchmark-`.json`-tiedostot. Vain tämä kansio luetaan, ei sen alikansioita. |
| `Benchmark-prompts/logs/` | Valinnaiset lokit luomisesta, ajoista ja arvioinneista. |
| `System-prompts/` | Muokattavat kehotteet: `create_benchmark-SYSTEM.md` ja `create_benchmark-USER.md`, `review_system.md` ja `review_user.md`, `evaluate_benchmark-SYSTEM.md` ja `evaluate_benchmark-USER.md`. |

### 1.5 Uudelleenajot ja lukitukset

| Toiminto | Tapahtuu |
| --- | --- |
| Tiedoston ajaminen uudelleen | Uusia vastauksia lisätään. Aiemmat vastaukset säilyvät. |
| Arviointi uudelleen | Vain ilman `score`-arvoa olevat vastaukset pisteytetään. Olemassa olevat pisteytykset säilyvät, myös tyhjä pisteytys. |
| Arvioinnin keskeytys | Jo kirjoitetut pisteytykset säilyvät. Myöhempi arviointi jatkaa jäljellä olevista vastauksista. |
| Kohtan automaattinen tarkastus | Ei käytettävissä, jos minkään kohtan vastauksen pisteytys on jo tehty tai kohta on läpäissyt tarkastuksen. |
| Tarkastuksen hyväksyminen | Tallentaa tarkastuksen tilan. Ehdotetut kenttämuutokset pysyvät näkymässä vain siihen asti, kun kohtan **Save** kirjoittaa ne. |
| Saman tiedoston arviointi uudelleen | Tiedoston aiempi arviointiloki korvataan. |

---

## 2. Benchmarkin luominen

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Create benchmark -sivu">

### 2.1 Vaiheet

Luontisivu ottaa seuraavat syötteet järjestyksessä:

1. Olemassa olevan luokan tai uuden.
2. Vaikeustaso: Easy, Normal tai Hard.
3. Käytössä olevan mallin.
4. Sallitut vastaustyypit ja sen, saavatko yksityiskohtaiset `open`-vastaukset käyttää avainkohtia.
5. Yksi tai useampia aiheita, kukin kysymys-vastaus-parien määrällä.
6. Järjestelmä- ja käyttäjäkehotteet. Muutokset koskevat vain nykyistä luontikertaa.
7. **Benchmark setup** -sivupaneeli ([2.2](#22-settings)).
8. Tiedoston luominen.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Create benchmark -sivu">

Edistyminen seuraa aiheita mallin kirjoittaessa. **Abort** edistymisilmoituksessa pysäyttää luomisen. Uusi tiedosto tallennetaan hakemistoon `Benchmark-prompts/` yhdessä luokkansa, vaikeustasonsa, generointikehotteensa ja mallinsa kanssa.

### 2.2 Asetukset

Oikeanpuoleinen **Benchmark setup** -sivupaneeli koskee vain benchmarkin luontia, ei Chat- tai Run benchmark -osioita.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Create benchmark -sivu">

| Asetus | Vaikutus |
| --- | --- |
| **Desired answer type** | Vapaasti valittava yhdistelmä `open`, `exact`, `numeric` ja `code`, vähintään yksi valittuna. Valitut tyypit sekoitetaan tasaisesti tiedoston läpi. Viite, joka on lähdekoodia, tallennetaan aina tyypillä `code`. Kaikki neljä ovat päällä jokaisen vierailun alussa. |
| **Allow detailed, long answers** | Käytettävissä tyypin `open` kanssa. Päällä: open-kohdat voivat sisältää avainkohtia. Pois: open-kohdissa ei ole avainkohtia. On päällä oletuksena. |
| **Generation parameters** | Temperature, Top P, Top K ja Min P. Jokainen yritys käyttää uutta satunnaisen siemenarvon. |
| **More variants** | Päällä: jokainen yritys arpoo Temperature-, Top P-, Top K- ja Min P-arvot väleistä ([alla](#random-parameter-ranges)). Pois: syötetyt arvot käytetään sellaisenaan. |
| **Similarity cutoff** | `0.1`–`1.0`, oletus `0.8`. Uusi kohta, joka on liian samanlainen saman aiheen aiemman kohtan kanssa, yritetään uudelleen. Matalammat arvot ovat tiukempia. Jos kolme yritystä pysyvät raja-arvon yläpuolella, säilytetään vähiten samanlainen ehdokas ja generointi jatkuu. |
| **Set more parameters** | Avaa *Additional model parameters* -valintaikkunan. **Set** lisää sen arvot luontipyyntöihin. **Unset** poistaa ne. |
| **Use LoRA** (llama.cpp) | Näkyy, kun valitulla mallilla on tallennetut LoRA-asetukset. Päällä: tallennetut skaalat käytetään. Pois: adapterit pysyvät ladattuina skaalalla `0`. |
| **Quick tool setting** | Valitsee työkalut, joita malli saa käyttää generoinnin aikana. Vain järjestelmätasolla käytössä olevat työkalut listataan. Palvelu voidaan valita kokonaan tai työkalukohtaisesti. Oletuksena pois. |
| **Create log** | Kirjoittaa jokaisen pyyntöyrittyksen, vastauksen ja hylätyn ehdokkaan hakemistoon `Benchmark-prompts/logs/`, ryhmiteltynä pääaiheittain. Keskeytetty luonti jättää lokinsa. |
| **Save setup** | Tallentaa generointiparametrit, More variants ja sen rajat, Similarity cutoff ja Create log -valinnan seuraavaa vierailua varten. |

Valittu malli, työkalut ja LoRA-valinta muistetaan luonnin yhteydessä.

#### Satunnaisten parametrien rajat

**More variants** -vierekkäinen hammasrataskuvake avaa rajausten muokkaimen.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Create benchmark -sivu">

- Oletukset: Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Rajat: Temperature `0–2`, Top P ja Min P `0–1`, Top K `0–200`. Kunkin minimin ei ylitä maksimiaan.

| Kenttä | Muokkain |
| --- | --- |
| `answer_type` | Valinta `open`, `exact`, `numeric` tai `code` |
| `numeric_tolerance` | Luku tai tyhjä |
| `accepted_answers` | Riviluettelo (rivien lisääminen ja poistaminen) |
| `key_points` | Riviluettelo (rivien lisääminen ja poistaminen) |

- **Save** kirjoittaa nykyisen kohtan muutokset tiedostoon.
- **Reset** palauttaa arvot, jotka kohtalla oli ladattaessa.
- Tallentamattomat muutokset menetetään, kun esikatselu suljetaan tai ladataan uudelleen.
- Viitevastauksen tekstimuokkain tallentaa välittömästi.

---

## 4. Benchmarkin ajaminen

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Run benchmark -sivu">

### 4.1 Vaiheet

Ajo noudattaa tätä järjestystä:

1. Tiedosto valitaan ja **Create benchmark** -painiketta napsautetaan. Nimensä vastaisesti painike avaa tiedoston ajon asetukset.
2. Malli valitaan vasemmassa **Create benchmark setup** -paneelissa. Vain käytössä olevat mallit listataan.
3. Järjestelmäkehotteeseen tutustutaan.
4. Oikeanpuoleista **Benchmark setup** -sivupaneelia mukautetaan.
5. Lokitus on valinnainen.
6. **Run benchmark** käynnistää ajon.

Asetusten yläpuolella oleva edistymisilmoitus näyttää nykyisen kohtan. **Abort** pysäyttää ajon.

**Create benchmark setup** (vasen) sisältää mallin ja kehotteen. **Benchmark setup** (oikea) sisältää generointiparametrit ja asetukset, jotka koskevat vain ajoja.

### 4.2 Ajon asetukset

- Sivupaneelissa on Temperature, Top P, Top K, Seed ja Min P sekä kytkin siemenarvon satunnalistamiseen.
- **Save setup** tallentaa nämä arvot ja **Create log** -valinnan seuraavaa vierailua varten. Ne ovat erillään Chat- ja Create benchmark -asetuksista.
- **Set more parameters** toimittaa ylimääräisiä tuettuja parametreja malleille, joita niitä tarvitaan. **Set** lisää valintaikkunan arvot ajopyyntöihin. **Unset** poistaa ne.
- **Use LoRA** (llama.cpp) näkyy, kun valitulla mallilla on tallennetut LoRA-asetukset. Päällä: tallennetut adapteriskaalat käytetään ajossa. Pois: adapterit pysyvät inactive-tilassa. Asetus tallennetaan sivun asetusten mukana.
- **Quick tool setting** valitsee, mitkä globaalisti käytössä olevista MCP-työkaluista malli saa käyttää ajon aikana. Koko palvelu tai yksittäiset työkalut voidaan valita. Valinta tallennetaan sivun asetusten mukana.
- **Create log** päällä kirjoittaa lokit hakemistoon `Benchmark-prompts/logs/`.

### 4.3 Mitä lähetetään ja tallennetaan

- Kukin pyyntö lähettää vain kohtan kysymyksen. Viitevastaus ja kaikki muut kentät pysyvät paikallisina.
- Mallin vastaus, mallin nimi ja vastausaika lisätään kohtan vastauksiin. Myöhempi ajo lisää vastauksia eikä koskaan korvaa aiempia.
- Kaikki muu tiedoston sisältö säilytetään.

---

## 5. Automaattinen tarkastus (valinnainen)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Run benchmark -sivu">

Automaattinen tarkastus tarkistaa benchmark-kysymykset ja viitetiedot ennen arviointia. Se on käytettävissä kohdassa **View benchmark**, laajennetun aiheen sisällä:

- **Auto review** kohtan otsikossa tarkistaa yhden kysymys-vastaus-parin.
- **Auto review topic** aiheen otsikossa tarkistaa kunkin aiheen kelvollisen kohtan.

Kohtat, joilla on mallivastauksen `score`, ovat lukittuja. Tarkastuksen läpäisseet kohtat ohitetaan. Siksi myöhempi aiheen tarkastus tarkistaa vain tarkastamattomat kohtat ja kohtat, joilla on odottava suositeltu muutos.

### 5.1 Asetukset

Hammasrataspainike avaa **Auto review settings**.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Run benchmark -sivu">

| Asetus | Vaikutus |
| --- | --- |
| **Review model** | Malli, joka suorittaa tarkastuksen. |
| **Auto review system prompt** | Muokattava. **Reset to default** palauttaa alkuperäisen kehotteen. |
| **Auto review user prompt** | Muokattava esikatselu, joka täytetään kohtan tiedoilla (kysymys, muut kentät, luokka, aihe, vaikeustaso). Tällaista ei tallenneta. |
| **Set review generation parameters** | Parametrit vain tarkastuksia varten. |
| **Use LoRA** | Näkyy vain, jos tarkastusmallilla on tallennetut LoRA-asetukset (katso [chat.md, osa 1.4](chat.md#14-lora-adapters-llamacpp)). Pois päältä oletuksena. Kuvakkeen tooltipissa luetellaan tallennetut nimet ja skaalat. LoRA koskee vain, jos käynnissä oleva llama.cpp-malli tukee sitä. |

**Save settings** säilyttää tarkastusmallin, järjestelmäkehotteen, parametrit ja LoRA-valinnan. Kohtan tarkastus ja aiheen tarkastus käyttävät samoja asetuksia. Molempien otsikoiden hammasratas avaa saman asetukset.

### 5.2 Tarkastuksen tulos

Automaattinen tarkastus avaa **Check the review**.

1. **Abort** pysäyttää tarkastuksen mallin vastatessa.
2. Valmis tarkastus näyttää lyhyen selityksen ja ehdotetun muutoksen diffinä rivinumeroilla.
3. Pyyntökuvake näyttää lähetetyn pyynnön. Tällaista ei tallenneta.
4. **Edit**, **Save** ja **Cancel** muuttavat ehdotusta vain valintaikkunan sisällä.
5. **Apply** päivittää kohtan näkymässä, mukaan lukien viitevastaus. Sitä ei kirjoiteta tiedostoon.
6. **Cancel** sulkee valintaikkunan ilman muutoksia.

Tallentaminen vie kaksi vaihetta. **Apply** -painikkeen jälkeen kohtan **Save** -painike kirjoittaa muutokset tiedostoon ([3.3](#33-edit-an-item)).

- **Save** kirjoittaa näytetyn ehdotuksen ja merkitsee kohtan läpäisseeksi.
- **Reset** hylkää näytetyn ehdotuksen ja palauttaa tiedostosta viimeksi luettuja arvoja. Tarkastussuositus säilyy.
- Esikatselun sulkeminen tai lataaminen uudelleen hylkää ehdotuksen, joka hyväksyttiin mutta jota ei tallennettu.

Epäonnistunut tarkastus näyttää virheen ja poistaa **Apply** -painikkeen käytöstä. Debug (silmä) -painike näyttää raakavastauksen.

### 5.3 Koko aiheen tarkastaminen

1. Avoin aihe akordeonissa, ja sen asetuksien hammasratas muuttaa jaettuja tarkastusasetuksia tarpeen mukaan.
2. **Auto review topic** käynnistää tarkastuksen.
3. Kukin tulos ilmestyy olemassa olevaan tarkastusvalintaikkunaan. Ehdotus otetaan käyttöön kohtan näkyvissä kentissä, minkä jälkeen on lyhyt tauko ennen seuraavaa kohtaa.
4. Valmis aihe sulkee valintaikkunan automaattisesti. Punaiset kohtat pysyvät sivulla yksittäistä **Save**- tai **Reset**-toimea varten.

Ajon aikana sivu ja sivupaneeli ovat lukittuja. **Abort** pysäyttää jäljellä olevat kohtat ja jättää valintaikkunan auki viimeisen tuloksen tarkastelua varten.

Aiheen tarkastus ei koskaan tallenna ehdotettuja viitekenttiä. Se kirjaa vain tarkastuksen tilan JSON-tiedostoon. Jokainen ehdotettu sisällön muutos pysyy tallentamattomana muutoksena, kunnes kohtan **Save** suoritetaan.

### 5.4 Tila-valot

| Valo | Merkitys | Vaadittava toimenpide |
| --- | --- | --- |
| Harmaa | Kohtalla ei ole tarkastustilaa. | Kohtan tai aiheen tarkastus. |
| Punainen | Tarkastaja suosittelee muutosta. | Tutustu näkyvään ehdotukseen ja suorita sitten **Save** tai **Reset** kohtaan. |
| Vihreä | Tarkastus läpäistiin tai suositeltu korjaus tallennettiin. | Ei mitään. |

---

## 6. Benchmarkin arviointi

**Evaluate benchmark** -sivu lisää pisteytykset tallennettuihin vastauksiin.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Run benchmark -sivu">

### 6.1 Vaiheet

Arviointi noudattaa tätä järjestystä:

1. Tiedosto valitaan. Tooltipissa luetellaan sen luokka, vaikeustaso, muistiinpanot ja kohtamäärät.
2. **Evaluate benchmark** avaa asetukset.
3. Kiekomalli valitaan kielimalleilla vertailua varten.
4. Paikallinen embedding-malli valitaan, jos tiedostossa on lyhyitä proosatekstimuotoisia `open`-kohtia avainkohtineen. Malli tarvitsee sisäänrakennetun kalibroinnin. Alkuperäinen kalibroitu malli on `Qwen3-Embedding-0.6B`.
5. Järjestelmä- ja käyttäjäkehotteita katsellaan kohdassa **Prompt customization**. Muutokset koskevat arviointipyyntöjä.
6. Oikeanpuoleista **Evaluation setup** (generointiparametrit ja **Create log**) mukautetaan ja halutessa tallennetaan.
7. Arviointi käynnistyy.

Arvioinnin asetukset ovat erillään Chat-, Create benchmark- ja Run benchmark -asetuksista. Edistymisilmoitus näyttää nykyisen aiheen, kohtan ja vastauksen ja tarjoaa **Abort** -painikkeen.

Arviointimallin asetukset sisältävät samat **Use LoRA**- ja **Quick tool setting** -toiminnot kuin Create benchmark: tallennetut LoRA-adapteriskaalat (llama.cpp, jos käytettävissä) ja valinnan globaalisti käytössä olevista MCP-työkaluista. Nämä valinnat tallennetaan Evaluation setupin mukana ja koskevat vain tätä sivua.

### 6.2 Miten kukin vastaus pisteytetään

Kukin vastaus pisteytetään yhdellä menetelmällä. Menetelmä riippuu kohtan tyypistä, sen avainkohdista ja toleranssista, sisällöstä ja vastauksen pituudesta. Saman kohtan vastaukset voivat käyttää eri menetelmiä.

| Kohdat | Pisteytysmenetelmä |
| --- | --- |
| `exact`, ei toleranssia | **Tekstin vertailu:** normalisoitu ja rakennettu vertailu, lyhyiden vastausten vertaileminen pidemmässä tekstissä ja tekstin samankaltaisuus |
| `exact` toleranssilla tai `numeric` | **Numeerinen pisteytys** yksiköillä ja toleranssilla (tyhjä `numeric`-toleranssi lasketaan nollaksi) |
| `open`, lyhyt rakennettu tulos | **Järjestyksellinen vertailu:** kukin vaadittu tuloste saa suhteellisen pistemäärän, esimerkiksi `50` kahdesta tulosteesta yhdelle |
| `open`, lyhyt proosa avainkohdilla | **Embedding-vertailu:** paikallinen malli mittaa, kuinka hyvin avainkohdat ja hyväksyttävät viitteet kattautuvat |
| `open`, pitkä proosa | **Kielimallivertailu:** malli arvioi merkityksen kaikkia viitelähteitä vasten |
| `open`, kooditehtävä | **Kielimallin koodiarviointi:** syntaksi ja pyydetty toiminta |
| `code`, Python | **Syntaksitarkistus, sitten kielimalli:** virheellinen Python saa pistemäärän `0`. Kelvollinen koodi arvioidaan sitten pyydetyn toiminnan osalta |
| `code`, muut kielet | **Kielimallin koodiarviointi** ilman syntaksitarkistusta |
| Mikä muu yhdistelmä | Jätetään pisteyttämättä |

- Jakomerkka kaavassa pysyy osana kaavaa.
- Tekstin samankaltaisuus auttaa sanamuoto- ja kaavamuunnelmissa. Se ei ratkaise numeerista oikeellisuutta, koska numeerisesti väärä vastaus voi näyttää samankaltaiselta tekstinä.
- Kelvollinen Python-syntaksi ei todista, että koodi toimii, joten pelkkä syntaksitarkistus ei voi antaa arvoa `100`.
- Markdown-aitojen sisällä oleva koodi luetaan aitojen sisältä. `exact`-kohta, jonka pyyntö ja viite vaativat selvästi Python-koodia, saa saman syntaksitarkistuksen. Mitään muuta kohtaa ei käsitellä koodina.

**Embedding-vertailu tarkemmin**

- Malli suoritetaan paikallisella tietokoneella. Arviointi ei lataa eikä suorita mitään etänä.
- Kukin avainkohta ja kukin hyväksyttävä viite verrataan vastaukseen. Luokka ja kysymys toimivat yhteisenä kontekstina molemmin puolin.
- Avainkohtien kattavuus, samankaltaisuus parhaan hyväksytyn viitteen kanssa ja sanayhtymät yhdistetään. Avainkohtien puuttuvat luvut, lyhenteet tai nimet asettavat katon pisteytykselle.
- Suora kieltämisen käänteistys päällekkäisten väitteiden välillä saa pistemäärän `0`. Kieltosanan aiheettomat käytöt eivät mitätöi vastausta.
- Ilman todellista tukea millekään avainkohdalle pisteytys on `0`, jos mitkään sanat eivät ole päällekkäin, ja muuten enintään `40` (needs review). Heikko tai ristiriitainen kattavuus säilyttää pistemääränsä ja merkitään needs review.
- Kukin tuettu malli on oman sisäänrakennetun kalibrointinsa. Tuntemattomat mallit hylätään.
- Jos mallia ei voi ladata tai suorittaa, pisteytys palaa vain sanayhtymien varaan. Silloin pisteet `25`–`75` tarvitsevat tarkastusta.

### 6.3 Pisteytykset ja tarkastusmerkit

**Pisteytykset**

- Pisteytykset ovat kokonaislukuja väliltä `0`–`100`. Täsmällinen osuma antaa yleensä `100`, selvä epäyhteensovittavuus `0`, ja tekstin samankaltaisuus voi antaa välisarvon.
- Koodi: täysin toimiva koodi antaa `100`, käyttökelpoton koodi tai keskeinen vika `0`, ja osittain toimiva koodi voi saada välipistemäärän. Tyyli ja pyytämättömät lisät eivät laske toimivaa ratkaisua.
- Vastaukset, jotka eroavat vain ympäröivällä tyhjätilalla, toistuvalla tyhjätilalla, rivinvaihtojen tyypillä tai kirjainkoolla (proosassa), saavat saman pistemäärän saman kohtan sisällä.
- Pitkä selitys, joka sisältää lyhyen täsmällisen vastauksen, säilyttää osumapistemääränsä ja merkitään needs review, koska ylimääräisiä väitteitä ei voi varmistaa automaattisesti.
- Jos kaikki kohtan vastaukset saivat arvon `0` automaattisissa tarkastuksissa, kielimalli tarkistaa koko kohtan uudelleen. Positiiviset tulokset korvaavat nollat.
- Viitevastausta, hyväksyttyjä vastauksia ja avainkohtia käytetään yhdessä. Viitevastaukset ja hyväksytyt vastaukset ovat kelvollisia vaihtoehtoja. Avainkohdat kuvaavat hyvän vastauksen sisältöä.

**Needs review**

Needs review -vastaus säilyttää numeerisen pistemääränsä. Merkki sallii manuaalisen tarkastuksen ja suodattamisen tuloksissa ([7](#7-show-results)). Mahdolliset syyt:

| Tarkastuksen syy | Merkitys |
| --- | --- |
| `reference_conflict` | Viitevastaus, hyväksytyt vastaukset tai avainkohdat näyttävät olevan keskenään ristiriidassa tai ristiriidassa faktojen kanssa. Vastaus silti pisteytetään. Rikkinäinen viite yksinään ei voi muuttaa oikeaa vastausta nollaksi. |
| `invalid_evidence_quote` | Kielimallin antamaa siteerausta, joka tukee sen pistemäärää, ei löytynyt vastauksesta. Pistemäärä säilytetään. |
| `expanded_exact_answer` | Pitkä selitys sisältää lyhyen täsmällisen vastauksen. |
| `unmatched_key_point_coverage` | Embedding-pisteytys havaitsi heikon tai epäselvän avainkohtien kattavuuden. |
| `semantic_lexical_disagreement` | Embedding-pisteytyksessä merkityksen samankaltaisuus ja sanayhtymät osoittavat eri suuntiin. |

**Mitä lähetetään**

- Kielimallipyyntö sisältää yhden kohtan ja yhden vastauksen. Kohtia ei yhdistetä koskaan.
- Kukin avainkohtineen oleva kohta saa myös yhden erillisen viitetarkistuksen, ilman mallivastauksia.
- Viitetietoja käytetään vain vertailuun, eikä niitä lähetetä koskaan benchmarkattavalle mallille. Kaukaisen kielimallin käytössä arviointiin viitetiedot ja vastaus lähetetään siihen palveluun.
- Asetuksissa näkyvät kehotteet ovat käytettyjä kehotteita. Tallennetut muutokset ovat osa arvioinnin kokoonpanoa.

**Mitä tallennetaan**

- `score`, `evaluation_status` ja `scoring_method` lisätään jokaiseen vastaukseen tiedostossa. Tarkastusvastaukset saavat myös `review_reason`-kentän.
- Lisätiedot (menetelmän versio, arvioijan tunnistetiedot, luottamus, tarkastukset) säilytetään arviointilokissa. Tiedoston arviointi uudelleen korvaa sen aiemman lokin.
- Väliaikaiset mallivirheet yritetään automaattisesti, enintään kolme kertaa.

**Toistojen esto**

Vastaus, jolla on `score`, ohitetaan, mukaan lukien tyhjä pisteytys. Tämä estää kaksinkertaisen pisteytyksen. Tällaisen vastauksen uudelleenpisteyttäminen edellyttää sen pistemäärän poistamista tiedostosta käsin.

---

## 7. Tulosten näyttäminen

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Run benchmark -sivu">

**Show benchmarks** listaa tiedostot, jotka sisältävät arvioituja vastauksia. Valittua tiedostoa verrataan mallin mukaan pisteytyksen ja vastausajan osalta.

### 7.1 Toiminnot

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Run benchmark -sivu">

| Toiminto | Mitä se tekee |
| --- | --- |
| **Chart type** | Pylväs, vaakasuora palkki, viiva, hajanaisuuskaavio, kupla, tutka, rengas, sekakaavio, pinottu, tavanomainen taulukko tai Fancy table. |
| **Table** | Tiivis malliyhteenveto samalla aktiivisella laajuudella, mittareilla, aggregoinnilla ja suodattimilla kuin kaavioilla. |
| **Fancy table** | Tehtävä-malli -vertailumatriisi. Solut käyttävät pisteytysvärejä ja näyttävät pisteytyksen, vastauksen esikatselun, vastausajan tai nopeuden, arvioinnin tilan ja pisteytysmenetelmän. Keskiarvo- tai mediaanitulokset näkyvät tehtävärivien ylä- ja alapuolella. |
| **Results scope** | Luokkayhteenveto, yksi tai useampi aihe tai molemmat. Yhteenvetoarvot pysyvät visuaalisesti erillään aihearvoista. |
| **Answer types** | Sisältää vain `exact`, `numeric`, `open` tai `code` -kohtat. Tiedostosta puuttuvat tyypit ovat harmaana. |
| **Method** | Suodattaa tallennetun pisteytysmenetelmän mukaan. Mallipohjaiset menetelmät käyttävät tiiviitä nimikkeitä, kuten **LLM**, **Embedding** ja **AST + LLM** (Python-syntaksitarkistus plus kielimalli). Tooltip näyttää mallin nimen. Vain tiedostossa esiintyvät menetelmät näytetään. |
| **Evaluation status** | Näyttää vastaukset, joilla on yksi tai useampi arviointitila, kuten **Scored** tai **Needs review**. Vain valitussa tiedostossa esiintyvät tilat näytetään. |
| **Score banding** | Pyöristää näytetyt prosentit vyöhykkeisiin: **None** (tarkat arvot), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** tai **Halves**. Yksi tila on aktiivinen. Vyöhykitys muuttaa vain näyttöä. Tiedoston pisteytykset pysyvät muuttumattomina. |
| **Merge** | Kun benchmarkin tulokset ovat auki, saman kokoelmien muut tiedostot näyttävät **Merge** -kytkimen. Päällä: sen tiedoston tulokset liittyvät nykyiseen kaavio- ja taulukkanäkymään. Useita saman kokoelman tiedostoja voidaan yhdistää. Näkymä päivittyy välittömästi, kun yhdistäminen kytketään. Yhdistettyjä tuloksia ei tallenneta uutena tiedostona. Kun yhdistetyt tiedostot käyttävät eri vaikeustasoja, yhdistettyjen tulosten kohdalle ilmestyy **Difficulty** -suodatin. |
| **Quality / Speed** | Quality näyttää pisteytykset. Speed näytetään suhteellisena prosenttiosuutena (`%`, nopein tulos = `100%`) tai tokena sekunnissa (`t/sec`), valitaan pienellä kytkimellä kohdan **Speed** vieressä. Kumpi tai molemmat voidaan näyttää. Valittu `%` / `t/sec` -tila muistetaan seuraavaan aukkoon tulosnäkymään. |
| **Speed weight** | Pieni luku kohdan **Speed** alla määrittää, kuinka paljon nopeus vaikuttaa yhdistettyyn Quality + Speed -tulokseen. `100` on normaali tasapaino. Matalammat arvot vähentävät nopeuden vaikutusta. `0` poistaa nopeuden yhdistetystä sijoituksesta, jotta nopea mutta laadultaan heikompi malli ei nouse parempien vastausten edelle. Arvo muistetaan seuraavaan aukkoon benchmark-näkymään. |
| **Average / Median** | Valitsee aggregoinnin. Taulukko käyttää samaa laajuutta, mittareita ja aggregointia kuin kaaviot. |

---

| Tavanomainen taulukkanäkymä                                                          | Fancy table -näkymä                                                         | Kaavionäkymä                                                         |
|----------------------------------------------------------------------------|--------------------------------------------------------------------------|--------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Table normal"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Table fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Chart"> |

---

**Suodattimien napsautukset.** Tavallinen napsautus vaihtaa arvoja kohdissa **Results scope**, **Answer types**, **Method** ja **Evaluation status**. **Ctrl+click** saa napsauttaman arvosta ainoan aktiivisen omassa ryhmässään. Kukin ryhmä pitää vähintään yhden arvon valittuna. Suodattimet koskevat kaavioita, taulukoita, vientiä sekä laatu- että nopeustietoja.

**Taulukoiden lukeminen.** Tavanomaisessa taulukossa laatuvoittajat ovat lihavoitua tummanpunaisia ja nopeusvoittajat lihavoitua tummansinistä. Parhaat arvot yhteenvetosarakkeessa on alleviivattu. **Fancy table** -näkymässä kukin rivi on yksi benchmark-tehtävä ja kukin malli on omassa sarakkeessaan. Osoittimen vieminen tehtävän tai vastauksen esikatselun päälle näyttää sen koko sisällön. Esikatselu lyhennetään näytöllä vain. Vientejä varten sisältyy alkuperäinen täysi kysymys ja mallivastaus.

### 7.2 Vienti

Vientejä käytetään nykyisten aiheiden, yhteenvedon, mittareiden ja aggregoinnin mukaisesti.

| Muoto | Tulos |
| --- | --- |
| **SVG** | Kaavio vektorigrafiikkana muokattavalla tekstillä näytetyssä koossa ja asettelussa |
| **JPG** | 2048 pikselin levyinen kuva kaavion kuvasuhteella |
| **PDF**, **DOC**, **XLS**, **MD** | Kaavion tiedot taulukkona, ilman siirtymistä ensin taulukkanäkymään. Fancy-table PDF- ja DOC-viedit säilyttävät sen pisteytysvärit ja visuaalisen hierarkian vaakasuorilla A4-sivuilla. DOC käyttää laajasti yhteensopivaa RTF-muotoa. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Run benchmark -sivu">

Kaaviouvinnit nimetään valitun tiedoston mukaan. Näkyvästä taulukosta suoritettavat viennit pitävät taulukkospesifin nimensä. Taulukkoviennit sisältävät täydellisen kysymys- ja vastausekstin, vaikka selainnäkymä näyttää lyhyemmän esikatselun.

---

## 8. Tiedostomuoto

Benchmark-tiedosto on `.json`-tiedosto, joka on suoraan hakemistossa `Benchmark-prompts/`. Se listaa aiheet. Kukin aihe pitää omat kohtansa. Kukin kohta käyttää näitä kenttiä:

| Kenttä | Vaadittu | Merkitys |
| --- | --- | --- |
| `request` | kyllä | Kysymys, joka näytetään benchmarkattavalle mallille |
| `response` | kyllä | Todennettu viitevastaus |
| `accepted_answers` | ei | Vastaavat oikeat vastaukset |
| `answer_type` | suositellaan | `open`, `exact`, `numeric` tai `code` |
| `numeric_tolerance` | numeeriset kohtat | Sallittu poikkeama tai tyhjä |
| `key_points` | yksityiskohtaiset `open`-kohtat | Väitteet, jotka vastauksen tulisi kattaa, tai tyhjä |
| `answers` | Run lisää | Tallennetut vastaukset (katso alla) |

Kentät, jotka eivät koske kohtaa, pysyvät tiedostossa tyhjällä arvolla.

Kukin tallennettu vastaus sisältää `model_name`, `model_answer` ja `response_time`. Arviointi lisää `score`, `evaluation_status` ja `scoring_method`, sekä `review_reason` needs review -vastauksille.

Tiedostoista ja malleista tuleva sisältö näytetään tavallisena tekstinä eikä voi suorittaa mitään selaimessa.

---

## 9. Nykyiset rajat

- Avainkohtapisteytys embedding-mallilla vaatii kalibroidun paikallisen mallin. Ristiriidat havaitaan vain suorina kieltämisen käänteistyksinä.
- Tuntemattomat embedding-mallit hylätään.
- Ei käytettävissä: needs review -pisteytysten manuaalinen ratkaiseminen, aiempien benchmark tulosten historia ja tilit.

---

## 10. Vianhaku

| Ongelma | Syy ja korjaus |
| --- | --- |
| Tiedosto puuttuu listasta | Tarkista `.json`-päätteen oikeellisuus, että tiedosto on suoraan hakemistossa `Benchmark-prompts/`, ja JSON-syntaksi. Lataa sitten sivu uudelleen. |
| Tarkastuksen muutokset hävinneet tiedoston uudelleenavaamisen jälkeen | **Apply** ei kirjoita tiedostoa. Kohtan **Save** tekee sen ([5.2](#52-the-review-result)). |
| Muokatut kohtan kentät hävinneet | Tallentamattomat muutokset menetetään, kun esikatselu suljetaan tai ladataan uudelleen. **Save** tehdään ensin ([3.3](#33-edit-an-item)). |
| **Apply** on poissa käytöstä | Tarkastus epäonnistui. Debug (silmä) -painike näyttää raakavastauksen. |
| **Auto review** on poissa käytöstä yhdessä kohtassa | Kohtalla on pisteytys tai vihreä **Review passed** -tila. Arvioidut tai läpäisseet viitevastaukset on lukittu toista automaattista tarkastusta vastaan. |
| **Use LoRA** puuttuu | Valitulla mallilla ei ole tallennettuja LoRA-asetuksia. Ne määritetään keskustelussa (katso chat.md, osa 1.4). |
| Arviointi ohittaa vastauksen | Mikä tahansa olemassa oleva `score` lasketaan käsitellyksi, mukaan lukien tyhjä. |
| Kohta jää pisteyttämättä | Sen vastaustyypin, avainkohtien ja toleranssin yhdistelmää ei tueta ([6.2](#62-how-each-answer-is-scored)). Arvot muokataan kohdassa [3.3](#33-edit-an-item). |
| Avainkohtapisteytys ilmoittaa kalibroimattomasta mallista | `Qwen3-Embedding-0.6B` on kalibroitu malli. Kalibrointia ei voi jakaa embedding-mallien välillä. |
| Arviointi pysähtyy **Abort** -painikkeen jälkeen | Odotettu käyttäytyminen. Jo kirjoitetut pisteytykset pysyvät tiedostossa, ja myöhempi arviointi jatkaa loppuosasta. |
| Tiedosto puuttuu kohdasta **Show benchmarks** | Vain arvioidut vastaukset sisältävät tiedostot listataan. Arviointi on suoritettava ensin. |
| Suodatinpainike on harmaa | Vastaustyyppiä ei esiinny valitussa tiedostossa. Tila- ja menetelmäpainikkeet näkyvät vain, kun niiden arvot esiintyvät tiedostossa. |