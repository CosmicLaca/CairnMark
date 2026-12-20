# Egyéni MCP eszköz példa: Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-3.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-3.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez a útmutató a hivatalos
[Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time)
telepítését és konfigurációját végzi el közvetlenül a CairnMarkban. Az aktuális
időt ad meg IANA időzónában, illetve időátváltást hajt végre két IANA időzóna
között. Nem igényel API kulcsot vagy külső fiókot, és kéteszközös felületének
promptköltsége kicsi.

Ez egy **Custom** (egyéni) CairnMark-szolgáltatás. A beállítások nem adják
hozzá az OpenCode-hoz vagy a llama.cpp-hez. A beállítási sémája a repóhoz van
hozzáadva (commitolva), de az uv cache, a privát `services/mcp.json` és az
`instance/tools.db` bejegyzések helyi adatok, amelyeket friss klónozást követően
újra kell hozni.

---

## 1. A CairnMark előkészítése

Először fejezze be a szokásos CairnMark telepítést. Nyisson meg egy PowerShell
ablakot a repó gyökerében, és jegyezze fel a projekt abszolút útvonalát a
lenti parancsokhoz:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Nyissa meg a **Home**-at (Kezdőlap), válassza a chat beviteli mező alatti
eszköz ikont, majd használja a **Add new custom MCP service** (Új egyéni MCP
szolgáltatás hozzáadása) lehetőséget. A szolgáltatás elfogadása után:

1. kapcsolja be a Custom (Egyéni) főkapcsolóját;
2. bontsa ki, és engedélyezze a `get_current_time` és `convert_time`
   eszközöket;
3. válassza a **Save** (Mentés) gombot az MCP beállításokban; és
4. kattintson jobb gombbal az eszköz ikonjára, engedélyezze a globális
   eszközhasználatot, majd mentse.

Mindig használjon abszolút futtathatófájl-útvonalat és érvényes JSON tömböt a
**Args** (Argumentumok) mezőben.

---

## 2. Python és uv telepítése

A Time szerver a Python-t és az uv által biztosított `uvx` futtatót használja.
Ellenőrizze a jelenlegi telepítéseket:

```powershell
py --version
uv --version
uvx --version
```

Ha az uv vagy az uvx hiányzik, telepítse az uv-ot a Windows Package Manager
segítségével:

```powershell
winget install --id=astral-sh.uv -e
```

A telepítés után zárja be és nyissa meg újra a PowerShellt, ugorjon vissza a
repó gyökerébe, és hozza létre újra a `$ProjectRoot` változót. Ezután keresse
fel a futtató abszolút útvonalát:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. Az alkalmazás helyi Time szerverének előkészítése

Hozza létre a helyi csomagcache-t a `mcp_tools/time` alatt, és töltse le
eleve a szervert:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Az utolsó parancs elindítja a stdio MCP szervert, és waiting for a client
(ügyfelet vár). Amikor a letöltött befejeződik és a szerver elindul, nyomja
meg a `Ctrl+C` billentyűket. Ez elvárt viselkedés, és nem távolítja el a
cache-be mentett telepítést.

Nyomtassa ki a CairnMark **Args** mezőjéhez szükséges pontos, egy sorból álló
JSON-értéket:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

Másolja ki a teljes kimeneti sort, beleértve a nyitó és záró szögletes
zárójeleket is. Ne adjon meg `$TimeArgs`, `$TimeCache` vagy más PowerShell
változónév értéket a CairnMarkban. Az űrlap csak karakterláncokból álló JSON
tömböt fogad el.

Például, ha a CairnMark a
`E:\!Works\AI\!Applications\ClairnMark` helyen van telepítve, illessze be ezt a
**Args** mezőbe:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

A perjelek szándékosak a példában, és elkerülik a Windows backslash-ek
JSON-nál szükséges escape-elését. A generált PowerShell kimenet helyette
escape-elt backslash-eket tartalmazhat; ez a kimenet szintén érvényes JSON.

Ez az útmutató egyetlen parancsa sem telepíti a szervert a CairnMark fő
virtuális környezetébe. A csomag és a környezete a `mcp_tools/time/cache`
mappában marad.

---

## 4. A Custom szolgáltatás hozzáadása

Use these values (Használja ezeket az értékeket):

| Field (Mező) | Value (Érték) |
| --- | --- |
| Name (Név) | `Time` |
| Timeout (ms) (Időtúllépés (ms)) | `30000` |
| Command (Parancs) | A `$Uvx`ként kiíratott érték |
| Args (Argumentumok) | A 3. szakaszbeli parancs által kiíratott teljes, egy sorból álló JSON |

Hagyja üresen a végpontot (endpoint), a felhasználónevet és a jelszót. A
`--offline` argumentum miatt a CairnMark normál indításai az
alkalmazás-helyi cache-t használják helyette minden alkalommal a PyPI
ellenőrzése helyett.

Ne adja hozzá a `--local-timezone` argumentumot az **Args** mezőhöz. A `Time`
név megadása után használja a connection mezők (kapcsolati mezők) alatt
megjelenő **Local IANA timezone** (Helyi IANA időzóna) legördítőlistát.

A commitolt `static/tool-setup-time.json` séma biztosítja a **Local IANA
timezone** (Helyi IANA időzóna) beállítást, és alapértelmezett értékként a
`Europe/Budapest` beállítást használja. A CairnMark a szerver indításakor
hozzáfűzi a mentett opciót és értéket, ami ekvivalens a
`--local-timezone=Europe/Budapest` beállítással.
Használjon IANA időzónanevet, például `Europe/Budapest`, `America/New_York`
vagy `Asia/Tokyo` alakban, ne rövidítést, mint amilyen a `CET` vagy az `EST`.

A helyi időzóna határozza meg, mit jelent a minősítés nélküli “now” (most).
A kérésekben ezután is kérhetjük a `get_current_time` eszközt bármely érvényes
IANA időzónára.

---

## 5. Tesztpromptok

Az aktuális idő tesztje:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Az átváltás tesztje:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

A helyi időzóna tesztje:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

Változtassa meg a **Local IANA timezone** (Helyi IANA időzóna) értéket
`America/New_York`-ra, mentse a szolgáltatást, és futtassa le újra a
helyi-időzóna tesztet. A visszatért helyi időzónának meg kell változnia anélkül,
hogy szerkesztenie kellene az alap **Args** (Argumentumok) mezőt.

---

## 6. Hibaelhárítás

- A `spawn ... ENOENT` hiba általában azt jelenti, hogy a **Command** (Parancs)
  nem az `$Uvx`-ként kiíratott abszolút útvonal.
- Az **Args must be a JSON array of strings** (Az Args karakterláncok JSON
  tömbjének kell lennie) hiba azt jelenti, hogy a mező PowerShell változót,
  parancsot, sima útvonalat vagy hibás JSON-t tartalmaz. Illessze be a 3.
  szakaszban kiíratott teljes, egy sorból álló tömböt. Minden elemnek
  dupla idézőjelet kell használnia.
- Egy offline uv hiba azt jelenti, hogy a cache hiányos. Ideiglenesen távolítsa
  el a `--offline` argumentumot, indítsa el egyszer sikeresen a szolgáltatást,
  majd állítsa vissza. Az ideiglenes, online **Args** érték `"--isolated"`
  értékként kezdődik helyette.
- Az időzónahiba általában azt jelenti, hogy a beállítási érték nem érvényes
  IANA időzónanév. Használjon neveket, mint amilyen a `Europe/Budapest`, ne
  megjelenítendő neveket vagy rövidítéseket.
- Az időzónaeltolások változhatnak a nyári időszámítás (daylight-saving)
  szabályai szerint. Használja az eszköz eredményét ahelyett, hogy két helyszín
  között állandó eltérést feltételezne.

---

## 7. A helyi telepítés frissítése vagy eltávolítása

Frissítse a cache-t úgy, hogy újra lefuttatja az online parancsot a `--refresh`
használatával, majd az indulás után nyomja meg a `Ctrl+C` billentyűket:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

A frissítés után nyissa meg az MCP beállításokat, és válassza a **Refresh**
(Frissítés) lehetőséget. Tekintse át az eszközlistát, mielőtt engedélyezné az
újonnan hozzáadott vagy átnevezett eszközöket.

Commitolja a újra felhasználható integrációs fájlokat:

- `static/tool-setup-time.json`;
- ezt a kézikönyvoldalt; és
- a hozzá tartozó README linkeket.

Ne commitolja az újrateremtett futásidejű adatokat:

| Location (Hely) | Reason (Ok) |
| --- | --- |
| `mcp_tools/time/cache/` | Letöltött uv csomagok és környezetek |
| `services/mcp.json` | Gép-specifikus abszolút parancsok és argumentumok |
| `instance/tools.db` | Helyi kapcsolók, cache-elt definíciók és beállítások |

A globális kapcsolókhoz, a futtatási korlátozásokhoz, a szolgáltatás
állapotához, a frissítési viselkedéshez és az általános hibaelhárításhoz
térjen vissza a **[MCP tool handling](./mcp-tools.md)** (MCP eszközkezelés)
oldalra.
A Wikipedia és a Yahoo Finance példái a
**[Custom MCP tool examples 2](./mcp-tools-examples-2.md)** (Egyéni MCP
eszközök példái 2) oldalon találhatók.