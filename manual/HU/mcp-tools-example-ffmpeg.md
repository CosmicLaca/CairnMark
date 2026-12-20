# Egyedi MCP eszköz példa: ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez a útmutató a [ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) telepítését és
konfigurálását írja le **Custom** (egyedi) CairnMark MCP-ként. Helyi FFmpeg-műveleteket tesz
elérhetővé MCP-eszközökön keresztül, így egy alkalmas chat modell keresni, vizsgálni, vágni,
fűzni, méretezni, felülrakni, lejátszani és kereteket kinyerni a helyi médiafájlokból.

Ez egy Custom CairnMark szolgáltatás. A beállítások nem adják hozzá OpenCode-hoz
vagy llama.cpp-hoz. A beállítási sémát el lehet kötelezni a repóban, de a
telepített csomag, a helyi virtuális környezet, a privát `services/mcp.json`
deklaráció és az `instance/tools.db` bejegyzések helyi adatok, amelyeket
friss klónozást követően újra kell hozni.

> **Biztonság és hatókör:** az ffmpeg-mcp olvasni és írni a helyi médiafájlokba,
> valamint helyi FFmpeg/FFplay binárisokat futtatni. Csak a szükséges alműködőket engedélyezd,
> megbízható promptokkal használd, és ne tegye CairnMarkot vagy az MCP szervert
> nem megbízható interfészekhez hozzáférhetővé.

> **Licencjegyzet:** az ffmpeg-mcp fent MIT licencelt, ami kompatibilis
> a CairnMark által preferált engedékeny licencű függőségi politikával.

---

## 1. Előfeltételek

### FFmpeg / FFplay

Az ffmpeg-mcp-nek szüksége van arra, hogy az `ffmpeg` és `ffplay` legyen telepítve és
elérhető a `PATH`-on.

Ellenőrzés PowerShellben:

```powershell
ffmpeg -version
ffplay -version
```

Ha hiányoznak, telepítsd az FFmpeg-et (teljes build ajánlott, tartalmazza az `ffplay`-t),
és nyisd meg újra a PowerShellt. Windows-on gyakori lehetőségek a winget, a Chocolatey,
vagy egy kézzel telepített statikus build a `PATH`-on.

### uv és Python

A fenti projekt `uv`-t használ, és `requires-python >=3.10`-t ad meg.
Windows-on az első telepítéshez stabil Python 3.13 interpretert válassz;
a legfrissebb interpreterek (például Python 3.15) hibával fordulhatnak elő
a `pydantic-core` gibi függőségek buildelésekor.

uv ellenőrzése:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Ha `uv` hiányzik:

```powershell
winget install --id=astral-sh.uv -e
```

A telepítés után zárd be és nyisd meg újra a PowerShellt.

---

## 2. Az ffmpeg-mcp telepítése az alkalmazáson belüli mappába

Nyisd meg a PowerShellt a CairnMark repó gyökerében:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Klónozd a forrást az alkalmazáson belüli MCP mappába:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Opcionális előmelegítés (ajánlott, elkerüli az első próba időtúllépését). Ez létrehoz egy
helyi `.venv`-t és telepíti a függőségeket:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

A parancs elindít egy MCP stdio szervert, és vár egy kliensre. Miután hibamentesen elindult,
nyomd meg a `Ctrl+C`-t.

> Ha elhagyod a `--python 3.13` opciót, az uv újabb, telepített interpretert választhat.
> Ha a függőségek buildelése hibával jár, futtasd újra `--python 3.13`-mal, vagy egy másik,
> kompatibilis Python 3.10–3.13 interpreterrel.

---

## 3. Beállítási séma

A kötelezett séma a `static/tool-setup-ffmpeg-mcp.json`. Ez üres (`{}`),
mivel az ffmpeg-mcp-nek nincsenek CairnMark beállítási űrlap mezői; a `PATH`-on
elérhető helyi FFmpeg binárisokat használja.

---

## 4. A Custom szolgáltatás hozzáadása

Nyisd meg a **Home**-t, válaszd a chat beviteli mező alatti eszköz ikont,
és add hozzá/konfiguráld manuálisan a Custom MCP szolgáltatást.

| Mező | Érték |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (első futáskor, ha nincs előmelegítve, `120000`) |
| Command | Az `$Uv` által kiírt érték (például `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | JSON tömb: `["--directory","E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Hagyd üresen a végpontot, a felhasználónevet és a jelszót.

Ekvivalens `services/mcp.json` deklaráció:

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "E:\\!Works\\AI\\!Applications\\ClairnMark\\mcp_tools\\ffmpeg-mcp",
    "run",
    "--python",
    "3.13",
    "ffmpeg-mcp"
  ],
  "timeout_ms": 60000
}
```

Állítsd a parancsot és a könyvtárat a saját helyi abszolút útvonalaidra. Ha van
dedikált, kompatibilis Python-útvonal, a `3.13` helyett megadhatod az adott
interpreter abszolút útvonalát is.

A mentés után:

1. Engedélyezd a Custom `ffmpeg-mcp` főkapcsolót.
2. Bontsd ki, és csak a szükséges alműködőket engedélyezd.
3. Válaszd a **Save** gombot az MCP beállításokban.
4. Kattints jobb gombbal az eszköz ikonjára, engedélyezd a globális eszközhasználatot, és mentsd.
5. A **Refresh** gombot csak az ffmpeg-mcp frissítése után használd, ha a frissítés
   megváltoztatja az eszközneveket vagy a sémákat.

---

## 5. Elérhető eszközök

A fenti ffmpeg-mcp jelenleg ezeket az eszközöket biztosítja:

| Eszköz | Cél |
| --- | --- |
| `find_video_path` | Rekurzív keresés egy könyvtárban videófájl után teljes vagy részleges név alapján |
| `get_video_info` | Videó metaadatok visszaadása, mint időtartam, fps, kodek, szélesség, magasság |
| `clip_video` | Vágás kezdő/záró idő vagy időtartam alapján |
| `concat_videos` | Videók fűzése; gyors módot használhat, ha a formátumok kompatibilisek |
| `play_video` | Videó/hang lejátszása `ffplay`-pal |
| `overlay_video` | Egy videó felülrakása másikra pozíció/eltolás alapján |
| `scale_video` | Videó méretezése; `-2` megőrizheti az aspect arányt |
| `extract_frames_from_video` | Keretek kinyerése PNG/JPG/WEBP formátumban kiválasztott időközönként |

> A fenti README megjegyzi a macOS támogatást. Windows-on az eszközök akkor is
> működhetnek, ha az `ffmpeg`/`ffplay` telepítve és elérhető, de ellenőrizd a
> viselkedést a saját környezetben, mielőtt fontos munkafolyamatokban támaszkodnál rá.

---

## 6. Tesztpéldák

Ezeket akkor használd, amikor a szolgáltatás elérhető, és a szükséges alműködők engedélyezve lettek.
Kérd a modellt, hogy nevezze meg pontosan, mely eszközöket hívta.

### A. Videó keresése és vizsgálata

> Find a video named `sample.mp4` under `D:\Media` (or my chosen folder), then
> inspect it and report duration, resolution, fps, and codec. List the exact MCP
> tools you called.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Várt eredmény:** `find_video_path`, majd `get_video_info`, egyértelmű útvonallal
és metaadat-összefoglalóval. Ha több fájl is illeszkedik, a modellnek jeleznie kell,
hogy melyiket választotta.

### B. Szakasz vágása

> Use ffmpeg-mcp to clip `D:\Media\input.mp4` from 00:00:10 to 00:00:25 and
> return the output file path. Tell me which tool you used and the parameters
> you passed.

**Várt eredmény:** `clip_video` hívás kezdő/záró idővel vagy időtartammal;
a visszatért kimeneti útvonalat pontosan jelezze.

### C. Képkockák kinyerése

> Extract one frame per second from `D:\Media\input.mp4` into
> `D:\Media\frames`, as JPG, maximum 10 frames. Report the output folder and the
> tool call details.

**Várt eredmény:** `extract_frames_from_video` a `fps=1`, `format=1` (JPG),
`total_frames=10` paraméterekkel. A futás után ellenőrizd, hogy a kimeneti mappa létezik.

### D. Átméretezés és összefűzés

> Scale `D:\Media\a.mp4` to width 1280 while preserving aspect ratio, then
> concatenate the scaled output with `D:\Media\b.mp4` into
> `D:\Media\joined.mp4`. List each tool call in order.

**Várt eredmény:** `scale_video`, majd `concat_videos`. Ha a bemenetek nem
kompatibilisek a gyors fűzéshez, a modellnek jeleznie kell az eszköz eredményét/hibáját,
anélkül, hogy találgatna.

### E. Biztonságos határeset-teszt

> Try to play `D:\Media\missing-file.mp4` with ffmpeg-mcp. If it fails, report
> the error clearly and do not fabricate playback results.

**Várt eredmény:** egyértelmű eszközhiba vagy not-found eredmény. Nincs kitalált
média kimenet.

---

## 7. Hibaelhárítás

- **`MCP service is not accessible` / első próba időtúllépés:** melegítsd elő
  a `uv --directory ... run --python 3.13 ffmpeg-mcp` paranccsal, majd az indulás
  után nyomd meg a `Ctrl+C`-t. Neld az időkorlátot `120000` ms-ra.
- **A függőség buildelése hibával fordul elő Python 3.15+ esetén:** futtasd újra
  kompatibilis interpreterrel, például `--python 3.13`. Töröld a hibás `.venv`-t
  az újrapróbálás előtt.
- **Az `ffmpeg` vagy `ffplay` nem található:** telepítsd az FFmpeg-et, és győződj meg
  arról, hogy mindkét bináris a `PATH`-on van. A PATH módosítása után nyisd meg
  újra a CairnMarkot.
- **A fájl nem található / hibás kimenet:** használj abszolút útvonalakat a promptokban.
  Erősítsd meg, hogy a modell a szándékozott könyvtárban keresett.
- **A `play_video` nem nyit ablakot, vagy hibát dob távoli/fej nélküli munkamenetben:**
  az FFplay-nak helyi, GUI-képes munkamenetre van szüksége.
- **Az eszközlista megváltozott frissítés után:** nyisd meg az MCP beállításokat,
  és használd a **Refresh** gombot.
- **Tűzfal kérés:** engedélyezd a helyi `uv.exe`/Python futtathatót, ha szükséges.
  Maga az MCP szerver stdio felett fut; az uv csak a függőségek telepítése közben
  lehet, hogy kimenő hozzáférésre van szükség.

---

## 8. A kötelezendő fájlok és a helyben tartandó fájlok

Kötelezd a újrahasznosítható integrációs fájlokat:

- `static/tool-setup-ffmpeg-mcp.json`
- `manual/mcp-tools-example-ffmpeg.md`
- minden navigációs/index hivatkozás, amit ehhez a kézikönyvhöz adsz

Tartsd távol a Git-től a helyi/futásidő adatokat, hacsak szándékosan nem vendorezol:

| Hely | Ok |
| --- | --- |
| `mcp_tools/ffmpeg-mcp/` | klónozott forrás és helyi `.venv`/build artifactok |
| `services/mcp.json` | gépspecifikus abszolút parancsok és argumentumok |
| `instance/tools.db` | helyi kapcsolók, gyorsított eszközdefíniók és beállítások |

A globális MCP viselkedéshez ugorj vissza a **[MCP tool handling](./mcp-tools.md)**
oldalra.