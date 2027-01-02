# Mukautetun MCP-työkalun esimerkki: Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-3.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-3.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-3.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-3.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./mcp-tools-examples-3.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/mcp-tools-examples-3.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-3.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Virallinen [Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time) on asennettu ja määritetty suoraan CairnMarkiin. Se palauttaa nykyisen ajan IANA-aikavyöhykkeellä ja muuntaa ajan kahden IANA-aikavyöhykkeen välillä. Se ei vaadi API-avainta eikä ulkoista tiliä. Sen kaksi työkalua lisäävät pienen kehotteen kustannuksen.

Se on **Custom**-CairnMark-palvelu, eikä sitä lisätä OpenCodeen tai llama.cpp:iin. uv-välimuisti ja yksityinen `services/mcp.json` ovat paikallisia tietoja. Tuore repositorion klooni edellyttää niitä luomista uudelleen.

---

## 1. Valmistele CairnMark

Ensin suoritetaan tavanomainen CairnMark-asennus. PowerShell avataan repositorion juuressa, ja absoluuttinen projektipolku tallennetaan seuraavia komentoja varten:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Palvelu lisätään kohtaan **Add new custom MCP service**, työkalukuvakkeen alta chat-syötön alapuolella näkymässä **Home**. Kun palvelu on lisätty:

1. Sen Custom-yliökytkin otetaan käyttöön.
2. Palvelu laajennetaan, ja `get_current_time` ja `convert_time` otetaan käyttöön.
3. **Save** MCP-asetuksissa tallentaa asetukset.
4. Napsauttamalla työkalukuvaketta hiiren oikealla painikkeella otetaan käyttöön globaali työkalun käyttö, minkä jälkeen tallennetaan.

**Command** saa absoluuttisen suoritettavan tiedoston polun ja **Args** kelvollisen JSON-taulukon.

---

## 2. Asenna Python ja uv

Time-palvelin käyttää Pythonia ja uv:n toimittamaa `uvx`-suoritinta. Asennusten tarkistaminen:

```powershell
py --version
uv --version
uvx --version
```

Puuttuva uv tai uvx asennetaan Windows Package Managerilla:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell suljetaan ja avataan uudelleen asennuksen jälkeen, repositorion juuri avataan uudelleen, ja `$ProjectRoot` luodaan uudelleen. Suoittimen absoluuttinen polku:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. Valmistele sovelluskohtainen Time-palvelin

Paikallinen pakettivälimuisti luodaan hakemistoon `mcp_tools/time`, ja palvelin ladataan etukäteen:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Viimeinen komento käynnistää stdio MCP-palvelimen ja odottaa clienttiä. `Ctrl+C` pysäyttää sen, kun lataus on valmis ja palvelin käynnistyy. Välimuistiin tallennettu asennus säilyy.

Yhden rivin JSON-arvo CairnMarkin **Args**-kenttään:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

Koko tulostus rivi, mukaan lukien aloittavat ja lopettavat neliösulut, kopioidaan. Lomake hyväksyy vain merkkijonojen JSON-taulukon, joten `$TimeArgs`, `$TimeCache` ja muut PowerShell-muuttujien nimet eivät ole kelvollisia syötteitä.

CairnMark-asennukselle, joka sijaitsee kohteessa `E:\!Works\AI\!Applications\ClairnMark`, **Args** sisältää:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

Esimerkissä käytetään kausimerkkejä, jotka välttävät Windows-loppumerkkien JSON-escapen. Generoitu PowerShell-tuloste voi sisältää escapattuja loppumerkkejä, jotka ovat myös kelvollista JSON:ia.

Palvelinta ei asenneta CairnMarkin pääasialliseen virtuaaliympäristöön. Paketti ja ympäristö pysyvät kohteessa `mcp_tools/time/cache`.

---

## 4. Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Arvo, joka tulostetaan kohteena `$Uvx` |
| Args | Koko yhden rivin JSON, jonka luvun 3 komento tulostaa |

Endpoint, username ja password pysyvät tyhjinä. `--offline`-argumentti saa tavanomaiset käynnistykset käyttämään sovelluskohtaista välimuistia ja ohittamaan PyPI-tarkistuksen.

`--local-timezone` ei ole osa kohtaa **Args**. Kun nimi `Time` on syötetty, **Local IANA timezone** -putkivalikko ilmestyy yhteyskenttien alle. Sen oletusarvo on `Europe/Budapest`. CairnMark lisää tallennetun vaihtoehdon ja arvon käynnistäessään palvelimen ja vastaa arvoa `--local-timezone=Europe/Budapest`. Arvo on IANA-aikavyöhykkeen nimi, kuten `Europe/Budapest`, `America/New_York` tai `Asia/Tokyo`, eikä lyhenne, kuten `CET` tai `EST`.

Paikallinen aikavyöhyke määrittelee, mitä tarkoitetaan täsmentämättömällä "now". `get_current_time` hyväksyy silti minkä tahansa kelvollisen IANA-aikavyöhykkeen pyynnössä.

---

## 5. Testikehotteet

Nykyajan testikehote:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Muunnostestikehote:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

Paikallisen aikavyöhykkeen testikehote:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

Kun **Local IANA timezone** on vaihdettu kohteeksi `America/New_York` ja palvelu on tallennettu, paikallisen aikavyöhykkeen testikehote palauttaa uuden aikavyöhykkeen. **Args**-kentän perusarvo pysyy muuttumattomana.

---

## 6. Vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| `spawn ... ENOENT` | **Command** ei ole absoluuttinen polku, joka tulostetaan kohteena `$Uvx`. |
| **Args must be a JSON array of strings** | Kenttä sisältää PowerShell-muuttujan, komennon, pelkän polun tai virheellisen JSON:n. Luvun 3 koko yhden rivin taulukko liitetään, ja jokainen kohde käyttää kaksoismerkkejä. |
| Offline uv -virhe | Välimuisti on epätäydellinen. `--offline` poistetaan väliaikaisesti, palvelin käynnistetään onnistuneesti kerran, ja argumentti palautetaan. Väliaikainen verkkoyhteyden **Args**-arvo alkaa kohdalla `"--isolated"`. |
| Aikavyöhykevirhe | Asetuksen arvo ei ole kelvollinen IANA-aikavyöhykkeen nimi. Nimet, kuten `Europe/Budapest`, ovat kelvollisia; näyttönimet ja lyhenteet eivät ole. |
| Odottamaton aikaero | Aikavyöhykkeiden erot muuttuvat kesäaikaisten sääntöjen mukana. Työkalun tulosta noudatetaan, ei kiinteää eroa kahden sijainnin välillä. |

---

## 7. Paikallisen asennuksen päivittäminen

Välimuisti päivitetään ajamalla verkkokomento uudelleen lipulla `--refresh` ja painamalla `Ctrl+C` käynnistyksen jälkeen:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Päivityksen jälkeen **Refresh** MCP-asetuksissa lataa työkaluluettelon uudelleen. Uudelleen lisätyt tai nimetyt uudelleen työkalut tarkistetaan ennen niiden ottamista käyttöön.

Globaaleista kytkimistä, suoritusrajoista, palvelun tilasta, päivityskäytöksestä ja yleisestä vianmäärityksestä katso **[MCP tool handling](./mcp-tools.md)**. Wikipedia- ja Yahoo Finance -esimerkit ovat kohdassa **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.