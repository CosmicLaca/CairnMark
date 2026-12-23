# Egyedi MCP-eszköz példa: Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-3.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-3.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

A hivatalos [Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time) közvetlenül a CairnMarkban van telepítve és konfigurálva. Visszaadja az aktuális időt egy IANA időzónában, illetve két IANA időzóna között konvertál egy időpontot. Nem szükséges hozzá API-kulcs vagy külső fiók. Két eszköze kis prompt-költséggel jár.

Ez egy **Custom** CairnMark-szolgáltatás, és nincs hozzáadva az OpenCode-hoz vagy a llama.cpp-hez. Az uv cache és a privát `services/mcp.json` helyi adatok. A repozitórium friss klónozása esetén ezeket újra kell hozni.

---

## 1. A CairnMark előkészítése

Először a szokásos CairnMark-telepítés következik. A PowerShell a repozitórium gyökerében nyílik meg, és a projekt abszolút útvonalát a további parancsokhoz tárolja:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

A szolgáltatás a **Add new custom MCP service** ponton keresztül adható hozzá, az eszközikon alatt, a chat beviteli mező alatt a **Home** lapon. A szolgáltatás elfogadása után:

1. A Custom szülőkapcsoló be van kapcsolva.
2. A szolgáltatás ki van bontva, a `get_current_time` és a `convert_time` engedélyezve.
3. A **Save** az MCP beállításokban elmenti a konfigurációt.
4. Az eszközikon jobb egérgombos kattintása az globális eszközhasználatot kapcsol be, ezt mentés követi.

A **Command** egy abszolút futtathatófájl-útvonalat, a **Args** pedig egy érvényes JSON-tömböt kap.

---

## 2. Python és uv telepítése

A Time szerver Python-t és az uv által szállított `uvx` futtatót használja. A jelenlegi telepítések ellenőrzése:

```powershell
py --version
uv --version
uvx --version
```

A hiányzó uv vagy uvx a Windows Package Managerrel telepíthető:

```powershell
winget install --id=astral-sh.uv -e
```

A telepítés után a PowerShell bezárásra és újbóli megnyitásra kerül, a repozitórium gyökere újból megnyílik, és a `$ProjectRoot` újra létrehozásra kerül. A futtató abszolút útvonala:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. Az alkalmazás-helyi Time szerver előkészítése

A helyi csomag-cache a `mcp_tools/time` alatt jön létre, a szerver pedig előzetesen letöltésre kerül:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Az utolsó parancs elindítja a stdio MCP-szervert, és egy kliensre vár. A `Ctrl+C` leállítja, miután a letöltés befejeződött és a szerver elindult. A cache-elt telepítés megmarad.

A CairnMark **Args** mezőjéhez használt egy soros JSON-érték:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

A teljes kimeneti sort, az induló és záró szögletes zárójelekkel együtt, át kell másolni. A mező csak sztringekből álló JSON-tömböt fogad el, ezért a `$TimeArgs`, a `$TimeCache` és más PowerShell-változónevek nem érvényes bejegyzések.

`E:\!Works\AI\!Applications\ClairnMark` helyen lévő CairnMark-telepítésnél a **Args** a következőt tartalmazza:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

A példa perjeleket használ, elkerülve a Windows visszaperjelek JSON-escape-elését. A generált PowerShell-kimenet escape-elt visszaperjeleket is tartalmazhat, ami szintén érvényes JSON.

A szerver nincs a CairnMark fő virtuális környezetébe telepítve. A csomag és a környezet a `mcp_tools/time/cache` mappában marad.

---

## 4. A Custom szolgáltatás hozzáadása

| Mező | Érték |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | A `$Uvx`ként kiírt érték |
| Args | A 3. szakaszbeli parancs által kiírt teljes egy soros JSON |

Az endpoint, a felhasználónév és a jelszó üresen marad. A `--offline` argumentum miatt a normál indítások az alkalmazás-helyi cache-t használják, és kihagyják a PyPI-ellenőrzést.

A `--local-timezone` nem része a **Args** mezőnek. A `Time` név megadása után a **Local IANA timezone** legördülő mező jelenik meg a kapcsolatmezők alatt. Az alapértelmezett értéke `Europe/Budapest`. A CairnMark elmenti a beállítást, és a szerver indításakor hozzáadja, ami equivalent az `--local-timezone=Europe/Budapest` beállításnak. Az érték egy IANA időzónanév, például `Europe/Budapest`, `America/New_York` vagy `Asia/Tokyo`, és nem rövidítés, mint a `CET` vagy `EST`.

A helyi időzóna határozza meg, mit jelent a minősítés nélküli "now". A `get_current_time` ettől függetlenül bármely érvényes IANA időzónát elfogad a kérésben.

---

## 5. Tesztpromptok

Az aktuális idő tesztje:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Konverziós teszt:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

Helyi időzóna teszt:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

Ha a **Local IANA timezone** értéke `America/New_York`-ra változik, és a szolgáltatás mentésre kerül, a helyi időzóna teszt az új időzónát adja vissza. Az alap **Args** mező változatlan marad.

---

## 6. Hibaelhárítás

| Probléma | Ok és javítás |
| --- | --- |
| `spawn ... ENOENT` | A **Command** nem az `$Uvx`ként kiírt abszolút útvonal. |
| **Args must be a JSON array of strings** | A mező PowerShell-változót, parancsot, sima útvonalat vagy hibás JSON-t tartalmaz. A 3. szakaszbeli teljes egy soros tömböt be kell illeszteni, és minden elem dupla idézőjeleket használ. |
| Offline uv hiba | A cache hiányos. A `--offline` argumentumot ideiglenesen el kell távolítani, a szolgáltatást egyszer sikeresen el kell indítani, majd az argumentumot vissza kell állítani. Az ideiglenes online **Args** érték `"--isolated"`-nal kezdődik. |
| Időzóna hiba | A beállított érték nem érvényes IANA időzónanév. Az `Europe/Budapest` típusú nevek érvényesek, a megjelenítendő nevek és rövidítések nem. |
| Váratlan időkülönbség | Az időzóna-eltolások a nyolcórás időszámítás szabályai szerint változnak. Az eszköz eredménye az irányadó, nem két helyszín közötti állandó különbség. |

---

## 7. A helyi telepítés frissítése

A cache a `--refresh` kapcsolóval futtatott online parancs újbóli végrehajtásával, majd a `Ctrl+C`-vel az indulás után frissíthető:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Frissítés után a **Refresh** az MCP beállításokban újratölti az eszközlistát. Az újonnan hozzáadott vagy átnevezett eszközöket az engedélyezés előtt át kell tekinteni.

A globális kapcsolókról, a futtatási korlátról, a szolgáltatás állapotáról, a frissítési viselkedésről és az általános hibaelhárításról a **[MCP tool handling](./mcp-tools.md)** oldalon található. A Wikipedia és a Yahoo Finance példái a **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)** oldalon találhatók.