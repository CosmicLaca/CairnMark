# Maintenance

---

| <a href="maintenance.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/maintenance.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/maintenance.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/maintenance.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/maintenance.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/maintenance.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/maintenance.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/maintenance.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="DA/maintenance.md"><img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/maintenance.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:-------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                    <ins>**ENG**</ins>                                                     | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

The Maintenance page inspects and corrects local data: model profiles, benchmark JSON files, and saved or exported chat conversations. It serves troubleshooting.

---

## Contents

1. [Overview](#1-overview)
2. [System info](#2-system-info)
3. [Model data](#3-model-data)
4. [Benchmarks](#4-benchmarks)
5. [JSON value editor](#5-json-value-editor)
6. [Conversations](#6-conversations)
7. [Notes and safety](#7-notes-and-safety)

**Quick find**

| Topic | Section |
| --- | --- |
| OS/CPU/RAM/GPU/VRAM strip | [2](#2-system-info) |
| Preset/profile details and refresh | [3.2](#32-preset-actions) |
| LoRA badge and LoRA setup | [3.3](#33-lora) |
| Failed/incompatible preset rows | [3.4](#34-failed-presets) |
| Friendly preset name (instead of hash) | [3.5](#35-friendly-preset-name) |
| Delete / remove answers / remove scores | [4.2](#42-file-actions) |
| Edit JSON values only | [5](#5-json-value-editor) |
| Saved chats (database) | [6.1](#61-saved) |
| Exported chat JSON files | [6.2](#62-exported) |

---

## 1. Overview

The **Features** selector switches between three views. The page opens on **Model data**.

| Area | Purpose |
| --- | --- |
| **Model data** | Lists discovered llama.cpp model families and their saved preset/profile data. Presets can be refreshed or deleted. |
| **Benchmarks** | Lists benchmark JSON files by progress state. File-level maintenance: delete, reset answers or scores, edit JSON values. |
| **Conversations** | Lists saved and exported chat conversations and edits their JSON content. |

---

## 2. System info

The **System** strip at the top shows a static snapshot of the local machine:

`OS | CPU | RAM | GPU | VRAM`

The values are read-only. The strip documents the runtime environment for comparing model and profile behavior.

---

## 3. Model data

Model data is grouped by model family. Expanding a family shows its saved preset/profile rows.

| Column | Meaning |
| --- | --- |
| **Preset** | Saved preset/profile hash, or the friendly preset name when one is set. The info icon opens a tooltip with profile details. Hovering a friendly name shows the original hash. |
| **Size** | Model file size, when available. |
| **VRAM (MiB)** | Estimated or recorded VRAM value, when available. |
| **Ctx.** | Context size. |
| **Inp.** | Input-related setting. |
| **Flash Att.** | Flash attention state. |
| **MMap** | Memory-map state. |
| **Kv. off.** | KV offload state. |
| **LoRA** | Saved LoRA configuration indicator. |
| **Spec. dec.** | Speculative decoding support and state. |
| **Refresh** | Re-reads the active preset data from the local model endpoint. |
| **Delete** | Deletes the saved preset/profile row. |

### 3.1 Preset tooltip

The info icon next to a preset shows the saved profile details: model name, VRAM, context, flags, speculative decoding, and further values. The tooltip scrolls when the content is long.

### 3.2 Preset actions

| Action | Availability | Effect |
| --- | --- | --- |
| **Refresh active preset** | Active llama.cpp preset row only | Reads the current model properties and updates the saved preset/profile data. |
| **Delete preset** | Rows where deletion is allowed | Removes the saved preset/profile JSON file permanently, after confirmation. |

### 3.3 LoRA

- `-` means that the row has no saved LoRA data.
- A LoRA badge means that a saved LoRA setup exists. Hovering the badge shows the saved LoRA configuration.
- On the **active** preset row, the badge opens the LoRA setup modal, which follows the same flow as in Chat. Other rows are view-only.

### 3.4 Failed presets

A failed preset row appears when a saved llama.cpp preset/profile could not be loaded for the current model or setup. The cause is a model/preset compatibility situation and not an application error.

| Appearance | Meaning |
| --- | --- |
| **Greyed row** | The saved preset/profile is marked as failed or incompatible. |
| **`-` in service and n_ctx columns** | No usable capability or context data exists for that preset. |
| **Delete** | Removes the saved failed preset/profile data. |
| **Refresh** | Available only when the failed preset is the current active llama.cpp preset. Re-reads preset and model data from the running model. |

### 3.5 Friendly preset name

Preset hashes stay in place for exact preset matching. A readable friendly name can be added beside them:

- A double click on the preset hash or name in the **Preset** column starts editing.
- **Enter** or a click elsewhere saves the name. **Esc** cancels.
- An empty value, saved, removes the friendly name.

With a friendly name set:

- Maintenance shows the friendly name instead of the hash.
- Chat shows it in the model preset label, for example `fit_on::<preset_name>`.
- A tooltip on the name shows the original hash.

---

## 4. Benchmarks

The Benchmarks view groups the JSON files from `Benchmark-prompts/` by progress state:

| Group | Meaning |
| --- | --- |
| **Created** | The benchmark file has no `answers` yet. |
| **Answered** | The benchmark items contain answers but no scores. |
| **Scored** | The benchmark answers contain score data. |

Groups are collapsed by default and open to show their files.

A file row shows the filename, the creator model label ("Creator model not recorded" when missing), and action icons. Hovering a row shows the saved metadata: category, difficulty, topic counts, total items, and notes.

### 4.1 Open JSON editor

The **Edit JSON values** icon on a file row opens the editor panel on the right. The file list stays on the left.

### 4.2 File actions

| Action | Where shown | Effect |
| --- | --- | --- |
| **Edit JSON values** | All groups | Opens the JSON value editor for the file. |
| **Remove scores** | Scored | Removes `score`, `evaluation_status`, and `scoring_method` from all answers, after confirmation. The file moves to **Answered**. |
| **Remove answers** | Answered, Scored | Removes all `answers` from the benchmark items, after confirmation. The file moves to **Created**. |
| **Delete** | All groups | Deletes the benchmark JSON file permanently, after confirmation. |

Destructive actions require confirmation.

---

## 5. JSON value editor

The editor changes **values only**. Keys and structure are read-only.

### 5.1 Editing workflow

1. **Edit JSON values** opens the file.
2. The JSON tree expands and collapses.
3. The **pen** icon next to a value opens it for editing as raw text in a multiline input.
4. **Save (floppy)** applies the value in the editor. **Revert (arrow)** cancels that value edit.
5. **Save JSON** in the editor footer writes the changes to the file.

### 5.2 Behavior

- **Save** and **Revert** per value change the editor state only. The file stays unchanged until **Save JSON**.
- **Reset** in the footer restores the last loaded or saved file content in the editor.
- **Close** in the footer closes the editor panel.
- String values with newlines show their line breaks in view mode.
- Fenced code-block strings and `answer_type: "code"` response values render as code blocks in view mode. Editing switches to raw text.

---

## 6. Conversations

The Conversations view gives access to chat JSON data in two groups:

| Group | Source |
| --- | --- |
| **Saved** | Saved chats stored in the local database |
| **Exported** | JSON files in the `Exported-chat` folder |

Groups are collapsed by default and open to show their items. Tab headers are sorted alphabetically, ignoring case.

### 6.1 Saved

Each saved chat tab shows a summary:

| Field | Meaning |
| --- | --- |
| **Request-response pairs** | Number of user requests in the saved chat |
| **Requests** | Number of user messages |
| **Responses** | Number of assistant messages |
| **Last saved** | Last saved timestamp from the local database |
| **First request** | Timestamp of the first user request |
| **Last request** | Timestamp of the last user request |

Below the summary, the **JSON file editing** editor shows the JSON of the selected saved chat. It works like the benchmark JSON editor (section 5): tree view, value-only inline editing, **Save JSON**, and **Reset**. **Save JSON** updates the saved chat record in the local database.

### 6.2 Exported

An exported chat tab shows the same summary fields. **Last exported** takes its value from the timestamp of the exported JSON file.

Below the summary, the **JSON file editing** editor shows the content of the selected exported JSON file. **Save JSON** updates the corresponding file in `Exported-chat/`.

### 6.3 Delete conversation

Each Saved and Exported tab header includes a small trash icon.

- Click the trash icon to delete that conversation.
- A confirmation prompt appears before deletion. **Cancel** keeps the conversation.
- **Accept** removes a Saved chat permanently from the local database, or removes an Exported chat permanently from the `Exported-chat` folder.

---

## 7. Notes and safety

- Maintenance actions modify or delete local files and data. Delete and Remove actions are irreversible.
- The JSON editor corrects values. It renames no keys and restructures no JSON.
- Conversation edits change saved chat database records or exported JSON files.
- A mistaken destructive action is undone only from a backup or copy of the benchmark or profile files.
