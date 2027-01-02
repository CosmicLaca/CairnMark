# MinerU MCP: Installation und Testbeispiele

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <a href="../FR/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Für CairnMark stehen vier MinerU-MCP-Optionen zur Verfügung:

1. `mineru-selfhosted-mcp`: eine Brücke zu einer MinerU-API unter der Kontrolle des Benutzers
2. `mineru-mcp`: das ältere Community-Paket mit lokalen und Cloud-Modi
3. `mineru-open-mcp`: der offizielle Cloud-MCP-Dienst von MinerU
4. `mineru-fastmcp-wrapper`: ein kleiner lokaler Wrapper für einen kompatiblen synchronen MinerU-Endpunkt

Die folgenden Befehle dienen ausschließlich als Anleitung. CairnMark installiert keines dieser Pakete automatisch, und das Repository enthält keine heruntergeladenen MCP-Pakete, privaten Dienstdeklarationen, Token oder generierten Dokumente.

Die Paketbeschreibungen sind auf PyPI für [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) und [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/) verfügbar. Die aktuelle self-hosted API ist im [offiziellen MinerU-Repository](https://github.com/opendatalab/MinerU) dokumentiert.

> **Dokumentvertraulichkeit:** `mineru-open-mcp` sendet Dokumente an die MinerU-Cloud. `mineru-selfhosted-mcp`, `mineru-mcp` im lokalen Modus und der Wrapper senden Dokumente an die genaue API-Adresse, die in den CairnMark-Einrichtungsfeldern gespeichert ist. Die Adresse wird überprüft, bevor ein Dienst aktiviert wird.

## Vergleich

Die MCP-Optionen machen MinerU für den Chat-Assistenten aufrufbar, sodass kein separater manueller Hochladen-und-Kopieren-Ablauf erforderlich ist.

| Option | Verarbeitungsort | Hauptvorteil | Kompatible API | Bester Einsatz | Hauptbegrenzung |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Lokaler oder Remote-Server mit Self-Hosting | Vollständigster Satz an Tools (Health, Parsing, gestaffelte Uploads, Bibliotheken, Wartung) und beste Automatisierung | Aktuelle task-basierte MinerU-APIs wie `/v1/tasks` | Wiederholte Abläufe mit privaten Dokumenten, gesteuert aus dem Chat | Mehr Tools und Konfiguration, als ein einfacher Upload erfordert |
| `mineru-mcp` | Lokale API im lokalen Modus, Cloud im Remote-Modus | Zwei-Tool-Schnittstelle mit OCR-Spracherkennung | Legacy-Lokale APIs, die `/file_parse` bereitstellen | Testen einer älteren kompatiblen MinerU-Bereitstellung | Version 1.0.0 erfordert Workarounds für Abhängigkeiten und stdio und parst nicht über MinerU 4.1.7 |
| `mineru-open-mcp` | MinerU-Cloud | Offizieller Dienst ohne lokalen MinerU-Server, der gewartet werden muss | MinerU-Cloud-API | Schnelle Tests mit öffentlichen oder nicht vertraulichen Dateien | Dokumente verlassen die Maschine. Der Flash-Modus hat Datei- und Ausgabelimits |
| `mineru-fastmcp-wrapper` | Der konfigurierte MinerU-Server | Kleiner, auditierbarer Code mit einem fokussierten Tool | Synchrones `/file_parse` oder `/v1/file_parse` | Eine eigene oder Legacy-API mit bekanntem Antwortformat | Erfordert Anpassung für task-basierte APIs und andere Antwortformate |
| Lokales MinerU ohne MCP | Lokaler MinerU-Server | Am wenigsten Komponenten, Abhängigkeiten und Protokollebenen | Was der lokale Upload-Client direkt unterstützt | Einmalige Uploads, bei denen nur das konvertierte Dokument benötigt wird | Der Assistent kann kein Parsing starten, keine Tools auswählen, keinen Status prüfen und keine Folgeschritte automatisieren |

Für ein einzelnes hochgeladenes Dokument ist direktes lokales MinerU ohne MCP in der Regel die bessere Wahl. Es startet schneller, hat weniger Fehlerquellen, vermeidet Tool-Auswahl- und Kontext-Overhead und zeigt API-Fehler direkter an. MCP ist dann anwendbar, wenn der Assistent wiederholt Dokumente auswählt, Parsing startet, den Health-Zustand prüft, mehrere Dateien verarbeitet oder automatisch mit dem zurückgegebenen Markdown fortfährt. Für MinerU 4.1.7 stellt `mineru-selfhosted-mcp` diese Automatisierungsfunktionen bereit.

---

## 1. PowerShell und uv vorbereiten

PowerShell wird im Stammverzeichnis des CairnMark-Repositorys geöffnet:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Überprüfung von Python und uv:

```powershell
py --version
uv --version
uvx --version
```

Ein fehlendes uv wird wie folgt installiert, gefolgt von einem Neustart von PowerShell und einer Neuerstellung von `$ProjectRoot`:

```powershell
winget install --id=astral-sh.uv -e
```

Das **Command**-Feld von CairnMark enthält immer einen absoluten Pfad:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

**Home → MCP settings → Add new custom MCP service** fügt jeden Dienst hinzu. Der Dienstname wird genau wie in diesem Leitfaden angegeben eingegeben, da der Name das passende Einrichtungsfeld auswählt. Nach dem Speichern eines neuen Dienstes lädt **Refresh** dessen Tools, die erforderlichen Subtools werden aktiviert und die MCP-Einstellungen werden gespeichert.

---

## 2. Self-Hosting-Brücke: `mineru-selfhosted-mcp`

Dies ist die empfohlene Option, wenn die MinerU-API auf der lokalen Maschine oder auf einem Server unter der Kontrolle des Benutzers läuft. Das aktuelle Paket stellt Tools für Health, Dokumente, Verzeichnisse, gestaffelte Uploads, OCR-Sprachen und Bereinigung bereit.

### Den uv-Cache vorbereiten

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

`Ctrl+C` stoppt den Server, nachdem das Paket heruntergeladen wurde und der stdio-Server gestartet ist. Der Offline-Args-Wert:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

### CairnMark-Dienstwerte

| Feld | Wert |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absoluter Pfad, ausgegeben als `$Uvx` |
| Args | Vollständiges einzeiliges JSON, das oben ausgegeben wurde |

Das Einrichtungsfeld stellt dem gestarteten Prozess folgende Werte bereit:

| Einrichtungsfeld | Lokaler Testwert | Remote-Testwert für Self-Hosting |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (current releases) | Leer, sofern nicht erforderlich | Server-Token, sofern erforderlich |
| MinerU API token (legacy releases) | Leer | Nur für eine Version, die einen Token dokumentiert |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Aus | Aus, sofern die Brücke keinen konfigurierten Proxy verwenden muss |
| Log directory | Optionaler lokaler absoluter Pfad | Optionaler lokaler absoluter Pfad |
| Published download directory | Leer für lokales stdio | Nur für den gehosteten HTTP-Modus festlegen |
| Published download base URL | Leer für lokales stdio | Öffentliche Download-URL für den gehosteten HTTP-Modus |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio`, wenn CairnMark die Brücke startet |
| HTTP bind host / port | Standardwerte | Nur verwendet, wenn der MCP-Server separat gehostet wird |
| Staged upload directory | Optional | Serverseitiges Verzeichnis im gehosteten HTTP-Modus |

**Die MinerU API base URL wird immer explizit festgelegt.** Einige veröffentlichte Versionen verwenden standardmäßig eine externe IP-Adresse, und eine weggelassene Adresse kann Dokumente an einen Server außerhalb der Kontrolle des Benutzers senden. Aktuelle Versionen verwenden einen API key, ältere Versionen einen API token. Nur das Feld wird gesetzt, das von der installierten Version unterstützt wird.

Eine Remote-API wird zuerst überprüft, ohne ein Dokument hochzuladen:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

Bevorzugt werden ein VPN, ein SSH-Tunnel oder ein HTTPS-Reverse-Proxy. Eine nicht authentifizierte MinerU-API wird nicht direkt dem öffentlichen Internet ausgesetzt.

### Test-Prompts

Nur-Health-Test:

> Call `mineru_health`. Report the configured API address, response status, and
> service version or capabilities. Do not upload or parse a document.

Lokaler Parsing-Test:

> Parse the local document at `C:/absolute/path/test.pdf`. Return Markdown,
> preserve headings and tables, and report the exact MinerU tool called,
> elapsed time, completed file count, and failed file count.

Remote-Brücken-Test:

> Use the configured self-hosted MinerU service to parse
> `C:/absolute/path/test.pdf`. Return only the first two headings and the first
> paragraph, then report whether a ZIP or download URL was created.

Bereinigungstest:

> List what the MinerU log cleanup tool would remove when keeping the last
> seven days. Do not delete anything unless the tool supports a dry run; if it
> does not, explain that and stop.

---

## 3. Community-Paket: `mineru-mcp`

Das Paket stellt `parse_documents` und `get_ocr_languages` bereit. Der lokale Modus wird über das Einrichtungsfeld **Use local MinerU API** aktiviert. PyPI enthält Pakete mit ähnlichen Namen und Forks. Das installierte Paket wird als exakt [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) überprüft, und dessen Maintainer und Routen werden geprüft, bevor private Dateien verarbeitet werden.

### Installation in eine isolierte, anwendunglokale Umgebung

```powershell
$CommunityRoot = Join-Path $ProjectRoot "mcp_tools\mineru-mcp"
$CommunityVenv = Join-Path $CommunityRoot ".venv"
New-Item -ItemType Directory -Path $CommunityRoot -Force | Out-Null

py -m venv $CommunityVenv
$CommunityPython = Join-Path $CommunityVenv "Scripts\python.exe"
& $CommunityPython -m pip install --upgrade pip
& $CommunityPython -m pip install "mineru-mcp==1.0.0" "pydantic==2.13.5"
& $CommunityPython -m mineru.cli --help
```

Die Hilfeausgabe bestätigt, dass das Paket erfolgreich importiert wird, ohne den Server zu starten.

### CairnMark-Dienstwerte

| Feld | Wert |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absoluter Pfad, gespeichert in `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Einrichtungswerte für einen lokalen Dienst:

| Einrichtungsfeld | Wert |
| --- | --- |
| Use local MinerU API | Ein |
| Local MinerU API base URL | `http://127.0.0.1:8100` für das lokale MinerU-4.1.7-Beispiel |
| Remote MinerU API base URL | Standard. Im lokalen Modus wird dies ignoriert |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

Die Paket-CLI schreibt Startup-Banner in die Standardausgabe, was das stdio-MCP-Protokoll beschädigt. Der alternative Args-Wert oben startet den Server direkt und hält die Standardausgabe für MCP-Nachrichten reserviert. Version 1.0.0 verweigert zudem den Start ohne API key, auch im lokalen Modus. Der nicht leere Platzhalter `local` erfüllt diese Startup-Prüfung und wird nicht an die lokale Route `/file_parse` gesendet.

`mineru-mcp==1.0.0` installiert ein älteres MCP SDK, das nicht mit Pydantic 2.14 kompatibel ist. Die Pydantic-Festlegung auf 2.13.5 verhindert einen Fehler beim Import. Eine vorhandene anwendunglokale Umgebung wird mit folgendem Befehl repariert:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

Die Festlegung behebt nur den Prozessstart. Das Community-Paket sendet Dokumente an `/file_parse`, während MinerU 4.1.7 seinen Verarbeitungs-Workflow über `/v1/tasks` bereitstellt. Das Community-Paket kann daher keine Dokumente mit der MinerU-4.1.7-API `http://127.0.0.1:8100` parsen, obwohl `/v1/health` einen healthy-Status meldet. `mineru-selfhosted-mcp` stellt diese API bereit. Zum Testen des Community-Pakets wird eine Legacy-MinerU-API benötigt, die `/file_parse` implementiert.

Test-Prompts:

> Call `get_ocr_languages` and show five language codes, including English if
> available. Do not parse a document.

> Using local API mode, parse `C:/absolute/path/test.pdf` with OCR disabled and
> language `en`. Return the Markdown title and first paragraph, and state the
> output directory.

---

## 4. Offizieller Cloud-Dienst: `mineru-open-mcp`

Dies ist das offizielle MCP-Paket von MinerU. Es ist nicht self-hosted und sendet das ausgewählte Dokument an die MinerU-Cloud. Ohne Token wird der Flash-Modus verwendet: Markdown-only-Ausgabe mit maximal 20 Seiten und 10 MB. Die [MinerU-API-Dokumentation](https://mineru.net/apiManage/docs) beschreibt diese Flash-Limits. Der Modus ist für vertrauliche Dokumente nicht geeignet.

### Den uv-Cache vorbereiten

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

`Ctrl+C` stoppt den Server. Der Offline-Args-Wert:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

### CairnMark-Dienstwerte

| Feld | Wert |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absoluter Pfad, ausgegeben als `$Uvx` |
| Args | Vollständiges einzeiliges JSON, das oben ausgegeben wurde |

| Einrichtungsfeld | Wert |
| --- | --- |
| MinerU cloud API token | Leer für den Flash-Modus, andernfalls der persönliche Token |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Wird im stdio-Modus ignoriert |

Flash-Modus-Test mit einem nicht vertraulichen Dokument:

> Parse pages 1-2 of `C:/absolute/path/public-test.pdf` using MinerU Flash mode.
> Return the Markdown headings, identify the called tool, and report any cloud
> URL or locally saved output path.

Remote-URL-Test:

> Parse the first two pages of this public PDF URL into Markdown. Preserve
> tables and formulas and list the exact MinerU tool called: `PUBLIC_PDF_URL`.

---

## 5. Minimaler FastMCP-Wrapper: `mineru-fastmcp-wrapper`

Der Wrapper ist anwendbar, wenn eine self-hosted API eine synchrone Multipart-Route bereitstellt, die mit `/file_parse` oder `/v1/file_parse` kompatibel ist. Die allgemeine `/v1/tasks`-API von MinerU 4.x verwendet Schritte zum Erstellen, Hochladen, Abfragen und Herunterladen. `mineru-selfhosted-mcp` stellt diese API bereit, und der leichtgewichtige Wrapper bleibt unverändert.

Eine isolierte Umgebung wird erstellt:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Eine mit Pydantic 2.14 erstellte Wrapper-Umgebung wird vor dem Start des Servers repariert:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

FastMCP 2.11.2 installiert MCP SDK 1.10.1, das einen internen Pydantic-Helfer importiert, der in Pydantic 2.14 entfernt wurde. Die Festlegung auf 2.13.5 hält das SDK importierbar.

Der Wrapper wird als `mcp_tools/mineru-fastmcp-wrapper/server.py` gespeichert:

```python
import io
import os
import zipfile
from pathlib import Path

import httpx
from fastmcp import FastMCP


mcp = FastMCP("MinerU local wrapper")


@mcp.tool
def parse_document(file_path: str) -> str:
    """Parse one local document through the configured MinerU endpoint."""
    source = Path(file_path).resolve(strict=True)
    base_url = os.environ["MINERU_BASE_URL"].rstrip("/")
    parse_path = os.getenv("MINERU_PARSE_PATH", "/file_parse")
    timeout = float(os.getenv("MINERU_TIMEOUT", "1800"))
    token = os.getenv("MINERU_API_TOKEN", "").strip()
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    with source.open("rb") as document:
        response = httpx.post(
            f"{base_url}{parse_path}",
            headers=headers,
            files={"files": (source.name, document, "application/octet-stream")},
            timeout=timeout,
        )
    response.raise_for_status()
    if response.content.startswith(b"PK"):
        with zipfile.ZipFile(io.BytesIO(response.content)) as archive:
            markdown_name = next(
                name for name in archive.namelist() if name.endswith(".md")
            )
            markdown = archive.read(markdown_name).decode("utf-8", "replace")
    else:
        payload = response.json()
        results = payload.get("results") or []
        markdown = results[0].get("md_content", "") if results else ""
    if not markdown.strip():
        raise RuntimeError("MinerU response did not contain Markdown")
    output_dir = Path(os.getenv("OUTPUT_DIR", "./mineru-out"))
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"{source.stem}.md"
    output_path.write_text(markdown, encoding="utf-8")
    return f"{markdown}\n\nSaved to: {output_path.resolve()}"


if __name__ == "__main__":
    mcp.run()
```

Ein einmaliger Start des Wrappers, gefolgt von `Ctrl+C`, sobald der stdio-Wartezustand erreicht ist:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

### CairnMark-Dienstwerte

| Feld | Wert |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Absoluter Pfad, gespeichert in `$WrapperPython` |
| Args | JSON-Array mit dem absoluten `server.py`-Pfad |

PowerShell erzeugt das Args-Feld, was das Eingeben maskierter Backslashes vermeidet:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Einrichtungsfeld | Wert |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Leer, sofern der Dienst dies nicht erfordert |
| Synchronous parse route | Entspricht der API: `/file_parse` oder `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Wrapper-Test:

> Use `parse_document` on `C:/absolute/path/test.pdf`. Return the Markdown
> title, the first paragraph, and the absolute saved Markdown path.

---

## 6. Aktualisierung, Geheimnisse und Fehlerbehebung

Einrichtungswerte werden nur an den gestarteten MCP-Prozess übergeben. Felder vom Typ Passwort werden verschlüsselt gespeichert und erscheinen nach dem Speichern weder in Args noch im Formular.

Das CairnMark-Timeout wird in Millisekunden gemessen. `1800000` entspricht dem gängigen 1800-Sekunden-Parsing-Timeout der Pakete.

| Problem | Ursache und Lösung |
| --- | --- |
| `spawn ... ENOENT` | **Command** ist kein absoluter ausführbarer Pfad. |
| **Args must be a JSON array of strings** | Das einzeilige JSON-Array ist fehlerhaft, oder es wurde ein PowerShell-Variablenname anstelle seiner Ausgabe eingefügt. |
| Eine Health-Prüfung erfolgreich, aber das Parsing schlägt fehl | Eine erfolgreiche Health-Prüfung beweist keine API-Kompatibilität. Die vom installierten MCP-Paket erwarteten Routen werden mit der MinerU-Serverversion verglichen. |
| Ein Offline-uv-Start schlägt fehl | Der Online-Cache-Befehl wird erneut ausgeführt und darf starten, gefolgt von `Ctrl+C`. Anschließend werden die `--offline`-Args wiederhergestellt. |
| Tools haben sich nach einem Paket-Update geändert | **Refresh** in den MCP-Einstellungen lädt die Tool-Liste neu. Neu ermittelte Tool-Namen werden überprüft, bevor sie aktiviert werden. |

Zu globalen Toolschaltern, schnellem automatischem Bereich, Ausführungslimits und dem Dienstaktualisierungsverhalten siehe **[MCP tool handling](./mcp-tools.md)**.