# Chat-Arbeitsbereich

---

<a href="../chat.md"><img src="../../static/icons/flags/us.svg" alt="Englisch (US)" title="Englisch (US)" width="32"></a> 
<a href="chat.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 

<!-- <img src="../../static/icons/flags/fr.svg" alt="Französisch" title="Französisch" width="32"> <img src="../../static/icons/flags/it.svg" alt="Italienisch" title="Italienisch" width="32"> <img src="../../static/icons/flags/es.svg" alt="Spanisch" title="Spanisch" width="32"> <img src="../../static/icons/flags/pt.svg" alt="Portugiesisch" title="Portugiesisch" width="32"> -->

---

Die Startseite kombiniert die Auswahl von Modellen, Systemprompts, Generationseinstellungen, Anhänge, Chat-Tabs, gespeicherte Gespräche, Suche und MCP-Tools.

<img src="../chat/chat-main.jpg" width="82%" alt="CairnMark-Startseite mit Chat-Arbeitsbereich, Modellauswahl und Komponist">

## Inhalt

1. [Erste Schritte](#1-erste-schritte)
2. [Generationseinstellungen](#2-generationseinstellungen)
3. [Gespräche](#3-gespräche)
4. [Antworten](#4-antworten)
5. [Anhänge](#5-anhänge)
6. [MCP-Tools](#6-mcp-tools)
7. [Suche und Tags](#7-suche-und-tags)
8. [Fehlerbehebung](#8-fehlerbehebung)

**Schnellsuche**

| Ich möchte | Gehe zu |
| --- | --- |
| Ein Modell nach Leistung, Geschwindigkeit oder Qualität finden | [1.2](#12-modelllisten-filter) |
| Ein LoRA-Adapter verwenden | [1.4](#14-lora-adapters-llamacpp) |
| Spekulative Dekodierung verwenden oder überprüfen | [1.5](#15-spekulative-dekodierung-llamacpp) |
| Einen Kontext klein halten | [2.3](#23-kontext-und-kompaktierung), [3.5](#35-historie-rückmeldung) |
| Verschiedene Einstellungen pro Chat verwenden | [3.2](#32-per-tab-setup) |
| Modelle bei einem Prompt vergleichen | [3.4](#34-antwort-tabs), [4.4](#44-geschwindigkeit), [4.5](#45-modellqualität) |
| Bedrohungserkennung in Antworten ein- oder ausschalten | [2.1](#21-streaming-cache-bedrohungserkennung-und-abbruch) |
| Eine alte Nachricht finden | [7](#7-suche-und-tags) |
| Einen Chat sichern oder verschieben | [3.6](#36-speichern-laden-importieren-und-exportieren) |
| Grammatik in einem Text/Markdown-Anhang prüfen | [5.2](#52-grammatikpruefung-languagetool) |
| Die Tools, die ein Modell sieht, begrenzen | [6](#6-mcp-tools) |

---

## 1. Erste Schritte

### 1.1 Erste Nachricht

1. Aktivieren Sie Anbieter und Modelle unter **[Modelle einrichten](model-setup.md)**.
2. Wählen Sie ein Modell unter **Aktives Modell für den Chat** aus.
3. Geben Sie optional einen Systemprompt und Generationseinstellungen ein.
4. Tippen Sie eine Nachricht und wählen Sie **Senden**.

Jedes Assistenten-Blasen zeigt den Anbieter, das Modell, die Antwortzeit, Token-Anzahlen und den Anfragekörper (**API-Anfragekörper anzeigen**). **Dieses Modell verwenden** wählt das Modell der Blase erneut aus, falls es noch verfügbar ist.

<img src="../chat/dialog-01.jpg" width="82%" alt="Chat-Gespräch mit Details zu Assistenten-Antworten">

### 1.2 Modelllisten-Filter

Anbieter-Buttons über dem Auswahlfeld zeigen jeweils einen Anbieter an. Die Icon-Reihe darunter filtert nach Leistung, Geschwindigkeit und Qualität. Wählen Sie ein Icon aus, um den Filter einzuschalten (grün), und erneut, um ihn auszuschalten.

| Filter | Stufen | Logik |
| --- | --- | --- |
| Leistung | Bild, Video, Audio, Tools, Schlussfolgern, spekulative Dekodierung | **UND**: Bild + spekulative Dekodierung listet nur Modelle mit beidem auf |
| Geschwindigkeit | fünf Stufen (4.4) | **ODER**: Keine Auswahl oder alle fünf Stufen schalten den Filter aus |
| Qualität | fröhliches Gesicht über 4, neutrales Gesicht 3–4, trauriges Gesicht unter 3 (4.5) | **ODER**: Modelle ohne Qualitätswert werden ausgeblendet, solange ein Icon aktiv ist. Alle drei Icons listen jedes Modell mit Qualitätswert auf. Keine Auswahl schaltet den Filter aus |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Modellliste gefiltert nach Anbieter, Leistung, Geschwindigkeit und Qualitäts-Icons">

Anbieter, Leistung, Geschwindigkeit, Qualität und Namenssuche werden mit **UND** kombiniert. Ein leeres Ergebnis ist möglich.

### 1.3 Gespeichertes Setup

**Setup speichern** speichert das ausgewählte Modell, den Systemprompt, die Temperatur, Top p, Top k, Min p, den Seed und das Limit für letzte Nachrichten. Das zusätzliche Parameter-Modal gehört nicht dazu.

<img src="../chat/chat-setup.jpg" width="30%" alt="Schaltfläche „Setup speichern“ und gespeicherte Formularwerte">

### 1.4 LoRA-Adapter (llama.cpp)

**LoRA-Einrichtung** unter der Modellauswahl verwaltet LoRA-Adapter des ausgewählten llama.cpp-Modells.

<img src="../chat/chat-lora.jpg" width="40%" alt="Chat-Steuerungen: Streaming, Schlussfolgern, Kontext und Kompaktierungsoptionen">

| Aktion | Verhalten |
| --- | --- |
| Öffnen | Überprüft das Modell auf dem llama.cpp-Server (`/v1/models`) auf LoRA-Daten. Ohne LoRA-Daten zeigt das Modal eine Meldung an und sendet keine Anfrage an den langsameren Adapter-Endpunkt. |
| Laden | Verwendet die gespeicherten LoRA-Einstellungen des Modells. Ohne gespeicherte Einstellungen liest es die geladenen Adapter von llama.cpp (`/lora-adapters?model=...`). |
| LoRA-Liste neu laden | Lädt die Adapterliste erneut von llama.cpp und ersetzt die Liste im Modal. |
| Adapterzeile | Ein-/Aus-Schalter und `scale` (Schritt `0.1`). Aus schaltet `scale` auf `0` und deaktiviert das Eingabefeld. An schaltet das Eingabefeld mit `scale` `1` standardmäßig ein. |
| LoRA-Einstellung speichern | Speichert die Schalter und Skalen pro Modell. |

Jede Chat-Anfrage überprüft den Laufzeit-`--lora`-Zustand unter `/v1/models`. Der Anfragekörper erhält nur dann einen `lora`-Schlüssel, wenn LoRA bestätigt und gespeicherte Einstellungen vorhanden sind. Aktivierte Adapter senden ihre gespeicherte Skala, deaktivierte senden `0`.

Eine Antwort zeigt ein LoRA-Icon neben dem Anfragekörper-Icon, wenn mindestens eine verwendete Skala über `0` liegt. Der Tooltip listet Namen und Skalen auf. Der LoRA-Einrichtungsrahmen zeigt dasselbe Icon, wenn gespeicherte Einstellungen vorhanden sind.

### 1.5 Spekulative Dekodierung (llama.cpp)

Spekulative Dekodierung kann die Generierung beschleunigen, indem mehrere Token entworfen und diejenigen beibehalten werden, die vom Hauptmodell akzeptiert werden. CairnMark erkennt konfigurierte **MTP** (einschließlich integrierter MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** und **n-gram**-Spekulation. Diese Mechanismen teilen sich ein Leistungs-Icon; dessen Tooltip identifiziert den erkannten Mechanismus.

Öffnen Sie **Weitere Parameter festlegen** einmal für ein lokales llama.cpp-Modell, um dessen Unterstützung für spekulative Dekodierung zu erkennen und zu speichern. Das gespeicherte Ergebnis wird bei späteren Öffnungen wiederverwendet, einschließlich eines gespeicherten nicht unterstützten Ergebnisses, sodass CairnMark den Server nicht wiederholt abfragt. Wenn sich die Startkonfiguration von llama.cpp ändert, verwenden Sie **Aus lokaler Datenbank löschen** und öffnen Sie das Modal erneut, um das Modell erneut zu erkennen.

<img src="../chat/model-params.jpg" width="80%" alt="Chat-Steuerungen: Streaming, Schlussfolgern, Kontext und Kompaktierungsoptionen">

Das gemeinsame Icon erscheint neben unterstützten Modellen, im Header **Zusätzliche Modellparameter** und als Filter unter der Chat-Modellauswahl. Wählen Sie den Filter aus, um nur Modelle mit erkannter Unterstützung für spekulative Dekodierung anzuzeigen. Das Icon zeigt an, dass das geladene Modell für Spekulation konfiguriert ist; es garantiert nicht, dass eine bestimmte Antwort Entwurfs-Token akzeptiert hat.

Wenn eine Antwort tatsächlich Spekulation verwendet, zeigt ihre Assistenten-Blase dasselbe Icon. Bewegen Sie den Cursor darüber, um den Mechanismusnamen und die verfügbaren details pro Anfrage zu sehen, wie z. B. Anzahl der entworfenen Token, Anzahl der akzeptierten Token und Akzeptanzprozent, die von llama.cpp gemeldet werden.

Einige Entwurfsmodelle sind für ein bestimmtes Basismodell oder einen LoRA-Adapter konzipiert. Verwenden Sie nur eine dokumentierte kompatible Kombination; für ein gepaartes LoRA und MTP laden Sie beide im selben llama.cpp-Preset mit der empfohlenen LoRA-Skala. Das Entwurfsmodell wird beim Start der Modellinstanz festgelegt, obwohl LoRA-Skalen pro Anfrage geändert werden können.

Der Router von llama.cpp kann automatisch einen `mtp-*.gguf`-Sidecar finden, der neben dem Hauptmodell gespeichert ist, selbst wenn das aktive Preset ihn nicht explizit nennt. Um separate spekulative und nicht-spekulative Startkonfigurationen beizubehalten, speichern Sie Sidecars außerhalb des Hauptmodellverzeichnisses und beziehen Sie sich nur auf sie aus dem spektralen Preset. Spekulation kann derzeit nicht zuverlässig für eine einzelne Chat-Anfrage deaktiviert werden; verwenden Sie eine llama.cpp-Konfiguration, die ohne den Entwurfsmechanismus gestartet wird, wenn Sie eine garantierte nicht-spekulative Ausführung benötigen.

---

## 2. Generationseinstellungen

<img src="../chat/chat-controls.jpg" width="80%" alt="Chat-Steuerungen: Streaming, Schlussfolgern, Kontext und Kompaktierungsoptionen">

### 2.1 Streaming, Cache, Gewichte, Bedrohungserkennung und Abbruch

| Steuerung | Wirkung |
| --- | --- |
| **Antworten streamen** | Rendert die Antwort als Markdown, während sie generiert wird. Aus: Eine Ladeblase zeigt den Zeichenfortschritt an. Wird beim Senden einer Anfrage gespeichert. |
| **Cache** | Prompt-Caching. An: Der Server verwendet den unveränderten Anfang des Gesprächs wieder, sodass Folgeanfragen normalerweise schneller starten. Aus: Jede Anfrage wird von Grund auf verarbeitet, was faire Zeiten liefert. |
| **Gewichte** | Hilft dem Modell, die aktuelle Anfrage und den neueren Gesprächskontext gegenüber älteren Zügen zu priorisieren. Beeinflusst Chats mit mehreren Benutzeranfragen. Aus (Standard): Sendet den Gesprächsverlauf ohne Gewichtung. Die globale Einstellung wird beim Senden einer Anfrage gespeichert. |
| **Bedr. Erk.** | Bedrohungs- und versteckte Malware-Erkennung für Modellantworten. Standardmäßig an. Schalten Sie es nur ein, wenn Sie absichtlich eine ungefilterte Antwort für Sicherheitsforschung benötigen. |
| **Abbruch** | Stoppet die laufende Anfrage und entfernt Ihre unbeantwortete letzte Nachricht. Abgeschlossene Assistenten-Nachrichten bleiben erhalten. |

Der rote Schalter **Bedr. Erk.** befindet sich neben **Cache** und ist durch eine vertikale Linie von den anderen Steuerungen getrennt. Seine Einstellung wird nur für das ausgewählte Modell gespeichert, wenn Sie **Senden** auswählen; das Ändern des Schalters ohne Senden speichert sie nicht. Das Wählen eines anderen Modells lädt die gespeicherte Einstellung dieses Modells oder verwendet den Standardzustand **An**.

Die gespeicherte Einstellung gilt für dieses Modell in ganz CairnMark, einschließlich Chat, Benchmark-Erstellung, Benchmark-Läufen und anderen Modellantwort-Workflows. Seiten ohne den Schalter zeigen ein Schild-Icon neben ihrer Modellauswahl: Das geprüfte Schild bedeutet, dass die Erkennung an ist, und das durchgestrichene Schild bedeutet, dass sie aus ist. Die Erkennung reduziert das Risiko durch verdächtige Antwortinhalte, ist aber keine Garantie dafür, dass jede bösartige Antwort erkannt wird.

### 2.2 Schlussfolgern

Für llama.cpp-Modelle, die Schlussfolgerungsaufwand unterstützen, erscheint ein Schalter **Schlussfolgern** neben **Antworten streamen**. An: Wählen Sie eine vom Modell angebotene Stufe (z. B. **niedrig**, **mittel**, **sehr hoch**). Aus: Das Denken wird für die Anfrage deaktiviert. Der Schalter ist nach jedem Seiten-Reload aus.

Der Schlussfolgerungsaufwand steuert das verborgene Denken. Begrenzen Sie die Antwortlänge mit einem maximalen Token-Parameter.

### 2.3 Kontext und Kompaktierung

Der Kontext-Meter schätzt die Eingabe- und Ausgabetoken im Verhältnis zur Kontextgröße des Modells.

- **Vorherige Nachrichten** behält diese Anzahl an jüngsten Benutzer/Assistent-Paaren. **Alle vorherigen senden** entfernt das Limit.
- **Kompaktieren** fasst das Gespräch mit dem Modell zusammen. Die Zusammenfassung wird zum neuen Ausgangspunkt. Automatische Kompaktierung läuft bei einem gewählten Prozentsatz, wenn die Kontextgröße bekannt ist. Bearbeiten Sie die Prompts in `System-prompts/compress_system.md` und `compress_user.md`.
- Das Papierkorb-Icon auf einer Zusammenfassungsblase löscht die Zusammenfassung. Die früheren Nachrichten werden wieder zum aktiven Kontext, und beide Zähler werden mit dem aktuellen **Vorherige Nachrichten**-Wert neu berechnet.

---

## 3. Gespräche

### 3.1 Chat-Tabs

Jeder Tab ist ein unabhängiges Gespräch mit eigenen Nachrichten, einem Kontext-Meter und einer Anhangsliste.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Chat-Tabs über dem Gespräch mit der Schaltfläche „Tab hinzufügen“">

- **+** erstellt einen leeren Tab (`Chat 1`, `Chat 2`, …). Bis zu 10 Tabs können geöffnet sein.
- Doppelklicken Sie auf einen Titel, um ihn umzubenennen. `Enter` oder ein Klick anderswo speichert.
- Tabs und ihre Gespräche überstehen einen Reload. Ein leerer Tab wird nicht beibehalten. Ein leerer Tab wird angezeigt, wenn kein Tab Nachrichten hat.
- Der erste Tab kann nicht geschlossen werden. **×** auf anderen Tabs löscht den Tab und seine Nachrichten. **Chat leeren** macht dasselbe für den aktiven Tab.

Suche (7), die Anhangs-Akkordeon (5.2), die Kontextwerte und die Aktionen für gespeicherte Chats (3.6) folgen dem aktiven Tab.

### 3.2 Einstellungen pro Tab

Das Zahnrad-Icon links im Tab-Header öffnet **[Tabname]-Tab-Einstellungen**.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Benachrichtigungsnachricht mit Schaltflächen „Kopieren“, „Wiederverwenden“ und „Nochmals antworten“">

- **Tab-Einstellungen aktivieren**: An = der Tab verwendet seine eigenen Einstellungen, aus = er verwendet die globalen **Chat-Einstellungen** in der rechten Seitenleiste.
- Die Tab-Einstellungen enthalten Modell, LoRA (Ein/Aus und Skala, aus den gespeicherten LoRA-Einstellungen des Modells), Systemprompt, Generationseinstellungen und zusätzliche Modellparameter.
- **Vorherige Nachrichten** / **Alle vorherigen senden** überschreiben die globale Historieneinstellung für den Tab. Die globalen Historie-Steuerungen sind gesperrt, während eine Tab-Einstellung aktiv ist, und der Kontextzähler verwendet den Tab-Wert.
- **Gewichte** unter **Generationseinstellungen** überschreibt den globalen **Gewichte**-Schalter, während die Tab-Einstellung aktiv ist.
- **Weitere Parameter festlegen** startet mit den global gespeicherten Modellparametern. **Festlegen** speichert tablokale Werte, **Aufheben** löscht sie. Globale Parameter bleiben unverändert.
- **Setup speichern** speichert das Setup mit dem Tab. Das Löschen des Tabs löscht auch sein Setup.

### 3.3 Nachrichtenaktionen

Ihre Nachrichten haben drei Schaltflächen:

- **Kopieren** kopiert den Text in die Zwischenablage.
- **Wiederverwenden** platziert die Nachricht zurück in das Nachrichtenfeld, um sie zu bearbeiten und erneut zu senden.
- **Nochmals antworten** sendet die Nachricht erneut mit dem aktuellen Modell und den aktuellen Einstellungen und fügt die Antwort als Antwort-Tab hinzu (3.4).

<img src="../chat/chat-icons.jpg" width="90%" alt="Benachrichtigungsnachricht mit Schaltflächen „Kopieren“, „Wiederverwenden“ und „Nochmals antworten“">

Beim Bewegen des Cursors über **Nochmals antworten** wird eine Vorschau des Kontexts angezeigt: Beide Zähler zeigen die Werte der Anfrage, die gesendet würde (Historie vor dieser Nachricht, neueste Kompaktierungszusammenfassung, **Vorherige Nachrichten** (2.3), keine nicht ausgewählten Antwort-Tabs (3.5), keine nicht ausgewählten Antwort-Tabs). Bewegen Sie den Cursor weg, um die aktuellen Werte wiederherzustellen.

Assistenten-Blasen haben **Roh** (ungeformatierte Antwort) und **Kopieren**.

Tastenkombinationen, die über dem Nachrichtenfeld aufgelistet sind: `Enter` sendet, `Shift+Enter` fügt eine neue Zeile hinzu, `↑` bearbeitet die letzte Nachricht.

### 3.4 Antwort-Tabs

Jedes **Nochmals antworten** fügt einen **Antwort n**-Tab unter der Nachricht hinzu, bis zu 10 pro Anfrage.

<img src="../chat/chat-responses.jpg" width="90%" alt="Antwort-Tabs unter einer Benachrichtigungsnachricht">

- Klicken Sie auf einen Tab, um zwischen Antworten zu wechseln. Der Tooltip nennt das Modell.
- Der zuletzt angeklickte Tab ist der Standard für die Anfrage und bleibt nach einem Reload aktiv.
- Eine spätere Anfrage sendet für jede frühere Nachricht nur die Standardantwort (die erste, falls keine ausgewählt wurde), innerhalb des **Vorherige Nachrichten**-Limits (2.3).
- **Nochmals antworten** verwendet die ursprünglichen Anhänge und lässt die Typen weg, die das ausgewählte Modell nicht verarbeiten kann (Bild, Audio, Video).

### 3.5 Historie-Rückmeldung

Jede Assistenten-Antwort hat zwei Daumen am rechten Ende der unteren Reihe, neben dem **#**-Tag-Icon (7.3):

- **👍 In Historie verwenden** (Standard) behält die Antwort in der Historie und in der Kontextberechnung.
- **👎 Aus Historie ausschließen** entfernt die Antwort und ihre Benachrichtigungsnachricht aus der an das Modell gesendeten Historie und aus den Kontextzählern.

<img src="../chat/chat-history.jpg" width="90%" alt="Zeile unter einer Antwort mit Schaltflächen „Roh“, „Kopieren“, Bewertungssterne und Historie-Daumen">

Ein Daumen kann jederzeit geändert werden. Der aktive Daumen ist blau, der inaktive grau, und die Zähler werden sofort aktualisiert.

### 3.6 Speichern, Laden, Importieren und Exportieren

Alle Aktionen gelten für den aktiven Tab.

| Aktion | Wirkung |
| --- | --- |
| **Chat speichern** | Speichert eine benannte Kopie. Der Tab-Titel ist der Standardname. |
| **Laden** | Lädt den ausgewählten gespeicherten Chat in den Tab und benennt den Tab um. |
| **Ersetzen** | Überschreibt den ausgewählten gespeicherten Chat mit dem Inhalt des Tabs. |
| **Löschen** | Entfernt den ausgewählten gespeicherten Chat und leert den Tab. |
| **Exportieren** | Schreibt eine importierbare JSON-Datei nach `Exported-chat/`. |
| **Importieren** | Validiert eine exportierte Datei und ersetzt dann die Historie des Tabs. |

Fehlerblasen, Link-Screenshots (4.7) und Dokumentenkarten (4.8) bleiben nach einem Reload, Laden, Exportieren und Importieren erhalten.

Um ein Beispiel auszuprobieren, wählen Sie **Importieren** und öffnen Sie `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json`.

<img src="../chat/chat-controls.jpg" width="70%" alt="Schaltflächen „Chat speichern“, „Laden“, „Ersetzen“, „Löschen“, „Exportieren“ und „Importieren“">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Auswahl gespeicherter Chats und Dialog zum Importieren oder Exportieren">

---

## 4. Antworten

### 4.1 Code, HTML und SVG

Antworten werden als Markdown mit syntaxhervorgehobenen Codeblöcken gerendert.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Codeblock-Header mit Sprachbezeichnung, Schaltflächen „Kopieren“, „Speichern“ und Akkordeon-Pfeil">

| Block | Steuerung | Wirkung |
| --- | --- | --- |
| Alle Codeblöcke | **Kopieren** | Kopiert den Code. |
| Alle Codeblöcke | **Speichern** | Öffnet den System-Speicherdialog und speichert nur den Code mit einer Erweiterung, die der Sprache entspricht. |
| Alle Codeblöcke | Akkordeon-Pfeil | Klafft den Quellcode ein oder aus. Blöcke beginnen eingeklappt mit 400 px und einem vertikalen Scrollbalken. |
| HTML | **Anzeigen** / **Code** | Rendert eine bereinigte Vorschau in einem abgesicherten Frame oder kehrt zum Quellcode zurück. |
| HTML | Globus-Icon | Öffnet den rohen HTML-Code in einem neuen Browser-Tab. |
| HTML | Bild-Icon (**HTML-Vorschau**) | Zeigt die gesamte Seite als schwebende Vorschau beim Darüberfahren an. Ein Klick öffnet den Speicherdialog für eine JPEG-Version davon. |
| SVG (` ```svg `) | **Anzeigen** / **Code** | Rendert das SVG als Vektorgrafik oder kehrt zum Quellcode zurück. |

Eine gerenderte HTML- oder SVG-Vorschau behält ihre volle Höhe bei. Der Akkordeon-Pfeil ist deaktiviert, bis Sie zu **Code** zurückkehren.

<img src="../chat/html-preview.jpg" width="90%" alt="HTML-Codeblock mit Schaltflächen „Anzeigen“, „Speichern“, „Kopieren“, „In neuem Tab öffnen“ und „HTML-Vorschau“ sowie einer schwebenden Seiten-Vorschau">

<img src="../chat/chat-code02.jpg" width="90%" alt="HTML-Antwort als gerenderte Vorschau in der Chat-Blase">

<img src="../chat/chat-code01.jpg" width="90%" alt="HTML-Antwort als hervorgehobener Quellcode in der Chat-Blase">

### 4.2 Tabellenexport

Gerenderte Markdown-Tabellen haben einen Export-Fußzeilenbereich. Dieser exportiert nur diese Tabelle:

| Icon | Ausgabe |
| --- | --- |
| **PDF** | A4-Hochformat-PDF |
| **DOC** | Word-kompatibles RTF (`.rtf`) |
| **XLS** | Excel-SpreadsheetML (`.xls`) |
| **MD** | Markdown-Tabelle (`.md`) |

Jedes Icon öffnet den Standard-Speicherdialog oder einen Browser-Download, wenn der Dialog nicht verfügbar ist. Der PDF-Export erfordert das Python-Paket `fpdf2`.

### 4.3 Antwortdetails

- Eine fehlgeschlagene Anfrage fügt eine rote Fehlerblase mit denselben Details wie eine erfolgreiche Antwort hinzu (Anbieter, Modell, Systemprompt, Anfragekörper, Zeit).
- Ein Tool-Icon neben **API-Anfragekörper anzeigen** erscheint, wenn eine Antwort MCP-Tools verwendet hat. Bewegen Sie den Cursor darüber, um die aufgerufenen Tools in der Form `provider::tool` anzuzeigen.
- Ein Icon für spekulative Dekodierung erscheint, wenn diese Antwort einen unterstützten Entwurfsmechanismus verwendet hat. Bewegen Sie den Cursor darüber, um den Typ und die verfügbaren Details zu Entwurfs-Token, akzeptierten Token und Akzeptanzprozentsatz zu sehen, die von llama.cpp gemeldet werden.

Zwei dünne Linien im Blasen-Header zeigen:

- **Obere Linie**: Eingabe- + Ausgabetoken dieser Interaktion im Verhältnis zur maximalen Kontextgröße des Modells. Sie verläuft von Grün über Blau und Orange bis Rot, je mehr sie sich füllt.
- **Untere Linie**: Geschwindigkeit dieser Antwort im Vergleich zur üblichen Geschwindigkeit ihres Modells (4.4).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Kopfzeile der Assistenten-Blase mit Kontext- und Geschwindigkeitslinien sowie Tool-Icon">

Bewegen Sie den Cursor über eine Linie, um genaue Werte anzuzeigen. Die Kontextlinie ist grau, wenn die Kontextgröße unbekannt ist. Öffnen Sie **Weitere Parameter festlegen** einmal, um sie von einem lokalen Modell zu lesen.

### 4.4 Geschwindigkeit

Geschwindigkeit ist die Anzahl der Ausgabetoken pro Sekunde. Fehlgeschlagene Antworten, Antworten mit weniger als 30 Ausgabetoken und Antworten, die MCP-Tools verwendet haben, werden nicht gezählt.

**Modell-Geschwindigkeitsmesser**. Ein Geschwindigkeitsmesser erscheint neben dem Modellnamen in Assistenten-Blasen und Modell-Dropdowns.

- Modellgeschwindigkeit = Gesamtzahl der Ausgabetoken / Gesamtantwortzeit.
- Ein Modell ist qualifiziert, sobald es mindestens 1.000 Ausgabetoken insgesamt hat. Stufen erscheinen, sobald mindestens drei Modelle qualifiziert sind. Davor zeigt der Tooltip nur Token/s an.
- Die Stufe vergleicht das Modell mit der medianen Geschwindigkeit der qualifizierten Modelle:

| Stufe | Geschwindigkeit im Vergleich zum Median |
| --- | --- |
| Sehr schnell | 2,0× oder mehr |
| Schnell | 1,3× bis unter 2,0× |
| Durchschnittlich | 0,77× bis unter 1,3× |
| Langsam | 0,5× bis unter 0,77× |
| Sehr langsam | unter 0,5× |

Der Tooltip zeigt Token/s, das Verhältnis zum Median, die Referenz sowie die Token- und Zeitwerte der Antwort an. Stufen verschieben sich, bis mehr Antworten gemessen werden. Der Modelllisten-Geschwindigkeitsfilter (1.2) verwendet diese Stufen.

<img src="../chat/speedomaters.jpg" width="50%" alt="Geschwindigkeitsmesser-Icons, die relative Modellgeschwindigkeitsstufen anzeigen">

**Antwortgeschwindigkeitslinie**. Die untere Header-Linie vergleicht eine Antwort mit der üblichen Geschwindigkeit ihres Modells (die Gesamtwerte des Modells ohne diese Antwort):

| Antwortgeschwindigkeit vs. üblich | Linienfüllung |
| --- | --- |
| 0,25× | leer |
| 0,5× | 25 % |
| 1× | 50 % |
| 2× | 75 % |
| 4× oder mehr | 100 % |

Wenn das Modell weniger als 1.000 Ausgabetoken übrig hat, ohne die Antwort, dient der Median der qualifizierten Modelle als Referenz. Der Tooltip zeigt Token/s, das Verhältnis, die Referenz sowie die Token- und Zeitwerte der Antwort an. Nach einem Modellwechsel kann „Beinhaltet Modellladen“ hinzugefügt werden.

### 4.5 Modellqualität

Jede Assistenten-Antwort außer einer fehlgeschlagenen hat eine Fünf-Sterne-Bewertung in der unteren Reihe. **Roh** und **Kopieren** sind links, die Historie-Daumen und das **#**-Tag-Icon rechts.

- Sterne sind grau und werden beim Darüberfahren blau. Werte reichen von 0,5 bis 5 in Schritten von 0,5.
- Ein Klick speichert die Bewertung. Ein Klick auf dieselbe Bewertung löscht sie.

Ein Qualitätsring erscheint neben dem Geschwindigkeitsmesser, sobald ein Modell mindestens 3 Bewertungen hat. Er füllt sich proportional zur Punktzahl und zeigt die gerundete Punktzahl in der Mitte an.

- **Punktzahl**: gewichteter Durchschnitt. Jedes Modell zählt so, als hätte es drei zusätzliche Bewertungen mit 3,5, sodass eine einzelne Bewertung ein Modell nicht zum besten oder schlechtesten machen kann. Reale Bewertungen wiegen schwerer, wenn sie sich ansammeln.
- **Filter**: Die Modellliste verwendet drei Smiley-Gesichter: über 4, 3 bis 4, unter 3 (1.2).
- **Gesamtzahlen**: Bewertungen bleiben nach dem Löschen eines Chats in den Modellgesamtwerten erhalten. Das Importieren eines Chats fügt dessen Bewertungen nicht erneut hinzu.

### 4.6 Bilder, Audio und Video in Antworten

- **Bilder**: Direkte öffentliche Bild-URLs werden als Vorschauen angezeigt und behalten ihren Link (25-MB-Download-Limit). Ziele aus privaten Netzwerken und Websites, die einen Login, CAPTCHA, Hotlink-Berechtigung oder einen ablaufenden Token erfordern, bleiben normale Links.
- **Audio und Video**: Direkte Audio-URLs werden zu kompakten Playern. Unterstützte YouTube- und Vimeo-Watch-URLs werden zu Videoplayern. Suchergebnisseiten und nicht unterstützte Hosts bleiben Links.
- **Umgekehrte Suche**: Hochgeladene Bildvorschauen bieten **Google Lens**, **TinEye** und **Yandex** an. CairnMark öffnet die Upload-Seite des Anbieters, und Sie senden das Bild. Bei öffentlichen externen Bildern leitet CairnMark die Bild-URL an den Anbieter weiter.

<img src="../chat/embedd-images.jpg" width="80%" alt="Bildvorschau in einer Antwort mit Schaltflächen zum Herunterladen und für die umgekehrte Suche">

### 4.7 Screenshots von Webseiten-Links

Beim Darüberfahren über einen öffentlichen HTTP/HTTPS-Link kann ein 320 Pixel hoher Screenshot angezeigt werden. CairnMark erfasst bis zu fünf verschiedene Seiten pro Antwort und überspringt Seiten, die keinen HTTP 200 zurückgeben, keine sicheren öffentlichen Ziele sind oder zu langsam laden.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Vorschau eines Screenshots, die beim Darüberfahren über einen Webseiten-Link angezeigt wird">

Rechtsklicken Sie auf das Chat-Tool-Icon, um **Webseiten-Vorschau erfassen** ein- oder auszuschalten und deren Timeout (1–30 Sekunden, standardmäßig an und 2 Sekunden) festzulegen. Die anderen Optionen dieses Dialogs finden Sie unter **[Globaler Tool-Status und Ausführungsrichtlinie](mcp-tools.md#globaler-tool-status-und-ausfuehrungsrichtlinie)**.

### 4.8 Generierte Dokumente

Wenn ein MCP-Tool ein Dokument in `Generated-documents/` erstellt, zeigt die Antwort eine Karte mit dem Dateinamen und einer Download-Schaltfläche an. Inhalt und Karten erscheinen über einem Trennstrich, **Roh** und **Kopieren** darunter.

Beim Darüberfahren über eine Karte oder ein Dokument im Anhangs-Akkordeon (5.3) wird eine schwebende Vorschau von bis zu 480 × 600 Pixeln angezeigt. Bewegen Sie den Cursor hinein, um zu scrollen. Sie schließt sich, wenn der Cursor sowohl den Namen als auch das Panel verlässt.

- **PDF** wird direkt angezeigt.
- **DOCX, ODT, Text, Markdown, JSON und CSV** werden als einfache HTML-Ansicht mit Überschriften, Textformatierung, Listen und Tabellen angezeigt.

Vorschauen benötigen kein LibreOffice. Laden Sie das Original herunter, um genaue Seitenzahlen, eingebettete Medien, fortgeschrittene Stile oder ältere Formate wie `.doc` zu erhalten.

---

## 5. Anhänge

### 5.1 Anhänge von Dateien

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Anhangsschaltfläche im Chat-Komponist">

Unterstützte Dateien werden geprüft, bevor sie an einen Anbieter gesendet werden.

| Typ | Handhabung |
| --- | --- |
| Bilder | Werden für die Anfrage skaliert. Eine lokale Vorschau kann beibehalten werden. |
| Video | Wird mit der von Ihnen gewählten FPS umgewandelt. Optionale Audioanalyse wird als zweite Anfrage gesendet. |
| Audio | Wird in ein für den Anbieter kompatibles Format umgewandelt. |
| Dokumente | Werden als extrahierter Text gesendet. MinerU liest unterstützte Binärdokumente, wenn sein Endpunkt konfiguriert ist. |

`ffmpeg` muss im `PATH` des Terminals, das CairnMark gestartet hat, verfügbar sein, um Audio und Video umzuwandeln.

### 5.2 Anhangs-Akkordeon des Chats

Wenn der aktive Tab Dateien oder Links enthält, erscheint eine eingeklappte Zeile **Chat-Anhänge** über dem Gespräch. Sie listet **Bilder**, **Audios**, **Videos**, **Dokumente** und **Externe Links** auf.

- Lokale Elemente zeigen den Dateinamen und eine Download-Schaltfläche an.
- Beim Darüberfahren über einen Dateinamen eines Bildes wird eine schwebende Vorschau angezeigt.
- Eine verschobene oder gelöschte Datei behält ihren Namen mit einer Meldung **Fehlt**.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Anhangs-Akkordeon, das Bilder, Dokumente und Links auflistet">

Das Löschen oder Leeren eines Tabs entfernt nur die Vorschau-Kopien, die von keinem anderen Tab oder gespeicherten Chat verwendet werden. Dateien in `Generated-documents/` werden niemals mit einem Chat gelöscht. Verwalten Sie diesen Ordner selbst.

---

## 6. MCP-Tools

Die Tool-Schaltfläche erscheint für Modelle, die Tool-Aufrufe unterstützen. Mit **Automatischer Tool-Umfang** an zeigt eine Schnellleiste daneben jeden aktivierten Dienst an. Wählen Sie einen Dienst aus, um dessen Tools zu öffnen, und schalten Sie dann einzelne Tools ein (rotes LED) oder aus (graues LED) für die nächste Anfrage. Nur die ausgewählten Tools werden an das Modell gesendet, wodurch die Tool-Definitionen klein bleiben.

<img src="./tools/tool-connect.jpg" width="35%" alt="Chat-Tool-Schaltfläche zum Verbinden von MCP-Tools">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Schnellleiste für Tools unter dem Nachrichtenfeld mit Dienst-LEDs und einem Tool-Dropdown">

- **[MCP-Tool-Handhabung](mcp-tools.md)**: Schalter, Status und globale Richtlinie
- **[Automatischer Tool-Umfang](mcp-tools.md#automatic-tool-scope)**: Die Schnellleiste im Detail
- **[Lokale SearXNG-Einrichtung](tool-setup.md)**
- **[Beispiele für Wetter, Aktien, AntV-Diagramm und LibreOffice](mcp-tools-examples.md)**

---

## 7. Suche und Tags

Die Suchleiste über den Chat-Tabs sucht im aktiven Tab. **Wortsuche** findet Übereinstimmungen mit dem von Ihnen eingegebenen Text. **Semantische Suche** findet Übereinstimmungen mit der Bedeutung von Antwort-Tags.

<img src="../chat/searchbar.jpg" width="90%" alt="Suchleiste mit Schaltern für semantische Suche, Body, Tags, Groß-/Kleinschreibung und Übereinstimmung sowie Ergebnis-Anzeiger">

### 7.1 Suche in einem Chat

1. Geben Sie eine Suchanfrage ein und wählen Sie **Suchen** oder drücken Sie `Enter`. Die Suche wird während des Tippens nicht ausgeführt.
2. Bewegen Sie sich mit **▲** und **▼** (sie zeigen die Position an, z. B. 3/5) oder mit `Enter` und `Shift+Enter` zwischen Übereinstimmungen.
3. Drücken Sie `Escape` oder leeren Sie das Eingabefeld, um das vollständige Gespräch wiederherzustellen. Während eine Suche aktiv ist, werden Benutzer/Assistent-Paare ohne Übereinstimmung ausgeblendet.

Syntax der Wortsuche: Einfache Begriffe müssen alle übereinstimmen (UND), `-Begriff` schließt aus, `"Phrase"` findet exakte Übereinstimmungen. Übereinstimmungen werden hervorgehoben. Die Suche ist nicht verfügbar, wenn die Anfrage leer ist oder wenn **Body**, **#Tags** und **Benutzer** alle deaktiviert sind.

| Steuerung | Wirkung |
| --- | --- |
| Schalter **Semantische Suche** | An: Findet Antworten anhand der Bedeutung ihrer Tags. Aus: Wortsuche. Deaktiviert, wenn der aktive Chat keine Tag-Embeddings hat. Wenn Embeddings vorhanden sind, wird der letzte Zustand wiederhergestellt. |
| **Body** | Sucht im Text der Assistenten-Antworten. |
| **#Tags** | Sucht in gespeicherten Antwort-Tags. Deaktiviert, wenn der aktive Chat keine gespeicherten Tags hat. Wenn Tags vorhanden sind, wird der letzte Zustand wiederhergestellt. |
| **Benutzer** | Bezieht Ihre eigenen Nachrichten ein (nur Wörter und Phrasen). |
| **Groß/Klein** | Groß-/Kleinschreibungssensitive Suche. |
| **Übereinstimmung** | Ganzwortübereinstimmung. |
| **▲ ▼** und Zähler | Vorherige oder nächste Übereinstimmung sowie die Position unter allen Übereinstimmungen. |
| Zahnrad-Schaltfläche | Öffnet **Tag- und Sucheinstellungen** (7.2). |

Die semantische Suche vergleicht die Anfrage mit den Tags jeder Assistenten-Antwort, sodass eine Antwort mit anderen Worten übereinstimmen kann. Sie sucht nur in Tags. Antworten ohne nutzbare Embedding werden übersprungen und stattdessen nach Body-Wörtern durchsucht, wobei eine Meldung angezeigt wird (z. B. „Semantisch teilweise: 1 Assistenten-Antworten mit fehlenden/veralteten Embeddings; Body-Wort-Fallback verwendet“).

### 7.2 Tag- und Sucheinstellungen

Die Zahnrad-Schaltfläche rechts der Suchleiste öffnet **Tag- und Sucheinstellungen**. **Einstellungen speichern** speichert und schließt den Dialog.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Dialog für globale Tag- und Sucheinstellungen mit Optionen zur Tag-Generierung und Embedding">

Um die semantische Suche einzurichten:

1. Schalten Sie **Tags automatisch generieren** ein und wählen Sie ein **Tag-Modell**.
2. Schalten Sie **Embeddings aktivieren** ein und wählen Sie ein **Embedding-Modell**.
3. Wählen Sie **Einstellungen speichern**.

Neue Antworten erhalten automatisch Tags und Embeddings. Bestehende Antworten erhalten sie durch das Tag-Icon (7.3).

### 7.3 Antwort-Tags

Jede Assistenten-Antwort hat ein **#**-Tag-Icon am rechten Ende der unteren Reihe, neben den Historie-Daumen (7.5):

- **Linksklick** generiert Tags für die Antwort. Ein Ladeanimation zeigt den Fortschritt an.
- **Rechtsklick** öffnet **Antwort-Tags**:

| Aktion | Wirkung |
| --- | --- |
| Tag-Liste | Bearbeiten Sie die Tags manuell. |
| **Tags generieren** | Zeigt neue Tags nur als Vorschau an. |
| **Tags speichern** | Speichert sie, schließt den Dialog und erstellt das Embedding, wenn Embeddings aktiviert sind. |
| **Embedding regenerieren** | Erstellt das Embedding erneut aus den gespeicherten Tags mit den aktuellen Embedding-Einstellungen. Erfordert gespeicherte Tags. |
| **Tags löschen** | Entfernt die Tags und das Embedding. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Dialog für Antwort-Tags mit Tag-Liste und Schaltflächen „Tags generieren“, „Embedding regenerieren“, „Tags speichern“ und „Tags löschen“">

Tags sind normalisierte Schlüsselwörter, die durch ein Semikolon und ein Leerzeichen getrennt sind, z. B. `python; async-io; error-handling;`. Gespeicherte Tags dienen beiden Suchen: Ihre Embeddings treiben die semantische Suche an, und der Tag-Text wird bei aktiviertem **#Tags** (7.1) durchsucht.