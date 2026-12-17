# Einrichtung der Modellanbieter

---

<a href="../model-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="model-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 

<!-- <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32"> <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" width="32"> <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" width="32"> -->

---

---

CairnMark nutzt einen einzigen Anbieter-Arbeitsbereich für lokale Server, gehostete APIs und
OpenAI-kompatible benutzerdefinierte Endpunkte. Ein Modell steht auf den Chat- und
Benchmark-Seiten erst dann zur Verfügung, wenn der entsprechende Anbieter erreichbar ist und sowohl der Anbieter als auch
das Modell aktiviert sind.

<img src="../setup/setup-models.jpg" width="82%" alt="Seite zur Einrichtung der Modellanbieter">

---

## Unterstützte Anbietertypen

| Typ | Anbieter | Modellerkennung |
| --- | --- | --- |
| Lokal, mehrere Modelle | llama.cpp | Liest den Live-Katalog und speichert die einzelnen Modellschalter |
| Lokal, einzelnes Modell | vLLM | Speichert den Endpunkt und liest das aktuell geladene Modell in Echtzeit |
| Gehostete APIs | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Verwendet einen API-Schlüssel, um den Anbieterkatalog zu lesen und die Modellschalter zu speichern; ausgewählte Anbieter können alternativ eine installierte CLI verwenden |
| Benutzerdefiniert | Beliebiger kompatibler lokaler Endpunkt | Liest einen OpenAI-kompatiblen `/v1/models`-Katalog |

Die Auswahl „**Modellanbieter**“ filtert die Einrichtungskarten. Der ausgewählte Filter wird
sofort gespeichert und beim nächsten Besuch wiederhergestellt. „**Alle Anbieter anzeigen**“ löscht
den Filter; „**Benutzerdefinierten Anbieter hinzufügen**“ öffnet den Dialog für benutzerdefinierte Anbieter, ohne
den Filter zu ändern.

### Statusanzeige für Anbieter

Der nummerierte Kreis in jedem Anbieterfilter zeigt den Status kompakt an,
ohne dass sich die Schaltfläche des Filters selbst ändert:

<img src="../setup/setup-models-top.jpg" width="95%" alt="Statusanzeige der Anbieterfilter">

| Status des Anbieters | Nummerierter Kreis |
| --- | --- |
| Offline | Inaktives Erscheinungsbild |
| Online, Anbieter ausgeschaltet | Inaktive Mitte mit einem dünnen gelben Rand |
| Online, Anbieter eingeschaltet | Gelb ausgefülltes, aktives Erscheinungsbild |

Die Markierung zeigt die Erreichbarkeit des Anbieters und dessen Schalter auf Anbieterebene an. Die Modellschalter
bleiben unabhängig davon und werden in den Anbietereinstellungen verwaltet.

---

| Einrichtung eines bekannten Anbieters | Benutzerdefinierte Einrichtung | Benutzerdefinierter Anbieter |
|---|---|---|
| <img src="../setup/setup-models-01.jpg" height="300px" alt="Einrichtung eines bekannten Anbieters"> | <img src="../setup/setup-models-02.jpg" height="300px" alt="Benutzerdefinierte Einrichtung"> | <img src="../setup/setup-models-03.jpg" height="300px" alt="Benutzerdefinierter Anbieter"> |

---

## Einen Anbieter verbinden

1. Öffnen Sie **Modelle einrichten** und wählen Sie einen Anbieter aus.
2. Wählen Sie **Einrichtung öffnen**.
3. Geben Sie die lokale Adresse und den Port oder den API-Schlüssel des gehosteten Anbieters ein.
4. Wählen Sie **Modelle lesen**.
5. Aktivieren Sie die Katalogeinträge, die CairnMark beibehalten soll.
6. Wählen Sie **Konfiguration speichern**.
7. Schalten Sie den Anbieter ein, sobald sein Status „online“ lautet.

Neue Anbieterkonfigurationen sind zunächst deaktiviert. Wenn ein aktivierter Anbieter
nicht mehr erreichbar ist, schaltet CairnMark ihn aus, damit ein nicht verfügbares Modell nicht versehentlich
aktiv bleibt.

<img src="../setup/setup-models-04.jpg" width="600px" alt="Anbieterkonfiguration">

### Verwendung einer installierten Anbieter-CLI

OpenAI, Anthropic, Google Gemini, OpenCode und Grok können über ihre
lokal installierten Befehlszeilen-Clients ausgeführt werden, anstatt dass CairnMark direkte API-Anfragen
sendet. Die unterstützten Befehle lauten jeweils `codex`, `claude`, `gemini`, `opencode`
und `grok`.

1. Installieren, authentifizieren und konfigurieren Sie die CLI des Anbieters außerhalb von CairnMark.
2. Öffnen Sie den Dialog **Anbieter konfigurieren** dieses Anbieters.
3. Aktivieren Sie im Bereich **Modelle lesen** die Option **Über CLI**.
4. Wählen Sie **Modelle lesen**, überprüfen Sie die von der CLI bereitgestellten Modelleinträge und
   wählen Sie **Konfiguration speichern**.
5. Aktivieren Sie den Anbieter wie gewohnt.

CairnMark prüft, ob die entsprechende ausführbare Datei verfügbar ist. Der Schalter
zeigt **CLI installiert** an, wenn sie verwendet werden kann; andernfalls bleibt er deaktiviert und
zeigt **CLI nicht installiert** an. Die Verfügbarkeit der CLI bestimmt auch, ob ein gespeicherter
CLI-Anbieter als online gemeldet und aktiviert werden kann.

<img src="../setup/provider-cli.jpg" width="600px" alt="Anbieterkonfiguration mit aktivierter Option „Über CLI“">

Wenn **Über CLI** aktiviert ist, gilt Folgendes:

- CairnMark ignoriert die Eingabe des API-Schlüssels und verwendet stattdessen die eigene Authentifizierung und
  Konfiguration der CLI. Ein zuvor gespeicherter CairnMark-API-Schlüssel wird für die spätere
  direkte API-Nutzung beibehalten, jedoch nicht an den CLI-Prozess weitergegeben.
- **Modelle lesen** liest die Modelle aus dem installierten Client. Codex, Claude und Gemini verwenden
  das in ihrer lokalen Konfiguration gefundene Modell oder geben **Vom Client konfigurierter
  Standard** zurück, wenn kein explizites Modell gefunden wird. OpenCode und Grok können ihre
  verfügbaren CLI-Modelllisten zurückgeben.
- Die zurückgegebenen Einträge verwenden die üblichen Modellschalter von CairnMark. Aktivieren Sie die Modelle,
  die in den Modellauswahlfeldern erscheinen sollen; **Vom Client konfigurierter Standard** steht für die
  Modellauswahl, die vollständig vom Anbieter-Client verwaltet wird.
- Die Modellauswahlfelder kennzeichnen den Transport ausdrücklich, zum Beispiel
  `OpenCode.CLI::Modellname` oder `OpenAI.CLI::Vom Client konfigurierter Standard`.
- Chat, Benchmark-Erstellung, Benchmark-Läufe und modellbasierte Bewertung nutzen den
  CLI-Transport, sobald der ausgewählte Anbieter im CLI-Modus gespeichert ist.

Deaktivieren Sie **Über CLI**, lesen Sie den API-Katalog erneut und speichern Sie die Einstellungen, um zum direkten
API-Schlüssel-Modus zurückzukehren. Die beiden Transportarten teilen sich einen Ein-/Aus-Schalter auf Anbieterebene, aber die
gespeicherte Transportauswahl bestimmt, welchen Katalog und welchen Ausführungspfad CairnMark
verwendet.

Der CLI-Modus unterstützt derzeit nur Textanfragen. CairnMark-Anhänge und
CairnMark-MCP-Tool-Aufrufe sind über diese CLI-Adapter nicht verfügbar.

### Beispiele für lokale Endpunkte

Typische lokale Werte sind:

- llama.cpp: `http://127.0.0.1` und Port `8080`
- vLLM: `http://127.0.0.1` und Port `8001`
- ein OpenAI-kompatibler Desktop-Server: der angezeigte Host und Port, häufig
  `http://127.0.0.1:1234`

Verwenden Sie die vom laufenden Server gemeldeten Werte. CairnMark bleibt an
localhost gebunden, auch wenn es einen anderen lokalen Endpunkt kontaktiert.

---

## Benutzerdefinierten Anbieter hinzufügen

Verwenden Sie „**Benutzerdefinierten Anbieter hinzufügen**“, wenn eine lokale Anwendung einen OpenAI-kompatiblen
Modellkatalog und eine Chat-Completions-API bereitstellt.

1. Geben Sie einen eindeutigen Anzeigenamen ein.
2. Geben Sie die Serveradresse und den Port ein.
3. Fügen Sie nur dann einen API-Schlüssel hinzu, wenn der lokale Server einen solchen erfordert.
4. Lesen Sie den Katalog ein, wählen Sie Modelle aus und speichern Sie die Auswahl.

---

## Umgang mit API-Schlüsseln

Schlüssel gehosteter Anbieter werden verschlüsselt, bevor sie in
`instance/cairnmark.db` geschrieben werden. Der Verschlüsselungsschlüssel wird separat in
`.secret/encryption.key` gespeichert. Gespeicherte Schlüssel werden niemals an das JavaScript des Browsers zurückgegeben.

Sichern Sie `instance/` und `.secret/` gemeinsam. Wenn Sie nur die Datenbanken wiederherstellen, sind
die verschlüsselten Anmeldedaten unlesbar.

---

## Modellparameter

Lokale llama.cpp- und vLLM-Modelle können Standard-Sampling-Parameter über einen
`/props`-Endpunkt bereitstellen. CairnMark speichert diese Werte pro `provider::model` in
`instance/parameters.db` zwischen. Beim späteren Öffnen des Parameterdialogs werden die Werte aus dem Cache gelesen.

Durch das Löschen einer zwischengespeicherten lokalen Zeile werden beim nächsten Öffnen des Dialogs die aktuellen Standardwerte abgerufen.
Zusätzliche Parameter im Dialog gelten nur für die aktuelle Sitzung; **Einstellungen speichern** speichert nur die wichtigsten
Chat-Felder, die im **[Chat-Handbuch](chat.md)** dokumentiert sind.

---

## Modelleinrichtung und Fähigkeiten

Jede Modellzeile in einer Anbieterkonfiguration verfügt über eine Schaltfläche **Modelleinrichtung**. Sie öffnet den
Dialog **Modelleinstellungen**, in dem die Kontextgröße und die Fähigkeitskennzeichen festgelegt werden können,
sofern der Anbieter sie nicht über eine API bereitstellt (gehostete Anbieter).

<img src="../setup/model-setup.jpg" width="400px" alt="Arbeitsbereich für die Modelleinrichtung">

- **n_ctx** – Kontextgröße in Tokens. Bei llama.cpp richtet sich dieser Wert nach dem erkannten
  Startmodus (`n_ctx`, `fit_off` oder `fit_on`); bei gehosteten Anbietern wird er
  unter der ausgewählten API-Stufe gespeichert (Standard: `Free`).
- **Modalitäten** – Unterstützung für Bild-, Video- und Audioeingaben. Die gespeicherten Werte steuern die
  Schaltflächen zum Hochladen von Medien im Chat.
- **Fähigkeiten der Chat-Vorlage** – Kennzeichen für Tool-Aufrufe und Tool-Unterstützung. Die gespeicherten Werte
  steuern die Anzeige der Tool-Fähigkeiten und das Tool-Symbol in den Modellauswahlfeldern.
- **API-Stufe** – nur für gehostete Anbieter. Wählen Sie die Stufe aus, die zum
  Zugriffsschlüssel passt; die Kontextgröße wird pro Stufe gespeichert. Die Chat-Statuszeile zeigt
  `API::<Stufe>` an (zum Beispiel `API::Plus`).

Die Standardwerte sind `4096` Tokens für `n_ctx`, alle Modalitäten/Tools deaktiviert und die
Stufe `Free`. Gespeicherte Fähigkeitsdaten werden außerdem als Symbole neben den Modellnamen in
der Einrichtungsliste und in den Dropdown-Menüs der Modellauswahl in der gesamten App angezeigt.

---

## Filter für die Modellauswahl

Die Dropdown-Menüs zur Modellauswahl auf den Seiten „Chat“, „Benchmark-JSON erstellen“ und „Benchmark ausführen“
enthalten oberhalb der Liste einen kompakten Anbieterfilter.

<img src="../chat/model-filter.jpg" width="400px" alt="Modellauswahl mit Anbieterfilter">

- „**Alle**“ ist immer verfügbar und zeigt alle aktiven Modelle an.
- Zusätzliche Schaltflächen werden nur für Anbieter angezeigt, die online und aktiviert sind.
- Durch die Auswahl eines Anbieters wird die Dropdown-Liste auf die Modelle dieses Anbieters gefiltert.
- Jede Seite speichert den jeweils ausgewählten Filter in der lokalen Datenbank und stellt
  ihn wieder her, wenn die Seite erneut geöffnet wird.

## Fehlerbehebung

### Ein Anbieter kann nicht aktiviert werden

- Vergewissern Sie sich, dass die Konfiguration gespeichert wurde.
- Überprüfen Sie die Adresse, den Port, den Typ des API-Schlüssels, die Kontoberechtigungen und die
  Verfügbarkeit des Anbieters.
- Lesen Sie den Katalog nach einer Änderung der Anmeldedaten erneut ein.
- Stellen Sie bei vLLM sicher, dass auf dem Server derzeit ein Modell geladen ist.

### Ein Modell fehlt auf den Chat- oder Benchmark-Seiten

- Vergewissern Sie sich, dass der Anbieter online und aktiviert ist.
- Vergewissern Sie sich, dass der Modellschalter aktiviert ist.
- Speichern Sie die Konfiguration, nachdem Sie den Modellschalter umgelegt haben.
- Bei einem Einzelmodell-Anbieter mit Live-Erkennung laden Sie die Seite neu, nachdem der Server das Modell gewechselt hat.

### Eine Anfrage an einen gehosteten Katalog schlägt fehl

Anbieterfehler werden bewusst gekürzt dargestellt, ohne vertrauliche Informationen preiszugeben. Überprüfen Sie,
ob der Schlüssel zum ausgewählten Anbieter gehört; ein Groq-Schlüssel ist beispielsweise kein xAI-Grok-Schlüssel.
Überprüfen Sie die Abrechnungs- oder Nutzungsberechtigungen im Anbieter-Dashboard, wenn der
Schlüssel akzeptiert wird, der Zugriff auf den Katalog jedoch verweigert wird.

### Ein CLI-Anbieter kann keine Modelle lesen oder eine Anfrage ausführen

- Vergewissern Sie sich, dass die CLI im `PATH` verfügbar ist und der Einrichtungsdialog
  **CLI installiert** anzeigt.
- Führen Sie den Anbieter-Client direkt aus und vergewissern Sie sich, dass er authentifiziert ist und
  eine Anfrage mit seiner aktuellen lokalen Konfiguration abschließen kann.
- Öffnen Sie die Anbietereinrichtung erneut, wählen Sie **Modelle lesen** und speichern Sie den aktualisierten CLI-Katalog.
- Wenn CairnMark **Vom Client konfigurierter Standard** anzeigt und Sie ein anderes Modell benötigen, ändern Sie das Modell in der
  CLI-Konfiguration des Anbieters.
- Deaktivieren Sie **Über CLI** und speichern Sie eine API-Schlüssel-Konfiguration, falls Sie direkten API-Zugriff
  bevorzugen.
