# Beispiele für benutzerdefinierte MCP-Tools: Wikipedia und Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-2.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-2.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

In diesem Leitfaden werden drei MCP-Dienste ohne API-Key direkt in CairnMark
installiert und konfiguriert:

- Wikipedia MCP für Artikelsuche, Zusammenfassungen, Abschnitte, Links,
  Schlüsselfakten und verwandte Themen;
- `yfmcp`, den funktionsreichen Yahoo-Finance-Server; und
- `yahoo-finance-mcp-server`, einen kleineren alternativen Yahoo-Finance-Server.

Dies sind **benutzerdefinierte** (Custom) CairnMark-Dienste. Die Anleitung fügt
sie nicht OpenCode oder llama.cpp hinzu. Ihre Setup-Schemata sind im
Repository eingecheckt, aber ihre installierten Pakete, uv-Caches, die private
`services/mcp.json` und die Einträge in `instance/tools.db` sind lokale Daten
und müssen nach einem frischen Clone neu erstellt werden.

Für Wikipedia ist kein API-Key erforderlich. Beide Finance-Server verwenden
inoffizielle Yahoo-Finance-Endpunkte über `yfinance`; es gelten Yahoos
Bedingungen, Verfügbarkeit, Datenverzögerung und Request-Limits. Ihre Ausgaben
sind rein informativ und stellen keine Finanzberatung dar.

---

## 1. CairnMark vorbereiten

Schließen Sie zuerst die normale CairnMark-Installation ab. Öffnen Sie
PowerShell im Repository-Root und behalten Sie den absoluten Projektpfad für
die folgenden Befehle bei:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Öffnen Sie **Home**, wählen Sie das Tool-Symbol unterhalb der Chat-Eingabe und
verwenden Sie **Add new custom MCP service** für jeden Server. Nachdem ein
Dienst angenommen wurde:

1. aktivieren Sie dessen Custom-Eltern-Schalter;
2. klappen Sie ihn aus und aktivieren Sie die erforderlichen Subtools;
3. wählen Sie **Save** in den MCP-Einstellungen;
4. klicken Sie mit der rechten Maustaste auf das Tool-Symbol, aktivieren Sie
   die globale Tool-Nutzung und speichern Sie; und
5. verwenden Sie **Refresh** erst nach der Installation einer Version, die die
   Tool-Liste ändert.

Die erste Discovery kann länger dauern, weil pipx oder uv eine isolierte
Python-Umgebung erstellt. Verwenden Sie immer einen absoluten Executable-Pfad
und ein gültiges JSON-Array in **Args**.

---

## 2. Wikipedia MCP

### Funktionen und Quelle

[Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) stellt Wikipedia-
Suche, vollständige Artikel, Zusammenfassungen, Abschnitte, Links, Koordinaten,
Schlüsselfakten und verwandte Themen bereit. Der Server unterstützt mehrere
Wikipedia-Sprachen und optionales Response-Caching.

### Python und pipx installieren

Wikipedia MCP wird in `mcp_tools/wikipedia-mcp` installiert, nicht in die
Haupt-Virtual-Umgebung von CairnMark. Python 3.11 oder neuer und pipx sind
erforderlich. Wenn `pipx` noch nicht installiert ist, führen Sie aus:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

`ensurepath` kann Sie auffordern, PowerShell neu zu starten. Die folgenden
Befehle verwenden `py -m pipx`, funktionieren also auch, bevor die neu gestartete
Shell `pipx.exe` findet.

Erstellen Sie ein applikationslokales pipx-Home und installieren Sie den Server:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"

py -m pipx install wikipedia-mcp

$WikipediaCommand = (
    Resolve-Path (Join-Path $env:PIPX_BIN_DIR "wikipedia-mcp.exe")
).Path
$WikipediaCommand
Test-Path $WikipediaCommand
```

Die letzte Prüfung muss `True` zurückgeben. Behalten Sie die vier `PIPX_*`-
Variablen bei, wenn Sie `py -m pipx upgrade wikipedia-mcp` ausführen oder
diese lokale Kopie deinstallieren.

### Den Custom-Dienst hinzufügen

Verwenden Sie diese Werte:

| Feld | Wert |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Als `$WikipediaCommand` ausgegebener Wert |
| Args | `[]` |

Lassen Sie Endpunkt, Benutzername und Passwort leer. Hardcoden Sie `--language`
oder `--enable-cache` nicht in **Args**. Das eingecheckte Schema
`static/tool-setup-wikipedia.json` bietet:

- eine Sprachauswahl mit Englisch als Standard; und
- einen Schalter **Enable response cache**, der standardmäßig aktiviert ist.

CairnMark wandelt diese beiden gespeicherten Felder in die Server-Argumente
`--language` und `--enable-cache` um. Eine Sprachänderung erfordert daher nur
**Set up** → Sprache wählen → **Save**.

Der Upstream-Server veröffentlicht jeden Vorgang unter einem kurzen Namen und
einem zweiten, mit `wikipedia_` Präfix versehenen Alias. Beides sind gleichwertige
öffentliche MCP-Tools, keine geleakten internen Funktionen. Aktivieren Sie nur
eine der beiden Gruppen. Die kürzeren Namen sind für ein Modell in der Regel
leichter auszuwählen, lassen Sie die Präfix-Aliase also deaktiviert.

### Wikipedia-Testprompts

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="CairnMark chat workspace">

<!-- Add the Wikipedia result screenshot here. -->

Ändern Sie die Setup-Sprache in Ungarisch, speichern Sie sie und versuchen Sie:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="CairnMark chat workspace">

### Wikipedia-Fehlerbehebung

- `spawn ... ENOENT` oder ein offlineer Dienst bedeutet in der Regel, dass
  **Command** nicht der absolute Pfad zu `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`
  ist.
- Ein leerer oder ungültiger **Args**-Wert muss auf das JSON-Array `[]`
  korrigiert werden.
- Wenn die Antwort aus der falschen Wikipedia-Edition stammt, öffnen Sie
  **Set up** erneut, bestätigen Sie die Sprache und speichern Sie die
  Diensteeinstellungen.
- Artikeltitel können mehrdeutig sein. Suchen Sie zuerst und übergeben Sie dann
  einen exakt zurückgegebenen Titel an Zusammenfassungs- oder Artikel-Tools.
- Aktivieren Sie von jedem Kurz-/Präfix-Alias-Paar nur eines.

---

## 3. uv für die Yahoo-Finance-Server installieren

Beide Yahoo-Finance-Server verwenden `uvx`. Prüfen Sie die vorhandene
Installation:

```powershell
uv --version
uvx --version
```

Fehlt einer der beiden Befehle, installieren Sie uv mit dem Windows Package
Manager:

```powershell
winget install --id=astral-sh.uv -e
```

Schließen Sie PowerShell nach der Installation und öffnen Sie es erneut,
kehren Sie zum Repository-Root zurück und erstellen Sie `$ProjectRoot` neu.
Ermitteln Sie dann den absoluten Runner-Pfad:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

Die folgenden Abschnitte legen jeden Pakete-Cache in einem eigenen
`mcp_tools`-Unterordner ab. Diese Caches werden bewusst nicht eingecheckt.

---

## 4. yfmcp

### Funktionen und lokale Installation

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) stellt Ticker-Suche,
Unternehmensinformationen, Preisverlauf, Nachrichten, Finanzberichte, Fondsdaten,
Holder, Optionen, Analystendaten, Sektorführer und Screeners bereit.

Erstellen Sie den lokalen Cache und laden Sie die aktuelle Version vorab herunter:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

Der letzte Befehl startet den stdio-MCP-Server und wartet auf einen Client.
Nachdem der Download abgeschlossen ist und der Server startet, drücken Sie
`Ctrl+C`. Das ist erwartet und entfernt die zwischengespeicherte Installation
nicht.

Erzeugen Sie das exakte JSON-Argument-Array für CairnMark:

```powershell
$YfmcpArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YfmcpCache,
    "yfmcp@latest"
)
ConvertTo-Json -InputObject $YfmcpArgs -Compress
```

### Den Custom-Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Als `$Uvx` ausgegebener Wert |
| Args | Aus `$YfmcpArgs` ausgegebenes JSON |

Lassen Sie Endpunkt, Benutzername und Passwort leer. Das Argument `--offline`
sorgt dafür, dass normale CairnMark-Starts den lokalen Cache verwenden,
statt jedes Mal PyPI zu prüfen.

Das eingecheckte Schema `static/tool-setup-yfmcp.json` liefert Standardwerte für:

- Historienzeitraum und Preisintervall;
- Einbeziehung von Pre-Market- und Post-Market-Daten;
- Jahres-, Quartals- oder Trailing-12-Monats-Finanzdaten;
- Calls, Puts oder beide Optionstypen;
- Quote-/Nachrichtensuchtyp;
- Anzahl der Top-Ergebnisse im Sektor; und
- Screener-Region.

Dies sind Tool-Call-Standardwerte, keine uvx-Startargumente. CairnMark liefert
einen gespeicherten Wert nur an Tools, deren MCP-Input-Schema dieses Feld
unterstützt. Ein Argument, das das Modell für die aktuelle Anfrage ausdrücklich
wählt, hat Vorrang.

### yfmcp-Testprompts

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

<!-- Add the yfmcp search and history result screenshot here. -->

> Retrieve AAPL option expiration dates, select the nearest
> available date, and summarize both calls and puts for that date. Clearly show
> the expiration date and identify the tools used.
> 
> <img src="../tools/tool-yfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Show the ten largest Technology-sector companies and then
> retrieve detailed ticker information for the first company. State that the
> Yahoo Finance source is unofficial.
> 
> <img src="../tools/tool-yfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

### yfmcp-Fehlerbehebung

- Wenn **Add tool** beim ersten Start ein Timeout meldet, prüfen Sie, ob der
  Vorab-Download abgeschlossen ist, und lassen Sie das Timeout bei `120000`.
- Ein uv-Offline-Fehler bedeutet, dass der Cache unvollständig ist. Entfernen
  Sie `--offline` vorübergehend, starten Sie einmal erfolgreich und stellen Sie
  es dann wieder her.
- Intraday-Intervalle erfordern kurze kompatible Zeiträume. Ein
  Minutenintervall kann zum Beispiel nicht viele Monate Historie abrufen.
- Die Ticker-Suche kann unterschiedliche regionale Notierungen zurückgeben.
  Geben Sie die Börse oder das Land an, wenn das Unternehmen mehrere Symbole
  hat.
- Aktivieren Sie nur die Tools, die für den Workflow benötigt werden, wenn das
  Modell bei der Auswahl aus allen verfügbaren Finance-Vorgängen Schwierigkeiten
  hat.

---

## 5. yahoo-finance-mcp-server

### Funktionen und lokale Installation

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server)
ist eine kleinere Alternative, die Aktieninformationen, historische Preise,
Nachrichten, Corporate Actions, Berichte, Holder, Optionsdaten und -ketten sowie
Analystenempfehlungen bereitstellt.

Erstellen Sie seinen separaten Cache und wärmen Sie ihn auf:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Nachdem der Server meldet, dass er gestartet ist, drücken Sie `Ctrl+C`.
Erzeugen Sie die Formularargumente:

```powershell
$YahooServerArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YahooServerCache,
    "yahoo-finance-mcp-server"
)
ConvertTo-Json -InputObject $YahooServerArgs -Compress
```

### Den Custom-Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Als `$Uvx` ausgegebener Wert |
| Args | Aus `$YahooServerArgs` ausgegebenes JSON |

Lassen Sie Endpunkt, Benutzername und Passwort leer. Das eingecheckte Schema
`static/tool-setup-yahoo-finance-mcp-server.json` liefert Standardwerte für:

- Historienzeitraum und Intervall;
- Jahres- oder Quartalsberichte für Ertrag, Bilanz und Cashflow;
- Typ der Holder-Information;
- Call- oder Put-Optionen;
- Empfehlungen oder Upgrades/Downgrades; und
- Empfehlungshistorie in Monaten.

Wie bei `yfmcp` werden diese Standardwerte nur hinzugefügt, wenn ein aufgerufenes
Tool das Feld unterstützt und das Modell noch keinen Wert angegeben hat.

### Testprompts für den alternativen Server

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

<!-- Add the alternative Yahoo Finance result screenshot here. -->

> Retrieve NVIDIA's quarterly income
> statement and institutional holders. Summarize the important values without
> presenting them as investment advice.
> 
> <img src="../tools/tool-jfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Find the available SPY option expiration
> dates, select the nearest date, and retrieve its call option chain. State the
> selected expiration date and the exact tools used.
> 
> <img src="../tools/tool-jfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

### Fehlerbehebung für den alternativen Server

- Verwenden Sie den exakten Dienstnamen, damit CairnMark das passende
  Setup-Schema lädt.
- Wenn eine Anfrage nach einer Optionskette fehlschlägt, rufen Sie zuerst
  gültige Verfallsdaten ab.
- Einige Berichte, Holder-Kategorien, Empfehlungen oder Optionen sind nicht für
  jeden Ticker verfügbar.
- Die Yahoo-Intraday-Historie ist begrenzt und kann verzögert sein oder
  Rate-Limits unterliegen.

---

## 6. Die beiden Yahoo-Finance-Server vergleichen

Die Dienste überschneiden sich, weil beide `yfinance` verwenden, ihre MCP-
Schnittstellen sind jedoch unterschiedlich. `yfmcp` ist umfassender und enthält
Ticker-Suche, Fonds, Screeners und detailliertere Analystenvorgänge.
`yahoo-finance-mcp-server` ist kleiner und kann für ein Modell leichter zu
 navigieren sein.

Aktivieren Sie für den normalen Chat nur einen Finance-Dienst, um die
Tool-Mehrdeutigkeit zu reduzieren. Lassen Sie beide aktiviert, wenn Sie
Schemata vergleichen, prüfen, ob ein Server einen Ticker besser verarbeitet,
oder gleichwertige Quellen demonstrieren.

Vergleichsprompt:

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="CairnMark chat workspace">

<!-- Add the side-by-side Yahoo Finance result screenshot here. -->

Die beiden Antworten können unterschiedlich ausfallen, weil sie verschiedene
`yfinance`-Felder, Formatierungen, Abhängigkeitsversionen oder Anfragezeitpunkte
wählen können. Übereinstimmung zwischen den beiden Wrappern ist keine
unabhängige Bestätigung, da beide letztlich Yahoo Finance verwenden.

---

## 7. Die lokalen Installationen aktualisieren

Aktualisieren Sie Wikipedia mit denselben applikationslokalen pipx-Variablen,
die bei der Installation verwendet wurden:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Aktualisieren Sie einen der uv-Caches, indem Sie dessen Online-Warm-up-Befehl
mit `--refresh` erneut ausführen und nach dem Start `Ctrl+C` drücken:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Öffnen Sie nach jedem Upgrade die MCP-Einstellungen und wählen Sie **Refresh**.
Prüfen Sie neu hinzugefügte oder umbenannte Tools, bevor Sie sie aktivieren.
Ein mit CairnMark eingechecktes Schema muss ebenfalls aktualisiert werden, wenn
ein Upstream-Server die akzeptierten Argumentwerte ändert.

---

## 8. Dateien, die eingecheckt werden, und Dateien, die lokal bleiben

Checken Sie die wiederverwendbaren Integrationsdateien ein:

- `static/tool-setup-wikipedia.json`;
- `static/tool-setup-yfmcp.json`;
- `static/tool-setup-yahoo-finance-mcp-server.json`; und
- diese Handbuchseite und ihre Navigationslinks.

Checken Sie die neu erstellten Laufzeitdaten nicht ein:

| Speicherort | Grund |
| --- | --- |
| `mcp_tools/wikipedia-mcp/` | pipx-Umgebung und generierte Launcher |
| `mcp_tools/yfmcp/cache/` | heruntergeladene uv-Pakete und Umgebungen |
| `mcp_tools/yahoo-finance-mcp-server/cache/` | heruntergeladene uv-Pakete und Umgebungen |
| `services/mcp.json` | rechnerspezifische absolute Befehle und Argumente |
| `instance/tools.db` | lokale Schalter, zwischengespeicherte Definitionen und Einstellungen |

Zu globalen Schaltern, Ausführungslimits, Dienststatus, Refresh-Verhalten und
allgemeiner Fehlerbehebung kehren Sie zu **[MCP tool handling](./mcp-tools.md)**
zurück. Die erste Gruppe lokaler Beispiele finden Sie unter
**[Custom MCP tool examples](./mcp-tools-examples.md)**.