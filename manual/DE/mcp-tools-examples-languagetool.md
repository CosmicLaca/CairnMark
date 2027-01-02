<a id="languagetool-mcp-installation-and-setup"></a>
# Installation und Einrichtung von LanguageTool MCP

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <a href="../FR/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | 

---

CairnMark stellt eine Verbindung zu einem bereits laufenden lokalen LanguageTool-Server über den inoffiziellen Wrapper [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server) her. Der Wrapper verwendet MCP über stdio und leitet Prüfungen an die lokale LanguageTool-HTTP-API weiter.

Vorausgesetzt wird, dass LanguageTool unter `http://127.0.0.1:8081` verfügbar ist. Die eigene Installation und Konfiguration sind nicht Gegenstand dieser Anleitung.

> **Anforderung an die lokale Verarbeitung:** Die LanguageTool-API-Basis-URL im Einrichtungsformular wird ausdrücklich auf `http://127.0.0.1:8081/v2` festgelegt. Der Standard-Endpunkt des Wrappers ist ein externer LanguageTool-Server. Mit der lokalen URL bleibt der geprüfte Text auf dem Rechner, und es wird kein API-Schlüssel benötigt.

LanguageTool prüft Rechtschreibung, Grammatik, Zeichensetzung und Stil. Der Text wird nicht übersetzt.

---

<a id="1-requirements"></a>
## 1. Voraussetzungen

- Ein lokaler LanguageTool-Server, der auf Port `8081` läuft
- Git
- Node.js 18 oder neuer und npm
- CairnMark kann lokale benutzerdefinierte MCP-Dienste starten

Prüfung von Node.js und der lokalen LanguageTool-API in PowerShell:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

Der API-Test liefert eine JSON-Antwort mit einer `matches`-Auflistung. Eine Browseranfrage an `http://127.0.0.1:8081/`, die „Missing arguments“ zurückgibt, ist normal, da die Root-Adresse keine API-Operation ist.

---

<a id="2-install-the-mcp-wrapper"></a>
## 2. Den MCP-Wrapper installieren

PowerShell wird im Stammverzeichnis des CairnMark-Repositorys geöffnet:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` wendet kompatible Sicherheitsaktualisierungen für Abhängigkeiten an. `npm audit fix --force` erfordert zuerst eine Prüfung der durchbrechenden Änderungen an den Abhängigkeiten und deren Testung.

Prüfung des kompilierten stdio-Servers und von Node.js:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` gibt `True` zurück. Die ausgegebenen absoluten Pfade werden in der CairnMark-Einrichtung verwendet.

---

<a id="3-add-the-custom-mcp-service-to-cairnmark"></a>
## 3. Den benutzerdefinierten MCP-Dienst zu CairnMark hinzufügen

**Home → MCP settings → Add new custom MCP service** nimmt folgende Werte an:

| Feld | Wert |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Absoluter Pfad, ausgegeben als `$Node` |
| Args | JSON-Array mit dem absoluten Pfad zu `dist\index.js` |

Der Name wird genau wie angegeben eingegeben, da CairnMark ihn zum Laden des passenden Einrichtungsformulars verwendet.

PowerShell erzeugt den Args-Wert, wodurch das Eingeben maskierter Windows-Rückslash-Zeichen entfällt:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Nur als Beispiel:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Endpunkt, Benutzername und Passwort bleiben leer. Der Dienst kommuniziert über stdio mit CairnMark.

**Add tool** fügt den Dienst hinzu. Bei der Tool-Ermittlung wird kein Text an LanguageTool übermittelt.

---

<a id="4-save-the-local-languagetool-setup"></a>
## 4. Die lokale LanguageTool-Einrichtung speichern

Nachdem der benutzerdefinierte Dienst angezeigt wird, nimmt dessen Einrichtungsformular folgende Werte an:

| Einrichtungsfeld | Lokaler Wert | Zweck |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Leitet Prüfungen an die lokale LanguageTool-API weiter |
| Maximum text length | `40000` | Begrenzt die Größe einer Prüfungsanfrage |

**Save** im Einrichtungsformular speichert die Werte für diesen MCP-Dienst. CairnMark übergibt sie dem Wrapper, wenn er den Prozess startet. Es sind keine Benutzer- oder Systemumgebungsvariablen unter Windows erforderlich.

Die lokale URL enthält `/v2`. Ohne die gespeicherte lokale URL verwendet der Wrapper einen externen LanguageTool-Endpunkt.

Nach dem Speichern der Diensteeinrichtung:

1. Der übergeordnete benutzerdefinierte Dienst wird aktiviert.
2. `languagetool-mcp-server` wird erweitert und die erforderlichen LanguageTool-Subtools werden aktiviert.
3. **Save** speichert die Einrichtung.
4. Ein Rechtsklick auf die Chat-Tool-Schaltfläche aktiviert die globale Tool-Nutzung, gefolgt von einer weiteren Speicherung.

**Status check** ist anwendbar, nachdem der lokale LanguageTool-Server gestartet oder gestoppt wurde. **Refresh** ist nur anwendbar, wenn der Wrapper Tools hinzufügt, entfernt oder umbenennt.

Der Wrapper stellt derzeit diese Tools bereit:

| Tool | Zweck |
| --- | --- |
| `lt_check_text` | Vollständige Treffer zu Rechtschreibung, Grammatik, Zeichensetzung und Stil |
| `lt_check_text_summary` | Kompakte Zusammenfassung der Probleme für längere Texte |
| `lt_list_languages` | Vom verbundenen Server unterstützte Sprachen |

---

<a id="5-test-from-chat"></a>
## 5. Test aus dem Chat

Zunächst wird die Tool-Ermittlung überprüft, ohne ein Dokument zu senden:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">

Kurzer Korrekturtest:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">

Beispiel auf Deutsch:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">

Längerer Dokumentausschnitt:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

Ein expliziter Sprachcode ist vorzuziehen. Die fastText-Warnung beim Start von LanguageTool bedeutet, dass die automatische Spracherkennung weniger zuverlässig ist. Prüfungen mit angegebener Sprache sind nicht betroffen.

Für ein vollständig hochgeladenes Dokument ist zunächst eine Textextraktion erforderlich, und handhabbare Abschnitte werden an LanguageTool gesendet. Korrekturen werden geprüft, bevor die Quelle ersetzt wird, da LanguageTool-Vorschläge Diagnosen sind und keine garantierten Bearbeitungen darstellen.

Der Wrapper schließt Codeblöcke in Zäunen, GFM-Tabellen, HTML-Blöcke und Markdown-Syntax von der Textprüfung aus. Text in Tabellenzellen, der einer Korrektur bedarf, wird separat geprüft.

---

<a id="6-updating-and-troubleshooting"></a>
## 6. Aktualisierung und Fehlerbehebung

Der Wrapper wird aus seinem Installationsverzeichnis aktualisiert:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

**Refresh** in den MCP-Einstellungen lädt anschließend die Tool-Liste neu. Die ermittelten Tool-Namen werden geprüft, bevor neue Tools aktiviert werden.

| Problem | Ursache und Behebung |
| --- | --- |
| `node` wird nicht erkannt | Node.js 18 oder neuer ist installiert, PowerShell wurde erneut geöffnet, und der absolute Pfad aus `(Get-Command node).Source` wird verwendet. |
| `dist\index.js` fehlt | `npm install` und `npm run build` wurden im geklonten MCP-Verzeichnis ausgeführt. |
| Der MCP-Dienst ist offline | Command ist der absolute Node.js-Pfad, und Args ist ein gültiges einzeiliges JSON-Array mit dem absoluten Serverpfad. |
| LanguageTool-Verbindung abgelehnt | Der lokale LanguageTool-Server ist gestartet, und `http://127.0.0.1:8081/v2/check` wurde mit dem PowerShell-Test in Abschnitt 1 überprüft. |
| Prüfungen verwenden den falschen Server | Die gespeicherte **LanguageTool API base URL** enthält `/v2`. Die Diensteeinrichtung ist gespeichert, und **Status check** wurde wiederholt ausgeführt. |
| Die automatische Spracherkennung ist unzureichend | Ein expliziter Code wie `en-US`, `de-DE` oder `hu-HU` wird übergeben. |
| Eine Sprache ist nicht verfügbar | `lt_list_languages` listet die Sprachen der verbundenen LanguageTool-Installation auf. Der Wrapper verwendet nur diese. |
| Große Eingaben schlagen fehl | Der Text wird in Abschnitte unterhalb der gespeicherten **Maximum text length** aufgeteilt. |

Zu globalen Schaltern, automatischem Tool-Umfang, Ausführungsgrenzen und dem Aktualisierungsverhalten siehe **[MCP-Tool-Verarbeitung](./mcp-tools.md)**.