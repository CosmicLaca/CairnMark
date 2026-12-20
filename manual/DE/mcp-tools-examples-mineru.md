# MinerU MCP – Installation und Testszenarien

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Dieser Leitfaden bereitet vier MinerU-MCP-Optionen für CairnMark vor:

1. `mineru-selfhosted-mcp`, eine Brücke zu einer MinerU-API, die Sie selbst
   betreiben;
2. `mineru-mcp`, das ältere Community-Paket mit lokalen und Cloud-Modi;
3. `mineru-open-mcp`, MinerUs offizieller Cloud-MCP-Dienst; und
4. `mineru-fastmcp-wrapper`, ein kleiner lokaler Wrapper für einen kompatiblen
   synchronen MinerU-Endpunkt.

Die folgenden Befehle sind reine Anweisungen. CairnMark installiert diese Pakete
nicht automatisch, und das Repository enthält keine heruntergeladenen MCP-Pakete,
keine privaten Service-Deklarationen, Token oder generierten Dokumente.

Die aktuellen Paketbeschreibungen finden Sie auf PyPI unter
[`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/),
[`mineru-mcp`](https://pypi.org/project/mineru-mcp/) und
[`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/). Die aktuelle
selbst gehostete MinerU-API ist im
[offiziellen MinerU-Repository](https://github.com/opendatalab/MinerU)
dokumentiert.

> **Dokumentvertraulichkeit:** `mineru-open-mcp` sendet Dokumente an MinerUs
> Cloud. `mineru-selfhosted-mcp`, `mineru-mcp` im lokalen Modus und der Wrapper
> senden Dokumente an genau die API-Adresse, die in den CairnMark-Einstellungsfeldern
> hinterlegt ist. Überprüfen Sie diese Adresse, bevor Sie einen Dienst aktivieren.

## Vorteile und schneller Vergleich

Die vier MCP-Optionen ermöglichen es dem Chat-Assistenten, MinerU aufzurufen,
anstatt einen separaten manuellen Hochladen-und-Kopieren-Ablauf zu benötigen:

- `mineru-selfhosted-mcp` bietet die umfassendste Automatisierung für eine aktuelle
  selbst gehostete MinerU-API, einschließlich Health-, Parsing-, gestufter
  Upload-, Bibliotheks- und Wartungstools.
- `mineru-mcp` bietet eine kleine Zwei-Tool-Schnittstelle für ältere kompatible
  MinerU-APIs und enthält eine OCR-Spracherkennung.
- `mineru-open-mcp` bietet offizielles Cloud-Parsing ohne Betrieb eines lokalen
  MinerU-Servers und ist praktisch für nicht vertrauliche Testdokumente.
- `mineru-fastmcp-wrapper` ist minimal und leicht zu prüfen oder anzupassen, wenn
  die lokale API einen einfachen synchronen Parsing-Endpunkt bietet.

| Option | Verarbeitungsort | Hauptvorteil | Kompatible API | Bester Einsatz | Hauptbegrenzung |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Ihr lokaler oder remote selbst gehosteter Server | Vollständigstes Tool-Set und beste Automatisierung | Aktuelle task-basierte MinerU-APIs wie `/v1/tasks` | Wiederkehrende Workflows mit privaten Dokumenten, gesteuert aus dem Chat | Mehr Tools und Konfiguration, als ein einfacher Upload erfordert |
| `mineru-mcp` | Lokale API im lokalen Modus; Cloud im Remote-Modus | Einfaches Parsing plus OCR-Spracherkennung | Legacy-Lokale APIs, die `/file_parse` bereitstellen | Testen einer älteren kompatiblen MinerU-Bereitstellung | Version 1.0.0 benötigt Workarounds für Abhängigkeiten und stdio und parst nicht über MinerU 4.1.7 |
| `mineru-open-mcp` | MinerU-Cloud | Offizieller Dienst ohne lokalen MinerU-Server, der gewartet werden muss | MinerU-Cloud-API | Schnelle Tests mit öffentlichen oder nicht vertraulichen Dateien | Dokumente verlassen den Rechner; der Flash-Modus hat Datei- und Ausgabegrenzen |
| `mineru-fastmcp-wrapper` | Ihr konfigurierter MinerU-Server | Kleiner, prüfbarer Code mit einem fokussierten Tool | Synchroner `/file_parse` oder `/v1/file_parse` | Eine benutzerdefinierte oder Legacy-API mit bekanntem Antwortformat | Muss für task-basierte APIs und andere Antwortformate angepasst werden |
| Lokales MinerU ohne MCP | Ihr lokaler MinerU-Server | Am wenigsten Komponenten, Abhängigkeiten und Protokollebenen | Was der lokale Upload-Client direkt unterstützt | Einmalige Uploads, wenn Sie nur das konvertierte Dokument benötigen | Der Assistent kann kein Parsing starten, keine Tools auswählen, keinen Status prüfen und keine Folgeschritte automatisieren |

Für ein einzelnes hochgeladenes Dokument ist direktes lokales MinerU ohne MCP
meist die bessere Wahl: Es startet schneller, hat weniger Fehlerquellen, vermeidet
MCP-Toolauswahl und Kontext-Overhead und zeigt API-Fehler direkter an. Verwenden
Sie MCP, wenn der Assistent wiederholt Dokumente auswählen, Parsing starten, den
Health-Status prüfen, mehrere Dateien verarbeiten oder automatisch mit dem
zurückgegebenen Markdown fortfahren soll. Für MinerU 4.1.7 ist `mineru-selfhosted-mcp`
zu bevorzugen, wenn diese Automatisierungsfunktionen benötigt werden.

---

## 1. PowerShell und uv vorbereiten

Öffnen Sie PowerShell im Stammverzeichnis des CairnMark-Repositorys:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Prüfen Sie Python und uv:

```powershell
py --version
uv --version
uvx --version
```

Wenn uv fehlt, installieren Sie es, öffnen Sie PowerShell neu und erstellen Sie
`$ProjectRoot` erneut:

```powershell
winget install --id=astral-sh.uv -e
```

Notieren Sie absolute ausführbare Pfade. Das Feld **Command** in CairnMark sollte
immer einen absoluten Pfad verwenden:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

Öffnen Sie in CairnMark **Home → MCP settings → Add new custom MCP service**.
Geben Sie den Dienstnamen genau wie in diesem Leitfaden angegeben ein. Der
exakte Name wählt das zugehörige eingecheckte Einstellungsfeld
`static/tool-setup-*.json` aus. Aktualisieren Sie nach dem Speichern eines neuen
Diensts die Tools, aktivieren Sie die erforderlichen Subtools und speichern Sie
die MCP-Einstellungen.

---

## 2. Selbst gehostete Brücke: `mineru-selfhosted-mcp`

Dies ist die empfohlene Option, wenn die MinerU-API auf Ihrem Rechner oder auf
einem Server läuft, den Sie kontrollieren. Das aktuelle Paket stellt Health-,
Dokument-, Verzeichnis-, gestufte Upload-, OCR-Sprach- und Cleanup-Tools bereit.

### uv-Cache vorbereiten

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

Nachdem das Paket heruntergeladen wurde und der stdio-Server startet, drücken
Sie `Ctrl+C`. Geben Sie den Offline-Args-Wert aus:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

### CairnMark-Service-Werte

| Feld | Wert |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absoluter Pfad, ausgegeben als `$Uvx` |
| Args | Vollständiges einzeiliges JSON, oben ausgegeben |

Das Einstellungsfeld liefert diese Prozess-Umgebungsvariablen:

| Einstellungsfeld | Lokaler Testwert | Remote-Testwert für selbst gehosteten Betrieb |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (aktuelle Releases) | Leer, sofern nicht erforderlich | Server-Token, sofern erforderlich |
| MinerU API token (Legacy-Releases) | Leer | Nur für ein Release, das `MINERU_API_TOKEN` dokumentiert |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Aus | Aus, sofern die Brücke keinen konfigurierten Proxy verwenden muss |
| Log directory | Optionaler lokaler absoluter Pfad | Optionaler lokaler absoluter Pfad |
| Published download directory | Leer für lokalen stdio | Nur für den gehosteten HTTP-Modus setzen |
| Published download base URL | Leer für lokalen stdio | Öffentliche Download-URL für den gehosteten HTTP-Modus |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio`, wenn CairnMark die Brücke startet |
| HTTP bind host / port | Standardwerte belassen | Wird nur verwendet, wenn der MCP-Server separat gehostet wird |
| Staged upload directory | Optional | Serverseitiges Verzeichnis im gehosteten HTTP-Modus |

**Setzen Sie MinerU API base URL immer explizit.** Manche veröffentlichten
Releases verwenden standardmäßig eine externe IP-Adresse. Verlassen Sie sich
niemals auf diesen Standardwert: Eine weggelassene Adresse kann Dokumente an
einen Server senden, den Sie nicht kontrollieren. Aktuelle Releases dokumentieren
`MINERU_API_KEY`; ältere Releases verwendeten `MINERU_API_TOKEN`. Setzen Sie nur
das Feld, das vom installierten Release unterstützt wird.

Für Remote-Tests überprüfen Sie zunächst selbst die Remote-API, ohne ein Dokument
hochzuladen:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

Bevorzugen Sie ein VPN, einen SSH-Tunnel oder einen HTTPS-Reverse-Proxy. Machen
Sie eine nicht authentifizierte MinerU-API nicht direkt dem öffentlichen Internet
zugänglich.

### Test-Prompts

Nur Health-Test:

> Call `mineru_health`. Report the configured API address, response status, and
> service version or capabilities. Do not upload or parse a document.

Lokaler Parsing-Test:

> Parse the local document at `C:/absolute/path/test.pdf`. Return Markdown,
> preserve headings and tables, and report the exact MinerU tool called,
> elapsed time, completed file count, and failed file count.

Remote-Brückentest:

> Use the configured self-hosted MinerU service to parse
> `C:/absolute/path/test.pdf`. Return only the first two headings and the first
> paragraph, then report whether a ZIP or download URL was created.

Cleanup-Test:

> List what the MinerU log cleanup tool would remove when keeping the last
> seven days. Do not delete anything unless the tool supports a dry run; if it
> does not, explain that and stop.

---

## 3. Community-Paket: `mineru-mcp`

Dieses Paket stellt `parse_documents` und `get_ocr_languages` bereit. Der lokale
Modus wird durch `USE_LOCAL_API=true` gesteuert. PyPI enthält Pakete mit ähnlichen
Namen und Forks, daher sollten Sie bestätigen, dass das installierte Paket genau
[`mineru-mcp`](https://pypi.org/project/mineru-mcp/) ist, und Maintainer und
Routen prüfen, bevor Sie private Dateien verarbeiten.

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

Die Hilfeausgabe bestätigt, dass das Paket erfolgreich importiert wird, ohne den
Server zu starten.

### CairnMark-Service-Werte

| Feld | Wert |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absoluter Pfad, gespeichert in `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Verwenden Sie diese Einstellungswerte für Ihren lokalen Dienst:

| Einstellungsfeld | Wert |
| --- | --- |
| Use local MinerU API | Ein |
| Local MinerU API base URL | `http://127.0.0.1:8100` für das lokale MinerU-4.1.7-Beispiel |
| Remote MinerU API base URL | Beim Standardwert belassen; wird im lokalen Modus ignoriert |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

Die Paket-CLI schreibt Start-Banner in die Standardausgabe, was das stdio-MCP-Protokoll
beschädigt. Der alternative Args-Wert oben startet den Server direkt und hält die
Standardausgabe für MCP-Nachrichten reserviert. Version 1.0.0 verweigert zudem
den Start ohne `MINERU_API_KEY`, auch im lokalen Modus; der nicht leere Platzhalter
`local` erfüllt diese Startprüfung und wird nicht an die lokale Route `/file_parse`
gesendet.

`mineru-mcp==1.0.0` installiert derzeit ein älteres MCP-SDK, das nicht mit
Pydantic 2.14 kompatibel ist. Das Pinnen von Pydantic auf 2.13.5 verhindert, dass
der MCP-Prozess beim Import fehlschlägt. Um eine vorhandene anwendunglokale
Umgebung zu reparieren, führen Sie aus:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

Dieses Abhängigkeits-Pin behebt nur den Prozessstart. Das Community-Paket sendet
Dokumente an `/file_parse`, während MinerU 4.1.7 seinen Verarbeitungs-Workflow
über `/v1/tasks` bereitstellt. Daher kann das Community-Paket keine Dokumente mit
der MinerU-4.1.7-API unter `http://127.0.0.1:8100` parsen, auch wenn `/v1/health`
einen gesunden Zustand meldet. Verwenden Sie für diese API `mineru-selfhosted-mcp`
oder betreiben Sie eine Legacy-MinerU-API, die `/file_parse` implementiert, wenn
Sie das Community-Paket testen.

Test-Prompts:

> Call `get_ocr_languages` and show five language codes, including English if
> available. Do not parse a document.

> Using local API mode, parse `C:/absolute/path/test.pdf` with OCR disabled and
> language `en`. Return the Markdown title and first paragraph, and state the
> output directory.

---

## 4. Offizieller Cloud-Dienst: `mineru-open-mcp`

Dies ist MinerUs offizielles MCP-Paket, aber es wird nicht selbst gehostet. Es
sendet das ausgewählte Dokument an MinerUs Cloud-Dienst. Ohne Token verwendet es
den Flash-Modus: Markdown-only-Ausgabe mit maximal 20 Seiten und 10 MB. Die
aktuelle [MinerU-API-Dokumentation](https://mineru.net/apiManage/docs) beschreibt
diese Flash-Grenzen. Verwenden Sie diesen Modus nicht für vertrauliche Dokumente.

### uv-Cache vorbereiten

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

Drücken Sie `Ctrl+C` und geben Sie dann den Offline-Args-Wert aus:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

### CairnMark-Service-Werte

| Feld | Wert |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Absoluter Pfad, ausgegeben als `$Uvx` |
| Args | Vollständiges einzeiliges JSON, oben ausgegeben |

| Einstellungsfeld | Wert |
| --- | --- |
| MinerU cloud API token | Leer für den Flash-Modus; andernfalls Ihr Token |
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

Verwenden Sie diesen nur, wenn Ihre selbst gehostete API eine synchrone
Multipart-Route bereitstellt, die mit `/file_parse` oder `/v1/file_parse`
kompatibel ist. Die allgemeine `/v1/tasks`-API von MinerU 4.x verwendet Schritte zum
Erstellen, Hochladen, Abfragen und Herunterladen; für diese API ist
`mineru-selfhosted-mcp` zu bevorzugen, anstatt diesen leichtgewichtigen Wrapper
zu erweitern.

Erstellen Sie eine isolierte Umgebung:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Wenn die Wrapper-Umgebung bereits mit Pydantic 2.14 erstellt wurde, reparieren
Sie sie, bevor Sie den Server starten:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

FastMCP 2.11.2 installiert MCP-SDK 1.10.1, das einen internen Pydantic-Helfer
importiert, der in Pydantic 2.14 entfernt wurde. Das Pin auf 2.13.5 hält dieses
SDK importierbar.

Speichern Sie das Folgende als `mcp_tools/mineru-fastmcp-wrapper/server.py`:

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

Starten Sie ihn einmal und drücken Sie `Ctrl+C`, nachdem er den stdio-Wartezustand
erreicht hat:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

### CairnMark-Service-Werte

| Feld | Wert |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Absoluter Pfad, gespeichert in `$WrapperPython` |
| Args | JSON-Array mit dem absoluten `server.py`-Pfad |

Erzeugen Sie das Args-Feld generiert, anstatt maskierte Rückslash-Zeichen einzugeben:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Einstellungsfeld | Wert |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Leer, sofern Ihr Dienst dies nicht erfordert |
| Synchronous parse route | An Ihre API anpassen: `/file_parse` oder `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Wrapper-Test:

> Use `parse_document` on `C:/absolute/path/test.pdf`. Return the Markdown
> title, the first paragraph, and the absolute saved Markdown path.

---

## 6. Aktualisierung, Geheimnisse und Fehlerbehebung

- Einstellungsfelder, die intern mit `env:` vorangestellt sind, werden nur an den
  gestarteten MCP-Prozess übergeben. Passwort-Typ-Felder werden mit CairnMarks
  verschlüsselter Geheimnisbehandlung gespeichert und nicht zu Args hinzugefügt
  oder nach dem Speichern angezeigt.
- Ein Timeout in CairnMark wird in Millisekunden gemessen. `1800000` entspricht
  dem gängigen 1800-Sekunden-Parsing-Timeout der Pakete.
- `spawn ... ENOENT` bedeutet, dass **Command** kein absoluter ausführbarer Pfad ist.
- **Args must be a JSON array of strings** bedeutet, dass das einzeilige JSON-Array
  fehlerhaft ist oder ein PowerShell-Variablenname anstelle seiner Ausgabe eingefügt
  wurde.
- Ein erfolgreicher Health-Check beweist nicht die API-Kompatibilität. Prüfen Sie
  die erwarteten Routen des installierten MCP-Pakets gegen Ihre MinerU-Serverversion.
- Wenn ein Offline-uv-Start fehlschlägt, führen Sie den Online-Cache-Befehl erneut
  aus, lassen Sie ihn starten, drücken Sie `Ctrl+C` und stellen Sie die `--offline`-Args
  wieder her.
- Wählen Sie nach der Aktualisierung eines Pakets **Refresh** in den MCP-Einstellungen
  und prüfen Sie neu erkannte Tool-Namen, bevor Sie sie aktivieren.

Checken Sie diese generierten Speicherorte nicht ein:

| Speicherort | Grund |
| --- | --- |
| `mcp_tools/mineru-*/` | Heruntergeladene Umgebungen, Caches, Wrapper und Ausgabe |
| `services/custom_mcp.json` | Computerspezifische Befehle und Argumente |
| `instance/tools.db` | Lokale Schalter, verschlüsselte Einstellungswerte und zwischengespeicherte Tools |
| `C:/mineru-out` | Geparster Dokumentinhalt |

Für globale Toolschalter, schnellen automatischen Geltungsbereich, Ausführungslimits
und das Aktualisierungsverhalten von Diensten kehren Sie zu
**[MCP tool handling](./mcp-tools.md)** zurück.