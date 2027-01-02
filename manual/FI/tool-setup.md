# MCP-työkalun ja paikallisen SearXNG:n asennus

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/tool-setup.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/tool-setup.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/tool-setup.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/tool-setup.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/tool-setup.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/tool-setup.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./tool-setup.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/tool-setup.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/tool-setup.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Tämä opas kuvaa paikallisen SearXNG-instanssin määrittämistä ja sen yhdistämistä CairnMarkiin llama.cpp-hallittujen tai Custom MCP -työkalujen kautta. SearXNG ohjaa, mitkä hakukoneet ovat käytössä. CairnMark ohjaa, mitä palvelua, alatyökaluja ja pyyntöjen oletusarvoja malli saa käyttää. Molemmat puolet vaativat määrittämistä.

Kaikki palvelut pysyvät sidottuina localhostiin. Asennus on tarkoitettu CairnMarkin yksittäisen käyttäjän paikalliseen ympäristöön, eikä se sovellu julkiseen SearXNG-julkaisuun.

## 1. Määritä paikallinen SearXNG

Sovellusta sovelletaan käynnissä olevan SearXNG-prosessin `settings.yml`-tiedostoon. Se voi poiketa ladatusta lähteestä tai asennushakemistosta löytyvästä tiedostosta. Käynnistysohjelman argumentti tai `SEARXNG_SETTINGS_PATH`-ympäristömuuttuja ilmaisee aktiivisen tiedoston. SearXNG käynnistyy uudelleen jokaisen muutoksen jälkeen.

Käytännöllinen paikallinen lähtökohta:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - mwmbl
      - wikipedia
      - github
      - stackoverflow

general:
  debug: false
  instance_name: "Local SearXNG"

server:
  bind_address: "127.0.0.1"
  port: 8888
  secret_key: "GENERATE_A_RANDOM_SECRET"
  limiter: false
  public_instance: false
  image_proxy: false

search:
  safe_search: 0
  default_lang: "all"
  formats:
    - html
    - json
    - csv
    - rss

outgoing:
  request_timeout: 10.0
  max_request_timeout: 20.0
  pool_connections: 100
  pool_maxsize: 20
  enable_http2: true

engines:
  - name: bing
    disabled: false
  - name: yahoo
    disabled: false
  - name: mwmbl
    disabled: false
  - name: wikipedia
    disabled: false
  - name: github
    disabled: false
  - name: stackoverflow
    disabled: false
```

Paikkamerkkisalainen korvataan yksilöllisellä arvolla, esimerkiksi:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Hakukonelista on varovainen lähtökohta. Julkiset hakukoneet voivat muuttaa käyttäytymistään, hylätä automaattisen liikenteen, soveltaa alueellisia rajoituksia tai keskeyttää pyynnöt väliaikaisesti. Pieni, testauksen jälkeen tarkistettu toimiva joukko on luotettavampi kuin kaikkien hakukoneiden ottaminen käyttöön.

`safe_search: 0` on rajoittamaton/pois päältä, `1` kohtuullinen, `2` tiukka. Limitoinnin poistaminen käytöstä sopii vain yksityiseen localhost-instanssiin.

## 2. Varmista SearXNG ennen CairnMarkin määrittämistä

Suora tarkistus vahvistaa, että JSON-rajapinta on tavoitettavissa ja palauttaa tuloksia riippumatta CairnMarkista:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

Hakuvastauksen `results`-luettelo ei ole tyhjä. Hakukone, joka mainitaan kohdassa `unresponsive_engines`, voi olla estetty, nopeusrajoitettu tai väliaikaisesti keskeytetty. Kun suora pyyntö ei myöskään palauta tuloksia, SearXNG:n määrittely korjataan ennen chatin tai mallin tarkastelua.

## 3. Määritä ja testaa kuvahaku

SearXNG:n kuvahaku on **tekstikyselyyn perustuva kuvahaku**. MCP-työkalu vastaanottaa kyselyn, kuten `Axel Rudi Pell concert`, ja palauttaa osumien lähdösivut, pienoiskuvan URL-osoitteet ja suorien kuvien URL-osoitteet. Se ei vastaanota ladattuja kuvabittejä eikä suorita pikseleihin perustuvaa kuvien käänteistä vertailua.

Aktiivinen `settings.yml` pitää yllä JSON-vastausmuotoa ja vähintään yhtä toimivaa kuvahakukonetta. Kohdassa `keep_only` kuvahakukoneet luetellaan vaadittujen yleisten hakukoneiden rinnalla. Minimiesimerkki:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - bing images
      - google images

search:
  safe_search: 0
  formats:
    - html
    - json
```

Hakukoneiden nimet ja saatavuus riippuvat asennetusta SearXNG-versiosta. Muissa julkaisuissa voi olla hakukoneita kuten `duckduckgo images` tai `openverse`. Voimassa ovat vain ne nimet, jotka käynnissä olevan palvelimen `http://127.0.0.1:8888/config`-vastaus ilmoittaa. Hakukone voi silti olla estetty, nopeusrajoitettu tai keskeytetty, joten lisänimet eivät takaa lisätuloksia.

`settings.yml`-tiedoston muutoksen ja SearXNG:n uudelleenkäynnistyksen jälkeen suora kuvahakutesti:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Toimivassa vastauksessa `results`-luettelo ei ole tyhjä. Tyhjät suorat vastaukset ja ilmoitetut `unresponsive_engines` korjataan SearXNG:ssä ennen kuin CairnMarkia testataan.

**MCP settings** -valinnassa SearXNG-yläpalvelu ja sen kuvahaku-alatyökalu otetaan käyttöön. Tyhjä hakukonevalinta saa palvelimen käyttämään kaikkia aktiivisen määrittelyn kuvahakukoneita, mikä sopii ensimmäiseen testiin. Esimerkkipyyntö chatissa:

> Käytä SearXNG-kuvahakutyökalua ja hae kymmenen Axel Rudi Pell -keikan kuvaa.
> Palauta kunkin lähdösivun URL-osoite ja suoran kuvan URL-osoite.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="MCP-työkalun esimerkki">

SearXNG-työkalukutsun tila avustajakuplassa vahvistaa, että työkalu suoritettiin. Lauseet kuten "simulated results" tai esimerkki-URL-osoitteet ilman työkalukutsukierrosta tarkoittavat, että malli päätti olla kutsumasta työkalua. Tällaiset tulokset eivät ole todiste onnistuneesta hausta.

Käänteinen kuvahaku käyttää hakukuvaketta ladatun kuvan pienoiskuvassa käyttäjän chatkuplassa. CairnMark tallentaa paikallisen kopion ja avaa Google Lensin, TinEyen tai Yandex Imagesin uudessa välilehdessä. Tallennetun kopion lataaminen tälle sivulle on käyttäjän toimi, joka jakaa kuvan sen kolmannelle osapuolelle. CairnMark ei siirrä mitään automaattisesti. Tämä selkeä työkulku on riippumaton SearXNG:stä eikä vaadi `settings.yml`-tiedoston muutosta.

## 4. Määritä ja testaa ääni- ja videohaku

SearXNG jakaa mediahakukategorioihin. Videotyökalut kysyvät tyypillisesti `videos`-kategoriaa. Musiikki- ja radiotyökalut kysyvät tyypillisesti `music`-kategoriaa. Yleinen web-hakukone ei tuota tuloksia kummassakaan mediakategoriassa.

Kohdassa `keep_only` mediakoneet lisätään aktiiviseen `settings.yml`-tiedostoon. Käytännöllinen lähtökohta, joka yhdistetään jo käytössä oleviin yleisiin ja kuvahakukoneisiin:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - bing videos
      - youtube
      - dailymotion
      - vimeo
      - bandcamp
      - genius
      - mixcloud
      - soundcloud
      - radio browser

search:
  safe_search: 0
  formats:
    - html
    - json

engines:
  - name: bing videos
    disabled: false
  - name: youtube
    disabled: false
  - name: dailymotion
    disabled: false
  - name: vimeo
    disabled: false
  - name: bandcamp
    disabled: false
  - name: genius
    disabled: false
  - name: mixcloud
    disabled: false
  - name: soundcloud
    disabled: false
  - name: radio browser
    disabled: false
```

Hakukoneiden nimet, kategoriat ja saatavuus vaihtelevat SearXNG-julkaisun mukaan. Vertailukohtana on käynnissä olevan palvelimen `/config`-vastaus. Hakukone, jota aktiivinen versio ei tarjoa, poistetaan kohdasta `keep_only`. SearXNG käynnistyy uudelleen jokaisen `settings.yml`-tiedoston muutoksen jälkeen.

Suora videohakutesti:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Suora musiikki- ja radiohakutesti:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Epätyhjä vastaus vahvistaa, että SearXNG palautti mediituloksia. Tulos-URL voi silti olla web-sivu eikä suoraan toistettavaa ströimiä tai mediatiedostoa. Radio Browser palvelee asemien löytämistä. Palautettua soittolistasivua ehkä joudutaan poimimaan, tai toista SearXNG-alatyökalua on käytettävä, jotta aseman suoran ströimin URL-osoite saadaan.

**MCP settings** -valinnassa:

1. SearXNG-yläpalvelu otetaan käyttöön.
2. Videohaku- ja/tai musiikkihaku-alatyökalut otetaan käyttöön. Työkalujen nimet ovat yhdistetyn MCP-palvelun nimistä ja voivat sisältää `searxng_`-etuliitteen.
3. **Search engine names** pysyy tyhjänä ensimmäisessä testissä, jotta SearXNG käyttää pyydetyn kategorian kaikkia käytössä olevia hakukoneita.
4. Onnistuneen testin jälkeen useita tarkkoja hakukoneiden nimiä voidaan valita. Kenttä hyväksyy useita arvoja ja lähettää ne luettelona.
5. **Response Format** pysyy JSONissa työkalukäyttöä varten. SafeSearch-taso valitaan, modaali tallennetaan ja globaali työkalunkäyttö otetaan käyttöön.

Esimerkkivideopyyntö:

> Käytä SearXNG-videohakutyökalua ja hae Kontrollin viimeisin "Szabad sajtó klub" -video,
> joka on julkaistu sen virallisella YouTube-kanavalla. Palauta tarkka otsikko,
> julkaisupäivä, kanavan nimi ja suora YouTube-katselu-URL-osoite. Älä keksi
> tai simuloi tuloksia.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="MCP-työkalun esimerkki">

Esimerkkimusiikkipyyntö:

> Käytä SearXNG-musiikkihakutyökalua ja hae Axel Rudi Pellin viimeisin virallinen live-kappale.
> Palauta kappaleen nimi, toimittaja, lähdösivun URL-osoite ja suora toistettava URL-osoite,
> kun hakutulos sen toimittaa. Älä korvaa puuttuvia URL-osoitteita esimerkeillä.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="MCP-työkalun esimerkki">

Esimerkkiradiopyyntö:

> Käytä SearXNG:ää ja Radio Browseria ja hae viisi toimivaa hard rock -radiokanavaa.
> Palauta aseman nimi, koodekki, bittinopeus, lähdösivu ja suora ströimin URL-osoite
> taulukossa, jonka viimeinen sarake on nimeltään Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="MCP-työkalun esimerkki">

Tunnistetut suorat ströamilinkit muuttuvat viiveellisiksi äänisoittimiksi. Suora linkki tunnistetaan yleisen äänipäätteen tai nimenomaisen kuvauksen, kuten **Stream URL**, perusteella. Soittolistasivut ja tavallisten verkkosivujen linkit pysyvät linkkeinä. YouTube- ja Vimeo-videoiden sivujen URL-osoitteista tulee upotettavia soittimia. Muut videotoimittajat pysyvät ulkoisina linkkeinä, ellei ne palauta tuettua suoraa mediatiedoston URL-osoitetta.

## 5. Kaksi CairnMarkin yhdistämistyyppiä

CairnMark voi näyttää yhden MCP-palvelun kahden riippumattoman tarjoajan kautta:

- **llama.cpp** -työkalut löydetään aktiivisesta llama.cpp-tarjoajasta. llama.cpp-palvelin on jo käynnistettävä MCP-määrityksellään, kuten `--mcp-servers-config <path-to-mcp.json>`.
- **Custom** -työkalut määritellään tiedostossa `services/mcp.json`, ja CairnMark käynnistää tai ottaa niihin yhteyden.

Molemmat merkinnät voivat olla olemassa samanaikaisesti, ja niillä on erilliset tallennetut asetukset. Pääsivun tooltip tunnistaa ne muodossa `[provider]::[service]`, esimerkiksi `llama.cpp::searxng` ja `custom::searxng`. Muutokset koskevat käytössä olevan tarjoajan merkintää.

## 6. Suositellut CairnMarkin SearXNG-asetukset

Chat-sivun työkalukuvake avaa SearXNG-palvelun **MCP settings** -valinnan:

| Asetus | Arvo |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. **Test access** vahvistaa, että päätepiste on verkossa. |
| Page | `1` tavallisiin hakeihin. |
| Time range | **Any time**, ellei kysymys edellytä aikaväliä. |
| SafeSearch | `0` on rajoittamaton/pois päältä. |
| Engine selection | Aluksi tyhjä. Tyhjä valinta käyttää aktiivisen SearXNG-määrityksen mukaisia hakukoneita. Hakukoneet valitaan vasta, kun niiden tarkat nimet ja saatavuus on vahvistettu. |
| Service and subtool switches | Pääpalvelun kytkin ja vain ne alatyökalut, joita malli tarvitsee, kuten `search`. Modaali tallennetaan. |
| Global tool use | Otetaan käyttöön napsauttamalla pääsivun työkalukuvaketta hiiren oikealla painikkeella. Kuvake pysyy napsautettavana, vaikka työkalujen suoritus on globaalisti poissa käytöstä. |

Kun asetusvalinta tukee useita arvoja, CairnMark lähettää valinnan luettelona. Useiden hakukoneiden valitseminen ei asenna eikä aktivoi niitä SearXNG:ssä. Se rajoittaa pyynnön nimet niihin, jotka ovat jo palvelimella saatavilla.

**Status check** toistaa päätepisteen tarkistukset ilman, että jokaista MCP-työkalua joudutaan löytämään uudelleen. **Refresh** on tarpeen, kun palveluita tai alatyökaluja on lisätty, poistettu tai nimetty uudelleen. Se päivittää välimuistissa olevat Custom-työkalun metatiedot.

## 7. Testaa työkalunkäyttö chatissa

Asennuksen tallentamisen jälkeen testipyyntö:

> Käytä SearXNG-hakutyökalua ja hae Axel Rudi Pellin nykyinen laulaja.
> Sisällytä tulos-URL-osoitteet.

Suorituksen aikana avustajakuplassa näkyvät tarjoaja, työkalu ja työkalukutsukierros. Onnistuneet URL-osoitteet lopullisessa vastauksessa näytetään linkkeinä.

## Vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| Suorat SearXNG-pyynnöt eivät palauta tuloksia | Ongelma on CairnMarkin ulkopuolella. `unresponsive_engines` luettelee vikaantuneet hakukoneet. Estetyt hakukoneet poistetaan, aktiivinen `settings.yml`-tiedosto tarkistetaan ja SearXNG käynnistetään uudelleen. Hakukoneet voivat palauttaa HTTP 403/429-vastauksia tai tulla keskeytetyksiä aikaisemman onnistuneen pyynnön jälkeen. |
| Yleishaku toimii, mutta kuvahaku ei palauta tuloksia | `images`-kategoria kysytään suoraan kuten luvussa 3. Aktiivisessa `settings.yml`-tiedostossa on oltava vähintään yksi kuvahakukone, sillä samanniminen yleishakukone ei tarjoa kuvia. `unresponsive_engines` näyttää pääsyn kieltäymykset, keskeytykset, aikakatkaisut tai nopeusrajoitusvikat. CairnMarkin hakukonevalinta pysyy tyhjänä, kunnes palvelimen oletuskuvahaku toimii, ja sen jälkeen se rajataan `/config`-vastauksen tarkkoihin nimiin. Useampi toimiva kuvahakukone auttaa, sillä julkiset hakukoneet hylkäävät automaattiset pyynnöt riippumattomasti toisistaan. |
| Kuva näkyy hakutuloksissa, mutta ei lataudu chatkuplassa | Lähdesivusto rajoittaa kuvaa CAPTCHA:lla, vanhentuvalla tokenilla, hotlink-rajoituksella tai kirjautumisella. MCP-yhteys toimii. |
| Yleishaku toimii, mutta ääni- tai videohaku ei palauta tuloksia | `music`- tai `videos`-kategoria kysytään suoraan luvun 4 PowerShell-esimerkeillä. Aktiivisessa `settings.yml`-tiedostossa on oltava hakukoneita, jotka palvelevat kyseistä kategoriaa. `unresponsive_engines` luettelee estetyt, keskeytetyt, nopeusrajoitetut tai tukemattomat hakukoneet, jotka poistetaan tai korvataan. CairnMarkin hakukonevalinta pysyy tyhjänä, kunnes suora kategoriakysely toimii, ja sen jälkeen se rajataan `/config`-vastauksen tarkkoihin nimiin. Musiikkihaku- tai videohaku-alatyökalu, sen yläpalvelu ja globaali työkalunkäyttö on otettava kaikki käyttöön. |
| Tulokset näkyvät, mutta soitinta ei näytetä | Hakusivut, soittolistaindeksisivut ja tukemattomat videopalvelimet pysyvät tavallisina linkkeinä. Pyyntö suoran ströimin URL-osoitteesta tai suorasta YouTube/Vimeo-katselu-URL-osoitteesta ohjeella, ettei medialinkkejä saa keksiä, palauttaa toistettavat URL-osoitteet. |
| Suorat pyynnöt toimivat, mutta CairnMark ei palauta tuloksia | `llama.cpp::searxng` ja `custom::searxng` ovat riippumattomilla asetuksilla, joten oikean tarjoajan merkintä on otettava käyttöön. Hakukonevalinnan tyhjentäminen ja tallentaminen palauttaa palvelimen oletukset. `search`-alatyökalu, sen yläpalvelun kytkin ja globaali työkalunkäyttö on otettava käyttöön. **Status check** toistaa päätepisteen tarkistukset ja **Refresh** on tarpeen palvelun määrittelyn tai sen työkalujen muutosten jälkeen. |
| Hakukone näkyy asennuslistassa, mutta ei toimi | Asennuksen skeema voi tarjota nimen, jota käynnissä oleva SearXNG-instanssi ei tarjoa tai salli. Ratkaisevana on käynnissä oleva palvelin. Sen `/config`-vastaus tai MCP-palvelun hakukonelista -työkalu näyttää voimassa olevat nimet. |

### Muotojen odotukset

SearXNG tarjoaa yleensä `json`-, `csv`- ja `rss`-koneelliset vastausmuodot HTML-käyttöliittymänsä rinnalla. MCP-palvelin voi muuntaa tuloksen Markdown-muotoon mallia varten ja hyväksyy vain omien työkalunskeemansa määrittelemät kentät. CairnMark välittää tuetut tallennetut oletukset eikä lisää työkalukutsuun tukevatonta muotoargumenttia.