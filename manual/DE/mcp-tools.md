# Handhabung von MCP-Tools

CairnMark kann aktivierte MCP-Tools für kompatible Chat-Modelle freigeben. Der Zugriff auf die Tools ist
beim ersten Start deaktiviert und wird auf drei Ebenen gesteuert: über den globalen Schalter, den Schalter des
Hauptdienstes und die Schalter der einzelnen Untertools.

---

| Grundlegende Werkzeugeinrichtung                                                                             | Werkzeugeinrichtung                                                                                | Endpunktkonfiguration                                                                          |
|---------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|
| <img src="./tools/tool-setting-01.jpg" height="300px" alt="MCP tool setting"> | <img src="./tools/tool-setting-02.jpg" height="300px" alt="MCP tool setting"> | <img src="./tools/tool-setting-03.jpg" height="300px" alt="MCP tool setting"> |
 
---

## Verbindungsquellen

| Quelle | Eigentümer | Erkennung |
| --- | --- | --- |
| llama.cpp | Der aktive llama.cpp-Server | Der Server muss mit seiner eigenen MCP-Konfiguration gestartet werden |
| Custom | CairnMark | Deklarationen befinden sich in `services/mcp.json` und verwenden stdio oder streamfähiges HTTP |

Derselbe Dienst kann über beide Quellen existieren. CairnMark zeigt qualifizierte
Namen wie `llama::searxng` und `custom::searxng` an, damit ihre gespeicherten Einstellungen
nicht miteinander kollidieren.

---

## Erste Einrichtung

1. Wählen Sie die Werkzeugschaltfläche auf der Startseite, um die **MCP-Einstellungen** zu öffnen.
2. Falls noch keine benutzerdefinierte Konfiguration vorhanden ist, erstellen Sie eine oder importieren Sie explizit verwendbare
   MCP-Deklarationen aus OpenCode.
3. Erweitern Sie einen erreichbaren Dienst.
4. Aktivieren Sie dessen Hauptschalter und nur die erforderlichen Unterwerkzeuge.
5. Füllen Sie alle dienstspezifischen Einstellungsfelder aus.
6. Wählen Sie **Speichern**.
7. Klicken Sie mit der rechten Maustaste auf die Werkzeugschaltfläche, aktivieren Sie die globale Werkzeugnutzung und speichern Sie erneut.

<img src="./tools/first-mcp.jpg" height="400px" alt="MCP-Werkzeugeinstellung">

Der Import aus OpenCode wird nur bei der Ersteinrichtung angeboten und erfolgt niemals automatisch.
Private Verbindungsdeklarationen verbleiben in `services/mcp.json` und nicht in der
Hauptanwendungsdatenbank.

---

## Dienstspezifische Einrichtungsformulare

Optionale Schemata mit dem Namen `static/tool-setup-[service].json` definieren Einstellungsoptionen
für einen Dienst. CairnMark unterstützt Felder vom Typ Text, Passwort, Ganzzahl, Liste, Boolescher Schalter
und Endpunkt. Zu den aktuellen Schemata gehören SearXNG, PostgreSQL, ComfyUI,
Wikipedia, `yfmcp` und `yahoo-finance-mcp-server`.

Jedes als `type: password` deklarierte Feld wird in `instance/tools.db`
unter Verwendung des Fernet-Schlüssels in `.secret/` verschlüsselt. Passwortwerte werden nur für
Backend-Dienstaufrufe entschlüsselt und nicht an das JavaScript des Browsers zurückgegeben.

---

## Speichern, Statusprüfung und Aktualisieren

- **Speichern** speichert Einstellungen und Schaltzustände für Dienste, die
  während der aktuellen modalen Sitzung erreichbar waren.
- **Statusprüfung** wiederholt Erreichbarkeitsprüfungen, ohne zwischengespeicherte Tool-Definitionen
  oder gespeicherte Schaltzustände zu ändern.
- **Aktualisieren** ermittelt benutzerdefinierte Untertools erneut und ersetzt die zwischengespeicherten
  Definitionen dieses Dienstes in `instance/tools.db`.
- **Abbrechen** schließt das modale Fenster, ohne bearbeitete Felder zu speichern.

<img src="./tools/tool-setup.jpg" height="400px" alt="Globale MCP-Tool-Einstellung">

Verwenden Sie **Statusprüfung** bei Verfügbarkeitsproblemen. Verwenden Sie **Aktualisieren** nur, nachdem ein
Dienst Tools hinzugefügt, entfernt oder umbenannt hat.

---

## Globaler Tool-Status und Ausführungsrichtlinie

Klicken Sie mit der rechten Maustaste auf das Tool-Symbol unterhalb des Chat-Eingabefelds, um den **Tool-Status** zu öffnen. Diese
Einstellungen gelten für alle MCP-Quellen und werden in `instance/tools.db` gespeichert, wenn
**Speichern** ausgewählt wird:

| Einstellung | Standard | Zweck |
| --- | ---: | --- |
| Tools aktivieren/deaktivieren | Aus | Pausiert oder erlaubt alle gespeicherten Tool-Dienste, ohne deren individuelle Schalter zu ändern |
| Automatischer Tool-Umfang | Aus | Aktiviert den Schnellauswahlbereich auf der Startseite zur Auswahl der genauen Tools, die für das Modell verfügbar sind |
| Maximale Tool-Aufrufrunden | 15 | Begrenzt die Anzahl der Modell-zu-Tool-Folgeschritte pro Antwort; Bereich 1–20 |
| Maximale Gesamtzahl der Tool-Aufrufe | 30 | Begrenzt alle Aufrufe in einer Antwort, einschließlich paralleler Aufrufe; Bereich 1–100 |
| Nach aufeinanderfolgenden Fehlern stoppen | 2 | Beendet die Tool-Ausführung nach wiederholten Fehlern; Bereich 1–10 |
| Maximale Zeichenanzahl pro Ergebnis | 20.000 | Kürzt jedes Tool-Ergebnis, bevor es an das Modell zurückgegeben wird; Bereich 1.000–500.000 |
| Richtlinie zur Tool-Nutzung | Automatisch | Legt fest, wann aktivierte Definitionen an das Modell gesendet werden dürfen |
| Tool-Hinweise zur Systemaufforderung hinzufügen | Ein | Fügt Anweisungen, die nur zur Laufzeit gelten, sowie die Namen der aktivierten Tools an |
| Vorlage für Tool-Hinweise | Integriert | Passt die Hinweise zur Laufzeit an; `{tools}` erhält entweder die Schnellübersichtsliste oder die vollständige Liste der qualifizierten Tools |
| Vorschau der Webseite erfassen | Ein | Erstellt Hover-Screenshots für gewöhnliche öffentliche Seitenlinks in den Antworten des Assistenten |
| Zeitlimit für die Webseitenvorschau | 2 Sekunden | Begrenzt die Erfassung jeder Seite; Bereich 1–30 Sekunden |

<img src="./tools/tool-global.jpg" height="550px" alt="MCP-Tool – Globale Einstellung">

Der globale Schalter überschreibt die Auswahl von Diensten oder Untertools nicht. Wenn man ihn ausschaltet,
werden diese vorübergehend angehalten; wenn man ihn einschaltet, wird die zuvor ausgewählte Konfiguration wiederhergestellt.

### Automatischer Tool-Gültigkeitsbereich

Tool-Definitionen verbrauchen Eingabekontext und werden bei jeder Modellfortsetzungsrunde erneut gesendet.
Wenn viele Dienste aktiviert sind, können deren Schemata daher
deutlich mehr Eingabetoken verbrauchen als die Benutzeraufforderung selbst.

Aktivieren Sie **Automatischer Tool-Gültigkeitsbereich**, um den Pfeil für die Schnellkonfiguration neben dem Tool-Symbol
auf der Startseite anzuzeigen. Öffnen Sie die horizontale Akkordeonansicht, um alle aktivierten Hauptdienste anzuzeigen.
Eine rote LED bedeutet, dass mindestens eines der Unterwerkzeuge ausgewählt ist; eine graue LED bedeutet,
dass keines ausgewählt ist. Wählen Sie den Namen eines Hauptdienstes aus, um dessen Unterwerkzeug-Menü zu öffnen,
und wählen Sie dann einzelne Unterwerkzeuge aus, um deren Status (rot oder grau) umzuschalten.

Wenn ein Dienst mehr als vier Unterwerkzeuge enthält, wird in der ersten Dropdown-Zeile ein
kleiner Schalter **Alle Unterwerkzeuge** angezeigt. Aktivieren Sie ihn, um alle aufgelisteten Unterwerkzeuge auszuwählen, oder deaktivieren Sie ihn,
um die Auswahl aufzuheben. Bei Diensten mit vier oder weniger Unterwerkzeugen entfällt diese Sammelsteuerung.

Das Quick-Scope ist eine Whitelist für Anfragen, die auf den **MCP-Einstellungen** aufsetzt:

<img src="./tools/tool-autoscope.jpg" width="95%" alt="Globale MCP-Einstellung">

- Es aktiviert niemals einen Dienst oder ein Untertool, das in den MCP-Einstellungen deaktiviert ist;
- Ein Hauptdienst wird automatisch ausgegraut, wenn alle seine Untertools deaktiviert sind;
- Wenn alle Untertools des Quick-Scopes deaktiviert sind, wird das Symbol des Haupttools inaktiv
  und es werden keine Tool-Definitionen gesendet;
- Das Ändern einer LED wirkt sich nur auf den aktuellen Browserstatus aus; und
- Durch Auswahl von **Senden** wird der aktuelle Quick-Scope in `instance/tools.db` gespeichert, sodass
  die gleiche Auswahl wiederhergestellt wird, wenn die Startseite neu geladen wird.

Wenn „Automatischer Werkzeugbereich“ aktiviert ist, erhält `{tools}` in der Guidance-Vorlage
nur die ausgewählten, anbieterunabhängigen Namen:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

CairnMark fügt diese Anleitung an die ausgehende Systemabfrage an und zeigt nur
die Bindungen an, deren `Service: tool`-Namen mit der generierten Liste übereinstimmen. Der Wortlaut der Benutzerabfrage
wird nicht auf die Werkzeugauswahl überprüft. Dadurch bleiben die im Modell sichtbaren Schemata
und die Systemanleitung mit dem Akkordeon synchronisiert.

<img src="./tools/auto-scope.jpg" width="95%" alt="MCP-Tool-Globaleinstellung">

Deaktivieren Sie **Automatischer Tool-Gültigkeitsbereich**, um das Akkordeon auszublenden und den vollständigen
Satz aktivierter Tools beizubehalten. In diesem Modus behält `{tools}` die zuvor verwendeten qualifizierten Identitäten bei,
wie beispielsweise `custom::Time::get_current_time`.

Die Richtlinien zur Tool-Verwendung verhalten sich wie folgt:

- **Automatisch** lässt das Modell aktivierte Tools auswählen, wenn dies sinnvoll ist.
- **Vor jeder Antwort fragen** fordert vor dem Senden aktivierter
  Tools mit dieser Anfrage eine Bestätigung an.
- **Nur manuell** macht Werkzeuge nur dann sichtbar, wenn die Benutzernachricht mit `/tool`
  oder `/tools` beginnt.

Die Werkzeugempfehlung wird erst zum Zeitpunkt der Anfrage an die ausgehende Systemaufforderung angehängt;
sie überschreibt weder die sichtbare noch die gespeicherte Systemaufforderung. Wenn eine benutzerdefinierte Vorlage
`{tools}` weglässt, fügt CairnMark die für die Anfrage sichtbare Werkzeugliste automatisch an.

---

## Tool-Ausführung

Wenn alle drei Schalterstufen aktiviert sind, sendet CairnMark die aktivierten
Definitionen an das Modell, optional eingegrenzt durch den **automatischen Tool-Gültigkeitsbereich**. Das
Modell wählt ein sichtbares Tool aus, CairnMark validiert und führt es aus, fügt das
Ergebnis dem Modellprotokoll hinzu und fordert das Modell auf, fortzufahren. Gleichnamige
Tools aus unterschiedlichen Quellen erhalten eindeutige interne Aliase.

Die Ausführung wird bei Erreichen des konfigurierten Limits für Runden, Gesamtanzahl der Aufrufe oder aufeinanderfolgende Fehler
gestoppt. CairnMark entfernt daraufhin die Tool-Definitionen und fordert das Modell zu einer abschließenden
Antwort auf. Während der Ausführung zeigt die Lade-Blase
`provider::tool call... [n]` an; nach Abschluss der Tool-Ausführung kehrt sie in den normalen Denkzustand
zurück.

Die Blase des abgeschlossenen Assistenten zeigt ein Tool-Symbol neben **API-Anfrage-Body anzeigen
** an, wenn mindestens ein Tool aufgerufen wurde. Ihr Tooltip listet jede einzelne
`provider::tool`-Identität auf, die von dieser Antwort verwendet wurde. Diese Prüfmarkierung wird
zusammen mit dem aktiven Verlauf, gespeicherten Chats und exportierten Unterhaltungen gespeichert.

Benutzerdefinierte stdio-Dienste bleiben für die gesamte Tool-Schleife des Assistenten verbunden.
Dies ermöglicht es zustandsbehafteten Servern wie LibreOffice, ein Dokument zu erstellen, dessen
Dokument-ID über mehrere Bearbeitungsaufrufe hinweg wiederzuverwenden, es zu speichern und zu schließen, bevor der MCP-Prozess
endet.

Erfolgreiche LibreOffice-Speicherungen im Ordner „Generated-documents“ erzeugen eine Dokumentenkarte
und eine Download-Aktion. CairnMark stellt die Karte wieder her, wenn der aktive
Verlauf geladen, eine gespeicherte Unterhaltung fortgesetzt oder ein Chat importiert wird, vorausgesetzt, die Datei
ist lokal noch vorhanden. Vorhandene „Speichern unter“-Ziele erhalten einen Dateinamen mit Zeitstempel,
anstatt überschrieben zu werden.

---

## SearXNG

Für die lokale Installation von SearXNG, die Konfiguration der Engine, direkte API-Prüfungen, Beispiele für die Bild-,
Audio- und Videosuche sowie zur Fehlerbehebung befolgen Sie bitte die vollständige
**[Anleitung zur Einrichtung des MCP-Tools und zur lokalen SearXNG-Installation](./tool-setup.md)**.

## Beispiele für benutzerdefinierte Tools

Detaillierte Informationen zur Installation auf App-Ebene, zu Formularwerten, Testabfragen, zur Ausgabeverarbeitung
sowie zur Fehlerbehebung für die enthaltenen Beispiele „Weather“ und „Stock“, „AntV Chart“
und „LibreOffice“ finden Sie unter **[Beispiele für benutzerdefinierte MCP-Tools](./mcp-tools-examples.md)**.

Für anwendungsspezifische Wikipedia- und zwei schlüsselfreie Yahoo-Finance-Alternativen,
einschließlich PowerShell-Installation, schemagesteuerter Standardwerte, Testabfragen
und Upgrade-Anweisungen, befolgen Sie bitte
**[die MCP-Beispiele für Wikipedia und Yahoo Finance](./mcp-tools-examples-2.md)**.

---

| Radiosender suchen (Player im Suchergebnis)                             | Aktuelle Informationen suchen                                               |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="./tools/tool-example-01.jpg" height="400px" alt="MCP tool example"> | <img src="./tools/tool-example-02.jpg" height="400px" alt="MCP tool example"> |


| Inhalte aus lokalen Quellen und aus dem Internet lesen                                    | Informationen anhand von Websuchen zusammenfassen                                            |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="./tools/tool-example-03.jpg" height="400px" alt="MCP tool example"> | <img src="./tools/tool-example-04.jpg" height="400px" alt="MCP tool example"> |

---

## Fehlerbehebung

### Die Werkzeugschaltfläche fehlt

Das aktive Modell gibt in seinen gespeicherten Modellparametern keine Werkzeugaufruf-Fähigkeit an.
Öffnen Sie das lokale Parameter-Modalfenster erneut, um die Funktionen zu aktualisieren, oder wählen Sie
ein Modell aus, das diese Funktion unterstützt.

### Ein Dienst ist offline

- Überprüfen Sie den Befehl, die Argumente, die URL und das Timeout in `services/mcp.json`.
- Überprüfen Sie bei einem Endpunkt-Schema nicht gespeicherte Werte mit **Zugriff testen**.
- Bei „llama.cpp“-Tools: Vergewissern Sie sich, dass der Server mit der vorgesehenen MCP-Konfiguration gestartet wurde.
- Verwenden Sie **Statusprüfung**, nachdem Sie den Endpunkt korrigiert haben.

### Ein Tool ist sichtbar, wird aber nie aufgerufen

Vergewissern Sie sich, dass die Schalter für „global“, „service“ und „subtool“ alle aktiviert sind. Weisen Sie das Modell
ausdrücklich an, dieses Tool zu verwenden, und verlangen Sie zurückgegebenen Quell-URLs oder vom Tool abgeleitete
Fakten anstelle von simulierten Beispielen.
