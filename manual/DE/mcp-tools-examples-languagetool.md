# LanguageTool MCP – Installation und Einrichtung

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Dieser Leitfaden verbindet CairnMark über den inoffiziellen
[`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server)-Wrapper
mit einem bereits laufenden lokalen LanguageTool-Server. Der Wrapper verwendet
MCP über stdio und leitet die Prüfungen an die lokale LanguageTool-HTTP-API
weiter.

Die Anweisungen setzen voraus, dass LanguageTool bereits unter
`http://127.0.0.1:8081` verfügbar ist. Sie installieren und konfigurieren
LanguageTool selbst nicht.

> **Anforderung an die lokale Verarbeitung:** Setzen Sie `LANGUAGETOOL_URL`
> immer explizit auf `http://127.0.0.1:8081/v2`. Verlassen Sie sich nicht auf
> den Standard-Endpunkt des MCP-Pakets. Mit der lokalen URL bleibt der geprüfte
> Text auf dem Rechner, und es ist kein API-Key erforderlich.

LanguageTool prüft Rechtschreibung, Grammatik, Interpunktion und Stil. Es
übersetzt keine Texte.

---

## 1. Voraussetzungen

- Der lokale LanguageTool-Server läuft auf Port `8081`;
- Git ist verfügbar;
- Node.js 18 oder neuer und npm sind verfügbar; und
- CairnMark kann lokale Custom-MCP-Dienste starten.

Überprüfen Sie Node.js und die lokale LanguageTool-API in PowerShell:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

Der API-Test sollte eine JSON-Antwort mit einer `matches`-Auflistung
zurückgeben. Eine Browseranfrage an `http://127.0.0.1:8081/`, die „Missing
arguments“ zurückgibt, ist ebenfalls normal: Die Root-Adresse ist keine
API-Operation.

---

## 2. Den MCP-Wrapper installieren

Öffnen Sie PowerShell im Stammverzeichnis des CairnMark-Repositorys:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` wendet kompatible Sicherheitsaktualisierungen für
Abhängigkeiten an. Führen Sie `npm audit fix --force` nicht aus, ohne die
dabei auftretenden brechenden Änderungen an Abhängigkeiten zu prüfen und zu
testen.

Bestätigen Sie, dass der kompilierte stdio-Server und Node.js vorhanden sind:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` muss `True` zurückgeben. Behalten Sie die ausgegebenen absoluten
Pfade für die CairnMark-Einrichtung.

---

## 3. Den Custom-MCP-Dienst zu CairnMark hinzufügen

Öffnen Sie **Home → MCP settings → Add new custom MCP service** und geben Sie
ein:

| Feld | Wert |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Absoluter Pfad, der als `$Node` ausgegeben wurde |
| Args | JSON-Array mit dem absoluten `dist\index.js`-Pfad |

Verwenden Sie den Namen genau wie angegeben. CairnMark ordnet ihn dem
im Commit enthaltenen Setup-Schema `static/tool-setup-languagetool-mcp-server.json` zu.

Erzeugen Sie den Wert für Args, anstatt maskierte Windows-Rückslash-Zeichen zu
tippen:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Nur als Beispiel:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Lassen Sie Endpunkt, Benutzername und Passwort leer. Der Dienst kommuniziert
über stdio mit CairnMark.

Wählen Sie **Add tool**. Die Tool-Erkennung überträgt dabei keine Texte an
LanguageTool.

---

## 4. Das lokale LanguageTool-Setup speichern

Öffnen Sie nach dem Erscheinen des Custom-Dienstes dessen Setup-Formular und
geben Sie ein:

| Setup-Feld | Lokaler Wert | Zweck |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Leitet Prüfungen an die lokale LanguageTool-API weiter |
| Maximum text length | `40000` | Begrenzt die Größe einer Prüfungsanfrage |

Wählen Sie im Setup-Formular **Save**. CairnMark speichert diese Werte für
diesen MCP-Dienst. Das Schema bildet `endpoint` und `character_limit` erst dann
auf `LANGUAGETOOL_URL` und `LANGUAGETOOL_CHAR_LIMIT` ab, wenn CairnMark den
MCP-Prozess startet. Es sind keine Windows-Benutzer- oder
Systemumgebungsvariablen erforderlich.

Die lokale URL muss `/v2` enthalten. Ohne die gespeicherte lokale URL
verwendet der Wrapper von Drittanbietern einen externen LanguageTool-Endpunkt.

Nach dem Speichern des Service-Setups:

1. aktivieren Sie den übergeordneten Custom-Dienst;
2. klappen Sie `languagetool-mcp-server` auf;
3. aktivieren Sie die erforderlichen LanguageTool-Subtools;
4. wählen Sie **Save**; und
5. klicken Sie mit der rechten Maustaste auf die Chat-Tool-Schaltfläche,
   aktivieren Sie die globale Tool-Nutzung und speichern Sie erneut.

Verwenden Sie **Status check**, nachdem Sie den lokalen LanguageTool-Server
gestartet oder gestoppt haben. Verwenden Sie **Refresh** nur, wenn der
MCP-Wrapper Tools hinzufügt, entfernt oder umbenennt.

Der Wrapper stellt derzeit diese Tools bereit:

| Tool | Zweck |
| --- | --- |
| `lt_check_text` | Vollständige Treffer zu Rechtschreibung, Grammatik, Interpunktion und Stil |
| `lt_check_text_summary` | Kompakte Zusammenfassung der Probleme für längere Texte |
| `lt_list_languages` | Vom verbundenen Server unterstützte Sprachen |

---

## 5. Test aus dem Chat

Überprüfen Sie zuerst die Erkennung, ohne ein Dokument zu senden:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="CairnMark chat workspace">

Testen Sie dann eine kurze Korrektur:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="CairnMark chat workspace">

Beispiel auf Deutsch:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="CairnMark chat workspace">

Längerer Dokumentausschnitt:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

Ziehen Sie einen expliziten Sprachcode vor. Die lokale LanguageTool-Startwarnung
zu fastText bedeutet, dass die automatische Spracherkennung weniger zuverlässig
ist, sie wirkt sich jedoch nicht auf Prüfungen mit angegebener Sprache aus.

Extrahieren Sie bei einem vollständig hochgeladenen Dokument zuerst dessen Text
und senden Sie beherrschbare Abschnitte an LanguageTool. Prüfen Sie
Korrekturvorschläge, bevor Sie die Quelle ersetzen; LanguageTool-Vorschläge
sind Diagnosen, keine garantiert korrekten Bearbeitungen.

Der Wrapper behält die Dokumentstruktur, indem er Codeblöcke in Zäunen, GFM-Tabellen,
HTML-Blöcke und Markdown-Syntax von der Textprüfung ausschließt. Prüfen Sie
Tabellenzellentexte separat, wenn sie ebenfalls einer sprachlichen Korrektur
bedürfen.

---

## 6. Aktualisierung und Fehlerbehebung

Aktualisieren Sie den Wrapper aus seinem Installationsverzeichnis:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

Verwenden Sie anschließend **Refresh** in den MCP-Einstellungen und prüfen Sie
die erkannten Tool-Namen, bevor Sie neue Tools aktivieren.

Häufige Fehler:

- **`node` wird nicht erkannt:** Installieren Sie Node.js 18 oder neuer, öffnen
  Sie PowerShell neu und verwenden Sie den absoluten Pfad, der von
  `(Get-Command node).Source` zurückgegeben wird.
- **`dist\index.js` fehlt:** Führen Sie `npm install` und `npm run build` im
  geklonten MCP-Verzeichnis aus.
- **Der MCP-Dienst ist offline:** Prüfen Sie, ob Command der absolute Node.js-Pfad
  ist und ob Args ein gültiges einzeiliges JSON-Array mit dem absoluten
  Serverpfad ist.
- **LanguageTool-Verbindung abgelehnt:** Starten Sie den lokalen
  LanguageTool-Server und überprüfen Sie `http://127.0.0.1:8081/v2/check` mit
  dem obigen PowerShell-Test.
- **Prüfungen verwenden den falschen Server:** Bestätigen Sie, dass die
  gespeicherte **LanguageTool API base URL** `/v2` enthält, speichern Sie das
  Service-Setup und führen Sie **Status check** erneut aus.
- **Automatische Spracherkennung ist unzuverlässig:** Geben Sie einen
  expliziten Code wie `en-US`, `de-DE` oder `hu-HU` an.
- **Eine Sprache ist nicht verfügbar:** Rufen Sie `lt_list_languages` auf; der
  MCP-Wrapper kann nur Sprachen verwenden, die in der verbundenen
  LanguageTool-Installation enthalten sind.
- **Große Eingaben schlagen fehl:** Teilen Sie den Text in Abschnitte unterhalb
  von `LANGUAGETOOL_CHAR_LIMIT` auf.

Übernehmen Sie diese rechnerbezogenen Pfade nicht in das Repository:

| Pfad | Grund |
| --- | --- |
| `mcp_tools/languagetool-mcp-server/` | Heruntergeladenes Node-Paket, Abhängigkeiten und Build-Ausgabe |
| `services/mcp.json` | Rechnerbezogene absolute Befehle und Argumente |
| `instance/tools.db` | Lokale Schalter und zwischengespeicherte MCP-Erkennungsdaten |

Zu globalen Schaltern, automatischem Tool-Umfang, Ausführungsgrenzen und dem
Refresh-Verhalten finden Sie zurück unter **[MCP tool handling](./mcp-tools.md)**.