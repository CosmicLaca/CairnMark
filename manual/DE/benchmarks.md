# Benchmark-Workflow

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="benchmarks.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <a href="../FR/benchmarks.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/benchmarks.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/benchmarks.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/benchmarks.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/benchmarks.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/benchmarks.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/benchmarks.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/benchmarks.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Benchmark-Fragesätze werden als einfache JSON-Dateien gespeichert, die dem Benutzer gehören. Der Workflow umfasst das Erstellen eines Satzes, das Durchsuchen und Bearbeiten, das Ausführen gegen Modelle, das Bewerten der aufgezeichneten Antworten und das Vergleichen der Ergebnisse.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Benchmark-Browser und Vorschau">

<hr>

## Inhalt

1. [Übersicht](#1-übersicht)
2. [Einen Benchmark erstellen](#2-einen-benchmark-erstellen)
3. [Dateien durchsuchen und bearbeiten](#3-dateien-durchsuchen-und-bearbeiten)
4. [Einen Benchmark ausführen](#4-einen-benchmark-ausführen)
5. [Auto-Review (optional)](#5-auto-review-optimal)
6. [Einen Benchmark auswerten](#6-einen-benchmark-auswerten)
7. [Ergebnisse anzeigen](#7-ergebnisse-anzeigen)
8. [Dateiformat](#8-dateiformat)
9. [Aktuelle Grenzen](#9-aktuelle-grenzen)
10. [Fehlerbehebung](#10-fehlerbehebung)

**Schnellsuche**

| Thema | Abschnitt |
| --- | --- |
| Begriffe und Antworttypen | [1.3](#13-wichtige-begriffe) |
| Einen Fragesatz generieren | [2.1](#21-schritte) |
| Eine erwartete Antwort oder eine Element-Einstellung ändern | [3.3](#33-ein-element-bearbeiten) |
| Eine Datei gegen ein Modell ausführen | [4.1](#41-schritte) |
| Modellbasierter Check eines Elements | [5](#5-auto-review-optimal) |
| Die aufgezeichneten Antworten bewerten | [6.1](#61-schritte) |
| Bewertungsmethode pro Antwort | [6.2](#62-wie-eine-jede-antwort-bewertet-wird) |
| „Needs review“-Markierungen | [6.3](#63-bewertungen-und-review-markierungen) |
| Modelle in Diagrammen oder Tabellen vergleichen | [7](#7-ergebnisse-anzeigen) |
| Wirkung von Wiederholungen und Sperren | [1.5](#15-wiederholungen-und-sperren) |
| Fehlende Dateien | [10](#10-fehlerbehebung) |

---

## 1. Übersicht

### 1.1 Der Ablauf auf einen Blick

| Schritt | Seite | Ergebnis |
| --- | --- | --- |
| 1. Erstellen | **Create benchmark** | Eine neue `.json`-Datei |
| 2. Durchsuchen und bearbeiten | **Run benchmark** | Vorschau, Dateidetails, bearbeitete Element-Einstellungen |
| 3. Ausführen | **Run benchmark** | Modellantworten und Antwortzeiten werden in der Datei gespeichert |
| 4. Review (optional) | **Run benchmark**, Element-Header | Vorgeschlagene Korrekturen für ein Element |
| 5. Auswerten | **Evaluate benchmark** | Bewertungen werden den aufgezeichneten Antworten hinzugefügt |
| 6. Anzeigen | **Show benchmarks** | Diagramme, Tabellen und Exporte |

### 1.2 Voraussetzungen

- Ein Provider ist eingerichtet und mindestens ein Modell ist auf **Setup models** aktiviert. Für Erstellen, Ausführen, Reviewen und Auswerten wird jeweils ein aktiviertes Modell benötigt.
- Für die Bewertung detaillierter `open`-Antworten mit Key Points wird das lokale Embedding-Modell `Qwen3-Embedding-0.6B` benötigt ([6.2](#62-wie-eine-jede-antwort-bewertet-wird)).

### 1.3 Wichtige Begriffe

| Begriff | Bedeutung |
| --- | --- |
| **Element** | Eine Frage mit ihrer Referenzantwort und ihren Einstellungen, innerhalb eines Themas. |
| **Referenzantwort** | Die geprüfte richtige Antwort (das Feld `response`). Sie wird niemals an das getestete Modell gesendet. |
| **Akzeptierte Antworten** | Andere richtige Schreibweisen derselben Antwort, z. B. `x = 10` für `10`. |
| **Antworttyp** | `exact`: ein richtiger Wert oder Name. `numeric`: eine Zahl, die innerhalb einer Toleranz gerundet sein darf. `open`: eine Erläuterung mit vielen gültigen Formulierungen. `code`: eine Quellcode-Implementierung, deren Syntax und Verhalten geprüft werden. |
| **Numerische Toleranz** | Die erlaubte Abweichung einer numerischen Antwort, als Bruchteil (`0.01` bedeutet 1 %). Leer bedeutet keine Toleranz. |
| **Key Points** | Kurzformulierungen, die eine gute `open`-Antwort enthalten sollte. Sie messen, wie viel des erwarteten Inhalts eine Antwort abdeckt. |
| **Bewertung (Score)** | Eine ganze Zahl von `0` bis `100`, die der Modellantwort durch die Auswertung hinzugefügt wird. |
| **Needs review** | Eine unsichere Bewertung. Sie bleibt verwendbar und trägt eine Markierung für die manuelle Prüfung ([6.3](#63-bewertungen-und-review-markierungen)). |

### 1.4 Wo Dateien gespeichert werden

| Speicherort | Inhalt |
| --- | --- |
| `Benchmark-prompts/` | Benchmark-`.json`-Dateien. Nur dieser Ordner wird gelesen, nicht seine Unterordner. |
| `Benchmark-prompts/logs/` | Optionale Protokolle zu Erstellung, Läufen und Auswertungen. |
| `System-prompts/` | Bearbeitbare Prompt-Vorlagen: `create_benchmark-SYSTEM.md` und `create_benchmark-USER.md`, `review_system.md` und `review_user.md`, `evaluate_benchmark-SYSTEM.md` und `evaluate_benchmark-USER.md`. |

### 1.5 Wiederholungen und Sperren

| Aktion | Was passiert |
| --- | --- |
| Eine Datei erneut ausführen | Neue Antworten werden hinzugefügt. Frühere Antworten bleiben erhalten. |
| Erneut auswerten | Nur Antworten ohne `score` werden bewertet. Vorhandene Bewertungen bleiben erhalten, auch eine leere. |
| Eine Auswertung abbrechen | Bereits geschriebene Bewertungen bleiben erhalten. Eine spätere Auswertung setzt bei den verbleibenden Antworten fort. |
| Ein Element auto-reviewen | Nicht verfügbar, sobald eine Antwort im Element eine Bewertung hat oder das Element das Review bestanden hat. |
| Ein Review anwenden | Speichert den Review-Status. Vorgeschlagene Feldänderungen bleiben nur in der Ansicht erhalten, bis **Save** des Elements sie schreibt. |
| Dieselbe Datei erneut auswerten | Das vorherige Auswertungsprotokoll dieser Datei wird ersetzt. |

---

## 2. Einen Benchmark erstellen

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Seite Benchmark erstellen">

### 2.1 Schritte

Die Erstellungsseite nimmt folgende Eingaben in dieser Reihenfolge entgegen:

1. Eine vorhandene Kategorie oder eine neue.
2. Schwierigkeitsgrad: Easy, Normal oder Hard.
3. Ein aktiviertes Modell.
4. Die zulässigen Antworttypen und ob detaillierte `open`-Antworten Key Points verwenden dürfen.
5. Ein oder mehrere Themen, jeweils mit der Anzahl der Frage-Antwort-Paare.
6. Die System- und Benutzer-Prompts. Änderungen gelten nur für die aktuelle Erstellung.
7. Die Seitenleiste **Benchmark setup** ([2.2](#22-einstellungen)).
8. Generierung der Datei.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Seite Benchmark erstellen">

Der Fortschritt folgt den Themen, während das Modell schreibt. **Abort** in der Fortschrittsmeldung stoppt die Erstellung. Die neue Datei wird in `Benchmark-prompts/` gespeichert, zusammen mit ihrer Kategorie, ihrem Schwierigkeitsgrad, ihrem Generierungs-Prompt und ihrem Modell.

### 2.2 Einstellungen

Die rechte Seitenleiste **Benchmark setup** gilt nur für das Erstellen von Benchmarks, nicht für Chat oder Run benchmark.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Seite Benchmark erstellen">

| Einstellung | Wirkung |
| --- | --- |
| **Desired answer type** | Jede Kombination aus `open`, `exact`, `numeric` und `code`, mit mindestens einer Auswahl. Die gewählten Typen werden gleichmäßig über die Datei verteilt. Eine Referenz, die Quellcode ist, wird immer als `code` gespeichert. Alle vier sind zu Beginn jedes Besuchs aktiviert. |
| **Allow detailed, long answers** | Verfügbar bei `open`. Ein: open-Elemente können Key Points enthalten. Aus: open-Elemente haben keine Key Points. Ist standardmäßig aktiviert. |
| **Generation parameters** | Temperature, Top P, Top K und Min P. Jeder Versuch verwendet einen neuen zufälligen Seed. |
| **More variants** | Ein: Jeder Versuch zieht Temperature, Top P, Top K und Min P zufällig aus Bereichen ([siehe unten](#zufällige-parameterbereiche)). Aus: Die eingegebenen Werte werden exakt verwendet. |
| **Similarity cutoff** | `0.1` bis `1.0`, Standard `0.8`. Ein neues Element, das zu ähnlich zu einem früheren Element desselben Themas ist, wird erneut versucht. Niedrigere Werte sind strenger. Bleiben nach drei Versuchen alle Kandidaten über dem Cutoff, wird das am wenigsten ähnliche Kandidat beibehalten und die Generierung fortgesetzt. |
| **Set more parameters** | Öffnet den Dialog *Additional model parameters*. **Set** fügt dessen Werte den Erstellungsanfragen hinzu. **Unset** entfernt sie. |
| **Use LoRA** (llama.cpp) | Wird angezeigt, wenn das ausgewählte Modell gespeicherte LoRA-Einstellungen hat. Ein: Die gespeicherten Scales werden verwendet. Aus: Die Adapter bleiben mit Scale `0` geladen. |
| **Quick tool setting** | Wählt die Tools aus, die das Modell während der Generierung verwenden darf. Es werden nur Tools gelistet, die systemweit aktiviert sind. Ein Dienst kann als Ganzes oder pro Tool ausgewählt werden. Ist standardmäßig deaktiviert. |
| **Create log** | Schreibt jeden Anfrageversuch, jede Antwort und jeden abgelehnten Kandidaten nach `Benchmark-prompts/logs/`, gruppiert nach Hauptthema. Eine unterbrochene Erstellung hinterlässt ihr Protokoll. |
| **Save setup** | Speichert die Generierungsparameter, More variants und dessen Bereiche, Similarity cutoff sowie die Wahl von Create log für den nächsten Besuch. |

Das ausgewählte Modell, die Tools und die LoRA-Wahl werden bei der Erstellung gemerkt.

#### Zufällige Parameterbereiche

Das Zahnrad neben **More variants** öffnet den Bereichs-Editor.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Seite Benchmark erstellen">

- Standardwerte: Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Grenzen: Temperature `0–2`, Top P und Min P `0–1`, Top K `0–200`. Jeder Minimalwert darf seinen Maximalwert nicht überschreiten.
- **Save** im Editor wendet die Bereiche nur auf die aktuelle Seite an. **Save setup** behält sie für den nächsten Besuch. **Cancel** verwirft die Änderungen.

### 2.3 Wie die Generierung funktioniert

- Jedes Element ist eine unabhängige Modell-Anfrage. Es werden nur die Prompts gesendet, ohne Chat-Verlauf.
- Jedes generierte Element wird vor dem Speichern geprüft. Es erfordert eine Frage und eine Referenzantwort. Listenfelder müssen Text enthalten. Numerische Elemente erfordern eine Toleranz von `0.001` bis `0.05`, andere keine. Ungültige Elemente werden erneut versucht (bis zu vier Versuche) und ersetzt, sodass die angeforderte Anzahl von Paaren erhalten bleibt.
- Doppelte und leere akzeptierte Antworten werden entfernt. Code-Referenzen werden als reiner Quellcode ohne Markdown-Zäune gespeichert. Numerische Code-Aufgaben müssen einen echten Eingabewert enthalten.
- Tools werden nur verwendet, wenn sie in **Quick tool setting** ausgewählt und von der globalen Tool-Policy erlaubt sind.

---

## 3. Dateien durchsuchen und bearbeiten

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Benchmark-Browser und Vorschau">

### 3.1 Durchsuchen und Vorschau

Die Seite **Run benchmark** listet die `.json`-Dateien in `Benchmark-prompts/`. Ihre Kategorie- und Schwierigkeitsfilter verwenden die in jeder Datei gespeicherten Details.

- Eine Dateikarte zeigt den Provider und das Modell, die die Datei erstellt haben (`provider::model`).
- Der Hover-Tooltip zeigt Kategorie, Schwierigkeitsgrad, Notizen (sofern vorhanden), jedes Hauptthema mit seiner Elementanzahl und die Gesamtzahl der Elemente.
- **View benchmark** öffnet eine Vorschau von Themen, Fragen, Referenzantworten und aufgezeichneten Antworten. Es werden keine Modelle ausgeführt.

### 3.2 Dateidetails bearbeiten

Durch die Auswahl einer Datei kann deren Kategorie, Schwierigkeitsgrad, Notizen, Generierungs-Prompt und Modellname bearbeitet werden. Kategorie-Namen sind nicht case-sensitiv. Eine Kategorie, die erstellt wurde, bevor eine Datei sie verwendet, wird beibehalten.

### 3.3 Ein Element bearbeiten

In der Vorschau zeigt jedes Element unterhalb seiner Frage und Referenzantwort bearbeitbare Felder. Nur Werte sind bearbeitbar. Die Frage bleibt unverändert.

| Feld | Editor |
| --- | --- |
| `answer_type` | Auswahl aus `open`, `exact`, `numeric` oder `code` |
| `numeric_tolerance` | Eine Zahl oder leer |
| `accepted_answers` | Liste von Zeilen (Zeilen hinzufügen und entfernen) |
| `key_points` | Liste von Zeilen (Zeilen hinzufügen und entfernen) |

- **Save** schreibt die Änderungen des aktuellen Elements in die Datei.
- **Reset** stellt die Werte wieder her, die das Element beim Laden hatte.
- Nicht gespeicherte Änderungen gehen verloren, wenn die Vorschau geschlossen oder neu geladen wird.
- Der Texteditor der Referenzantwort speichert sofort.

---

## 4. Einen Benchmark ausführen

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Seite Benchmark ausführen">

### 4.1 Schritte

Der Lauf folgt dieser Reihenfolge:

1. Eine Datei wird ausgewählt und **Create benchmark** angeklickt. Trotz seiner Beschriftung öffnet die Schaltfläche das Lauf-Setup für die Datei.
2. Ein Modell im linken Panel **Create benchmark setup** wird gewählt. Nur aktivierte Modelle werden gelistet.
3. Der System-Prompt wird geprüft.
4. Die rechte Seitenleiste **Benchmark setup** wird angepasst.
5. Logging ist optional.
6. **Run benchmark** startet den Lauf.

Die Fortschrittsmeldung über dem Setup zeigt das aktuelle Element an. **Abort** stoppt den Lauf.

**Create benchmark setup** (links) enthält Modell und Prompt. **Benchmark setup** (rechts) enthält die Generierungsparameter und Optionen, die nur für Läufe gelten.

### 4.2 Lauf-Einstellungen

- Die Seitenleiste enthält Temperature, Top P, Top K, Seed und Min P, mit einem Schalter, um den Seed zu randomisieren.
- **Save setup** speichert diese Werte und die Wahl von **Create log** für den nächsten Besuch. Sie sind getrennt von den Chat- und Create-benchmark-Einstellungen.
- **Set more parameters** liefert zusätzliche unterstützte Parameter für Modelle, die sie benötigen. **Set** fügt die Dialogwerte den Lauf-Anfragen hinzu. **Unset** entfernt sie.
- **Use LoRA** (llama.cpp) wird angezeigt, wenn das ausgewählte Modell gespeicherte LoRA-Einstellungen hat. Ein: Die gespeicherten Adapter-Scales werden für den Lauf verwendet. Aus: Die Adapter bleiben inaktiv. Die Einstellung wird mit dem Seiten-Setup gespeichert.
- **Quick tool setting** wählt aus, welche global aktivierten MCP-Tools das Modell während des Laufs verwenden darf. Ein ganzer Dienst oder einzelne Tools können ausgewählt werden. Die Auswahl wird mit dem Seiten-Setup gespeichert.
- **Create log** schreibt bei Aktivierung Protokolle nach `Benchmark-prompts/logs/`.

### 4.3 Was gesendet und gespeichert wird

- Jede Anfrage sendet nur die Frage des Elements. Die Referenzantwort und alle anderen Felder bleiben lokal.
- Die Antwort des Modells, ihr Name und die Antwortzeit werden den Antworten des Elements hinzugefügt. Ein späterer Lauf fügt weitere Antworten hinzu und überschreibt frühere niemals.
- Alle anderen Inhalte der Datei bleiben erhalten.

---

## 5. Auto-Review (optional)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Seite Benchmark ausführen">

Auto-Review prüft Benchmark-Fragen und Referenzdaten vor der Auswertung. Es ist in **View benchmark** verfügbar, innerhalb eines erweiterten Themas:

- **Auto review** in einem Element-Header prüft ein Frage-Antwort-Paar.
- **Auto review topic** im Themen-Header prüft jedes in Frage kommende Element des Themas.

Elemente mit einer Modellantwort-Bewertung (`score`) sind gesperrt. Elemente, die das Review bestanden haben, werden übersprungen. Ein späteres Themen-Review prüft daher nur nicht reviewte Elemente und Elemente mit einer ausstehenden empfohlenen Änderung.

### 5.1 Einstellungen

Die Zahnrad-Schaltfläche öffnet **Auto review settings**.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Seite Benchmark ausführen">

| Einstellung | Wirkung |
| --- | --- |
| **Review model** | Das Modell, das das Review durchführt. |
| **Auto review system prompt** | Bearbeitbar. **Reset to default** stellt den ursprünglichen Prompt wieder her. |
| **Auto review user prompt** | Eine bearbeitbare Vorschau, gefüllt mit dem Element (Frage, andere Felder, Kategorie, Thema, Schwierigkeitsgrad). Sie wird nicht gespeichert. |
| **Set review generation parameters** | Parameter nur für Reviews. |
| **Use LoRA** | Wird nur angezeigt, wenn das Review-Modell gespeicherte LoRA-Einstellungen hat (siehe chat.md, Abschnitt 1.4). Standardmäßig deaktiviert. Der Icon-Tooltip listet die gespeicherten Namen und Scales auf. LoRA wird nur angewendet, wenn das laufende llama.cpp-Modell es unterstützt. |

**Save settings** behält das Review-Modell, den System-Prompt, die Parameter und die LoRA-Wahl. Element-Review und Themen-Review teilen sich diese Einstellungen. Das Zahnrad in beiden Headern öffnet dasselbe Setup.

### 5.2 Das Review-Ergebnis

Auto-Review öffnet **Check the review**.

1. **Abort** stoppt das Review, während das Modell antwortet.
2. Ein abgeschlossenes Review zeigt eine kurze Erläuterung und die vorgeschlagene Änderung als Diff mit Zeilennummern an.
3. Das Anfrage-Icon zeigt die gestellte Anfrage an. Sie wird nicht gespeichert.
4. **Edit**, **Save** und **Cancel** ändern den Vorschlag nur innerhalb des Dialogs.
5. **Apply** aktualisiert das Element in der Ansicht, einschließlich der Referenzantwort. Es schreibt die Datei nicht.
6. **Cancel** schließt den Dialog ohne Änderungen.

Das Speichern erfolgt in zwei Schritten. Nach **Apply** schreibt die **Save**-Schaltfläche des Elements die Änderungen in die Datei ([3.3](#33-ein-element-bearbeiten)).

- **Save** schreibt den angezeigten Vorschlag und markiert das Element als bestanden.
- **Reset** verwirft den angezeigten Vorschlag und stellt die zuletzt aus der Datei gelesenen Werte wieder her. Die Review-Empfehlung bleibt erhalten.
- Das Schließen oder Neuladen der Vorschau verwirft einen Vorschlag, der angewendet, aber nicht gespeichert wurde.

Ein fehlgeschlagenes Review zeigt den Fehler an und deaktiviert **Apply**. Die Debug-(Auge-)Schaltfläche zeigt die rohe Antwort an.

### 5.3 Ein komplettes Thema reviewen

1. Das Themen-Akkordeon wird geöffnet, und dessen Zahnrad ändert bei Bedarf das gemeinsame Review-Setup.
2. **Auto review topic** startet das Review.
3. Jedes Ergebnis erscheint im vorhandenen Review-Dialog. Der Vorschlag wird auf die sichtbaren Felder dieses Elements angewendet, gefolgt von einer kurzen Pause vor dem nächsten Element.
4. Ein abgeschlossenes Thema schließt den Dialog automatisch. Rote Elemente bleiben auf der Seite für ein individuelles **Save** oder **Reset**.

Während des Laufs sind die Seite und Seitenleiste gesperrt. **Abort** stoppt die verbleibenden Elemente und lässt den Dialog offen, um das letzte Ergebnis zu prüfen.

Das Themen-Review speichert niemals vorgeschlagene Referenzfelder. Es zeichnet nur den Review-Status im JSON auf. Jede vorgeschlagene Inhaltsänderung bleibt eine nicht gespeicherte Bearbeitung, bis **Save** des Elements sie schreibt.

### 5.4 Statusleuchten

| Leuchte | Bedeutung | Erforderliche Aktion |
| --- | --- | --- |
| Grau | Das Element hat keinen Review-Status. | Element- oder Themen-Review. |
| Rot | Der Reviewer empfiehlt eine Änderung. | Den sichtbaren Vorschlag prüfen, dann **Save** oder **Reset** am Element. |
| Grün | Das Review bestanden oder die empfohlene Korrektur wurde gespeichert. | Keine. |

---

## 6. Einen Benchmark auswerten

Die Seite **Evaluate benchmark** fügt den aufgezeichneten Antworten Bewertungen hinzu.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Seite Benchmark ausführen">

### 6.1 Schritte

Die Auswertung folgt dieser Reihenfolge:

1. Eine Datei wird ausgewählt. Der Tooltip listet ihre Kategorie, ihren Schwierigkeitsgrad, ihre Notizen und Elementanzahlen auf.
2. **Evaluate benchmark** öffnet das Setup.
3. Ein Sprachmodell wird für Sprachmodell-Vergleiche gewählt.
4. Ein lokales Embedding-Modell wird gewählt, wenn die Datei kurze Prosa-`open`-Elemente mit Key Points enthält. Das Modell benötigt eine eingebaute Kalibrierung. Das initiale kalibrierte Modell ist `Qwen3-Embedding-0.6B`.
5. Die System- und Benutzer-Prompts werden unter **Prompt customization** geprüft. Änderungen gelten für die Auswertungsanfragen.
6. Das rechte **Evaluation setup** (Generierungsparameter und **Create log**) wird angepasst und optional gespeichert.
7. Die Auswertung startet.

Auswertungseinstellungen sind getrennt von den Chat-, Create-benchmark- und Run-benchmark-Einstellungen. Die Fortschrittsmeldung zeigt das aktuelle Thema, Element und die Antwort an und bietet **Abort** an.

Das Setup des Auswertungsmodells enthält dieselben Steuerelemente **Use LoRA** und **Quick tool setting** wie Create benchmark: gespeicherte LoRA-Adapter-Scales (llama.cpp, sofern verfügbar) und eine Auswahl global aktivierter MCP-Tools. Diese Wahlen werden mit dem Evaluation setup gespeichert und gelten nur für diese Seite.

### 6.2 Wie eine jede Antwort bewertet wird

Jede Antwort wird mit einer Methode bewertet. Die Methode hängt vom Elementtyp, seinen Key Points und Toleranz, seinem Inhalt und der Antwortlänge ab. Antworten desselben Elements können verschiedene Methoden verwenden.

| Element | Bewertungsmethode |
| --- | --- |
| `exact`, ohne Toleranz | **Textvergleich:** normalisierte und strukturierte Übereinstimmung, Übereinstimmung kurzer Antworten innerhalb eines längeren Textes und Textähnlichkeit |
| `exact` mit Toleranz oder `numeric` | **Zahlenbewertung** mit Einheiten und Toleranz (eine leere `numeric`-Toleranz zählt als null) |
| `open`, kurzes strukturiertes Ergebnis | **Geordnete Vergleichsmethode:** jede erforderliche Ausgabe erhält anteilige Punkte, zum Beispiel `50` für eine von zwei Ausgaben |
| `open`, kurze Prosa mit Key Points | **Embedding-Vergleich:** Das lokale Modell misst, wie gut die Key Points und akzeptablen Referenzen abgedeckt sind |
| `open`, lange Prosa | **Sprachmodell-Vergleich:** Das Modell beurteilt die Bedeutung anhand aller Referenzquellen |
| `open`, Code-Aufgabe | **Sprachmodell-Codeauswertung:** Syntax und angefordertes Verhalten |
| `code`, Python | **Syntaxprüfung, dann Sprachmodell:** ungültiges Python erhält `0`. Gültiger Code wird dann hinsichtlich des angeforderten Verhaltens beurteilt |
| `code`, andere Sprachen | **Sprachmodell-Codeauswertung** ohne die Syntaxprüfung |
| Jede andere Kombination | Bleibt unbewertet |

- Ein Divisionszeichen innerhalb einer Formel bleibt Teil der Formel.
- Textähnlichkeit hilft bei Formulierungs- und Formelvarianten. Sie entscheidet nicht über numerische Richtigkeit, denn eine numerisch falsche Antwort kann als Text ähnlich aussehen.
- Gültige Python-Syntax beweist nicht, dass Code funktioniert; daher kann eine Syntaxprüfung allein nicht `100` ergeben.
- Code in Markdown-Zäunen wird aus dem Inneren der Zäune gelesen. Ein `exact`-Element, dessen Anfrage und Referenz eindeutig Python-Code erfordern, erhält dieselbe Syntaxprüfung. Kein anderes Element wird als Code behandelt.

**Embedding-Vergleich im Detail**

- Das Modell läuft auf dem lokalen Computer. Die Auswertung lädt nichts herunter und führt nichts remote aus.
- Jeder Key Point und jede akzeptable Referenz wird mit der Antwort verglichen. Kategorie und Frage dienen auf beiden Seiten als gemeinsamer Kontext.
- Key-Point-Abdeckung, Ähnlichkeit zur besten akzeptablen Referenz und Wortüberlappung werden kombiniert. Fehlende Zahlen, Akronyme oder Namen aus den Key Points begrenzen die Bewertung.
- Eine direkte Negationsumkehrung zwischen sich überlappenden Behauptungen ergibt `0`. Unverwandte Verwendungen eines Negationsworts machen die Antwort nicht ungültig.
- Ohne echte Unterstützung für irgendeinen Key Point ist die Bewertung `0`, wenn keine Wörter überlappen, und sonst höchstens `40` (needs review). Schwache oder widersprüchliche Abdeckung behält ihre Bewertung und wird als needs review markiert.
- Jedes unterstützte Modell hat seine eigene eingebaute Kalibrierung. Unbekannte Modelle werden abgelehnt.
- Wenn das Modell nicht geladen oder nicht ausgeführt werden kann, fällt die Bewertung auf reine Wortüberlappung zurück. Bewertungen von `25` bis `75` erfordern dann ein Review.

### 6.3 Bewertungen und Review-Markierungen

**Bewertungen**

- Bewertungen sind ganze Zahlen von `0` bis `100`. Eine exakte Übereinstimmung ergibt in der Regel `100`, eine klare Abweichung `0`, und Textähnlichkeit kann einen dazwischenliegenden Wert ergeben.
- Code: vollständig funktionierender Code ergibt `100`, unbrauchbarer Code oder ein zentraler Mangel `0`, und teilweise funktionierender Code kann eine dazwischenliegende Bewertung erhalten. Stil und nicht angeforderte Extras senken keine funktionierende Lösung.
- Antworten, die sich nur durch umgebende Leerzeichen, wiederholte Leerzeichen, Zeilenenden oder Groß-/Kleinschreibung (bei Prosa) unterscheiden, erhalten innerhalb eines Elements dieselbe Bewertung.
- Eine lange Erläuterung, die die kurze exakte Antwort enthält, behält ihren Übereinstimmungswert bei und wird als needs review markiert, da die zusätzlichen Behauptungen nicht automatisch überprüft werden können.
- Wenn jede Antwort eines Elements bei den automatischen Prüfungen `0` ergeben hat, prüft das Sprachmodell das gesamte Element erneut. Positive Ergebnisse ersetzen die Nullen.
- Referenzantwort, akzeptierte Antworten und Key Points werden zusammen verwendet. Referenzantworten und akzeptierte Antworten sind gültige Alternativen. Key Points beschreiben den Inhalt einer guten Antwort.

**Needs review**

Eine needs-review-Antwort behält ihre numerische Bewertung. Die Markierung ermöglicht die manuelle Prüfung und Filterung in den Ergebnissen ([7](#7-ergebnisse-anzeigen)). Mögliche Gründe:

| Review-Grund | Bedeutung |
| --- | --- |
| `reference_conflict` | Die Referenzantwort, die akzeptierten Antworten oder die Key Points scheinen einander oder den Fakten zu widersprechen. Die Antwort wird dennoch bewertet. Eine defekte Referenz allein kann keine richtige Antwort in eine Null verwandeln. |
| `invalid_evidence_quote` | Ein Zitat, das das Sprachmodell zur Stützung seiner Bewertung angegeben hat, wurde in der Antwort nicht gefunden. Die Bewertung bleibt erhalten. |
| `expanded_exact_answer` | Eine lange Erläuterung enthält die kurze exakte Antwort. |
| `unmatched_key_point_coverage` | Die Embedding-Bewertung fand eine schwache oder unklare Key-Point-Abdeckung. |
| `semantic_lexical_disagreement` | Bei der Embedding-Bewertung zeigen Bedeutungsnähe und Wortüberlappung in verschiedene Richtungen. |

**Was gesendet wird**

- Eine Sprachmodell-Anfrage enthält ein Element und eine Antwort. Elemente werden niemals kombiniert.
- Jedes Element mit Key Points erhält zusätzlich eine separate Referenzprüfung, ohne Modellantworten.
- Referenzdaten werden nur für den Vergleich verwendet und niemals an das getestete Modell gesendet. Bei einem Remote-Sprachmodell für die Auswertung werden die Referenzdaten und die Antwort an diesen Dienst gesendet.
- Die im Setup angezeigten Prompts sind die verwendeten Prompts. Gespeicherte Änderungen sind Teil der Auswertungs-Konfiguration.

**Was gespeichert wird**

- `score`, `evaluation_status` und `scoring_method` werden jeder Antwort in der Datei hinzugefügt. Review-Antworten erhalten zusätzlich `review_reason`.
- Zusätzliche Details (Methodenversion, Auswerter-Identität, Konfidenz, Prüfungen) werden im Auswertungsprotokoll aufbewahrt. Eine erneute Auswertung einer Datei ersetzt deren vorheriges Protokoll.
- Vorübergehende Modellfehler werden automatisch erneut versucht, bis zu dreimal.

**Wiederholungsschutz**

Eine Antwort mit einem `score` wird übersprungen, einschließlich einer leeren Bewertung. Dies verhindert eine doppelte Bewertung. Eine solche Antwort erneut zu bewerten erfordert das manuelle Entfernen ihrer Bewertung aus der Datei.

---

## 7. Ergebnisse anzeigen

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Seite Benchmark ausführen">

**Show benchmarks** listet die Dateien, die ausgewertete Antworten enthalten. Eine ausgewählte Datei wird nach Modell hinsichtlich Bewertung und Antwortzeit verglichen.

### 7.1 Steuerelemente

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Seite Benchmark ausführen">

| Steuerelement | Was es tut |
| --- | --- |
| **Chart type** | Säule, Balken, Linie, Scatter, Bubble, Radar, Doughnut, gemischt, gestapelt, Standard-Tabelle oder Fancy table. |
| **Table** | Eine kompakte Modellzusammenfassung mit demselben aktiven Bereich, denselben Metriken, derselben Aggregation und denselben Filtern wie die Diagramme. |
| **Fancy table** | Eine Vergleichsmatrix nach Aufgabe und Modell. Zellen verwenden Farbcodes für Bewertungen und zeigen die Bewertung, eine Antwortvorschau, Antwortzeit oder Geschwindigkeit, Auswertungsstatus und Bewertungsmethode. Durchschnitts- oder Medianwerte erscheinen über und unter den Aufgabenzeilen. |
| **Results scope** | Kategoriezusammenfassung, ein oder mehrere Themen oder beides. Zusammenfassungswerte bleiben visuell von Themenwerten unterschieden. |
| **Answer types** | Enthält nur `exact`, `numeric`, `open`- oder `code`-Elemente. Typen, die in der Datei fehlen, sind ausgegraut. |
| **Method** | Filtert nach der aufgezeichneten Bewertungsmethode. Modellbasierte Methoden verwenden kompakte Bezeichnungen wie **LLM**, **Embedding** und **AST + LLM** (die Python-Syntaxprüfung plus das Sprachmodell). Der Tooltip zeigt den Modellnamen an. Nur Methoden, die in der Datei vorkommen, werden angezeigt. |
| **Evaluation status** | Zeigt Antworten mit einem oder mehreren Auswertungsstatus an, z. B. **Scored** oder **Needs review**. Nur Status, die in der ausgewählten Datei vorkommen, werden angezeigt. |
| **Score banding** | Rundet angezeigte Prozentwerte auf Bereiche ein: **None** (exakte Werte), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** oder **Halves**. Ein Modus ist aktiv. Banding ändert nur die Anzeige. Bewertungen in der Datei bleiben unverändert. |
| **Merge** | Solange die Ergebnisse eines Benchmarks geöffnet sind, zeigen andere Dateien derselben Sammlung einen **Merge**-Schalter an. Ein: Die Ergebnisse dieser Datei fügen sich in die aktuelle Diagramm- und Tabellenansicht ein. Mehrere Dateien derselben Sammlung können zusammengeführt werden. Die Ansicht aktualisiert sich sofort, wenn ein Merge umgeschaltet wird. Zusammengeführte Ergebnisse werden nicht als neue Datei gespeichert. Wenn zusammengeführte Dateien unterschiedliche Schwierigkeitsgrade verwenden, erscheint ein **Difficulty**-Filter für die kombinierten Ergebnisse. |
| **Quality / Speed** | Quality zeigt Bewertungen an. Speed wird als relativer Prozentsatz (`%`, schnellstes Ergebnis = `100 %`) oder als Tokens pro Sekunde (`t/sec`) angezeigt, ausgewählt mit dem kleinen Schalter neben **Speed**. Entweder oder beides kann angezeigt werden. Der gewählte Modus `%` / `t/sec` wird für die nächste geöffnete Ergebnisansicht gemerkt. |
| **Speed weight** | Die kleine Zahl unter **Speed** legt fest, wie stark die Geschwindigkeit in das kombinierte Quality + Speed-Ergebnis eingeht. `100` ist die normale Balance. Niedrigere Werte verringern den Einfluss der Geschwindigkeit. `0` entfernt die Geschwindigkeit aus dem kombinierten Ranking, sodass ein schnelles, aber minderwertigeres Modell nicht bessere Antworten übertrifft. Der Wert wird für die nächste geöffnete Benchmark-Ansicht gemerkt. |
| **Average / Median** | Wählt die Aggregation. Die Tabelle verwendet denselben Bereich, dieselben Metriken und dieselbe Aggregation wie die Diagramme. |

---

| Normale Tabellenansicht                                                         | Fancy-Tabellenansicht                                                        | Diagrammansicht                                                         |
|--------------------------------------------------------------------------------|------------------------------------------------------------------------------|--------------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Table normal"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Table fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Chart"> |

---

**Filterklicks.** Ein normaler Klick schaltet Werte in **Results scope**, **Answer types**, **Method** und **Evaluation status** um. **Ctrl+Click** macht den geklickten Wert zum einzigen aktiven in seiner Gruppe. Jede Gruppe behält mindestens einen ausgewählten Wert. Filter gelten für Diagramme, Tabellen, Exporte sowie für Qualitäts- und Geschwindigkeitsdaten.

**Lesen der Tabellen.** In der Standardtabelle sind Qualitätsieger fett dunkelrot und Geschwindigkeitsieger fett dunkelblau. Beste Werte in der Zusammenfassungsspalte sind unterstrichen. In der **Fancy table** ist jede Zeile eine Benchmark-Aufgabe und jedes Modell hat eine eigene Spalte. Ein Hover über einer Aufgabe oder Antwortvorschau zeigt deren vollständigen Inhalt an. Die Vorschau wird nur auf dem Bildschirm gekürzt. Exporte enthalten die vollständige Originalfrage und Modellantwort.

### 7.2 Export

Exporte verwenden die aktuellen Themen, Zusammenfassung, Metriken und Aggregation.

| Format | Ergebnis |
| --- | --- |
| **SVG** | Das Diagramm als Vektorgrafik mit bearbeitbarem Text, in der angezeigten Größe und Anordnung |
| **JPG** | Ein Bild mit 2048 Pixeln Breite im Seitenverhältnis des Diagramms |
| **PDF**, **DOC**, **XLS**, **MD** | Die Daten des Diagramms als Tabelle, ohne zuvor zur Tabellenansicht zu wechseln. Fancy-table-PDF- und DOC-Exporte behalten ihre Bewertungsfarben und visuelle Hierarchie auf querformatigen A4-Seiten bei. DOC verwendet das weit verbreitete RTF-Format. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Seite Benchmark ausführen">

Diagramm-Exporte werden nach der ausgewählten Datei benannt. Exporte aus der sichtbaren Tabelle behalten ihren tabellenspezifischen Namen. Tabellenexporte enthalten vollständigen Frage- und Antworttext, auch wenn die Browseransicht eine kürzere Vorschau zeigt.

---

## 8. Dateiformat

Eine Benchmark-Datei ist eine `.json`-Datei, die direkt in `Benchmark-prompts/` abgelegt ist. Sie listet Themen auf. Jedes Thema enthält seine Elemente. Jedes Element verwendet diese Felder:

| Feld | Erforderlich | Bedeutung |
| --- | --- | --- |
| `request` | ja | Die Frage, die dem getesteten Modell angezeigt wird |
| `response` | ja | Die geprüfte Referenzantwort |
| `accepted_answers` | nein | Equivalent richtige Antworten |
| `answer_type` | empfohlen | `open`, `exact`, `numeric` oder `code` |
| `numeric_tolerance` | numerische Elemente | Erlaubte Abweichung oder leer |
| `key_points` | detaillierte `open`-Elemente | Aussagen, die die Antwort abdecken sollte, oder leer |
| `answers` | wird von Run hinzugefügt | Die aufgezeichneten Antworten (siehe unten) |

Felder, die für ein Element nicht zutreffen, bleiben mit leerem Wert in der Datei.

Jede aufgezeichnete Antwort enthält `model_name`, `model_answer` und `response_time`. Die Auswertung fügt `score`, `evaluation_status` und `scoring_method` hinzu, plus `review_reason` für needs-review-Antworten.

Inhalte aus Dateien und Modellen werden als Klartext angezeigt und können im Browser nichts ausführen.

---

## 9. Aktuelle Grenzen

- Key-Point-Bewertung mit dem Embedding-Modell erfordert ein kalibriertes lokales Modell. Widersprüche werden nur als direkte Negationsumkehrungen erkannt.
- Unbekannte Embedding-Modelle werden abgelehnt.
- Nicht verfügbar: manuelles Auflösen von needs-review-Bewertungen, ein Verlauf früherer Benchmark-Ergebnisse und Konten.

---

## 10. Fehlerbehebung

| Problem | Ursache und Lösung |
| --- | --- |
| Eine Datei fehlt in der Liste | Die `.json`-Erweiterung, das Vorhandensein der Datei direkt in `Benchmark-prompts/` und die JSON-Syntax prüfen. Danach die Seite neu laden. |
| Review-Änderungen sind nach dem erneuten Öffnen der Datei verschwunden | **Apply** schreibt die Datei nicht. Das **Save** des Elements tut es ([5.2](#52-das-review-ergebnis)). |
| Bearbeitete Elementfelder sind verschwunden | Nicht gespeicherte Bearbeitungen gehen verloren, wenn die Vorschau geschlossen oder neu geladen wird. **Save** kommt zuerst ([3.3](#33-ein-element-bearbeiten)). |
| **Apply** ist deaktiviert | Das Review ist fehlgeschlagen. Die Debug-(Auge-)Schaltfläche zeigt die rohe Antwort an. |
| **Auto review** ist für ein Element deaktiviert | Das Element hat eine Bewertung oder einen grünen Status **Review passed**. Ausgewertete oder bestandene Referenzantworten sind gegen ein weiteres automatisches Review gesperrt. |
| **Use LoRA** fehlt | Das ausgewählte Modell hat keine gespeicherten LoRA-Einstellungen. Sie werden im Chat eingerichtet (siehe chat.md, Abschnitt 1.4). |
| Die Auswertung überspringt eine Antwort | Jeder vorhandene `score` zählt als verarbeitet, einschließlich einer leeren. |
| Ein Element bleibt unbewertet | Die Kombination aus Antworttyp, Key Points und Toleranz wird nicht unterstützt ([6.2](#62-wie-eine-jede-antwort-bewertet-wird)). Die Werte werden in [3.3](#33-ein-element-bearbeiten) bearbeitet. |
| Key-Point-Bewertung meldet ein unkalibriertes Modell | `Qwen3-Embedding-0.6B` ist das kalibrierte Modell. Eine Kalibrierung kann nicht zwischen Embedding-Modellen geteilt werden. |
| Die Auswertung stoppt nach **Abort** | Erwartetes Verhalten. Bereits geschriebene Bewertungen bleiben in der Datei, und eine spätere Auswertung setzt mit dem Rest fort. |
| Eine Datei fehlt in **Show benchmarks** | Nur Dateien mit ausgewerteten Antworten werden gelistet. Eine Auswertung muss zuerst laufen. |
| Eine Filter-Schaltfläche ist ausgegraut | Der Antworttyp kommt in der ausgewählten Datei nicht vor. Status- und Methodenschaltflächen erscheinen nur, wenn ihre Werte in der Datei vorkommen. |