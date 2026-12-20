# Einrichtung des Modell-Providers

---

| <a href="../model-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="model-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/model-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

---

CairnMark verwendet einen Provider-Workspace für lokale Server, gehostete APIs und
OpenAI-kompatible Endpunkte. Ein Modell steht auf den Seiten Chat und
Benchmark erst dann zur Verfügung, wenn sein Provider erreichbar ist und sowohl der
Provider als auch das Modell aktiviert sind.

<img src="../setup/setup-models.jpg" width="82%" alt="Seite zur Einrichtung des Modell-Providers">

---

## Unterstützte Provider-Typen

| Typ | Provider | Verhalten bei der Erkennung |
| --- | --- | --- |
| Lokales Multi-Modell | llama.cpp | Liest den Live-Katalog und speichert einzelne Modell-Schalter |
| Lokales Single-Modell | vLLM | Speichert den Endpunkt und liest das aktuell geladene Modell live |
| Gehostete APIs | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Verwendet einen API-Key, um den Provider-Katalog zu lesen und Modell-Schalter zu speichern; ausgewählte Provider können alternativ eine installierte CLI verwenden |
| Benutzerdefiniert | Jeder kompatible lokale Endpunkt | Liest einen OpenAI-kompatiblen `/v1/models`-Katalog |

Der Selector **Model providers** filtert die Einrichtungskarten. Der gewählte Filter wird
sofort gespeichert und beim nächsten Aufruf wiederhergestellt. **Show all providers** hebt den Filter auf;
**Add custom provider** öffnet den Dialog zum Hinzufügen eines benutzerdefinierten Providers, ohne ihn zu
ändern.

### Statusanzeige des Providers

Der nummerierte Kreis in jedem Provider-Filter gibt eine kompakte Statusübersicht,
ohne die Filter-Schaltfläche selbst zu verändern:

<img src="../setup/setup-models-top.jpg" width="95%" alt="Seite zur Einrichtung des Modell-Providers">

| Provider-Status | Nummerierter Kreis |
| --- | --- |
| Offline | Inaktive Darstellung |
| Online, Provider aus | Inaktive Mitte mit dünnem gelbem Rand |
| Online, Provider an | Gelb gefüllte, aktive Darstellung |

Die Anzeige spiegelt die Erreichbarkeit des Providers und seinen Provider-Schalter auf Provider-Ebene wider.
Modell-Schalter bleiben unabhängig davon und werden in der Provider-Einrichtung verwaltet.

---

| Einrichtung eines bekannten Providers                                                         | Benutzerdefinierte Einrichtung                                                                 | Benutzerdefinierter Provider                                                                                       |
|--------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="../setup/setup-models-01.jpg" height="300px" alt="Workspace zur Modelleinrichtung"> | <img src="../setup/setup-models-02.jpg" height="300px" alt="Workspace zur Modelleinrichtung"> | <img src="../setup/setup-models-03.jpg" height="300px" alt="Workspace zur Modelleinrichtung"> |

---

## Einen Provider verbinden

1. Öffnen Sie **Setup models** und wählen Sie einen Provider.
2. Wählen Sie **Open setup**.
3. Geben Sie die lokale Adresse und den Port oder den API-Key des gehosteten Providers ein.
4. Wählen Sie **Read Models**.
5. Aktivieren Sie die Katalogeinträge, die CairnMark behalten soll.
6. Wählen Sie **Save Configuration**.
7. Aktivieren Sie den Provider, nachdem sein Status online meldet.

Neue Provider-Konfigurationen starten deaktiviert. Wird ein aktivierter Provider
unerreichbar, deaktiviert ihn CairnMark, damit ein nicht verfügbares Modell nicht versehentlich
aktiv bleiben kann.

<img src="../setup/setup-models-04.jpg" width="600px" alt="Workspace zur Modelleinrichtung">

### Eine installierte Provider-CLI verwenden

OpenAI, Anthropic, Google Gemini, OpenCode und Grok können über ihre
lokal installierten Kommandozeilen-Clients laufen, anstatt dass CairnMark direkte API-Anfragen
sendet. Die unterstützten Befehle sind `codex`, `claude`, `gemini`, `opencode`
und `grok`.

1. Installieren, authentifizieren und konfigurieren Sie die CLI des Providers außerhalb von CairnMark.
2. Öffnen Sie den Dialog **Configure provider** dieses Providers.
3. Aktivieren Sie im Bereich **Read Models** die Option **Via CLI**.
4. Wählen Sie **Read Models**, prüfen Sie den CLI-bereitgestellten Modell-Eintrag oder die Einträge und
   wählen Sie **Save Configuration**.
5. Aktivieren Sie den Provider wie üblich.

CairnMark prüft, ob die entsprechende ausführbare Datei verfügbar ist. Der Schalter
zeigt **CLI installed** an, wenn sie verwendet werden kann; andernfalls bleibt er deaktiviert und
zeigt **CLI not installed** an. Die CLI-Verfügbarkeit entscheidet auch darüber, ob ein gespeicherter
CLI-Provider sich als online melden und aktiviert werden kann.

<img src="../setup/provider-cli.jpg" width="600px" alt="Workspace zur Modelleinrichtung">

Solange **Via CLI** aktiviert ist:

- Ignoriert CairnMark seine API-Key-Eingabe und verwendet die eigene Authentifizierung und
  Konfiguration der CLI. Ein zuvor gespeicherter CairnMark-API-Key bleibt für die spätere
  direkte API-Nutzung erhalten, wird aber nicht an den CLI-Prozess übergeben.
- **Read Models** liest vom installierten Client. Codex, Claude und Gemini verwenden
  das Modell, das in ihrer lokalen Konfiguration gefunden wird, oder zeigen **Client-configured
  default**, wenn kein explizites Modell gefunden wird. OpenCode und Grok können ihre
  verfügbaren CLI-Modelllisten zurückgeben.
- Die zurückgegebenen Einträge verwenden die üblichen Modell-Schalter von CairnMark. Aktivieren Sie die Modelle,
  die in den Selectoren erscheinen sollen; **Client-configured default** steht für das
  Modell, dessen Auswahl vollständig vom Provider-Client verwaltet wird.
- Modell-Selector kennzeichnen die Übertragung explizit, zum Beispiel
  `OpenCode.CLI::model-name` oder `OpenAI.CLI::Client-configured default`.
- Chat, Benchmark-Erstellung, Benchmark-Läufe und modellbasierte Auswertung verwenden die
  CLI-Übertragung, sobald der gewählte Provider im CLI-Modus gespeichert ist.

Deaktivieren Sie **Via CLI**, lesen Sie den API-Katalog erneut und speichern Sie, um zur direkten
API-Key-Nutzung zurückzukehren. Die beiden Übertragungsarten teilen einen Provider-Schalter auf Provider-Ebene, aber die
gespeicherte Wahl der Übertragung bestimmt, welchen Katalog und Ausführungspfad CairnMark
verwendet.

Der CLI-Modus unterstützt derzeit nur Textanfragen. CairnMark-Anhänge und
CairnMark-MCP-Toolaufrufe sind über diese CLI-Adapter nicht verfügbar.

### Beispiele für lokale Endpunkte

Typische lokale Werte sind:

- llama.cpp: `http://127.0.0.1` und Port `8080`;
- vLLM: `http://127.0.0.1` und Port `8001`; und
- ein Desktop-Server, der OpenAI-kompatibel ist: der angezeigte Host und Port, oft
  `http://127.0.0.1:1234`.

Verwenden Sie die Werte, die vom laufenden Server gemeldet werden. CairnMark bleibt an localhost
gebunden, auch wenn es einen anderen lokalen Endpunkt kontaktiert.

---

## Einen benutzerdefinierten Provider hinzufügen

Verwenden Sie **Add custom provider**, wenn eine lokale Anwendung einen OpenAI-kompatiblen
Modellkatalog und eine Chat-Completions-API bereitstellt.

1. Geben Sie einen eindeutigen Anzeigenamen ein.
2. Geben Sie die Serveradresse und den Port ein.
3. Fügen Sie einen API-Key nur hinzu, wenn dieser lokale Server einen erfordert.
4. Lesen Sie den Katalog, wählen Sie Modelle aus und speichern Sie.

---

## Behandlung von API-Keys

Keys gehosteter Provider werden verschlüsselt, bevor sie in
`instance/cairnmark.db` geschrieben werden. Der Verschlüsselungsschlüssel wird separat in
`.secret/encryption.key` gespeichert. Gespeicherte Keys werden niemals an Browser-JavaScript zurückgegeben.

Sichern Sie `instance/` und `.secret/` gemeinsam. Wenn nur die Datenbanken wiederhergestellt werden,
sind verschlüsselte Zugangsdaten nicht lesbar.

---

## Modellparameter

Lokale llama.cpp- und vLLM-Modelle können Standard-Abtastparameter über einen
`/props`-Endpunkt bereitstellen. CairnMark speichert diese Werte pro `provider::model` in
`instance/parameters.db` zwischen. Beim späteren Öffnen des Parameter-Dialogs wird der Cache gelesen.

Das Löschen einer zwischengespeicherten lokalen Zeile bewirkt, dass das nächste Öffnen des Dialogs
frische Standardwerte abruft. Zusätzliche Parameter im Dialog gelten nur für die Sitzung;
**Save setup** speichert nur die Haupt-Chat-Felder, die im **[Chat-Handbuch](chat.md)** dokumentiert sind.

---

## Modelleinstellung und Fähigkeiten

Jede Modellzeile in einer Provider-Einrichtung hat eine Schaltfläche **Model setup**. Sie öffnet einen
Dialog **Model settings**, in dem Kontextgröße und Fähigkeits-Flags definiert werden können,
wenn der Provider sie nicht über eine API bereitstellt (gehostete Provider).

<img src="../setup/model-setup.jpg" width="400px" alt="Workspace zur Modelleinrichtung">

- **n_ctx** – Kontextgröße in Tokens. Bei llama.cpp entspricht dies dem erkannten
  Startmodus (`n_ctx`, `fit_off` oder `fit_on`); bei gehosteten Providern wird sie unter
  der gewählten API-Stufe gespeichert (Standard `Free`).
- **Modalities** – Unterstützung für Vision-, Video- und Audioeingabe. Gespeicherte Werte steuern
  die Buttons zum Hochladen von Medien im Chat.
- **Chat template capabilities** – Flags für Tool-Call- und Tool-Unterstützung. Gespeicherte Werte
  steuern den Fähigkeitsindikator für Tools und das Tool-Symbol in den Modell-Selectoren.
- **API tier** – nur für gehostete Provider. Wählen Sie die Stufe, die zum
  Access-Key passt; die Kontextgröße wird pro Stufe gespeichert. Die Chat-Statuszeile zeigt
  `API::<tier>` an (zum Beispiel `API::Plus`).

Standardwerte sind `4096` Tokens für `n_ctx`, alle Modalitäts-/Tool-Schalter aus und die
Stufe `Free`. Gespeicherte Fähigkeitsdaten werden auch als Symbole neben den Modellnamen in
der Einrichtungsliste und in den Modell-Selector-Dropdowns der gesamten App angezeigt.

---

## Provider-Filter im Modell-Selector

Die Modell-Selector-Dropdowns auf den Seiten Chat, Benchmark erstellen und Benchmark ausführen
enthalten über der Liste einen kompakten Provider-Filter.

<img src="../chat/model-filter.jpg" width="400px" alt="Workspace zur Modelleinrichtung">

- **All** ist immer verfügbar und zeigt jedes aktive Modell an.
- Zusätzliche Schaltflächen erscheinen nur für Provider, die online und aktiviert sind.
- Die Auswahl eines Providers filtert das Dropdown auf die Modelle dieses Providers.
- Jede Seite merkt sich ihren eigenen gewählten Filter in der lokalen Datenbank und stellt
  ihn wieder her, wenn die Seite erneut geöffnet wird.

## Fehlerbehebung

### Ein Provider kann nicht aktiviert werden

- Bestätigen Sie, dass die Konfiguration gespeichert wurde.
- Prüfen Sie Adresse, Port, API-Key-Typ, Kontoberechtigungen und die
  Verfügbarkeit des Providers.
- Lesen Sie den Katalog nach dem Ändern der Zugangsdaten erneut.
- Bestätigen Sie bei vLLM, dass der Server derzeit ein Modell geladen hat.

### Ein Modell fehlt auf den Seiten Chat oder Benchmark

- Bestätigen Sie, dass der Provider online und aktiviert ist.
- Bestätigen Sie, dass der Modell-Schalter aktiviert ist.
- Speichern Sie die Konfiguration nach dem Ändern von Modell-Schaltern.
- Bei einem lokalen Single-Modell-Provider: Laden Sie neu, nachdem der Server sein Modell
  geändert hat.

### Eine Kataloganfrage an einen gehosteten Provider schlägt fehl

Provider-Fehler werden bewusst zusammengefasst, ohne Geheimnisse preiszugeben. Überprüfen Sie,
ob der Key zum gewählten Provider gehört; zum Beispiel ist ein Groq-Key kein xAI-Grok-Key. Prüfen Sie
Rechnungs- oder Nutzungsberechtigungen im Provider-Dashboard, wenn der Key akzeptiert wird, der
Zugriff auf den Katalog aber verweigert wird.

### Ein CLI-Provider kann keine Modelle lesen oder keine Anfrage ausführen

- Bestätigen Sie, dass die CLI im `PATH` verfügbar ist und der Einrichtungsdialog
  **CLI installed** meldet.
- Führen Sie den Provider-Client direkt aus und bestätigen Sie, dass er authentifiziert ist und
  eine Anfrage mit seiner aktuellen lokalen Konfiguration abschließen kann.
- Öffnen Sie die Provider-Einrichtung erneut, wählen Sie **Read Models** und speichern Sie den
  aktualisierten CLI-Katalog.
- Wenn CairnMark **Client-configured default** anzeigt, ändern Sie das Modell in der
  CLI-Konfiguration des Providers, wenn ein anderes Modell erforderlich ist.
- Deaktivieren Sie **Via CLI** und speichern Sie eine API-Key-Konfiguration, wenn direkter API-Zugriff
  bevorzugt wird.