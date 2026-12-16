# Installation, lokale Daten und Entwicklung

---

<a href="../getting-started.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="getting-started.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 

<!-- <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32"> <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" width="32"> <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" width="32"> -->

---

## Voraussetzungen

- Python 3.14
- Git zum Klonen des Repositorys
- ein laufender lokaler Modellserver oder ein API-Schlüssel eines gehosteten Anbieters
- FFmpeg im `PATH` für die Video- und Audiokonvertierung

## Windows 11

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

## Linux

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Öffnen Sie [http://127.0.0.1:5000](http://127.0.0.1:5000). Lassen Sie das Start-Terminal
geöffnet und drücken Sie **Strg+C**, um CairnMark zu beenden.

So verwenden Sie einen anderen Port:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark ist absichtlich nur an `127.0.0.1` gebunden. Es ist weder ein gehosteter Dienst noch ein
Mehrbenutzerdienst.

## Erste Sitzung

1. Konfigurieren und aktivieren Sie einen Anbieter unter **Modelle einrichten**.
2. Wählen Sie auf der Seite **Startseite** ein aktiviertes Modell aus und senden Sie eine Testnachricht.
3. Erstellen Sie eine kleine Benchmark-JSON-Datei.
4. Zeigen Sie unter **Benchmark ausführen** eine Vorschau an.
5. Führen Sie den Benchmark mit einem aktivierten Modell aus, sobald der Inhalt korrekt ist.

## Lokale Daten

| Speicherort | Inhalt |
| --- | --- |
| `instance/cairnmark.db` | Anbieterkonfiguration, Benchmark-Metadaten, Kategorien und Chat-Einstellungen |
| `instance/chathistory.db` | Aktiver Verlauf, gespeicherte Chats und gespeicherte System-Prompts |
| `instance/parameters.db` | Zwischengespeicherte lokale Generierungsparameter |
| `instance/tools.db` | MCP-Schalter, Einstellungen, verschlüsselte Passwörter und zwischengespeicherte Definitionen |
| `.secret/` | Verschlüsselungsschlüssel für Anbieter- und MCP-Anmeldedaten |
| `Benchmark-prompts/` | Benutzerdefinierte Benchmark-JSON-Dateien und optionale Protokolle |
| `System-prompts/` | Bearbeitbare System-Prompts für Generierung, Ausführung, Bewertung und Komprimierung |
| `Exported-chat/` | Exportierte Unterhaltungen, bereit zum Import |
| `services/mcp.json` | Private, benutzerdefinierte MCP-Deklarationen |

Beenden Sie CairnMark vor einer vollständigen Sicherung. Kopieren Sie die Ordner `instance/`, `.secret/`,
`Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` und
die Datei `services/mcp.json`. Veröffentlichen Sie diese nicht; sie können Anmeldedaten,
private Prompts, Anhänge und Modellantworten enthalten.

## Fehlerbehebung

### Port 5000 ist belegt

Beenden Sie den Prozess, der ihn verwendet, oder legen Sie vor dem Start einen anderen `PORT` fest.

### Eine Benchmark-Datei fehlt

Vergewissern Sie sich, dass es sich um eine gültige `.json`-Datei handelt, die sich direkt im Verzeichnis `Benchmark-prompts/` befindet.

### Sie benötigen ausführlichere Diagnoseprotokolle

Setzen Sie zunächst `CAIRNMARK_LOG_LEVEL=DEBUG`. Anbieterschlüssel und Request-Inhalte werden
nicht in die Anwendungsprotokolle geschrieben.

## Entwicklung

So zeigen Sie Platzhalterseiten an, die nur für die Entwicklung gedacht sind:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

Führen Sie die isolierte automatisierte Testsuite aus:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

Automatisierte Tests verwenden isolierte temporäre Datenbanken und simulierte Anbieter. Sie
benötigen keine laufenden llama.cpp-, vLLM-, MCP- oder gehosteten API-Dienste.
