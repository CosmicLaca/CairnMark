# Einrichtung des Modell-Providers

---

| <a href="../model-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="model-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/model-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

---

Ein Provider-Workspace deckt lokale Server, gehostete APIs und OpenAI-kompatible eigene Endpunkte ab. Ein Modell ist auf den Seiten Chat und Benchmark verfügbar, wenn sein Provider erreichbar ist und sowohl der Provider als auch das Modell aktiviert sind.

<img src="./setup/setup-models.jpg" width="82%" alt="Seite zur Einrichtung des Modell-Providers">

---

## Unterstützte Provider-Typen

| Typ | Provider | Verhalten bei der Erkennung |
| --- | --- | --- |
| Lokaler Multi-Model-Provider | llama.cpp | Liest den Live-Katalog und speichert einzelne Modellschalter |
| Lokaler Single-Model-Provider | vLLM | Speichert den Endpunkt und liest das aktuell geladene Modell live |
| Gehostete APIs | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Liest den Providerkatalog mit einem API-Key und speichert Modellschalter. Ausgewählte Provider können stattdessen eine installierte CLI verwenden |
| Eigene | Jeder kompatible lokale Endpunkt | Liest einen OpenAI-kompatiblen Modellkatalog |

Der Selektor **Model providers** filtert die Einrichtungskarten. Der gewählte Filter wird sofort gespeichert und beim nächsten Aufruf wiederhergestellt. **Show all providers** hebt den Filter auf. **Add custom provider** öffnet den Dialog für eigene Provider und lässt den Filter unverändert.

### Statusanzeige des Providers

Der nummerierte Kreis in jedem Providerfilter fasst den Providerstatus zusammen. Die Filtertaste selbst bleibt unverändert.

<img src="./setup/setup-models-top.jpg" width="95%" alt="Seite zur Einrichtung des Modell-Providers">

| Providerstatus | Nummerierter Kreis |
| --- | --- |
| Offline | Inaktive Darstellung |
| Online, Provider aus | Inaktive Mitte mit dünnem gelbem Rand |
| Online, Provider an | Gelb gefüllte, aktive Darstellung |

Die Anzeige zeigt die Erreichbarkeit des Providers und den Schalter auf Providerebene. Modellschalter sind unabhängig davon und werden in der Provider-Einrichtung verwaltet.

---

| Einrichtung eines bekannten Providers                                                         | Eigene Einrichtung                                                                 | Eigener Provider                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="./setup/setup-models-01.jpg" height="300px" alt="Workspace zur Modelleinrichtung"> | <img src="./setup/setup-models-02.jpg" height="300px" alt="Workspace zur Modelleinrichtung"> | <img src="./setup/setup-models-03.jpg" height="300px" alt="Workspace zur Modelleinrichtung"> |

---

## Einen Provider verbinden

Die Einrichtungsschritte unter **Setup models**:

1. Ein Provider wird ausgewählt, und **Open setup** öffnet dessen Dialog.
2. Die lokale Adresse und der Port oder der API-Key des gehosteten Providers werden eingegeben.
3. **Read Models** lädt den Katalog.
4. Die zu behaltenden Katalogeinträge werden aktiviert.
5. **Save Configuration** speichert die Einrichtung.
6. Der Provider wird eingeschaltet, nachdem sein Status online meldet.

Neue Provider-Konfigurationen starten deaktiviert. Ein aktivierter Provider, der nicht mehr erreichbar wird, wird automatisch ausgeschaltet, damit ein nicht verfügbares Modell nicht aktiv bleiben kann.

<img src="./setup/setup-models-04.jpg" width="600px" alt="Workspace zur Modelleinrichtung">

### Eine installierte Provider-CLI verwenden

OpenAI, Anthropic, Google Gemini, OpenCode und Grok können über ihre lokal installierten Kommandozeilen-Clients ausgeführt werden. CairnMark sendet dann keine direkten API-Anfragen. Die Befehle lauten jeweils `codex`, `claude`, `gemini`, `opencode` und `grok`.

Die CLI wird außerhalb von CairnMark installiert, authentifiziert und konfiguriert. Im Dialog **Configure provider** aktiviert der Schalter **Via CLI** im Bereich **Read Models** den CLI-Transport. **Read Models** listet die von der CLI bereitgestellten Modelleinträge, **Save Configuration** speichert sie, und der Provider wird wie üblich aktiviert.

Der Schalter zeigt **CLI installed**, wenn die ausführbare Datei gefunden wird. Andernfalls bleibt er deaktiviert und zeigt **CLI not installed**. Die Verfügbarkeit der CLI entscheidet auch darüber, ob ein gespeicherter CLI-Provider online gemeldet und aktiviert werden kann.

<img src="./setup/provider-cli.jpg" width="600px" alt="Workspace zur Modelleinrichtung">

Bei aktiviertem **Via CLI**:

- Die API-Key-Eingabe wird ignoriert. Die CLI verwendet ihre eigene Authentifizierung und Konfiguration. Ein zuvor gespeicherter CairnMark-API-Key bleibt für die spätere direkte API-Nutzung erhalten und wird nicht an den CLI-Prozess übergeben.
- **Read Models** liest vom installierten Client. Codex, Claude und Gemini verwenden das Modell, das in ihrer lokalen Konfiguration gefunden wird, oder zeigen **Client-configured default**, wenn kein explizites Modell gefunden wird. OpenCode und Grok können ihre verfügbaren CLI-Modelllisten zurückgeben.
- Die zurückgegebenen Einträge verwenden die üblichen Modellschalter. **Client-configured default** steht für eine Modellwahl, die vollständig vom Provider-Client verwaltet wird.
- Modell-Selektoren benennen den Transport, zum Beispiel `OpenCode.CLI::model-name` oder `OpenAI.CLI::Client-configured default`.
- Chat, Benchmark-Erstellung, Benchmark-Läufe und modellbasierte Auswertung verwenden den CLI-Transport, sobald der gewählte Provider im CLI-Modus gespeichert ist.

Der direkte API-Key-Modus wird wieder aktiv, wenn **Via CLI** ausgeschaltet, der Katalog neu gelesen und gespeichert wird. Beide Transports teilen einen gemeinsamen Ein-/Aus-Status auf Providerebene. Der gespeicherte Transport entscheidet, welcher Katalog und welcher Ausführungspfad verwendet wird.

Der CLI-Modus unterstützt nur Textanfragen. CairnMark-Anhänge und CairnMark-MCP-Toolaufrufe sind über die CLI-Adapter nicht verfügbar.

### Beispiele für lokale Endpunkte

Typische lokale Werte:

- llama.cpp: `http://127.0.0.1` und Port `8080`
- vLLM: `http://127.0.0.1` und Port `8001`
- ein Desktop-Server mit OpenAI-Kompatibilität: der angezeigte Host und Port, häufig `http://127.0.0.1:1234`

Es gelten die Werte, die vom laufenden Server gemeldet werden. CairnMark selbst bleibt dabei an localhost gebunden, während es einen anderen lokalen Endpunkt kontaktiert.

---

## Einen eigenen Provider hinzufügen

**Add custom provider** dient lokalen Anwendungen, die einen OpenAI-kompatiblen Modellkatalog und eine Chat-Completions-API bereitstellen. Der Dialog erwartet:

1. Einen eindeutigen Anzeigenamen.
2. Die Serveradresse und den Port.
3. Einen API-Key, nur wenn der lokale Server einen erfordert.

Das Lesen des Katalogs, das Auswählen der Modelle und das Speichern schließen die Einrichtung ab.

---

## Umgang mit API-Keys

Keys gehosteter Provider werden verschlüsselt, bevor sie lokal gespeichert werden. Der Verschlüsselungsschlüssel wird separat in `.secret/encryption.key` gespeichert. Gespeicherte Keys werden nicht an den Browser zurückgegeben.

`instance/` und `.secret/` werden gemeinsam gesichert. Wenn nur die Datenbanken wiederhergestellt werden, werden die verschlüsselten Zugangsdaten unlesbar.

---

## Modellparameter

Lokale llama.cpp- und vLLM-Modelle können Standard-Sampling-Parameter bereitstellen. CairnMark cached diese pro `provider::model`. Beim späteren Öffnen des Parameter-Modals wird der Cache gelesen.

Das Löschen der Cache-Zeile eines lokalen Modells bewirkt, dass das nächste Öffnen des Modals neue Standardwerte abruft. Zusätzliche Parameter im Modal gelten nur für die jeweilige Sitzung. **Save setup** speichert nur die Haupt-Chat-Felder, die im **[Chat-Handbuch](chat.md)** beschrieben sind.

---

## Modelleinstellung und Fähigkeiten

Jede Modellzeile in einer Provider-Einrichtung hat eine Taste **Model setup**. Sie öffnet das Modal **Model settings**, in dem Kontextgröße und Fähigkeits-Flags definiert werden, wenn der Provider sie nicht über eine API meldet (gehostete Provider).

<img src="./setup/model-setup.jpg" width="400px" alt="Workspace zur Modelleinrichtung">

- **n_ctx**: Kontextgröße in Tokens. Bei llama.cpp entspricht sie dem erkannten Startmodus (`n_ctx`, `fit_off` oder `fit_on`). Bei gehosteten Providern wird sie unter der gewählten API-Stufe gespeichert (Standard `Free`).
- **Modalities**: Unterstützung für Vision-, Video- und Audioeingabe. Gespeicherte Werte steuern die Medien-Upload-Schaltflächen im Chat.
- **Chat template capabilities**: Flags für Tool-Call- und Tool-Unterstützung. Gespeicherte Werte steuern den Fähigkeitsindikator für Tools und das Tool-Symbol in den Modell-Selektoren.
- **API tier**: nur für gehostete Provider. Die Stufe passt zum Zugriffsschlüssel, und die Kontextgröße wird pro Stufe gespeichert. Die Chat-Statuszeile zeigt `API::<tier>` (zum Beispiel `API::Plus`).

Standardwerte: `4096` Tokens für `n_ctx`, alle Modalitäts- und Tool-Schalter aus, Stufe `Free`. Gespeicherte Fähigkeitsdaten erscheinen zusätzlich als Symbole neben den Modellnamen in der Einrichtungsliste und in den Modell-Selektor-Drop-downs in der gesamten Anwendung.

---

## Providerfilter im Modell-Selektor

Die Drop-downs des Modell-Selektors auf den Seiten Chat, Benchmark erstellen und Benchmark ausführen enthalten über der Liste einen kompakten Providerfilter.

<img src="./chat/model-filter.jpg" width="400px" alt="Workspace zur Modelleinrichtung">

- **All** ist immer verfügbar und zeigt jedes aktive Modell.
- Weitere Tasten erscheinen nur für Provider, die online und aktiviert sind.
- Eine Provider-Taste begrenzt das Drop-down auf die Modelle dieses Providers.
- Jede Seite merkt sich ihren eigenen Filter und stellt ihn beim erneuten Öffnen wieder her.

## Fehlerbehebung

| Problem | Ursache und Behebung |
| --- | --- |
| Ein Provider kann nicht aktiviert werden | Prüfen, ob die Konfiguration gespeichert ist, sowie Adresse, Port, API-Key-Typ, Kontoberechtigungen und Provider-Verfügbarkeit. Den Katalog nach dem Ändern der Zugangsdaten erneut lesen. Bei vLLM muss der Server ein geladenes Modell haben. |
| Ein Modell fehlt auf den Seiten Chat oder Benchmark | Der Provider muss online und aktiviert sein, und der Modellschalter muss aktiviert sein. Die Konfiguration muss nach dem Ändern von Modellschaltern gespeichert werden. Bei einem Live-Provider mit einem einzigen Modell muss die Seite neu geladen werden, nachdem der Server sein Modell gewechselt hat. |
| Eine Kataloganfrage an einen gehosteten Provider schlägt fehl | Providerfehler werden zusammengefasst, ohne Geheimnisse preiszugeben. Der Key muss zum gewählten Provider gehören. Ein Groq-Key funktioniert zum Beispiel nicht als xAI-Grok-Key. Wenn der Key akzeptiert wird, der Katalogzugriff aber verweigert wird, gelten die Abrechnungs- und Nutzungsberechtigungen im Provider-Dashboard. |
| Ein CLI-Provider kann keine Modelle lesen oder keine Anfrage ausführen | Prüfen, ob die CLI im `PATH` liegt und der Einrichtungsdialog **CLI installed** anzeigt. Den Provider-Client direkt ausführen, um zu bestätigen, dass er authentifiziert ist und eine Anfrage mit seiner aktuellen Konfiguration abschließt. Die Provider-Einrichtung erneut öffnen, **Read Models** ausführen und den aktualisierten CLI-Katalog speichern. **Client-configured default** wird in der Konfiguration der Provider-CLI geändert. **Via CLI** ausschaltet und eine gespeicherte API-Key-Konfiguration stellt den direkten API-Zugriff wieder her. |