# CairnMark

---

| <a href="../../README.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="README.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/README.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](manual/mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Ein privater Chat-Arbeitsbereich für Localhost mit lokalen und gehosteten KI-Modellen, mit MCP-Tool-Unterstützung.

**Preview-Release · Einzelbenutzer · lokale Daten**

Erstellt von **Primere Development** · [GitHub-Repository](https://github.com/CosmicLaca/CairnMark) · [MIT-Lizenz](LICENSE)

CairnMark bietet eine Browser-Oberfläche für lokale und gehostete Modell-Provider. Request-Bodies, Chat-Kontext, Einstellungen und Chat-Verlauf werden auf dem lokalen Computer gespeichert und können dort eingesehen werden. Requests an gehostete Modelle unterliegen den Nutzungsbedingungen und der Datenschutzrichtlinie des Providers.

---

<img src="./manual/homepage.jpg" width="98%" alt="Dashboard">

---

## Hauptfunktionen

### Modelleinrichtung

<img src="manual/setup/setup-models.jpg" width="50%" alt="Arbeitsbereich für die Modelleinrichtung">

Unterstützte Provider: llama.cpp, vLLM, wichtige gehostete APIs und benutzerdefinierte OpenAI-kompatible Endpunkte. Die Seite erkennt Modellkataloge, schaltet Modelle einzeln ein und aus und prüft die Live-Erreichbarkeit. Gehostete API-Keys werden verschlüsselt gespeichert.

**[Einrichtung von Modell-Providern und Fehlerbehebung →](manual/model-setup.md)**

---

### Chat-Arbeitsbereich

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Chat-Arbeitsbereich">

Der Chat-Arbeitsbereich funktioniert mit jedem aktivierten Modell. Er bietet gespeicherte System-Prompts, Generierungssteuerungen, streamende Markdown-Antworten, Anhänge und Kontextmessung. Unterhaltungen können gespeichert, importiert und exportiert werden. Ein fehlgeschlagener Request bleibt als Diagnoseantwort mit dem vollständigen Request-Body sichtbar.

- **Tabs:** parallele Unterhaltungen mit individuellen Generierungseinstellungen pro Tab. **Antwort-Tabs** enthalten wiederholte Antworten auf einen Prompt von anderen Modellen oder Einstellungen.
- **Kontext:** manuelles Verlauf limit oder vollständiger Verlauf, manuelle und automatische Komprimierung (rückgängig machbar), Kontextmessung und 👍/👎-Verlaufskontrolle pro Antwort. Optionale **Weights** priorisieren den aktuellen Request und neueren Kontext gegenüber älteren Runden.
- **Antworten:** code mit Syntax-Highlighting und Speicher-Schaltflächen, HTML- und SVG-Vorschau, Dokument-Download-Karten, Inline-Vorschau für Bilder, Audio und Video sowie Screenshots von Webseit-Links. Antworten werden als `.txt`, `.md`, `.rtf` und `.pdf` exportiert.
- **Modellliste:** Capability-Flags (Medien, Tools, Reasoning) und relative Geschwindigkeitsbewertungen, beide als Filter nutzbar.
- **Anhänge:** Bilder, Dokumente, Audio und Video, mit FPS-Steuerung und separater Audioanalyse für Video. Dokumente werden lokal oder von einer Remote-MinerU-Instanz verarbeitet. Ein Akkordeon „Chat-Anhänge“ listet die Dateien eines Tabs auf.
- **Suche:** automatische oder manuelle Antwort-`#tags`, Stichwortsuche und optionale semantische Suche mit einem lokalen oder Remote-Embedding-Modell.
- **LoRA:** über llama.cpp konfigurierte LoRA-Adapter können in der Anwendung aktiviert oder deaktiviert werden.
- **Spekulatives Decoding:** **MTP** (einschließlich integriertem MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** und **n-gram**.
- **Safety Guard für Antworten:** erkennt verdächtige Befehls- und Tag-Muster in Modellantworten und blockiert markierte Antworten. In-App registrierte MCP-Tools und der Update-Flow bleiben erlaubt. Der rote Schalter **Thr. Det.** auf der Startseite ist standardmäßig aktiviert. Er wird beim Senden eines Requests pro Modell gespeichert und gilt für jeden Antwort-Workflow dieses Modells, einschließlich Chat und Benchmarks. Seiten ohne den Schalter zeigen seinen Zustand als Shield-Badge an. Details: [Chat-Handbuch](manual/chat.md#21-streaming-cache-threat-detection-and-abort).
- **Tiefgreifende Wartung auf Datenebene** für Modelleigenschaften, Benchmarks und Chats.

**[Chat, Anhänge, Kontext und gespeicherte Unterhaltungen →](manual/chat.md)**

---

### Interface-Vorlagen

Der **Template**-Selektor in der Nähe des unteren Bereichs der linken Seitenleiste ändert das Interface sofort. Die Auswahl wird für spätere Seiten und Browser-Sitzungen gespeichert.

- **Default:** das ursprüngliche CairnMark-Design.
- **Minimalist:** ein zurückhaltender, kontrastreicher Arbeitsbereich.
- **Modern:** ein dunkler Arbeitsbereich mit deutlich abgegrenzten Panels und Steuerelementen.

Alle Vorlagen bieten dieselben Seiten und Steuerelemente.

---

### MCP-Tools

<img src="manual/tools/tool-setting.jpg" width="50%" alt="MCP-Tool-Einstellung">

MCP-Server, die von llama.cpp und von CairnMark verwaltet werden, stehen nebeneinander zur Verfügung. Server können aus OpenCode importiert werden. Lokale Endpunkte werden automatisch gestartet und gestoppt. Globale Schalter, Service-Schalter und Subtool-Schalter begrenzen, was ein Modell aufrufen kann, und der Tool-Umfang kann pro Request festgelegt werden. Ausführungslimits, Tool-Use-Policy und Einstellungen für die Webseitenvorschau werden lokal gespeichert. Jede Antwort zeigt die von ihr verwendeten Tools an.

**[MCP-Tool-Verarbeitung →](manual/mcp-tools.md)**

Einrichtungsanleitungen und Beispiele sind unter [Handbuch](#manual) aufgeführt.

---

### Benchmark-Erstellung und -Prüfung

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Benchmark-Ersteller">

Der Benchmark-Workflow erzeugt Benchmark-JSON-Dateien aus Themen und benutzerdefinierten Prompts und organisiert sie nach Kategorie und Schwierigkeit. Metadaten sind bearbeitbar. Jedes Element wird gegen ein aktiviertes Modell ausgeführt. Aufgezeichnete Antworten werden bewertet und in Diagrammen und Tabellen verglichen.

**[Benchmark-Erstellung, Durchsuchen, Ausführung, Auswertung und Ergebnisse →](manual/benchmarks.md)**

In dieser Preview nicht implementiert: Benchmark-Ergebnisverlauf, Konten und Multi-User-Hosting.

---

## Schnellstart

Anforderungen: Python 3.14, ein lokaler Modellserver oder ein API-Key eines gehosteten Providers sowie FFmpeg im `PATH` für Audio- und Videokonvertierung.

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

**macOS**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Die Anwendung ist unter [http://127.0.0.1:5000](http://127.0.0.1:5000) verfügbar. CairnMark bindet nur an `127.0.0.1`.

**[Installation, Backups, Fehlerbehebung und Entwicklung →](manual/getting-started.md)**

---

### Erster Workflow

1. Ein Provider wird auf **Setup models** konfiguriert und aktiviert.
2. Auf **Home** wird ein Modell ausgewählt und eine Testnachricht gesendet.
3. Optional: Auf **Create benchmark JSON** wird ein Prompt-Set erzeugt und über **Run benchmark** ausgeführt.

Einstellungen, Chat-Verlauf und Benchmark-Dateien bleiben auf dem lokalen Computer.

---

## Version und Updates

Die obere Leiste zeigt das Release-Label und die Version neben **Local workspace** an. Das Git-Symbol öffnet das Repository. Versionen verwenden `Major.Minor.Patch`. Die Patch-Nummer folgt den Git-Commits.

Bei Installationen, die mit `git clone` erstellt wurden, vergleicht CairnMark den lokalen `main`-Branch einmal täglich mit dem öffentlichen Repository. Eine **Update**-Schaltfläche erscheint, wenn ein neuerer Commit existiert. Das Update führt das Repository fast-forward aus und startet den Server über `run.bat` oder `run.sh` neu. Ein mit `--dev` gestarteter Server startet im Entwicklungsmodus neu.

Updates werden blockiert, wenn die Installation nicht auf `main` ist, wenn verfolgte Dateien lokale Änderungen aufweisen oder wenn die Installation kein Git-Clone ist. Update-Ausgabe und Neustartfehler werden in `instance/application-update.log` geschrieben.

---

### Wartung

Prüft und korrigiert lokale Daten: gespeicherte llama.cpp-Preset-Profile (Aktualisieren, Löschen, sprechende Namen), Benchmark-JSON-Dateien (Antworten oder Bewertungen zurücksetzen, löschen) sowie gespeicherte oder exportierte Chats. Ein JSON-Editor für Werte allein ändert Benchmark- und Chat-Dateien, ohne deren Struktur zu verändern.

**[Wartungsseite →](manual/maintenance.md)**

---

## Handbuch

- [Installation, lokale Daten, Backups und Entwicklung](manual/getting-started.md)
- [Einrichtung von Modell-Providern](manual/model-setup.md)
- [Chat-Arbeitsbereich](manual/chat.md)
- [MCP-Tool-Verarbeitung](manual/mcp-tools.md)
- [Einrichtung von MCP-Tools und lokalem SearXNG](manual/tool-setup.md)
- [Beispiele für Weather, Stock, AntV Chart und LibreOffice](manual/mcp-tools-examples.md)
- [MCP-Beispiele für Wikipedia und Yahoo Finance](manual/mcp-tools-examples-2.md)
- [MCP-Beispiel für Official Time](manual/mcp-tools-examples-3.md)
- [MinerU-MCP-Installation und Tests](manual/mcp-tools-examples-mineru.md)
- [ComfyUI-MCP-Einstellungen und Verwendung](manual/mcp-tools-examples-comfyui.md)
- [OS-Info-MCP-Einstellungen und Verwendung](manual/mcp-tools-examples-os.md)
- [ffmpeg-MCP-Einstellungen und Verwendung](manual/mcp-tools-example-ffmpeg.md)
- [LanguageTool-MCP-Installation und Einrichtung](manual/mcp-tools-examples-languagetool.md)
- [Benchmark-Workflow](manual/benchmarks.md)
- [Wartung](manual/maintenance.md)

---

## Lizenz

CairnMark wird unter der [MIT-Lizenz](LICENSE) veröffentlicht. Copyright (c) 2026 Primere Development.