# CairnMark

---

| <a href="../../README.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/README.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/README.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/README.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/README.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/README.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/README.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./README.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/README.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/README.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> |                                                  <sub>DEU</sub>                                                   | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](./mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Yksityinen, localhost-pohjainen chat-työtila paikallisille ja pilvipalvelimilla isännöidyille AI-malleille, tuella MCP-työkaluille.

**Esijulkaisu · yksi käyttäjä · paikalliset tiedot**

Kehittänyt **Primere Development** · [GitHub-repositorio](https://github.com/CosmicLaca/CairnMark) · [MIT-lisenssi](LICENSE)

CairnMark tarjoaa yhden selainkäyttöliittymän paikallisille ja isännöidyille mallitoittajille. Pyyntökoodit, chat-konteksti, asetukset ja chat-historia tallennetaan paikalliselle tietokoneelle, ja niitä voi tarkastella siellä. Pyynnöt isännöidyille malleille noudattavat toimittajan ehtoja ja tietosuojakäytäntöä.

---

<img src="../homepage.jpg" width="98%" alt="Kojelauta">

---

## Ominaisuudet

### Mallien asetukset

<img src="../setup/setup-models.jpg" width="50%" alt="Mallien asetustyötila">

Tuetut toimittajat: llama.cpp, vLLM, tärkeimmät isännöidyt API:t ja mukautetut OpenAI-yhteensopivat endpointit. Sivu tunnistaa malliluettelot, kytkkee mallit päälle ja pois yksitellen ja tarkistaa saavutettavuuden reaaliajassa. Isännöityjen API-avainten tallennus on salattu.

**[Mallitoittajan asetukset ja vianmääritys →](./model-setup.md)**

---

### Chat-työtila

<img src="../chat/chat-main.jpg" width="50%" alt="Chat-työtila">

Chat-työtila toimii kaikkien kytkettyjen mallien kanssa. Siinä on tallennetut system promptit, generoinnin säädöt, striimaavat Markdown-vastaukset, liitteet ja kontekstin mittaus. Keskustelut voidaan tallentaa, tuoda ja viedä. Epäonnistunut pyyntö pysyy näkyvillä diagnostisena vastauksena, jossa on koko pyyntökoodi.

- **Välilehdet:** rinnakkaiset keskustelut, joilla on omat generointiasetukset per välilehti. **Vastausvälilehdet** sisältävät toistetut vastaukset yhteen promptiin muista malleista tai asetuksista.
- **Konteksti:** manuaalinen historiaraja tai koko historia, manuaalinen ja automaattinen tiivistäminen (peruttavissa), kontekstin mittaus ja 👍/👎 historian hallinta per vastaus. Valinnaiset **Weights** priorisoivat nykyisen pyynnön ja uudemman kontekstin vanhempien vuorojen edelle.
- **Vastaukset:** syntax-korostettu koodi tallennuspainikkeilla, HTML- ja SVG-esikatselu, dokumenttien latauskortit, kuvien, äänen ja videon upotetut esikatselut sekä verkkosivulinkkien ruutukaappaukset. Vastaukset viedään muodossa `.txt`, `.md`, `.rtf` ja `.pdf`.
- **Malliluettelo:** ominaisuusliput (media, työkalut, päättely) ja suhteelliset nopeusarviot, molempia voi käyttää suodattimina.
- **Liitteet:** kuvat, dokumentit, ääni ja video, FPS-säädöllä ja erillisellä ääniluonnilla videolle. Dokumentit käsitellään paikallisesti tai kaukaisella MinerU-instanssilla. Chat-liiteakordeoni listaa välilehden tiedostot.
- **Loop Document Processor**: dokumenttien silmukointikäsittely kansiosittain. Valitse yksittäiset tiedostonimet valitusta polusta.
- **Haku:** automaattiset tai manuaaliset vastauksen `#tagit`, avainsanahaku ja valinnainen semanttinen haku paikallisella tai kaukaisella embedding-mallilla.
- **LoRA:** llama.cpp:n kautta määritetyt LoRA-sovittimet voidaan kytkää päälle tai pois sovelluksessa.
- **Spekulatiivinen dekoodaus:** **MTP** (mukaan lukien integroitu MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** ja **n-gram**.
- **Vastausturvallisuuden tarkastus:** tunnistaa epäillyt komentokuviossa ja tagikuviossa mallivastauksissa ja estää merityt vastaukset. Rekisteröidyt sovelluksen sisäiset MCP-työkalut ja päivitysprosessi pysyvät sallittuina. Punainen **Thr. Det.**-kytkin Koti-sivulla on oletuksena päällä. Se tallennetaan mallikohtaisesti pyyntöä lähetettäessä ja koskee kaikkia sen vastausprosesseja, mukaan lukien chat ja benchmarkit. Sivuilla, joissa kytkintä ei ole, sen tila näkyy kilpiemerkinä. Lisätietoja: [chat-ohje](./chat.md#21-streaming-cache-threat-detection-and-abort).
- **Clean branch** luo uuden, puhtaan chat-koodin uudelle välilehdelle, jossa on vain varsinaiset `Response [n]` -vastausvälilehdet, aina napsautettuun pyyntöön asti, ja ilman historian suljettuja pyyntö-vastauspareja
- **Syvät, tietotasoinen ylläpito** mallien ominaisuuksille, benchmarkkeille ja chateille.

**[Chat, liitteet, konteksti ja tallennetut keskustelut →](./chat.md)**

---

### Käyttöliittymäpohjat

**Template**-valitsin vasemman sivupalkin alalaidassa vaihtaa käyttöliittymän välittömästi. Valinta muistetaan myöhemmille sivuille ja selainistuntoihin.

- **Default:** alkuperäinen CairnMark-suunnittelu.
- **Minimalist:** hillitty, korkean kontrastin työtila.
- **Modern:** tumma työtila, jossa on erilliset paneelit ja säätimet.

Kaikki pohjat tarjoavat samat sivut ja säätimet.

---

### MCP-työkalut

<img src="../tools/tool-setting.jpg" width="50%" alt="MCP-työkalun asetukset">

llama.cpp:n ja CairnMarkin hallitsemat MCP-palvelimet ovat käytettävissä rinnakkain. Palvelimet voidaan tuoda OpenCodesta. Paikalliset endpointit käynnistyvät ja pysähtyvät automaattisesti. Globaalit, palvelu- ja alatason kytkimet rajaavat, mitä malli voi kutsua, ja työkalun laajuus voidaan asettaa pyyntökohtaisesti. Suoritusrajoitukset, työkalujen käyttöpolitiikka ja verkkosivuesikatselun asetukset tallennetaan paikallisesti. Jokainen vastaus näyttää käyttämänsä työkalut.

**[MCP-työkalujen käsittely →](./mcp-tools.md)**

Asennusoppaat ja esimerkit on listattu kohdassa [Ohje](#manual).

---

### Benchmarktien luonti ja tarkistus

<img src="../benchmark/create-benchmark.jpg" width="50%" alt="Benchmarkin luoja">

Benchmark-prosessi luo benchmark-JSON-tiedostoja aiheista ja mukautetuista prompteista ja järjestää ne kategorian ja vaikeusasteen mukaan. Metatiedot ovat muokattavissa. Jokainen kohde ajetaan kytkettyä mallia vasten. Tallennetut vastaukset pisteytetään ja verrataan kaavioissa ja taulukoissa.

**[Benchmarktien luonti, selailu, suoritus, arviointi ja tulokset →](./benchmarks.md)**

---

## Pika-aloitus

Vaatimukset: Python 3.14, paikallinen mallipalvelin tai isännöidyn toimittajan API-avain sekä FFmpeg `PATH`-polussa äänen ja videon muunnosta varten.

**Windows 11**

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

**Linux**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

**macOS**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Sovellus on saatavilla osoitteessa [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark kuuntelee vain osoitteessa `127.0.0.1`.

**[Asennus, varmuuskopiot, vianmääritys ja kehitys →](./getting-started.md)**

---

### Ensimmäinen työnkulku

1. Toimittaja määritetään ja kytketään päälle kohdassa **Setup models**.
2. Malli valitaan kohdassa **Home** ja testiviesti lähetetään.
3. Valinnaisesti: promptijoukko luodaan kohdassa **Create benchmark JSON** ja suoritetaan kohdasta **Run benchmark**.

Asetukset, chat-historia ja benchmark-tiedostot pysyvät paikallisella tietokoneella.

---

## Versio ja päivitykset

Yläpalkissa näkyy julkaisumerkintä ja versio kohdan **Local workspace** vieressä. Git-kuvake avaa repositorion. Versiot noudattavat muotoa `Major.Minor.Patch`. Patch-numero seuraa Git-kommitteja.

Asennuksiin, jotka on tehty `git clone` -komennolla, CairnMark vertaa paikallista `main`-haaraa julkiseen repositorioon kerran päivässä. **Update**-painike näkyy, kun uudempi commit on olemassa. Päivitys fast-forwardaa repositorion ja käynnistää palvelimen uudelleen `run.bat`- tai `run.sh`-skriptin kautta. `--dev`-lipulla käynnistetty palvelin käynnistyy uudelleen kehitystilassa.

Päivitykset estetään, jos asennus ei ole `main`-haarassa, jos seurattavissa tiedostoissa on paikallisia muutoksia tai jos asennus ei ole Git-kloni. Päivityksen tuloste ja käynnistysvirheet kirjoitetaan tiedostoon `instance/application-update.log`.

---

### Ylläpito

Tarkastaa ja korjaa paikallisia tietoja: tallennetut llama.cpp-preset-profiilit (päivitys, poisto, ystävälliset nimet), benchmark-JSON-tiedostot (vastausten tai pisteiden nollaus, poisto) sekä tallennetut tai viedyt chatit. Vain arvoihin kohdistuva JSON-muokkain muuttaa benchmark- ja chat-tiedostoja muuttamatta niiden rakennetta.

**[Ylläpitosivu →](./maintenance.md)**

---

## Ohje

- [Asennus, paikalliset tiedot, varmuuskopiot ja kehitys](./getting-started.md)
- [Mallitoittajan asetukset](./model-setup.md)
- [Chat-työtila](./chat.md)
- [MCP-työkalujen käsittely](./mcp-tools.md)
- [MCP-työkalun ja paikallisen SearXNG:n asetukset](./tool-setup.md)
- [Weather, Stock, AntV Chart, LibreOffice -esimerkit](./mcp-tools-examples.md)
- [Wikipedia- ja Yahoo Finance -MCP-esimerkit](./mcp-tools-examples-2.md)
- [Official Time -MCP-esimerkki](./mcp-tools-examples-3.md)
- [MinerU MCP -asennus ja testit](./mcp-tools-examples-mineru.md)
- [ComfyUI MCP -asetukset ja käyttö](./mcp-tools-examples-comfyui.md)
- [OS info -MCP-asetukset ja käyttö](./mcp-tools-examples-os.md)
- [ffmpeg MCP -asetukset ja käyttö](./mcp-tools-example-ffmpeg.md)
- [LanguageTool MCP -asennus ja asetukset](./mcp-tools-examples-languagetool.md)
- [Benchmark-prosessi](./benchmarks.md)
- [Ylläpito](./maintenance.md)

---

## Lisenssi

CairnMark julkaistaan [MIT-lisenssillä](LICENSE). Tekijänoikeus (c) 2026 Primere Development.