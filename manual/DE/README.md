# CairnMark

---

| <a href="../../README.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="README.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/README.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](../../LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Ein privater Chat-Arbeitsbereich auf localhost für lokale und gehostete KI-Modelle mit Unterstützung für MCP-Tools.

**Vorschau-Version · Einzelbenutzer · lokale Daten**

Erstellt von **Primere Development** · [GitHub-Repository](https://github.com/CosmicLaca/CairnMark) · [MIT-Lizenz](../../LICENSE)

CairnMark bringt lokale und gehostete Modellanbieter in einer Browser-Oberfläche zusammen. Request-Bodies, Chat-Kontext, Einstellungen und Chat-Verlauf bleiben auf Ihrem Computer und sind jederzeit einsehbar.

---

<img src="../homepage.jpg" width="98%" alt="Dashboard">

---

## Highlights

- **Chat-Tabs** und **Antwort-Tabs**: Führen Sie parallele Konversationen und beantworten Sie einen Prompt erneut mit einem anderen Modell oder anderen Einstellungen. Individuelle Einstellungen pro Tab für die Generierungsparameter.
- **Kontextsteuerung:** Manuelles Verlaufslimit für Modelle mit kleinem Kontext (oder alles senden), manuelle und automatische Kompaktierung, rückgängig machbare Kompaktierung, Kontextmessung und 👍/👎-Verlaufskontrolle pro Antwort.
- **MCP-Tools:** llama.cpp-verwaltete und CairnMark-verwaltete Server nebeneinander, optionaler Import aus OpenCode, Tool-Umfang pro Request sowie automatischer Start- und Stoppvorgang lokaler Endpunkte.
- **Rich Replies:** Code mit Syntax-Highlighting und Speichern-Schaltflächen, HTML- und SVG-Vorschau in der Bubble, Dokument-Download-Karten, Inline-Vorschau für Bilder, Audio und Video sowie Screenshots von Webseiten-Links.
- **Modellliste:** Fähigkeits-Flags (Medien, Tools, Reasoning) und relative Geschwindigkeitsbewertungen, beide als Filter nutzbar.
- **Anhänge:** Bilder, Dokumente, Audio und Video mit FPS-Steuerung und separater Audioanalyse, lokale oder Remote-Dokumentverarbeitung mit MinerU sowie ein Chat-Anhänge-Akkordeon.
- **Optionale Weights:** Helfen dem Modell, den aktuellen Request und den neueren Konversationskontext gegenüber älteren Turns zu priorisieren.
- **Suche im Chat:** Automatische oder manuelle Antwort-#tags, Stichwortsuche und optionale semantische Suche mit lokalem oder Remote-Embedding.
- **LoRA-Unterstützung:** Richten Sie LoRA-Adapter über llama.cpp ein und verwenden oder deaktivieren Sie diese in der Anwendung.
- **Unterstützung für Speculative Decoding:** **MTP** (einschließlich integriertem MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** und **n-gram**
- **Interface-Vorlagen:** Wechseln Sie sofort zwischen den Designs Default, Minimalist und Modern, ohne dass sich die Seitenfunktionalität ändert.
- **Safety Guard für Antworten:** Erkennt verdächtige Befehls-/Tag-Muster in Modellantworten, blockiert markierte Antworten und lässt registrierte In-App-MCP-Tools/den Update-Flow zu. Der rote Schalter **Thr. Det.** auf der Startseite ist standardmäßig aktiviert und wird pro Modell gespeichert, wenn ein Request gesendet wird. Sein Zustand gilt global für jeden Antwort-Workflow, der dieses Modell verwendet, einschließlich Chat, Benchmark-Erstellung, Benchmark-Läufen und anderer Funktionen; Seiten ohne den Schalter zeigen seinen Zustand mit einem Shield-Badge an. Siehe das [Chat-Handbuch](chat.md#21-streaming-cache-gewichte-bedrohungserkennung-und-abbruch).
- **Speichern/Export:** **.txt** als Klartext, **.md** als Markdown formatiert, **.rtf** und **.pdf** als Export für die gesamte Antwort

---

## Hauptfunktionen

### Modell-Setup

<img src="../setup/setup-models.jpg" width="50%" alt="Modell-Setup-Arbeitsbereich">

Verbinden Sie llama.cpp, vLLM, die wichtigsten gehosteten APIs oder einen benutzerdefinierten OpenAI-kompatiblen Endpunkt. Rufen Sie Modellkataloge ab, schalten Sie Modelle einzeln ein und aus, prüfen Sie die Live-Erreichbarkeit und speichern Sie API-Keys gehosteter Anbieter verschlüsselt.

**[Modellanbieter-Setup und Fehlerbehebung →](model-setup.md)**

### Chat-Arbeitsbereich

<img src="../chat/chat-main.jpg" width="50%" alt="Chat-Arbeitsbereich">

Chatten Sie mit jedem aktivierten Modell mithilfe gespeicherter System-Prompts, Generierungssteuerung, Streaming-Markdown, Anhängen und Kontextmessung. Speichern, importieren und exportieren Sie Konversationen. Fehlgeschlagene Requests bleiben als diagnostische Antworten mit dem vollständigen Request-Body sichtbar.

**[Chat, Anhänge, Kontext und gespeicherte Konversationen →](chat.md)**

### Interface-Vorlagen

Verwenden Sie den **Template**-Selektor im unteren Bereich der linken Seitenleiste, um die Oberfläche sofort zu ändern. Die ausgewählte Vorlage wird für spätere Seiten und Browser-Sitzungen gespeichert.

- **Default** behält das ursprüngliche CairnMark-Design bei.
- **Minimalist** bietet einen zurückhaltenden, hochkontrastreichen Arbeitsbereich.
- **Modern** bietet einen dunklen, futuristischen Arbeitsbereich mit deutlich abgegrenzten Panels und Bedienelementen.

Vorlagen verwenden dieselben Seiten und Bedienelemente sowie dasselbe HTML und JavaScript. Es werden nur die passenden CSS-Dateien aus dem ausgewählten Vorlagenverzeichnis geladen, sodass alle Anwendungsfunktionen und Element-Identifikatoren über die Designs hinweg konsistent bleiben.

### MCP-Tools

<img src="../tools/tool-setting.jpg" width="50%" alt="MCP-Tool-Einstellung">

Globale, Service- und Subtool-Schalter begrenzen, was das Modell aufrufen kann. Ausführungslimits, Tool-Use-Policy und Webseitenvorschau-Einstellungen werden lokal gespeichert. Jede Antwort zeigt, welche Tools sie verwendet hat.

- **[MCP-Tool-Handhabung](mcp-tools.md)**
- **[Lokales SearXNG-Setup und direkte Tests](tool-setup.md)**
- **[Weather, Stock, AntV Chart, LibreOffice](mcp-tools-examples.md)**
- **[Wikipedia- und Yahoo-Finance-Beispiele](mcp-tools-examples-2.md)**
- **[Offizielles Time-MCP-Beispiel](mcp-tools-examples-3.md)**
- **[MinerU MCP-Installation und Tests](mcp-tools-examples-mineru.md)**
- **[ComfyUI MCP-Einstellungen und Verwendung](mcp-tools-examples-comfyui.md)**
- **[OS-Info-MCP-Einstellungen und Verwendung](mcp-tools-examples-os.md)**
- **[ffmpeg MCP-Einstellungen und Verwendung](mcp-tools-example-ffmpeg.md)**
- **[LanguageTool MCP-Installation und -Setup](mcp-tools-examples-languagetool.md)**

### Benchmark-Erstellung und -Prüfung

<img src="../benchmark/create-benchmark.jpg" width="50%" alt="Benchmark-Ersteller">

Erzeugen Sie Benchmark-JSON aus Themen und benutzerdefinierten Prompts, organisieren Sie Dateien nach Kategorie und Schwierigkeit, bearbeiten Sie Metadaten und führen Sie jeden Request gegen ein aktiviertes Modell aus.

**[Benchmark-Erstellung, -Durchsicht und -Ausführung →](benchmarks.md)**

Evaluation, Benchmark-Ergebnisverlauf und -Export, Konten und Multi-User-Hosting sind in dieser Vorschau nicht implementiert.

---

## Schnellstart

Anforderungen: Python 3.14, ein lokaler Modellserver oder ein API-Key eines gehosteten Anbieters sowie FFmpeg im `PATH` für Audio- und Videokonvertierung.

**Windows 11**

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

**Linux**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Öffnen Sie [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark bindet sich nur an `127.0.0.1`.

**[Installation, Backups, Fehlerbehebung und Entwicklung →](getting-started.md)**

### Erster Workflow

1. Konfigurieren und aktivieren Sie einen Anbieter unter **Setup models**.
2. Wählen Sie auf **Home** ein Modell aus und senden Sie eine Testnachricht.
3. Optional: Erzeugen Sie einen Prompt-Satz unter **Create benchmark JSON** und führen Sie ihn über **Run benchmark** aus.

Einstellungen, Chat-Verlauf und Benchmark-Dateien bleiben auf Ihrem Computer. Requests an gehostete Modelle folgen den Bedingungen und der Datenschutzrichtlinie dieses Anbieters.

---

## Version und Updates

Die obere Leiste zeigt das Release-Label und die Version neben **Local workspace** an. Das Git-Symbol öffnet das Repository. Versionen verwenden `Major.Minor.Patch`; die Patch-Nummer folgt den Git-Commits.

Bei Installationen, die mit `git clone` erstellt wurden, vergleicht CairnMark den lokalen `main`-Branch einmal täglich mit dem öffentlichen Repository. Eine **Update**-Schaltfläche erscheint, wenn ein neuerer Commit existiert. Sie führt ein Fast-Forward des Repositorys durch und startet den Server über `run.bat` oder `run.sh` neu; ein mit `--dev` gestarteter Server startet im Entwicklungsmodus neu.

Updates werden blockiert, wenn die Installation nicht auf `main` ist, verfolgte Dateien lokale Änderungen aufweisen oder die Installation kein Git-Clone ist. Update-Ausgaben und Neustartfehler werden in `instance/application-update.log` geschrieben.

---

## Handbuch

- [Installation, lokale Daten, Backups und Entwicklung](getting-started.md)
- [Modellanbieter-Setup](model-setup.md)
- [Chat-Arbeitsbereich](chat.md)
- [MCP-Tool-Handhabung](mcp-tools.md)
- [MCP-Tool-Setup und lokales SearXNG-Setup](tool-setup.md)
- [Beispiele für Weather, Stock, AntV Chart, LibreOffice](mcp-tools-examples.md)
- [Wikipedia- und Yahoo-Finance-MCP-Beispiele](mcp-tools-examples-2.md)
- [Offizielles Time-MCP-Beispiel](mcp-tools-examples-3.md)
- [MinerU MCP-Installation und Tests](mcp-tools-examples-mineru.md)
- [ComfyUI MCP-Einstellungen und Verwendung](mcp-tools-examples-comfyui.md)
- [Benchmark-Workflow](benchmarks.md)

---

## Lizenz

CairnMark wird unter der [MIT-Lizenz](../../LICENSE) veröffentlicht. Copyright (c) 2026 Primere Development.