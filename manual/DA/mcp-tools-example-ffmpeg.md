# Eksempel på brugerdefineret MCP-værktøj: ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) er installeret og konfigureret som en **brugerdefineret** CairnMark MCP-tjeneste. Tjenesten gør lokale FFmpeg-handlinger tilgængelige som MCP-værktøjer. En kapabel chatmodel kan derefter søge, inspicere, klippe, konkatenere, skalere, lægge ovenpå, afspille og extrahere frames fra lokale mediefiler.

Tjenesten tilføjes kun til CairnMark, ikke til OpenCode eller llama.cpp. Den installerede pakke, det lokale virtuelle miljø og den private `services/mcp.json`-erklæring er lokale data. En frisk kloning af repositoryet kræver, at de genoprettes.

> **Sikkerhed og anvendelsesområde:** ffmpeg-mcp læser og skriver lokale mediefiler og kalder lokale FFmpeg/FFplay-binærfiler. Kun de nødvendige underværktøjer bør aktiveres, med betroede prompts. CairnMark og MCP-serveren må ikke være tilgængelige på upålidelige grænseflader.

> **Bemærkning om licens:** ffmpeg-mcp har MIT-licens opstrøms, hvilket er kompatibelt med CairnMarks politik for afhængigheder med tilladende licenser.

---

## 1. Forudsætninger

### FFmpeg / FFplay

ffmpeg-mcp kræver `ffmpeg` og `ffplay` på `PATH`. PowerShell-tjek:

```powershell
ffmpeg -version
ffplay -version
```

En manglende installation afhjælpes ved at installere FFmpeg (den fulde build indeholder `ffplay`) og genåbne PowerShell. På Windows er almindelige muligheder winget, Chocolatey eller en manuel statisk build placeret på `PATH`.

### uv og Python

Det opstrøms projekt bruger `uv` og deklarerer `requires-python >=3.10`. På Windows anbefales en stabil Python 3.13-interpreter til den første installation. Bleeding-edge-interpretere (for eksempel Python 3.15) kan mislykkes med at bygge afhængigheder som `pydantic-core`.

uv-tjek:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Installation af en manglende `uv`:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell lukkes og genåbnes efter installationen.

---

## 2. Installation af ffmpeg-mcp i mappen i appen

PowerShell åbnes i roden af CairnMark-repositoryet:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Kilden klones til MCP-mappen i appen:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

En valgfri forvarmning opretter et lokalt `.venv`, installerer afhængighederne og undgår en timeout ved det første sonderingskald:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

Kommandoen starter en MCP stdio-server, der venter på en klient. `Ctrl+C` stopper den, efter at den er startet uden fejl i afhængighederne.

> Uden `--python 3.13` kan uv vælge en nyere installerede interpreter. Når afhængigheder ikke kan bygges, løses det med `--python 3.13` eller en anden kompatibel Python 3.10–3.13-interpreter.

---

## 3. Opsætningsskema

ffmpeg-mcp har ingen felter i CairnMarks opsætningsformular. Den bruger de lokale FFmpeg-binærfiler fra `PATH`.

---

## 4. Tilføjelse af den brugerdefinerede tjeneste

Værktøjsikonet under chatinputtet på **Home** åbner MCP-indstillingerne, hvor den brugerdefinerede MCP-tjeneste tilføjes manuelt.

| Felt | Værdi |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` ved den første kørsel uden forvarmning) |
| Command | Den værdi, der skrives ud som `$Uv` (for eksempel `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON-array: `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Endpoint, brugernavn og adgangskode forbliver tomme.

Tilsvarende erklæring i `services/mcp.json`:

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

Kommando og mappe bruger de lokale absolute stier. En dedikeret kompatibel Python kan erstatte `3.13` gennem den absolute sti til dens interpreter.

Efter lagring:

1. Hovedkontakten for den brugerdefinerede `ffmpeg-mcp` aktiveres.
2. Tjenesten udvides, og kun de nødvendige underværktøjer aktiveres.
3. **Save** i MCP-indstillingerne gemmer opsætningen.
4. Et højreklik på værktøjsikonet aktiverer global værktøjsbrug, efterfulgt af en lagring.
5. **Refresh** anvendes kun efter en opgradering af ffmpeg-mcp, der ændrer værktøjsnavne eller skemaer.

---

## 5. Tilgængelige værktøjer

Det opstrøms ffmpeg-mcp gør i øjeblikket følgende værktøjer tilgængelige:

| Værktøj | Formål |
| --- | --- |
| `find_video_path` | Søger rekursivt i en mappe efter en videofil ved fuld eller delvis navn |
| `get_video_info` | Returnerer videometadata som varighed, fps, codec, bredde og højde |
| `clip_video` | Klipper en video efter start-/sluttidspunkt eller varighed |
| `concat_videos` | Konkaterer videoer. Bruger hurtig tilstand, når formaterne er kompatible |
| `play_video` | Afspiller video via `ffplay` |
| `overlay_video` | Lægger en video ovenpå en anden med position/forskydning |
| `scale_video` | Skalerer en video. `-2` bevarer sideforholdet |
| `extract_frames_from_video` | Extraherer frames som PNG/JPG/WEBP med et valgt interval |

> README-filen opstrøms bemærker understøttelse af macOS. På Windows kan værktøjerne fungere, når `ffmpeg`/`ffplay` er installeret og tilgængelige. Adfærdigheden skal verificeres i målmiljøet før brug i vigtige arbejdsgange.

---

## 6. Testeksempler

Testerne udføres, efter at tjenesten kan nås, og de nødvendige underværktøjer er aktiveret. Hver prompt beder modellen om at navngive de præcise værktøjer, den har kaldt.

### A. Find og undersøg en video

> Find en video med navnet `sample.mp4` under `D:\Media` (eller den mappe, jeg har valgt),
> undersøg den derefter, og opgiv varighed, opløsning, fps og codec. Angiv de
> præcise MCP-værktøjer, du kaldte.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Forventet resultat:** `find_video_path` efterfulgt af `get_video_info`, med en tydelig sti og en oversigt over metadatas. Ved flere matchende filer oplyser modellen, hvilken den har valgt.

### B. Klip et segment

> Brug ffmpeg-mcp til at klippe `D:\Media\input.mp4` fra 00:00:10 til 00:00:25, og
> opgiv stien til filen. Angiv hvilket værktøj, du har brugt, og de parametre,
> du har sendt.

**Forventet resultat:** et `clip_video`-kald med start-/sluttidspunkt eller varighed. Outputstien oplyses præcist.

### C. Extraher frames

> Extraher én frame pr. sekund fra `D:\Media\input.mp4` til
> `D:\Media\frames`, som JPG, højst 10 frames. Opgiv outputmappen og
> detaljerne om værktøjskaldet.

**Forventet resultat:** `extract_frames_from_video` med `fps=1`, `format=1` (JPG), `total_frames=10`. Outputmappen findes efter kørslen.

### D. Skaler og konkatenér

> Skaler `D:\Media\a.mp4` til bredden 1280, mens sideforholdet bevares, og
> konkatenér derefter det skalerede output med `D:\Media\b.mp4` til
> `D:\Media\joined.mp4`. Angiv hvert værktøjskald i rækkefølge.

**Forventet resultat:** `scale_video` efterfulgt af `concat_videos`. Når inputene ikke er kompatible til hurtig konkatenering, oplyser modellen værktøjsresultatet eller fejlen uden at gætte.

### E. Sikker test afkantstilfælde

> Prøv at afspille `D:\Media\missing-file.mp4` med ffmpeg-mcp. Hvis det mislykkes, skal
> fejlen oplyses tydeligt, og der må ikke findes på afspilningsresultater.

**Forventet resultat:** en tydelig værktøjsfejl eller et not-found-resultat uden påfundne medieoutput.

---

## 7. Fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| `MCP service is not accessible` / timeout ved første sondering | Løses ved forvarmning med `uv --directory ... run --python 3.13 ffmpeg-mcp`, efterfulgt af `Ctrl+C` efter opstart. Timeoutpen øges til `120000` ms. |
| Byg af afhængighed mislykkes på Python 3.15+ | Der bruges en kompatibel interpreter, f.eks. `--python 3.13`. Det defekte `.venv` slettes før et nyt forsøg. |
| `ffmpeg` eller `ffplay` ikke fundet | Begge binærfiler skal være på `PATH`. CairnMark genåbnes efter en ændring af PATH. |
| Fil ikke fundet / forkert output | Prompts bruger absolute stier. Modellen skal have søgt i den tilsigtede mappe. |
| `play_video` åbner intet vindue eller mislykkes i en fjern-/headless-session | FFplay kræver en lokal session med GUI-mulighed. |
| Værktøjslisten ændrede sig efter en opgradering | **Refresh** i MCP-indstillingerne opdaterer listen. |
| Firewall-prompt | Den lokale `uv.exe`/Python-kørbare fil tillades efter behov. Selve MCP-serveren kører over stdio. uv kræver udgående adgang kun under installation af afhængigheder. |

Der henvises til **[MCP tool handling](./mcp-tools.md)** for global MCP-adfærd.