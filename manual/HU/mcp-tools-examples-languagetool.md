# LanguageTool MCP telepítése és beállítása

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | 

---

A CairnMark a már futó helyi LanguageTool szerverhez kapcsolódik a nem hivatalos [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server) wrapperen keresztül. A wrapper MCP-t használ stdio felett, és továbbítja az ellenőrzéseket a helyi LanguageTool HTTP API-hoz.

A LanguageTool elérhetővé tétele feltételezett a `http://127.0.0.1:8081` címen. A szerver saját telepítése és konfigurálása nem tartozik jelen útmutató hatályára.

> **Helyi feldolgozási követelmény:** A beállítási űrlapon a LanguageTool API alap URL-je kifejezetten a `http://127.0.0.1:8081/v2` értékre van állítva. A wrapper alapértelmezett végpontja egy külső LanguageTool szerver. A helyi URL esetén az ellenőrzött szöveg a gépen marad, és nem szükséges API-kulcs.

A LanguageTool a helyesírást, a nyelvtant, az írásjeleket és a stílust ellenőrzi. Szöveget nem fordít.

---

## 1. Követelmények

- Helyi LanguageTool szerver a `8081` porton
- Git
- Node.js 18 vagy újabb, valamint npm
- CairnMark, amely képes helyi Custom MCP szolgáltatások indítására

A Node.js és a helyi LanguageTool API ellenőrzése PowerShellben:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

Az API-teszt `matches` gyűjteményt tartalmazó JSON-választ ad vissza. Egy böngészős kérés a `http://127.0.0.1:8081/` címen, amely „Missing arguments” választ ad, normális, mert a gyökércím nem API-művelet.

---

## 2. Az MCP wrapper telepítése

A PowerShell a CairnMark tároló gyökerében nyílik meg:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

Az `npm audit fix` kompatibilis függőségbiztonsági frissítéseket hajt végre. A `npm audit fix --force` használata előtt a töménymódú függőségváltoztatásokat át kell vizsgálni és tesztelni.

A lefordított stdio szerver és a Node.js ellenőrzése:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

A `Test-Path` `True` értéket ad vissza. A kiíratott abszolút utak a CairnMark beállításában kerülnek felhasználásra.

---

## 3. A Custom MCP szolgáltatás hozzáadása a CairnMarkhoz

A **Home → MCP settings → Add new custom MCP service** művelet a következő értékeket igényli:

| Mező | Érték |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | A `$Node`-ként kiíratott abszolút útvonal |
| Args | A `dist\index.js` abszolút útvonalat tartalmazó JSON-tömb |

A nevet pontosan a megadott alakban kell beírni, mert a CairnMark ezt használja a hozzá tartozó beállítási űrlap betöltésére.

A PowerShell előállítja az Args értéket, így elkerülhetők az idézett Windows-perjelek:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Csak példa:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

A végpont, a felhasználónév és a jelszó üresen marad. A szolgáltatás a stdio-n keresztül kommunikál a CairnMarkkal.

A **Add tool** hozzáadja a szolgáltatást. Az eszközfelfedezés nem küld szöveget a LanguageToolhoz.

---

## 4. A helyi LanguageTool beállításának mentése

Miután a Custom szolgáltatás megjelenik, a beállítási űrlap a következő értékeket igényli:

| Beállítási mező | Helyi érték | Cél |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Az ellenőrzéseket a helyi LanguageTool API-hoz irányítja |
| Maximum text length | `40000` | Korlátozza az egyetlen ellenőrzési kérés méretét |

A beállítási űrlapon a **Save** elmenti az értékeket ennél az MCP szolgáltatásnál. A CairnMark a folyamat indításakor továbbítja őket a wrappernek. Nem szükséges Windows-felhasználói vagy rendszerszintű környezeti változó.

A helyi URL tartalmazza a `/v2` tagot. A mentett helyi URL nélkül a wrapper külső LanguageTool végpontot használ.

A szolgáltatás beállításának mentése után:

1. A Custom főszolgáltatás engedélyezve van.
2. A `languagetool-mcp-server` ki van bontva, és a szükséges LanguageTool alműveletek engedélyezve vannak.
3. A **Save** elmenti a beállítást.
4. A csevegőeszköz gombon a jobb kattintás engedélyezi a globális eszközhasonlatot, ezt újabb mentés követi.

A **Status check** a helyi LanguageTool szerver indítása vagy leállítása után alkalmazandó. A **Refresh** csak akkor szükséges, ha a wrapper eszközt ad hozzá, vesz el, vagy nevez át újra.

A wrapper jelenleg a következő eszközöket teszi elérhetővé:

| Eszköz | Cél |
| --- | --- |
| `lt_check_text` | Teljes helyesírási, nyelvtani, írásjeles és stílusbeli találatok |
| `lt_check_text_summary` | Tömör hibafelsorolás hosszabb szövegekhez |
| `lt_list_languages` | A csatlakoztatott szerver által támogatott nyelvek |

---

## 5. Teszt a csevegésből

Először a felfedezés ellenőrzése történik dokumentum küldése nélkül:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="CairnMark chat workspace">

Rövid javítási teszt:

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

Kifejezetten megadott nyelvkód ajánlott. A LanguageTool indításakor megjelenő fastText figyelmeztetés azt jelenti, hogy az automatikus nyelvfelismerés kevésbé megbízható. A kifejezetten megadott nyelvvel végzett ellenőrzéseket ez nem érinti.

Teljesen feltöltött dokumentumnál először szövekkinyerés szükséges, majd a kezelhető méretű részek kerülnek a LanguageToolhoz. A javításokat át kell vizsgálni, mielőtt az eredeti forrást felváltanák, mert a LanguageTool javaslatai diagnózisok, nem garantált módosítások.

A wrapper kizárja a keretezett kódblokkokat, a GFM táblázatokat, a HTML-blokkokat és a Markdown szintaxist a szöveges ellenőrzésből. A javítást igénylő táblázatcella-szöveget külön ellenőrzik.

---

## 6. Frissítés és hibaelhárítás

A wrapper a telepítési könyvtárából frissíthető:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

Ezt követően az MCP beállításaiban a **Refresh** tölti be újra az eszközlistát. A felfedezett eszközneveket át kell vizsgálni, mielőtt bármely új eszközt engedélyeznének.

| Probléma | Ok és megoldás |
| --- | --- |
| A `node` parancs nem ismerhető fel | A Node.js 18 vagy újabb telepítve van, a PowerShell újranyitva, és a `(Get-Command node).Source` parancsból származó abszolút út felhasználva. |
| A `dist\index.js` hiányzik | Az `npm install` és az `npm run build` a leklónozott MCP könyvtárban fut le. |
| Az MCP szolgáltatás offline | A Command az abszolút Node.js-útvonal, az Args pedig az abszolút szerverútvonalat tartalmazó, egy sorban lévő érvényes JSON-tömb. |
| A LanguageTool kapcsolatot elutasítja | A helyi LanguageTool szerver elindítva, a `http://127.0.0.1:8081/v2/check` pedig az 1. szakaszbeli PowerShell-teszttel ellenőrizve. |
| Az ellenőrzések rossz szervert használnak | A mentett **LanguageTool API base URL** tartalmazza a `/v2` tagot. A szolgáltatás beállítása mentve, és a **Status check** ismételve. |
| Az automatikus nyelvfelismerés gyenge | Kifejezetten megadott kód, például `en-US`, `de-DE` vagy `hu-HU` van átadva. |
| Egy nyelv nem érhető el | Az `lt_list_languages` felsorolja a csatlakoztatott LanguageTool-telepítés nyelveit. A wrapper csak ezeket használja. |
| A nagy bemenet hibára fut | A szöveget a mentett **Maximum text length** értéke alatti részekre kell bontani. |

A globális kapcsolókról, az automatikus eszközkörről, a futtatási korlátozásokról és a frissítési viselkedésről a **[MCP tool handling](./mcp-tools.md)** leírásban olvasható.