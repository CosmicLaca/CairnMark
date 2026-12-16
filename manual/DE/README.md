# CairnMark

---

<img src="static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"> 
<img src="static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"> 

<!-- <img src="static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> <img src="static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32"> <img src="static/icons/flags/es.svg" alt="Español" title="Español" width="32"> <img src="static/icons/flags/pt.svg" alt="Português" title="Português" width="32"> -->

---

[![Lizenz: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: Vorschau](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Plattform: Windows 11 | Linux](https://img.shields.io/badge/platform-Windows%2011%20%7C%20Linux-lightgrey)](#quick-start)
[![Nur lokale Daten](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP-Unterstützung](https://img.shields.io/badge/MCP-supported-8A2BE2)](manual/mcp-tools.md)
[![Letzter Commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub-Sterne](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository-Größe](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Hauptsprache](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Offene Issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit-Aktivität](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Ein privater Chat-Arbeitsbereich auf localhost für lokale und gehostete KI-Modelle mit Unterstützung für MCP-Tools.

**Vorschau-Version · Einzelbenutzer · lokale Daten**

Erstellt von **Primere Development** · [GitHub-Repository](https://github.com/CosmicLaca/CairnMark) · [MIT-Lizenz](LICENSE)

CairnMark vereint Anbieter lokaler und gehosteter Modelle in einer einzigen Browser-Oberfläche. Request-Bodys, Chat-Kontext, Einstellungen und Chat-Verlauf bleiben auf Ihrem Computer gespeichert und lassen sich jederzeit einsehen und überprüfen.

---

<img src="./manual/homepage.jpg" width="98%" alt="Dashboard">

---

## Highlights

- **Chats mit Registerkarten** und **Antwortregisterkarten:** Führen Sie mehrere Unterhaltungen parallel und lassen Sie eine Anfrage mit einem anderen Modell oder anderen Einstellungen erneut beantworten. Eigene Einstellungen für Generierungsparameter pro Registerkarte.
- **Kontextsteuerung:** manuelle Begrenzung des Verlaufs für Modelle mit kleinem Kontextfenster (oder „alles senden“), manuelle und automatische Komprimierung, umkehrbare Komprimierung, Kontextmessung sowie 👍/👎-Verlaufssteuerung pro Antwort.
- **MCP-Tools:** Von llama.cpp und von CairnMark verwaltete Server nebeneinander, optionaler Import aus OpenCode, Tool-Gültigkeitsbereich pro Anfrage sowie automatisches Starten und Stoppen lokaler Endpunkte.
- **Rich-Content-Antworten:** Code mit Syntaxhervorhebung und Speichern-Schaltflächen, HTML- und SVG-Vorschau in der Nachrichtenblase, Download-Karten für Dokumente, Inline-Vorschauen für Bilder, Audio und Video sowie Screenshots von Webseiten-Links.
- **Modellliste:** Fähigkeitskennzeichen (Medien, Tools, Reasoning) und relative Geschwindigkeitsbewertungen, beides als Filter nutzbar.
- **Anhänge:** Bilder, Dokumente, Audio und Video mit FPS-Steuerung und separater Audioanalyse, lokale oder Remote-MinerU-Dokumentverarbeitung sowie ein ausklappbarer Bereich für Chat-Anhänge.
- **Optionale Gewichtungen:** Helfen dem Modell, die aktuelle Anfrage und den neueren Gesprächsverlauf gegenüber älteren Gesprächsrunden zu priorisieren.
- **Suche im Chat:** Automatische oder manuelle #Tags für Antworten, Stichwortsuche und optionale semantische Suche mit lokalen oder Remote-Embeddings.
- **LoRA-Unterstützung:** Konfigurieren Sie LoRA-Adapter über llama.cpp und aktivieren oder deaktivieren Sie diese in der Anwendung.
- **Vorlagen für die Benutzeroberfläche:** Wechseln Sie sofort zwischen den Designs „Standard“, „Minimalistisch“ und „Modern“, ohne die Funktionalität der Seiten zu verändern.
- **Sicherheitsüberwachung für Antworten:** Erkennt verdächtige Befehls-/Tag-Muster in Modellantworten, blockiert markierte Antworten und lässt registrierte MCP-Tools sowie den Update-Ablauf innerhalb der App weiterhin zu. Der rote **Thr. Det.**-Schalter auf der Startseite ist standardmäßig aktiviert und wird bei jeder gesendeten Anfrage modellspezifisch gespeichert. Sein Status gilt global für jeden Antwort-Workflow, der dieses Modell verwendet, einschließlich Chat, Benchmark-Erstellung, Benchmark-Läufe und anderer Funktionen; Seiten ohne den Schalter zeigen den Status über ein Schild-Symbol an. Siehe das [Chat-Handbuch](manual/chat.md#21-streaming-cache-threat-detection-and-abort).

---

## Hauptmerkmale

### Modelleinrichtung

<img src="manual/setup/setup-models.jpg" width="50%" alt="Arbeitsbereich für die Modelleinrichtung">

Verbinden Sie llama.cpp, vLLM, gängige gehostete APIs oder einen benutzerdefinierten OpenAI-kompatiblen Endpunkt. Rufen Sie Modellkataloge ab, schalten Sie Modelle einzeln ein und aus, prüfen Sie die Erreichbarkeit in Echtzeit und speichern Sie gehostete API-Schlüssel verschlüsselt.

**[Einrichtung und Fehlerbehebung für Modellanbieter →](manual/model-setup.md)**

### Chat-Arbeitsbereich

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Chat-Arbeitsbereich">

Chatten Sie mit jedem aktivierten Modell – mit gespeicherten System-Prompts, Generierungssteuerung, Markdown-Streaming, Dateianhängen und Kontextmessung. Speichern, importieren und exportieren Sie Unterhaltungen. Fehlgeschlagene Anfragen bleiben als Diagnoseantworten mit vollständigem Request-Body sichtbar.

**[Chat, Anhänge, Kontext und gespeicherte Unterhaltungen →](manual/chat.md)**

### Vorlagen für die Benutzeroberfläche

Verwenden Sie die Auswahl „**Vorlage**“ am unteren Rand der linken Seitenleiste, um die Benutzeroberfläche sofort zu ändern. Die ausgewählte Vorlage wird für spätere Seiten und Browsersitzungen gespeichert.

- **Standard** behält das ursprüngliche CairnMark-Design bei.
- **Minimalistisch** bietet einen zurückhaltenden, kontrastreichen Arbeitsbereich.
- **Modern** bietet einen dunklen, futuristischen Arbeitsbereich mit klar abgegrenzten Bereichen und Steuerelementen.

Alle Vorlagen verwenden dieselben Seiten, Steuerelemente sowie denselben HTML- und JavaScript-Code. Es werden lediglich die passenden CSS-Dateien aus dem ausgewählten Vorlagenverzeichnis geladen, sodass alle Anwendungsfunktionen und Element-IDs über alle Designs hinweg konsistent bleiben.

### MCP-Tools

<img src="manual/tools/tool-setting.jpg" width="50%" alt="MCP-Tool-Einstellungen">

Globale, dienstbezogene und Subtool-Schalter schränken ein, welche Tools das Modell aufrufen kann. Ausführungsbeschränkungen, Richtlinien zur Tool-Nutzung und Einstellungen für die Webseiten-Vorschau werden lokal gespeichert. In jeder Antwort wird angezeigt, welche Tools verwendet wurden.

- **[Umgang mit MCP-Tools](manual/mcp-tools.md)**
- **[Lokale SearXNG-Einrichtung und direkte Tests](manual/tool-setup.md)**
- **[Wetter, Aktien, AntV-Diagramm, LibreOffice](manual/mcp-tools-examples.md)**
- **[Beispiele zu Wikipedia und Yahoo Finance](manual/mcp-tools-examples-2.md)**
- **[Beispiel zum offiziellen Time-MCP](manual/mcp-tools-examples-3.md)**
- **[MinerU-MCP: Installation und Tests](manual/mcp-tools-examples-mineru.md)**
- **[ComfyUI-MCP: Einstellungen und Verwendung](manual/mcp-tools-examples-comfyui.md)**
- **[OS-Info-MCP: Einstellungen und Verwendung](manual/mcp-tools-examples-os.md)**
- **[ffmpeg-MCP: Einstellungen und Verwendung](manual/mcp-tools-example-ffmpeg.md)**

### Erstellung und Überprüfung von Benchmarks (in Arbeit)

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Benchmark-Ersteller">

Generieren Sie Benchmark-JSON aus Themen und benutzerdefinierten Prompts, ordnen Sie Dateien nach Kategorie und Schwierigkeitsgrad, bearbeiten Sie Metadaten und führen Sie jede Anfrage mit einem aktivierten Modell aus.

**[Benchmarks erstellen, durchsuchen und ausführen →](manual/benchmarks.md)**

Bewertung, Verlauf und Export von Benchmark-Ergebnissen, Konten sowie Mehrbenutzer-Hosting sind in dieser Vorschau noch nicht implementiert.

---

## Schnellstart

Voraussetzungen: Python 3.14, ein lokaler Modellserver oder ein API-Schlüssel eines gehosteten Anbieters sowie FFmpeg im `PATH` für die Audio- und Videokonvertierung.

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

Öffnen Sie [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark ist ausschließlich an `127.0.0.1` gebunden.

**[Installation, Backups, Fehlerbehebung und Entwicklung →](manual/getting-started.md)**

### Erster Arbeitsablauf

1. Konfigurieren und aktivieren Sie einen Anbieter unter **Modelle einrichten**.
2. Wählen Sie unter **Startseite** ein Modell aus und senden Sie eine Testnachricht.
3. Optional: Erstellen Sie unter **Benchmark-JSON erstellen** ein Prompt-Set und führen Sie es über **Benchmark ausführen** aus.

Einstellungen, Chat-Verlauf und Benchmark-Dateien verbleiben auf Ihrem Computer. Anfragen an gehostete Modelle unterliegen den Nutzungsbedingungen und Datenschutzrichtlinien des jeweiligen Anbieters.

---

## Version und Updates

In der oberen Leiste werden neben **Lokaler Arbeitsbereich** die Release-Bezeichnung und die Version angezeigt. Über das Git-Symbol wird das Repository geöffnet. Versionen folgen dem Format `Major.Minor.Patch`; die Patch-Nummer richtet sich nach den Git-Commits.

Bei Installationen, die mit `git clone` durchgeführt wurden, vergleicht CairnMark einmal täglich den lokalen `main`-Branch mit dem öffentlichen Repository. Wenn ein neuerer Commit vorliegt, wird eine Schaltfläche **Update** angezeigt. Sie aktualisiert das Repository per Fast-Forward und startet den Server über `run.bat` oder `run.sh` neu; ein mit `--dev` gestarteter Server wird im Entwicklungsmodus neu gestartet.

Aktualisierungen werden blockiert, wenn sich die Installation nicht auf dem `main`-Branch befindet, versionierte Dateien lokale Änderungen enthalten oder es sich bei der Installation nicht um einen Git-Klon handelt. Die Ausgabe der Aktualisierung sowie Fehler beim Neustart werden in die Datei `instance/application-update.log` geschrieben.

---

## Handbuch

- [Installation, lokale Daten, Sicherungen und Entwicklung](manual/getting-started.md)
- [Einrichtung der Modellanbieter](manual/model-setup.md)
- [Chat-Arbeitsbereich](manual/chat.md)
- [Umgang mit MCP-Tools](manual/mcp-tools.md)
- [Einrichtung von MCP-Tools und lokalem SearXNG](manual/tool-setup.md)
- [Beispiele für Wetter, Aktien, AntV-Diagramme und LibreOffice](manual/mcp-tools-examples.md)
- [MCP-Beispiele für Wikipedia und Yahoo Finance](manual/mcp-tools-examples-2.md)
- [Beispiel zum offiziellen Time-MCP](manual/mcp-tools-examples-3.md)
- [MinerU-MCP: Installation und Tests](manual/mcp-tools-examples-mineru.md)
- [ComfyUI-MCP: Einstellungen und Verwendung](manual/mcp-tools-examples-comfyui.md)
- [Benchmark-Workflow](manual/benchmarks.md)

---

## Lizenz

CairnMark wird unter der [MIT-Lizenz](LICENSE) veröffentlicht. Copyright (c) 2026 Primere Development.
