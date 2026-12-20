# Umgang mit MCP-Tools

---

| <a href="../mcp-tools.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark kann aktivierte MCP-Tools für kompatible Chat-Modelle bereitstellen. Der Zugriff auf die Tools ist
beim ersten Start deaktiviert und wird auf drei Ebenen gesteuert: über den globalen Schalter, den Schalter des
Hauptdienstes und die Schalter der einzelnen Untertools.

---

| Grundlegende Tool-Einrichtung                                                                             | Tool-Einrichtung                                                                                | Endpunktkonfiguration                                                                          |
|---------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|
| <img src="../tools/tool-setting-01.jpg" height="300px" alt="MCP tool setting"> | <img src="../tools/tool-setting-02.jpg" height="300px" alt="MCP tool setting"> | <img src="../tools/tool-setting-03.jpg" height="300px" alt="MCP tool setting"> |
 
---

## Verbindungsquellen

| Quelle | Verwaltet von | Erkennung |
| --- | --- | --- |
| llama.cpp | Der aktive llama.cpp-Server | Der Server muss mit seiner eigenen MCP-Konfiguration gestartet werden |
| Benutzerdefiniert | CairnMark | Deklarationen befinden sich in `services/mcp.json` und verwenden stdio oder Streamable HTTP |

Derselbe Dienst kann über beide Quellen verfügbar sein. CairnMark zeigt qualifizierte
Namen wie `llama::searxng` und `custom::searxng` an, damit ihre gespeicherten Einstellungen
nicht miteinander kollidieren.

---

## Erste Einrichtung

1. Klicken Sie auf der Startseite auf die Tool-Schaltfläche, um die **MCP-Einstellungen** zu öffnen.
2. Falls noch keine benutzerdefinierte Konfiguration vorhanden ist, erstellen Sie eine oder importieren Sie explizit verwendbare
   MCP-Deklarationen aus OpenCode.
3. Erweitern Sie einen erreichbaren Dienst.
4. Aktivieren Sie dessen Hauptschalter und nur die erforderlichen Untertoole.
5. Füllen Sie alle dienstspezifischen Einstellungsfelder aus.
6. Wählen Sie **Speichern**.
7. Klicken Sie mit der rechten Maustaste auf die Tool-Schaltfläche, aktivieren Sie die globale Tool-Nutzung und speichern Sie erneut.

<img src="../tools/first-mcp.jpg" height="400px" alt="MCP-Werkzeugeinstellung">

Der Import aus OpenCode wird nur bei der Ersteinrichtung angeboten und erfolgt niemals automatisch.
Private Verbindungsdeklarationen verbleiben in `services/mcp.json` und nicht in der
Hauptanwendungsdatenbank.

---

## Dienstspezifische Einrichtungsformulare

Optionale Schemata mit dem Namen `static/tool-setup-[service].json` definieren Einstellungsoptionen
für einen Dienst. CairnMark unterstützt Felder vom Typ Text, Passwort, Ganzzahl, Liste, Schalter (boolesch)
und Endpunkt. Zu den aktuellen Schemata gehören SearXNG, PostgreSQL, ComfyUI,
Wikipedia, `yfmcp` und `yahoo-finance-mcp-server`.

Jedes als `type: password` deklarierte Feld wird in `instance/tools.db`
mit dem Fernet-Schlüssel aus `.secret/` verschlüsselt. Passwortwerte werden nur für
Backend-Dienstaufrufe entschlüsselt und nicht an das JavaScript des Browsers zurückgegeben.

---

## Speichern, Statusprüfung und Aktualisieren

- **Speichern** speichert Einstellungen und Schaltzustände für Dienste, die
  während der aktuellen Dialogsitzung erreichbar waren.
- **Statusprüfung** wiederholt Erreichbarkeitsprüfungen, ohne zwischengespeicherte Tool-Definitionen
  oder gespeicherte Schaltzustände zu ändern.
- **Aktualisieren** ermittelt benutzerdefinierte Untertools erneut und ersetzt die zwischengespeicherten
  Definitionen dieses Dienstes in `instance/tools.db`.
- **Abbrechen** schließt den Dialog, ohne bearbeitete Felder zu speichern.

<img src="../tools/tool-setup.jpg" height="400px" alt="Globale MCP-Tool-Einstellung">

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
| Automatischer Tool-Gültigkeitsbereich | Aus | Aktiviert den Schnellauswahlbereich auf der Startseite, in dem Sie genau die Tools auswählen, die dem Modell zur Verfügung stehen |
| Maximale Tool-Aufrufrunden | 15 | Begrenzt die Anzahl der Modell-zu-Tool-Folgeschritte pro Antwort; Bereich 1–20 |
| Maximale Gesamtzahl der Tool-Aufrufe | 30 | Begrenzt alle Aufrufe in einer Antwort, einschließlich paralleler Aufrufe; Bereich 1–100 |
| Nach aufeinanderfolgenden Fehlern stoppen | 2 | Beendet die Tool-Ausführung nach wiederholten Fehlern; Bereich 1–10 |
| Maximale Zeichenanzahl pro Ergebnis | 20.000 | Kürzt jedes Tool-Ergebnis, bevor es an das Modell zurückgegeben wird; Bereich 1.000–500.000 |
| Richtlinie zur Tool-Nutzung | Automatisch | Legt fest, wann aktivierte Definitionen an das Modell gesendet werden dürfen |
| Tool-Hinweise zum System-Prompt hinzufügen | Ein | Fügt Anweisungen, die nur zur Laufzeit gelten, sowie die Namen der aktivierten Tools an |
| Vorlage für Tool-Hinweise | Integriert | Passt die Hinweise zur Laufzeit an; `{tools}` erhält entweder die Liste der Schnellauswahl oder die vollständige Liste der qualifizierten Tools |
| Vorschau der Webseite erfassen | Ein | Erstellt Screenshots, die beim Darüberfahren mit der Maus angezeigt werden, für gewöhnliche öffentliche Seitenlinks in den Antworten des Assistenten |
| Zeitlimit für die Webseitenvorschau | 2 Sekunden | Begrenzt die Erfassung jeder Seite; Bereich 1–30 Sekunden |

<img src="../tools/tool-global.jpg" height="550px" alt="MCP-Tool – Globale Einstellung">

Der globale Schalter überschreibt die Auswahl von Diensten oder Untertools nicht. Wenn Sie ihn ausschalten,
werden diese vorübergehend angehalten; wenn Sie ihn einschalten, wird die zuvor ausgewählte Konfiguration wiederhergestellt.

### Automatischer Tool-Gültigkeitsbereich

Tool-Definitionen verbrauchen Eingabekontext und werden bei jeder Fortsetzungsrunde des Modells erneut gesendet.
Wenn viele Dienste aktiviert sind, können deren Schemata daher
deutlich mehr Eingabe-Tokens verbrauchen als der Benutzer-Prompt selbst.

Aktivieren Sie **Automatischer Tool-Gültigkeitsbereich**, um den Pfeil für die Schnellkonfiguration neben dem Tool-Symbol
auf der Startseite anzuzeigen. Öffnen Sie die horizontale Akkordeonansicht, um alle aktivierten Hauptdienste anzuzeigen.
Eine rote LED bedeutet, dass mindestens eines der Untertoole ausgewählt ist; eine graue LED bedeutet,
dass keines ausgewählt ist. Wählen Sie den Namen eines Hauptdienstes aus, um dessen Untertool-Menü zu öffnen,
und wählen Sie dann einzelne Untertoole aus, um deren Status (rot oder grau) umzuschalten.

Wenn ein Dienst mehr als vier Untertoole enthält, wird in der ersten Dropdown-Zeile ein
kleiner Schalter **Alle Untertoole** angezeigt. Aktivieren Sie ihn, um alle aufgelisteten Untertoole auszuwählen, oder deaktivieren Sie ihn,
um die Auswahl aufzuheben. Bei Diensten mit vier oder weniger Untertoolen entfällt diese Sammelsteuerung.

Die Schnellauswahl ist eine anfragebezogene Positivliste (Whitelist), die auf den **MCP-Einstellungen** aufbaut:

<img src="../tools/tool-autoscope.jpg" width="95%" alt="Globale MCP-Einstellung">

- Es aktiviert niemals einen Dienst oder ein Untertool, das in den MCP-Einstellungen deaktiviert ist.
- Ein Hauptdienst wird automatisch ausgegraut, wenn alle seine Untertools deaktiviert sind.
- Wenn alle Untertools der Schnellauswahl deaktiviert sind, wird das Haupt-Tool-Symbol inaktiv
  und es werden keine Tool-Definitionen gesendet.
- Das Umschalten einer LED wirkt sich nur auf den aktuellen Browserstatus aus.
- Mit **Senden** wird die aktuelle Schnellauswahl in `instance/tools.db` gespeichert, sodass
  dieselbe Auswahl wiederhergestellt wird, wenn die Startseite neu geladen wird.

Wenn „Automatischer Tool-Gültigkeitsbereich“ aktiviert ist, erhält `{tools}` in der Vorlage für Tool-Hinweise
nur die ausgewählten, anbieterunabhängigen Namen:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

CairnMark hängt diese Hinweise an den ausgehenden System-Prompt an und macht nur
die Tool-Bindungen sichtbar, deren `Service: tool`-Namen mit der erzeugten Liste übereinstimmen. Der Wortlaut des Benutzer-Prompts
wird nicht darauf geprüft, welche Tools gewählt werden. Dadurch bleiben die für das Modell sichtbaren Schemata
und die Hinweise im System-Prompt mit dem Akkordeon synchron.

<img src="../tools/auto-scope.jpg" width="95%" alt="MCP-Tool-Globaleinstellung">

Deaktivieren Sie **Automatischer Tool-Gültigkeitsbereich**, um das Akkordeon auszublenden und den vollständigen
Satz aktivierter Tools beizubehalten. In diesem Modus behält `{tools}` die zuvor verwendeten qualifizierten Identitäten bei,
wie beispielsweise `custom::Time::get_current_time`.

Die Optionen der Richtlinie zur Tool-Nutzung verhalten sich wie folgt:

- **Automatisch** lässt das Modell aktivierte Tools auswählen, wenn dies sinnvoll ist.
- **Vor jeder Antwort fragen** fordert vor dem Senden aktivierter
  Tools mit dieser Anfrage eine Bestätigung an.
- **Nur manuell** macht Tools nur dann sichtbar, wenn die Benutzernachricht mit `/tool`
  oder `/tools` beginnt.

Die Tool-Hinweise werden erst zum Zeitpunkt der Anfrage an den ausgehenden System-Prompt angehängt;
sie überschreiben weder den sichtbaren noch den gespeicherten System-Prompt. Wenn eine benutzerdefinierte Vorlage
`{tools}` weglässt, hängt CairnMark die für die Anfrage sichtbare Tool-Liste automatisch an.

---

## Tool-Ausführung

Wenn alle drei Schalterstufen aktiviert sind, sendet CairnMark die aktivierten
Definitionen an das Modell, optional eingegrenzt durch den **automatischen Tool-Gültigkeitsbereich**. Das
Modell wählt ein sichtbares Tool aus, CairnMark validiert und führt es aus, fügt das
Ergebnis dem Gesprächsverlauf des Modells hinzu und fordert das Modell auf, fortzufahren. Gleichnamige
Tools aus unterschiedlichen Quellen erhalten eindeutige interne Aliase.

Die Ausführung wird gestoppt, sobald eines der konfigurierten Limits (Runden, Gesamtzahl der Aufrufe oder aufeinanderfolgende Fehler)
erreicht ist. CairnMark entfernt daraufhin die Tool-Definitionen und fordert das Modell zu einer abschließenden
Antwort auf. Während der Ausführung zeigt die Ladeblase
`provider::tool call... [n]` an; nach Abschluss der Tool-Ausführung kehrt sie in den normalen Denkzustand
zurück.

Die Nachrichtenblase des Assistenten zeigt nach Abschluss ein Tool-Symbol neben **API-Anfrage-Body anzeigen**
an, wenn mindestens ein Tool aufgerufen wurde. Ihr Tooltip listet jede einzelne
`provider::tool`-Identität auf, die von dieser Antwort verwendet wurde. Diese Markierung wird
zusammen mit dem aktiven Verlauf, gespeicherten Chats und exportierten Unterhaltungen gespeichert.

Benutzerdefinierte stdio-Dienste bleiben für die gesamte Tool-Schleife des Assistenten verbunden.
Dadurch können zustandsbehaftete Server wie LibreOffice ein Dokument erstellen, dessen
Dokument-ID über mehrere Bearbeitungsaufrufe hinweg weiterverwenden sowie das Dokument speichern und schließen, bevor der MCP-Prozess
endet.

Erfolgreiche LibreOffice-Speicherungen im Ordner „Generated-documents“ erzeugen eine Dokumentenkarte
und eine Download-Aktion. CairnMark stellt die Karte wieder her, wenn der aktive
Verlauf geladen, eine gespeicherte Unterhaltung fortgesetzt oder ein Chat importiert wird, vorausgesetzt, die Datei
ist lokal noch vorhanden. Existiert das bei „Speichern unter“ gewählte Ziel bereits, erhält die Datei einen Zeitstempel im Namen,
statt überschrieben zu werden.

---

## SearXNG

Die lokale Installation von SearXNG, die Konfiguration der Suchmaschinen, direkte API-Prüfungen, Beispiele für die Bild-,
Audio- und Videosuche sowie die Fehlerbehebung sind in der vollständigen
**[Anleitung zur Einrichtung von MCP-Tools und lokalem SearXNG](./tool-setup.md)** beschrieben.

## Beispiele für benutzerdefinierte Tools

Detaillierte Informationen zur Installation auf App-Ebene, zu Formularwerten, Testabfragen, zur Verarbeitung der Ausgabe
sowie zur Fehlerbehebung für die enthaltenen Beispiele „Wetter“, „Aktien“, „AntV-Diagramm“
und „LibreOffice“ finden Sie unter **[Beispiele für benutzerdefinierte MCP-Tools](./mcp-tools-examples.md)**.

Informationen zur Wikipedia-Einrichtung auf App-Ebene und zu zwei Yahoo-Finance-Alternativen ohne API-Schlüssel,
einschließlich PowerShell-Installation, schemagesteuerter Standardwerte, Testabfragen
und Upgrade-Anweisungen, finden Sie in
**[den MCP-Beispielen für Wikipedia und Yahoo Finance](./mcp-tools-examples-2.md)**.

---

| Radiosender suchen (Player im Suchergebnis)                             | Aktuelle Informationen suchen                                               |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="../tools/tool-example-01.jpg" height="400px" alt="MCP tool example"> | <img src="../tools/tool-example-02.jpg" height="400px" alt="MCP tool example"> |


| Inhalte aus lokalen Quellen und aus dem Internet lesen                                    | Informationen anhand von Websuchen zusammenfassen                                            |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="../tools/tool-example-03.jpg" height="400px" alt="MCP tool example"> | <img src="../tools/tool-example-04.jpg" height="400px" alt="MCP tool example"> |

---

## Fehlerbehebung

### Die Tool-Schaltfläche fehlt

Das aktive Modell gibt in seinen gespeicherten Modellparametern keine Fähigkeit zum Tool-Aufruf an.
Öffnen Sie den lokalen Parameterdialog erneut, um die Fähigkeiten zu aktualisieren, oder wählen Sie
ein Modell aus, das diese Fähigkeit unterstützt.

### Ein Dienst ist offline

- Überprüfen Sie den Befehl, die Argumente, die URL und das Zeitlimit in `services/mcp.json`.
- Überprüfen Sie bei einem Endpunkt-Schema noch nicht gespeicherte Werte mit **Zugriff testen**.
- Vergewissern Sie sich bei llama.cpp-Tools, dass der Server mit der vorgesehenen MCP-Konfiguration gestartet wurde.
- Verwenden Sie **Statusprüfung**, nachdem Sie den Endpunkt korrigiert haben.

### Ein Tool ist sichtbar, wird aber nie aufgerufen

Vergewissern Sie sich, dass die Schalter für „global“, „Dienst“ und „Untertool“ alle aktiviert sind. Weisen Sie das Modell
ausdrücklich an, dieses Tool zu verwenden, und verlangen Sie zurückgegebene Quell-URLs oder vom Tool stammende
Fakten statt simulierter Beispiele.
