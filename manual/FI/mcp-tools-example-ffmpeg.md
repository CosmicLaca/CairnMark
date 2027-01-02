<a id="custom-mcp-tool-example-ffmpeg-mcp"></a>
# Muokattu MCP-työkalu: ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) on asennettu ja määritetty **Custom** (mukautetuksi) CairnMark MCP-palveluksi. Se tarjoaa paikalliset FFmpeg-toiminnot MCP-työkaluina. Puhuva malli voi sen jälkeen hakea, tarkastella, leikata, yhdistää, skaalata, asettaa päällekkäin, toistaa ja poimia ruutuja paikallisista mediatiedostoista.

Palvelu lisätään vain CairnMarkiin, ei OpenCodeen tai llama.cpp:hen. Asennettu paketti, paikallinen virtuaaliympäristö ja yksityiskohtainen `services/mcp.json` -määritys ovat paikallisia tietoja. Uusi klooni repositoriosta edellyttää niiden luomista uudelleen.

> **Turvallisuus ja laajuus:** ffmpeg-mcp lukee ja kirjoittaa paikallisia mediatiedostoja ja kutsuu paikallisia FFmpeg/FFplay-suoritettavia tiedostoja. Vain tarvittavat alatyökalut tulisi ottaa käyttöön, ja luotettavia kehotteita tulisi käyttää. CairnMarkia ja MCP-palvelinta ei saa altistaa epäluotettaville rajapinoille.

> **Huomautus lisenssistä:** ffmpeg-mcp on ylävirrassa MIT-lisenssillä, mikä on yhteensopiva CairnMarkin sallivan lisenssiryhmän riippuvuuskäytännön kanssa.

---

## 1. Edellytykset

### FFmpeg / FFplay

ffmpeg-mcp edellyttää, että `ffmpeg` ja `ffplay` ovat `PATH`-hakemistossa. Tarkistus PowerShellissa:

```powershell
ffmpeg -version
ffplay -version
```

Puuttuva asennus korvataan asentamalla FFmpeg (täysi paketti sisältää `ffplay`) ja avaamalla PowerShell uudelleen. Windowsissa yleisiä vaihtoehtoja ovat winget, Chocolatey tai manuaalisesti `PATH`-hakemistoon sijoitettu staattinen build.

### uv ja Python

Ylävirran projekti käyttää `uv`-työkalua ja määrittelee `requires-python >=3.10`. Windowsissa ensimmäiseen asennukseen suositellaan vakiintunutta Python 3.13 -tulkinta. Aivan uusimmat tulkinnat (esimerkiksi Python 3.15) voivat epäonnistua riippuvuuksien, kuten `pydantic-core`, kääntämisessä.

uv-tarkistus:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Puuttuvan `uv`:n asennus:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell suljetaan ja avataan uudelleen asennuksen jälkeen.

---

## 2. ffmpeg-mcp:n asennus sovelluksen hakemistoon

PowerShell avataan CairnMark-repositorion juureen:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Lähdekoodi klooniin sovelluksen MCP-hakemistoon:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Valinnainen esilämmitys luo paikallisen `.venv`-ympäristön, asentaa riippuvuudet ja välttää aikakatkaisun ensimmäisessä yhteydenotossa:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

Komento käynnistää MCP stdio -palvelimen, joka odottaa asiakasyhteyttä. `Ctrl+C` pysäyttää sen, jos käynnistys onnistui ilman riippuvuusvirheitä.

> Ilman option `--python 3.13` uv voi valita uudemman asennetun tulkin. Kun riippuvuuksien kääntäminen epäonnistuu, `--python 3.13` tai jokin muu yhteensopiva Python 3.10–3.13 -tulkinta korjaa tilanteen.

---

## 3. Asennuskaavio

ffmpeg-mcp:ssä ei ole CairnMarkin asennuskaavion kenttiä. Se käyttää `PATH`-hakemistosta löytyviä paikallisia FFmpeg-suoritettavia tiedostoja.

---

## 4. Custom-palvelun lisääminen

Työkalukuvake chat-syöttökentän alapuolella (**Home** (Etusivu)) avaa MCP-asetukset, joissa Custom MCP -palvelu lisätään manuaalisesti.

| Kenttä | Arvo |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` ensimmäiselle ajolle ilman esilämmitystä) |
| Command | Arvo, joka tulostetaan `$Uv`-komentona (esimerkiksi `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-taulukko: `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Endpoint, username ja password pysyvät tyhjinä.

Vastaava `services/mcp.json` -määritys:

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp",
    "run",
    "--python",
    "3.13",
    "ffmpeg-mcp"
  ],
  "timeout_ms": 60000
}
```

Komento ja hakemisto käyttävät paikallisia absoluuttisia polkuja. Yhteensopiva Python tulkinta voidaan asettaa `3.13`:n tilalle sen absoluuttisen polun kautta.

Tallennuksen jälkeen:

1. Custom `ffmpeg-mcp` -palvelun ylätila otetaan käyttöön.
2. Palvelu laajennetaan ja vain tarvittavat alatyökalut otetaan käyttöön.
3. **Save** (Tallenna) MCP-asetuksissa tallentaa asetukset.
4. Oikea klikkaus työkalukuvaketta vasten ottaa työkalun globaaliin käyttöön, minkä jälkeen tallennetaan.
5. **Refresh** (Päivitä) otetaan käyttöön vasta ffmpeg-mcp:n päivityksen jälkeen, joka muuttaa työkalujen nimiä tai skeemoja.

---

## 5. Käytettävissä olevat työkalut

Ylävirran ffmpeg-mcp tarjoaa tällä hetkellä seuraavat työkalut:

| Työkalu | Tarkoitus |
| --- | --- |
| `find_video_path` | Etsii rekursiivisesti hakemistosta videosivun kokonaisen tai osittaisen nimen perusteella |
| `get_video_info` | Palauttaa videosivun metatietoja, kuten keston, fps:n, koodekin, leveyden ja korkeuden |
| `clip_video` | Leikkaa videosivun alku-/loppiajan tai keston mukaan |
| `concat_videos` | Yhdistää videosivuja. Käyttää nopeaa tilaa, kun formaatit ovat yhteensopivia |
| `play_video` | Toistaa video-/äänen `ffplay`:n avulla |
| `overlay_video` | Asettaa yhden videosivun toisen päälle sijainti-/siirtymäarvoilla |
| `scale_video` | Skaalaa videosivun. `-2` säilyttää kuvasuhteen |
| `extract_frames_from_video` | Poimii ruutuja PNG/JPG/WEBP-muodossa valitulla aikavälillä |

> Ylävirran README mainitsee macOS-tuen. Windowsissa työkalut voivat toimia, kun `ffmpeg`/`ffplay` on asennettu ja saatavilla. Toimintaa on tarkistettava kohdeympäristössä ennen käyttöä tärkeissä työvuoissa.

---

## 6. Testiesimerkit

Testit suoritetaan sen jälkeen, kun palvelu on tavoitettavissa ja tarvittavat alatyökalut on otettu käyttöön. Kussakin kehotteessa pyydetään mallia nimeämään tarkasti kutsumansa työkalut.

### A. Etsi ja tarkastele videosivua

> Find a video named `sample.mp4` under `D:\Media` (or my chosen folder), then
> inspect it and report duration, resolution, fps, and codec. List the exact MCP
> tools you called.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Odotettu tulos:** `find_video_path` ja sitä seuraava `get_video_info`, selkeä polku ja metatiedot. Useiden osumien tapauksessa malli ilmoittaa, minkä tiedoston se valitsi.

### B. Leikkaa jakso

> Use ffmpeg-mcp to clip `D:\Media\input.mp4` from 00:00:10 to 00:00:25 and
> return the output file path. Tell me which tool you used and the parameters
> you passed.

**Odotettu tulos:** `clip_video`-kutsu alku-/loppiajalla tai keston mukaan. Tulosteen polku ilmoitetaan tarkasti.

### C. Poimi ruutuja

> Extract one frame per second from `D:\Media\input.mp4` into
> `D:\Media\frames`, as JPG, maximum 10 frames. Report the output folder and the
> tool call details.

**Odotettu tulos:** `extract_frames_from_video` parametreilla `fps=1`, `format=1` (JPG), `total_frames=10`. Tulostuskansio on olemassa ajon jälkeen.

### D. Skaalaa ja yhdistä

> Scale `D:\Media\a.mp4` to width 1280 while preserving aspect ratio, then
> concatenate the scaled output with `D:\Media\b.mp4` into
> `D:\Media\joined.mp4`. List each tool call in order.

**Odotettu tulos:** `scale_video` ja sitä seuraava `concat_videos`. Kun syötteet eivät ole yhteensopivia nopeaa yhdistämistä varten, malli ilmoittaa työkalun tuloksen tai virheen arvaamatta.

### E. Turvallinen reunatapaus

> Try to play `D:\Media\missing-file.mp4` with ffmpeg-mcp. If it fails, report
> the error clearly and do not fabricate playback results.

**Odotettu tulos:** Selkeä työkaluvirhe tai ei-loidetut tulos, ilman keksittyjä mediatuloksia.

---

## 7. Vianhaku

| Ongelma | Syy ja korjaus |
| --- | --- |
| `MCP service is not accessible` / ensimmäisen yhteydenoton aikakatkaisu | Esilämmitys komennolla `uv --directory ... run --python 3.13 ffmpeg-mcp`, minkä jälkeen `Ctrl+C` käynnistyksen jälkeen korjaa tilanteen. Aikakatkaisua on kasvatettu arvoon `120000` ms. |
| Riippuvuuden kääntäminen epäonnistuu Python 3.15+:lla | Käytetään yhteensopivaa tulkintaa, esim. `--python 3.13`. Rikkinäinen `.venv` poistetaan ennen uudelleenyritystä. |
| `ffmpeg` tai `ffplay` ei löydy | Molempien suoritettavien tiedostojen on oltava `PATH`-hakemistossa. CairnMark avataan uudelleen PATH-muutoksen jälkeen. |
| Tiedostoa ei löydy / väärä tuloste | Kehotteissa käytetään absoluuttisia polkuja. Mallin on haettava tarkoitettua hakemistoa. |
| `play_video` ei avaa ikkunaa tai epäonnistuu etä-/päättömässä istunnossa | FFplay edellyttää paikallista GUI-istuntoa. |
| Työkaluluettelo muuttui päivityksen jälkeen | **Refresh** (Päivitä) MCP-asetuksissa päivittää luettelon. |
| Palomuurikehotteet | Paikallinen `uv.exe`/Python-suoritettava tiedosto sallitaan tarpeen mukaan. MCP-palvelin itsessään toimii stdio-yhteyden yli. uv tarvitsee ulosmenoyhteyden vain riippuvuuksien asennuksen aikana. |

Globaalista MCP-käyttäytymisestä katso **[MCP-työkalujen käsittely](./mcp-tools.md)**.