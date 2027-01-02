# LanguageTool MCP-installatie en -configuratie

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark maakt verbinding met een al draaiende lokale LanguageTool-server via de onofficiële [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server)-wrapper. De wrapper gebruikt MCP via stdio en stuurt controles door naar de lokale LanguageTool HTTP API.

Er wordt van uitgegaan dat LanguageTool beschikbaar is op `http://127.0.0.1:8081`. De installatie en configuratie ervan vallen buiten deze gids.

> **Vereiste voor lokale verwerking:** De LanguageTool API-basis-URL in het configuratieformulier wordt expliciet ingesteld op `http://127.0.0.1:8081/v2`. Het standaard-eindpunt van de wrapper is een externe LanguageTool-server. Met de lokale URL blijft de gecontroleerde tekst op de machine en is er geen API-sleutel vereist.

LanguageTool controleert spelling, grammatica, interpunctie en stijl. Het vertaalt geen tekst.

---

## 1. Vereisten

- Een lokale LanguageTool-server die op poort `8081` draait
- Git
- Node.js 18 of nieuwer en npm
- CairnMark kan lokale aangepaste MCP-services starten

Controle van Node.js en de lokale LanguageTool API in PowerShell:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

De API-test geeft een JSON-respons terug met een `matches`-collectie. Een browserverzoek aan `http://127.0.0.1:8081/` dat "Missing arguments" teruggeeft, is normaal, omdat het basisadres geen API-operatie is.

---

## 2. De MCP-wrapper installeren

PowerShell wordt geopend in de root van de CairnMark-repository:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` past compatibele beveiligingsupdates voor afhankelijkheden toe. `npm audit fix --force` vereist eerst een beoordeling en test van de brekende wijzigingen aan afhankelijkheden.

Controle van de gecompileerde stdio-server en Node.js:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` geeft `True` terug. De afgedrukte absolute paden worden gebruikt in de CairnMark-configuratie.

---

## 3. De aangepaste MCP-service aan CairnMark toevoegen

**Home → MCP settings → Add new custom MCP service** neemt deze waarden:

| Veld | Waarde |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Absolute pad afgedrukt als `$Node` |
| Args | JSON-array met het absolute pad `dist\index.js` |

De naam wordt exact ingevoerd zoals weergegeven, omdat CairnMark deze gebruikt om het bijbehorende configuratieformulier te laden.

PowerShell genereert de Args-waarde, waardoor handmatig getypte, geëscapte Windows-terugstrepen vermeden worden:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Alleen voorbeeld:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Eindpunt, gebruikersnaam en wachtwoord blijven leeg. De service communiceert via stdio met CairnMark.

**Add tool** voegt de service toe. Bij het detecteren van tools wordt geen tekst naar LanguageTool verzonden.

---

## 4. De lokale LanguageTool-configuratie opslaan

Nadat de aangepaste service verschijnt, neemt het configuratieformulier deze waarden in:

| Configuratieveld | Lokale waarde | Doel |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Stuurt controles naar de lokale LanguageTool API |
| Maximum text length | `40000` | Beperkt de omvang van één controleverzoek |

**Save** in het configuratieformulier bewaart de waarden voor deze MCP-service. CairnMark geeft ze door aan de wrapper wanneer het proces wordt gestart. Er zijn geen Windows-gebruikersvariabelen of systeemomgevingsvariabelen vereist.

De lokale URL bevat `/v2`. Zonder de opgeslagen lokale URL gebruikt de wrapper een extern LanguageTool-eindpunt.

Nadat de serviceconfiguratie is opgeslagen:

1. De bovenliggende aangepaste service is ingeschakeld.
2. `languagetool-mcp-server` is uitgeklapt en de vereiste LanguageTool-subtools zijn ingeschakeld.
3. **Save** bewaart de configuratie.
4. Een rechtermuisklik op de chat-toolknop schakelt het globale toolgebruik in, gevolgd door nogmaals opslaan.

**Status check** is van toepassing nadat de lokale LanguageTool-server start of stopt. **Refresh** is alleen van toepassing wanneer de wrapper tools toevoegt, verwijdert of hernoemt.

De wrapper biedt momenteel deze tools:

| Tool | Doel |
| --- | --- |
| `lt_check_text` | Volledige overeenkomsten voor spelling, grammatica, interpunctie en stijl |
| `lt_check_text_summary` | Compacte samenvatting van problemen voor langere tekst |
| `lt_list_languages` | Talen die door de verbonden server worden ondersteund |

---

## 5. Testen via de chat

Eerst wordt de detectie geverifieerd, zonder een document te verzenden:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="CairnMark chatwerkruimte">

Korte correctietest:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="CairnMark chatwerkruimte">

Duits voorbeeld:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="CairnMark chatwerkruimte">

Uittreksel uit een langer document:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

Een expliciete taalcode heeft de voorkeur. De fastText-waarschuwing bij het opstarten van LanguageTool betekent dat automatische taaldetectie minder betrouwbaar is. Controles met een opgegeven taal worden niet beïnvloed.

Voor een volledig geüpload document is eerst tekstextractie nodig; daarna worden beheersbare secties naar LanguageTool gestuurd. Correcties worden beoordeeld voordat de bron wordt vervangen, omdat LanguageTool-suggesties diagnostisch zijn en geen gegarandeerde wijzigingen.

De wrapper sluit afgebakende codeblokken, GFM-tabellen, HTML-blokken en Markdown-syntaxis uit bij controles van prose. Prose in tabelcellen die correctie behoeft, wordt afzonderlijk gecontroleerd.

---

## 6. Bijwerken en problemen oplossen

De wrapper wordt bijgewerkt vanuit de installatiemap:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

**Refresh** in de MCP-instellingen laadt vervolgens de lijst met tools opnieuw. De gedetecteerde toolnamen worden beoordeeld voordat nieuwe tools worden ingeschakeld.

| Probleem | Oorzaak en oplossing |
| --- | --- |
| `node` wordt niet herkend | Node.js 18 of nieuwer is geïnstalleerd, PowerShell is heropend, en het absolute pad uit `(Get-Command node).Source` wordt gebruikt. |
| `dist\index.js` ontbreekt | `npm install` en `npm run build` zijn uitgevoerd in de gekloonde MCP-map. |
| De MCP-service is offline | Command is het absolute Node.js-pad, en Args is een geldige JSON-array op één regel met het absolute serverpad. |
| LanguageTool weigert de verbinding | De lokale LanguageTool-server is gestart, en `http://127.0.0.1:8081/v2/check` is geverifieerd met de PowerShell-test in sectie 1. |
| Controles gebruiken de verkeerde server | De opgeslagen **LanguageTool API base URL** bevat `/v2`. De serviceconfiguratie is opgeslagen en **Status check** is herhaald. |
| Automatische taaldetectie is slecht | Er wordt een expliciete code doorgegeven, zoals `en-US`, `de-DE` of `hu-HU`. |
| Een taal is niet beschikbaar | `lt_list_languages` somt de talen van de verbonden LanguageTool-installatie op. De wrapper gebruikt alleen deze. |
| Grote invoer mislukt | De tekst wordt opgesplitst in secties onder de opgeslagen **Maximum text length**. |

Zie **[MCP-toolafhandeling](./mcp-tools.md)** voor globale schakelaars, automatisch toolbereik, uitvoeringslimieten en refreshgedrag.