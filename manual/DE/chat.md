# Chat-Arbeitsbereich

---

| <a href="../chat.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="chat.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/chat.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Die Startseite kombiniert Modellauswahl, System-Prompt, Generierungssteuerung, Anhänge, Chat-Tabs, gespeicherte Konversationen, Suche und MCP-Tools.

<img src="../chat/chat-main.jpg" width="82%" alt="CairnMark-Startseite mit Chat-Arbeitsbereich, Modellauswahl und Composer">

## Inhalt

1. [Erste Schritte](#1-getting-started)
2. [Generierungssteuerung](#2-generation-controls)
3. [Konversationen](#3-conversations)
4. [Antworten](#4-replies)
5. [Anhänge](#5-attachments)
6. [MCP-Tools](#6-mcp-tools)
7. [Suche und Tags](#7-search-and-tags)
8. [Fehlerbehebung](#8-troubleshooting)

**Schnell finden**

| Ich möchte | Gehe zu |
| --- | --- |
| Ein Modell nach Fähigkeit, Geschwindigkeit oder Qualität finden | [1.2](#12-model-list-filters) |
| Einen LoRA-Adapter verwenden | [1.4](#14-lora-adapters-llamacpp) |
| Speculative Decoding verwenden oder überprüfen | [1.5](#15-speculative-decoding-llamacpp) |
| Den Kontext klein halten | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Unterschiedliche Einstellungen pro Chat verwenden | [3.2](#32-per-tab-setup) |
| Modelle bei einem Prompt vergleichen | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Bedrohungserkennung für Antworten ein- oder ausschalten | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Eine alte Nachricht finden | [7](#7-search-and-tags) |
| Einen Chat sichern oder verschieben | [3.6](#36-save-load-import-and-export) |
| Grammatik in einem Text-/Markdown-Anhang prüfen | [5.2](#52-grammar-check-languagetool) |
| Die Tools begrenzen, die ein Modell sieht | [6](#6-mcp-tools) |

---

## 1. Erste Schritte

### 1.1 Erste Nachricht

1. Aktivieren Sie Anbieter und Modelle unter **[Setup models](model-setup.md)**.
2. Wählen Sie ein Modell unter **Active model for the chat**.
3. Geben Sie einen optionalen System-Prompt und Generierungseinstellungen ein.
4. Tippen Sie eine Nachricht ein und wählen Sie **Send**.

Jede Assistenten-Blase zeigt Anbieter, Modell, Antwortzeit, Token-Zählungen und den Request-Body (**Show API request body**). **Use this model** wählt das Modell der Blase erneut aus, sofern es noch verfügbar ist.

<img src="../chat/dialog-01.jpg" width="82%" alt="Chat-Konversation mit Details zur Assistenten-Antwort">

### 1.2 Filter der Modellliste

Die Anbieter-Schaltflächen über der Auswahl zeigen jeweils einen Anbieter an. Die Symbolreihe darunter filtert nach Fähigkeit, Geschwindigkeit und Qualität. Wählen Sie ein Symbol aus, um den Filter zu aktivieren (grün), und wählen Sie es erneut aus, um ihn zu deaktivieren.

| Filter | Stufen | Logik |
| --- | --- | --- |
| Fähigkeit | image, video, audio, tools, reasoning, speculative decoding | **UND**: image + speculative decoding listet nur Modelle mit beiden auf |
| Geschwindigkeit | fünf Stufen (4.5) | **ODER**: keine Auswahl oder alle fünf deaktivieren den Filter |
| Qualität | fröhliches Gesicht über 4, neutrales Gesicht 3 bis 4, trauriges Gesicht unter 3 (4.6) | **ODER**: Modelle ohne Qualitätswert werden ausgeblendet, solange ein Symbol aktiv ist. Alle drei Symbole listen jedes Modell mit einem Qualitätswert auf. Keine Auswahl deaktiviert den Filter |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Modellliste gefiltert nach Anbieter-, Fähigkeits-, Geschwindigkeits- und Qualitätssymbolen">

Anbieter, Fähigkeit, Geschwindigkeit, Qualität und Namenssuche werden mit **UND** verknüpft. Ein leeres Ergebnis ist möglich.

### 1.3 Gespeichertes Setup

**Save setup** speichert das ausgewählte Modell, den System-Prompt, temperature, top p, top k, min p, seed und das Limit für aktuelle Nachrichten. Das zusätzliche Parameter-Modal ist nicht Teil davon.

<img src="../chat/chat-setup.jpg" width="30%" alt="Schaltfläche Save setup und gespeicherte Formularwerte">

### 1.4 LoRA-Adapter (llama.cpp)

**LoRA setup** unter der Modellauswahl verwaltet die LoRA-Adapter des ausgewählten llama.cpp-Modells.

<img src="../chat/chat-lora.jpg" width="40%" alt="Chat-Steuerungen: Streaming-, Reasoning-, Kontext- und Kompaktierungsoptionen">

| Aktion | Verhalten |
| --- | --- |
| Open | Prüft das Modell auf dem llama.cpp-Server (`/v1/models`) auf LoRA-Daten. Ohne LoRA-Daten zeigt das Modal eine Meldung an und sendet keine Anfrage an den langsameren Adapter-Endpunkt. |
| Load | Verwendet die gespeicherten LoRA-Einstellungen des Modells. Ohne gespeicherte Einstellungen liest es die geladenen Adapter von llama.cpp (`/lora-adapters?model=...`). |
| Reload LoRA list | Liest die Adapterliste erneut von llama.cpp und ersetzt die Liste im Modal. |
| Adapter-Zeile | Ein-/Ausschalter und `scale` (Schrittweite `0.1`). Off setzt scale auf `0` und deaktiviert die Eingabe. On aktiviert die Eingabe standardmäßig mit scale `1`. |
| Save LoRA setting | Speichert die Schalter und scales pro Modell. |

Jede Chat-Anfrage prüft den Runtime-Status `--lora` auf `/v1/models`. Der Request-Body erhält nur dann einen `lora`-Schlüssel, wenn LoRA bestätigt ist und gespeicherte Einstellungen existieren. Aktivierte Adapter senden ihren gespeicherten scale, deaktivierte senden `0`.

Eine Antwort zeigt ein LoRA-Symbol neben dem Request-Body-Symbol an, wenn ein verwendeter scale über `0` liegt. Der Tooltip listet Namen und scales auf. Der LoRA-Setup-Rahmen zeigt dasselbe Symbol an, wenn gespeicherte Einstellungen existieren.

### 1.5 Speculative Decoding (llama.cpp)

Speculative Decoding kann die Generierung beschleunigen, indem mehrere Token entworfen und die vom Hauptmodell akzeptierten beibehalten werden. CairnMark erkennt konfiguriertes **MTP** (einschließlich integriertem MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** und **n-gram**-Spekulation. Diese Mechanismen teilen sich ein Fähigkeits-Symbol; dessen Tooltip identifiziert den erkannten Mechanismus.

Öffnen Sie **Set more parameters** einmalig für ein lokales llama.cpp-Modell, um dessen Unterstützung für Speculative Decoding zu erkennen und zu speichern. Das gespeicherte Ergebnis wird bei späteren Öffnungen wiederverwendet, auch ein gespeichertes Ergebnis „nicht unterstützt“, damit CairnMark den Server nicht wiederholt abfragt. Wenn sich die Startkonfiguration von llama.cpp ändert, verwenden Sie **Delete from local DB** und öffnen dann erneut das Modal, um das Modell erneut zu erkennen.

<img src="../chat/model-params.jpg" width="80%" alt="Chat-Steuerungen: Streaming-, Reasoning-, Kontext- und Kompaktierungsoptionen">

Das gemeinsame Symbol erscheint neben unterstützten Modellen, im Header **Additional model parameters** und als Filter unter der Chat-Modellauswahl. Wählen Sie den Filter aus, um nur Modelle mit erkannter Speculative-Decoding-Unterstützung aufzulisten. Das Symbol zeigt an, dass das geladene Modell für Spekulation konfiguriert ist; es garantiert jedoch nicht, dass eine bestimmte Antwort Entwurfs-Token akzeptiert hat.

Wenn eine Antwort tatsächlich Spekulation verwendet, zeigt ihre Assistenten-Blase dasselbe Symbol an. Bewegen Sie den Zeiger darüber, um den Mechanismnamen und die verfügbaren Details pro Anfrage zu sehen, etwa Anzahl der Entwurfs-Token, Anzahl der akzeptierten Token und den von llama.cpp gemeldeten Akzeptanzprozentsatz.

Einige Entwurfsmodelle sind für ein bestimmtes Basismodell oder LoRA ausgelegt. Verwenden Sie nur eine dokumentierte kompatible Kombination; für ein gepaartes LoRA und MTP laden Sie beide im selben llama.cpp-Preset mit dem empfohlenen LoRA-Scale. Das Entwurfsmodell wird beim Start der Modellinstanz festgelegt, auch wenn LoRA-Scales pro Anfrage geändert werden können.

Der Router von llama.cpp kann automatisch eine `mtp-*.gguf`-Sidecar-Datei neben dem Hauptmodell entdecken, auch wenn das aktive Preset sie nicht explizit benennt. Um getrennte spekulative und nicht-spekulative Startkonfigurationen zu behalten, speichern Sie Sidecars außerhalb des Hauptmodellverzeichnisses und referenzieren sie nur aus dem spekulativen Preset. Spekulation kann derzeit für eine einzelne Chat-Anfrage nicht zuverlässig deaktiviert werden; verwenden Sie eine llama.cpp-Konfiguration, die ohne den Entwurfsmechanismus gestartet wurde, wenn ein garantiert nicht-spekulativer Lauf erforderlich ist.

---

## 2. Generierungssteuerung

<img src="../chat/chat-controls.jpg" width="80%" alt="Chat-Steuerungen: Streaming-, Reasoning-, Kontext- und Kompaktierungsoptionen">

### 2.1 Streaming, Cache, Weights, Bedrohungserkennung und Abbruch

| Steuerung | Wirkung |
| --- | --- |
| **Stream responses** | Rendert die Antwort als Markdown, während sie generiert wird. Aus: Eine Lade-Blase zeigt den Zeichenfortschritt. Wird gespeichert, wenn Sie eine Anfrage senden. |
| **Cache** | Prompt-Caching. Ein: Der Server verwendet den unveränderten Anfang der Konversation wieder, sodass Folgeanfragen üblicherweise schneller starten. Aus: Jede Anfrage wird von Grund auf verarbeitet, was faire Messwerte ergibt. |
| **Weights** | Hilft dem Modell, die aktuelle Anfrage und den neueren Konversationskontext gegenüber älteren Runden zu priorisieren. Betrifft Chats mit mehreren Nutzeranfragen. Aus (Standard): sendet den Konversationsverlauf ohne Gewichtung. Die globale Einstellung wird gespeichert, wenn Sie eine Anfrage senden. |
| **Thr. Det.** | Erkennung von Bedrohungen und versteckter Malware in Modellantworten. Ist standardmäßig aktiv. Deaktivieren Sie sie nur, wenn Sie für Sicherheitsforschung absichtlich eine ungefilterte Antwort benötigen. |
| **Abort** | Stoppt die aktive Anfrage und entfernt Ihre unbeantwortete letzte Nachricht. Abgeschlossene Assistenten-Meldungen bleiben erhalten. |

Der rote **Thr. Det.**-Schalter befindet sich neben **Cache**, getrennt von den anderen Steuerungen durch eine vertikale Linie. Seine Einstellung wird nur für das ausgewählte Modell gespeichert, wenn Sie **Send** auswählen; das Ändern des Schalters ohne Senden speichert ihn nicht. Beim Auswählen eines anderen Modells wird die gespeicherte Einstellung dieses Modells geladen oder der Standardzustand **On** verwendet, wenn sie nie gespeichert wurde.

Die gespeicherte Einstellung gilt für dieses Modell in ganz CairnMark, einschließlich Chat, Benchmark-Erstellung, Benchmark-Läufen und anderen Workflows mit Modellantworten. Seiten ohne den Schalter zeigen in der Nähe ihrer Modellauswahl ein Schild-Abzeichen an: das angekreuzte Schild bedeutet, dass die Erkennung aktiv ist, das durchgestrichene Schild bedeutet, dass sie deaktiviert ist. Die Erkennung verringert das Risiko durch verdächtige Antwortinhalte, ist jedoch keine Garantie, dass jede bösartige Antwort identifiziert wird.

### 2.2 Reasoning

Für llama.cpp-Modelle, die Reasoning-Effort unterstützen, erscheint ein **Reasoning**-Schalter neben **Stream responses**. Ein: Wählen Sie eine vom Modell angebotene Stufe (zum Beispiel **low**, **medium**, **xhigh**). Aus: Das Denken ist für die Anfrage deaktiviert. Der Schalter ist nach jedem Seiten-Reload aus.

Reasoning-Effort steuert das versteckte Denken. Begrenzen Sie die Antwortlänge mit einem Maximum-Token-Parameter.

### 2.3 Kontext und Kompaktierung

Der Kontext-Messer schätzt Eingabe- und Ausgabetoken im Verhältnis zur Kontextgröße des Modells.

- **Prev. messages** behält so viele aktuelle Nutzer-/Assistenten-Paare, wie festgelegt. **Send all previous** entfernt das Limit.
- **Compact** fasst die Konversation mit dem Modell zusammen. Die Zusammenfassung wird zum neuen Ausgangspunkt. Die automatische Kompaktierung läuft bei einem gewählten Prozentsatz ab, wenn die Kontextgröße bekannt ist. Bearbeiten Sie die Prompts in `System-prompts/compress_system.md` und `compress_user.md`.
- Das Papierkorb-Symbol auf einer Zusammenfassungs-Blase löscht die Zusammenfassung. Die früheren Nachrichten werden wieder zum aktiven Kontext, und beide Messer werden mit dem aktuellen **Prev. messages**-Wert neu berechnet.

---

## 3. Konversationen

### 3.1 Chat-Tabs

Jeder Tab ist eine unabhängige Konversation mit eigenen Nachrichten, eigenem Kontext-Messer und eigener Anhangsliste.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Chat-Tabs über der Konversation mit der Schaltfläche zum Hinzufügen eines Tabs">

- **+** erstellt einen leeren Tab (`Chat 1`, `Chat 2`, …). Es können bis zu 10 Tabs geöffnet sein.
- Doppelklicken Sie einen Titel, um ihn umzubenennen. `Enter` oder ein Klick anderswo speichert.
- Tabs und ihre Konversationen überstehen einen Reload. Ein Tab ohne Nachrichten wird nicht beibehalten. Ein leerer Tab wird angezeigt, wenn kein Tab Nachrichten enthält.
- Der erste Tab kann nicht geschlossen werden. **×** auf anderen Tabs löscht den Tab und seine Nachrichten. **Clear chat** tut dasselbe für den aktiven Tab.

Suche (7), das Anhang-Akkordeon (5.2), die Kontextwerte und die Aktionen für gespeicherte Chats (3.6) folgen dem aktiven Tab.

### 3.2 Setup pro Tab

Das Zahnrad-Symbol links im Tab-Header öffnet **[tab name] tab related settings**.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Nutzernachricht mit Symbolen für Copy, Re-use und Answer again">

- **Enable tab setup:** ein = der Tab verwendet sein eigenes Setup, aus = er verwendet das globale **Chat setup** in der rechten Seitenleiste.
- Das Tab-Setup enthält Modell, LoRA (ein/aus und scale, aus den gespeicherten LoRA-Einstellungen des Modells), System-Prompt, Generierungsparameter und zusätzliche Modellparameter.
- **Prev. messages** / **Send all previous messages** überschreiben die globale Verlaufs-Einstellung für den Tab. Die globalen Verlaufs-Steuerungen sind gesperrt, solange ein Tab-Setup aktiv ist, und der Kontextzähler verwendet den Tab-Wert.
- **Weights** unter **Generation parameters** überschreibt den globalen **Weights**-Schalter, solange das Tab-Setup aktiviert ist.
- **Set more parameters** startet von den global gespeicherten Modellparametern. **Set** speichert tab-lokale Werte, **Unset** löscht sie. Globale Parameter bleiben unverändert.
- **Save setup** speichert das Setup mit dem Tab. Das Löschen des Tabs löscht auch sein Setup.

### 3.3 Nachrichtenaktionen

Ihre Nachrichten haben drei Symbole:

- **Copy** legt den Text in die Zwischenablage.
- **Re-use** legt die Nachricht zurück in das Nachrichtenfeld zum Bearbeiten und erneuten Senden.
- **Answer again** sendet die Nachricht mit dem aktuellen Modell und den aktuellen Einstellungen erneut und fügt die Antwort als Response-Tab hinzu (3.4).

<img src="../chat/chat-icons.jpg" width="90%" alt="Nutzernachricht mit Symbolen für Copy, Re-use und Answer again">

Beim Bewegen des Zeigers über **Answer again** wird der Kontext als Vorschau angezeigt: Beide Messer zeigen die Werte der Anfrage, die gesendet würde (Verlauf vor dieser Nachricht, letzte Kompaktierungs-Zusammenfassung, **Prev. messages** (2.3), keine 👎-Paare (3.5), keine nicht ausgewählten Response-Tabs). Bewegt der Zeiger weg, werden die aktuellen Werte wiederhergestellt.

Assistenten-Blasen haben **Raw** (unformatierte Antwort) und **Copy**.

Tastenkürzel, aufgeführt über dem Nachrichtenfeld: `Enter` sendet, `Shift+Enter` fügt eine neue Zeile ein, `↑` bearbeitet die letzte Nachricht.

### 3.4 Response-Tabs

Jedes **Answer again** fügt unter der Nachricht einen **Response n**-Tab hinzu, bis zu 10 pro Anfrage.

<img src="../chat/chat-responses.jpg" width="90%" alt="Response-Tabs unter einer Nutzernachricht">

- Klicken Sie einen Tab an, um die Antworten zu wechseln. Der Tooltip nennt das Modell.
- Der zuletzt angeklickte Tab ist der Standard der Anfrage und bleibt nach einem Reload aktiv.
- Eine spätere Anfrage sendet für jede frühere Nachricht nur die Standardantwort (die erste, wenn keine ausgewählt wurde), innerhalb des **Prev. messages**-Limits (2.3).
- **Answer again** verwendet die ursprünglichen Anhänge erneut und verwirft die Typen, die das ausgewählte Modell nicht verarbeiten kann (image, audio, video).

### 3.5 Verlaufs-Feedback

Jede Assistenten-Antwort hat zwei Daumen-Symbole am rechten Ende der unteren Reihe, neben dem **#**-Tag-Symbol (7.3):

- **👍 Use in history** (Standard) behält die Antwort im Verlauf und in der Kontextberechnung.
- **👎 Exclude from history** entfernt die Antwort und ihre Nutzernachricht aus dem an das Modell gesendeten Verlauf und aus den Kontext-Messern.

<img src="../chat/chat-history.jpg" width="90%" alt="Reihe unter einer Antwort mit Raw, Copy, Bewertungsternen und Verlaufs-Daumen">

Ein Daumen kann jederzeit geändert werden. Der aktive Daumen ist blau, der inaktive grau, und die Messer werden sofort aktualisiert.

### 3.6 Speichern, laden, importieren und exportieren

Alle Aktionen beziehen sich auf den aktiven Tab.

| Aktion | Wirkung |
| --- | --- |
| **Save chat** | Speichert eine benannte Kopie. Der Tab-Titel ist der Standardname. |
| **Load** | Legt den ausgewählten gespeicherten Chat in den Tab und benennt den Tab um. |
| **Replace** | Überschreibt den ausgewählten gespeicherten Chat mit der Konversation des Tabs. |
| **Delete** | Entfernt den ausgewählten gespeicherten Chat und leert den Tab. |
| **Export** | Schreibt eine importierbare JSON-Datei nach `Exported-chat/`. |
| **Import** | Validiert eine exportierte Datei und ersetzt dann den Verlauf des Tabs. |

Fehler-Blasen, Link-Screenshots (4.8) und Dokumentkarten (4.9) bleiben über Reload, Load, Export und Import hinweg erhalten.

Um ein Beispiel auszuprobieren, wählen Sie **Import** und öffnen Sie `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json`.

<img src="../chat/chat-controls.jpg" width="70%" alt="Schaltflächen Save chat, Load, Replace, Delete, Export und Import">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Auswahl gespeicherter Chats und Dialog zum Importieren oder Exportieren">

---

## 4. Antworten

### 4.1 Code, HTML und SVG

Antworten rendern Markdown mit syntaxhervorgehobenen Code-Blöcken.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Header eines Code-Blocks mit Sprachbezeichnung, Copy, Save und Akkordeon-Pfeil">

| Block | Steuerung | Wirkung |
| --- | --- | --- |
| Alle Codes | **Copy** | Kopiert den Code. |
| Alle Codes | **Save** | Öffnet den System-Speicherdialog und speichert nur den Code, mit einer Endung, die zur Sprache passt. |
| Alle Codes | Akkordeon-Pfeil | Klappt die Quelle ein oder aus. Blöcke starten eingeklappt bei 400 px mit vertikaler Rollleiste. |
| HTML | **Show** / **Code** | Rendert eine bereinigte Vorschau in einem Sandbox-Rahmen oder kehrt zur Quelle zurück. |
| HTML | Globus-Symbol | Öffnet das rohe HTML in einem neuen Browser-Tab. |
| HTML | Bild-Symbol (**Preview HTML**) | Zeigt die gesamte Seite beim Hover als schwebende Vorschau an. Ein Klick öffnet den Speicherdialog für ein JPEG davon. |
| SVG (` ```svg `) | **Show** / **Code** | Rendert das SVG als Vektorgrafik oder kehrt zur Quelle zurück. |

Eine gerenderte HTML- oder SVG-Vorschau behält ihre volle Höhe. Der Akkordeon-Pfeil ist deaktiviert, bis Sie zu **Code** zurückkehren.

<img src="../chat/html-preview.jpg" width="90%" alt="HTML-Codeblock mit Show, Save, Copy, open-in-new-tab- und Preview-HTML-Steuerungen und einer schwebenden Seitenvorschau">

<img src="../chat/chat-code02.jpg" width="90%" alt="HTML-Antwort als gerenderte Vorschau in der Chat-Blase">

<img src="../chat/chat-code01.jpg" width="90%" alt="HTML-Antwort als hervorgehobener Quellcode in der Chat-Blase">

### 4.2 Tabellenexport

Gerenderte Markdown-Tabellen haben einen Export-Footer. Er exportiert nur diese Tabelle:

| Symbol | Ausgabe |
| --- | --- |
| **PDF** | PDF im A4-Hochformat |
| **DOC** | Word-kompatibles RTF (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Markdown-Tabelle (`.md`) |

Jedes Symbol öffnet den Standard-Speicherdialog oder einen Browser-Download, wenn der Dialog nicht verfügbar ist. Der PDF-Export erfordert das Python-Paket `fpdf2`.

### 4.3 Antwort-Export

Der Footer der Assistenten-Antwort enthält ebenfalls vier Export-Symbole (links von **Use history** / **Exclude history**):

| Symbol | Ausgabe |
| --- | --- |
| **TXT** | Einfacher lesbarer Text (`.txt`, Markup entfernt) |
| **MD** | Original-Markdown (`.md`) |
| **PDF** | PDF im A4-Hochformat (`.pdf`) |
| **RTF** | Word-kompatibles RTF (`.rtf`) |

Jedes Symbol öffnet den Standard-Speicherdialog oder einen Browser-Download, wenn der Dialog nicht verfügbar ist. Der Dateiname verwendet den Namen des aktiven Chat-Tabs. PDF-/RTF-Exporte behalten eine lesbare Struktur (Überschriften, Listen, Zitate, Code-Blöcke) bei, ohne Markdown-/HTML-Tags. Der PDF-Export erfordert das Python-Paket `fpdf2`.

### 4.4 Antwortdetails

- Eine fehlgeschlagene Anfrage fügt eine rote Fehler-Blase mit denselben Details wie eine erfolgreiche Antwort hinzu (Anbieter, Modell, System-Prompt, Request-Body, Zeit).
- Ein Tool-Symbol neben **Show API request body** erscheint an, wenn eine Antwort MCP-Tools verwendet. Bewegen Sie den Zeiger hin, um die aufgerufenen Tools in der Form `provider::tool` aufzulisten.
- Ein Speculative-Decoding-Symbol erscheint an, wenn diese Antwort einen unterstützten Entwurfsmechanismus verwendet. Bewegen Sie den Zeiger hin, um Typ und die verfügbaren Details zu Entwurfs-Token, akzeptierten Token und Akzeptanz zu sehen.

Zwei dünne Linien im Blasen-Header zeigen an:

- **Obere Linie:** Eingabe- + Ausgabetoken dieses Austauschs im Verhältnis zur maximalen Kontextgröße des Modells. Sie verläuft von grün über blau und orange zu rot, wenn sie sich füllt.
- **Untere Linie:** Geschwindigkeit dieser Antwort im Vergleich zur üblichen Geschwindigkeit ihres Modells (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Header der Assistenten-Blase mit Kontext- und Geschwindigkeits-Messern und Tool-Symbol">

Bewegen Sie den Zeiger über eine Linie, um genaue Werte zu sehen. Die Kontextlinie ist grau, wenn die Kontextgröße unbekannt ist. Öffnen Sie **Set more parameters** einmalig, um sie von einem lokalen Modell zu lesen.

### 4.5 Geschwindigkeit

Geschwindigkeit ist Ausgabetoken pro Sekunde. Fehlgeschlagene Antworten, Antworten unter 30 Ausgabetoken und Antworten, die MCP-Tools verwendet haben, werden nicht gezählt.

**Modell-Tachometer.** Ein Tachometer erscheint neben dem Modellnamen in Assistenten-Blasen und Modell-Dropdowns an.

- Modellgeschwindigkeit = gesamte Ausgabetoken / gesamte Antwortzeit.
- Ein Modell ist berechtigt, sobald es mindestens 1.000 gesamte Ausgabetoken hat. Stufen erscheinen, sobald mindestens drei Modelle berechtigt sind. Davor zeigt der Tooltip nur Token/s an.
- Die Stufe vergleicht das Modell mit der Median-Geschwindigkeit der berechtigten Modelle:

| Stufe | Geschwindigkeit im Vergleich zum Median |
| --- | --- |
| Sehr schnell | 2,0× oder mehr |
| Schnell | 1,3× bis unter 2,0× |
| Durchschnittlich | 0,77× bis unter 1,3× |
| Langsam | 0,5× bis unter 0,77× |
| Sehr langsam | unter 0,5× |

Der Tooltip zeigt Token/s, das Verhältnis zum Median und die Antwortzahl an. Die Stufen verschieben sich, bis mehr Antworten gemessen wurden. Der Geschwindigkeitsfilter der Modellliste (1.2) verwendet diese Stufen.

<img src="../chat/speedomaters.jpg" width="50%" alt="Tachometer-Symbole, die relative Modellgeschwindigkeitsstufen anzeigen">

**Antwort-Geschwindigkeitslinie.** Die untere Header-Linie vergleicht eine Antwort mit der üblichen Geschwindigkeit ihres Modells (die Gesamtsummen des Modells ohne diese Antwort):

| Antwortgeschwindigkeit vs. üblich | Linienfüllung |
| --- | --- |
| 0,25× | leer |
| 0,5× | 25 % |
| 1× | 50 % |
| 2× | 75 % |
| 4× oder mehr | 100 % |

Wenn das Modell ohne die Antwort weniger als 1.000 Ausgabetoken hat, ist der Median der berechtigten Modelle die Referenz. Der Tooltip zeigt Token/s, das Verhältnis, die Referenz sowie die Token und Zeit der Antwort an. Nach einem Modellwechsel kann „Includes model load.“ hinzukommen.

### 4.6 Modellqualität

Jede Assistenten-Antwort außer einer fehlgeschlagenen hat eine Fünf-Sterne-Bewertung in der unteren Reihe. **Raw** und **Copy** befinden sich links, die Verlaufs-Daumen und das **#**-Tag-Symbol rechts.

- Sterne sind grau und werden beim Hover blau. Werte laufen von 0,5 bis 5 in 0,5er-Schritten.
- Ein Klick speichert die Bewertung. Ein Klick auf dieselbe Bewertung löscht sie.

Ein Qualitätsring erscheint neben dem Tachometer an, sobald ein Modell mindestens 3 Bewertungen hat. Er füllt sich proportional zum Score und zeigt den gerundeten Score in der Mitte an.

- **Score:** gewichteter Durchschnitt. Jedes Modell zählt so, als hätte es drei zusätzliche Bewertungen von 3,5, damit eine einzelne Bewertung ein Modell nicht am besten oder am schlechtesten aussehen lässt. Echte Bewertungen überstimmen sie, wenn sie sich ansammeln.
- **Filter:** Die Modellliste verwendet drei Smiley-Gesichter: über 4, 3 bis 4, unter 3 (1.2).
- **Gesamtsummen:** Bewertungen bleiben in den Modell-Gesamtsummen erhalten, auch nachdem ein Chat gelöscht wurde. Beim Importieren eines Chats werden dessen Bewertungen nicht erneut hinzugefügt.

### 4.7 Bilder, Audio und Video in Antworten

- **Bilder:** direkte öffentliche Bild-URLs werden als Vorschaubilder angezeigt und behalten ihren Link (Download-Limit 25 MB). Ziele in privaten Netzen und Seiten, die einen Login, CAPTCHA, Hotlink-Erlaubnis oder ein ablaufendes Token erfordern, bleiben normale Links.
- **Audio und Video:** direkte Audio-URLs werden zu kompakten Playern. Unterstützte YouTube- und Vimeo-Watch-URLs werden zu Video-Playern. Suchseiten und nicht unterstützte Hosts bleiben Links.
- **Rückwärtssuche:** hochgeladene Bildvorschauen bieten **Google Lens**, **TinEye** und **Yandex** an. CairnMark öffnet die Upload-Seite des Anbieters und Sie senden das Bild. Bei öffentlichen externen Bildern übergibt CairnMark die Bild-URL an den Anbieter.

<img src="../chat/embedd-images.jpg" width="80%" alt="Bildvorschau in einer Antwort mit Download- und Rückwärtssuche-Schaltflächen">

### 4.8 Screenshots von Webseit-Links

Beim Bewegen des Zeigers über einen öffentlichen HTTP/HTTPS-Link kann ein 320 Pixel hoher Screenshot angezeigt werden. CairnMark erfasst bis zu fünf verschiedene Seiten pro Antwort und überspringt Seiten, die kein HTTP 200 zurückgeben, keine sicheren öffentlichen Ziele sind oder zu langsam laden.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Screenshot-Vorschau, die beim Bewegen über einen Webseit-Link angezeigt wird">

Klicken Sie mit der rechten Maustaste auf das Chat-Tool-Symbol an, um **Capture webpage preview** ein- oder auszuschalten und dessen Timeout festzulegen (1–30 Sekunden, standardmäßig ein und 2 Sekunden). Die anderen Optionen dieses Dialogs finden Sie unter **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.9 Generierte Dokumente

Wenn ein MCP-Tool ein Dokument in `Generated-documents/` erstellt, zeigt die Antwort eine Karte mit dem Dateinamen und einer Download-Aktion an. Inhalt und Karten erscheinen über einem Trenner, **Raw** und **Copy** darunter.

Beim Bewegen des Zeigers über eine Karte oder über ein Dokument im Anhang-Akkordeon (5.2) öffnet sich eine schwebende Vorschau bis zu 480 × 600 Pixel. Bewegen Sie den Zeiger in das Panel, um zu scrollen. Es schließt sich, wenn der Zeiger sowohl den Namen als auch das Panel verlässt.

- **PDF** wird direkt angezeigt.
- **DOCX, ODT, Text, Markdown, JSON und CSV** werden als einfache HTML-Ansicht mit Überschriften, Textformatierung, Listen und Tabellen angezeigt.

Vorschauen benötigen kein LibreOffice. Laden Sie das Original herunter für exakte Seitenaufteilung, eingebettete Medien, erweiterte Stile oder Legacy-Formate wie `.doc`.

---

## 5. Anhänge

### 5.1 Dateien anhängen

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Anhängen-Schaltfläche im Chat-Composer">

Unterstützte Dateien werden geprüft, bevor sie an einen Anbieter gesendet werden.

| Typ | Behandlung |
| --- | --- |
| Bilder | Für die Anfrage skaliert. Eine lokale Vorschau kann beibehalten werden. |
| Video | Konvertiert in die von Ihnen gewählte FPS. Optionale Audioanalyse wird als zweite Anfrage gesendet. |
| Audio | In ein anbieterkompatibles Format konvertiert. |
| Dokumente | Als extrahierter Text gesendet. MinerU liest unterstützte Binärdokumente, wenn sein Endpunkt konfiguriert ist. |

`ffmpeg` muss in `PATH` sein, damit Audio- und Videokonvertierung funktioniert.

Medien-Präferenz-Schalter werden separat gespeichert. Das Abbrechen des Parameter-Modals verwirft seine temporären Felder. Speichern behält sie, bis die Seite neu geladen wird.

**Bild**

<img src="../chat/media-01.jpg" width="70%" alt="An ein Chat-Nachricht angehängtes Bild">
<img src="../chat/media-01a.jpg" width="70%" alt="Analyse des angehängten Bildes durch das Modell">

**Video**

<img src="../chat/media-02.jpg" width="70%" alt="Mit FPS-Einstellung angehängtes Video">
<img src="../chat/media-02a.jpg" width="70%" alt="Analyse des angehängten Videos durch das Modell">

**Audio**

<img src="../chat/media-03.jpg" width="70%" alt="An eine Chat-Nachricht angehängte Audiodatei">
<img src="../chat/media-03a.jpg" width="70%" alt="Analyse des angehängten Audios durch das Modell">

### 5.2 Grammatikprüfung (LanguageTool)

Wenn eine `.txt`- oder `.md`-Datei angehängt ist und der konfigurierte LanguageTool-Endpunkt erreichbar ist, erscheint in der Nähe der Anhang-Steuerungen eine Auswahl **Grammar check**.

- **None** (Standard): keine Grammatikprüfung.
- **Auto**: Sprache automatisch erkennen.
- **Sprachcode**: Prüfung mit der ausgewählten Sprache.

<img src="../chat/language-tool01.jpg" width="40%" alt="Language-Tool">

Verwenden Sie den **Level**-Schalter für eine strengere Prüfung (`picky`). Lassen Sie ihn aus für die normale Prüfung, die für technische Texte üblicherweise besser ist.

Klicken Sie auf die Zahnrad-Schaltfläche, um **LanguageTool settings** zu öffnen:

- **API access:** legen Sie die **Endpoint URL** fest (erforderlich). **Username** und **Access token** sind optional und nur für ein offizielles LanguageTool-API-Konto erforderlich. Gespeicherte Einstellungen werden verwendet, wenn Sie das nächste Mal eine Grammatikprüfung öffnen oder ausführen.
- **Request parameters:** optionale Prüfungen wie **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** und **Dictionary**. Für technische Handbücher kann das Deaktivieren von `TYPOS` Fehlpositive bei Produktnamen und codeähnlichen Begriffen reduzieren.

<img src="../chat/language-tool02.jpg" width="50%" alt="Language-Tool">

Wenn eine andere Sprache als **None** ausgewählt ist, wird die angehängte Text-/Markdown-Datei vor dem Senden geprüft. Der korrigierte Text wird für die Anfrage verwendet, und die korrigierte Datei wird gespeichert und in der Antwort als herunterladbares Dokument angeboten.

### 5.3 Anhang-Akkordeon des Chats

Wenn der aktive Tab Dateien oder Links enthält, erscheint über der Konversation eine eingeklappte Zeile **Chat attachments**. Sie listet **Images**, **Audios**, **Videos**, **Documents** und **External links** auf.

- Lokale Elemente zeigen den Dateinamen und eine Download-Aktion an.
- Bewegen Sie den Zeiger über einen Bildnamen, wird eine schwebende Vorschau angezeigt.
- Eine verschobene oder gelöschte Datei behält ihren Namen mit einem Hinweis **Missing** bei.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Anhang-Akkordeon des Chats mit Bildern, Dokumenten und Links">

Das Löschen oder Leeren eines Tabs entfernt nur die Vorschaukopien, die von keinem anderen Tab und keinem gespeicherten Chat verwendet werden. Dateien in `Generated-documents/` werden niemals mit einem Chat gelöscht. Verwalten Sie diesen Ordner selbst.

---

## 6. MCP-Tools

Die Tool-Schaltfläche erscheint an für Modelle, die Tool-Calls unterstützen. Mit aktivem **Automatic tool scope** listet eine Schnellleiste daneben jeden aktivierten Dienst auf. Wählen Sie einen Dienst aus, um seine Tools zu öffnen, und schalten Sie dann einzelne Tools für die nächste Anfrage ein (rote LED) oder aus (graue LED). Nur die ausgewählten Tools werden an das Modell gesendet, was die Tool-Definitionen klein hält.

<img src="../tools/tool-connect.jpg" width="35%" alt="Chat-Tool-Schaltfläche zum Verbinden von MCP-Tools">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Schnelle-Tool-Leiste unter dem Nachrichtenfeld mit Service-LEDs und einem Tool-Dropdown">

- **[MCP tool handling](mcp-tools.md)**: Schalter, Status und globale Richtlinie
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: die Schnellleiste im Detail
- **[Local SearXNG setup](tool-setup.md)**
- **[Beispiele für Weather, Stock, AntV Chart und LibreOffice](mcp-tools-examples.md)**

---

## 7. Suche und Tags

Die Suchleiste über den Chat-Tabs durchsucht den aktiven Tab. **Word search** entspricht dem eingegebenen Text. **Semantic search** entspricht der Bedeutung der Antwort-Tags.

<img src="../chat/searchbar.jpg" width="90%" alt="Suchleiste mit Schaltern für semantische Suche, Body, Tags, Nutzer, Groß-/Kleinschreibung und Match sowie Ergebniszähler">

### 7.1 Einen Chat durchsuchen

1. Geben Sie eine Abfrage ein und wählen Sie **Search**, oder drücken Sie `Enter`. Die Suche wird nicht während der Eingabe ausgeführt.
2. Navigieren Sie zwischen Treffern mit **▲** und **▼** (sie zeigen die Position an, zum Beispiel 3/5) oder mit `Enter` und `Shift+Enter`.
3. Drücken Sie `Escape` oder leeren Sie die Eingabe, um den vollständigen Chat wiederherzustellen. Solange eine Suche aktiv ist, werden Nutzer-/Assistenten-Paare ohne Treffer ausgeblendet.

Syntax der Wortsuche: einfache Begriffe müssen alle zutreffen (UND), `-term` schließt aus, `"phrase"` muss exakt zutreffen. Treffer werden hervorgehoben. Die Suche ist nicht verfügbar, wenn die Abfrage leer ist oder wenn **Body**, **#Tags** und **User** alle aus sind.

| Steuerung | Wirkung |
| --- | --- |
| Schalter **Semantic search** | Ein: findet Antworten anhand der Bedeutung ihrer Tags. Aus: Wortsuche. Deaktiviert, wenn der aktive Chat keine Tag-Embeddings hat. Wenn Embeddings vorhanden sind, wird der letzte Zustand wiederhergestellt. |
| **Body** | Durchsucht den Text der Assistenten-Antworten. |
| **#Tags** | Durchsucht gespeicherte Antwort-Tags. Deaktiviert, wenn der aktive Chat keine gespeicherten Tags hat. Wenn Tags vorhanden sind, wird der letzte Zustand wiederhergestellt. |
| **User** | Bezieht Ihre eigenen Nachrichten ein (nur Wörter und Phrasen). |
| **C. Sens.** | Groß-/Kleinschreibungssensible Übereinstimmung. |
| **Match** | Übereinstimmung ganzer Wörter. |
| **▲ ▼** und Zähler | Vorheriger oder nächster Treffer und die Position unter allen Treffern. |
| Zahnrad-Schaltfläche | Öffnet **Tag and search settings** (7.2). |

Die semantische Suche vergleicht die Abfrage mit den Tags jeder Assistenten-Antwort, sodass eine Antwort mit anderen Wörtern übereinstimmen kann. Sie durchsucht nur Tags. Antworten ohne verwertbares Embedding veranlassen einen Hinweis (zum Beispiel „Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used“) und werden über Body-Wörter durchsucht. Generieren Sie Tags oder generieren Sie das Embedding neu (7.3), um sie einzubeziehen.

<img src="../chat/search-results.jpg" width="90%" alt="Suchergebnisse mit ausgeblendeten nicht übereinstimmenden Nachrichtenpaaren und einem Trefferzähler">

### 7.2 Tag- und Suchoinstellungen

Die Zahnrad-Schaltfläche rechts in der Suchleiste öffnet **Tag and search settings**. **Save settings** speichert und schließt den Dialog.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Dialog Tag and search settings mit Optionen für Tag-Generierung und Embeddings">

So richten Sie die semantische Suche ein:

1. Aktivieren Sie **Auto-generate tags** und wählen Sie ein **Tag model**.
2. Aktivieren Sie **Enable embeddings** und wählen Sie ein **Embedding model**.
3. Wählen Sie **Save settings**.

Neue Antworten erhalten automatisch Tags und Embeddings. Vorhandene Antworten erhalten sie über das Tag-Symbol (7.3).

**Tag-Generierung**

| Einstellung | Wirkung |
| --- | --- |
| **Auto-generate tags** | Erstellt Tags nach jeder neuen Assistenten-Antwort. Erfordert ein Tag-Modell. Aus: Tags werden nur auf Abruf erstellt (7.3). |
| **Tag model** | Das Modell, das die Tags schreibt. Jedes Chat-Modell in der Liste funktioniert, und ein kleines, schnelles reicht aus. |
| **Set tag generation parameters** | Parameter nur für die Tag-Generierung. llama.cpp listet alle Parameter auf, die der Server meldet; andere Anbieter zeigen temperature, top p, top k, min p und max tokens an. Die Tag-Generierung läuft ohne Reasoning, Streaming oder MCP-Tools und mit aktiviertem Prompt-Caching. |
| **Tag generation prompt** | Anweisungen, die an das Tag-Modell gesendet werden. Der Standard bittet um 3 bis 30 prägnante, normalisierte Schlüsselwörter im Format `keyword1; keyword2; keyword3;`. |

**Embeddings und semantische Suche**

| Einstellung | Wirkung |
| --- | --- |
| **Enable embeddings** | Generiert und speichert Embeddings für Antwort-Tags. Bleibt aus, bis ein Embedding-Modell ausgewählt ist. |
| **Embedding model** | Listet die Modelle im Ordner `embedding/` auf. Sie verwalten den Ordner selbst. Ein kleines Modell wie Qwen3-Embedding-0.6B funktioniert gut. |
| **Similarity threshold** | Mindest-Score (0 bis 1) für eine semantische Übereinstimmung. Höhere Werte liefern weniger, aber nähere Treffer. |
| **Max semantic results** | Limit für semantische Treffer (1 bis 100). |
| **Normalize embeddings** | Normalisiert Vektoren vor dem Vergleich. |

### 7.3 Antwort-Tags

Assistenten-Antworten zeigen ein **#**-Tag-Symbol neben den Verlaufs-Daumen an. Das Symbol ändert sich mit dem Zustand der Tags und des Embeddings der Antwort.

- **Linksklick** generiert Tags für die Antwort. Ein Spinner wird angezeigt, solange es arbeitet.
- **Rechtsklick** öffnet **Response tags**:

| Aktion | Wirkung |
| --- | --- |
| Tag-Liste | Die Tags von Hand bearbeiten. |
| **Generate tags** | Zeigt neue Tags nur als Vorschau an. |
| **Save tags** | Speichert sie, schließt den Dialog und erstellt das Embedding, wenn Embeddings aktiviert sind. |
| **Regenerate embedding** | Erstellt das Embedding aus den gespeicherten Tags mit den aktuellen Embedding-Einstellungen neu. Erfordert gespeicherte Tags. |
| **Delete tags** | Entfernt die Tags und das Embedding. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Dialog Response tags mit Tag-Liste und Schaltflächen Generate tags, Regenerate embedding, Save tags und Delete tags">

Tags sind normalisierte Schlüsselwörter, getrennt durch ein Semikolon und ein Leerzeichen, zum Beispiel `python; async-io; error-handling;`. Gespeicherte Tags dienen beiden Suchen: ihre Embeddings ermöglichen die semantische Suche, und der Tag-Text wird per Stichwort durchsucht, wenn **#Tags** aktiv ist (7.1).

---

## 8. Fehlerbehebung

| Problem | Ursache und Lösung |
| --- | --- |
| Der Kontext-Messer hat keinen Maximalwert | Die Kontextgröße ist unbekannt. Öffnen Sie das Parameter-Modal des lokalen Modells einmalig, um sie zu lesen. Gehostete Modelle melden möglicherweise keine. |
| MTP erscheint nach dem Start eines Nicht-MTP-llama.cpp-Presets | Der llama.cpp-Router kann automatisch eine `mtp-*.gguf`-Sidecar-Datei neben dem Hauptmodell entdecken. Verschieben Sie die Sidecar-Datei in ein separates Verzeichnis, referenzieren Sie sie nur aus dem MTP-Preset und starten Sie llama.cpp neu. Löschen Sie in CairnMark die gespeicherten lokalen Parameterdaten des Modells und öffnen Sie **Set more parameters** erneut, um die Erkennung zu aktualisieren. |
| Speculative-Decoding-Unterstützung fehlt oder zeigt einen alten Typ an | Die Erkennung wird nach der ersten Prüfung zwischengespeichert, auch ein Ergebnis „nicht unterstützt“. Verwenden Sie **Delete from local DB** in **Set more parameters** und öffnen Sie sie dann erneut, während das beabsichtigte llama.cpp-Preset aktiv ist. |
| Medienkonvertierung schlägt fehl | Prüfen Sie, ob `ffmpeg` im Terminal verfügbar ist, das CairnMark gestartet hat. Versuchen Sie es mit einer kleineren Datei oder einer niedrigeren Video-FPS erneut. |
| Importierter Chat wird abgelehnt | Importieren Sie eine von CairnMark exportierte JSON-Datei. Ungültige oder zu große Inhalte werden abgelehnt und die aktuelle Konversation bleibt unverändert. |
| Der Schalter **Semantic search** ist deaktiviert | Der aktive Chat hat keine Tag-Embeddings. Aktivieren Sie Embeddings (7.2) und generieren Sie Tags (7.3). |
| Der Schalter **#Tags** ist deaktiviert | Der aktive Chat hat keine gespeicherten Tags. Generieren und speichern Sie Tags (7.3). |
| Die semantische Suche überspringt einige Antworten | Diese Antworten haben kein verwertbares Embedding und werden über Body-Wörter durchsucht. Generieren Sie Tags oder generieren Sie das Embedding neu (7.3). |