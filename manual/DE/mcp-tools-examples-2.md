# Beispiele für benutzerdefinierte MCP-Tools: Wikipedia und Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-2.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <a href="../FR/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-2.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-2.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-2.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-2.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

In diesem Leitfaden werden drei MCP-Dienste ohne API-Key direkt in CairnMark installiert und konfiguriert:

- Wikipedia MCP: Artikelsuche, Zusammenfassungen, Abschnitte, Links, Schlüsseldaten und verwandte Themen
- `yfmcp`: der funktionsreiche Yahoo-Finance-Server
- `yahoo-finance-mcp-server`: ein kleinerer alternativer Yahoo-Finance-Server

Alle drei sind **benutzerdefinierte** Dienste von CairnMark und werden nicht zu OpenCode oder llama.cpp hinzugefügt. Die installierten Pakete, die uv-Caches und die private Datei `services/mcp.json` sind lokale Daten. Für einen neuen Klon des Repositorys müssen sie erneut erstellt werden.

Für Wikipedia ist kein API-Key erforderlich. Beide Finanzserver verwenden inoffizielle Yahoo-Finance-Endpunkte über `yfinance`. Es gelten die Yahoo-Bedingungen, die Verfügbarkeit, Datenverzögerungen und Anfragebegrenzungen. Die Ausgaben dienen der Information und sind keine Anlageberatung.

---

## 1. CairnMark vorbereiten

Zunächst erfolgt die reguläre CairnMark-Installation. PowerShell wird im Repository-Stammverzeichnis geöffnet, und der absolute Projektpfad wird für die folgenden Befehle beibehalten:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Jeder Server wird über **Add new custom MCP service** hinzugefügt, unter dem Tool-Symbol unterhalb der Chat-Eingabe auf **Home**. Nachdem ein Dienst bestätigt wurde:

1. Der übergeordnete Schalter für benutzerdefinierte Dienste wird aktiviert.
2. Der Dienst wird erweitert und die erforderlichen Subtools werden aktiviert.
3. **Save** in den MCP-Einstellungen speichert das Setup.
4. Ein Rechtsklick auf das Tool-Symbol aktiviert die globale Tool-Nutzung, gefolgt von einer Speicherung.
5. **Refresh** wirkt erst nach der Installation einer Version, die die Tool-Liste ändert.

Die erste Erkennung kann länger dauern, weil pipx oder uv eine isolierte Python-Umgebung erstellt. **Command** erwartet einen absoluten ausführbaren Pfad, **Args** ein gültiges JSON-Array.

---

## 2. Wikipedia MCP

### Funktionen und Quelle

[Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) stellt Wikipedia-Suche, vollständige Artikel, Zusammenfassungen, Abschnitte, Links, Koordinaten, Schlüsseldaten und verwandte Themen bereit. Es werden mehrere Wikipedia-Sprachen und ein optionales Response-Caching unterstützt.

### Python und pipx installieren

Wikipedia MCP wird in `mcp_tools/wikipedia-mcp` installiert, getrennt von der Hauptvirtuellen Umgebung von CairnMark. Erforderlich sind Python 3.11 oder neuer und pipx. Installation eines fehlenden `pipx`:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

`ensurepath` kann einen Neustart von PowerShell verlangen. Die folgenden Befehle verwenden `py -m pipx` und funktionieren, bevor die neu gestartete Shell `pipx.exe` findet.

Es wird ein applikationslokales pipx-Home erstellt und der Server installiert:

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

Die abschließende Prüfung gibt `True` zurück. Die vier `PIPX_*`-Variablen bleiben gesetzt für `py -m pipx upgrade wikipedia-mcp` und für die Deinstallation der lokalen Kopie.

### Den benutzerdefinierten Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Als `$WikipediaCommand` ausgegebener Wert |
| Args | `[]` |

Endpunkt, Benutzername und Passwort bleiben leer. `--language` und `--enable-cache` sind nicht fest in **Args** hinterlegt. Das Setup-Formular bietet:

- eine Sprachauswahl mit Englisch als Standard
- einen Schalter **Enable response cache**, der standardmäßig aktiviert ist

CairnMark wandelt diese beiden gespeicherten Felder in die Serverargumente `--language` und `--enable-cache` um. Für eine Sprachänderung sind nur **Set up**, die Sprachauswahl und **Save** erforderlich.

Der Upstream-Server veröffentlicht jeden Vorgang unter einem kurzen Namen und einem zweiten Alias mit dem Präfix `wikipedia_`. Beide sind gleichwertige öffentliche MCP-Tools. Nur eine Gruppe ist aktiviert. Die kürzeren Namen sind für ein Modell leichter auszuwählen, daher bleiben die Alias-Namen mit Präfix deaktiviert.

### Wikipedia-Testprompts

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="CairnMark chat workspace">

Nachdem die Setup-Sprache auf Ungarisch geändert und gespeichert wurde:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="CairnMark chat workspace">

### Wikipedia-Fehlerbehebung

| Problem | Ursache und Behebung |
| --- | --- |
| `spawn ... ENOENT` oder ein offlineer Dienst | **Command** ist nicht der absolute Pfad zu `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`. |
| Leere oder ungültige **Args** | Der Wert wird auf das JSON-Array `[]` korrigiert. |
| Antwort aus der falschen Wikipedia-Ausgabe | **Set up** wird erneut geöffnet, die Sprache bestätigt und die Diensteinstellungen gespeichert. |
| Mehrdeutiger Artikeltitel | Zuerst erfolgt eine Suche. Ein exakt zurückgelieferter Titel wird dann an die Zusammenfassungs- oder Artikeltools übergeben. |
| Doppelte Tools | Von jedem Paar aus kurzem Alias/Alias mit Präfix bleibt nur einer aktiviert. |

---

## 3. uv für die Yahoo-Finance-Server installieren

Beide Yahoo-Finance-Server verwenden `uvx`. Prüfung der vorhandenen Installation:

```powershell
uv --version
uvx --version
```

Ein fehlender Befehl wird mit dem Windows Package Manager installiert:

```powershell
winget install --id=astral-sh.uv -e
```

Nach der Installation wird PowerShell geschlossen und erneut geöffnet, das Repository-Stammverzeichnis wird erneut geöffnet und `$ProjectRoot` wird neu erstellt. Der absolute Runner-Pfad:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

In den folgenden Abschnitten wird jeder Paket-Cache in einem eigenen Unterordner von `mcp_tools` abgelegt.

---

## 4. yfmcp

### Funktionen und lokale Installation

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) stellt Ticker-Suche, Unternehmensinformationen, Preisverlauf, Nachrichten, Finanzberichte, Fondsdaten, Halter, Optionen, Analystendaten, Branchenspitzenreiter und Screenings bereit.

Der lokale Cache wird erstellt und die aktuelle Version vorgeladen:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

Der letzte Befehl startet den stdio-MCP-Server und wartet auf einen Client. `Ctrl+C` beendet ihn, nachdem der Download abgeschlossen ist und der Server gestartet ist. Die zwischengespeicherte Installation bleibt erhalten.

Das JSON-Argument-Array für CairnMark:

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

### Den benutzerdefinierten Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Als `$Uvx` ausgegebener Wert |
| Args | Aus `$YfmcpArgs` ausgegebenes JSON |

Endpunkt, Benutzername und Passwort bleiben leer. Das Argument `--offline` bewirkt, dass normale Starts den lokalen Cache verwenden und die PyPI-Prüfung überspringen.

Das Setup-Formular bietet Standardwerte für:

- Zeitraum des Verlaufs und Preisintervall
- Einbeziehung von Daten vor und nach dem Handel (pre-market und post-market)
- Jahres-, Quartals- oder rollierende 12-Monats-Zahlen
- Calls, Puts oder beide Optionstypen
- Suchtyp für Quotes/Nachrichten
- Anzahl der Top-Ergebnisse der Branche
- Region des Screenings

Dies sind Standardwerte für Tool-Aufrufe und keine Startargumente von uvx. Ein gespeicherter Wert wird nur an Tools weitergegeben, deren MCP-Eingabeschema dieses Feld unterstützt. Ein Argument, das das Modell für die aktuelle Anfrage auswählt, hat Vorrang.

### yfmcp-Testprompts

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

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

| Problem | Ursache und Behebung |
| --- | --- |
| **Add tool** läuft beim ersten Start in eine Zeitüberschreitung | Der Vor-Download muss abgeschlossen sein. Der Timeout bleibt bei `120000`. |
| Offline-Fehler von uv | Der Cache ist unvollständig. `--offline` wird vorübergehend entfernt, der Server einmal erfolgreich gestartet und das Argument wiederhergestellt. |
| Intraday-Verlauf schlägt fehl | Intraday-Intervalle erfordern kurze kompatible Zeiträume. Mit einem Intervall von einer Minute kann kein mehrmonatiger Verlauf abgerufen werden. |
| Unerwartete regionale Notierung | Die Ticker-Suche kann unterschiedliche regionale Notierungen liefern. Die Börse oder das Land wird angegeben, wenn das Unternehmen mehrere Symbole hat. |
| Dem Modell fällt die Tool-Auswahl schwer | Es sind nur die Tools aktiviert, die für den Workflow erforderlich sind. |

---

## 5. yahoo-finance-mcp-server

### Funktionen und lokale Installation

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) ist eine kleinere Alternative. Es stellt Aktieninformationen, historische Preise, Nachrichten, Unternehmensmaßnahmen, Berichte, Halter, Optionsverfallstage und -ketten sowie Analystenempfehlungen bereit.

Der separate Cache wird erstellt und vorgewärmt:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

`Ctrl+C` beendet den Server, nachdem er meldet, dass er gestartet ist. Die Formularargumente:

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

### Den benutzerdefinierten Dienst hinzufügen

| Feld | Wert |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Als `$Uvx` ausgegebener Wert |
| Args | Aus `$YahooServerArgs` ausgegebenes JSON |

Endpunkt, Benutzername und Passwort bleiben leer. Das Setup-Formular bietet Standardwerte für:

- Zeitraum und Intervall des Verlaufs
- Jahres- oder Quartalsberichte für Ertragsrechnung, Bilanz und Cashflow
- Art der Halterinformationen
- Call- oder Put-Optionen
- Empfehlungen oder Upgrades/Downgrades
- Empfehlungshistorie in Monaten

Wie bei `yfmcp` wird ein Standardwert nur dann hinzugefügt, wenn das aufgerufene Tool das Feld unterstützt und das Modell keinen Wert geliefert hat.

### Testprompts für den alternativen Server

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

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

| Problem | Ursache und Behebung |
| --- | --- |
| Setup-Standardwerte werden nicht angewendet | Der exakte Dienstname lädt das passende Setup-Formular. |
| Anfrage nach der Optionskette schlägt fehl | Zuerst werden die gültigen Verfallstage abgerufen. |
| Fehlende Berichte, Halter, Empfehlungen oder Optionen | Diese sind nicht für jeden Ticker verfügbar. |
| Der Intraday-Verlauf ist unvollständig | Der Yahoo-Intraday-Verlauf ist begrenzt und kann verzögert oder einer Ratenbegrenzung unterliegen. |

---

## 6. Die beiden Yahoo-Finance-Server vergleichen

Beide Server verwenden `yfinance`, sodass sich die Dienste überschneiden. Ihre MCP-Schnittstellen unterscheiden sich. `yfmcp` ist umfassender und enthält Ticker-Suche, Fonds, Screenings und detailliertere Analystenvorgänge. `yahoo-finance-mcp-server` ist kleiner und für ein Modell leichter zu navigieren.

Im normalen Chat wird ein Finanzdienst verwendet, was die Tool-Vielfalt reduziert. Beide bleiben aktiviert, wenn Schemata verglichen, geprüft wird, einer der Server einen Ticker besser verarbeitet, oder gleichwertige Quellen demonstriert werden sollen.

Vergleichsprompt:

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="CairnMark chat workspace">

Die beiden Antworten können abweichen, weil die Server unterschiedliche `yfinance`-Felder, Formatierungen, Abhängigkeitsversionen oder Anfragezeitpunkte auswählen können. Übereinstimmung zwischen den beiden Wrappern ist keine unabhängige Bestätigung, da beide Yahoo Finance verwenden.

---

## 7. Die lokalen Installationen aktualisieren

Wikipedia wird mit den während der Installation verwendeten applikationslokalen pipx-Variablen aktualisiert:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Einer der beiden uv-Caches wird aktualisiert, indem der zugehörige Online-Aufwärm-Befehl mit `--refresh` erneut ausgeführt und nach dem Start mit `Ctrl+C` beendet wird:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Nach jedem Upgrade lädt **Refresh** in den MCP-Einstellungen die Tool-Liste neu. Neu hinzugefügte oder umbenannte Tools werden geprüft, bevor sie aktiviert werden. Das Setup-Formular kann eine Aktualisierung erfordern, wenn ein Upstream-Server die akzeptierten Argumentwerte ändert.

Zu globalen Schaltern, Ausführungsgrenzen, Dienststatus, Aktualisierungsverhalten und allgemeiner Fehlerbehebung siehe **[MCP tool handling](./mcp-tools.md)**. Die erste Gruppe lokaler Beispiele befindet sich unter **[Custom MCP tool examples](./mcp-tools-examples.md)**.