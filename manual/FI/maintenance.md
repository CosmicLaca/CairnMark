<a id="maintenance"></a>
# Ylläpito

---

| <a href="../maintenance.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/maintenance.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/maintenance.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/maintenance.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/maintenance.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/maintenance.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/maintenance.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./maintenance.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/maintenance.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/maintenance.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:-------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                    <sub>ENG</sub>                                                     | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Ylläpito-sivu tarkistaa ja korjaa paikallisia tietoja: malliprofiileja, benchmark-JSON-tiedostoja sekä tallennettuja tai vientimuotoon vietyjä keskusteluita. Sivu palvelee vianetsintää.

---

## Contents

1. [Yleiskatsaus](#1-overview)
2. [Järjestelmätiedot](#2-system-info)
3. [Mallitiedot](#3-model-data)
4. [Benchmarkit](#4-benchmarks)
5. [JSON-arvoeditori](#5-json-value-editor)
6. [Keskustelut](#6-conversations)
7. [Huomiot ja turvallisuus](#7-notes-and-safety)

**Nopea haku**

| Aihe | Osio |
| --- | --- |
| OS/CPU/RAM/GPU/VRAM-kaistale | [2](#2-system-info) |
| Esiasetuksen/profiilin tiedot ja päivitys | [3.2](#32-preset-actions) |
| LoRA-tunnus ja LoRA-asetukset | [3.3](#33-lora) |
| Epäonnistuneet/yhteensopimattomat esiasetusrivit | [3.4](#34-failed-presets) |
| Helppo esiasetuksen nimi (hashin sijaan) | [3.5](#35-friendly-preset-name) |
| Poista / poista vastaukset / poista pisteet | [4.2](#42-file-actions) |
| Muokkaa vain JSON-arvoja | [5](#5-json-value-editor) |
| Tallennetut keskustelut (tietokanta) | [6.1](#61-saved) |
| Vientimuotoon vietyjen keskustelujen JSON-tiedostot | [6.2](#62-exported) |

---

<a id="1-overview"></a>
## 1. Yleiskatsaus

**Features**-valitsin vaihtelee kolmen näkymän välillä. Sivu avautuu kohtaan **Model data**.

| Alue | Tarkoitus |
| --- | --- |
| **Model data** | Luettelee löydetyt llama.cpp-malliperheet ja niiden tallennetut esiasetus-/profiilitiedot. Esiasetuksia voidaan päivittää tai poistaa. |
| **Benchmarks** | Luettelee benchmark-JSON-tiedostot edistymisen mukaan. Tiedostotasoinen ylläpito: poistaminen, vastausten tai pisteiden nollaaminen, JSON-arvojen muokkaaminen. |
| **Conversations** | Luettelee tallennetut ja vientimuotoon viedyt keskustelut ja muokkaa niiden JSON-sisältöä. |

---

<a id="2-system-info"></a>
## 2. Järjestelmätiedot

Yläreunan **System**-kaistale näyttää paikallisen koneen staattisen kuvan:

`OS | CPU | RAM | GPU | VRAM`

Arvot ovat vain luku -tilassa. Kaistale dokumentoi ajonaikaisen ympäristön mallin ja profiilin käyttäytymisen vertailemiseksi.

---

<a id="3-model-data"></a>
## 3. Mallitiedot

Mallitiedot on ryhmitelty malliperheittäin. Perheen laajentaminen näyttää sen tallennetut esiasetus-/profiilirivit.

| Sarake | Merkitys |
| --- | --- |
| **Preset** | Tallennetun esiasetuksen/profiilin hash, tai helppo esiasetuksen nimi, jos sellainen on asetettu. Tarkkuuskuvake avaa profiilin tiedot sisältävän tooltipin. Helpon nimen kohdalla osoitin näyttää alkuperäisen hashin. |
| **Size** | Mallitiedoston koko, jos saatavilla. |
| **VRAM (MiB)** | Arvioitu tai tallennettu VRAM-arvo, jos saatavilla. |
| **Ctx.** | Koon koko. |
| **Inp.** | Syötteeseen liittyvä asetus. |
| **Flash Att.** | Flash attention -tila. |
| **MMap** | Memory-map-tila. |
| **Kv. off.** | KV offload -tila. |
| **LoRA** | Tallennetun LoRA-konfiguraation ilmaisin. |
| **Spec. dec.** | Spekulatiivisen dekoodauksen tuki ja tila. |
| **Refresh** | Lukee uudelleen aktiivisen esiasetuksen tiedot paikallisesta mallipäätepisteestä. |
| **Delete** | Poistaa tallennetun esiasetus-/profiilirivin. |

### 3.1 Esiasetuksen tooltip

Esiasetuksen vieressä oleva tarkkuuskuvake näyttää tallennetut profiilin tiedot: mallin nimen, VRAMin, koon, liput, spekulatiivisen dekoodauksen ja muut arvot. Tooltip vierii, kun sisältö on pitkä.

### 3.2 Esiasetustoiminnot

| Toiminto | Saatavuus | Vaikutus |
| --- | --- | --- |
| **Refresh active preset** | Vain aktiivinen llama.cpp-esiasetusrivi | Lukee mallin nykyiset ominaisuudet ja päivittää tallennetun esiasetus-/profiilitiedon. |
| **Delete preset** | Rivit, joilla poistaminen on sallittua | Poistaa tallennetun esiasetus-/profiili-JSON-tiedoston pysyvästi vahvistuksen jälkeen. |

### 3.3 LoRA

- `-` tarkoittaa, ettei rivillä ole tallennettuja LoRA-tietoja.
- LoRA-tunnus tarkoittaa, että tallennettu LoRA-asetus on olemassa. Tunnuksen kohdalla osoitin näyttää tallennetun LoRA-konfiguraation.
- **Aktiivisella** esiasetusrivillä tunnus avaa LoRA-asetusmodaalin, joka noudattaa samaa kulkea kuin Chatissa. Muut rivit ovat vain katseluun.

### 3.4 Epäonnistuneet esiasetukset

Epäonnistunut esiasetusrivi ilmestyy, kun tallennettua llama.cpp-esiasetusta/profiilia ei voitu ladata nykyistä mallia tai asetusta varten. Syynä on mallin/esiasetuksen yhteensopivuustilanne, ei sovellusvirhe.

| Ulkonäkö | Merkitys |
| --- | --- |
| **Harmaa rivi** | Tallennettu esiasetus/profiili on merkitty epäonnistuneeksi tai yhteensopimattomaksi. |
| **`-` sarakkeissa service ja n_ctx** | Kyseiselle esiasetukselle ei ole käytettävissä ominaisuus- tai kontekstitietoja. |
| **Delete** | Poistaa tallennetun epäonnistuneen esiasetuksen/profiilin tiedot. |
| **Refresh** | Saatavilla vain, jos epäonnistunut esiasetus on nykyinen aktiivinen llama.cpp-esiasetus. Lukee esiasetuksen ja mallin tiedot uudelleen käynnissä olevasta mallista. |

### 3.5 Helppo esiasetuksen nimi

Esiasetusten hashit säilyvät paikoillaan tarkkoja esiasetusvertailuja varten. Niiden vierelle voidaan lisätä luettava helppo nimi:

- Napsauta esiasetuksen hashin tai nimen päällä **Preset**-sarakkeessa aloittaaksesi muokkaamisen.
- **Enter** tai napsautus muualle tallentaa nimen. **Esc** peruuttaa.
- Tyhjä arvo poistaa helpon nimen tallennettaessa.

Kun helppo nimi on asetettu:

- Ylläpito näyttää helpon nimen hashin sijaan.
- Chat näyttää sen mallin esiasetuskilvessä, esimerkiksi `fit_on::<preset_name>`.
- Nimen tooltip näyttää alkuperäisen hashin.

---

<a id="4-benchmarks"></a>
## 4. Benchmarkit

Benchmarks-näkymä ryhmittelee kansion `Benchmark-prompts/` JSON-tiedostot edistymisen mukaan:

| Ryhmä | Merkitys |
| --- | --- |
| **Created** | Benchmark-tiedostossa ei ole vielä `answers`-arvoa. |
| **Answered** | Benchmark-kohdissa on vastaukset, mutta ei pisteitä. |
| **Scored** | Benchmark-vastauksissa on pistetietoja. |

Ryhmät ovat oletuksena kutistettuja ja avautuvat näyttämään tiedostonsa.

Tiedostorivi näyttää tiedoston nimen, luoja-mallin kilven ("Creator model not recorded", jos puuttuu) ja toimintokuvakkeet. Rivin kohdalla osoitin näyttää tallennetut metatiedot: kategorian, vaikeustason, aiheiden määrät, kohteiden kokonaismäärän ja muistiinpanot.

### 4.1 JSON-editorin avaaminen

Tiedostorivin **Edit JSON values** -kuvake avaa editoripaneelin oikealle. Tiedostoluettelo pysyy vasemmalla.

### 4.2 Tiedostotoiminnot

| Toiminto | Näytetään missä | Vaikutus |
| --- | --- | --- |
| **Edit JSON values** | Kaikki ryhmät | Avaa tiedoston JSON-arvoeditorin. |
| **Remove scores** | Scored | Poistaa `score`, `evaluation_status` ja `scoring_method` kaikista vastauksista vahvistuksen jälkeen. Tiedosto siirtyy kohtaan **Answered**. |
| **Remove answers** | Answered, Scored | Poistaa kaikki `answers`-arvot benchmark-kohdista vahvistuksen jälkeen. Tiedosto siirtyy kohtaan **Created**. |
| **Delete** | Kaikki ryhmät | Poistaa benchmark-JSON-tiedoston pysyvästi vahvistuksen jälkeen. |

Tuhoavat toiminnot edellyttävät vahvistusta.

---

<a id="5-json-value-editor"></a>
## 5. JSON-arvoeditori

Editori muuttaa **vain arvoja**. Avaimet ja rakenne ovat vain luku -tilassa.

### 5.1 Muokkaustyönkulku

1. **Edit JSON values** avaa tiedoston.
2. JSON-puu laajenee ja kutistuu.
3. Arvon vieressä oleva **kynä**-kuvake avaa sen muokattavaksi raakatekstinä monirivikenttään.
4. **Save (floppy)** käyttää arvon editorissa. **Revert (arrow)** peruuttaa kyseisen arvon muokkauksen.
5. **Save JSON** editorin alareunassa kirjoittaa muutokset tiedostoon.

### 5.2 Käyttäytyminen

- **Save** ja **Revert** muuttavat vain editorin tilaa yksittäisen arvon muutoksissa. Tiedosto pysyy muuttumattomana, kunnes **Save JSON** suoritetaan.
- **Reset** alareunassa palauttaa editoriin viimeksi ladatun tai tallennetun tiedostosisällön.
- **Close** alareunassa sulkee editoripaneelin.
- Merkkijonot, joissa on rivinvaihtoja, näyttävät rivinmurrot katselutilassa.
- Aidatut koodilohkomerkkijonot ja `answer_type: "code"` -vastaukset renderöidään koodilohkoiksi katselutilassa. Muokkaus vaihtuu raakatekstiin.

---

<a id="6-conversations"></a>
## 6. Keskustelut

Conversations-näkymä antaa pääsyn keskustelu-JSON-dataan kahdessa ryhmässä:

| Ryhmä | Lähde |
| --- | --- |
| **Saved** | Tallennetut keskustelut, jotka on tallennettu paikalliseen tietokantaan |
| **Exported** | JSON-tiedostot kansiossa `Exported-chat` |

Ryhmät ovat oletuksena kutistettuja ja avautuvat näyttämään kohteensa. Välilehdiköt on lajiteltu aakkosjärjestyksessä, kirjainkokoa huomiotta jättäen.

### 6.1 Tallennetut

Kukin tallennetun keskustelun välilehti näyttää yhteenvedon:

| Kenttä | Merkitys |
| --- | --- |
| **Request-response pairs** | Käyttäjän pyyntöjen lukumäärä tallennetussa keskustelussa |
| **Requests** | Käyttäjän viestien lukumäärä |
| **Responses** | Avustajan viestien lukumäärä |
| **Last saved** | Viimeisin tallennusaika paikallisesta tietokannasta |
| **First request** | Ensimmäisen käyttäjäpyynnön aikaleima |
| **Last request** | Viimeisen käyttäjäpyynnön aikaleima |

Yhteenvedon alapuolella **JSON file editing** -editori näyttää valitun tallennetun keskustelun JSON:n. Se toimii kuten benchmark-JSON-editori (osio 5): puunäkymä, vain arvojen sisäiset muokkaukset, **Save JSON** ja **Reset**. **Save JSON** päivittää tallennetun keskustelun tietueen paikallisessa tietokannassa.

### 6.2 Viedyt

Vientimuotoon viedyn keskustelun välilehti näyttää samat yhteenvetokentät. **Last exported** saa arvonsa viedyn JSON-tiedoston aikaleimasta.

Yhteenvedon alapuolella **JSON file editing** -editori näyttää valitun viedyn JSON-tiedoston sisällön. **Save JSON** päivittää vastaavan tiedoston kansiossa `Exported-chat/`.

---

<a id="7-notes-and-safety"></a>
## 7. Huomiot ja turvallisuus

- Ylläpidon toiminnot muokkaavat tai poistavat paikallisia tiedostoja ja tietoja. Poista- ja Remove-toiminnot ovat peruuttamattomia.
- JSON-editori korjaa arvoja. Se ei nimeä uudelleen avaimia eikä muokkaa JSON-rakenteita.
- Keskustelujen muokkaukset muuttavat tallennettujen keskustelujen tietokantatietueita tai vientimuotoon vietyjä JSON-tiedostoja.
- Virheellistä tuhoavaa toimintoa ei voi peruuttaa muusta lähteestä kuin benchmark- tai profiilitiedostosten varmuuskopiosta tai kopioista.