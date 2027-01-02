<a id="custom-mcp-tool-examples-wikipedia-and-yahoo-finance"></a>
# Mukautettujen MCP-työkalujen esimerkkejä: Wikipedia ja Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-2.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-2.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-2.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./mcp-tools-examples-2.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/mcp-tools-examples-2.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-2.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Tämä opas asentaa ja määrittää kolme erillistä MCP-palvelua suoraan CairnMarkiin:

- Wikipedia MCP: artikkelihaku, yhteenvedot, osiot, linkit, keskeiset tiedot ja aiheutuvat aiheet
- `yfmcp`: Yahoo Finance -palvelin, jossa on monet ominaisuudet
- `yahoo-finance-mcp-server`: pienempi vaihtoehtoinen Yahoo Finance -palvelin

Kaikki kolme ovat **Custom** -CairnMark-palveluita, eivätkä niitä lisätä OpenCodeen tai llama.cpp:iin. Asennetut paketit, uv-välimuistit ja yksityinen `services/mcp.json` ovat paikallisia tietoja. Tuoreen repositorion kloonaus edellyttää niiden luomista uudelleen.

Wikipedia ei vaadi API-avainta. Molemmat rahoituspalvelimet käyttävät virallisia Yahoo Finance -päätepisteitä `yfinance`-kirjaston kautta. Yahoo'n ehtoja, saatavuuteen, viiveeseen ja kyselyrajoihin sovelletaan. Tulokset ovat informatiivisia, eivätkä ne ole sijoitusneuvontaa.

---

<a id="1-prepare-cairnmark"></a>
## 1. Valmistele CairnMark

Aloita tavanomaisesta CairnMark-asennuksesta. Avaa PowerShell repositorion juuressa ja tallenna absoluuttinen projektipolku seuraavia komentoja varten:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Kukin palvelin lisätään **Add new custom MCP service** -valinnalla työkalukuvakkeen alta chat-syötön alapuolelta näkymästä **Home**. Kun palvelu on hyväksytty:

1. Ota Custom-yläätasokytkin käyttöön.
2. Laajenna palvelu ja ota vaaditut alatyökalut käyttöön.
3. **Save** MCP-asetuksissa tallentaa määrittelyn.
4. Hiiren oikea painallus työkalukuvaketta kohtaan ottaa globaalin työkalukäytön käyttöön, minkä jälkeen tallennetaan.
5. **Refresh** otetaan käyttöön vasta sen jälkeen, kun on asennettu versio, joka muuttaa työkaluluetteloa.

Ensimmäinen löydöt saattaa kestää pidempään, koska pipx tai uv luo eristetyn Python-ympäristön. **Command** saa absoluuttisen suoritettavan tiedoston polun ja **Args** kelvollisen JSON-taulukon.

---

<a id="2-wikipedia-mcp"></a>
## 2. Wikipedia MCP

<a id="features-and-source"></a>
### Ominaisuudet ja lähde

[Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) tarjoaa Wikipedia-haun, koko artikkelit, yhteenvedot, osiot, linkit, koordinaatit, keskeiset tiedot ja aiheutuvat aiheet. Se tukee useita Wikipedia-kieliä ja valinnaista vastausten välimuistia.

<a id="install-python-and-pipx"></a>
### Asenna Python ja pipx

Wikipedia MCP asennetaan hakemistoon `mcp_tools/wikipedia-mcp`, erillään CairnMarkin päävirtuaaliympäristöstä. Se vaatii Python 3.11 -uudempaa versiota ja pipx:n. Asenna puuttuva `pipx`:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

`ensurepath` voi pyytää PowerShellin uudelleenkäynnistystä. Allamainitut komennot käyttävät muotoa `py -m pipx` ja toimivat ennen kuin käynnistetty shell löytää tiedoston `pipx.exe`.

Sovelluskohtainen pipx-kotihakemisto luodaan ja palvelin asennetaan:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"

py -m pipx install wikipedia-mcp

$WikipediaCommand = (
    Resolve-Path (Join-Path $env:PIPX_BIN_DIR "wikipedia-mcp.exe")
).Path
$WikipediaCommand
Test-Path $WikipediaCommand
```

Lopullinen tarkistus palauttaa arvon `True`. Neljä `PIPX_*`-muuttujaa pysyvät määritettyinä komennolle `py -m pipx upgrade wikipedia-mcp` ja paikallisen kopion poistamisessa.

<a id="add-the-custom-service"></a>
### Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Arvo, joka tulostetaan muodossa `$WikipediaCommand` |
| Args | `[]` |

Päätepiste, käyttäjätunnus ja salasana pysyvät tyhjinä. Valitsimia `--language` ja `--enable-cache` ei ole kovakoodattu kohtaan **Args**. Määrittelykaavake tarjoaa:

- kielivalitsimen, jonka oletus on English
- kytkimen **Enable response cache**, joka on oletuksena päällä

CairnMark muuntaa nämä kaksi tallennettua kenttää palvelinargumenteiksi `--language` ja `--enable-cache`. Kielen vaihto edellyttää vain toimintoa **Set up**, kielivalintaa ja **Save**.

Ylävirran palvelin julkaisee kukin toiminto lyhyen nimen ja toisen `wikipedia_`-etuliitteellisen aliasnimen alla. Molemmat ovat yhtäpitäviä julkisia MCP-työkaluja. Vain toinen joukoista otetaan käyttöön. Lyhyemmät nimet ovat mallille helpommin valittavia, joten etuliitteelliset aliasnimet pysyvät poissa käytöstä.

<a id="wikipedia-test-prompts"></a>
### Wikipedia-testikehotteet

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="CairnMark chat workspace">

Kun määrittelyn kieli on vaihdettu unkarinkieliseksi ja tallennettu:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="CairnMark chat workspace">

<a id="wikipedia-troubleshooting"></a>
### Wikipedia-vianhaku

| Ongelma | Syy ja korjaus |
| --- | --- |
| `spawn ... ENOENT` tai offline-palvelu | **Command** ei ole absoluuttinen polku kohteeseen `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`. |
| Tyhjä tai virheellinen **Args** | Arvo korjataan JSON-taulukoksi `[]`. |
| Vastaus väärästä Wikipedia-versiona | **Set up** avataan uudelleen, kieli vahvistetaan ja palvelun asetukset tallennetaan. |
| Epäselvä artikkelin otsikko | Haku suoritetaan ensin. Tarkka palautettu otsikko syötetään sitten yhteenveto- tai artikkelityökaluihin. |
| Kaksoistyökalut | Vain toinen kummastakin lyhyen/etuliitteellisen aliasnimiparista otetaan käyttöön. |

---

<a id="3-install-uv-for-the-yahoo-finance-servers"></a>
## 3. Asenna uv Yahoo Finance -palvelimia varten

Molemmat Yahoo Finance -palvelimet käyttävät `uvx`:ia. Tarkista, onko asennus olemassa:

```powershell
uv --version
uvx --version
```

Puuttuva komento asennetaan Windows Package Managerin avulla:

```powershell
winget install --id=astral-sh.uv -e
```

Sulje PowerShell ja avaa se uudelleen asennuksen jälkeen, avaa repositorion juuri uudelleen ja luo `$ProjectRoot` uudelleen. Suorittajan absoluuttinen polku:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

Seuraavat osat sijoittavat kunkin paketin välimuistin omaan `mcp_tools`-alihakemistoonsa.

---

<a id="4-yfmcp"></a>
## 4. yfmcp

<a id="features-and-local-installation"></a>
### Ominaisuudet ja paikallinen asennus

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) tarjoaa tikkereiden haun, yritys tiedot, hintahistorian, uutiset, tilinpäätökset, rahastotiedot, omistajat, optiot, analyytikoiden tiedot, sektorin johtavat ja screenereiden haun.

Paikallinen välimuisti luodaan ja nykyinen julkaisu ladataan etukäteen:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

Viimeinen komento käynnistää stdio MCP -palvelimen ja odottaa clienttiä. `Ctrl+C` pysäyttää sen latauksen valmistuttua ja palvelimen käynnistyttyä. Välimuistiin tallennettu asennus säilyy.

JSON-argumenttitaulukko CairnMarkia varten:

```powershell
$YfmcpArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YfmcpCache,
    "yfmcp@latest"
)
ConvertTo-Json -InputObject $YfmcpArgs -Compress
```

<a id="add-the-custom-service-2"></a>
### Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Arvo, joka tulostetaan muodossa `$Uvx` |
| Args | JSON, joka tulostetaan muodosta `$YfmcpArgs` |

Päätepiste, käyttäjätunnus ja salasana pysyvät tyhjinä. Argumentti `--offline` saa tavanomaiset käynnistykset käyttämään paikallista välimuistia ja ohittaa PyPI-tarkistuksen.

Määrittelykaavake tarjoaa oletukset seuraaviin:

- historian jakso ja hintaväli
- eskaupan ja jälkimarkkinatietojen sisällyttäminen
- vuosi-, neljännes- tai 12 kuukauden loppuun -tilinpäätös
- call-, put- tai molemmat optiotyypit
- kurssi-/uutishakutyyppi
- sektorin tulosten lukumäärä
- screenerin alue

Nämä ovat työkalukutsujen oletuksia eivätkä uvx-käynnistysargumentteja. Tallennettu arvo siirtyy vain niihin työkaluihin, joiden MCP-syötteen skeema tukee kyseistä kenttää. Mallin valitsema argumentti nykyistä pyyntöä varten saa prioriteetin.

<a id="yfmcp-test-prompts"></a>
### yfmcp-testikehotteet

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

> Retrieve AAPL option expiration dates, select the nearest
> available date, and summarize both calls and puts for that date. Clearly show
> the expiration date and identify the tools used.
> 
> <img src="../tools/tool-yfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Show the ten largest Technology-sector companies and then
> retrieve detailed ticker information for the first company. State that the
> Yahoo Finance source is unofficial.
> 
> <img src="../tools/tool-yfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

<a id="yfmcp-troubleshooting"></a>
### yfmcp-vianhaku

| Ongelma | Syy ja korjaus |
| --- | --- |
| **Add tool** aikakatkaisee ensimmäisellä käynnistyksellä | Etukäteen latauksen on oltava valmis. Aikakatkaisu pysyy arvossa `120000`. |
| Offline uv -virhe | Välimuisti on epätäydellinen. `--offline` poistetaan väliaikaisesti, palvelin käynnistetään onnistuneesti kerran ja argumentti palautetaan. |
| Sisäpäivän historia epäonnistuu | Sisäpäivänvälit edellyttävät lyhyitä yhteensopivia jaksoja. Minuutin väli ei voi hakea useiden kuukausien historiaa. |
| Odottamaton alueellinen listaus | Tikkereiden haku voi palauttaa erilaisia alueellisia listauksia. Pörssi tai maa mainitaan, kun yrityksellä on useita tunnuksia. |
| Mallilla on vaikeuksia valita työkalua | Vain työnkululle tarvittavat työkalut otetaan käyttöön. |

---

<a id="5-yahoo-finance-mcp-server"></a>
## 5. yahoo-finance-mcp-server

<a id="features-and-local-installation-2"></a>
### Ominaisuudet ja paikallinen asennus

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) on pienempi vaihtoehto. Se tarjoaa osaketiedot, historialliset hinnat, uutiset, yhtiötoimet, tilinpäätökset, omistajat, optioiden eräpäivät ja ketjut sekä analyytikoiden suositukset.

Sille varattu erillinen välimuisti luodaan ja ladataan:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

`Ctrl+C` pysäyttää palvelimen sen ilmoitettua käynnistyneen. Kaavakkeen argumentit:

```powershell
$YahooServerArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YahooServerCache,
    "yahoo-finance-mcp-server"
)
ConvertTo-Json -InputObject $YahooServerArgs -Compress
```

<a id="add-the-custom-service-3"></a>
### Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Arvo, joka tulostetaan muodossa `$Uvx` |
| Args | JSON, joka tulostetaan muodosta `$YahooServerArgs` |

Päätepiste, käyttäjätunnus ja salasana pysyvät tyhjinä. Määrittelykaavake tarjoaa oletukset seuraaviin:

- historian jakso ja väli
- vuosi- tai neljännes- tuloslaskelma, tase ja kassavirta
- omistajien tietotyyppi
- call- tai put-optiot
- suositukset tai päivitykset/alennukset
- suositushistoria kuukausina

Kuten palvelimen `yfmcp` kohdalla, oletus lisätään vain, kun kutsuttu työkalu tukee kenttää eikä malli toimittanut sille arvoa.

<a id="alternative-server-test-prompts"></a>
### Vaihtoehtoisen palvelimen testikehotteet

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

> Retrieve NVIDIA's quarterly income
> statement and institutional holders. Summarize the important values without
> presenting them as investment advice.
> 
> <img src="../tools/tool-jfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Find the available SPY option expiration
> dates, select the nearest date, and retrieve its call option chain. State the
> selected expiration date and the exact tools used.
> 
> <img src="../tools/tool-jfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

<a id="alternative-server-troubleshooting"></a>
### Vaihtoehtoisen palvelimen vianhaku

| Ongelma | Syy ja korjaus |
| --- | --- |
| Määrittelyn oletukset eivät toteudu | Tarkka palvelunimi lataa vastaavan määrittelykaakkeen. |
| Optioketjun pyyntö epäonnistuu | Kelvolliset eräpäivät haetaan ensin. |
| Puuttuvat tilinpäätökset, omistajat, suositukset tai optiot | Niitä ei ole saatavilla jokaiselle tickerille. |
| Sisäpäivän historia on epätäydellinen | Yahoo'n sisäpäivän historia on rajallinen ja voi olla viivästynyt tai nopeusrajoitettu. |

---

<a id="6-compare-the-two-yahoo-finance-servers"></a>
## 6. Vertaile kahta Yahoo Finance -palvelinta

Molemmat palvelimet käyttävät `yfinance`:ia, joten palvelut limittyvät. Niiden MCP-käyttöliittymät eroavat toisistaan. `yfmcp` on laajempi ja sisältää tikkereiden haun, rahastot, screenereiden haun ja yksityiskohtaisemmat analyytikoiden toiminnot. `yahoo-finance-mcp-server` on pienempi ja mallille helpompi navigoida.

Tavallisessa chatissa käytetään yhtä rahoituspalvelua, mikä vähentää työkalujen monitulkintaisuutta. Molemmat pysyvät käytössä skeemojen vertailemisen, yhden palvelimen tickerin käsittelyn tarkistamisen tai yhtäpitävien lähteiden esittelyn aikana.

Vertailukehote:

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="CairnMark chat workspace">

Vastaukset voivat erota toisistaan, koska palvelut voivat valita erilaiset `yfinance`-kentät, muotoilun, riippuvuusversiot tai pyyntöajankohdat. Kahden wrapperin välinen yhdenmukaisuus ei ole riippumaton vahvistus, koska molemmat käyttävät Yahoo Financea.

---

<a id="7-updating-the-local-installations"></a>
## 7. Paikallisten asennusten päivittäminen

Wikipedia päivitetään asennuksen aikana käytetyillä sovelluskohtaisilla pipx-muuttujilla:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Kumpi tahansa uv-välimuisti päivitetään ajamalla sitä varten verkkoyhteinen lämmityskomento uudelleen argumentilla `--refresh` ja painamalla `Ctrl+C` käynnistyksen jälkeen:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Minkä tahansa päivityksen jälkeen **Refresh** MCP-asetuksissa lataa työkaluluettelon uudelleen. Uudet tai uudelleennimetyt työkalut tarkistetaan ennen niiden ottamista käyttöön. Määrittelykaavake saattaa vaatia päivityksen, kun ylävirran palvelin muuttaa hyväksymiään argumenttien arvoja.

Globaaleista kytkimistä, suoritusrajoista, palvelun tilasta, päivityskäyttäytymisestä ja yleisestä vianhaasta katso **[MCP tool handling](./mcp-tools.md)**. Ensimmäinen ryhmä paikallisia esimerkkejä on kohdassa **[Custom MCP tool examples](./mcp-tools-examples.md)**.