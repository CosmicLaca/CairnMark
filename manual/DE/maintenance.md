# Wartung

---

| <a href="../maintenance.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="maintenance.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/maintenance.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:-------------------------------------------------------------------------------------------------------------------------------:|:------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:----------------------------------------------------------------------------------------------------------------------:|
|                                                         <sub>ENG</sub>                                                          |                                                 <ins>**DEU**</ins>                                                 | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> |                                                     <sub>HUN</sub>                                                     | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Die Seite **Wartung** prüft und korrigiert lokale Daten: Modellprofile, Benchmark-JSON-Dateien und gespeicherte oder exportierte Chat-Unterhaltungen. Sie dient der Fehlerbehebung.

---

## Inhalt

1. [Übersicht](#1-übersicht)
2. [Systeminformationen](#2-systeminformationen)
3. [Modelldaten](#3-modelldaten)
4. [Benchmarks](#4-benchmarks)
5. [JSON-Werteditor](#5-json-werteditor)
6. [Unterhaltungen](#6-unterhaltungen)
7. [Hinweise und Sicherheit](#7-hinweise-und-sicherheit)

**Schnellsuche**

| Thema | Abschnitt |
| --- | --- |
| OS/CPU/RAM/GPU/VRAM-Leiste | [2](#2-systeminformationen) |
| Details zu Presets/Profilen und Aktualisierung | [3.2](#32-presetaktionen) |
| LoRA-Badge und LoRA-Setup | [3.3](#33-lora) |
| Fehlgeschlagene/inkompatible Preset-Zeilen | [3.4](#34-fehlgeschlagene-presets) |
| Lesbarer Preset-Name (statt Hash) | [3.5](#35-lesbarer-preset-name) |
| Löschen / Antworten entfernen / Bewertungen entfernen | [4.2](#42-Dateiaktionen) |
| Nur JSON-Werte bearbeiten | [5](#5-json-werteditor) |
| Gespeicherte Chats (Datenbank) | [6.1](#61-gespeichert) |
| Exportierte Chat-JSON-Dateien | [6.2](#62-exportiert) |

---

## 1. Übersicht

Die Auswahl **Features** wechselt zwischen drei Ansichten. Die Seite öffnet sich auf **Modelldaten**.

| Bereich | Zweck |
| --- | --- |
| **Modelldaten** | Listet die erkannten llama.cpp-Modellfamilien und ihre gespeicherten Preset-/Profildaten auf. Presets können aktualisiert oder gelöscht werden. |
| **Benchmarks** | Listet Benchmark-JSON-Dateien nach Fortschrittsstatus. Wartung auf Dateiebene: löschen, Antworten oder Bewertungen zurücksetzen, JSON-Werte bearbeiten. |
| **Unterhaltungen** | Listet gespeicherte und exportierte Chat-Unterhaltungen und bearbeitet deren JSON-Inhalt. |

---

## 2. Systeminformationen

Die **System**-Leiste oben zeigt einen statischen Snapshot des lokalen Rechners:

`OS | CPU | RAM | GPU | VRAM`

Die Werte sind schreibgeschützt. Die Leiste dokumentiert die Laufzeitumgebung, um das Verhalten von Modellen und Profilen zu vergleichen.

---

## 3. Modelldaten

Modelldaten sind nach Modellfamilie gruppiert. Das Ausklappen einer Familie zeigt ihre gespeicherten Preset-/Profilzeilen.

| Spalte | Bedeutung |
| --- | --- |
| **Preset** | Hash des gespeicherten Presets/Profils oder der lesbare Preset-Name, wenn einer festgelegt ist. Das Info-Symbol öffnet einen Tooltip mit ProfilDetails. Beim Bewegen über einen lesbaren Namen wird der ursprüngliche Hash angezeigt. |
| **Size** | Dateigröße des Modells, falls verfügbar. |
| **VRAM (MiB)** | Geschätzter oder aufzeichneter VRAM-Wert, falls verfügbar. |
| **Ctx.** | Kontextgröße. |
| **Inp.** | Eingabebezogene Einstellung. |
| **Flash Att.** | Status von Flash Attention. |
| **MMap** | Status von Memory-Mapping. |
| **Kv. off.** | Status des KV-Offload. |
| **LoRA** | Anzeige für gespeicherte LoRA-Konfiguration. |
| **Spec. dec.** | Unterstützung und Status von spekulativem Decoding. |
| **Refresh** | Liest die Daten des aktiven Presets erneut vom lokalen Modell-Endpunkt ein. |
| **Delete** | Löscht die gespeicherte Preset-/Profilzeile. |

### 3.1 Preset-Tooltip

Das Info-Symbol neben einem Preset zeigt die gespeicherten ProfilDetails: Modellname, VRAM, Kontext, Flags, spekulatives Decoding und weitere Werte. Der Tooltip scrollt, wenn der Inhalt lang ist.

### 3.2 Presetaktionen

| Aktion | Verfügbarkeit | Wirkung |
| --- | --- | --- |
| **Aktives Preset aktualisieren** | Nur für die aktive llama.cpp-Preset-Zeile | Liest die aktuellen Modelleigenschaften ein und aktualisiert die gespeicherten Preset-/Profildaten. |
| **Preset löschen** | Für Zeilen, in denen das Löschen zulässig ist | Entfernt die gespeicherte Preset-/Profil-JSON-Datei nach Bestätigung endgültig. |

### 3.3 LoRA

- `-` bedeutet, dass die Zeile keine gespeicherten LoRA-Daten enthält.
- Ein LoRA-Badge bedeutet, dass ein gespeichertes LoRA-Setup vorhanden ist. Beim Bewegen über das Badge wird die gespeicherte LoRA-Konfiguration angezeigt.
- In der **aktiven** Preset-Zeile öffnet das Badge das LoRA-Setup-Modal, das demselben Ablauf wie in Chat folgt. Andere Zeilen sind nur zum Ansehen.

### 3.4 Fehlgeschlagene Presets

Eine fehlgeschlagene Preset-Zeile erscheint, wenn ein gespeichertes llama.cpp-Preset/Profil für das aktuelle Modell oder Setup nicht geladen werden konnte. Die Ursache ist eine Kompatibilitätssituation zwischen Modell und Preset und kein Anwendungsfehler.

| Darstellung | Bedeutung |
| --- | --- |
| **Ausgegraute Zeile** | Das gespeicherte Preset/Profil ist als fehlgeschlagen oder inkompatibel markiert. |
| **`-` in den Spalten Service und n_ctx** | Für dieses Preset sind keine nutzbaren Fähigkeits- oder Kontextdaten vorhanden. |
| **Delete** | Entfernt die gespeicherten Daten des fehlgeschlagenen Presets/Profils. |
| **Refresh** | Nur verfügbar, wenn das fehlgeschlagene Preset das aktuelle aktive llama.cpp-Preset ist. Liest Preset- und Modelldaten erneut vom laufenden Modell ein. |

### 3.5 Lesbarer Preset-Name

Preset-Hashes bleiben für die exakte Preset-Zuordnung bestehen. Neben ihnen kann ein lesbarer Name hinzugefügt werden:

- Ein Doppelklick auf den Preset-Hash oder Namen in der Spalte **Preset** startet die Bearbeitung.
- **Enter** oder ein Klick anderswo speichert den Namen. **Esc** bricht ab.
- Ein leerer Wert wird als das Entfernen des lesbaren Namens gespeichert.

Wenn ein lesbarer Name festgelegt ist:

- Zeigt Wartung den lesbaren Namen anstelle des Hashes an.
- Zeigt Chat ihn im Modell-Preset-Label, zum Beispiel `fit_on::<preset_name>`.
- Zeigt ein Tooltip über den Namen den ursprünglichen Hash an.

---

## 4. Benchmarks

Die Ansicht Benchmarks gruppiert die JSON-Dateien aus `Benchmark-prompts/` nach Fortschrittsstatus:

| Gruppe | Bedeutung |
| --- | --- |
| **Created** | Die Benchmark-Datei enthält noch keine `answers`. |
| **Answered** | Die Benchmark-Einträge enthalten Antworten, aber keine Bewertungen. |
| **Scored** | Die Benchmark-Antworten enthalten Bewertungsdaten. |

Die Gruppen sind standardmäßig zugeklappt und werden zum Anzeigen ihrer Dateien geöffnet.

Eine DateiZeile zeigt den Dateinamen, das Label des erstellenden Modells („Creator model not recorded“, falls nicht vorhanden) und die AktionsSymbole. Beim Bewegen über eine Zeile werden die gespeicherten Metadaten angezeigt: Kategorie, Schwierigkeitsgrad, Themenanzahl, Gesamtzahl der Einträge und Notizen.

### 4.1 JSON-Editor öffnen

Das Symbol **Edit JSON values** in einer DateiZeile öffnet das EditorPanel rechts. Die Dateiliste bleibt links.

### 4.2 Dateiaktionen

| Aktion | Wo angezeigt | Wirkung |
| --- | --- | --- |
| **Edit JSON values** | Alle Gruppen | Öffnet den JSON-Werteditor für die Datei. |
| **Remove scores** | Scored | Entfernt nach Bestätigung `score`, `evaluation_status` und `scoring_method` aus allen Antworten. Die Datei wandert zu **Answered**. |
| **Remove answers** | Answered, Scored | Entfernt nach Bestätigung alle `answers` aus den Benchmark-Einträgen. Die Datei wandert zu **Created**. |
| **Delete** | Alle Gruppen | Löscht die Benchmark-JSON-Datei nach Bestätigung endgültig. |

Destruktive Aktionen erfordern eine Bestätigung.

---

## 5. JSON-Werteditor

Der Editor ändert **nur Werte**. Schlüssel und Struktur sind schreibgeschützt.

### 5.1 Bearbeitungsablauf

1. **Edit JSON values** öffnet die Datei.
2. Der JSON-Baum wird ausgeklappt und zugeklappt.
3. Das Symbol **Stift** neben einem Wert öffnet diesen zur Bearbeitung als Rohtext in einer Mehzeilen-Eingabe.
4. **Save (Diskette)** übernimmt den Wert im Editor. **Revert (Pfeil)** bricht diese Wertebearbeitung ab.
5. **Save JSON** in der Editor-Fußzeile schreibt die Änderungen in die Datei.

### 5.2 Verhalten

- **Save** und **Revert** pro Wertänderung ändern nur den EditorStatus. Die Datei bleibt unverändert, bis **Save JSON** ausgeführt wird.
- **Reset** in der Fußzeile stellt im Editor den zuletzt geladenen oder gespeicherten DateiInhalt wieder her.
- **Close** in der Fußzeile schließt das EditorPanel.
- String-Werte mit Zeilenumbrüchen zeigen ihre Umbrüche im Ansichtsmodus an.
- Eingezäunte Code-Block-Strings und Antwortwerte mit `answer_type: "code"` werden im Ansichtsmodus als Codeblöcke dargestellt. Beim Bearbeiten wird auf Rohtext umgeschaltet.

---

## 6. Unterhaltungen

Die Ansicht Unterhaltungen bietet Zugriff auf Chat-JSON-Daten in zwei Gruppen:

| Gruppe | Quelle |
| --- | --- |
| **Saved** | Gespeicherte Chats, die in der lokalen Datenbank abgelegt sind |
| **Exported** | JSON-Dateien im Ordner `Exported-chat` |

Die Gruppen sind standardmäßig zugeklappt und werden zum Anzeigen ihrer Einträge geöffnet. Die Registerkartenüberschriften sind alphabetisch sortiert, unabhängig von der Groß-/Kleinschreibung.

### 6.1 Gespeichert

Jede Registerkarte für einen gespeicherten Chat zeigt eine Zusammenfassung:

| Feld | Bedeutung |
| --- | --- |
| **Request-response pairs** | Anzahl der Nutzeranfragen im gespeicherten Chat |
| **Requests** | Anzahl der Nutzernachrichten |
| **Responses** | Anzahl der Assistentennachrichten |
| **Last saved** | Zuletzt gespeicherter Zeitstempel aus der lokalen Datenbank |
| **First request** | Zeitstempel der ersten Nutzeranfrage |
| **Last request** | Zeitstempel der letzten Nutzeranfrage |

Unter der Zusammenfassung zeigt der Editor **JSON file editing** das JSON des ausgewählten gespeicherten Chats. Er funktioniert wie der Benchmark-JSON-Editor (Abschnitt 5): Baumansicht, Inline-Bearbeitung nur von Werten, **Save JSON** und **Reset**. **Save JSON** aktualisiert den Datensatz des gespeicherten Chats in der lokalen Datenbank.

### 6.2 Exportiert

Eine Registerkarte für einen exportierten Chat zeigt dieselben Zusammenfassungsfelder. **Last exported** übernimmt den Wert des Zeitstempels der exportierten JSON-Datei.

Unter der Zusammenfassung zeigt der Editor **JSON file editing** den Inhalt der ausgewählten exportierten JSON-Datei an. **Save JSON** aktualisiert die entsprechende Datei in `Exported-chat/`.

---

## 7. Hinweise und Sicherheit

- Wartungsaktionen ändern oder löschen lokale Dateien und Daten. Lösch- und Entfernungsaktionen sind nicht umkehrbar.
- Der JSON-Editor korrigiert Werte. Er benennt keine Schlüssel um und strukturiert kein JSON um.
- Bearbeitungen von Unterhaltungen ändern gespeicherte Chat-Datenbanksätze oder exportierte JSON-Dateien.
- Eine versehentlich ausgeführte destruktive Aktion kann nur aus einem Backup oder einer Kopie der Benchmark- oder Profildateien rückgängig gemacht werden.