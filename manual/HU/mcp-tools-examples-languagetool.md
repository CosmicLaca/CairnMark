# LanguageTool MCP telepítése és beállítása

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez az útmutató a CairnMarkot egy már futó helyi LanguageTool szerverhez
kapcsolja az unofficial
[`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server)
wrapper segítségével. A wrapper MCP-t használ stdio felett, és továbbítja az
ellenőrzéseket a helyi LanguageTool HTTP API-hoz.

Az utasítások feltételezik, hogy a LanguageTool már elérhető a
`http://127.0.0.1:8081` címen. Nem telepítik és nem konfigurálják a
LanguageTool itself.

> **Helyi feldolgozási követelmény:** mindig állítsa be explicit módon a
> `LANGUAGETOOL_URL` értékét a `http://127.0.0.1:8081/v2` címre. Ne támaszkodjon
> az MCP csomag alapértelmezett végpontjára. A helyi URL használatával az
> ellenőrzött szöveg a gépen marad, és nincs szükség API key-re.

A LanguageTool helyesírást, nyelvtant, központozást és stílust ellenőriz.
Nem fordít szöveget.

---

## 1. Követelmények

- a helyi LanguageTool szerver fusson a `8081` porton;
- a Git elérhető;
- Node.js 18 vagy újabb, valamint npm elérhető; és
- a CairnMark el tud indítani helyi Custom MCP services-t.

Ellenőrizze a Node.js-t és a helyi LanguageTool API-t PowerShellben:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

Az API tesztnek olyan JSON választ kell adnia vissza, amely `matches`
gyűjteményt tartalmaz. Egy böngészős kérés a `http://127.0.0.1:8081/` címre,
amely „Missing arguments” választ ad, szintén normális: a gyökércím nem API
művelet.

---

## 2. Az MCP wrapper telepítése

Nyisson meg PowerShellt a CairnMark repó gyökerében:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

Az `npm audit fix` kompatibilis függőség-biztonsági frissítéseket hajt végre.
Ne futtassa az `npm audit fix --force` parancsot anélkül, hogy áttekintené és
tesztelné a függőségekben bekövetkező breaking változásokat.

Erősítse meg, hogy a lefordított stdio szerver és a Node.js is létezik:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

A `Test-Path` `True` értéket kell adjon vissza. Jegyezze fel a kiíratott
abszolút útvonalakat a CairnMark beállításához.

---

## 3. A Custom MCP service hozzáadása a CairnMarkhoz

Nyissa meg a **Home → MCP settings → Add new custom MCP service** menüpontot,
és adja meg a következőket:

| Mező | Érték |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | A `$Node`ként kiíratott abszolút útvonal |
| Args | JSON tömb, amely tartalmazza az abszolút `dist\index.js` útvonalat |

A Nevet pontosan úgy adja meg, ahogy szerepel. A CairnMark ezt
illeszti hozzá a commitolt `static/tool-setup-languagetool-mcp-server.json`
setup schema-hoz.

Állítsa elő az Args értéket, hogy ne kelljen tojásos Windows
visszaperjeket gépelnie:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Csak példa:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Hagyja üresen a endpoint, username és password mezőket. A service a
CairnMarkkal stdio felett kommunikál.

Válassza a **Add tool** gombot. A tool felfedezése nem küld szöveget a
LanguageTool-hoz.

---

## 4. A helyi LanguageTool setup mentése

Miután a Custom service megjelenik, nyissa meg a setup formját, és adja meg a
következőket:

| Setup field | Helyi érték | Cél |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Az ellenőrzéseket a helyi LanguageTool API-hoz irányítja |
| Maximum text length | `40000` | Korlátozza egy ellenőrzési kérés méretét |

Válassza a **Save** gombot a setup formban. A CairnMark elmenti ezeket az
értékeket ehhez az MCP service-hez. A schema az `endpoint` és
`character_limit` mezőket csak akkor képezi le a `LANGUAGETOOL_URL` és
`LANGUAGETOOL_CHAR_LIMIT` értékekre, amikor a CairnMark elindítja az MCP
folyamatot. Nem szükséges Windows user vagy rendszer environment variable.

A helyi URL-nek tartalmaznia kell a `/v2` tagot. A mentett helyi URL nélkül a
harmadik fél wrappere külső LanguageTool endpointot használ alapértelmezésként.

A service setup mentése után:

1. engedélyezze a Custom parent service-t;
2. bontsa ki a `languagetool-mcp-server` elemet;
3. engedélyezze a szükséges LanguageTool subtools-t;
4. válassza a **Save** gombot; és
5. jobb kattintással kattintson a chat tool gombra, engedélyezze a global tool
   use-t, majd mentse újra.

Használja a **Status check** gombot a helyi LanguageTool szerver elindítása
vagy leállítása után. A **Refresh** gombot csak akkor használja, amikor az MCP
wrapper toolokat ad hozzá, távol el, vagy nevez át.

A wrapper jelenleg a következő toolokat biztosítja:

| Tool | Cél |
| --- | --- |
| `lt_check_text` | Teljes helyesírási, nyelvtani, központozási és stílusbeli találatok |
| `lt_check_text_summary` | Tömör hibafelsorolás hosszabb szöveghez |
| `lt_list_languages` | A csatlakoztatott szerver által támogatott nyelvek |

---

## 5. Teszt chatből

Először ellenőrizze a felfedezést dokumentum küldése nélkül:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="CairnMark chat workspace">

Aztán teszteljen egy rövid javítást:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="CairnMark chat workspace">

Német példa:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="CairnMark chat workspace">

Hosszabb dokumentumkivonat:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

Részesen adjon meg nyelvkódot. A helyi LanguageTool indítási figyelmeztetése a
fastText miatt az automatikus nyelvfelismerés kevésbé megbízható, de ez nem
befolyásolja a megadott nyelvvel készített ellenőrzéseket.

Teljesen feltöltött dokumentum esetén először nyerte ki a szöveget, majd
küldjön kezelhető méretű részeket a LanguageTool-hoz. Tekintse át a
javításokat, mielőtt kicseréli az eredeti szöveget; a LanguageTool
javaslatai diagnosztikai elemek, nem garantált javítások.

A wrapper megőrzi a dokumentum szerkezetét, mert kizárja a keretezett kódblokkokat,
a GFM táblázatokat, a HTML blokkokat és a Markdown szintaxist a szöveges
ellenőrzésekből. A táblázatcellákban lévő szöveget ellenőrizze külön, ha ott
szintén nyelvészeti javításra van szükség.

---

## 6. Frissítés és hibaelhárítás

Frissítse a wrapvert a telepítési könyvtárából:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

Ezután használja a **Refresh** gombot az MCP settingsben, és tekintse át a
felfedezett tool neveket, mielőtt bármely új toolt engedélyezne.

Gyakori hibák:

- **a `node` parancs nem ismerhető fel:** telepítsen Node.js 18 vagy újabb
  verziót, nyisson meg újra PowerShellt, és használja a
  `(Get-Command node).Source` által visszaadott abszolút útvonalat.
- **a `dist\index.js` hiányzik:** futtassa az `npm install` és `npm run build`
  parancsokat a klónozott MCP könyvtárban.
- **az MCP service offline:** ellenőrizze, hogy a Command a Node.js abszolút
  útvonala-e, és hogy az Args egy érvényes, egy soros JSON tömb-e, amely
  tartalmazza az abszolút szerverútvonalat.
- **a LanguageTool connection refused:** indítsa el a helyi LanguageTool
  szervert, és ellenőrizze a `http://127.0.0.1:8081/v2/check` címet a fenti
  PowerShell tesztel.
- **az ellenőrzések rossz szervert használnak:** győződjön meg róla, hogy a
  mentett **LanguageTool API base URL** tartalmazza a `/v2` tagot, mentse a
  service setupot, és futtassa újra a **Status check** gombot.
- **az automatikus nyelvfelismerés gyenge:** adjon meg explicit kódot, például
  `en-US`, `de-DE` vagy `hu-HU`.
- **egy nyelv nem érhető el:** hívja meg a `lt_list_languages` toolt; az MCP
  wrapper csak azokat a nyelveket használhatja, amelyek a csatlakoztatott
  LanguageTool telepítésben szerepelnek.
- **a nagy bemenet nem sikerül:** ossza a szöveget a `LANGUAGETOOL_CHAR_LIMIT`
  alatti részekre.

Ne commitolja ezeket a gépspecifikus helyeket:

| Hely | Ok |
| --- | --- |
| `mcp_tools/languagetool-mcp-server/` | Letöltött Node csomag, függőségek és build output |
| `services/mcp.json` | Gépspecifikus abszolút parancsok és argumentumok |
| `instance/tools.db` | Helyi kapcsolók és gyorsított MCP felfedezési adatok |

A global kapcsolókhoz, az automatikus tool scope-hoz, a futtatási
korlátozásokhoz és a refresh viselkedéshez térjen vissza ide:
**[MCP tool handling](./mcp-tools.md)**.