# Asennus, paikalliset tiedot ja kehitys

---

| <a href="../getting-started.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/getting-started.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/getting-started.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/getting-started.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/getting-started.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/getting-started.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/getting-started.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./getting-started.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/getting-started.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/getting-started.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

## Vaatimukset

- Python 3.14
- Git, repositorion kloonaamista varten
- Käynnissä oleva paikallinen mallipalvelin tai isännöidyn palveluntarjoajan API-avain
- FFmpeg `PATH`-polussa, video- ja äänenmuunnoksia varten

## Windows 11

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

## Linux

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

## macOS

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Jos `python3` ei ole käytettävissä, Python 3.14 saadaan osoitteesta python.org tai Homebrewin avulla (`brew install python@3.14`).

## Käynnistäminen

Sovellus on käytettävissä osoitteessa [http://127.0.0.1:5000](http://127.0.0.1:5000). Käynnistyksen päätteikkaterminaali pysyy auki, kunnes CairnMark on käynnissä. **Ctrl+C** pysäyttää sen.

`PORT`-ympäristömuuttuja asettaa toisen portin:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark kuuntelee vain osoitteessa `127.0.0.1`. Se on yksinkäyttäjäinen paikallinen sovellus, ei isännöity eikä monikäyttäjäinen palvelu.

## Ensimmäinen istunto

1. Määritä palveluntarjoaja ja ota se käyttöön kohdassa **Setup models**.
2. Valitse käytössä oleva malli kohdassa **Home** ja lähetä testiviesti.
3. Luo pieni benchmark-JSON.
4. Esikatsele tiedosto kohdassa **Run benchmark**.
5. Kun sisältö on tarkistettu, aja tiedosto käytössä olevalla mallilla.

## Paikalliset tiedot

| Sijainti | Sisältö |
| --- | --- |
| `instance/cairnmark.db` | Palveluntarjoajan asetukset, benchmark-metatiedot, luokat ja keskustelujen asetukset |
| `instance/chathistory.db` | Aktiivinen historia, tallennetut keskustelut ja tallennetut järjestelmäkehotteet |
| `instance/parameters.db` | Välimuistiin tallennetut paikalliset generointiparametrit |
| `instance/tools.db` | MCP-kytkimet, asetukset, salatut salasanat ja välimuistiin tallennetut määritelmät |
| `.secret/` | Palveluntarjoajan ja MCP-tunnusten salausavain |
| `Benchmark-prompts/` | Benchmark-JSON-tiedostot ja valinnaiset lokit |
| `System-prompts/` | Muokattavat generointi-, ajo-, arviointi- ja tiivistyskehotteet |
| `Exported-chat/` | Vientikelpoiset keskustelulokit |
| `services/mcp.json` | Yksityisten Custom MCP -määrittelyjen tiedosto |

Täydellinen varmuuskopio kopioi kansion `instance/`, kansion `.secret/`, kansion `Benchmark-prompts/`, kansion `System-prompts/`, kansion `Exported-chat/` ja tiedoston `services/mcp.json` yhdessä, CairnMark pysäytettynä. Nämä kohteet voivat sisältää tunnistetietoja, yksityisiä kehotteita, liitteitä ja mallivastauksia, eivätkä sovellu julkistettaviksi.

---

> Paikallinen llama.cpp-universaaliasennus: (https://github.com/CosmicLaca/local_llama) 

---

## Vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| Portti 5000 on varattu | Toinen prosessi käyttää porttia. Sen pysäyttäminen tai toisen `PORT`-arvon asettaminen ennen käynnistystä ratkaisee ristiriidan. |
| Benchmark-tiedosto puuttuu | Tiedoston on oltava kelvollinen `.json` ja se on sijaittava suoraan kansion `Benchmark-prompts/` sisällä. |
| Tarvitaan lisädiagnostiikkalokeja | Käynnistäminen asetuksella `CAIRNMARK_LOG_LEVEL=DEBUG` lisää lokin yksityiskohtaisuutta. Palveluntarjoajan avaimet ja pyyntöjen sisältö eivät näy sovelluslokeissa. |

## Kehitys

`--dev` näyttää vain kehitykseen tarkoitetut paikkamerkkisivut:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

Automaattinen testisarja:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

Testit käyttävät eristettyjä väliaikaisia tietokantoja ja mockattuja palveluntarjoajia. Mitään live-llama.cpp-, vLLM-, MCP- tai isännöityä API-palvelua ei tarvita.