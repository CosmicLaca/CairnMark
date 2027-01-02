# Mukautettujen MCP-työkalujen esimerkkejä: Windows-käyttöjärjestelmän diagnostiikka

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-os.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-os.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-os.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./mcp-tools-examples-os.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/mcp-tools-examples-os.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-os.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Kaksi vain luku -tilassa toimivaa Windows-diagnostiikan MCP-palvelinta on asennettu ja määritetty suoraan CairnMarkiin:

- **mcp-os-doctor:** Windows-tapahtumalokit, palvelut, prosessit, käynnistyshistoria, GPU/DirectX-tiedot ja valinnainen laitteistotunnistinten seuranta
- **windows-mcp-server:** järjestelmän, käyttöajan, levien, muistin, CPU:n, GPU:n, verkon ja prosessien tiedot

Molemmat ovat **Custom**-CairnMark-palveluita, eivätkä ne ole lisätty OpenCodeen tai llama.cpp:iin. Asennetut tiedostot ja yksityiskohtaiset `services/mcp.json` -määritykset ovat paikallisia tietoja. Tuoreen kloonauskopion tapauksessa ne on luotava uudelleen.

> **Turvallisuus ja laajuus:** Molemmat työkalut on tarkoitettu paikalliseen, vain luku -tilassa suoritettavaan diagnostiikkaan. CairnMarkia ja MCP-palvelimia ei saa altistaa luotettamille rajapinoille. Kunkin työkalun lähdekoodi ja lisenssi tarkistetaan ennen sen ottamista käyttöön.

> **Huomautus lisenssistä:** Molemmat ylävirran hankkeet sisältävät tällä hetkellä GPL-3.0-lisenssitiedoston. CairnMark suosi löyhiä riippuvuuksia, joten GPL-3.0-lisenssi on vahvistettava hyväksyttäväksi tarkoitettuun käyttöön ennen kuin työkalut voivat jäädä paikalliseen asennukseen. `windows-mcp-server`-hankkeen README-tiedostossa on myös MIT-lisenssin alatexti, mutta sen `LICENSE.md` on GPL-3.0. Hanketta kohdellaan GPL-3.0-lisenssin alaisena, ellei ylävirran tekijä toista tarkenna.

---

<a id="1-prepare-cairnmark"></a>
## 1. Valmistele CairnMark

Aloita tavanomaisesta CairnMark-asennuksesta. PowerShell avataan repositorion juureen, ja projektin absoluuttinen polku tallennetaan muuttujaan:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Kunkin palvelun lisääminen tapahtuu valinnalla **Add new custom MCP service**, joka löytyy työkalukuvakkeen alta chatin syöttökentän alapuolesta sivulla **Home**, tai vastaavan manuaalisen asennuksen kautta. Kun palvelu on hyväksytty:

1. Sen Custom-ylätilan kytkin otetaan käyttöön.
2. Palvelu laajennetaan ja vaaditut alatyökalut otetaan käyttöön.
3. **Save** MCP-asetuksissa tallentaa asennuksen.
4. Napsauttamalla työkalukuvaketta hiiren kakkospainikkeella otetaan työkalun globaali käyttö käyttöön, minkä jälkeen tallennetaan.
5. **Refresh** otetaan käyttöön vasta sen jälkeen, kun on asennettu versio, joka muuttaa työkaluluetteloa.

Suoritettavien tiedostojen ja skriptien polut ovat absoluuttisia, ja **Args** on kelvollinen JSON-taulukko.

---

<a id="2-mcp-os-doctor"></a>
## 2. mcp-os-doctor

<a id="features-and-source"></a>
### Ominaisuudet ja lähdekoodi

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) on vain luku -tilassa toimiva .NET-pohjainen MCP-palvelin Windows-diagnostiikkaan. Se tarjoaa seuraavat työkalut:

| Työkalu | Tarkoitus |
| --- | --- |
| `get_capabilities` | Raportoi käytettävissä olevat työkalut, alusta, korotustila ja parametrivihjeet |
| `query_system_log` | Hakee Windowsin tapahtumalokin merkinnät ajan, vakavuuden, lähteen ja avainsanojen perusteella |
| `list_log_sources` | Luettelee käytettävissä olevat tapahtumalokilähteet |
| `get_service_status` | Kysyy Windows-palveluja nimen, kuvion tai tilan perusteella |
| `list_top_processes` | Luettelee suurimmat prosessit CPU- tai muistinkäytön mukaan |
| `get_system_info` | Palauttaa laitteiston ja käyttöjärjestelmän tilakuvan tiedot |
| `get_boot_history` | Raportoi käynnistys-, sammutus-, kaatumis- ja lepotilojen herätystapahtumat |
| `get_gpu_info` | Raportoi NVIDIA GPU -tiedot `nvidia-smi`-komennoilla, kun se on käytettävissä |
| `get_directx_info` | Raportoi DirectX-, näyttö- ja äänitiedot `dxdiag`-komennoilla, kun se on käytettävissä |
| `start_sensor_monitoring` | Käynnistää taustalla suoritettavan laitteistotunnistinten kyselyn |
| `stop_sensor_monitoring` | Pysäyttää tunnistinten seurannan. Kerätyt tiedot ovat edelleen käytettävissä |
| `get_sensor_data` | Hakee kerätyt tunnistintilastot |

Valinnaiset riippuvuudet: `nvidia-smi` GPU-tietojen saamiseksi, `dxdiag` DirectX-tietojen saamiseksi ja ylläpitäjän oikeudet koko kattavuuden saavuttamiseksi. Palvelin toimii vain Windowsissa ja käyttää stdio-liikennettä.

<a id="install-the-release-binary"></a>
### Asenna julkaisuversio

Virallinen Windows x64 -julkaisuversio ladataan ja puretetaan sovelluksen MCP-hakemistoon:

```powershell
$OsDoctorRoot = Join-Path $ProjectRoot "mcp_tools\mcp-os-doctor"
New-Item -ItemType Directory -Path $OsDoctorRoot -Force | Out-Null

$ZipPath = Join-Path $OsDoctorRoot "McpOsDoctor-v1.0.0-win-x64.zip"
Invoke-WebRequest `
  -Uri "https://github.com/brenordv/mcp-os-doctor/releases/download/v1.0.0/McpOsDoctor-v1.0.0-win-x64.zip" `
  -OutFile $ZipPath

Expand-Archive -Path $ZipPath -DestinationPath $OsDoctorRoot -Force
Remove-Item $ZipPath

$OsDoctorCommand = (Resolve-Path (Join-Path $OsDoctorRoot "McpOsDoctor.Server.exe")).Path
$OsDoctorCommand
Test-Path $OsDoctorCommand
```

Lopputarkistus palauttaa arvon `True`. Valmis, itsenäinen julkaisuversio ei vaadi .NET SDK:ta. Palvelimella ei ole asennuskaavakkeen kenttiä.

<a id="add-the-custom-service"></a>
### Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | `$OsDoctorCommand`-muuttujaan tulostettu arvo |
| Args | `[]` |

Endpoint, username ja password pysyvät tyhjinä.

Vastaava `services/mcp.json` -määritys:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "[path to ClairnMark]\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

<a id="mcp-os-doctor-test-prompts"></a>
### mcp-os-doctor-testit

> What diagnostic capabilities does the OS doctor MCP have available right now?
> Call `get_capabilities` and summarize the platform, elevation status, and the
> tools I can use.
> 
> <img src="../tools/tool-osdoctor-01.jpg" width="90%" alt="Os Doctor MCP">

> Show me a quick system health snapshot: operating system, hostname, uptime,
> top 5 processes by memory, and any recent Critical or Error system log
> entries from the last 24 hours. List every tool you called.

> Check the Windows Update service and the Windows Time service. Report whether
> they are running, their startup type if available, and any recent related log
> entries.

> Has my computer had unexpected shutdowns, crashes, or recent boot problems?
> Inspect boot history and relevant system event logs, then summarize the
> findings with timestamps.

> If an NVIDIA GPU is present, report GPU model, driver, VRAM usage,
> temperature, and utilization. If not present, report that clearly. Also
> summarize DirectX/display adapter information if available.
> 
> <img src="../tools/tool-osdoctor-02.jpg" width="90%" alt="Os Doctor MCP">

<a id="mcp-os-doctor-troubleshooting"></a>
### mcp-os-doctorin vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| Palvelu ei ole verkossa | **Command**-kentän on oltava `McpOsDoctor.Server.exe`-tiedoston absoluuttinen polku. |
| Tapahtumalokilähteet tai tunnistindata ovat puutteellisia | Osa lähteistä ja koko tunnistindata edellyttävät ylläpitäjän oikeuksia. Palvelin suoritetaan korotetuissa oikeuksissa (esimerkiksi `gsudo`-komennoilla), ja Custom-komento päivitetään vastaavasti. |
| `get_gpu_info` tai `get_directx_info` ei palauta mitään | `get_gpu_info` riippuu `nvidia-smi`:stä ja `get_directx_info` riippuu `dxdiag`:stä. Järjestelmissä, joissa näitä komponentteja ei ole, ilmoitetaan niiden puuttumisesta. |
| Tunnistindata säilyy käynnistyksen jälkeen | Tunnistinten seuranta on tilallinen palvelimen suoritusajan aikana. Palvelin tallentaa kerätyt tiedot hakemistoon `%TEMP%/mcp-os-doctor/`. |
| Työkaluluettelo muuttui päivityksen jälkeen | **Refresh** MCP-asetuksissa lataa sen uudelleen. |

---

<a id="3-windows-mcp-server"></a>
## 3. windows-mcp-server

<a id="features-and-source-1"></a>
### Ominaisuudet ja lähdekoodi

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) on pieni Python-pohjainen MCP-palvelin, joka tarjoaa Windows-järjestelmätietotyökaluja:

| Työkalu | Tarkoitus |
| --- | --- |
| `Windows-system-info` | Käyttöjärjestelmä, julkaisu, versio, arkkitehtuuri, isäntänimi |
| `Windows-last-boot-time` | Edellisen käynnistyksen aikaleima |
| `Windows-uptime` | Käyttöaika edellisestä käynnistyksestä |
| `Windows-drives` | Käytettävissä olevat asemapaikkakirjaimet |
| `Windows-drive-status` | Käytetty/vapaa tila yhdelle asemalle |
| `Windows-drives-status-simple` | Käytetty/vapaa tila pilkulla erotetuille asemille |
| `Windows-memory-info` | Koko, käytettävissä ja käytetty RAM |
| `Windows-network-info` | IPv4-osoitteet liitäntää kohti |
| `Windows-cpu-info` | CPU-malli, loogisten ydinten määrä, taajuus |
| `Windows-gpu-info` | GPU-nimet ja ohjainversiot |
| `Windows-top-processes-by-memory` | Suurimmat prosessit muistinkäytön mukaan |
| `Windows-top-processes-by-cpu` | Suurimmat prosessit CPU-käytön mukaan |

Palvelin on kevyt ja tuottaa nopeita koneen tilakuvia. Siinä ei ole tapahtumalokeja, palvelutilojen kyselyjä, käynnistyskaatumishistoriaa tai tunnistinten seurantaa. Nämä kuuluvat mcp-os-doctoriin.

<a id="install-the-source"></a>
### Asenna lähdekoodi

Lähdekoodi kloonataan tai kopioidaan sovelluksen MCP-hakemistoon:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

Projekti vaatii Python 3.13:n tai uudemman. `uv` ratkaisee riippuvuutensa ensimmäisellä suorituskerralla, mikä on yksinkertaisin tapa suorittaa se CairnMarkista.

Tarkista `uv`:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

Puuttuva `uv` asennetaan seuraavasti, minkä jälkeen PowerShell käynnistetään uudelleen:

```powershell
winget install --id=astral-sh.uv -e
```

> Ensimmäinen käynnistys saattaa ladata Python-paketteja. Ympäristössä, jossa ei ole Internet-yhteyttä, riippuvuudet on asennettava etukäteen projektin ympäristöön ennen palvelun lisäämistä.

Palvelimella ei ole asennuskaavakkeen kenttiä.

<a id="add-the-custom-service-1"></a>
### Lisää Custom-palvelu

| Kenttä | Arvo |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | `$Uv`-muuttujaan tulostettu arvo (esimerkiksi `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-taulukko: `["--directory","[path to ClairnMark]\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Endpoint, username ja password pysyvät tyhjinä.

Vastaava `services/mcp.json` -määritys:

```json
"windows-mcp-server": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\windows-mcp-server",
    "run",
    "mcp",
    "run",
    "main.py"
  ],
  "timeout_ms": 60000
}
```

Komento ja hakemisto käyttävät paikallisia absoluuttisia polkuja.

<a id="windows-mcp-server-test-prompts"></a>
### windows-mcp-server-testit

> Give me a compact Windows system snapshot: OS version, hostname, uptime, CPU, GPU,
> total/used RAM, and all drive letters. List the exact MCP tools you called.
> 
> <img src="../tools/tool-wmcp-01.jpg" width="90%" alt="Windows MCP">

> Check drive C: free space, memory usage, and the top 5 processes by memory.
> Present the result as a short Markdown report.

> Which interfaces have IPv4 addresses on this machine, and what are the top 3
> CPU-consuming processes right now? If a tool returns structured data, summarize
> it clearly.

> Show GPU information and drive status for all drives reported by the drives
> tool. If any drive cannot be queried, report it without guessing.
> 
> <img src="../tools/tool-wmcp-02.jpg" width="90%" alt="Windows MCP">

<a id="windows-mcp-server-troubleshooting"></a>
### windows-mcp-serverin vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| `ENOENT` tai offline-tila | **Command** ei ole `uv.exe`-tiedoston absoluuttinen polku, tai `--directory`-polku on virheellinen. |
| Hidas ensimmäinen käynnistys | `uv` ratkaisee riippuvuudet ensimmäisellä suorituskerralla. Aikakatkaisua on lisätty arvoon `120000` ms. |
| Riippuvuuksien lataus epäonnistuu | Komento suoritetaan manuaalisesti PowerShellissa koko virheen näyttämiseksi; `Ctrl+C` sen jälkeen, kun se on käynnistynyt. Katso komento alla. |
| Järjestelmätietojen altistuminen | Palvelin raportoi paikallisia järjestelmätietoja, eikä sitä saa altistaa luotettamille asiakkaille. |
| Työkalujen nimet muuttuivat päivityksen jälkeen | **Refresh** MCP-asetuksissa lataa ne uudelleen. Vain tarvittavat alatyökalut otetaan uudelleen käyttöön. |

```powershell
uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
```

---

<a id="4-choosing-between-the-two-tools"></a>
## 4. Valinta kahden työkalun välillä

| Tarve | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Nopea järjestelmä-/asema-/muisti-/CPU-tilakuva | Kyllä | Kyllä |
| Windowsin tapahtumalokikyselyt | Kyllä | Ei |
| Windows-palvelujen tila | Kyllä | Ei |
| Käynnistys-/sammutus-/kaatumishistoria | Kyllä | Ei |
| GPU/DirectX-diagnostiikka | Kyllä (riippuu nvidia-smi/dxdiag) | Vain GPU-nimet/ohjaimet |
| Laitteistotunnistinten seuranta | Kyllä | Ei |
| Yksinkertainen Python/uv-käyttöönotto | Ei (.NET-binääri) | Kyllä |
| Paras syvälliseen vianmääritykseen | Kyllä | Vain perustilakuva |

Tavalliseen chatiin otetaan vain tarvittava työkalu käyttöön. Molemmat otetaan käyttöön vertailevan kattavuuden tai nopean tilakuvan ja syvällisen Windows-diagnostiikan yhtäaikaistarpeen vuoksi.

---

<a id="5-test-examples-for-both-tools"></a>
## 5. Testiesimerkit molemmille työkaluille

Testit suoritetaan sen jälkeen, kun molemmat Custom-palvelut on otettu käyttöön ja niiden vaaditut alatyökalut on valittu. Kutsuissa pyydetään mallia nimeämään tarkasti kutsutut työkalut.

<a id="a-capability-and-snapshot-comparison"></a>
### A. Kyvykkyyksien ja tilakuvan vertailu

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Odotettu tulos:** malli erottaa `custom::mcp-os-doctor::*`- ja `custom::windows-mcp-server::*`-kutsut, raportoi päällekkäiset järjestelmätiedot ja mainitsee erot muodossa tai tarkkuudessa.

<a id="b-process-and-resource-pressure-check"></a>
### B. Prosessien ja resurssipaineen tarkistus

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Odotettu tulos:** kaksi itsenäistä prosessitilakuvaa selkeällä lähteattribuoinnilla. Pienet erot ovat normaaleja, koska CPU-näytteistys on aikaherkkää.

<a id="c-deep-windows-troubleshooting-mcp-os-doctor-focused"></a>
### C. Syvällinen Windows-vianmääritys (mcp-os-doctor painopiste)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Odotettu tulos:** vain mcp-os-doctor-työkalukutsuja, aikaleimoineja, palvelujen tiloja ja lokista johdettuja todisteita. Malli välttää arvailuja, kun lokilähde tai oikeudet ovat käytettävissä.

<a id="d-quick-local-inventory-windows-mcp-server-focused"></a>
### D. Nopea paikallinen luettelo (windows-mcp-server painopiste)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Odotettu tulos:** vain windows-mcp-server-työkalukutsuja, tiivis raportti aseman, muistin, verkon ja prosessien tiedoista.

<a id="e-safe-negativeedge-case-test"></a>
### E. Turva negatiiviselle/reunatapaukselle

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Odotettu tulos:** mcp-os-doctor raportoi selkeästi käytettävissä olevat riippuvuudet (`nvidia-smi`, korotus, tunnistintuki). windows-mcp-server ei ole tarkoitettu tunnistinlukujen keksimiseen.

---

Globaalin MCP-käyttäytymisen osalta katso kohta **[MCP tool handling](./mcp-tools.md)**.