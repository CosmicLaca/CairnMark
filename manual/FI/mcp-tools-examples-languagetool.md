# LanguageTool MCP:n asennus ja määrittäminen

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark yhdistää jo käynnissä olevaan paikalliseen LanguageTool-palvelimeen epävirallisen [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server) -wrapperin kautta. Wrapper käyttää MCP:tä stdio-yhteyden yli ja välittää tarkistukset paikalliselle LanguageTool HTTP -rajapinnalle.

Oletuksena LanguageTool on saatavilla osoitteessa `http://127.0.0.1:8081`. Sen oma asennus ja määrittäminen eivät kuulu tähän oppaaseen.

> **Paikallisen käsittelyn vaatimus:** Määrittämislomakkeen LanguageTool API base URL -arvoksi asetetaan nimenomaan `http://127.0.0.1:8081/v2`. Wrapperin oletuspäätepiste on ulkoinen LanguageTool-palvelin. Paikallisella URL-osoitteella tarkistettava teksti pysyy koneella, eikä API-avainta tarvita.

LanguageTool tarkistaa oikeinkirjoituksen, kieliopin, välimerkkien käytön ja tyylin. Se ei käännä tekstiä.

---

## 1. Vaatimukset

- Paikallinen LanguageTool-palvelin, joka käynnissä portissa `8081`
- Git
- Node.js 18 tai uudempi ja npm
- CairnMark, joka voi käynnistää paikalliset Custom MCP -palvelut

Node.js:n ja paikallisen LanguageTool API:n tarkistus PowerShellissa:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

API-testi palauttaa JSON-vastauksen, jossa on `matches` -kokoelma. Selaimelle osoitteessa `http://127.0.0.1:8081/` osoittama pyyntö, joka palauttaa "Missing arguments", on normaali, koska juuriosoite ei ole API-toiminto.

---

## 2. MCP-wrapperin asennus

PowerShell avataan CairnMarkin repositoryn juureen:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` asentaa yhteensopivat riippuvuusturvallisuuspäivitykset. `npm audit fix --force` edellyttää ensin rikkovien riippuvuuden muutosten katselmointia ja testaamista.

Käännetynt stdio-palvelimen ja Node.js:n tarkistus:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` palauttaa arvon `True`. Tulostetut absoluuttiset polut käytetään CairnMarkin määrittämisessä.

---

## 3. Custom MCP -palvelun lisääminen CairnMarkiin

**Home → MCP settings → Add new custom MCP service** saa seuraavat arvot:

| Kenttä | Arvo |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | `$Node` -muuttujana tulostettu absoluuttinen polku |
| Args | JSON-taulukko, jossa on absoluuttinen `dist\index.js`-polku |

Nimi syötetään täsmälleen näytetyllä tavalla, koska CairnMark käyttää sitä vastaavan määrittämislomakkeen lataamiseen.

PowerShell tuottaa Args-arvon, mikä välttää pakattujen Windows-takajvien kirjoittamisen:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Vain esimerkki:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Endpoint, username ja password pysyvät tyhjinä. Palvelu viestii CairnMarkin kanssa stdio-yhteyden yli.

**Add tool** lisää palvelun. Tool discovery ei lähetä tekstiä LanguageTooliin.

---

## 4. Paikallisen LanguageTool-määrittelyn tallentaminen

Kun Custom-palvelu näkyy, sen määrittämislomake saa seuraavat arvot:

| Määrittämiskenttä | Paikallinen arvo | Tarkoitus |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Reittää tarkistukset paikalliselle LanguageTool API:lle |
| Maximum text length | `40000` | Rajoittaa yhden tarkistuspyynnön kokoa |

Määrittämislomakkeen **Save** tallentaa arvot tälle MCP-palvelulle. CairnMark välittää ne wrapperille käynnistäessään prosessin. Windows-käyttäjän tai järjestelmän ympäristömuuttujia ei tarvita.

Paikallinen URL sisältää `/v2`. Ilman tallennettua paikallista URL-osoitetta wrapper käyttää ulkoista LanguageTool-päätepistettä.

Kun palvelun määrittely on tallennettu:

1. Custom-yläpalvelu otetaan käyttöön.
2. `languagetool-mcp-server` laajennetaan ja vaaditut LanguageTool-alatyökalut otetaan käyttöön.
3. **Save** tallentaa määrittelyn.
4. Napsauttamalla chat-työkalupainiketta hiiren oikealla painikkeella otetaan käyttöön globaali työkalunkäyttö, minkä jälkeen tallennetaan uudelleen.

**Status check** suoritetaan, kun paikallinen LanguageTool-palvelin käynnistyy tai pysähtyy. **Refresh** tarvitaan vain, kun wrapper lisää, poistaa tai nimeää uudelleen työkaluja.

Wrapper tarjoaa tällä hetkellä seuraavat työkalut:

| Työkalu | Tarkoitus |
| --- | --- |
| `lt_check_text` | Täydelliset oikeinkirjoituksen, kieliopin, välimerkkien ja tyylin osumat |
| `lt_check_text_summary` | Tiivis ongelmayhteenveto pidemmälle tekstille |
| `lt_list_languages` | Yhdistetyn palvelimen tukemat kielet |

---

## 5. Testaaminen chatista

Discovery varmistetaan ensin lähettämättä dokumenttia:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="CairnMark chat workspace">

Lyhyt korjaustesti:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="CairnMark chat workspace">

Saksankielinen esimerkki:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="CairnMark chat workspace">

Pitempi dokumentin ote:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

Nimenomainen kielikoodi on suositeltava. LanguageToolin käynnistyksen yhteydessä näkyvä fastText-varoitus tarkoittaa, että automaattinen kielen tunnistus on vähemmän luotettava. Määratellulla kielellä tehdyt tarkistukset eivät kärsi tästä.

Täyden lähetetyn dokumentin kohdalla teksti poimitaan ensin, ja hallittavat osat lähetetään LanguageTooliin. Korjaukset katselmoidaan ennen lähdetekstin korvaamista, koska LanguageToolin ehdotukset ovat diagnosing-tuloksia eivätkä taattuja muotoja.

Wrapper jättää aidatut koodilohkot, GFM-taulukot, HTML-lohkot ja Markdown-syntaksin tekstin tarkistusten ulkopuolelle. Taulukkosolujen teksti, jota tarvitsee korjata, tarkistetaan erikseen.

---

## 6. Päivitys ja ongelmatilanteet

Wrapper päivitetään sen asennushakemistosta:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

Tämän jälkeen MCP-asetuksissa suoritettu **Refresh** lataa työkaluluettelon uudelleen. Löydettyjen työkalujen nimet katselmoidaan ennen uusien työkalujen ottamista käyttöön.

| Ongelma | Syy ja korjaus |
| --- | --- |
| `node` ei tunnisteta | Node.js 18 tai uudempi on asennettu, PowerShell on avattu uudelleen ja `(Get-Command node).Source` -komentona saadun absoluuttisen polun käyttäminen. |
| `dist\index.js` puuttuu | `npm install` ja `npm run build` on ajettu clonatussa MCP-hakemistossa. |
| MCP-palvelu on offline | Command on Node.js:n absoluuttinen polku ja Args on kelvollinen yhden rivin JSON-taulukko, jossa on absoluuttinen palvelinpolut. |
| LanguageTool-yhteys evätään | Paikallinen LanguageTool-palvelin on käynnistetty ja `http://127.0.0.1:8081/v2/check` on varmistettu luvun 1 PowerShell-testillä. |
| Tarkistukset käyttävät väärää palvelinta | Tallennettu **LanguageTool API base URL** sisältää `/v2`. Palvelun määrittely on tallennettu ja **Status check** suoritettu uudelleen. |
| Automaattinen kielen tunnistus on heikko | Nimenomainen koodi, kuten `en-US`, `de-DE` tai `hu-HU`, on välitetty. |
| Kieli ei ole saatavilla | `lt_list_languages` luettelee yhdistetyn LanguageTool-asennuksen kielet. Wrapper käyttää vain näitä. |
| Suuri syöte ei onnistu | Teksti on jaettu osiin, jotka ovat tallennetun **Maximum text length** -arvon alapuolella. |

Globaaleista kytkimistä, työkalujen automaattisesta soveltamisalasta, suoritusrajoista ja päivityskäyttäytymisestä katso **[MCP tool handling](./mcp-tools.md)**.