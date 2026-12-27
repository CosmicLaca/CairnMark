<a id="mcp-tool-handling"></a>
# MCP-työkalujen käsittely

---

| <a href="mcp-tools.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/mcp-tools.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/mcp-tools.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Käytössä olevat MCP-työkalut voidaan tarjota yhteensopiville keskustelummalleille. Työkalujen käyttö on pois päältä ensimmäisellä käynnistyksellä. Kolme kytkintasoa ohjaavat sitä: yleinen kytkin, pääpalvelun kytkin ja yksittäisten alatyökalujen kytkimet.

---

| Päätyökalun asetukset                                                                             | Työkalun asetukset                                                                                | Päätepisteen asetus                                                                          |
|---------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|
| <img src="./tools/tool-setting-01.jpg" height="300px" alt="MCP-työkalun asetus"> | <img src="./tools/tool-setting-02.jpg" height="300px" alt="MCP-työkalun asetus"> | <img src="./tools/tool-setting-03.jpg" height="300px" alt="MCP-työkalun asetus"> |
 
---

<a id="connection-sources"></a>
## Yhteyslähteet

| Lähde | Omistajuus | Löydöksen tunnistus |
| --- | --- | --- |
| llama.cpp | Aktiivinen llama.cpp-palvelin | Palvelin käynnistyy omalla MCP-kokoonpanolla |
| Custom | CairnMark | Määritykset tallennetaan tiedostoon `services/mcp.json` (stdio tai streamable HTTP) |

Yksi palvelu voi olla olemassa molempien lähteiden kautta. Kvalifioitut nimet, kuten `llama::searxng` ja `custom::searxng`, pitävät tallennetut asetukset erillään.

---

<a id="first-setup"></a>
## Ensiasennus

Aloitusnäytön työkalupainike avaa **MCP-asetukset** (MCP settings). Ensiasennus suoritetaan seuraavasti:

1. Ilman Custom-määritystä luodaan uusi, tai käytettävissä olevat MCP-määritykset tuodaan OpenCodesta.
2. Yhteydessä oleva palvelu laajennetaan.
3. Sen pääkytkin ja vain vaaditut alatyökalut otetaan käyttöön.
4. Palvelukohtaiset asetuskentät täytetään.
5. **Save** tallentaa asetukset.
6. Napsauttamalla työkalupainiketta hiiren oikealla painikkeella otetaan työkalujen käyttö yleisesti käyttöön, minkä jälkeen tallennetaan uudelleen.

<img src="./tools/first-mcp.jpg" height="400px" alt="MCP-työkalun asetus">

OpenCode-tuonti tarjotaan vain ensiasennuksessa, eikä sitä suoriteta koskaan automaattisesti. Yksityiset yhteysmääritykset pysyvät tiedostossa `services/mcp.json`.

---

<a id="service-specific-setup-forms"></a>
## Palvelukohtaiset asetuskentät

Osa palveluista tarjoaa asetuskentän. Tuetut kenttyypit: teksti, salasana, kokonaisluku, luettelo, tositotekytkin ja päätepiste. Kentät ovat käytettävissä palveluille SearXNG, PostgreSQL, ComfyUI, Wikipedia, `yfmcp` ja `yahoo-finance-mcp-server`.

Salasanakentät tallennetaan salattuna. Arvoja käytetään vain palvelukutsuihin, eikä niitä palauteta selaimelle.

---

<a id="save-status-check-and-refresh"></a>
## Tallennus, tilan tarkistus ja päivitys

- **Save** tallentaa asetukset ja kytkinten tilat niille palveluille, jotka olivat yhteydessä nykyisen modaali-istunnon aikana.
- **Status check** toistaa yhteyden saatavuustarkistukset. Välimuistissa olevat työkalumääritykset ja tallennetut kytkimet pysyvät muuttumattomina.
- **Refresh** tunnistaa Custom-alatyökalut uudelleen ja korvaa sen palvelun välimuistissa olevat määritykset.
- **Cancel** sulkee modaalin tallentamatta muokattuja kenttiä.

<img src="./tools/tool-setup.jpg" height="400px" alt="MCP-työkalun yleinen asetus">

**Status check** (Tilan tarkistus) on tarkoitettu saatavuusongelmiin. **Refresh** (Päivitys) suoritetaan, kun palvelu lisää, poistaa tai nimeää uudelleen työkaluja.

---

<a id="global-tool-status-and-execution-policy"></a>
## Työkalujen yleinen tila ja suorituspolitiikka

Napsauttamalla keskustelun syöttökentän alapuolella olevaa työkalukuvaketta hiiren oikealla painikkeella avataan **Tool status** (Työkalun tila). Asetukset koskevat jokaista MCP-lähdettä ja ne tallennetaan painikkeella **Save**:

| Asetus | Oletus | Tarkoitus |
| --- | ---: | --- |
| Enable/Disable tools | Off | Keskittää tai salli kaikki tallennetut työkalupalvelut muuttamatta niiden yksittäisiä kytkimiä |
| Automatic tool scope | Off | Ottaa käyttöön aloitusnäytön pikavalinnan tarkkojen, mallille tarjottavien työkalujen valitsemiseen |
| Maximum tool-call rounds | 15 | Rajoittaa mallin ja työkalun välisiä jatkokierroksia per vastaus; alue 1–20 |
| Maximum total tool calls | 30 | Rajoittaa kaikkia kutsuja yhdessä vastauksessa, mukaan lukien rinnakkaiset kutsut; alue 1–100 |
| Stop after consecutive failures | 2 | Lopettaa työkalujen suorituksen toistuvien virheiden jälkeen; alue 1–10 |
| Maximum result characters | 20 000 | Katkaisee jokaisen työkalutuloksen ennen kuin se palautuu mallille; alue 1 000–500 000 |
| Tool-use policy | Automatic | Ohjaa sitä, milloin käytössä olevat määritykset lähetetään mallille |
| Add tool guidance to system prompt | On | Lisää vain ajonaikaiset ohjeet ja käytössä olevien työkalujen nimet |
| Tool guidance template | Built in | Muokkaa ajonaikaisia ohjeita; `{tools}` saa pikavalinnan luettelon tai koko kvalifioituneen työkaluluettelon |
| Capture webpage preview | On | Luo hover-kaappauksia tavallisista julkisista sivulinkkeistä avustajan vastauksissa |
| Webpage preview timeout | 2 sekuntia | Rajoittaa jokaista sivukaappausta; alue 1–30 sekuntia |

<img src="./tools/tool-global.jpg" height="550px" alt="MCP-työkalun yleinen asetus">

Yleinen kytkin jättää palvelu- ja alatyökaluvalinnat muuttumattomiksi. Off keskittää ne. On palauttaa aiemmin valitun joukon.

### Automatic tool scope

Työkalumääritykset kuluttavat syötekontekstia ja lähetetään uudelleen jokaisella mallin jatkokierroksella. Useiden palveluiden ollessa käytössä skeemat voivat käyttää huomattavasti enemmän syöttötokeneita kuin käyttäjän kehote.

**Automatic tool scope** lisää aloitusnäytön työkalukuvakkeen viereen pikasovellusnuolen. Vaakasuuntainen haitaloilu (accordion) luettelee jokaisen käytössä olevan pääpalvelun. Punainen LED merkitsee palvelua, jossa on vähintään yksi valittu alatyökalu, ja harmaa LED palvelua, jossa ei ole yhtään. Napsauttaminen palvelun nimellä avaa sen alatyökaluvalikon. Alatyökalun napsauttaminen vaihtaa sen punaisen ja harmaan välillä.

Palvelu, jossa on yli neljä alatyökalua, näyttää **All sub-tools** -kytkimen ensimmäisellä pudotusvalikorivillä. On valitsee jokaisen luettelon alatyökalun, off tyhjentää ne. Palvelut, joissa on neljä tai vähemmän alatyökaluja, jättävät kytkimen pois.

Pikavalinta on pyyntöjen salli-luettelo **MCP-asetusten** (MCP settings) päällä:

<img src="./tools/tool-autoscope.jpg" width="95%" alt="MCP-työkalun yleinen asetus">

- Se ei koskaan ota käyttöön palvelua tai alatyökalua, joka on poissa käytöstä MCP-asetuksissa.
- Pääpalvelu muuttuu harmaaksi automaattisesti, kun kaikki sen alatyökalut ovat pois päältä.
- Kun jokainen pikavalinnan alatyökalu on pois päältä, päätyökalukuvakkeesta tulee toimeton, eikä työkalumäärityksiä lähetetä.
- LEDin muuttaminen muokkaa vain nykyistä selaimen tilaa.
- **Send** tallentaa nykyisen pikavalinnan. Aloitusnäytön uudelleenlataus palauttaa saman valinnan.

Kun Automatic tool scope on käytössä, `{tools}` ohjepohjassa saa vain valitut nimet ilman palveluntarjoajaa:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

Nämä ohjeet lisätään lähtevään järjestelmäkehotteeseen, ja vain ne työkalut, joiden `Service: tool` -nimet esiintyvät luodussa luettelossa, ovat näkyvillä. Käyttäjän kehotteen sanamuodolla ei ole osuutta työkalujen valinnassa. Mallille näkyvät skeemat ja järjestelmäohjeet vastaavat siis haitaloitua luetteloa.

<img src="./tools/auto-scope.jpg" width="95%" alt="MCP-työkalun yleinen asetus">

Kun **Automatic tool scope** on pois päältä, haitiloitus on piilotettu ja koko käytössä oleva työkalujoukko pysyy aktiivisena. `{tools}` sisältää tällöin kvalifioitut tunnisteet, kuten `custom::Time::get_current_time`.

Työkalujen käyttöpolitiikat:

- **Automatic:** malli valitsee käytössä olevat työkalut, kun se on hyödyllistä.
- **Ask before each response:** kehote kysyy lupaa ennen kuin käytössä olevat työkalut lähetetään pyynnön mukana.
- **Manual only:** työkalut tarjotaan vain, kun käyttäjän viesti alkaa `/tool` tai `/tools`.

Työkaluohjeet lisätään vain pyyntöhetkellä. Näkyvä ja tallennettu järjestelmäkehote pysyy muuttumattomana. Mukautettu pohja ilman `{tools}`-osoitinta saa pyynnölle näkyvän työkaluluettelon lisättynä automaattisesti.

---

<a id="tool-execution"></a>
## Työkalujen suoritus

Kun kaikki kolme kytkintasoa ovat käytössä, käytössä olevat määritykset lähetetään mallille, tarkennettuna **Automatic tool scope** -valinnalla, kun se on aktiivinen. Malli valitsee näkyvän työkalun, CairnMark tarkistaa ja suorittaa sen, lisää tuloksen mallin litteraatioon ja pyytää mallia jatkamaan. Samannimiset työkalut eri lähteistä pysyvät erillisinä.

Suoritus pysähtyy määritettyyn kierrosmäärään, kokonaiskutsujen tai peräkkäisten virheiden raja-arvoon. CairnMark poistaa tämän jälkeen työkalumääritykset ja pyytää loppulausuntoa. Suorituksen aikana latauskupla näyttää `provider::tool call... [n]`. Työkalutyön jälkeen se palautuu normaaliin miettimistilaan.

Valmis avustajan kupla näyttää työkalukuvakkeen kohdassa **Show API request body**, kun vähintään yksi työkalu kutsuttiin. Työkaluvinkki luettelee jokaisen vastauksen käyttämän erillisen `provider::tool`-tunnisteen. Merkki tallennetaan aktiivisen historian, tallennettujen keskusteluiden ja viedyn keskustelun mukana.

Mukautetut stdio-palvelut pysyvät yhteydessä koko avustajan työkalukierroksen ajan. Tiloissa olevat palvelimet, kuten LibreOffice, voivat siksi luoda asiakirjan, käyttää sen asiakirjatunnusta useissa muokkauskutsuissa, tallentaa sen ja sulkea sen ennen MCP-prosessin päättymistä.

Onnistunut LibreOffice-tallennus hakemistossa `Generated-documents` luo asiakirjakortin, jossa on lataustoiminto. Kortti palautetaan, kun aktiivista historiaa ladataan, tallennettua keskustelua jatketaan tai keskustelua tuodaan, kunhan tiedosto on olemassa paikallisesti. Olemassa oleva tallenna-nimikkeistö saa aikaleimatun tiedostonimen, eikä sitä korvata.

---

<a id="searxng"></a>
## SearXNG

Paikallinen SearXNG-asennus, moottorin määritys, suorat API-tarkistukset, kuvahaku, äänihaku ja videohaku, sekä vianmääritys on kuvattu **[MCP-työkalun ja paikallisen SearXNG-asennuksen oppaassa](./tool-setup.md)**.

<a id="custom-tool-examples"></a>
## Mukautettujen työkalujen esimerkit

- **[Mukautetut MCP-työkaluesimerkit](./mcp-tools-examples.md)**: asennus, kenttien arvot, kehoteskeemat, tulosten käsittely ja vianmääritys mukana tuleville Weather- ja Stock-esimerkeille, AntV Chart ja LibreOffice.
- **[Wikipedia ja Yahoo Finance MCP -esimerkit](./mcp-tools-examples-2.md)**: sovelluskohtainen Wikipedia ja kaksi avainvapaata Yahoo Finance -vaihtoehtoa, PowerShell-asennus, skeemojen ohjaamat oletukset, kehoteskeemat ja päivitysohjeet.
- **[LanguageTool MCP -asennus ja määritys](./mcp-tools-examples-languagetool.md)**: paikalliset oikeinkirjoitus-, kielioppi-, välimerkki- ja tyylitarkistukset olemassa olevan LanguageTool-palvelimen kautta.

---

| Etsi radioasemaa (soitin tuloksessa)                             | Etsi ajantasaista tietoa                                               |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="./tools/tool-example-01.jpg" height="400px" alt="MCP-työkaluesimerkki"> | <img src="./tools/tool-example-02.jpg" height="400px" alt="MCP-työkaluesimerkki"> |


| Lue sisältöä paikallisesta ja verkosta                                    | Tiivistä tiedot verkkohaugulla                                            |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="./tools/tool-example-03.jpg" height="400px" alt="MCP-työkaluesimerkki"> | <img src="./tools/tool-example-04.jpg" height="400px" alt="MCP-työkaluesimerkki"> |

<a id="troubleshooting"></a>
## Vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| Työkalupainiketta ei ole | Aktiivinen malli ei ilmoita työkalukutsukyvykkyydestä tallennetuissa malliparametreissa. Paikallisen parametrin modaalin avaaminen uudelleen päivittää kyvykkyydet. Vaihtoehtoisesti valitaan kyvykäs malli. |
| Palvelu ei ole verkossa | Komento, argumentit, URL ja aikakatkaisu tarkistetaan tiedostossa `services/mcp.json`. Päätepisteskeemalle **Test access** tarkistaa tallentamattomat arvot. llama.cpp-työkalujen osalta palvelun on käynnistyttävä tarkoitettulla MCP-kokoonpanolla. **Status check** suoritetaan päätepisteen korjaamisen jälkeen. |
| Työkalu on näkyvillä, mutta sitä ei kutsuta koskaan | Yleisen, palvelun ja alatyökalun kytkinten on oltava kaikki käytössä. Nimenomainen pyyntö käyttää työkalua yhdessä vaatimuksen palauttaa lähteiden URL-osoitteet tai työkaluista peräisin olevat tiedot simuloitujen esimerkkien sijaan tekee kutsusta todennäköisemmän. |