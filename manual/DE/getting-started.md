# Installation, lokale Daten und Entwicklung

---

| <a href="../getting-started.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="getting-started.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/getting-started.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/getting-started.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/getting-started.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/getting-started.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/getting-started.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

## Voraussetzungen

- Python 3.14
- Git, zum Klonen des Repository
- Ein laufender lokaler Model-Server oder ein API-Key eines Hosted-Providers
- FFmpeg im `PATH`, für Video- und Audio-Konvertierung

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

## macOS

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Ohne `python3` ist Python 3.14 von python.org oder über Homebrew verfügbar (`brew install python@3.14`).

## Starten

Die Anwendung ist unter [http://127.0.0.1:5000](http://127.0.0.1:5000) verfügbar. Das Launcher-Terminal bleibt geöffnet, solange CairnMark läuft. **Ctrl+C** beendet es.

Die Umgebungsvariable `PORT` legt einen anderen Port fest:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark lauscht nur auf `127.0.0.1`. Es handelt sich um eine lokale Einzelbenutzer-Anwendung, nicht um einen gehosteten Dienst oder einen Dienst für mehrere Benutzer.

## Erste Sitzung

1. Auf **Setup models** wird ein Provider konfiguriert und aktiviert.
2. Auf **Home** wird ein aktiviertes Modell ausgewählt und eine Testnachricht gesendet.
3. Eine kleine Benchmark-JSON-Datei wird erstellt.
4. Die Datei wird auf **Run benchmark** in der Vorschau angezeigt.
5. Nach der Überprüfung des Inhalts wird die Datei gegen ein aktiviertes Modell ausgeführt.

## Lokale Daten

| Speicherort | Inhalt |
| --- | --- |
| `instance/cairnmark.db` | Provider-Konfiguration, Benchmark-Metadaten, Kategorien und Chat-Einrichtung |
| `instance/chathistory.db` | Aktiver Verlauf, gespeicherte Chats und gespeicherte System-Prompts |
| `instance/parameters.db` | Zwischengespeicherte lokale Generierungsparameter |
| `instance/tools.db` | MCP-Schalter, Einstellungen, verschlüsselte Passwörter und zwischengespeicherte Definitionen |
| `.secret/` | Verschlüsselungsschlüssel für Provider- und MCP-Zugangsdaten |
| `Benchmark-prompts/` | Benchmark-JSON-Dateien und optionale Protokolle |
| `System-prompts/` | Bearbeitbare Prompts für Generierung, Ausführung, Auswertung und Kompaktierung |
| `Exported-chat/` | Importfertige Konversations-Exporte |
| `services/mcp.json` | Private Custom-MCP-Deklarationen |

Zum Erstellen eines vollständigen Backups werden `instance/`, `.secret/`, `Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` und `services/mcp.json` kopiert, wobei CairnMark beendet sein muss. Diese Elemente können Zugangsdaten, private Prompts, Anhänge und Modellantworten enthalten und sind nicht zur Veröffentlichung geeignet.

---

> Lokale llama.cpp-Universal-Einrichtung: (https://github.com/CosmicLaca/local_llama) 

---

## Fehlerbehebung

| Problem | Ursache und Lösung |
| --- | --- |
| Port 5000 ist belegt | Ein anderer Prozess verwendet den Port. Das Beenden dieses Prozesses oder das Festlegen eines anderen `PORT` vor dem Start behebt den Konflikt. |
| Eine Benchmark-Datei fehlt | Die Datei muss gültig sein und direkt in `Benchmark-prompts/` liegen. |
| Es werden weitere Diagnose-Protokolle benötigt | Der Start mit `CAIRNMARK_LOG_LEVEL=DEBUG` erhöht die Protokolldetails. Provider-Keys und Anfrageinhalte sind von den Anwendungsprotokollen ausgeschlossen. |

## Entwicklung

`--dev` zeigt ausschließlich für die Entwicklung bestimmte Platzhalterseiten an:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

Die automatisierte Testsuite:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

Die Tests verwenden isolierte temporäre Datenbanken und gemockte Provider. Es ist kein aktiver llama.cpp-, vLLM-, MCP- oder gehosteter API-Dienst erforderlich.