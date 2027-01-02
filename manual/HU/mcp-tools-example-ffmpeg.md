# Egyéni MCP-eszköz példája: ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | 

---

A [ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) **Custom** (egyedi) MCP-ként van telepítve és konfigurálva a CairnMarkban. Helyi FFmpeg-műveleteket tesz MCP-eszközként elérhetővé. A chat modell ezt követően képes a helyi médiafájlok keresésére, vizsgálatára, vágására, fűzésére, átméretezésére, fedésére, lejátszására és képkivágására.

A szolgáltatás csak a CairnMarkhoz van hozzáadva, nem az OpenCode-hoz vagy a llama.cpp-hez. A telepített csomag, a helyi virtuális környezet és a privát `services/mcp.json` deklaráció helyi adat. A repozitórium friss klónozása esetén ezek újrakészítése szükséges.

> **Biztonság és hatókör:** az ffmpeg-mcp helyi médiafájlokat olvas és ír, valamint helyi FFmpeg/FFplay binárisokat hív meg. Csak a szükséges alműködések engedélyezendők, megbízható promptokkal. A CairnMark és az MCP-kiszolgáló nem tehető ki nem megbízható interfészeknek.

> **Licencjegyzet:** az ffmpeg-mcp a felső szinten MIT licenc alatt áll, ami összhangban van a CairnMark engedékeny licencű függőségre vonatkozó politikájával.

---

## 1. Előfeltételek

### FFmpeg / FFplay

Az ffmpeg-mcp-nak `ffmpeg` és `ffplay` szükséges a `PATH`-on. Ellenőrzés PowerShellben:

```powershell
ffmpeg -version
ffplay -version
```

Hiányzó telepítés esetén az FFmpeg telepítése (a teljes build tartalmazza az `ffplay`-t) és a PowerShell újranyitása oldja meg a problémát. Windows-on a gyakori lehetőségek a winget, a Chocolatey, vagy a `PATH`-ra helyezett kézi statikus build.

### uv és Python

A felső szintű projekt `uv`-t használ, és `requires-python >=3.10`-t határoz meg. Windows-on az első telepítéshez stabil Python 3.13 interpreter ajánlott. A legfrissebb interpreterek (például Python 3.15) nem tudják felépíteni a függőségeket, mint például a `pydantic-core`.

uv ellenőrzése:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Hiányzó `uv` telepítése:

```powershell
winget install --id=astral-sh.uv -e
```

A telepítés után a PowerShell becsukásra és újranyitásra kerül.

---

## 2. Az ffmpeg-mcp telepítése az alkalmazáson belüli mappába

A PowerShell a CairnMark repozitórium gyökerében nyílik meg:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

A forráskódot az alkalmazáson belüli MCP-mappába klónozzák:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Egy opcionális előmelegítés lokális `.venv`-et hoz létre, telepíti a függőségeket, és elkerüli az első próbálkozás időtúllépését:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

A parancs egy MCP stdio kiszolgálót indít, amely kliensre vár. `Ctrl+C`-vel leállítható, miután függőségbeli hiba nélkül elindult.

> A `--python 3.13` hiányában az uv újabb, telepített interpretert választhat. Ha a függőségek felépítése hibára fut, a `--python 3.13` vagy egy másik kompatibilis Python 3.10–3.13 interpreter megoldja.

---

## 3. Setup schema

Az ffmpeg-mcp-nak nincs CairnMark setup-form mezője. A `PATH`-on elérhető helyi FFmpeg binárisokat használja.

---

## 4. Az Custom szolgáltatás hozzáadása

Az eszközikon a chat input alatt a **Home** oldalon nyitja meg az MCP beállításokat, ahol a Custom MCP szolgáltatás manuálisan adható hozzá.

| Mező | Érték |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` az első futáshoz előmelegítés nélkül) |
| Command | A `$Uv`-ként kiírt érték (például `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON tömb: `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Az Endpoint, username és password üresen marad.

Ekvivalens `services/mcp.json` deklaráció:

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

A Command és a directory a helyi abszolút utakat használja. Egy dedikált kompatibilis Python esetén a `3.13` helyettesíthető az interpreter abszolút útjával.

A mentés után:

1. A Custom `ffmpeg-mcp` szülőkapcsoló engedélyezve van.
2. A szolgáltatás kibontva, és csak a szükséges alműködések engedélyezve.
3. A **Save** az MCP beállításokban elmenti a setupot.
4. Az eszközikon jobb klikkje engedélyezi a globális eszközhasználatot, ezt mentés követi.
5. A **Refresh** csak ffmpeg-mcp frissítése után alkalmazandó, ha az eszköznevek vagy sémák változtak.

---

## 5. Elérhető eszközök

A felső szintű ffmpeg-mcp jelenleg ezeket az eszközöket biztosítja:

| Eszköz | Cél |
| --- | --- |
| `find_video_path` | Rekurzívan keres egy könyvtárban videófájlt teljes vagy részleges név alapján |
| `get_video_info` | Videó metaadatokat ad vissza, mint időtartam, fps, codec, szélesség, magasság |
| `clip_video` | Videót vág kezdő/vég idő vagy időtartam alapján |
| `concat_videos` | Videókat fűz össze. Gyors módot használ, ha a formátumok kompatibilisek |
| `play_video` | Videót/audio-t játszik le az `ffplay`-on keresztül |
| `overlay_video` | Egy videót egy másikra helyez pozíció/eltolás alapján |
| `scale_video` | Videót méretez. A `-2` megőrzi az aspect arányt |
| `extract_frames_from_video` | Képkockákat nyer ki PNG/JPG/WEBP formátumban kiválasztott időközönként |

> A felső szintű README megjegyzi a macOS támogatást. Windows-on az eszközök működhetnek, ha az `ffmpeg`/`ffplay` telepítve és elérhető. A viselkedést a célkörnyezetben ellenőrizni szükséges a fontos munkafolyamatokba való felhasználás előtt.

---

## 6. Tesztpéldák

A tesztek akkor alkalmazhatók, ha a szolgáltatás elérhető és a szükséges alműködések engedélyezve vannak. Minden prompt arra kéri a modellt, hogy nevezze meg az exacten hívott eszközöket.

### A. Videó keresése és vizsgálata

> Find a video named `sample.mp4` under `D:\Media` (or my chosen folder), then
> inspect it and report duration, resolution, fps, and codec. List the exact MCP
> tools you called.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Várt eredmény:** `find_video_path`, followed by `get_video_info`, with a clear path and metadata summary. Több egyező fájlnál a modell jelenti, hogy melyiket választotta.

### B. Szegmens vágása

> Use ffmpeg-mcp to clip `D:\Media\input.mp4` from 00:00:10 to 00:00:25 and
> return the output file path. Tell me which tool you used and the parameters
> you passed.

**Várt eredmény:** `clip_video` hívás start/end vagy duration paraméterekkel. A kimeneti út pontosan megadott.

### C. Képkockák kinyerése

> Extract one frame per second from `D:\Media\input.mp4` into
> `D:\Media\frames`, as JPG, maximum 10 frames. Report the output folder and the
> tool call details.

**Várt eredmény:** `extract_frames_from_video` a `fps=1`, `format=1` (JPG), `total_frames=10` paraméterekkel. A kimeneti mappa a futás után létezik.

### D. Átméretezés és fűzés

> Scale `D:\Media\a.mp4` to width 1280 while preserving aspect ratio, then
> concatenate the scaled output with `D:\Media\b.mp4` into
> `D:\Media\joined.mp4`. List each tool call in order.

**Várt eredmény:** `scale_video`, followed by `concat_videos`. Ha a bemenetek nem kompatibilisek a gyors fűzéshez, a modell jelenti az eszköz eredményét vagy hibáját találgatás nélkül.

### E. Biztonságos edge-case teszt

> Try to play `D:\Media\missing-file.mp4` with ffmpeg-mcp. If it fails, report
> the error clearly and do not fabricate playback results.

**Várt eredmény:** egyértelmű eszközhiba vagy not-found eredmény, kitalált média kimenet nélkül.

---

## 7. Hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| `MCP service is not accessible` / első próbálkozás időtúllépés | Előmelegítés a `uv --directory ... run --python 3.13 ffmpeg-mcp` paranccsal, followed by `Ctrl+C` after startup, resolves it. Az időtúllépés `120000` ms-ra növelve. |
| Dependency build fails on Python 3.15+ | Kompatibilis interpreter használata, pl. `--python 3.13`. A hibás `.venv` eltávolítandó újrapróbálkozás előtt. |
| `ffmpeg` or `ffplay` not found | Mindkét binárisnak a `PATH`-on kell lennie. A CairnMark újranyitása PATH-változtatás után. |
| File not found / wrong output | A promptok abszolút utakat használnak. A modellnek a szándékozott könyvtárban kellett keresnie. |
| `play_video` opens no window or fails on a remote/headless session | Az FFplay helyi, GUI-képes munkamenetet igényel. |
| Tool list changed after an upgrade | A **Refresh** az MCP beállításokban frissíti a listát. |
| Firewall prompt | A helyi `uv.exe`/Python executable engedélyezve, amennyiben szükséges. Az MCP-kiszolgáló maga stdio felett fut. Az uv-nak csak a függőségek telepítése alatt van szüksége kimenő hozzáférésre. |

A globális MCP viselkedéshez ld. **[MCP tool handling](./mcp-tools.md)**.