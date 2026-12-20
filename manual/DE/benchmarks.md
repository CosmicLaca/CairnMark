# Benchmark-Workflow

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="benchmarks.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/benchmarks.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark speichert Benchmark-Fragensätze als einfache JSON-Dateien, die Ihnen gehören. Dieses Handbuch behandelt den gesamten Prozess: einen Satz erstellen, durchsuchen und bearbeiten, gegen Modelle ausführen, die aufgezeichneten Antworten bewerten und die Ergebnisse vergleichen.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Benchmark-Browser und Vorschau">

<hr>

## Inhalt

1. [Überblick](#1-überblick)
2. [Einen Benchmark erstellen](#2-einen-benchmark-erstellen)
3. [Dateien durchsuchen und bearbeiten](#3-dateien-durchsuchen-und-bearbeiten)
4. [Einen Benchmark ausführen](#4-einen-benchmark-ausführen)
5. [Auto-Review (optional)](#5-auto-review-optional)
6. [Einen Benchmark bewerten](#6-einen-benchmark-bewerten)
7. [Ergebnisse anzeigen](#7-ergebnisse-anzeigen)
8. [Dateiformat](#8-dateiformat)
9. [Aktuelle Grenzen](#9-aktuelle-grenzen)
10. [Fehlerbehebung](#10-fehlerbehebung)

**Schnellsuche**

| Ich möchte | Gehe zu |
| --- | --- |
| Die Begriffe und Antworttypen verstehen | [1.3](#13-wichtige-begriffe) |
| Einen Fragensatz generieren | [2.1](#21-schritte) |
| Eine erwartete Antwort oder eine Element-Einstellung ändern | [3.3](#33-ein-element-bearbeiten) |
| Eine Datei gegen ein Modell ausführen | [4.1](#41-schritte) |
| Ein Modell ein Element prüfen lassen | [5](#5-auto-review-optional) |
| Die aufgezeichneten Antworten bewerten | [6.1](#61-schritte) |
| Wissen, wie eine Antwort bewertet wird | [6.2](#62-wie-jede-antwort-bewertet-wird) |
| Eine Markierung „Prüfung erforderlich“ verstehen | [6.3](#63-bewertungen-und-prüfmarkierungen) |
| Modelle in Diagrammen oder Tabellen vergleichen | [7](#7-ergebnisse-anzeigen) |
| Wissen, was passiert, wenn ich etwas erneut ausführe | [1.5](#15-erneute-durchläufe-und-sperren) |
| Eine fehlende Datei beheben | [10](#10-fehlerbehebung) |

---

## 1. Überblick

### 1.1 Der Prozess auf einen Blick

| Schritt | Seite | Ergebnis |
| --- | --- | --- |
| 1. Erstellen | **Benchmark-JSON erstellen** | Eine neue `.json`-Datei |
| 2. Durchsuchen und bearbeiten | **Benchmark ausführen** | Vorschau, Dateidetails, bearbeitete Element-Einstellungen |
| 3. Ausführen | **Benchmark ausführen** | Modellantworten und Antwortzeiten werden in der Datei gespeichert |
| 4. Review (optional) | **Benchmark ausführen**, Element-Header | Vorgeschlagene Korrekturen für ein Element |
| 5. Bewerten | **Benchmark bewerten** | Bewertungen werden zu den aufgezeichneten Antworten hinzugefügt |
| 6. Anzeigen | **Benchmarks anzeigen** | Diagramme, Tabellen und Exporte |

### 1.2 Bevor Sie beginnen

- Richten Sie einen Provider ein und aktivieren Sie mindestens ein Modell unter **Modelle einrichten**. Sie benötigen eines, um zu erstellen, auszuführen, zu prüfen und zu bewerten.
- Um detaillierte `open`-Antworten mit Kernpunkten zu bewerten, muss das lokale Embedding-Modell `Qwen3-Embedding-0.6B` verfügbar sein (siehe [6.2](#62-wie-jede-antwort-bewertet-wird)).

### 1.3 Wichtige Begriffe

| Begriff | Bedeutung |
| --- | --- |
| **Element** | Eine Frage mit ihrer Referenzantwort und ihren Einstellungen, innerhalb eines Themas. |
| **Referenzantwort** | Die validierte korrekte Antwort (das Feld `response`). Sie wird niemals an das zu benchmarkende Modell gesendet. |
| **Akzeptierte Antworten** | Andere korrekte Schreibweisen derselben Antwort, z. B. `x = 10` für `10`. |
| **Antworttyp** | `exact`: ein korrekter Wert oder Name. `numeric`: eine Zahl, die innerhalb einer Toleranz gerundet sein kann. `open`: eine Erläuterung mit vielen gültigen Formulierungen. `code`: eine Quellcode-Implementierung, deren Syntax und Verhalten geprüft werden. |
| **Numerische Toleranz** | Die erlaubte Abweichung einer numerischen Antwort, als Bruchteil (`0.01` bedeutet 1 %). Leer bedeutet keine Toleranz. |
| **Kernpunkte** | Kurze Aussagen, die in einer guten `open`-Antwort enthalten sein sollten. Sie helfen zu messen, wie viel des erwarteten Inhalts eine Antwort abdeckt. |
| **Bewertung (Score)** | Eine ganze Zahl von `0` bis `100`, die der Modellantwort bei der Bewertung hinzugefügt wird. |
| **Prüfung erforderlich** | Eine unsichere Bewertung. Sie bleibt verwendbar und wird markiert, damit Sie sie ansehen können (siehe [6.3](#63-bewertungen-und-prüfmarkierungen)). |

### 1.4 Wo Dateien gespeichert werden

| Speicherort | Inhalt |
| --- | --- |
| `Benchmark-prompts/` | Ihre Benchmark-`.json`-Dateien. CairnMark sucht nur in diesem Ordner, nicht in Unterordnern. |
| `Benchmark-prompts/logs/` | Optionale Protokolle über Erstellung, Durchläufe und Bewertungen. |
| `System-prompts/` | Prompt-Vorlagen, die Sie in jedem Schritt prüfen und bearbeiten können: `create_benchmark-SYSTEM.md` und `create_benchmark-USER.md`, `review_system.md` und `review_user.md`, `evaluate_benchmark-SYSTEM.md` und `evaluate_benchmark-USER.md`. |

### 1.5 Erneute Durchläufe und Sperren

| Aktion | Was passiert |
| --- | --- |
| Eine Datei erneut ausführen | Neue Antworten werden hinzugefügt. Frühere Antworten bleiben erhalten. |
| Erneut bewerten | Nur Antworten ohne `score` werden bewertet. Vorhandene Bewertungen bleiben erhalten, auch eine leere. |
| Eine Bewertung abbrechen | Bereits geschriebene Bewertungen bleiben. Eine spätere Bewertung setzt bei den verbleibenden Antworten fort. |
| Ein Element automatisch prüfen | Nicht mehr möglich, sobald eine Antwort in diesem Element eine Bewertung hat oder das Element das Review bereits bestanden hat. |
| Ein Review anwenden | Speichert den Review-Status, behält vorgeschlagene Feldänderungen aber nur in der Ansicht. Verwenden Sie die **Save**-Funktion des Elements, um diese Änderungen zu schreiben. |
| Dieselbe Datei erneut bewerten | Das vorherige Bewertungsprotokoll für diese Datei wird ersetzt, nicht ergänzt. |

---

## 2. Einen Benchmark erstellen

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Seite Benchmark erstellen">

### 2.1 Schritte

1. Wählen Sie eine vorhandene Kategorie oder erstellen Sie eine neue.
2. Wählen Sie Easy, Normal oder Hard.
3. Wählen Sie ein aktiviertes Modell.
4. Wählen Sie die zulässigen Antworttypen und ob detaillierte `open`-Antworten Kernpunkte verwenden dürfen.
5. Fügen Sie ein oder mehrere Themen hinzu und die Anzahl der Frage-Antwort-Paare für jedes.
6. Prüfen Sie die System- und Benutzer-Prompts. Ihre Bearbeitungen werden für diese Erstellung verwendet.
7. Passen Sie bei Bedarf die Seitenleiste **Benchmark-Setup** an ([2.2](#22-einstellungen)).
8. Generieren Sie die Datei.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Seite Benchmark erstellen">

Der Fortschritt folgt den Themen, während das Modell schreibt. **Abort** in der Fortschrittsmeldung stoppt die Erstellung. Die neue Datei wird in `Benchmark-prompts/` zusammen mit ihrer Kategorie, ihrem Schwierigkeitsgrad, ihrem Generierungs-Prompt und ihrem Modell gespeichert.

### 2.2 Einstellungen

Die rechte Seitenleiste **Benchmark-Setup** wirkt sich nur auf die Benchmark-Erstellung aus, nicht auf Chat oder Benchmark ausführen.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Seite Benchmark erstellen">

| Einstellung | Wirkung |
| --- | --- |
| **Gewünschter Antworttyp** | Jede Kombination aus `open`, `exact`, `numeric` und `code`, mit mindestens einer Auswahl. Die gewählten Typen werden gleichmäßig über die Datei gemischt. Eine Referenz, die Quellcode ist, wird immer als `code` gespeichert, auch wenn `code` nicht ausgewählt wurde. Alle vier sind standardmäßig aktiviert. |
| **Detaillierte, lange Antworten zulassen** | Verfügbar bei `open`. Ein: open-Elemente dürfen Kernpunkte enthalten. Aus: open-Elemente haben keine Kernpunkte. Standardmäßig ein. |
| **Generierungsparameter** | Temperature, Top P, Top K und Min P. Für jeden Versuch wird ein neuer Zufall-Seed verwendet. |
| **Mehr Varianten** | Ein: Jeder Versuch zieht Temperature, Top P, Top K und Min P zufällig aus Bereichen ([siehe unten](#zufällige-parameterbereiche)). Aus: Ihre eingegebenen Werte werden exakt verwendet. |
| **Ähnlichkeitsschwelle** | Von `0.1` bis `1.0`, Standard `0.8`. Ein neues Element, das einem früheren im selben Thema zu ähnlich ist, wird erneut versucht. Niedrigere Werte sind strenger. Wenn drei Versuche über der Schwelle bleiben, wird das am wenigsten ähnliche Kandidat behalten und die Generierung fortgesetzt. |
| **Weitere Parameter festlegen** | Öffnet den Dialog *Zusätzliche Modellparameter*. **Set** fügt dessen Werte zu den Erstellungsanfragen hinzu. **Unset** entfernt sie. |
| **LoRA verwenden** (llama.cpp) | Wird angezeigt, wenn das ausgewählte Modell gespeicherte LoRA-Einstellungen hat. Ein: verwendet die gespeicherten Skalierungen. Aus: Die Adapter bleiben mit Skalierung `0` geladen. |
| **Schnelle Tool-Einstellung** | Wählt die Tools, die das Modell während der Generierung verwenden darf. Nur Tools werden gelistet, die systemweit aktiviert sind. Wählen Sie einen Dienst, um dessen einzelne Tools auszuwählen. Standardmäßig aus. |
| **Protokoll erstellen** | Schreibt jeden Anfrageversuch, jede Antwort und jeden abgelehnten Kandidaten nach `Benchmark-prompts/logs/`, gruppiert nach Hauptthema. Ein unterbrochener Durchlauf hinterlässt trotzdem sein Protokoll. |
| **Setup speichern** | Speichert die Generierungsparameter, Mehr Varianten und deren Bereiche, die Ähnlichkeitsschwelle und die Wahl des Protokolls für Ihren nächsten Besuch. |

Das ausgewählte Modell, die Tools und die LoRA-Wahl werden beim Erstellen eines Benchmarks gemerkt.

#### Zufällige Parameterbereiche

Das Setup-Zahnrad neben **Mehr Varianten** öffnet den Bereichs-Editor.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Seite Benchmark erstellen">

- Standardwerte: Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Grenzen: Temperature `0–2`, Top P und Min P `0–1`, Top K `0–200`. Jeder Minimumswert darf seinen Maximalwert nicht überschreiten.
- **Save** im Editor wendet die Bereiche nur auf die aktuelle Seite an. Verwenden Sie **Setup speichern**, um sie für den nächsten Besuch zu behalten. **Cancel** verwirft Ihre Bearbeitungen.

### 2.3 Wie die Generierung funktioniert

- Jedes Element ist eine unabhängige Modell-Anfrage. Es werden nur die Prompts gesendet, ohne Chat-Verlauf.
- Jedes generierte Element wird geprüft, bevor es gespeichert wird. Es benötigt eine Frage und eine Referenzantwort; Listenfelder müssen Text enthalten; numerische Elemente müssen eine Toleranz von `0.001` bis `0.05` haben, andere Elemente dürfen keine haben. Ungültige Elemente werden erneut generiert (bis zu vier Versuche) und ersetzt, sodass die Anzahl der gewünschten Paare beibehalten wird.
- Doppelte und leere akzeptierte Antworten werden entfernt. Code-Referenzen werden als reiner Quellcode ohne Markdown-Zäune gespeichert, und numerische Code-Aufgaben müssen einen echten Eingabewert enthalten.
- Tools werden nur verwendet, wenn Sie sie in **Schnelle Tool-Einstellung** ausgewählt haben und die globale Tool-Richtlinie sie erlaubt.

---

## 3. Dateien durchsuchen und bearbeiten

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Benchmark-Browser und Vorschau">

### 3.1 Durchsuchen und Vorschau

Die Seite **Benchmark ausführen** listet die `.json`-Dateien in `Benchmark-prompts/`. Ihre Kategorie- und Schwierigkeitsfilter stammen aus den gespeicherten Details jeder Datei.

- Eine Dateikarte zeigt, welcher Provider und welches Modell die Datei erstellt hat (`provider::model`).
- Der Hover-Tooltip zeigt Kategorie, Schwierigkeit, Notizen (sofern vorhanden), jedes Hauptthema mit seiner Elementanzahl und die Gesamtzahl der Elemente.
- **Benchmark anzeigen** öffnet eine Vorschau von Themen, Fragen, Referenzantworten und aufgezeichneten Antworten. Es wird kein Modell ausgeführt.

### 3.2 Dateidetails bearbeiten

Wählen Sie eine Datei, um ihre Kategorie, ihren Schwierigkeitsgrad, ihre Notizen, ihren Generierungs-Prompt und ihren Modellnamen zu bearbeiten. Kategorie-Namen sind nicht case-sensitiv. Eine Kategorie, die Sie erstellen, bevor eine Datei sie verwendet, wird beibehalten.

### 3.3 Ein Element bearbeiten

In der Vorschau zeigt jedes Element unter seiner Frage und Referenzantwort bearbeitbare Felder. Nur Werte können bearbeitet werden. Die Frage selbst bleibt unverändert.

| Feld | Editor |
| --- | --- |
| `answer_type` | Wählen Sie `open`, `exact`, `numeric` oder `code` |
| `numeric_tolerance` | Eine Zahl oder leer |
| `accepted_answers` | Liste von Zeilen (Zeilen hinzufügen und entfernen) |
| `key_points` | Liste von Zeilen (Zeilen hinzufügen und entfernen) |

- **Save** schreibt die Änderungen des aktuellen Elements in die Datei.
- **Reset** stellt die Werte wieder her, die das Element beim Laden hatte.
- Ungespeicherte Bearbeitungen gehen verloren, wenn die Vorschau geschlossen oder neu geladen wird.
- Der Text-Editor der Referenzantwort hat seinen eigenen sofortigen Speichermechanismus.

---

## 4. Einen Benchmark ausführen

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Seite Benchmark ausführen">

### 4.1 Schritte

1. Wählen Sie eine Datei und klicken Sie auf **Benchmark erstellen**. Trotz seiner Beschriftung öffnet diese Schaltfläche das Run-Setup für die Datei, nicht die Erstellungsseite.
2. Wählen Sie im linken Panel **Benchmark-Setup erstellen** ein aktiviertes Modell.
3. Prüfen Sie den System-Prompt.
4. Passen Sie die rechte Seitenleiste **Benchmark-Setup** an.
5. Optional: Aktivieren Sie die Protokollierung.
6. Klicken Sie auf **Benchmark ausführen**.

Die Fortschrittsmeldung über dem Setup zeigt das bearbeitete Element an. **Abort** stoppt den Durchlauf.

Die Seite hat zwei Setup-Bereiche: **Benchmark-Setup erstellen** (links) enthält das Modell und den Prompt, und **Benchmark-Setup** (rechts) enthält die nur für den Durchlauf bestimmten Generierungsparameter und Optionen.

### 4.2 Run-Einstellungen

- Die Seitenleiste enthält Temperature, Top P, Top K, Seed und Min P, mit einem Schalter, um den Seed zu randomisieren.
- **Setup speichern** speichert diese Werte und die Wahl des **Protokolls** für Ihren nächsten Besuch. Sie sind getrennt von den Chat- und Benchmark-Erstellen-Einstellungen.
- **Weitere Parameter festlegen** ist für Modelle, die zusätzliche unterstützte Parameter benötigen. **Set** fügt die Dialogwerte zu den Run-Anfragen hinzu. **Unset** entfernt sie.
- Mit aktiviertem **Protokoll erstellen** werden Logs nach `Benchmark-prompts/logs/` geschrieben.

### 4.3 Was gesendet und gespeichert wird

- Jede Anfrage sendet nur die Frage des Elements an das Modell. Die Referenzantwort und alle anderen Felder bleiben lokal.
- Die Antwort des Modells, ihr Name und die Antwortzeit werden zu den Antworten des Elements hinzugefügt. Ein späterer Durchlauf fügt weitere Antworten hinzu und überschreibt frühere niemals.
- Alle anderen Inhalte der Datei bleiben erhalten.

---

## 5. Auto-Review (optional)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Seite Benchmark ausführen">

Auto-Review prüft Benchmark-Fragen und Referenzdaten vor der Bewertung. Öffnen Sie **Benchmark anzeigen**, expandieren Sie ein Thema und verwenden Sie dann entweder:

- **Auto-Review** im Header eines Elements, um ein Frage-Antwort-Paar zu prüfen; oder
- **Thema automatisch prüfen** im Themen-Header, um jedes infrage kommende Element in diesem Thema zu prüfen.

Elemente, deren Modellantworten bereits einen `score` enthalten, sind gesperrt. Elemente, die das Review bestanden haben, werden ebenfalls übersprungen, sodass eine spätere Themenprüfung nur ungeprüfte Elemente und Elemente erfasst, bei denen Änderungen noch empfohlen werden.

### 5.1 Einstellungen

Die Zahnrad-Schaltfläche öffnet **Auto-Review-Einstellungen**.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Seite Benchmark ausführen">

| Einstellung | Wirkung |
| --- | --- |
| **Review-Modell** | Das Modell, das die Prüfung durchführt. |
| **Auto-Review-System-Prompt** | Bearbeitbar. **Auf Standard zurücksetzen** stellt den ursprünglichen Prompt wieder her. |
| **Auto-Review-Benutzer-Prompt** | Eine Vorschau, die Sie vor einem Durchlauf bearbeiten können. Sie wird mit dem Element (Frage, andere Felder, Kategorie, Thema, Schwierigkeit) gefüllt, selbst aber nicht gespeichert. |
| **Review-Generierungsparameter festlegen** | Parameter, die nur für Reviews verwendet werden. |
| **LoRA verwenden** | Wird nur angezeigt, wenn das Review-Modell gespeicherte LoRA-Einstellungen hat (siehe [chat.md, Abschnitt 1.4](chat.md#14-lora-adapters-llamacpp)). Standardmäßig aus. Der Icon-Tooltip listet die gespeicherten Namen und Skalierungen auf. LoRA wird nur verwendet, wenn das laufende llama.cpp-Modell es unterstützt. |

**Einstellungen speichern** behält das Review-Modell, den System-Prompt, die Parameter und die LoRA-Wahl. Element-Review und Themen-Review teilen sich diese Einstellungen; das Zahnrad in einem jeden Header öffnet dasselbe Setup.

### 5.2 Das Review-Ergebnis

Beim Ausführen von Auto-Review öffnet sich **Prüfung überprüfen**.

1. Während das Modell antwortet, stoppt **Abort** das Review.
2. Ein abgeschlossenes Review zeigt eine kurze Erläuterung und die vorgeschlagene Änderung als Diff mit Zeilennummern.
3. Das Anfrage-Icon zeigt die gesendete Anfrage an. Sie wird nicht gespeichert.
4. **Edit**, **Save** und **Cancel** ändern den Vorschlag nur innerhalb des Dialogs.
5. **Apply** aktualisiert das Element in der Ansicht, einschließlich der Referenzantwort. Es schreibt die Datei nicht.
6. **Cancel** schließt den Dialog ohne Änderungen.

**Speichern erfordert zwei Schritte.** Nach **Apply** verwenden Sie die **Save**-Schaltfläche des Elements, um die Änderungen in die Datei zu schreiben ([3.3](#33-ein-element-bearbeiten)).

- **Save** schreibt den angezeigten Vorschlag und markiert das Element als bestanden.
- **Reset** verwirft den angezeigten Vorschlag und stellt die zuletzt aus der Datei gelesenen Werte wieder her. Es löscht die Review-Empfehlung nicht.
- Das Schließen oder Neuladen der Vorschau verwirft jeden Vorschlag, der angewendet, aber nicht gespeichert wurde.

Wenn das Review fehlschlägt, wird der Fehler angezeigt und **Apply** ist deaktiviert. Die Debug-(Auge-)Schaltfläche zeigt die rohe Antwort an.

### 5.3 Ein komplettes Thema prüfen

1. Öffnen Sie das Themen-Akkordeon und verwenden Sie dessen Zahnrad, wenn Sie das gemeinsame Review-Setup ändern müssen.
2. Klicken Sie auf **Thema automatisch prüfen**.
3. Verfolgen Sie jedes Ergebnis im vorhandenen Review-Dialog. CairnMark wendet den Vorschlag auf die sichtbaren Felder dieses Elements an und hält kurz inne, bevor es fortfährt.
4. Ein abgeschlossenes Thema schließt den Dialog automatisch. Prüfen Sie die roten Elemente auf der Seite und verwenden Sie deren einzelne **Save**- oder **Reset**-Schaltflächen.

Während des Durchlaufs sind die Seite und Seitenleiste gesperrt, um zu verhindern, dass eine Navigation die Sequenz unterbricht. **Abort** stoppt die verbleibenden Elemente und lässt den Dialog geöffnet, damit Sie das letzte Ergebnis ansehen können.

Themen-Reviews speichern niemals automatisch vorgeschlagene Referenzfelder. Es wird nur der Review-Status in der JSON aufgezeichnet; jede vorgeschlagene Inhaltsänderung bleibt eine ungespeicherte Frontend-Bearbeitung, bis Sie die **Save**-Schaltfläche dieses Elements drücken.

### 5.4 Statusleuchten

| Leuchte | Bedeutung | Was zu tun ist |
| --- | --- | --- |
| Grau | Das Element hat noch keinen Review-Status. | Führen Sie ein Element- oder Themen-Review durch. |
| Rot | Der Prüfer empfiehlt eine Änderung. | Sehen Sie sich den sichtbaren Vorschlag an und dann **Save** oder **Reset** für das Element. |
| Grün | Das Review ist bestanden, oder Sie haben die empfohlene Korrektur gespeichert. | Kein weiteres Review erforderlich. |

---

## 6. Einen Benchmark bewerten

Die Seite **Benchmark bewerten** fügt den aufgezeichneten Antworten Bewertungen hinzu.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Seite Benchmark ausführen">

### 6.1 Schritte

1. Wählen Sie eine Datei. Der Tooltip listet ihre Kategorie, ihren Schwierigkeitsgrad, ihre Notizen und Elementanzahlen auf.
2. Klicken Sie auf **Benchmark bewerten**, um das Setup zu öffnen.
3. Wählen Sie das Sprachmodell, das für Sprachmodell-Vergleiche verwendet wird.
4. Wählen Sie ein lokales Embedding-Modell, wenn die Datei kurze Prosa-`open`-Elemente mit Kernpunkten enthält. Das Modell muss eine eingebaute Kalibrierung haben; das ursprünglich kalibrierte Modell ist `Qwen3-Embedding-0.6B`.
5. Prüfen Sie die System- und Benutzer-Prompts unter **Prompt-Anpassung**. Ihre Bearbeitungen werden für die Bewertungsanfragen verwendet.
6. Passen Sie das rechte **Bewertungs-Setup** (Generierungsparameter und **Protokoll erstellen**) an und speichern Sie es, wenn Sie es behalten möchten.
7. Starten Sie die Bewertung.

Bewertungseinstellungen sind getrennt von den Chat-, Benchmark-Erstellen- und Benchmark-Ausführen-Einstellungen. Die Fortschrittsmeldung zeigt das aktuelle Thema, Element und die Antwort an und bietet **Abort** an.

### 6.2 Wie jede Antwort bewertet wird

Jede Antwort wird mit einer Methode bewertet, die aus dem Typ des Elements, seinen Kernpunkten und seiner Toleranz sowie seinem Inhalt und der Länge der Antwort gewählt wird. Antworten im selben Element können daher verschiedene Methoden verwenden.

| Element | Bewertungsmethode |
| --- | --- |
| `exact`, ohne Toleranz | **Textvergleich:** normalisierte und strukturierte Übereinstimmung, Übereinstimmung kurzer Antworten innerhalb eines längeren Textes und Textähnlichkeit |
| `exact` mit Toleranz oder `numeric` | **Zahlenbewertung** mit Einheiten und Toleranz (eine leere `numeric`-Toleranz zählt als null) |
| `open`, kurzes strukturiertes Ergebnis | **Geordnete Vergleichsmethode:** jede erforderliche Ausgabe erhält anteilige Punkte, z. B. `50` für eine von zwei Ausgaben |
| `open`, kurze Prosa mit Kernpunkten | **Embedding-Vergleich:** das lokale Modell misst, wie gut die Kernpunkte und akzeptablen Referenzen abgedeckt sind |
| `open`, lange Prosa | **Sprachmodell-Vergleich:** das Modell bewertet die Bedeutung anhand aller Referenzquellen |
| `open`, Code-Aufgabe | **Sprachmodell-Codebewertung:** Syntax und angefordertes Verhalten |
| `code`, Python | **Syntaxprüfung, dann Sprachmodell:** ungültiges Python erhält `0`; gültiger Code wird dann hinsichtlich des angeforderten Verhaltens bewertet |
| `code`, andere Sprachen | **Sprachmodell-Codebewertung** ohne die Syntaxprüfung |
| Jede andere Kombination | Bleibt unbewertet |

- Ein Divisionszeichen innerhalb einer Formel bleibt Teil der Formel.
- Textähnlichkeit hilft bei Formulierungs- und Formelvarianten, entscheidet aber niemals über numerische Richtigkeit: eine numerisch falsche Antwort kann als Text sehr ähnlich aussehen.
- Gültige Python-Syntax allein beweist niemals, dass der Code funktioniert, daher kann eine Syntaxprüfung für sich allein nicht `100` ergeben.
- Code in Markdown-Zäunen wird aus dem Inneren der Zäune gelesen. Falsch getippte `exact`-Elemente, deren Anfrage und Referenz eindeutig Python-Code erfordern, erhalten dieselbe Syntaxprüfung. Andere Elemente werden niemals nur deshalb als Code behandelt, weil sie geparst werden könnten.

**Embedding-Vergleich im Detail**

- Das Modell läuft auf Ihrem Computer. Während der Bewertung wird nichts heruntergeladen oder remote ausgeführt.
- Jeder Kernpunkt und jede akzeptable Referenz wird mit der Antwort verglichen. Kategorie und Frage sind auf beiden Seiten gemeinsamer Kontext.
- Kernpunkt-Abdeckung, Ähnlichkeit zur besten akzeptablen Referenz und Wortüberlappung werden kombiniert. Wenn Zahlen, Akronyme oder Namen aus den Kernpunkten fehlen, wird die Bewertung begrenzt.
- Eine direkte Negationsumkehrung zwischen überlappenden Aussagen ergibt `0`. Unabhängige Verwendung eines Negationsworts macht die Antwort nicht ungültig.
- Wenn kein Kernpunkt echte Unterstützung hat, ist die Bewertung `0`, wenn keine Wörter überlappen, und höchstens `40` (Prüfung erforderlich), wenn sie überlappen. Schwache oder widersprüchliche Abdeckung behält ihre Bewertung und wird als prüfung erforderlich markiert.
- Jedes unterstützte Modell hat seine eigene eingebaute Kalibrierung. Unbekannte Modelle werden abgelehnt.
- Wenn das Modell nicht geladen oder nicht ausgeführt werden kann, greift CairnMark auf nur Wortüberlappung zurück. Bewertungen von `25` bis `75` erfordern dann eine Prüfung.

### 6.3 Bewertungen und Prüfmarkierungen

**Bewertungen**

- Bewertungen sind ganze Zahlen von `0` bis `100`. Eine exakte Übereinstimmung ergibt normalerweise `100`, eine klare Abweichung `0`, und Textähnlichkeit kann einen dazwischenliegenden Wert ergeben.
- Code: vollständig funktionsfähiger Code ergibt `100`, unbrauchbarer Code oder ein zentraler Mangel `0`, und teilweise funktionsfähiger Code kann eine dazwischenliegende Bewertung erhalten. Stil und nicht angeforderte Extras senken keine funktionierende Lösung.
- Antworten, die sich nur durch umgebenden Leerraum, wiederholten Leerraum, Zeilenenden oder Groß-/Kleinschreibung (in Prosa) unterscheiden, erhalten innerhalb eines Elements dieselbe Bewertung.
- Eine lange Erläuterung, die die kurze exakte Antwort enthält, behält ihren Übereinstimmungswert, wird aber als prüfung erforderlich markiert, da die zusätzlichen Aussagen nicht automatisch überprüft werden können.
- Wenn alle Antworten in einem Element bei den automatischen Prüfungen `0` ergeben haben, prüft das Sprachmodell das gesamte Element erneut, und positive Ergebnisse ersetzen die Nullen.
- Die Referenzantwort, alle akzeptierten Antworten und die Kernpunkte werden zusammen verwendet. Referenzantworten und akzeptierte Antworten sind gültige Alternativen. Kernpunkte beschreiben, was eine gute Antwort enthalten sollte.

**Prüfung erforderlich**

Eine Antwort, die eine Prüfung erfordert, **behält ihre numerische Bewertung**. Sie wird markiert, damit Sie sie ansehen können, und Sie können sie in den Ergebnissen filtern ([7](#7-ergebnisse-anzeigen)). Gründe, die Sie sehen könnten:

| Prüfungsgrund | Bedeutung |
| --- | --- |
| `reference_conflict` | Die Referenzantwort, akzeptierten Antworten oder Kernpunkte scheinen einander oder den Fakten zu widersprechen. Die Antwort wird trotzdem bewertet, und eine defekte Referenz allein kann keine korrekte Antwort in eine Null verwandeln. |
| `invalid_evidence_quote` | Ein Zitat, das das Sprachmodell zur Stützung seiner Bewertung angegeben hat, konnte in der Antwort nicht gefunden werden. Die Bewertung bleibt erhalten. |
| `expanded_exact_answer` | Eine lange Erläuterung enthält die kurze exakte Antwort. |
| `unmatched_key_point_coverage` | Die Embedding-Bewertung fand eine schwache oder unklare Kernpunkt-Abdeckung. |
| `semantic_lexical_disagreement` | Bei der Embedding-Bewertung zeigen Bedeutungsähnlichkeit und Wortüberlappung in verschiedene Richtungen. |

**Was gesendet wird**

- Eine Sprachmodell-Anfrage enthält ein Element und eine Antwort. Elemente werden niemals kombiniert.
- Jedes Element mit Kernpunkten erhält auch eine separate Referenzprüfung, ohne Modellantworten.
- Die Referenzdaten werden nur für den Vergleich verwendet und niemals an das zu benchmarkende Modell gesendet. Wenn Sie ein remote Sprachmodell wählen, werden die Referenzdaten und die Antwort an diesen Dienst gesendet.
- Die im Setup angezeigten Prompts sind die verwendeten, sodass Ihre gespeicherten Bearbeitungen Teil der Bewertungskonfiguration sind.

**Was gespeichert wird**

- `score`, `evaluation_status` und `scoring_method` werden jeder Antwort in der Datei hinzugefügt. Review-Antworten erhalten auch `review_reason`.
- Zusätzliche Details (Methodenversion, Bewerter-Identität, Konfidenz, Prüfungen) werden im Bewertungsprotokoll aufbewahrt. Eine erneute Bewertung einer Datei ersetzt deren vorheriges Protokoll.
- Vorübergehende Modellfehler werden automatisch erneut versucht, bis zu dreimal.

**Wiederholungsschutz**

Eine Antwort, die bereits einen `score` hat, wird übersprungen, auch wenn die Bewertung leer ist. Dies verhindert eine doppelte Bewertung. Um eine solche Antwort erneut zu bewerten, korrigieren Sie die Datei von Hand und entfernen Sie zuerst ihre Bewertung.

---

## 7. Ergebnisse anzeigen

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Seite Benchmark ausführen">

**Benchmarks anzeigen** listet die Dateien, die bewertete Antworten enthalten. Wählen Sie eine Datei, um Modelle nach Bewertung und Antwortzeit zu vergleichen.

### 7.1 Steuerungen

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Seite Benchmark ausführen">

| Steuerung | Was sie tut |
| --- | --- |
| **Diagrammtyp** | Balken, horizontale Balken, Linie, Scatter, Bubble, Radar, Donut, gemischt, gestapelt, Standard-Tabelle oder Fancy-Tabelle. |
| **Tabelle** | Eine kompakte Modellzusammenfassung mit demselben aktiven Bereich, denselben Metriken, derselben Aggregation und denselben Filtern wie die Diagramme. |
| **Fancy-Tabelle** | Eine Aufgaben-nach-Modell-Vergleichsmatrix. Zellen verwenden Farbcodes für Bewertungen und enthalten die Bewertung, eine Antwortvorschau, Antwortzeit oder Geschwindigkeit, Bewertungsstatus und Bewertungsmethode. Durchschnitts- oder Medianergebnisse erscheinen über und unter den Aufgabenzeilen. |
| **Ergebnisbereich** | Kategoriezusammenfassung, ein oder mehrere Themen oder beides. Zusammenfassungswerte bleiben visuell von Themenwerten unterscheidbar. |
| **Antworttypen** | Nur `exact`, `numeric`, `open`- oder `code`-Elemente einschließen. In der Datei fehlende Typen werden ausgegraut. |
| **Methode** | Nach der aufgezeichneten Bewertungsmethode filtern. Modellbasierte Methoden verwenden kompakte Bezeichnungen wie **LLM**, **Embedding** und **AST + LLM** (die Python-Syntaxprüfung plus das Sprachmodell). Fahren Sie mit der Maus darüber, um den Modellnamen zu sehen. Nur Methoden, die in der Datei vorhanden sind, werden angezeigt. |
| **Bewertungsstatus** | Antworten mit einem oder mehreren Bewertungsstatus anzeigen, z. B. **Bewertet** oder **Prüfung erforderlich**. Nur Status, die in der ausgewählten Datei vorhanden sind, werden angezeigt. |
| **Bewertungsbänderung** | Zeigt angezeigte Prozentwerte in Bändern an: **Keine** (exakte Werte), **Zehner**, **15-Punkte** (0, 15, 30, 45, 60, 75, 90, 100), **Fünftel**, **Viertel**, **Drittel** oder **Hälften**. Ein Modus ist aktiv. Die Einteilung ändert nur die Anzeige. Sie ändert niemals Bewertungen in der Datei. |
| **Qualität / Geschwindigkeit** | Qualität zeigt Bewertungen an. Geschwindigkeit rechnet die Antwortzeit in einen relativen Prozentsatz um, wobei das schnellste angezeigte Ergebnis `100%` ist. Zeigen Sie eines oder beides an. |
| **Durchschnitt / Median** | Wählen Sie die Aggregation. Die Tabelle verwendet denselben Bereich, dieselben Metriken und dieselbe Aggregation wie die Diagramme. |

---

| Normale Tabellenansicht                                                          | Fancy-Tabellenansicht                                                         | Diagrammansicht                                                         |
|--------------------------------------------------------------------------------|------------------------------------------------------------------------------|--------------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Tabelle normal"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Tabelle fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Diagramm"> |
 
---

**Filter durch Klicken.** Ein normaler Klick schaltet Werte in **Ergebnisbereich**, **Antworttypen**, **Methode** und **Bewertungsstatus** um. **Strg+Klick** macht den geklickten Wert zum einzigen aktiven in seiner Gruppe. Jede Gruppe behält mindestens einen ausgewählten Wert. Die Filter gelten für Diagramme, Tabellen, Exporte sowie für Qualitäts- und Geschwindigkeitsdaten.

**Tabellen lesen.** In der Standard-Tabelle sind Qualitätsieger fett dunkelrot und Geschwindigkeitsieger fett dunkelblau. Beste Werte in der Zusammenfassungsspalte sind unterstrichen. In der **Fancy-Tabelle** ist jede Zeile eine Benchmark-Aufgabe und jedes Modell hat eine eigene Spalte. Fahren Sie mit der Maus über eine Aufgabe oder Antwortvorschau, um deren vollständigen Inhalt zu lesen. Die Vorschau wird nur auf dem Bildschirm gekürzt; Exporte enthalten immer die vollständige Originalfrage und Modellantwort.

### 7.2 Export

Exporte verwenden Ihre aktuellen Themen, Zusammenfassung, Metriken und Aggregation.

| Format | Ergebnis |
| --- | --- |
| **SVG** | Das Diagramm als Vektorgrafik mit bearbeitbarem Text, in der angezeigten Größe und Anordnung |
| **JPG** | Ein Bild mit 2048 Pixel Breite im Seitenverhältnis des Diagramms |
| **PDF**, **DOC**, **XLS**, **MD** | Die Daten des Diagramms als Tabelle. Sie müssen nicht zuerst zur Tabellenansicht wechseln. Fancy-Tabellen-PDF- und DOC-Exporte bewahren ihre Bewertungsfarben und visuelle Hierarchie auf Querformat-A4-Seiten auf. DOC verwendet das weit verbreitete RTF-Format. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Seite Benchmark ausführen">

Diagramm-Exporte werden nach der ausgewählten Datei benannt. Exporte aus der sichtbaren Tabelle behalten ihren tabellenspezifischen Namen. Tabellen-Exporte enthalten vollständigen Frage- und Antworttext, auch wenn die Browser-Ansicht eine kürzere Vorschau anzeigt.

---

## 8. Dateiformat

Eine Benchmark-Datei ist eine `.json`-Datei, die direkt in `Benchmark-prompts/` platziert ist. Sie listet Themen auf, jedes Thema enthält seine Elemente, und jedes Element verwendet diese Felder:

| Feld | Erforderlich | Bedeutung |
| --- | --- | --- |
| `request` | ja | Die Frage, die dem zu benchmarkenden Modell angezeigt wird |
| `response` | ja | Die validierte Referenzantwort |
| `accepted_answers` | nein | Entsprechend korrekte Antworten |
| `answer_type` | empfohlen | `open`, `exact`, `numeric` oder `code` |
| `numeric_tolerance` | numerische Elemente | Erlaubte Abweichung oder leer |
| `key_points` | detaillierte `open`-Elemente | Aussagen, die in der Antwort enthalten sein sollten, oder leer |
| `answers` | von Run hinzugefügt | Die aufgezeichneten Antworten (siehe unten) |

Felder, die für ein Element nicht zutreffen, bleiben leer und werden nicht entfernt.

Jede aufgezeichnete Antwort enthält `model_name`, `model_answer` und `response_time`. Nach der Bewertung enthält sie auch `score`, `evaluation_status` und `scoring_method`, plus `review_reason` für Antworten, die eine Prüfung erfordern.

Inhalte aus Dateien und Modellen werden als Klartext angezeigt, sodass sie in Ihrem Browser nichts ausführen können.

---

## 9. Aktuelle Grenzen

- Die Kernpunkt-Bewertung mit dem Embedding-Modell erfordert ein kalibriertes lokales Modell und erkennt keine Widersprüche über direkte Negationsumkehrungen hinaus.
- Unbekannte Embedding-Modelle werden abgelehnt.
- Noch nicht verfügbar: manuelle Auflösung von prüfungsbedürftigen Bewertungen, ein Verlauf früherer Benchmark-Ergebnisse und Konten.

---

## 10. Fehlerbehebung

| Problem | Ursache und Lösung |
| --- | --- |
| Eine Datei fehlt in der Liste | Prüfen Sie die `.json`-Erweiterung, dass sich die Datei direkt in `Benchmark-prompts/` befindet, und die JSON-Syntax. Laden Sie dann die Seite neu. |
| Review-Änderungen sind nach dem erneuten Öffnen der Datei verschwunden | **Apply** schreibt die Datei nicht. Verwenden Sie die **Save**-Schaltfläche des Elements ([5.2](#52-das-review-ergebnis)). |
| Bearbeitete Elementfelder sind verschwunden | Ungespeicherte Bearbeitungen gehen verloren, wenn die Vorschau geschlossen oder neu geladen wird. Verwenden Sie zuerst **Save** ([3.3](#33-ein-element-bearbeiten)). |
| **Apply** ist deaktiviert | Das Review ist fehlgeschlagen. Verwenden Sie die Debug-(Auge-)Schaltfläche, um die rohe Antwort zu lesen. |
| **Auto-Review** ist für ein Element deaktiviert | Dieses Element hat bereits eine Bewertung oder einen grünen **Review bestanden**-Status. Bewertete oder bestandene Referenzantworten sind gegen ein weiteres automatisches Review gesperrt. |
| **LoRA verwenden** fehlt | Das ausgewählte Modell hat keine gespeicherten LoRA-Einstellungen. Richten Sie sie im Chat ein (siehe chat.md, Abschnitt 1.4). |
| Die Bewertung überspringt eine Antwort | Jeder vorhandene `score` gilt als bereits verarbeitet, auch ein leerer. |
| Ein Element bleibt unbewertet | Die Kombination aus Antworttyp, Kernpunkten und Toleranz wird nicht unterstützt ([6.2](#62-wie-jede-antwort-bewertet-wird)). Prüfen Sie sie in [3.3](#33-ein-element-bearbeiten). |
| Die Kernpunkt-Bewertung meldet ein unkalibriertes Modell | Wählen Sie `Qwen3-Embedding-0.6B`. Kalibrierung kann nicht zwischen Embedding-Modellen geteilt werden. |
| Die Bewertung stoppt nach **Abort** | Das ist erwartet. Bereits geschriebene Bewertungen bleiben in der Datei, und eine spätere Bewertung setzt mit dem Rest fort. |
| Eine Datei fehlt in **Benchmarks anzeigen** | Nur Dateien, die bewertete Antworten enthalten, werden gelistet. Führen Sie zuerst eine Bewertung durch. |
| Eine Filterschaltfläche ist ausgegraut | Dieser Antworttyp kommt in der ausgewählten Datei nicht vor. Status- und Methodenschaltflächen werden nur angezeigt, wenn ihre Werte in der Datei vorkommen. |