# Installation, lokale Daten und Entwicklung

---

| <a href="../getting-started.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="getting-started.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/getting-started.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

## Voraussetzungen

- Python 3.14;
- Git beim Klonen des Repository;
- ein laufender lokaler Model-Server oder ein API-Key eines Hosted-Providers; und
- FFmpeg im `PATH` für Video- und Audio-Konvertierung.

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

Öffnen Sie [http://127.0.0.1:5000](http://127.0.0.1:5000). Lassen Sie das Launcher-Terminal
offen und drücken Sie **Ctrl+C**, um CairnMark zu beenden.

Um einen anderen Port zu verwenden:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark lauscht absichtlich nur auf `127.0.0.1`. Es ist kein gehosteter Dienst
und kein Multi-Benutzer-Service.

## Erste Sitzung

1. Konfigurieren Sie einen Provider unter **Setup models** und aktivieren Sie ihn.
2. Wählen Sie auf **Home** ein aktiviertes Modell aus und senden Sie eine Testnachricht.
3. Erstellen Sie ein kleines Benchmark-JSON.
4. Sehen Sie es unter **Run benchmark** in der Vorschau an.
5. Führen Sie es aus, sobald der Inhalt korrekt ist, und zwar gegen ein aktiviertes Modell.

## Lokale Daten

| Speicherort | Inhalt |
| --- | --- |
| `instance/cairnmark.db` | Provider-Konfiguration, Benchmark-Metadaten, Kategorien und Chat-Setup |
| `instance/chathistory.db` | Aktiver Verlauf, gespeicherte Chats und gespeicherte System-Prompts |
| `instance/parameters.db` | Zwischengespeicherte lokale Generierungsparameter |
| `instance/tools.db` | MCP-Schalter, Einstellungen, verschlüsselte Passwörter und zwischengespeicherte Definitionen |
| `.secret/` | Verschlüsselungsschlüssel für Provider- und MCP-Zugangsdaten |
| `Benchmark-prompts/` | Benchmark-JSON-Dateien des Benutzers und optionale Protokolle |
| `System-prompts/` | Editierbare Prompts für Generierung, Ausführung, Auswertung und Kompaktierung |
| `Exported-chat/` | Importfertige Konversations-Exporte |
| `services/mcp.json` | Private Custom-MCP-Deklarationen |

Beenden Sie CairnMark vor einem vollständigen Backup. Kopieren Sie `instance/`, `.secret/`,
`Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` und
`services/mcp.json` zusammen. Veröffentlichen Sie diese nicht; sie können Zugangsdaten,
private Prompts, Anhänge und Modellantworten enthalten.

## Fehlerbehebung

### Port 5000 ist belegt

Beenden Sie den Prozess, der ihn verwendet, oder legen Sie vor dem Start einen anderen `PORT` fest.

### Eine Benchmark-Datei fehlt

Stellen Sie sicher, dass sie eine gültige `.json`-Datei direkt in `Benchmark-prompts/` ist.

### Es werden weitere Diagnose-Protokolle benötigt

Starten Sie mit `CAIRNMARK_LOG_LEVEL=DEBUG`. Provider-Keys und Anfrageinhalte
sind von den Anwendungsprotokollen ausgeschlossen.

## Entwicklung

Seiten anzeigen, die nur für die Entwicklung bestimmt sind (Platzhalterseiten):

```powershell
.\venv\Scripts\python.exe app.py --dev
```

Die isolierte automatisierte Suite ausführen:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

Automatisierte Tests verwenden isolierte temporäre Datenbanken und gemockte Provider. Sie
erfordern keine aktiven llama.cpp-, vLLM-, MCP- oder gehosteten API-Dienste.