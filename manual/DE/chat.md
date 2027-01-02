<a id="chat-workspace"></a>
# Chat-Arbeitsbereich

---

| <a href="../chat.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="chat.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <a href="../FR/chat.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/chat.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/chat.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/chat.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/chat.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/chat.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/chat.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/chat.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Die Startseite ist der Chat-Arbeitsbereich. Sie enthält die Modellauswahl, den System-Prompt, die Generierungssteuerungen, Anhänge, Chat-Tabs, gespeicherte Konversationen, die Suche und MCP-Tools.

<img src="./chat/chat-main.jpg" width="82%" alt="Startseite von CairnMark mit dem Chat-Arbeitsbereich, der Modellauswahl und dem Composer">

<a id="contents"></a>
## Inhalt

1. [Erste Schritte](#1-getting-started)
2. [Generierungssteuerungen](#2-generation-controls)
3. [Konversationen](#3-conversations)
4. [Antworten](#4-replies)
5. [Anhänge](#5-attachments)
6. [MCP-Tools](#6-mcp-tools)
7. [Suche und Tags](#7-search-and-tags)
8. [Fehlerbehebung](#8-troubleshooting)

**Schnellfundstelle**

| Thema | Abschnitt |
| --- | --- |
| Modellauswahl nach Fähigkeit, Geschwindigkeit oder Qualität | [1.2](#12-model-list-filters) |
| LoRA-Adapter | [1.4](#14-lora-adapters-llamacpp) |
| Speculative Decoding | [1.5](#15-speculative-decoding-llamacpp) |
| Kontextgröße begrenzen | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Eigene Einstellungen pro Chat | [3.2](#32-per-tab-setup) |
| Modelle mit einem Prompt vergleichen | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Bedrohungserkennung für Antworten | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Alte Nachrichten finden | [7](#7-search-and-tags) |
| Sicherung und Übertragung von Chats | [3.6](#36-save-load-import-and-export) |
| Rechtschreibprüfung von Text-/Markdown-Anhängen | [5.2](#52-grammar-check-languagetool) |
| Begrenzung der einem Modell angebotenen Tools | [6](#6-mcp-tools) |

---

<a id="1-getting-started"></a>
## 1. Erste Schritte

<a id="11-first-message"></a>
### 1.1 Erste Nachricht

Für eine Nachricht ist ein aktiviertes Modell erforderlich. Anbieter und Modelle werden unter **[Setup models](model-setup.md)** aktiviert. Das Modell wird unter **Active model for the chat** ausgewählt. System-Prompt und Generierungseinstellungen sind optional. **Send** übermittelt die Nachricht.

Jede Assistenten-Blase zeigt Anbieter, Modell, Antwortzeit, Token-Zahlen und den Request-Body (**Show API request body**). **Use this model** wählt das Modell der Blase erneut aus, sofern es noch verfügbar ist.

<img src="./chat/dialog-01.jpg" width="82%" alt="Chat-Konversation mit Details zur Assistenten-Antwort">

<a id="12-model-list-filters"></a>
### 1.2 Filter der Modellliste

Anbieter-Schaltflächen über der Auswahl begrenzen die Liste auf einen Anbieter. Die Symbolreihe darunter filtert nach Fähigkeit, Geschwindigkeit und Qualität. Ein Symbol wird grün, wenn sein Filter aktiv ist, und grau, wenn er inaktiv ist.

| Filter | Stufen | Logik |
| --- | --- | --- |
| Fähigkeit | image, video, audio, tools, reasoning, speculative decoding | **UND**: image + speculative decoding listet nur Modelle mit beiden |
| Geschwindigkeit | fünf Stufen (4.5) | **ODER**: keine Auswahl oder alle fünf ausgewählt schaltet den Filter aus |
| Qualität | fröhliches Gesicht über 4, neutrales Gesicht 3 bis 4, trauriges Gesicht unter 3 (4.6) | **ODER**: Modelle ohne Qualitätswert werden ausgeblendet, solange ein beliebiges Symbol aktiv ist. Alle drei Symbole listen jedes Modell mit einem Qualitätswert. Keine Auswahl schaltet den Filter aus |

<img src="./chat/model-filter-01.jpg" width="50%" alt="Modellliste, gefiltert nach Anbieter sowie nach den Symbolen für Fähigkeit, Geschwindigkeit und Qualität">

Anbieter, Fähigkeit, Geschwindigkeit, Qualität und Namenssuche werden mit **UND** verknüpft. Das Ergebnis kann leer sein.

<a id="13-saved-setup"></a>
### 1.3 Gespeichertes Setup

**Save setup** speichert das ausgewählte Modell, den System-Prompt, temperature, top p, top k, min p, seed und die Begrenzung der letzten Nachrichten. Das Modal für zusätzliche Parameter ist ausgenommen.

<img src="./chat/chat-setup.jpg" width="30%" alt="Schaltfläche Save setup und gespeicherte Formularwerte">

<a id="14-lora-adapters-llamacpp"></a>
### 1.4 LoRA-Adapter (llama.cpp)

**LoRA setup** unter der Modellauswahl verwaltet die LoRA-Adapter des ausgewählten llama.cpp-Modells.

<img src="./chat/chat-lora.jpg" width="40%" alt="Chat-Steuerungen: Streaming-, Reasoning-, Kontext- und Kompaktierungsoptionen">

| Aktion | Verhalten |
| --- | --- |
| Open | Prüft, ob das Modell LoRA-Daten bereitstellt. Ohne LoRA-Daten zeigt das Modal eine Meldung. |
| Load | Wendet die gespeicherten LoRA-Einstellungen des Modells an. Ohne gespeicherte Einstellungen werden die aktuell in llama.cpp geladenen Adapter aufgeführt. |
| Reload LoRA list | Liest die Adapterliste aus llama.cpp neu ein und ersetzt die Liste im Modal. |
| Adapterzeile | Ein-/Ausschalter und `scale` (Schrittweite `0.1`). Off setzt scale auf `0` und deaktiviert die Eingabe. On aktiviert die Eingabe standardmäßig mit scale `1`. |
| Save LoRA setting | Speichert die Schalter und scales pro Modell. |

Eine Chat-Anfrage enthält die LoRA-Einstellungen, wenn für das Modell LoRA aktiviert ist und gespeicherte Einstellungen vorhanden sind. Aktivierte Adapter verwenden ihren gespeicherten scale, deaktivierte Adapter `0`.

Eine Antwort zeigt ein LoRA-Symbol neben dem Symbol für den Request-Body, wenn ein verwendeten scale über `0` liegt. Der Tooltip listet Namen und scales auf. Der Rahmen von LoRA setup zeigt dasselbe Symbol, wenn gespeicherte Einstellungen vorhanden sind.

<a id="15-speculative-decoding-llamacpp"></a>
### 1.5 Speculative Decoding (llama.cpp)

Speculative Decoding beschleunigt die Generierung. Ein Draft-Mechanismus schlägt mehrere Tokens vor, und das Hauptmodell behält die akzeptierten. CairnMark erkennt konfigurierte **MTP** (einschließlich integriertem MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** und **n-gram**-Spekulation. Alle Mechanismen teilen ein Fähigkeitssymbol. Der Tooltip nennt den erkannten Mechanismus.

Beim Öffnen von **Set more parameters** für ein lokales llama.cpp-Modell wird dessen Unterstützung für Speculative Decoding erkannt und gespeichert. Das gespeicherte Ergebnis, einschließlich „unsupported", wird beim späteren Öffnen wiederverwendet. Nach einer Änderung der llama.cpp-Startkonfiguration wiederholt **Delete from local DB** gefolgt vom erneuten Öffnen des Modals die Erkennung.

<img src="./chat/model-params.jpg" width="80%" alt="Chat-Steuerungen: Streaming-, Reasoning-, Kontext- und Kompaktierungsoptionen">

Das Symbol erscheint bei unterstützten Modellen, im Kopf **Additional model parameters** und als Filter unter der Chat-Modellauswahl. Der Filter listet nur Modelle mit erkannter Unterstützung. Das Symbol zeigt an, dass das geladene Modell für Spekulation konfiguriert ist. Es zeigt nicht an, dass eine bestimmte Antwort Draft-Tokens akzeptiert hat.

Eine Assistenten-Blase zeigt das Symbol, wenn ihre Antwort Spekulation verwendet hat. Der Tooltip nennt den Mechanismennamen und die von llama.cpp gemeldeten Details: Anzahl der Draft-Tokens, Anzahl der akzeptierten Tokens und Akzeptanzprozentsatz.

Einige Draft-Modelle funktionieren nur mit einem bestimmten Basismodell oder LoRA. Nur dokumentierte Kombinationen sind kompatibel. Ein zugeordnetes LoRA und MTP werden im selben llama.cpp-Preset geladen, mit dem empfohlenen LoRA-scale. Das Draft-Modell wird beim Start der Modellinstanz festgelegt. LoRA-scales können sich pro Anfrage ändern.

llama.cpp kann automatisch eine `mtp-*.gguf`-Sidecar-Datei aufnehmen, die neben dem Hauptmodell gespeichert ist, auch wenn das aktive Preset sie nicht benennt. Für getrennte spekulative und nicht-spekulative Konfigurationen müssen die Sidecars außerhalb des Hauptmodellverzeichnisses gespeichert und nur aus dem spekulativen Preset referenziert werden. Spekulation kann für eine einzelne Anfrage nicht zuverlässig abgeschaltet werden. Für einen garantiert nicht-spekulativen Lauf ist eine llama.cpp-Konfiguration erforderlich, die ohne den Draft-Mechanismus gestartet wird.

<a id="16-context-and-parameters-per-llamacpp-preset"></a>
### 1.6 Kontext und Parameter pro llama.cpp-Preset

Die Kontextgröße eines llama.cpp-Modells hängt vom aktiven Startpreset ab (Speicher-, GPU-, Cache- oder spekulative Einstellungen). CairnMark speichert Kontext und Modellparameter getrennt für jedes Preset.

**Set more parameters** liest die aktuelle Kontextgröße und die Parameter des ausgewählten lokalen Modells ein und speichert sie. Die Modellbeschriftung zeigt den gespeicherten Kontext für das aktive Preset. Das Info-Symbol neben der Preset-ID zeigt die Preset-Details.

Ein anderes Preset gilt als anderes Setup. Der Kontext-Meter zeigt dann einen unbekannten Kontext, und der Indikator von **Set more parameters** wird rot, bis die Parameter für dieses Preset erneut eingelesen werden.

In der Chat-Modellliste kennzeichnen ein roter Punkt und ein warmer Hintergrund Modelle, deren Parameter für das aktuelle Preset ungelesen sind. Die Kennzeichnung verschwindet nach dem Einlesen.

Ein Modell, das llama.cpp mit dem aktuellen Preset nicht laden kann, wird in der Modellliste als nicht verfügbar gekennzeichnet. Die kleine Entriegelungstaste neben dem Modell hebt die Kennzeichnung auf. Die Parameter werden dann erneut eingelesen.

---

<a id="2-generation-controls"></a>
## 2. Generierungssteuerungen

<img src="./chat/chat-controls.jpg" width="80%" alt="Chat-Steuerungen: Streaming-, Reasoning-, Kontext- und Kompaktierungsoptionen">

<a id="21-streaming-cache-threat-detection-and-abort"></a>
### 2.1 Streaming, Cache, Weights, Bedrohungserkennung und Abbruch

| Steuerung | Wirkung |
| --- | --- |
| **Stream responses** | Rendert die Antwort als Markdown, während sie generiert wird. Aus: Eine Lade-Blase zeigt den Zeichenfortschritt. Wird beim Senden gespeichert. |
| **Cache** | Prompt-Caching. Ein: Der unveränderte Anfang der Konversation wird wiederverwendet, sodass Folgeanfragen üblicherweise schneller starten. Aus: Jede Anfrage wird von Grund auf verarbeitet, was vergleichbare Laufzeiten ergibt. |
| **Weights** | Priorisiert die aktuelle Anfrage und neueren Kontext gegenüber älteren Runden. Relevant für Chats mit mehreren Nutzeranfragen. Aus (Standard): Der Verlauf wird ungewichtet gesendet. Die globale Einstellung wird beim Senden gespeichert. |
| **Thr. Det.** | Erkennung von Bedrohungen und versteckter Malware in Modellantworten. Standardmäßig ein. Aus liefert ungefilterte Antworten, zum Beispiel für Sicherheitsforschung. |
| **Abort** | Bricht die aktive Anfrage ab und entfernt die unbeantwortete letzte Nachricht. Abgeschlossene Assistenten-Nachrichten bleiben erhalten. |

Der rote **Thr. Det.**-Schalter befindet neben **Cache**, getrennt von den anderen Steuerungen durch eine vertikale Linie. Seine Einstellung wird pro Modell bei **Send** gespeichert. Eine Änderung des Schalters ohne Senden wird nicht gespeichert. Bei der Auswahl eines anderen Modells wird dessen gespeicherte Einstellung geladen, sonst **On**.

Die gespeicherte Einstellung gilt für das Modell in ganz CairnMark: Chat, Benchmark-Erstellung, Benchmark-Läufe und andere Workflows mit Modellantworten. Seiten ohne den Schalter zeigen ein Schutzsymbol in der Nähe der Modellauswahl. Ein angehaktes Schutzsymbol bedeutet, dass die Erkennung aktiv ist; ein durchgestrichenes Schutzsymbol bedeutet, dass sie inaktiv ist. Die Erkennung verringert das Risiko durch verdächtigen Antwortinhalt. Sie identifiziert nicht jede bösartige Antwort.

<a id="22-reasoning"></a>
### 2.2 Reasoning

Für llama.cpp-Modelle, die Reasoning-Effort unterstützen, erscheint neben **Stream responses** ein Schalter **Reasoning**. Ein: Eine vom Modell angebotene Stufe (zum Beispiel **low**, **medium**, **xhigh**) ist wählbar. Aus: Thinking ist für die Anfrage deaktiviert. Der Schalter ist nach jedem Seitenneuladen aus.

Reasoning-Effort steuert das versteckte Thinking. Die Antwortlänge wird mit einem Maximum-Token-Parameter begrenzt.

<a id="23-context-and-compaction"></a>
### 2.3 Kontext und Kompaktierung

Der Kontext-Meter schätzt Eingabe- und Ausgabetokens im Verhältnis zur Kontextgröße des Modells. Bei einem lokalen llama.cpp-Modell wird die Größe pro Startpreset gespeichert (1.6).

- **Prev. messages** behält die angegebene Anzahl der letzten Nutzer-/Assistenten-Paare. **Send all previous** entfernt die Begrenzung.
- **Compact** fasst die Konversation mit dem Modell zusammen. Die Zusammenfassung wird zum neuen Ausgangspunkt. Die automatische Kompaktierung läuft bei einem gewählten Prozentsatz, wenn die Kontextgröße bekannt ist. Die Prompts werden in `System-prompts/compress_system.md` und `compress_user.md` bearbeitet.
- Das Papierkorbsymbol auf einer Zusammenfassungs-Blase löscht die Zusammenfassung. Die früheren Nachrichten werden wieder aktiver Kontext, und beide Meter werden mit dem aktuellen Wert von **Prev. messages** neu berechnet.

---

<a id="3-conversations"></a>
## 3. Konversationen

<a id="31-chat-tabs"></a>
### 3.1 Chat-Tabs

Jeder Tab ist eine unabhängige Konversation mit eigenen Nachrichten, eigenem Kontext-Meter und eigener Anhangsliste.

<img src="./chat/chat-tabs.jpg" width="90%" alt="Chat-Tabs über der Konversation mit der Schaltfläche zum Hinzufügen eines Tabs">

- **+** erstellt einen leeren Tab (`Chat 1`, `Chat 2`, …). Bis zu 10 Tabs können geöffnet sein.
- Ein Doppelklick auf einen Titel benennt den Tab um. `Enter` oder ein Klick anderswo speichert.
- Tabs und ihre Konversationen überstehen ein Neuladen. Ein Tab ohne Nachrichten wird verworfen. Wenn kein Tab Nachrichten enthält, wird ein einziger leerer Tab angezeigt.
- Der erste Tab kann nicht geschlossen werden. **×** auf anderen Tabs löscht den Tab und seine Nachrichten. **Clear chat** tut dasselbe für den aktiven Tab.

Die Suche (7), das Anhangs-Akkordeon (5.3), die Kontextwerte und die Aktionen für gespeicherte Chats (3.6) beziehen sich auf den aktiven Tab.

<a id="32-per-tab-setup"></a>
### 3.2 Setup pro Tab

Das Zahnrad-Symbol links im Tab-Kopf öffnet **[tab name] tab related settings**.

<img src="./chat/per-tab-setup.jpg" width="40%" alt="Nutzernachricht mit den Symbolen Copy, Re-use und Answer again">

- **Enable tab setup:** Ein: Der Tab verwendet sein eigenes Setup. Aus: Der Tab verwendet das globale **Chat setup** in der rechten Seitenleiste.
- Das Tab-Setup enthält Modell, LoRA (ein/aus und scale, aus den gespeicherten LoRA-Einstellungen des Modells), System-Prompt, Generierungsparameter und zusätzliche Modellparameter.
- **Prev. messages** / **Send all previous messages** überschreiben die globale Verlaufs-Einstellung für den Tab. Die globalen Verlaufssteuerungen sind gesperrt, solange ein Tab-Setup aktiv ist. Der Kontext-Zähler verwendet den Tab-Wert.
- **Weights** unter **Generation parameters** überschreibt den globalen Schalter **Weights**, solange das Tab-Setup aktiviert ist.
- **Set more parameters** startet von den global gespeicherten Modellparametern. **Set** speichert tab-lokale Werte, **Unset** löscht sie. Globale Parameter bleiben unverändert.
- **Save setup** speichert das Setup mit dem Tab. Das Löschen des Tabs löscht auch sein Setup.

<a id="33-message-actions"></a>
### 3.3 Nachrichtenaktionen

Nutzernachrichten haben fünf Symbole:

- **Copy** legt den Text in die Zwischenablage.
- **Re-use** gibt die Nachricht in das Nachrichtenfeld zurück zum Bearbeiten und erneuten Senden.
- **Answer again** sendet die Nachricht mit dem aktuellen Modell und den aktuellen Einstellungen erneut und fügt die Antwort als Response-Tab hinzu (3.4).
- **Edit** öffnet den Anfragetext in einem Inline-Editor. **Resend** sendet den bearbeiteten Text mit dem aktuellen Modell und den aktuellen Einstellungen und ersetzt die aktive Antwort für diese Anfrage. **Cancel** schließt den Editor, ohne die Anfrage oder die Antwort zu ändern. Kann die bearbeitete Anfrage nicht beantwortet werden, bleibt die ursprüngliche Anfrage unverändert.
- **Delete** entfernt die Anfrage und alle zugehörigen Assistenten-Antworten aus dem Chat. Hat die Anfrage mehrere Response-Tabs, werden alle zusammen entfernt. Das Löschen einer Anfrage setzt auch die Auswahl bei **Saved conversations** auf den Standardwert zurück.

<img src="./chat/chat-icons.jpg" width="90%" alt="Nutzernachricht mit den Symbolen Copy, Re-use und Answer again">

Beim Bewegen des Zeigers über **Answer again** wird der Kontext als Vorschau angezeigt. Beide Meter zeigen die Werte der Anfrage, die gesendet würde: Verlauf vor dieser Nachricht, letzte Kompaktierungszusammenfassung, **Prev. messages** (2.3), keine 👎-Paare (3.5), keine nicht ausgewählten Response-Tabs. Beim Entfernen des Zeigers werden die aktuellen Werte wiederhergestellt.

Wenn eine bearbeitete Anfrage erneut gesendet wird, wird die Antwort in der aktiven Antwort aktualisiert, und die Auswahl bei **Saved conversations** kehrt zum Standardwert zurück.

Assistenten-Blasen haben **Raw** (unformatierte Antwort) und **Copy**.

Tastenkürzel, aufgeführt über dem Nachrichtenfeld: `Enter` sendet, `Shift+Enter` fügt eine neue Zeile ein, `↑` bearbeitet die letzte Nachricht.

<a id="34-response-tabs"></a>
### 3.4 Response-Tabs

Jedes **Answer again** fügt unter der Nachricht einen Tab **Response n** hinzu, bis zu 10 pro Anfrage.

<img src="./chat/chat-responses.jpg" width="90%" alt="Response-Tabs unter einer Nutzernachricht">

- Ein Klick auf einen Tab wechselt die Antwort. Der Tooltip nennt das Modell.
- Der zuletzt angeklickte Tab ist der Standardwert der Anfrage und bleibt nach einem Neuladen aktiv.
- Eine spätere Anfrage sendet nur die Standardantwort jeder früheren Nachricht (die erste, wenn keine ausgewählt wurde), innerhalb der Begrenzung von **Prev. messages** (2.3).
- Wenn mehr als eine Antwort vorhanden ist, zeigt jede Antwort-Blase in ihrer oberen rechten Ecke ein kleines Papierkorbsymbol. Es löscht nur diese Antwort. Bleibt nach dem Löschen eine Antwort übrig, bleibt diese erhalten und ihr Löschsymbol ist ausgeblendet; die letzte verbleibende Antwort kann nur mit dem Löschsymbol der Nutzernachricht entfernt werden.
- **Answer again** verwendet die ursprünglichen Anhänge erneut und verwirft die Typen, die das ausgewählte Modell nicht verarbeiten kann (image, audio, video).

<a id="35-history-feedback"></a>
### 3.5 Verlaufs-Feedback

Jede Assistenten-Antwort hat am rechten Ende der unteren Zeile zwei Daumen neben dem Tag-Symbol **#** (7.3):

- **👍 Use in history** (Standard) behält die Antwort im Verlauf und in der Kontextberechnung.
- **👎 Exclude from history** entfernt die Antwort und ihre Nutzernachricht aus dem an das Modell gesendeten Verlauf und aus den Kontext-Metern.

<img src="./chat/chat-history.jpg" width="90%" alt="Zeile unter einer Antwort mit Raw, Copy, Bewertungsternen und Verlaufs-Daumen">

Ein Daumen kann jederzeit geändert werden. Der aktive Daumen ist blau, der inaktive grau. Die Meter werden sofort aktualisiert.

<a id="36-save-load-import-and-export"></a>
### 3.6 Speichern, Laden, Importieren und Exportieren

Alle Aktionen beziehen sich auf den aktiven Tab.

| Aktion | Wirkung |
| --- | --- |
| **Save chat** | Speichert eine benannte Kopie. Der Tab-Titel ist der Standardname. |
| **Load** | Legt den ausgewählten gespeicherten Chat in den Tab und benennt den Tab um. |
| **Replace** | Überschreibt den ausgewählten gespeicherten Chat mit der Konversation des Tabs. |
| **Delete** | Entfernt den ausgewählten gespeicherten Chat und leert den Tab. |
| **Export** | Schreibt eine importfertige JSON-Datei nach `Exported-chat/`. |
| **Import** | Validiert eine exportierte Datei und ersetzt dann den Verlauf des Tabs. |

Fehlerblasen, Link-Screenshots (4.8) und Dokumentkarten (4.9) bleiben über Neuladen, Laden, Export und Import hinweg erhalten.

Die Datei `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` ist ein Beispiel für **Import**.

<img src="./chat/chat-controls.jpg" width="70%" alt="Schaltflächen Save chat, Load, Replace, Delete, Export und Import">
<img src="./chat/chat-controls-02.jpg" width="70%" alt="Auswahl gespeicherter Chats und Dialog zum Importieren oder Exportieren">

---

<a id="4-replies"></a>
## 4. Antworten

<a id="41-code-html-and-svg"></a>
### 4.1 Code, HTML und SVG

Antworten rendern Markdown mit codeblöcken mit Syntax-Hervorhebung.

<img src="./chat/codeblock-header.jpg" width="90%" alt="Kopfzeile eines Codeblocks mit Sprachbezeichnung, Copy, Save und Akkordeon-Pfeil">

| Block | Steuerung | Wirkung |
| --- | --- | --- |
| Alle Codes | **Copy** | Kopiert den Code. |
| Alle Codes | **Save** | Öffnet den System-Speichern-Dialog und speichert nur den Code, mit einer Endung passend zur Sprache. |
| Alle Codes | Akkordeon-Pfeil | Klappt den Quellcode ein oder aus. Blöcke starten bei 400 px eingeklappt mit vertikaler Rollleiste. |
| HTML | **Show** / **Code** | Wechselt zwischen einer bereinigten Vorschau in einem Sandbox-Rahmen und dem Quellcode. |
| HTML | Globus-Symbol | Öffnet das rohe HTML in einem neuen Browser-Tab. |
| HTML | Bildsymbol (**Preview HTML**) | Zeigt die gesamte Seite beim Überfahren als schwebende Vorschau. Ein Klick öffnet den Speichern-Dialog für ein JPEG der Seite. |
| SVG (` ```svg `) | **Show** / **Code** | Wechselt zwischen dem gerenderten Vektorbild und dem Quellcode. |

Eine gerenderte HTML- oder SVG-Vorschau behält ihre volle Höhe. Der Akkordeon-Pfeil ist deaktiviert, bis **Code** erneut angezeigt wird.

<img src="./chat/html-preview.jpg" width="90%" alt="HTML-Codeblock mit den Steuerungen Show, Save, Copy, open-in-new-tab und Preview HTML sowie einer schwebenden Seitenvorschau">

<img src="./chat/chat-code02.jpg" width="90%" alt="HTML-Antwort als gerenderte Vorschau in der Chat-Blase">

<img src="./chat/chat-code01.jpg" width="90%" alt="HTML-Antwort als hervorgehobener Quellcode in der Chat-Blase">

<a id="42-table-export"></a>
### 4.2 Tabellenexport

Gerenderte Markdown-Tabellen haben eine Export-Fußzeile. Jedes Symbol exportiert nur diese Tabelle:

| Symbol | Ausgabe |
| --- | --- |
| **PDF** | PDF im A4-Hochformat |
| **DOC** | Word-kompatibles RTF (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Markdown-Tabelle (`.md`) |

Jedes Symbol öffnet den Standard-Speichern-Dialog oder einen Browser-Download, wenn der Dialog nicht verfügbar ist. Der PDF-Export erfordert das Python-Paket `fpdf2`.

<a id="43-response-export"></a>
### 4.3 Antwort-Export

Die Fußzeile der Assistenten-Antwort hat vier Export-Symbole, links von **Use history** / **Exclude history**:

| Symbol | Ausgabe |
| --- | --- |
| **TXT** | Einfacher lesbarer Text (`.txt`, Markup entfernt) |
| **MD** | Original-Markdown (`.md`) |
| **PDF** | PDF im A4-Hochformat (`.pdf`) |
| **RTF** | Word-kompatibles RTF (`.rtf`) |

Jedes Symbol öffnet den Standard-Speichern-Dialog oder einen Browser-Download, wenn der Dialog nicht verfügbar ist. Der Dateiname ist der Name des aktiven Chat-Tabs. PDF- und RTF-Exporte behalten Überschriften, Listen, Zitate und Codeblöcke ohne Markdown-/HTML-Tags bei. Der PDF-Export erfordert das Python-Paket `fpdf2`.

<a id="44-response-details"></a>
### 4.4 Antwortdetails

- Eine fehlgeschlagene Anfrage fügt eine rote Fehler-Blase mit denselben Details wie eine erfolgreiche Antwort hinzu: Anbieter, Modell, System-Prompt, Request-Body, Zeit.
- Ein Tool-Symbol neben **Show API request body** kennzeichnet Antworten, die MCP-Tools verwendet haben. Der Tooltip listet die aufgerufenen Tools in der Form `provider::tool` auf.
- Ein Speculative-Decoding-Symbol kennzeichnet Antworten, die einen unterstützten Draft-Mechanismus verwendet haben. Der Tooltip zeigt dessen Typ und die verfügbaren Details zu Draft-Tokens, akzeptierten Tokens und Akzeptanz.

Zwei dünne Linien im Blasen-Kopf zeigen an:

- **Obere Zeile:** Eingabe- + Ausgabetokens des Austauschs im Verhältnis zur maximalen Kontextgröße des Modells. Die Farbe verläuft von Grün über Blau und Orange zu Rot, während sich die Zeile füllt.
- **Untere Zeile:** Geschwindigkeit der Antwort im Vergleich zur üblichen Geschwindigkeit ihres Modells (4.5).

<img src="./chat/assistant-icons.jpg" width="85%" alt="Kopfzeile einer Assistenten-Blase mit Kontext- und Geschwindigkeits-Meter-Linien und Tool-Symbol">

Ein Tooltip auf jeder Zeile liefert genaue Werte. Die Kontextzeile ist grau, wenn die Kontextgröße unbekannt ist. **Set more parameters** liest die Größe von einem lokalen Modell ein.

<a id="45-speed"></a>
### 4.5 Geschwindigkeit

Geschwindigkeit ist die Anzahl der Ausgabetokens pro Sekunde. Fehlgeschlagene Antworten, Antworten unter 30 Ausgabetokens und Antworten, die MCP-Tools verwendet haben, sind ausgeschlossen.

**Modell-Tachometer.** Ein Tachometer erscheint neben dem Modellnamen in Assistenten-Blasen und Modell-Dropdowns.

- Modellgeschwindigkeit = gesamte Ausgabetokens / gesamte Antwortzeit.
- Ein Modell ist ab 1.000 gesamten Ausgabetokens berücksichtigungsfähig. Stufen werden angezeigt, wenn mindestens drei Modelle berücksichtigungsfähig sind. Davor zeigt der Tooltip nur Tokens/s an.
- Die Stufe vergleicht das Modell mit der Median-Geschwindigkeit der berücksichtigungsfähigen Modelle:

| Stufe | Geschwindigkeit im Vergleich zum Median |
| --- | --- |
| Very fast | 2,0× oder mehr |
| Fast | 1,3× bis unter 2,0× |
| Average | 0,77× bis unter 1,3× |
| Slow | 0,5× bis unter 0,77× |
| Very slow | unter 0,5× |

Der Tooltip zeigt Tokens/s, das Verhältnis zum Median und die Anzahl der Antworten an. Die Stufen verschieben sich, bis mehr Antworten gemessen wurden. Der Geschwindigkeitsfilter der Modellliste (1.2) verwendet diese Stufen.

<img src="./chat/speedomaters.jpg" width="50%" alt="Tachometer-Symbole, die relative Modellgeschwindigkeitsstufen anzeigen">

**Antwortgeschwindigkeits-Linie.** Die untere Kopfzeile vergleicht eine Antwort mit der üblichen Geschwindigkeit ihres Modells (die Modell-Gesamtzahlen ohne diese Antwort):

| Antwortgeschwindigkeit im Vergleich zur üblichen | Füllung der Linie |
| --- | --- |
| 0,25× | leer |
| 0,5× | 25 % |
| 1× | 50 % |
| 2× | 75 % |
| 4× oder mehr | 100 % |

Wenn das Modell ohne die Antwort weniger als 1.000 Ausgabetokens hat, ist der Median der berücksichtigungsfähigen Modelle die Referenz. Der Tooltip zeigt Tokens/s, das Verhältnis, die Referenz sowie die Tokens und die Zeit der Antwort an. Nach einem Modellwechsel kann „Includes model load." hinzukommen.

<a id="46-model-quality"></a>
### 4.6 Modellqualität

Jede Assistenten-Antwort außer einer fehlgeschlagenen hat in der unteren Zeile eine Fünf-Sterne-Bewertung. **Raw** und **Copy** befinden sich links, die Verlaufs-Daumen und das Tag-Symbol **#** rechts.

- Die Sterne sind grau und werden beim Überfahren blau. Die Werte laufen in 0,5er-Schritten von 0,5 bis 5.
- Ein Klick speichert die Bewertung. Ein Klick auf dieselbe Bewertung löscht sie.

<img src="./chat/qualitymeters.jpg" width="50%" alt="Tachometer-Symbole, die relative Modellgeschwindigkeitsstufen anzeigen">

Ein Qualitätsring erscheint neben dem Tachometer, sobald ein Modell mindestens 3 Bewertungen hat. Er füllt sich proportional zum Score und zeigt den gerundeten Score in der Mitte.

- **Score:** gewichteter Durchschnitt. Jedes Modell zählt so, als hätte es drei zusätzliche Bewertungen von 3,5, damit eine einzelne Bewertung nicht zwischen dem besten und dem schlechtesten Modell entscheidet. Echte Bewertungen überwiegen die zusätzlichen, sobald sie sich ansammeln.
- **Filter:** Die Modellliste verwendet drei Smiley-Gesichter: über 4, 3 bis 4, unter 3 (1.2).
- **Gesamtzahlen:** Bewertungen bleiben in den Modell-Gesamtzahlen erhalten, nachdem ein Chat gelöscht wurde. Beim Importieren eines Chats werden dessen Bewertungen nicht erneut hinzugefügt.

<a id="47-images-audio-and-video-in-answers"></a>
### 4.7 Bilder, Audio und Video in Antworten

- **Bilder:** direkte öffentliche Bild-URLs werden als Vorschauen angezeigt und behalten ihren Link (Download-Limit 25 MB). Ziele in privaten Netzen und Seiten, die einen Login, ein CAPTCHA, eine Hotlink-Genehmigung oder ein ablaufendes Token erfordern, bleiben gewöhnliche Links.
- **Audio und Video:** direkte Audio-URLs werden zu kompakten Playern. Unterstützte YouTube- und Vimeo-Watch-URLs werden zu Video-Playern. Suchseiten und nicht unterstützte Hosts bleiben Links.
- **Rückwärtssuche:** hochgeladene Bildvorschauen bieten **Google Lens**, **TinEye** und **Yandex**. Bei hochgeladenen Bildern öffnet CairnMark die Upload-Seite des Anbieters, und das Bild wird dorthin gesendet. Bei öffentlichen externen Bildern übergibt CairnMark die Bild-URL an den Anbieter.

<img src="./chat/embedd-images.jpg" width="80%" alt="Bildvorschau in einer Antwort mit Download- und Rückwärtssuche-Schaltflächen">

<a id="48-webpage-link-screenshots"></a>
### 4.8 Screenshots von Webseiten-Links

Beim Überfahren eines öffentlichen HTTP-/HTTPS-Links kann ein Screenshot mit 320 Pixel Höhe angezeigt werden. CairnMark erfasst bis zu fünf verschiedene Seiten pro Antwort. Seiten, die nicht HTTP 200 zurückgeben, keine sicheren öffentlichen Ziele sind oder zu langsam laden, werden übersprungen.

<img src="./chat/link-screenshot.jpg" width="80%" alt="Screenshot-Vorschau, die beim Überfahren eines Webseiten-Links angezeigt wird">

Ein Rechtsklick auf das Chat-Tool-Symbol schaltet **Capture webpage preview** ein oder aus und legt dessen Timeout fest (1–30 Sekunden, standardmäßig ein und 2 Sekunden). Die anderen Optionen dieses Dialogs sind unter **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)** beschrieben.

<a id="49-generated-documents"></a>
### 4.9 Generierte Dokumente

Ein von einem MCP-Tool in `Generated-documents/` erstelltes Dokument erscheint in der Antwort als Karte mit dem Dateinamen und einer Download-Aktion. Inhalt und Karten werden über einem Trenner angezeigt, **Raw** und **Copy** darunter.

Beim Überfahren einer Karte oder eines Dokuments im Anhangs-Akkordeon (5.3) öffnet sich eine schwebende Vorschau bis 480 × 600 Pixel. Der Zeiger kann in das Panel bewegt werden, um zu scrollen. Die Vorschau schließt, wenn der Zeiger sowohl den Namen als auch das Panel verlässt.

- **PDF** wird direkt angezeigt.
- **DOCX, ODT, Text, Markdown, JSON und CSV** werden als einfache HTML-Ansicht mit Überschriften, Textformatierung, Listen und Tabellen angezeigt.

Vorschauen funktionieren ohne LibreOffice. Das heruntergeladene Original bietet exakte Seitennummerierung, eingebettete Medien, erweiterte Stile und Legacy-Formate wie `.doc`.

---

<a id="5-attachments"></a>
## 5. Anhänge

<a id="51-attaching-files"></a>
### 5.1 Dateien anhängen

<img src="./chat/chat-attachments-01.jpg" width="70%" alt="Anhängen-Schaltfläche im Chat-Composer">

Unterstützte Dateien werden geprüft, bevor sie an einen Anbieter gesendet werden.

| Typ | Verarbeitung |
| --- | --- |
| Bilder | Für die Anfrage skaliert. Eine lokale Vorschau kann beibehalten werden. |
| Video | Konvertiert bei den gewählten FPS. Optionale Audioanalyse wird als zweite Anfrage gesendet. |
| Audio | In ein anbieterkompatibles Format konvertiert. |
| Dokumente | Als extrahierter Text gesendet. Ohne konfigurierten MinerU-Endpunkt stehen nur Dateien im Format `.txt`, `.md` und `.json` zur Verfügung. Wenn ein MinerU-Endpunkt konfiguriert ist, werden durch eine Verfügbarkeitsprüfung die unterstützten binären Dokumenttypen aktiviert; ist der Endpunkt nicht verfügbar, greift die Auswahl auf `.txt`, `.md` und `.json` zurück. Klicken Sie mit der rechten Maustaste auf das Dokument- oder Ordnersymbol, um die MinerU-Einstellungen zu öffnen. |

Die Audio- und Videokonvertierung erfordert `ffmpeg` im `PATH`.

Medien-Präferenzschalter werden getrennt gespeichert. Das Abbrechen des Parameter-Modals verwirft seine temporären Felder. Speichern behält sie, bis die Seite neu geladen wird.

**Bild**

<img src="./chat/media-01.jpg" width="70%" alt="An ein Chat-Nachricht angehängtes Bild">
<img src="./chat/media-01a.jpg" width="70%" alt="Analyse des angehängten Bildes durch das Modell">

**Video**

<img src="./chat/media-02.jpg" width="70%" alt="Mit FPS-Einstellung angehängtes Video">
<img src="./chat/media-02a.jpg" width="70%" alt="Analyse des angehängten Videos durch das Modell">

**Audio**

<img src="./chat/media-03.jpg" width="70%" alt="An eine Chat-Nachricht angehängte Audiodatei">
<img src="./chat/media-03a.jpg" width="70%" alt="Analyse des angehängten Audios durch das Modell">

<a id="52-grammar-check-languagetool"></a>
### 5.2 Rechtschreibprüfung (LanguageTool)

Eine Auswahl **Grammar check** erscheint in der Nähe der Anhangsteuerungen, wenn eine `.txt`- oder `.md`-Datei angehängt ist und der konfigurierte LanguageTool-Endpunkt erreichbar ist.

- **None** (Standard): keine Rechtschreibprüfung.
- **Auto**: erkennt die Sprache automatisch.
- **Sprachcode**: prüft mit der gewählten Sprache.

<img src="./chat/language-tool01.jpg" width="40%" alt="Language-Tool">

Der Schalter **Level** aktiviert eine strengere Prüfung (`picky`). Die normale Prüfung, der Standard, geeignet sich in der Regel für technische Texte.

Die Zahnrad-Schaltfläche öffnet **LanguageTool settings**:

- **API access**: **Endpoint URL** (erforderlich). **Username** und **Access token** sind optional und gelten für ein offizielles LanguageTool-API-Konto. Gespeicherte Einstellungen werden für spätere Rechtschreibprüfungen verwendet.
- **Request parameters**: optionale Prüfungen wie **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** und **Dictionary**. Für technische Handbücher reduziert das Deaktivieren von `TYPOS` Fehlalarme bei Produktnamen und codeähnlichen Begriffen.

<img src="./chat/language-tool02.jpg" width="50%" alt="Language-Tool">

Mit einer anderen Sprache als **None** wird die angehängte Text-/Markdown-Datei vor dem Senden geprüft. Der korrigierte Text wird für die Anfrage verwendet. Die korrigierte Datei wird gespeichert und in der Antwort als herunterladbares Dokument angeboten.

<a id="53-chat-attachments-accordion"></a>
### 5.3 Akkordeon der Chat-Anhänge

Eine eingeklappte Zeile **Chat attachments** erscheint über der Konversation, wenn der aktive Tab Dateien oder Links enthält. Sie listet **Images**, **Audios**, **Videos**, **Documents** und **External links** auf.

- Lokale Elemente zeigen den Dateinamen und eine Download-Aktion.
- Beim Überfahren eines Bild-Dateinamens wird eine schwebende Vorschau angezeigt.
- Eine verschobene oder gelöschte Datei behält ihren Namen mit einem Hinweis **Missing**.

<img src="./chat/chat-attachments.jpg" width="70%" alt="Akkordeon der Chat-Anhänge mit Bildern, Dokumenten und Links">

Das Löschen oder Leeren eines Tabs entfernt nur die Vorschaokopien, die von keinem anderen Tab und keinem gespeicherten Chat verwendet werden. Dateien in `Generated-documents/` werden niemals mit einem Chat gelöscht. Der Ordner wird manuell verwaltet.

### 5.4 Ordner-Stapelverarbeitung

Über das Ordnersymbol neben **Dokument hochladen** wird ein Ordner für die Stapelverarbeitung ausgewählt. Ein Linksklick startet die Ordnerauswahl. Wenn ein MinerU-Endpunkt konfiguriert ist, wird dieselbe Verfügbarkeitsprüfung wie beim Dokumenten-Upload verwendet: Ist MinerU online, werden alle unterstützten Dokumenttypen gezählt; ist es nicht verfügbar, werden nur `.txt`-, `.md`- und `.json`-Dateien gezählt. Ohne konfigurierten MinerU-Endpunkt werden nur `.txt`-, `.md`- und `.json`-Dateien gezählt. Es werden nur Dateien im ausgewählten Ordner berücksichtigt; Unterordner werden ignoriert.

Werden unterstützte Dateien gefunden, erscheint ein Ordnerfeld mit dem Ordnernamen und der Angabe `X Dateien / N ausgewählt`. Der Aufwärtspfeil öffnet die Liste der unterstützten Dateiformate. Dateien können einzeln ausgewählt oder abgewählt werden; wenn mehr als 3 Dateien aufgelistet sind, wählt der Schalter **Alle Dateien** alle aus bzw. hebt die Auswahl aller auf.

Nach dem Klicken auf **Senden** werden die ausgewählten Dateien nacheinander mit derselben Eingabeaufforderung und denselben Einstellungen verarbeitet. Der Fortschritt wird oberhalb des Eingabefelds als `Verarbeitung: Dateiname Größe 1/N` angezeigt, mit **Abbrechen**, um den Stapelvorgang zu beenden. Textdateien werden als extrahierter Text gesendet. Kompatible Binärdateien werden vor der Anfrage über MinerU verarbeitet, sofern MinerU verfügbar ist – genau wie beim Hochladen einzelner Dokumente. Das Ordnerfeld wird nach Abschluss des Stapelvorgangs ausgeblendet.

---

<a id="6-mcp-tools"></a>
## 6. MCP-Tools

Die Tool-Schaltfläche erscheint für Modelle, die Tool-Aufrufe unterstützen. Bei aktivem **Automatic tool scope** listet eine Schnellleiste neben der Schaltfläche jeden aktivierten Dienst auf. Ein Dienst öffnet seine Tool-Liste. Einzelne Tools werden für die nächste Anfrage ein- (rote LED) oder ausgeschaltet (graue LED). Nur die ausgewählten Tools werden an das Modell gesendet, was die Tool-Definitionen klein hält.

<img src="./tools/tool-connect.jpg" width="35%" alt="Chat-Tool-Schaltfläche zum Verbinden von MCP-Tools">

<img src="./chat/mcp-quick.jpg" width="70%" alt="Schnelle-Tool-Leiste unter dem Nachrichtenfeld mit Dienst-LEDs und einem Tool-Dropdown">

- **[MCP tool handling](mcp-tools.md)**: Schalter, Status und globale Policy
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: die Schnellleiste im Detail
- **[Local SearXNG setup](tool-setup.md)**
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**

---

<a id="7-search-and-tags"></a>
## 7. Suche und Tags

Die Suchleiste über den Chat-Tabs durchsucht den aktiven Tab. **Word search** findet den eingegebenen Text. **Semantic search** findet die Bedeutung der Antwort-Tags.

<img src="./chat/searchbar.jpg" width="90%" alt="Suchleiste mit Schaltern für semantische Suche, Body, Tags, Nutzer, Groß-/Kleinschreibung und Wortübereinstimmung sowie Ergebniszähler">

<a id="71-searching-a-chat"></a>
### 7.1 Einen Chat durchsuchen

1. **Search** oder `Enter` führt die Abfrage aus. Die Suche wird nicht während der Eingabe ausgeführt.
2. **▲** und **▼** (mit der Positionsanzeige, zum Beispiel 3/5) oder `Enter` und `Shift+Enter` wechseln zwischen den Treffern.
3. `Escape` oder das Leeren der Eingabe stellt den vollständigen Chat wieder her. Solange eine Suche aktiv ist, werden Nutzer-/Assistenten-Paare ohne Treffer ausgeblendet.

Syntax der Wortsuche: einfache Begriffe müssen alle zutreffen (UND), `-term` schließt aus, `"phrase"` muss exakt zutreffen. Treffer werden hervorgehoben. Die Suche ist nicht verfügbar, wenn die Abfrage leer ist oder wenn **Body**, **#Tags** und **User** alle aus sind.

| Steuerung | Wirkung |
| --- | --- |
| Schalter **Semantic search** | Ein: findet Antworten anhand der Bedeutung ihrer Tags. Aus: Wortsuche. Deaktiviert, wenn der aktive Chat keine Tag-Embeddings hat. Wenn Embeddings vorhanden sind, wird der letzte Zustand wiederhergestellt. |
| **Body** | Durchsucht den Text der Assistenten-Antworten. |
| **#Tags** | Durchsucht gespeicherte Antwort-Tags. Deaktiviert, wenn der aktive Chat keine gespeicherten Tags hat. Wenn Tags vorhanden sind, wird der letzte Zustand wiederhergestellt. |
| **User** | Bezieht die eigenen Nachrichten des Nutzers ein (nur Wörter und Phrasen). |
| **C. Sens.** | Groß-/Kleinschreibungssensible Übereinstimmung. |
| **Match** | Übereinstimmung ganzer Wörter. |
| **▲ ▼** und Zähler | Vorheriger oder nächster Treffer und die Position unter allen Treffern. |
| Zahnrad-Schaltfläche | Öffnet **Tag and search settings** (7.2). |

Die semantische Suche vergleicht die Abfrage mit den Tags jeder Assistenten-Antwort, sodass eine Antwort mit anderen Wörtern übereinstimmen kann. Sie durchsucht nur Tags. Antworten ohne verwendbares Embedding veranlassen einen Hinweis (zum Beispiel „Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used") und werden nach Body-Wörtern durchsucht. Das Generieren von Tags oder das Neuberechnen des Embeddings (7.3) bezieht sie ein.

<img src="./chat/search-results.jpg" width="90%" alt="Suchergebnisse mit ausgeblendeten nicht übereinstimmenden Nachrichtenpaaren und einem Trefferzähler">

<a id="72-tag-and-search-settings"></a>
### 7.2 Tag- und Suchoinstellungen

Die Zahnrad-Schaltfläche rechts in der Suchleiste öffnet **Tag and search settings**. **Save settings** speichert und schließt den Dialog.

<img src="./chat/search-global-setup.jpg" width="70%" alt="Dialog Tag and search settings mit Optionen für Tag-Generierung und Embeddings">

Für die semantische Suche sind drei Schritte erforderlich:

1. **Auto-generate tags** aktivieren und ein **Tag model** auswählen.
2. **Enable embeddings** aktivieren und ein **Embedding model** auswählen.
3. **Save settings** auswählen.

Neue Antworten erhalten dann automatisch Tags und Embeddings. Bestehende Antworten erhalten sie über das Tag-Symbol (7.3).

**Tag-Generierung**

| Einstellung | Wirkung |
| --- | --- |
| **Auto-generate tags** | Erstellt nach jeder neuen Assistenten-Antwort Tags. Erfordert ein Tag-Modell. Aus: Tags werden nur auf Abruf erstellt (7.3). |
| **Tag model** | Das Modell, das die Tags schreibt. Jedes Chat-Modell in der Liste ist verwendbar. Ein kleines, schnelles Modell genügt. |
| **Set tag generation parameters** | Parameter nur für die Tag-Generierung. llama.cpp listet alle Parameter, die der Server meldet. Andere Anbieter zeigen temperature, top p, top k, min p und max tokens. Die Tag-Generierung läuft ohne Reasoning, Streaming oder MCP-Tools und mit aktiviertem Prompt-Caching. |
| **Tag generation prompt** | Anweisungen, die an das Tag-Modell gesendet werden. Der Standard bittet um 3 bis 30 prägnante, normalisierte Schlüsselwörter im Format `keyword1; keyword2; keyword3;`. |

**Embeddings und semantische Suche**

| Einstellung | Wirkung |
| --- | --- |
| **Enable embeddings** | Generiert und speichert Embeddings für Antwort-Tags. Bleibt aus, bis ein Embedding-Modell ausgewählt ist. |
| **Embedding model** | Listet die Modelle im Ordner `embedding/` auf. Der Ordner wird manuell verwaltet. Ein kleines Modell wie Qwen3-Embedding-0.6B genügt. |
| **Similarity threshold** | Mindest-Score (0 bis 1) für eine semantische Übereinstimmung. Höhere Werte liefern weniger, aber nähere Treffer. |
| **Max semantic results** | Begrenzung der semantischen Treffer (1 bis 100). |
| **Normalize embeddings** | Normalisiert die Vektoren vor dem Vergleich. |

<a id="73-response-tags"></a>
### 7.3 Antwort-Tags

Assistenten-Antworten zeigen ein **#**-Tag-Symbol neben den Verlaufs-Daumen. Das Symbol ändert sich je nach Zustand der Tags und des Embeddings der Antwort.

- **Linksklick** generiert Tags für die Antwort. Ein Spinner zeigt den Fortschritt an.
- **Rechtsklick** öffnet **Response tags**:

| Aktion | Wirkung |
| --- | --- |
| Tag-Liste | Manuelle Bearbeitung der Tags. |
| **Generate tags** | Zeigt neue Tags nur als Vorschau an. |
| **Save tags** | Speichert sie, schließt den Dialog und erstellt das Embedding, wenn Embeddings aktiviert sind. |
| **Regenerate embedding** | Erstellt das Embedding aus den gespeicherten Tags mit den aktuellen Embedding-Einstellungen neu. Erfordert gespeicherte Tags. |
| **Delete tags** | Entfernt die Tags und das Embedding. |

<img src="./chat/search-assistant-tags.jpg" width="90%" alt="Dialog Response tags mit Tag-Liste sowie den Schaltflächen Generate tags, Regenerate embedding, Save tags und Delete tags">

Tags sind normalisierte Schlüsselwörter, getrennt durch ein Semikolon und ein Leerzeichen, zum Beispiel `python; async-io; error-handling;`. Gespeicherte Tags dienen beiden Sucharten: ihre Embeddings ermöglichen die semantische Suche, und der Tag-Text wird bei aktivem **#Tags** als Stichwort durchsucht (7.1).

---

<a id="8-troubleshooting"></a>
## 8. Fehlerbehebung

| Problem | Ursache und Lösung |
| --- | --- |
| Der Kontext-Meter hat keinen Maximalwert | Die Kontextgröße ist unbekannt. **Set more parameters** des lokalen Modells liest sie ein. Bei llama.cpp werden die Parameter nach einer Änderung des Startpresets erneut eingelesen. Gehostete Modelle geben möglicherweise keine Größe an. |
| MTP erscheint nach dem Start eines Nicht-MTP-llama.cpp-Presets | Der llama.cpp-Router kann automatisch eine `mtp-*.gguf`-Sidecar-Datei neben dem Hauptmodell entdecken. Wenn die Sidecar-Datei in ein separates Verzeichnis verschoben, nur aus dem MTP-Preset referenziert und llama.cpp neu gestartet wird, wird dies verhindert. In CairnMark werden die Erkennung aktualisiert, indem die gespeicherten lokalen Parameterdaten des Modells gelöscht und **Set more parameters** erneut geöffnet wird. |
| Die spekulative Unterstützung fehlt oder zeigt einen alten Typ an | Die Erkennung wird nach der ersten Prüfung zwischengespeichert, einschließlich eines Ergebnisses „unsupported". **Delete from local DB** in **Set more parameters**, gefolgt vom erneuten Öffnen, während das vorgesehene llama.cpp-Preset aktiv ist, wiederholt die Erkennung. |
| Die Medienkonvertierung schlägt fehl | `ffmpeg` muss im Terminal verfügbar sein, das CairnMark gestartet hat. Eine kleinere Datei oder eine niedrigere Video-FPS kann helfen. |
| Importierter Chat wird abgelehnt | Nur JSON-Dateien, die von CairnMark exportiert wurden, werden akzeptiert. Ungültige oder zu große Inhalte werden abgelehnt, und die aktuelle Konversation bleibt unverändert. |
| Der Schalter **Semantic search** ist deaktiviert | Der aktive Chat hat keine Tag-Embeddings. Embeddings aktivieren (7.2) und Tags generieren (7.3). |
| Der Schalter **#Tags** ist deaktiviert | Der aktive Chat hat keine gespeicherten Tags. Tags generieren und speichern (7.3). |
| Die semantische Suche überspringt einige Antworten | Diese Antworten haben kein verwendbares Embedding und werden nach Body-Wörtern durchsucht. Tags generieren oder das Embedding neu erstellen (7.3). |