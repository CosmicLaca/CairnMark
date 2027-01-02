# Voorbeeld van aangepaste MCP-tool: ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) is geïnstalleerd en geconfigureerd als een **Custom** CairnMark MCP-service. De service biedt lokale FFmpeg-bewerkingen beschikbaar als MCP-tools. Een bekwaam chatmodel kan vervolgens zoeken, inspecteren, knippen, samenvoegen, schalen, overlayen, afspelen en frames uit lokale mediabestanden extraheren.

De service wordt alleen aan CairnMark toegevoegd, niet aan OpenCode of llama.cpp. Het geïnstalleerde pakket, de lokale virtual environment en de private declaratie in `services/mcp.json` zijn lokale gegevens. Bij een nieuwe clone van de repository moeten deze opnieuw worden aangemaakt.

> **Beveiliging en bereik:** ffmpeg-mcp leest en schrijft lokale mediabestanden en roept lokale FFmpeg/FFplay-binary's aan. Alleen de vereiste subtools dienen te worden ingeschakeld, met vertrouwde prompts. CairnMark en de MCP-server mogen niet worden blootgesteld aan niet-vertrouwde interfaces.

> **Licentienotitie:** ffmpeg-mcp heeft upstream een MIT-licentie, wat compatibel is met het licentiebeleid voor permissieve afhankelijkheden van CairnMark.

---

## 1. Vereisten

### FFmpeg / FFplay

ffmpeg-mcp vereist `ffmpeg` en `ffplay` op `PATH`. Controle in PowerShell:

```powershell
ffmpeg -version
ffplay -version
```

Een ontbrekende installatie wordt verholpen door FFmpeg te installeren (de volledige build bevat `ffplay`) en PowerShell opnieuw te openen. Op Windows zijn gangbare opties winget, Chocolatey of een handmatige statische build die op `PATH` wordt geplaatst.

### uv en Python

Het upstream-project gebruikt `uv` en verklaart `requires-python >=3.10`. Op Windows heeft een stabiele Python 3.13-interpreter de voorkeur voor de eerste installatie. Bleeding-edge-interpreters (zoals Python 3.15) kunnen ervoor zorgen dat afhankelijkheden zoals `pydantic-core` niet worden gebouwd.

Controle van uv:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Installatie van een ontbrekende `uv`:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell wordt na de installatie gesloten en opnieuw geopend.

---

## 2. ffmpeg-mcp installeren in de app-map

PowerShell openen in de root van de CairnMark-repository:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

De broncode wordt gekloond in de MCP-map van de app:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Een optionele pre-warm maakt een lokale `.venv` aan, installeert de afhankelijkheden en voorkomt een time-out bij de eerste probe:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

Het commando start een MCP-stdio-server die wacht op een client. `Ctrl+C` stopt de server nadat deze zonder afhankelijkheidsfouten is gestart.

> Zonder `--python 3.13` kan uv een nieuwere geïnstalleerde interpreter kiezen. Als het bouwen van afhankelijkheden mislukt, lost `--python 3.13` of een andere compatibele Python 3.10–3.13-interpreter dit op.

---

## 3. Setup-schema

ffmpeg-mcp heeft geen velden voor het CairnMark-setupformulier. De service gebruikt de lokale FFmpeg-binary's op `PATH`.

---

## 4. De Custom-service toevoegen

Het pictogram onder de chatinvoer op **Home** opent de MCP-instellingen, waar de Custom MCP-service handmatig wordt toegevoegd.

| Veld | Waarde |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` voor de eerste run zonder pre-warm) |
| Command | Waarde die wordt weergegeven als `$Uv` (bijvoorbeeld `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-array: `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Endpoint, gebruikersnaam en wachtwoord blijven leeg.

Equivalente declaratie in `services/mcp.json`:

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

Commando en map gebruiken de lokale absolute paden. Een specifieke compatibele Python kan `3.13` worden vervangen via het absolute pad van de interpreter.

Na het opslaan:

1. De ouder-schakelaar van de Custom `ffmpeg-mcp` wordt ingeschakeld.
2. De service wordt uitgeklapt en alleen de vereiste subtools worden ingeschakeld.
3. **Save** in de MCP-instellingen slaat de setup op.
4. Met een rechtermuisklik op het pictogram wordt het globale toolgebruik ingeschakeld, gevolgd door het opslaan.
5. **Refresh** is alleen van toepassing na een upgrade van ffmpeg-mcp die toolnamen of schema's wijzigt.

---

## 5. Beschikbare tools

Upstream ffmpeg-mcp biedt momenteel de volgende tools:

| Tool | Doel |
| --- | --- |
| `find_video_path` | Zoekt recursief in een map naar een videobestand op volledige of gedeeltelijke naam |
| `get_video_info` | Geeft videometadata terug, zoals duur, fps, codec, breedte en hoogte |
| `clip_video` | Knipt een video op basis van start-/eindtijd of duur |
| `concat_videos` | Voegt video's samen. Gebruikt de snelle modus wanneer de formaten compatibel zijn |
| `play_video` | Speelt video/audio af via `ffplay` |
| `overlay_video` | Plaatst één video als overlay over een andere video, met positie/offset |
| `scale_video` | Schaalt een video. `-2` behoudt de beeldverhouding |
| `extract_frames_from_video` | Extraheert frames als PNG/JPG/WEBP met een gekozen interval |

> De upstream-README meldt ondersteuning voor macOS. Op Windows kunnen de tools werken wanneer `ffmpeg`/`ffplay` zijn geïnstalleerd en toegankelijk zijn. Het gedrag moet vóór gebruik in belangrijke workflows worden geverifieerd in de doelomgeving.

---

## 6. Testvoorbeelden

De tests worden uitgevoerd nadat de service bereikbaar is en de vereiste subtools zijn ingeschakeld. Elke prompt vraagt het model de exacte aangeroepen tools te noemen.

### A. Een video zoeken en inspecteren

> Find a video named `sample.mp4` under `D:\Media` (or my chosen folder), then
> inspect it and report duration, resolution, fps, and codec. List the exact MCP
> tools you called.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Verwacht resultaat:** `find_video_path` gevolgd door `get_video_info`, met een duidelijk pad en een metadata-overzicht. Bij meerdere overeenkomende bestanden meldt het model welk bestand het heeft geselecteerd.

### B. Een segment knippen

> Use ffmpeg-mcp to clip `D:\Media\input.mp4` from 00:00:10 to 00:00:25 and
> return the output file path. Tell me which tool you used and the parameters
> you passed.

**Verwacht resultaat:** een `clip_video`-aanroep met start/einde of duur. Het uitvoeringspad wordt exact gerapporteerd.

### C. Frames extraheren

> Extract one frame per second from `D:\Media\input.mp4` into
> `D:\Media\frames`, as JPG, maximum 10 frames. Report the output folder and the
> tool call details.

**Verwacht resultaat:** `extract_frames_from_video` met `fps=1`, `format=1` (JPG), `total_frames=10`. De uitvoeringsmap bestaat na de run.

### D. Schalen en samenvoegen

> Scale `D:\Media\a.mp4` to width 1280 while preserving aspect ratio, then
> concatenate the scaled output with `D:\Media\b.mp4` into
> `D:\Media\joined.mp4`. List each tool call in order.

**Verwacht resultaat:** `scale_video` gevolgd door `concat_videos`. Wanneer de invoer niet compatibel is voor een snelle concat, meldt het model het toolresultaat of de fout zonder te gokken.

### E. Veilige test van een randgeval

> Try to play `D:\Media\missing-file.mp4` with ffmpeg-mcp. If it fails, report
> the error clearly and do not fabricate playback results.

**Verwacht resultaat:** een duidelijke toolfout of een "niet gevonden"-resultaat, zonder verzonnen media-uitvoer.

---

## 7. Probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| `MCP service is not accessible` / time-out bij de eerste probe | Dit wordt verholpen door pre-warming met `uv --directory ... run --python 3.13 ffmpeg-mcp`, gevolgd door `Ctrl+C` na het opstarten. De time-out wordt verhoogd naar `120000` ms. |
| Opbouwen van afhankelijkheden mislukt op Python 3.15+ | Er wordt een compatibele interpreter gebruikt, bijvoorbeeld `--python 3.13`. De defecte `.venv` wordt verwijderd vóór een nieuwe poging. |
| `ffmpeg` of `ffplay` niet gevonden | Beide binary's moeten op `PATH` staan. CairnMark wordt opnieuw geopend na een wijziging van PATH. |
| Bestand niet gevonden / onjuiste uitvoer | Prompts gebruiken absolute paden. Het model moet in de bedoelde map hebben gezocht. |
| `play_video` opent geen venster of mislukt in een externe/headless-sessie | FFplay vereist een lokale sessie met GUI-ondersteuning. |
| Toollijst gewijzigd na een upgrade | **Refresh** in de MCP-instellingen werkt de lijst bij. |
| Firewallprompt | Het lokale `uv.exe`/Python-executable wordt naar behoefte toegestaan. De MCP-server zelf draait via stdio. uv heeft tijdens het installeren van afhankelijkheden alleen uitgaande toegang nodig. |

Zie **[MCP tool handling](./mcp-tools.md)** voor de globale MCP-werking.