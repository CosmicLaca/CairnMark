<a id="model-provider-setup"></a>
# Mallitoimittajan asennus

---

| <a href="../model-setup.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/model-setup.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/model-setup.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/model-setup.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/model-setup.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/model-setup.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/model-setup.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./model-setup.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/model-setup.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/model-setup.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Yksi toimittajan työtila kattaa paikallispalvelimet, isännöidyt API:t ja OpenAI-yhteensopivat mukautetut päätepisteet. Malli on käytettävissä keskustelu- ja vertailusivuilla, kun sen toimittaja on tavoitettavissa ja sekä toimittaja että malli on otettu käyttöön.

<img src="../setup/setup-models.jpg" width="82%" alt="Mallitoimittajan asennussivu">

---

<a id="supported-provider-types"></a>
## Tuetut toimittajatyypit

| Tyyppi | Toimittajat | Havainnointikäyttäytyminen |
| --- | --- | --- |
| Paikallinen monimalli | llama.cpp | Lukee ajantasaisen luettelon ja tallentaa yksittäiset mallikytkimet |
| Paikallinen yksimalli | vLLM | Tallentaa päätepisteen ja lukee parhaillaan ladatun mallin suoraan |
| Isännöidyt API:t | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Lukee toimittajan luettelon API-avaimella ja tallentaa mallikytkimet. Valitut toimittajat voivat käyttää asennettua CLI-työkalua sen sijaan |
| Mukautettu | Yhteensopiva paikallinen päätepiste | Lukee OpenAI-yhteensopivan malliluettelon |

**Model providers** -valitsin suodattaa asennuskortit. Valittu suodatin tallennetaan välittömästi ja palautetaan seuraavalla vierailulla. **Show all providers** tyhjentää suodattimen. **Add custom provider** avaa mukautetun toimittajan valintaikkunan ja jättää suodattimen muuttumattomaksi.

<a id="provider-state-marker"></a>
### Toimittajan tilamerkintä

Jokaisessa toimittajasuodattimessa oleva numeroitu ympyrä tiivistää toimittajan tilan. Valintapainike itsessään ei muutu.

<img src="../setup/setup-models-top.jpg" width="95%" alt="Mallitoimittajan asennussivu">

| Toimittajan tila | Numeroitu ympyrä |
| --- | --- |
| Offline | Epäaktiivinen ulkonäkö |
| Online, toimittaja pois päältä | Epäaktiivinen keskus ohuella keltaisella reunalla |
| Online, toimittaja päällä | Keltaisella täytetty aktiivinen ulkonäkö |

Merkintä näyttää toimittajan tavoitettavuuden ja toimittajatasoisen kytkimen. Mallikytkimet ovat itsenäisiä ja niitä hallinnoidaan toimittajan asennuksessa.

---

| Tunnetun toimittajan asennus                                                         | Mukautettu asennus                                                                 | Mukautettu toimittaja                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="../setup/setup-models-01.jpg" height="300px" alt="Malliasennuksen työtila"> | <img src="../setup/setup-models-02.jpg" height="300px" alt="Malliasennuksen työtila"> | <img src="../setup/setup-models-03.jpg" height="300px" alt="Malliasennuksen työtila"> |

---

<a id="connect-a-provider"></a>
## Toimittajan yhdistäminen

Asennusvaiheet kohdassa **Setup models**:

1. Toimittaja valitaan ja **Open setup** avaa sen valintaikkunan.
2. Syötetään paikallinen osoite ja portti tai isännöidyn toimittajan API-avain.
3. **Read Models** lataa luettelon.
4. Käytettäväksi jätettävät luettelon kohteet otetaan käyttöön.
5. **Save Configuration** tallentaa asennuksen.
6. Toimittaja kytketään päälle, kun sen tila ilmoittaa online.

Uudet toimittajakonfiguraatiot alkavat pois päältä. Käytössä oleva toimittaja, joka ei ole tavoitettavissa, kytketään pois päältä automaattisesti, jotta ei saatavilla oleva malli ei jää aktiiviseksi.

<img src="../setup/setup-models-04.jpg" width="600px" alt="Malliasennuksen työtila">

<a id="use-an-installed-provider-cli"></a>
### Asennetun toimittaja-CLI:n käyttö

OpenAI, Anthropic, Google Gemini, OpenCode ja Grok voivat toimia paikallisten komentoriviensa kautta. CairnMark ei tällöin lähetä suoria API-pyyntöjä. Komennot ovat `codex`, `claude`, `gemini`, `opencode` ja `grok` vastaavassa järjestyksessä.

CLI asennetaan, valtuutetaan ja määritetään CairnMarkin ulkopuolella. **Configure provider** -valintaikkunassa **Read Models** -alueen **Via CLI** -kytkin ottaa CLI-kuljetuksen käyttöön. **Read Models** listaa CLI:n toimittamat mallikohteet, **Save Configuration** tallentaa ne ja toimittaja otetaan käyttöön tavalliseen tapaan.

Kytkin näyttää **CLI installed**, kun suoritettava tiedosto löytyy. Muussa tapauksessa se pysyy poissa käytöstä ja näyttää **CLI not installed**. CLI:n saatavuus ratkaisee myös sen, voiko tallennettu CLI-toimittaja ilmoittaa online-tilasta ja ottaa sen käyttöön.

<img src="../setup/provider-cli.jpg" width="600px" alt="Malliasennuksen työtila">

Kun **Via CLI** on päällä:

- API-avaimen syöttökenttä jätetään huomiotta. CLI käyttää omaa valtuutustaan ja konfiguraatiotaan. Aiemmin tallennettu CairnMarkin API-avain säilytetään myöhempää suoraa API-käyttöä varten, eikä sitä välitetä CLI-prosessille.
- **Read Models** lukee asennetusta asiakasohjelmasta. Codex, Claude ja Gemini käyttävät paikallisessa konfiguraatiossa löydettyä mallia tai näyttävät **Client-configured default**, jos erillistä mallia ei löydy. OpenCode ja Grok voivat palauttaa saatavilla olevat CLI-malliluettelonsa.
- Palautetut kohteet käyttävät tavanomaisia mallikytkimiä. **Client-configured default** tarkoittaa mallinvalintaa, jota toimittaja-asiakasohjelma hallinnoi kokonaan.
- Mallivalitsimet nimeävät kuljetuksen, esimerkiksi `OpenCode.CLI::model-name` tai `OpenAI.CLI::Client-configured default`.
- Keskustelu, vertailun luonti, vertailujen ajaminen ja mallipohjainen arviointi käyttävät CLI-kuljetusta aina, kun valittu toimittaja on tallennettu CLI-tilassa.

Suoraan API-avaimen tilaan palataan, kun **Via CLI** kytketään pois päältä, luettelo luetaan uudelleen ja tallennetaan. Molemmat kuljetukset jakavat yhden toimittajatasoisen päällä/pois-tilan. Tallennettu kuljetus määrää, mitä luetteloa ja suorituspoluta käytetään.

CLI-tila tukee vain tekstipyyntöjä. CairnMarkin liitteet ja CairnMarkin MCP-työkalukutsut eivät ole käytettävissä CLI-sovitinten kautta.

<a id="local-endpoint-examples"></a>
### Paikallisten päätepisteiden esimerkkejä

Tyypillisiä paikallisia arvoja:

- llama.cpp: `http://127.0.0.1` ja portti `8080`
- vLLM: `http://127.0.0.1` ja portti `8001`
- työpöydällä pyörivä OpenAI-yhteensopiva palvelin: sen näyttämä isäntä ja portti, usein `http://127.0.0.1:1234`

Sovelluksen ilmoittamat arvot ovat päteviä. CairnMark itse pysyy sidottuna localhostiin, vaikka se ottaisi yhteyden toiseen paikalliseen päätepisteeseen.

---

<a id="add-a-custom-provider"></a>
### Mukautetun toimittajan lisääminen

**Add custom provider** on tarkoitettu paikallisille sovelluksille, jotka tarjoavat OpenAI-yhteensopivan malliluettelon ja chat-completions API:n. Valintaikkunassa syötetään:

1. Yksilöllinen näyttönimi.
2. Palvelimen osoite ja portti.
3. API-avain, vain jos paikallinen palvelin sitä edellyttää.

Luettelon lukeminen, mallien valitseminen ja tallennus viimeistävät asennuksen.

---

<a id="api-key-handling"></a>
## API-avainten käsittely

Isännettyjen toimittajien avaimet salataan ennen niiden tallentamista paikallisesti. Salausavain tallennetaan erikseen tiedostoon `.secret/encryption.key`. Tallennettuja avaimia ei palauteta selaimelle.

Hakemistot `instance/` ja `.secret/` varmuudostetaan yhdessä. Pelkkien tietokantojen palauttaminen tekee salatuista tunnusteista lukukelvottomia.

---

<a id="model-parameters"></a>
## Malliparametrit

Paikalliset llama.cpp- ja vLLM-mallit voivat tarjota oletusnäytteistysparametrit. CairnMark välimuistii ne avaimella `provider::model`. Parametrin valintaikkunan avaaminen lukee myöhemmin välimuistin.

Paikallisen mallin välimuistirivin poistaminen saa seuraavan valintaikkunan avaamisen hakemaan tuoreet oletukset. Valintaikkunan ylimääräiset parametrit säilyvät vain istunnon ajan. **Save setup** tallentaa vain **[chat guide](chat.md)** -oppaassa kuvatut pääasialliset keskustelukentät.

---

<a id="model-setup-and-capabilities"></a>
## Malliasennus ja ominaisuudet

Jokaisella mallirivillä toimittajan asennuksessa on **Model setup** -painike. Se avaa **Model settings** -valintaikkunan, jossa kontekstikoko ja ominaisuusliput määritetään, kun toimittaja ei ilmoita niitä API:n kautta (isännöidyt toimittajat).

<img src="../setup/model-setup.jpg" width="400px" alt="Malliasennuksen työtila">

- **n_ctx**: kontekstikoko tokeneina. llama.cpp:llä se seuraa tunnistettua aloitustilaa (`n_ctx`, `fit_off` tai `fit_on`). Isännöidyillä toimittajilla se tallennetaan valitun API-tason alle (oletus `Free`).
- **Modalities**: kuvan, videon ja äänen syötön tuki. Tallennetut arvot ohjaavat medialiittymispainikkeita keskustelussa.
- **Chat template capabilities**: työkalukutsun ja työkalujen tukiliput. Tallennetut arvot ohjaavat työkaluominaisuusilaitinta ja työkalukuvaketta mallivalitsimissa.
- **API tier**: vain isännöidyt toimittajat. Taso vastaa käyttöavainta, ja kontekstikoko tallennetaan tason mukaan. Keskustelun tilarivi näyttää muodon `API::<tier>` (esimerkiksi `API::Plus`).

Oletukset: `4096` tokenia `n_ctx`:lle, kaikki modaalisuus- ja työkalukytkimet pois päältä, taso `Free`. Tallennetut ominaisuustiedot näkyvät myös kuvakkeina mallien nimien vieressä asennuslistassa ja mallivalitsimen avattavissa luetteloissa koko sovelluksessa.

---

<a id="model-selector-provider-filter"></a>
## Mallivalitsimen toimittajasuodatin

Keskustelu-, luo vertailu - ja aja vertailu -sivujen mallivalinten avattavat luettelot sisältävät tiiviin toimittajasuodattimen luettelon yläpuolella.

<img src="../chat/model-filter.jpg" width="400px" alt="Malliasennuksen työtila">

- **All** on aina käytettävissä ja näyttää kaikki aktiiviset mallit.
- Lisäpainikkeet näkyvät vain toimittajille, jotka ovat online-tilassa ja käytössä.
- Toimittajapainike rajaa avattavan luettelon kyseisen toimittajan malleihin.
- Jokainen sivu muistaa oman suodattimensa ja palauttaa sen avatessaan sen uudelleen.

<a id="troubleshooting"></a>
## Vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| Toimittajaa ei voi ottaa käyttöön | Tarkista, että konfiguraatio on tallennettu, sekä osoite, portti, API-avaintyypi, tilin oikeudet ja toimittajan saatavuus. Lue luettelo uudelleen tunnistetietojen vaihdon jälkeen. vLLM:n palvelin vaatii ladatun mallin. |
| Malli puuttuu keskustelu- tai vertailusivuilta | Toimittajan on oltava online-tilassa ja käytössä, ja mallikytkimen on oltava päällä. Konfiguraatio on tallennettava mallikytkinten vaihdon jälkeen. Live-tilassa olevalle yksimallitoimittajalle sivu on päivitettävä uudelleen, kun palvelin vaihtaa mallia. |
| Isännöidyn luettelon haku epäonnistuu | Toimittajan virheet tiivistetään ilman salaisuuksien paljastamista. Avaimen on kuulumasta valittuun toimittajaan. Esimerkiksi Groq-avain ei toimi xAI Grok -avaimena. Kun avain hyväksytään, mutta luettelon käyttö estyy, toimittajan hallintapaneelin laskutusta ja käyttöoikeuksia sovelletaan. |
| CLI-toimittaja ei pysty lukemaan malleja tai suorittamaan pyyntöä | Tarkista, että CLI on `PATH`-polulla ja että asennusvalintaikkuna näyttää **CLI installed**. Aja toimittaja-asiakasohjelma suoraan, jotta varmistat sen valtuutuksen ja pyynnön onnistumisen nykyisellä konfiguraatiolla. Avaa toimittajan asennus uudelleen, suorita **Read Models** ja tallenna päivitetty CLI-luettelo. **Client-configured default** muutetaan toimittaja-CLI:n konfiguraatiossa. **Via CLI** pois päältä tallennetun API-avainkonfiguraation kanssa palauttaa suoran API-yhteyden. |