# Mukautettujen MCP-työkalujen esimerkkejä

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./mcp-tools-examples.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/mcp-tools-examples.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Tämä opas määrittää neljä MCP-palvelua suoraan CairnMarkiin:

- mukana toimitettu Python-säätiesimerkki
- mukana toimitettu Python-arvopaperitietojesimerkki
- paikallisesti asennettu AntV Chart MCP -palvelin
- paikallisesti asennettu LibreOffice MCP -palvelin

Kaikki neljä ovat **Custom** -CairnMark-palveluita. Ne eivät vaadi llama.cpp MCP-määrityksiä, eikä llama.cpp:ssa määritetä työkaluja.

MCP-tietokanta, tallennetut kytkimet, valtuustiedot, asennetut Node-paketit ja yksityinen `services/mcp.json` ovat paikallisia tietoja. Kumpikin asennus lisää palvelut sovelluksen kautta ja tallentaa omat asetuksensa.

---

## 1. Valmistele CairnMark

Aloita tavanomaisesta CairnMark-asennuksesta. komennot olettavat PowerShell-terminaalin, joka on avattu repositorion juurella:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Pää-Python-ympäristö sisältää jo MCP Python -paketin, jota `weather_server.py` ja `stock_server.py` käyttävät. Nämä kaksi esimerkkiä eivät vaadi erillisiä virtuaaliympäristöjä.

**Add new custom MCP service** on työkalukuvakkeen alla chatin syöttökentän alapuolella näkymässä **Home**. Paikallinen stdio-palvelu käyttää seuraavia kenttiä:

| Kenttä | Tarkoitus |
| --- | --- |
| Name | Yksilöllinen palvelunimi, joka näkyy CairnMarkissa |
| Timeout (ms) | Käynnistyksen, löydön ja kutsun enimmäiskesto |
| Command | Absoluuttinen polku kohteeseen Python, Node.js tai johonkin muuhun suoritettavaan tiedostoon |
| Args (JSON array) | JSON-taulukko, joka sisältää palvelinskriptin ja argumentit |

Endpoint, username ja password -kentät ovat oletuksena läsnä. Neljä stdio-palvelinta eivät käytä endpointia ja usernamea, joten endpoint pysyy tyhjänä. Arvopaperiesimerkki käyttää password-kenttää API-avaimeensa.

**Add tool** käynnistää komennon, suorittaa MCP-löydön ja lisää palvelun vain, kun se on tavoitettavissa. Tämän jälkeen:

1. Custom-yläpalvelu otetaan käyttöön.
2. Palvelu laajennetaan ja vain vaaditut alatyökalut otetaan käyttöön.
3. **Save** MCP-asetuksissa tallentaa asetukset.
4. Napsauttamalla työkalukuvaketta hiiren oikealla painikkeella otetaan käyttöön globaali työkalunkäyttö, minkä jälkeen globaalit asetukset tallennetaan.

Asiakirjatöille käyttökelpoinen lähtöasetus on 15 työkalukutsukierrosta, 30 kutsua yhteensä ja kaksi peräkkäistä epäonnistumista. Lyhyet sään ja arvopaperit pyynnöt vaativat yleensä yhden tai kaksi kutsua.

---

## 2. Sään esimerkki

### Mitä se käyttää

`mcp_tools/weather_server.py` on paikallinen Python stdio MCP -palvelin. Se ottaa yhteyttä julkisiin Open-Meteo-geokoodaus- ja ennustepäätepisteisiin HTTPS:n yli. Se vaatii verkkoyhteyden, mutta ei API-avainta.

| Työkalu | Tarkoitus |
| --- | --- |
| `get_current_weather` | Nimensä mainitun sijainnin nykyiset olosuhteet |
| `get_weather_forecast` | Yhdestä seitsemään päivän ennuste |

Nykyinen sää tukee Celsius-astetta tai Fahrenheit-astetta sekä tuulivauhdin yksiköitä `kmh`, `mph`, `ms` ja `kn`. Ennustepyynnöt tukevat yhtä–seitsemää päivää.

### Tarkista tiedostot

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Molemmat komennot palauttavat `True`. Tavanomaisten CairnMark-vaatimusten jälkeisiä lisäpaketiasennuksia ei tarvita.

### Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

PowerShell luo tarkat paikalliset arvot:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

Ensimmäinen tuloste menee kenttään **Command** ja JSON-taulukko kenttään **Args**. Endpoint, username ja password pysyvät tyhjinä. **Add tool** lisää palvelun. Molemmat sään alatyökalut otetaan käyttöön ja asetukset tallennetaan.

### Testipromptit

> Käytä Weather-työkalua ilmoittamaan sään Budapestissa, Unkari.
> Sisällytä havaintoaika, lämpötila, tuntuva lämpötila, kosteus,
> sademäärä, tuulivauhti ja lähde.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="CairnMarkin chat-työtila">

> Käytä Weather forecast -työkalua viiden päivän ennusteeseen Lontoossa,
> Yhdistyneessä kuningaskunnassa. Anna Markdown-taulukko, jossa on päiväys,
> olosuhteet, minimi- ja maksimilämpötila sekä sademäärän suurin todennäköisyys.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="CairnMarkin chat-työtila">

---

### Sään vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| Tulkinnallinen paikan nimi | Promptiin lisätään maa tai alue. |
| `No location was found` | Open-Meteo-geokoodaus ei palauttanut osumaa. |
| Yhteydenottovirhe | Yleensä internet-, DNS-, proxy- tai palomuuriongelma, ei MCP-määritysongelma. |
| Ennustevirhe | `days`-arvon on oltava välillä 1–7. |

---

## 3. Arvopaperitietoesimerkki

### Mitä se käyttää

`mcp_tools/stock_server.py` on paikallinen Python stdio MCP -palvelin, jonka takana on Alpha Vantage. Se vaatii verkkoyhteyden ja Alpha Vantage API-avaimen. Palautetut taloustiedot ovat informatiivisia eivätkä sijoitusneuvontaa.

| Työkalu | Tarkoitus |
| --- | --- |
| `search_stock_symbols` | Löytää osakkeiden, ETF:iden tai rahastojen tunnuksia |
| `get_stock_quote` | Hakee uusimman saatavilla olevan päivän päättymishinnan |
| `get_daily_stock_prices` | Hakee yhdestä 100:een viimeaikaista päivittäistä OHLCV-riviä |

Ilmainen API-taso voi palauttaa viivästettyjä dataa tai päivän päättymisdatan ja voi asettaa pyyntörajat. CairnMark ilmoittaa palveluntarjoajan virheistä eikä keksi arvoja.

### Tarkista tiedostot

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | Alpha Vantage -API-avain |

PowerShell luo komennon ja argumenttien arvot:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Endpoint ja username pysyvät tyhjinä. API-avain menee vain kenttään **Password**. CairnMark tallentaa password-kentät salattuna ja toimittaa arvon palvelinprosessille. Avainta ei laiteta komentoon, argumentteihin, URL-osoitteeseen tai chat-vastaukseen.

**Add tool** lisää palvelun. Yläpalvelu ja vaaditut arvopaperi-alatyökalut otetaan käyttöön ja asetukset tallennetaan.

### Testipromptit

> Käytä Stock-työkalua etsimään International Business Machines -yhtiön
> tunnus. Anna tunnus, yhtiön nimi, alue, valuutta ja osumapisteet.

> Käytä Stock-työkalua hakemaan uusimmilla saatavilla oleva IBM -kurssi. Sisällytä
> kaupankäyntipäivä, avaus, korkein, matalin, hinta, edellinen sulkemishinta,
> muutos, muutosprosentti, vaihtomäärä, datan tuoreus ja lähde.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="CairnMarkin chat-työtila">

> Käytä Stock-työkalua hakemaan kymmenen viimeisintä päivittäistä hintaa
> MSFT:lle ja esitä päiväys, avaus, korkein, matalin, sulkeminen ja vaihtomäärä
> taulukossa.

### Arvopaperien vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| `An Alpha Vantage API key is required` | Password-kenttä on tyhjä tai sitä ei tallennettu. |
| Palveluntarjoajan `Information`- tai `Note`-vastaukset | Yleensä API-raja. |
| Epävarma tunnus | Tunnushaku ennen hintapyyntöä ratkaisee sen. |
| API-avain endpointissa tai promptissa | Avain kuuluu vain kenttään **Password**. |

---

## 4. AntV Chart MCP

### Asenna paikallisesti

Kiinnitetty pakettiluettelo on tallennettu hakemistossa `mcp_tools/antv-chart`. `node_modules`-hakemisto on paikallista asennustietoa. Node.js 18 tai uudempi vaaditaan.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

Viimeinen komento palauttaa `True`. Pakettiluettelo kiinnittää `@antv/mcp-server-chart`-paketin versioon `0.9.10`.

### Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Absoluuttinen polku, jonka `(Get-Command node).Source` palauttaa |
| Args | Chart-palvelimen polku, jonka jälkeen `--transport`, `stdio` |

PowerShell luo arvot kaavakkeeseen:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Endpoint, username ja password pysyvät tyhjinä. **Add tool** lisää palvelun. Yläpalvelu ja vain suunnitellut kaaviogeneraattorit otetaan käyttöön.

### Testipromptit

> Käytä AntV Chartia luomaan viivakaavio kuukausittaisesta liikevaihdosta:
> tammikuu 12000, helmikuu 14500, maaliskuu 13200, huhtikuu 17800, toukokuu
> 19300, kesäkuu 22100. Nimeä se “First Half Revenue”, nimeä Y-akseli “USD”
> ja palauta luotu kaavio.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="CairnMarkin chat-työtila">

> Käytä AntV Chartia luomaan kaksiakselinen kaavio. Kuukaudet: Jan, Feb, Mar,
> Apr, May. Myynti: 120, 150, 135, 180, 210. Voittomarginaaliprosentit: 12, 15,
> 14, 18, 21. Käytä pylväitä myynnille ja viivaa voittomarginaalille.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="CairnMarkin chat-työtila">

### Kaaviovastaukset ja lataukset

MCP-prosessi toimii paikallisesti, ja kaaviotulos voidaan isännöidä ulkoisessa kuvan URL-osoitteessa. CairnMark tarkistaa vastauksen MIME-tyypin. Kun URL palauttaa kuvan, jolla on tai ei ole tiedostopäätettä, avustajakupla näyttää kuvan esikatselun, käänteiskuvahauksen toiminnon ja latauspainikkeen.

Kun etäisännin myöhemmin vanhenee tai estää URL-osoitteen, tallennettu chat säilyttää linkin, vaikka kuva on kadonnut. Tärkeät kaaviokuvat ladataan niiden ollessa saatavilla.

### AntV:n vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| **Add tool** epäonnistuu | Node-polku ja `build/index.js`-polku on tarkistettava. |
| `node_modules` puuttuu | `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` suoritetaan uudelleen tuoreen kloonin tai poistetun `node_modules`-hakemiston jälkeen. |
| Linkki näkyy kuvan sijaan | URL ei palauttanut kuvan MIME-tyyppiä tai sitä ei voitu tavoittaa. |
| Malli valitsee väärän kaaviotyypin | Vain promptissa tarvittavat kaavio-alatyökalut otetaan käyttöön. |

---

## 5. LibreOffice MCP

### Vaatimukset ja paikalliset tiedostot

LibreOffice asennetaan paikallisesti ensin. Integraatio käyttää LibreOfficen mukana toimitettua Pythonia, koska tämä tulkki sisältää vaaditun UNO-sillan.

Paikallinen integraatio koostuu seuraavista:

- `mcp_tools/libreoffice_server.py`, CairnMarkin käynnistäjä
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, MCP-palvelin
- `mcp_tools/lo-profile-custom/`, luotu paikallinen profiilitieto
- `Generated-documents/`, luotu asiakirjatuotos

Profiili ja tuotetut asiakirjat ovat paikallisia tietoja. Mukana toimitettu LibreOffice MCP -palvelin on Apache-2.0-lisensoitu. Docker-containeria tai erillistä Python-paketin asennusta ei vaadita.

Seuraavat komennot tarkistavat asennuksen ja löytävät LibreOfficen mukana toimitetun Pythonin. Polku on yleinen Windows-sijainti ja muuttuu, kun LibreOffice asennetaan muualle:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

Kaikki kolme tarkistusta palauttavat `True`.

### Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Absoluuttinen polku LibreOfficen kohteeseen `program/python.exe` |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

PowerShell luo argumentin arvon:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Endpoint, username ja password pysyvät tyhjinä. **Add tool** lisää palvelun. Writer-asiakirjan tuottaminen vaatii vähintään nämä alatyökalut:

- `lo_new`
- `writer_append`
- `writer_insert_table`, taulukoita varten
- `writer_list_styles` ja `writer_set_paragraph`, kappaletyylejä varten
- `lo_save`
- `lo_close`

Calc-, Impress-, Draw-, muunto-, kuva- ja asiakirjanlukutyökalut otetaan käyttöön vain, kun prompti niitä tarvitsee.

### Tilaan sitoutuneet asiakirjatyönkulut

`lo_new` tai `lo_open` palauttaa asiakirjatunnuksen. CairnMark pitää Custom stdio MCP -prosessin hengissä koko avustajan työkalukierroksen ajan, joten sama tunnus pysyy voimassa liitännän, taulukon, tallennuksen ja sulkemisen kutsuissa. Istunto sulkeutuu avustajan vastauksen jälkeen. Prompti luo siis muokkaa, tallentaa ja sulkee asiakirjan yhden vastauksen puitteissa.

Suositellut 15 kierrosta ja 30 kutsua yhteensä sallivat pidemmän Writer-työnkulun. Kun suoritus pysähtyy ennen kohtaa `lo_save`, globaalit rajat, peräkkäisten epäonnistumisten asetus ja avustajan työkalukutsuloki näyttävät syyn.

### Tuotos, törmäysturvalliset nimet ja lataukset

Suhteelliset tallennusnimet kirjoitetaan hakemistoon `Generated-documents`. Käynnistäjä rajoittaa LibreOfficen tiedostokäytön tuotantohakemistoon.

LibreOfficen tallennus nimellä ei koskaan ylikirjoita olemassa olevaa kohdetta. Ensimmäinen tallennus säilyttää pyydetyn nimen. Kun nimi on jo olemassa, palvelin lisää paikallisen päivämäärän ja kellonajan sekunteihin asti:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Toinen törmäys samassa sekunnissa saa ylimääräisen numeerisen lisäkkeen. Työkalun tulos palauttaa todellisen polun. CairnMark näyttää tuon tiedoston nimen avustajakuplassa asiakirjakorttina, jossa on latausnuoli.

Asiakirjakortit palautetaan, kun aktiivinen chat ladataan uudelleen, tallennettu keskustelu jatketaan tai CairnMarkin chat-vienti tuodaan, kunhan viitattu tiedosto on olemassa hakemistossa `Generated-documents`. Chat JSON ei sisällytä asiakirjatavuja. Keskustelun siirtäminen toiseen asennukseen edellyttää `Generated-documents`-hakemiston erillistä kopioimista.

### Writer-testiprompti

> Käytä LibreOffice-työkaluja luodakseen ammatillisesti muotoiltu Writer-asiakirja
> uusiutuvasta energiasta. Lisää otsikko “Renewable Energy Outlook 2035”
> otsatyyliä tai ylätunnistetyyliä käyttäen. Kirjoita laajat osiot
> aurinkoenergiasta, tuulienergiasta ja energian varastoinnista. Lisää taulukko,
> jonka sarakkeet ovat Technology, Typical Efficiency, Main Advantage, Main
> Challenge ja Outlook. Lisää yhteenveto. Tallenna asiakirja nimellä
> `renewable-energy-outlook-2035.docx` ja sulje se sitten.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="CairnMarkin chat-työtila">

Palvelin tukee kappaletyylejä ja rakennettuja taulukoita. Sen `writer_insert_table`-työkalu ei tarjoa yksittäisten solujen taustavärejä eikä lihavoidusta muotoilua yksittäisille soluille. Malli ilmoittaa tuen puuttuvasta tyylityksestä eikä väitä sen toteutuneen.

### LibreOfficen vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| `unknown doc_id` | Vanhempi CairnMark-prosessi ei säilyttänyt Custom MCP-istuntoa. CairnMark käynnistetään uudelleen päivityksen jälkeen ja koko prompti toistetaan. |
| Asiakirjakorttia ei näy | `lo_save` ei suoritunut loppuun, palautettu polku on `Generated-documents`-hakemiston ulkopuolella tai tiedosto on siirretty tai poistettu. |
| Aikaleimalla varustettu tiedostonimi | Odotettu tilanne, kun pyydetty kohde on jo olemassa. |
| Portti- tai profiiliriita | Toinen integraatio käyttää samaa LibreOffice-profiilia. CairnMarkin käynnistäjä käyttää omaa nimeettyä putkea ja `lo-profile-custom`-hakemistoa. |
| LibreOffice asennettu kohtaan, joka ei ole `C:\Program Files\LibreOffice` | Todellinen `program/python.exe` on Custom-palvelun komento, ja `LO_MCP_SOFFICE`-oletusarvoa `mcp_tools/libreoffice_server.py` päivitetään tarpeen mukaan. |

---

## 6. Yleinen vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| Palvelu hylätään kohdassa **Add tool** | Komennon polun on oltava absoluuttinen. **Args** on oltava kelvollinen JSON-merkkijonotaulukko, ei PowerShell-taulukko eikä pelkkä komentorivi. JSON-polut käyttävät etu-/kauttaviivoja tai pakattuja kenoviivoja. `Test-Path`-komennot tarkistavat suoritettavan tiedoston ja palvelimen aloituspisteen. Hidas LibreOfficen käynnistys vaatii pidemmän aikakatan. |
| Palvelu on verkossa, mutta malli ei käytä sitä | Globaali työkalunkäyttö, Custom-yläpalvelun kytkin ja yksittäisen alatyökalun kytkin on otettava kaikki käyttöön. **Refresh** otetaan käyttöön toisen paketiversioon asentamisen tai jaettavien työkalujen muuttamisen jälkeen. Testiprompti nimää työkalun nimenomaan. |
| Raaka työkalukutsuteksti näkyy avustajan vastauksessa | Malli tarvitsee luotettavan työkalukutsuen tuen. CairnMark palauttaa tuetut llama.cpp-raakakutsupohjat, mukaan lukien monirivinen Writer-teksti. Suoritus pysyy silti määritetyssä kierroksessa, kutsujen kokonaismäärässä tai epäonnistumisrajassa. |
| Tallennetussa tai tuodussa chatissa ei ole latausta | Asiakirjakortit rakennetaan uudelleen varmennetuista LibreOfficen tallennustuloksista. Viitattavan tiedoston on oltava olemassa hakemistossa `Generated-documents`. Keskustelutallenne ei ole asiakirjan varmuuskopiota. |

Globaalista kytkimestä, suorituspolitiikasta, palveluiden tiloista ja päivityskäyttäytymisestä katso **[MCP tool handling](./mcp-tools.md)**. SearXNG:illä on oma **[local SearXNG setup guide](./tool-setup.md)**.