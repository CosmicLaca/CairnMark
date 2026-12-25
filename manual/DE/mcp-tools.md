# MCP-Tool-Verwaltung

---

| <a href="../mcp-tools.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/mcp-tools.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:-----------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                        <sub>ENG</sub>                                                         | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Aktivierte MCP-Tools können an kompatible Chatmodelle übergeben werden. Der Toolzugriff ist bei der ersten Ausführung deaktiviert. Drei Schalthebeln steuert er: dem globalen Schalter, dem Hauptserviceschalter und den einzelnen Subtoolschaltern.

---

| Haupttool-Einrichtung                                                                             | Tool-Einrichtung                                                                                | Endpunkt-Einstellung                                                                          |
|---------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|
| <img src="../tools/tool-setting-01.jpg" height="300px" alt="MCP-Tool-Einstellung"> | <img src="../tools/tool-setting-02.jpg" height="300px" alt="MCP-Tool-Einstellung"> | <img src="../tools/tool-setting-03.jpg" height="300px" alt="MCP-Tool-Einstellung"> |
 
---

## Verbindungsquellen

| Quelle | Verantwortungsbereich | Ermittlung |
| --- | --- | --- |
| llama.cpp | Der aktive llama.cpp-Server | Der Server startet mit seiner eigenen MCP-Konfiguration |
| Custom | CairnMark | Deklarationen werden in `services/mcp.json` gespeichert (stdio oder Streamable HTTP) |

Ein Service kann über beide Quellen existieren. Qualifizierte Namen wie `llama::searxng` und `custom::searxng` halten ihre gespeicherten Einstellungen getrennt.

---

## Ersteinrichtung

Die Tool-Schaltfläche auf der Startseite öffnet **MCP settings**. Die Ersteinrichtung läuft wie folgt ab:

1. Ohne eine Custom-Konfiguration wird eine neue erstellt oder es werden nutzbare MCP-Deklarationen aus OpenCode importiert.
2. Ein erreichbarer Service wirdexpanded.
3. Sein Hauptschalter und nur die erforderlichen Subtools werden aktiviert.
4. Die servicespezifischen Einrichtungsfelder werden ausgefüllt.
5. **Save** speichert die Einrichtung.
6. Ein Rechtsklick auf die Tool-Schaltfläche aktiviert die globale Tool-Nutzung, gefolgt von einer weiteren Speicherung.

<img src="../tools/first-mcp.jpg" height="400px" alt="MCP-Tool-Einstellung">

Der OpenCode-Import wird nur bei der Ersteinrichtung angeboten und läuft niemals automatisch. Private Verbindungsdeklarationen bleiben in `services/mcp.json`.

---

## Servicespezifische Einrichtungsformulare

Manche Services stellen ein Einrichtungsformular bereit. Unterstützte Feldtypen: Text, Passwort, Ganzzahl, Liste, Boolescher Schalter und Endpunkt. Formulare existieren für SearXNG, PostgreSQL, ComfyUI, Wikipedia, `yfmcp` und `yahoo-finance-mcp-server`.

Passwortfelder werden verschlüsselt gespeichert. Die Werte werden nur für Serviceaufrufe verwendet und nicht an den Browser zurückgegeben.

---

## Speichern, Statusprüfung und Aktualisierung

- **Save** speichert Einstellungen und Schalterzustände für Services, die während der aktuellen Modal-Sitzung erreichbar waren.
- **Status check** wiederholt die Erreichbarkeitsprüfungen. Zwischengespeicherte Tool-Definitionen und gespeicherte Schalter bleiben unverändert.
- **Refresh** ermittelt die Custom-Subtools neu und ersetzt die zwischengespeicherten Definitionen dieses Service.
- **Cancel** schließt das Modal, ohne bearbeitete Felder zu speichern.

<img src="../tools/tool-setup.jpg" height="400px" alt="Globale MCP-Tool-Einstellung">

**Status check** dient bei Verfügbarkeitsproblemen. **Refresh** kommt zum Einsatz, nachdem ein Service Tools hinzugefügt, entfernt oder umbenannt hat.

---

## Globaler Toolstatus und Ausführungsrichtlinie

Ein Rechtsklick auf das Toolsymbol unterhalb der Chat-Eingabe öffnet **Tool status**. Die Einstellungen gelten für jede MCP-Quelle und werden mit **Save** gespeichert:

| Einstellung | Standard | Zweck |
| --- | ---: | --- |
| Enable/Disable tools | Off | Pausiert alle gespeicherten Tool-Services oder erlaubt sie, ohne ihre einzelnen Schalter zu ändern |
| Automatic tool scope | Off | Aktiviert den Schnellauswahlbereich auf der Startseite zur Auswahl der genau an das Modell übergebenen Tools |
| Maximum tool-call rounds | 15 | Begrenzt die Fortsetzungsrunden von Modell zu Tool pro Antwort; Bereich 1–20 |
| Maximum total tool calls | 30 | Begrenzt alle Aufrufe in einer Antwort, einschließlich paralleler Aufrufe; Bereich 1–100 |
| Stop after consecutive failures | 2 | Beendet die Tool-Ausführung nach wiederholten Fehlschlägen; Bereich 1–10 |
| Maximum result characters | 20.000 | Kürzt jedes Toolergebnis, bevor es an das Modell zurückgegeben wird; Bereich 1.000–500.000 |
| Tool-use policy | Automatic | Steuert, wann aktivierte Definitionen an das Modell gesendet werden |
| Add tool guidance to system prompt | On | Hängt nur zur Laufzeit gültige Anweisungen und die Namen der aktivierten Tools an |
| Tool guidance template | Built in | Passt die Laufzeitanweisung an; `{tools}` erhält die Schnellauswahl-Liste oder die vollständige qualifizierte Tool-Liste |
| Capture webpage preview | On | Erstellt Hover-Screenshots für gewöhnliche Links zu öffentlichen Seiten in Assistentenantworten |
| Webpage preview timeout | 2 seconds | Begrenzt jede Seitenerfassung; Bereich 1–30 Sekunden |

<img src="../tools/tool-global.jpg" height="550px" alt="Globale MCP-Tool-Einstellung">

Der globale Schalter lässt Service- und Subtool-Auswahlen unverändert. Off pausiert sie. On stellt den zuvor ausgewählten Satz wieder her.

### Automatic tool scope

<a id="automatic-tool-scope"></a>

Tool-Definitionen verbrauchen Input-Kontext und werden in jeder Fortsetzungsrunde des Modells erneut gesendet. Bei vielen aktivierten Services können die Schemas erheblich mehr Input-Tokens beanspruchen als der User-Prompt.

**Automatic tool scope** fügt neben dem Toolsymbol auf der Startseite einen Pfeil für die Schnelleinrichtung hinzu. Das horizontale Akkordeon listet jeden aktivierten Hauptservice auf. Eine rote LED kennzeichnet einen Service mit mindestens einem ausgewählten Subtool, eine graue LED einen Service ohne eines. Ein Klick auf einen Servicenamen öffnet dessen Subtool-Menü. Ein Klick auf ein Subtool schaltet es zwischen rot und grau um.

Ein Service mit mehr als vier Subtools zeigt in der ersten Dropdown-Zeile einen Schalter **All sub-tools**. On wählt jedes gelistete Subtool aus, Off hebt die Auswahl auf. Services mit vier oder weniger Subtools lassen den Schalter weg.

Der Schnellauswahlbereich ist eine Anfrage-Genehmigungsliste obendrauf auf **MCP settings**:

<img src="../tools/tool-autoscope.jpg" width="95%" alt="Globale MCP-Tool-Einstellung">

- Er aktiviert niemals einen Service oder ein Subtool, das in MCP settings deaktiviert ist.
- Ein Hauptservice wird grau, wenn alle seine Subtools ausgeschaltet sind.
- Ist jedes Subtool im Schnellauswahlbereich ausgeschaltet, wird das Haupttoolsymbol inaktiv und es werden keine Tool-Definitionen gesendet.
- Das Ändern einer LED bearbeitet nur den aktuellen Browserzustand.
- **Send** speichert den aktuellen Schnellauswahlbereich. Beim Neuladen der Startseite wird dieselbe Auswahl wiederhergestellt.

Bei aktiviertem Automatic tool scope erhält `{tools}` in der Anweisungsvorlage nur die ausgewählten Namen, ohne Anbieter:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

Diese Anweisung wird an den ausgehenden System-Prompt angehängt, und nur die Tools, deren Namen im Format `Service: tool` in der generierten Liste vorkommen, werden übergeben. Die Formulierung des User-Prompts spielt für die Toolauswahl keine Rolle. Modell sichtbare Schemas und Systemanweisung entsprechen damit dem Akkordeon.

<img src="../tools/auto-scope.jpg" width="95%" alt="Globale MCP-Tool-Einstellung">

Bei deaktiviertem **Automatic tool scope** ist das Akkordeon ausgeblendet, und der vollständige aktivierte Tool-Satz bleibt aktiv. `{tools}` behält dann die qualifizierten Bezeichnungen, etwa `custom::Time::get_current_time`.

Tool-Nutzungsrichtlinien:

- **Automatic:** Das Modell wählt aktivierte Tools, wenn sie nützlich sind.
- **Ask before each response:** Eine Rückfrage holt die Erlaubnis ein, bevor aktivierte Tools mit der Anfrage gesendet werden.
- **Manual only:** Tools werden nur übergeben, wenn die User-Nachricht mit `/tool` oder `/tools` beginnt.

Die Tool-Anweisung wird nur bei der Anfrage angehängt. Der sichtbare und gespeicherte System-Prompt bleibt unverändert. An eine eigene Vorlage ohne `{tools}` wird die anfrage sichtbare Tool-Liste automatisch angehängt.

---

## Tool-Ausführung

Sind alle drei Schalthebel aktiviert, werden die aktivierten Definitionen an das Modell gesendet, eingeschränkt durch **Automatic tool scope**, sofern dieser aktiv ist. Das Modell wählt ein sichtbares Tool, CairnMark validiert es und führt es aus, hängt das Ergebnis an das Modelltranskript an und bittet das Modell um Fortsetzung. Gleichnamige Tools aus verschiedenen Quellen bleiben voneinander getrennt.

Die Ausführung endet am eingestellten Runden-, Gesamtaufruf- oder aufeinanderfolgenden-Fehlschlag-Limit. CairnMark entfernt dann die Tool-Definitionen und fordert eine abschließende Antwort an. Während der Ausführung zeigt die Ladeblase `provider::tool call... [n]`. Nach der Tool-Arbeit kehrt sie in den normalen Denkzustand zurück.

Eine abgeschlossene Assistentenblase zeigt ein Toolsymbol neben **Show API request body**, wenn mindestens ein Tool aufgerufen wurde. Der Tooltip listet jede einzelne im Antwortverlauf verwendete `provider::tool`-Bezeichnung auf. Die Markierung wird mit dem aktiven Verlauf, gespeicherten Chats und exportierten Konversationen gespeichert.

Custom-stdio-Services bleiben für die gesamte Assistenten-Tool-Schleife verbunden. Statebehaftete Server wie LibreOffice können daher ein Dokument erstellen, seine Dokument-ID über mehrere Bearbeitungsaufrufe hinweg wiederverwenden, es speichern und es schließen, bevor der MCP-Prozess endet.

Ein erfolgreiches LibreOffice-Speichern in `Generated-documents` erzeugt eine Dokumentkarte mit einer Download-Aktion. Die Karte wird wiederhergestellt beim Laden des aktiven Verlaufs, beim Fortsetzen einer gespeicherten Konversation oder beim Importieren eines Chats, sofern die Datei lokal vorhanden ist. Eine vorhandene Zieldatei „Speichern unter" erhält einen Dateinamen mit Zeitstempel und wird nicht überschrieben.

---

## SearXNG

Die lokale SearXNG-Installation, die Engine-Konfiguration, direkte API-Prüfungen, Beispiele für Bild-, Audio- und Videosuche sowie die Fehlerbehebung sind in der **[Anleitung zur MCP-Tool- und lokalen SearXNG-Einrichtung](./tool-setup.md)** beschrieben.

## Beispiele für Custom-Tools

- **[Beispiele für Custom-MCP-Tools](./mcp-tools-examples.md)**: Installation, Formularwerte, Testprompts, Ausgabebehandlung und Fehlerbehebung für die mitgelieferten Beispiele Weather und Stock, AntV Chart und LibreOffice.
- **[Wikipedia- und Yahoo-Finance-MCP-Beispiele](./mcp-tools-examples-2.md)**: anwendungslokales Wikipedia und zwei Yahoo-Finance-Alternativen ohne API-Key, mit PowerShell-Installation, schemakontrollierten Standardwerten, Testprompts und Aktualisierungsanweisungen.
- **[LanguageTool-MCP-Installation und -Einrichtung](./mcp-tools-examples-languagetool.md)**: lokale Prüfungen für Rechtschreibung, Grammatik, Zeichensetzung und Stil über einen vorhandenen LanguageTool-Server.

---

| Radiosender suchen (Player am Ergebnis)                             | Aktuelle Informationen suchen                                               |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="../tools/tool-example-01.jpg" height="400px" alt="MCP-Tool-Beispiel"> | <img src="../tools/tool-example-02.jpg" height="400px" alt="MCP-Tool-Beispiel"> |


| Inhalt aus lokaler Quelle und aus dem Web lesen                                    | Informationen per Websuche zusammenfassen                                            |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="../tools/tool-example-03.jpg" height="400px" alt="MCP-Tool-Beispiel"> | <img src="../tools/tool-example-04.jpg" height="400px" alt="MCP-Tool-Beispiel"> |

## Fehlerbehebung

| Problem | Ursache und Behebung |
| --- | --- |
| Die Tool-Schaltfläche fehlt | Das aktive Modell meldet in seinen gespeicherten Modellparametern keine Tool-Aufforderungsfähigkeit. Das erneute Öffnen des lokalen Parameter-Modals aktualisiert die Fähigkeiten. Alternativ wird ein fähiges Modell ausgewählt. |
| Ein Service ist offline | Befehl, Argumente, URL und Timeout werden in `services/mcp.json` geprüft. Bei einem Endpunkt-Schema prüft **Test access** nicht gespeicherte Werte. Bei llama.cpp-Tools muss der Server mit der beabsichtigten MCP-Konfiguration gestartet worden sein. Auf die Korrektur des Endpunkts folgt **Status check**. |
| Ein Tool ist sichtbar, wird aber nie aufgerufen | Die globalen, Service- und Subtoolschalter müssen alle aktiviert sein. Eine ausdrückliche Aufforderung, das Tool zu verwenden, kombiniert mit der Vorgabe, Quellen-URLs oder aus dem Tool abgeleitete Fakten statt simulierter Beispiele zurückzugeben, erhöht die Wahrscheinlichkeit des Aufrufs. |