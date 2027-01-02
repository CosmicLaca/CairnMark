# Installazione e configurazione di LanguageTool MCP

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="./mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="34"></a> | <a href="../ES/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <ins>**ITA**</ins> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark si connette a un server LanguageTool locale già in esecuzione tramite il wrapper non ufficiale [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server). Il wrapper utilizza MCP su stdio e inoltra i controlli all'API HTTP locale di LanguageTool.

Si presuppone che LanguageTool sia disponibile all'indirizzo `http://127.0.0.1:8081`. La sua installazione e configurazione non rientrano in questa guida.

> **Requisito di elaborazione locale:** nel modulo di configurazione l'URL base dell'API LanguageTool è impostato esplicitamente su `http://127.0.0.1:8081/v2`. L'endpoint predefinito del wrapper è un server LanguageTool esterno. Con l'URL locale il testo sottoposto a controllo rimane sul computer e non è richiesta alcuna API key.

LanguageTool controlla ortografia, grammatica, punteggiatura e stile. Non traduce il testo.

---

## 1. Requisiti

- Un server LanguageTool locale in esecuzione sulla porta `8081`
- Git
- Node.js 18 o versione successiva e npm
- CairnMark in grado di avviare servizi Custom MCP locali

Verifica di Node.js e dell'API LanguageTool locale in PowerShell:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

Il test dell'API restituisce una risposta JSON con una raccolta `matches`. Una richiesta dal browser a `http://127.0.0.1:8081/` che restituisce "Missing arguments" è normale, perché l'indirizzo root non corrisponde a un'operazione dell'API.

---

## 2. Installazione del wrapper MCP

Aprire PowerShell nella directory radice del repository CairnMark:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` applica gli aggiornamenti di sicurezza compatibili delle dipendenze. `npm audit fix --force` richiede prima una revisione e un test delle modifiche alle dipendenze che interrompono la compatibilità.

Verifica del server stdio compilato e di Node.js:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` restituisce `True`. I percorsi assoluti stampati vengono utilizzati nella configurazione di CairnMark.

---

## 3. Aggiunta del servizio Custom MCP a CairnMark

**Home → MCP settings → Add new custom MCP service** accetta questi valori:

| Campo | Valore |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Percorso assoluto stampato come `$Node` |
| Args | Matrice JSON contenente il percorso assoluto `dist\index.js` |

Il nome viene inserito esattamente come indicato, perché CairnMark lo utilizza per caricare il modulo di configurazione corrispondente.

PowerShell genera il valore Args, evitando di digitare backslash Windows con caratteri di escape:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Solo come esempio:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Endpoint, username e password restano vuoti. Il servizio comunica con CairnMark tramite stdio.

**Add tool** aggiunge il servizio. Il discovery dei tool non invia testo a LanguageTool.

---

## 4. Salvataggio della configurazione locale di LanguageTool

Dopo che il servizio Custom compare, il suo modulo di configurazione accetta questi valori:

| Campo di configurazione | Valore locale | Scopo |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Instrada i controlli all'API LanguageTool locale |
| Maximum text length | `40000` | Limita le dimensioni di una singola richiesta di controllo |

**Save** nel modulo di configurazione memorizza i valori per questo servizio MCP. CairnMark li trasmette al wrapper all'avvio del processo. Non sono richieste variabili ambiente utente o di sistema di Windows.

L'URL locale include `/v2`. Senza l'URL locale salvato, il wrapper utilizza un endpoint LanguageTool esterno.

Dopo il salvataggio della configurazione del servizio:

1. Il servizio genitore Custom viene abilitato.
2. `languagetool-mcp-server` viene espanso e i sottotool LanguageTool richiesti vengono abilitati.
3. **Save** memorizza la configurazione.
4. Un clic destro sul pulsante del tool di chat abilita l'uso globale dei tool, seguito da un altro salvataggio.

**Status check** va eseguito dopo l'avvio o l'arresto del server LanguageTool locale. **Refresh** si applica solo quando il wrapper aggiunge, rimuove o rinomina dei tool.

Attualmente il wrapper espone questi tool:

| Tool | Scopo |
| --- | --- |
| `lt_check_text` | Corrispondenze complete relative a ortografia, grammatica, punteggiatura e stile |
| `lt_check_text_summary` | Riepilogo compatto dei problemi per testi più lunghi |
| `lt_list_languages` | Lingue supportate dal server connesso |

---

## 5. Test dalla chat

Il discovery viene verificato in primo luogo, senza inviare un documento:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

Test breve di correzione:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

Esempio in tedesco:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="Area di lavoro della chat CairnMark">

Estratto di un documento più lungo:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

Si preferisce l'indicazione esplicita del codice lingua. L'avviso fastText all'avvio di LanguageTool indica che il rilevamento automatico della lingua è meno affidabile. I controlli con una lingua specificata non ne sono interessati.

Per un documento completo caricato, si esegue prima l'estrazione del testo e le sezioni di dimensioni gestibili vengono inviate a LanguageTool. Le correzioni vengono esaminate prima di sostituire l'originale, perché i suggerimenti di LanguageTool sono diagnostici e non modifiche garantite.

Il wrapper esclude i blocchi di codice delimitati, le tabelle GFM, i blocchi HTML e la sintassi Markdown dai controlli sulla prosa. La prosa nelle celle delle tabelle che necessita di correzioni viene controllata separatamente.

---

## 6. Aggiornamento e risoluzione dei problemi

Il wrapper viene aggiornato dalla propria directory di installazione:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

**Refresh** nelle impostazioni MCP ricarica quindi l'elenco dei tool. I nomi dei tool individuati vengono esaminati prima di abilitare eventuali nuovi tool.

| Problema | Causa e soluzione |
| --- | --- |
| `node` non viene riconosciuto | Node.js 18 o versione successiva è installato, PowerShell è stato riaperto e viene utilizzato il percorso assoluto restituito da `(Get-Command node).Source`. |
| `dist\index.js` manca | `npm install` e `npm run build` sono stati eseguiti nella directory MCP clonata. |
| Il servizio MCP è offline | Command è il percorso assoluto di Node.js e Args è una matrice JSON valida su una riga contenente il percorso assoluto del server. |
| Connessione a LanguageTool rifiutata | Il server LanguageTool locale è avviato e `http://127.0.0.1:8081/v2/check` è verificato con il test PowerShell nella sezione 1. |
| I controlli utilizzano il server sbagliato | La **LanguageTool API base URL** salvata include `/v2`. La configurazione del servizio viene salvata e **Status check** ripetuto. |
| Il rilevamento automatico della lingua è scarso | Viene indicato un codice esplicito come `en-US`, `de-DE` o `hu-HU`. |
| Una lingua non è disponibile | `lt_list_languages` elenca le lingue dell'installazione di LanguageTool connessa. Il wrapper utilizza solo queste. |
| Input di grandi dimensioni non riuscito | Il testo viene suddiviso in sezioni inferiori alla **Maximum text length** salvata. |

Per gli interruttori globali, l'ambito automatico dei tool, i limiti di esecuzione e il comportamento di aggiornamento, vedere **[Gestione dei tool MCP](./mcp-tools.md)**.