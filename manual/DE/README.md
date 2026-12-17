# CairnMark

---

<a href="../../README.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="README.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 

<!-- <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32"> <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" width="32"> <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" width="32"> -->

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows 11 | Linux](https://img.shields.io/badge/platform-Windows%2011%20%7C%20Linux-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](manual/mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Ein privater, lokaler Chat-Arbeitsbereich für lokale und gehostete KI-Modelle mit MCP-Tool-Unterstützung.

**Vorschau-Version · Einzelbenutzer · lokale Daten**

Erstellt von **Primere Development** · [GitHub-Repository](https://github.com/CosmicLaca/CairnMark) · [MIT-Lizenz](LICENSE)

CairnMark vereint lokale und gehostete Modellanbieter in einer Browser-Oberfläche. Anfrage-Body, Chat-Kontext, Einstellungen und Chat-Verlauf bleiben auf Ihrem Computer und bleiben einsehbar.

---

<img src="./manual/homepage.jpg" width="98%" alt="Dashboard">

---

## Highlights

- **Chat-Tabs** und **Antwort-Tabs**: Führen Sie parallele Konversationen und beantworten Sie eine Eingabe mit einem anderen Modell oder anderen Einstellungen erneut. Individuelle Einstellungen pro Tab für Generierungsparameter.
- **Kontextsteuerung:** Manuelles Geschichtslimit für Modelle mit kleinem Kontext (oder alles senden), manuelle und automatische Kompaktierung, rückgängig machbare Kompaktierung, Kontextmessung und 👍/👎-Verlaufskontrolle pro Antwort.
- **MCP-Tools:** llama.cpp-verwaltete und CairnMark-verwaltete Server nebeneinander, optionaler Import aus OpenCode, Tool-Bereich pro Anfrage und automatischer Start- und Stoppvorgang lokaler Endpunkte.
- **Rich Replies:** Syntaxhervorgehobener Code mit Speichern-Schaltflächen, HTML- und SVG-Vorschau in der Blase, Dokument-Download-Karten, Inline-Bild-, Audio- und Video-Vorschauen sowie Screenshots von Webseit-Links.
- **Modellliste:** Fähigkeitsmerkmale (Medien, Tools, Reasoning) und relative Geschwindigkeitsbewertungen, beide als Filter nutzbar.
- **Anhänge:** Bilder, Dokumente, Audio und Video mit FPS-Steuerung und separater Audioanalyse, lokale oder remote MinerU-Dokumentverarbeitung und ein Chat-Anhänge-Akkordeon.
- **Optionale Gewichte:** Hilft dem Modell, die aktuelle Anfrage und den neueren Konversationskontext gegenüber älteren Wendungen zu priorisieren.
- **Suche im Chat:** Automatische oder manuelle Antwort-#Tags, Stichwortsuche und optionale semantische Suche mit lokalem oder remote Embedding
- **LoRA-Unterstützung** Richten Sie LoRA-Adapter über llama.cpp ein und verwenden oder deaktivieren Sie diese in der Anwendung
- **Interface-Vorlagen:** Wechselt sofort zwischen den Designs Standard, Minimalistisch und Modern, ohne die Seitenfunktionalität zu ändern.
- **Antwort-Sicherheitswächter:** Erkennt verdächtige Befehls-/Tag-Muster in Modellantworten, blockiert markierte Antworten und lässt registrierte In-App-MCP-Tools/Update-Flows zu. Der rote **Thr. Det.**-Schalter auf der Startseite ist standardmäßig aktiviert und wird pro Modell gespeichert, wenn eine Anfrage gesendet wird. Sein Zustand gilt global für jeden Antwort-Workflow, der dieses Modell verwendet, einschließlich Chat, Benchmark-Erstellung, Benchmark-Läufen und anderer Funktionen; Seiten ohne den Schalter zeigen seinen Zustand mit einem Schild-Abzeichen an. Siehe [Chat-Handbuch](manual/chat.md#21-streaming-cache-threat-detection-and-abort).

---

## Hauptfunktionen

### Modellkonfiguration

<img src="manual/setup/setup-models.jpg" width="50%" alt="Modellkonfigurations-Arbeitsbereich">

Verbinden Sie llama.cpp, vLLM, wichtige gehostete APIs oder einen benutzerdefinierten OpenAI-kompatiblen Endpunkt. Entdecken Sie Modellkataloge, schalten Sie Modelle einzeln ein und aus, prüfen Sie die Live-Erreichbarkeit und halten Sie gehostete API-Schlüssel ruhend verschlüsselt.

**[Modellanbieter-Konfiguration und Fehlerbehebung →](manual/model-setup.md)**

### Chat-Arbeitsbereich

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Chat-Arbeitsbereich">

Chatten Sie mit jedem aktivierten Modell unter Verwendung gespeicherter System-Prompts, Generierungssteuerungen, streamendem Markdown, Anhängen und Kontextmessung. Speichern, importieren und exportieren Sie Konversationen. Fehlgeschlagene Anfragen bleiben als diagnostische Antworten mit dem vollständigen Anfrage-Body sichtbar.

**[Chat, Anhänge, Kontext und gespeicherte Konversationen →](manual/chat.md)**

### Interface-Vorlagen

Verwenden Sie den **Vorlagen**-Selektor in der Nähe des unteren Teils der linken Seitenleiste, um die Oberfläche sofort zu ändern. Die ausgewählte Vorlage wird für spätere Seiten und Browser-Sitzungen gespeichert.

- **Standard** behält das ursprüngliche CairnMark-Design bei.
- **Minimalistisch** bietet einen zurückhaltenden, hochkontrastreichen Arbeitsbereich.
- **Modern** bietet einen dunklen, futuristischen Arbeitsbereich mit deutlich abgegrenzten Panels und Steuerungen.

Vorlagen verwenden dieselben Seiten, Steuerungen, HTML und JavaScript. Nur die passenden CSS-Dateien werden aus dem ausgewählten Vorlagenverzeichnis geladen, sodass alle Anwendungsfunktionen und Element-Bezeichner über alle Designs hinweg konsistent bleiben.

### MCP-Tools

<img src="manual/tools/tool-setting.jpg" width="50%" alt="MCP-Tool-Einstellung">

Globale, Service- und Subtool-Schalter begrenzen, was das Modell aufrufen kann. Ausführungslimits, Tool-Nutzungsrichtlinie und Webseitenvorschau-Einstellungen werden lokal gespeichert. Jede Antwort zeigt, welche Tools sie verwendet hat.

- **[MCP-Tool-Verwaltung](manual/mcp-tools.md)**
- **[Lokale SearXNG-Einrichtung und direkte Tests](manual/tool-setup.md)**
- **[Wetter, Aktien, AntV Chart, LibreOffice](manual/mcp-tools-examples.md)**
- **[Wikipedia- und Yahoo-Finance-Beispiele](manual/mcp-tools-examples-2.md)**
- **[Offizielles Time MCP-Beispiel](manual/mcp-tools-examples-3.md)**
- **[MinerU MCP-Installation und Tests](manual/mcp-tools-examples-mineru.md)**
- **[ComfyUI MCP-Einstellungen und Verwendung](manual/mcp-tools-examples-comfyui.md)**
- **[OS-Info MCP-Einstellungen und Verwendung](manual/mcp-tools-examples-os.md)**
- **[ffmpeg MCP-Einstellungen und Verwendung](manual/mcp-tools-example-ffmpeg.md)**
- **[LanguageTool MCP-Installation und Einrichtung](manual/mcp-tools-examples-languagetool.md)**

### Benchmark-Erstellung und -Überprüfung

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Benchmark-Ersteller">

Generieren Sie Benchmark-JSON aus Themen und benutzerdefinierten Prompts, organisieren Sie Dateien nach Kategorie und Schwierigkeit, bearbeiten Sie Metadaten und führen Sie jede Anfrage gegen ein aktiviertes Modell aus.

**[Benchmark-Erstellung, Durchsuchen und Ausführung →](manual/benchmarks.md)**

Evaluierung, Benchmark-Ergebnisverlauf und -Export, Konten und Multi-Benutzer-Hosting sind in dieser Vorschau nicht implementiert.

---

## Schnellstart

Anforderungen: Python 3.14, ein lokaler Modellserver oder ein API-Schlüssel eines gehosteten Anbieters und FFmpeg im `PATH` für Audio- und Videokonvertierung.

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

Öffnen Sie [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark bindet nur an `127.0.0.1`.

**[Installation, Sicherungen, Fehlerbehebung und Entwicklung →](manual/getting-started.md)**

### Erster Arbeitsablauf

1. Konfigurieren und aktivieren Sie einen Anbieter unter **Setup models**.
2. Wählen Sie ein Modell auf **Home** aus und senden Sie eine Testnachricht.
3. Optional: Generieren Sie einen Prompt-Satz unter **Create benchmark JSON** und führen Sie ihn von **Run benchmark** aus.

Einstellungen, Chat-Verlauf und Benchmark-Dateien bleiben auf Ihrem Computer. Anfragen an gehostete Modelle folgen den Nutzungsbedingungen und der Datenschutzrichtlinie dieses Anbieters.

---

## Version und Updates

Die obere Leiste zeigt das Release-Label und die Version neben **Local workspace**. Das Git-Symbol öffnet das Repository. Versionen verwenden `Major.Minor.Patch`; die Patch-Nummer folgt den Git-Commits.

Für Installationen, die mit `git clone` erstellt wurden, vergleicht CairnMark den lokalen `main`-Zweig einmal täglich mit dem öffentlichen Repository. Eine **Update**-Schaltfläche erscheint, wenn ein neuerer Commit existiert. Sie führt das Repository fast-forward aus und startet den Server über `run.bat` oder `run.sh` neu; ein mit `--dev` gestarteter Server startet im Entwicklungsmodus neu.

Updates werden blockiert, wenn die Installation nicht auf `main` ist, verfolgte Dateien lokale Änderungen aufweisen oder die Installation kein Git-Clone ist. Update-Ausgabe und Neustartfehler werden in `instance/application-update.log` geschrieben.

---

## Handbuch

- [Installation, lokale Daten, Sicherungen und Entwicklung](manual/getting-started.md)
- [Modellanbieter-Konfiguration](manual/model-setup.md)
- [Chat-Arbeitsbereich](manual/chat.md)
- [MCP-Tool-Verwaltung](manual/mcp-tools.md)
- [MCP-Tool- und lokale SearXNG-Einrichtung](manual/tool-setup.md)
- [Wetter-, Aktien-, AntV-Chart- und LibreOffice-Beispiele](manual/mcp-tools-examples.md)
- [Wikipedia- und Yahoo-Finance-MCP-Beispiele](manual/mcp-tools-examples-2.md)
- [Offizielles Time MCP-Beispiel](manual/mcp-tools-examples-3.md)
- [MinerU MCP-Installation und Tests](manual/mcp-tools-examples-mineru.md)
- [ComfyUI MCP-Einstellungen und Verwendung](manual/mcp-tools-examples-comfyui.md)
- [Benchmark-Arbeitsablauf](manual/benchmarks.md)

---

## Lizenz

CairnMark wird unter der [MIT-Lizenz](LICENSE) veröffentlicht. Copyright (c) 2026 Primere Development.