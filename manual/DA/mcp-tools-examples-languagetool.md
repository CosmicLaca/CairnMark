<a id="languagetool-mcp-installation-and-setup"></a>
# Installation og opsætning af LanguageTool MCP

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark opretter forbindelse til en allerede kørende lokal LanguageTool-server gennem wrapperen [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server), som ikke er officiel. Wrapperen bruger MCP over stdio og videresender kontrolanmodninger til den lokale LanguageTool HTTP-API.

LanguageTool antages at være tilgængelig på `http://127.0.0.1:8081`. Dens egen installation og konfiguration hører ikke under denne vejledning.

> **Krav om lokal betjening:** Base-URL'en for LanguageTool API'en i opsætningsformularen sættes eksplicit til `http://127.0.0.1:8081/v2`. Wrapperens standardendepunkt er en ekstern LanguageTool-server. Med den lokale URL forbliver den kontrollerede tekst på maskinen, og der kræves ingen API-nøgle.

LanguageTool kontrollerer stavning, grammatik, tegnsætning og stil. Den oversætter ikke tekst.

---

<a id="1-requirements"></a>
## 1. Krav

- En lokal LanguageTool-server, der kører på port `8081`
- Git
- Node.js 18 eller nyere og npm
- CairnMark, der kan starte lokale Custom MCP-tjenester

Kontrol af Node.js og det lokale LanguageTool API i PowerShell:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

API-testen returnerer et JSON-svar med en `matches`-collektion. En browserforespørgsel til `http://127.0.0.1:8081/`, som returnerer "Missing arguments", er normal, fordi rodadressen ikke er en API-operation.

---

<a id="2-install-the-mcp-wrapper"></a>
## 2. Installation af MCP-wrapperen

PowerShell åbnes i roden af CairnMark-repositoriet:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` anvender kompatible sikkerhedsopdateringer til afhængigheder. `npm audit fix --force` kræver først en gennemgang og test af dets breaking ændringer i afhængigheder.

Kontrol af den kompilerede stdio-server og Node.js:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` returnerer `True`. De udskrevne absolute stier bruges i CairnMark-opsætningen.

---

<a id="3-add-the-custom-mcp-service-to-cairnmark"></a>
## 3. Tilføjelse af Custom MCP-tjenesten til CairnMark

**Home → MCP settings → Add new custom MCP service** tager disse værdier:

| Felt | Værdi |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Absolut sti, der skrives ud som `$Node` |
| Args | JSON-array, der indeholder den absolutte `dist\index.js`-sti |

Navnet indtastes præcis, som det vises, fordi CairnMark bruger det til at indlæse den tilsvarende opsætningsformular.

PowerShell genererer Args-værdien, hvilket undgår indtastning af escapede Windows-backslashes:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Kun som eksempel:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Endepunkt, brugernavn og adgangskode forbliver tomme. Tjenesten kommunikerer med CairnMark gennem stdio.

**Add tool** tilføjer tjenesten. Tool-indlæsning indsender ikke tekst til LanguageTool.

---

<a id="4-save-the-local-languagetool-setup"></a>
## 4. Lagring af den lokale LanguageTool-opsætning

Når Custom-tjenesten er dukket op, tager dens opsætningsformular disse værdier:

| Opsætningsfelt | Lokal værdi | Formål |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Ruterer kontrolanmodninger til det lokale LanguageTool API |
| Maximum text length | `40000` | Begrænser størrelsen af en kontrolanmodning |

**Save** i opsætningsformularen gemmer værdierne for denne MCP-tjeneste. CairnMark videresender dem til wrapperen, når den starter processen. Der kræves ingen Windows-bruger- eller systemmiljøvariable.

Den lokale URL indeholder `/v2`. Uden den gemte lokale URL bruger wrapperen et eksternt LanguageTool-endepunkt.

Når tjenesteopsætningen er gemt:

1. Custom-parenttjenesten er aktiveret.
2. `languagetool-mcp-server` er udvidet, og de påkrævede LanguageTool-subtools er aktiveret.
3. **Save** gemmer opsætningen.
4. Et højreklik på chatværktøjets knap aktiverer global tool-anvendelse, efterfulgt af en ny lagring.

**Status check** anvendes, når den lokale LanguageTool-server startes eller standses. **Refresh** anvendes kun, når wrapperen tilføjer, fjerner eller omdøber tools.

Wrapperen stiller i øjeblikket disse tools til rådighed:

| Tool | Formål |
| --- | --- |
| `lt_check_text` | Fuld matchning af stavning, grammatik, tegnsætning og stil |
| `lt_check_text_summary` | Kompakt resume over problemer i længere tekst |
| `lt_list_languages` | Sprog, der understøttes af den tilsluttede server |

---

<a id="5-test-from-chat"></a>
## 5. Test fra chat

Indlæsningen verificeres først, uden at der sendes et dokument:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="CairnMark chat workspace">

Kort korrektionstest:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="CairnMark chat workspace">

Tysk eksempel:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="CairnMark chat workspace">

Længere uddrag af et dokument:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

En eksplicit sprogkode anbefales. FastText-advarslen ved opstart af LanguageTool betyder, at automatisk sprogdetektion er mindre pålidelig. Kontroller med et angivet sprog påvirkes ikke.

Et fuldstændigt uploadet dokument kræver tekstekstraktion først, og overskuelige sektioner sendes til LanguageTool. Korrektioner gennemgås, før kilden erstattes, fordi LanguageTool-forslag er diagnostik og ikke garanterede rettelser.

Wrapperen udelader indrammede kodeblokke, GFM-tabeller, HTML-blokke og Markdown-syntax fra tekstkontroller. Tekst i tabelceller, der skal korrigeres, kontrolleres separat.

---

<a id="6-updating-and-troubleshooting"></a>
## 6. Opdatering og fejlfinding

Wrapperen opdateres fra sin installationsmappe:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

**Refresh** i MCP settings genindlæser derefter tool-listen. De opdagede tool-navne gennemgås, før eventuelle nye tools aktiveres.

| Problem | Årsag og løsning |
| --- | --- |
| `node` genkendes ikke | Node.js 18 eller nyere er installeret, PowerShell er genåbnet, og den absolutte sti fra `(Get-Command node).Source` bruges. |
| `dist\index.js` mangler | `npm install` og `npm run build` er kørt i den klonede MCP-mappe. |
| MCP-tjenesten er offline | Command er den absolutte Node.js-sti, og Args er en gyldig JSON-array på én linje, der indeholder den absolutte serversti. |
| LanguageTool-forbindelse afvist | Den lokale LanguageTool-server er startet, og `http://127.0.0.1:8081/v2/check` er verificeret med PowerShell-testen i afsnit 1. |
| Kontroller bruger den forkerte server | Den gemte **LanguageTool API base URL** indeholder `/v2`. Tjenesteopsætningen er gemt, og **Status check** er gentaget. |
| Automatisk sprogdetektion er dårlig | Der videregives en eksplicit kode såsom `en-US`, `de-DE` eller `hu-HU`. |
| Et sprog er ikke tilgængeligt | `lt_list_languages` anfører sprogene i den tilsluttede LanguageTool-installation. Wrapperen bruger kun disse. |
| Store input mislykkes | Teksten opdeles i sektioner under den gemte **Maximum text length**. |

Der henvises til **[MCP tool handling](./mcp-tools.md)** med hensyn til globale kontakter, automatisk tool-scope, eksekveringsgrænser og refresh-adfærd.