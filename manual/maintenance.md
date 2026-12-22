# Maintenance

---

| <a href="maintenance.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

The Maintenance page provides developer/admin tools for inspecting local model profiles, benchmark JSON files, and saved/exported chat conversations. It is intended for development and troubleshooting workflows.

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

| Area | Purpose |
| --- | --- |
| **Model data** | Inspect discovered llama.cpp model families and saved preset/profile data; refresh or delete local preset data. |
| **Benchmarks** | Inspect benchmark JSON files by progress state and perform file-level maintenance (delete, reset answers/scores, edit JSON values). |
| **Conversations** | Inspect saved and exported chat conversations and edit their JSON content. |

Use the **Features** selector to switch between **Model data**, **Benchmarks**, and **Conversations**. The page opens on **Model data** by default.

---

## 2. System info

The top **System** strip shows a static snapshot of the local machine:

`OS | CPU | RAM | GPU | VRAM`

Use it to confirm the runtime environment before comparing model/profile behavior. Values are read-only.

---

## 3. Model data

Model data is grouped by model family. Expand a family to see saved preset/profile rows.

| Column | Meaning |
| --- | --- |
| **Preset** | Saved preset/profile hash (or friendly preset name, if set). The info icon opens a tooltip with profile details. Hover a friendly name to see the original hash. |
| **Size** | Model file size (when available). |
| **VRAM (MiB)** | Estimated/recorded VRAM value (when available). |
| **Ctx.** | Context size. |
| **Inp.** | Input-related setting. |
| **Flash Att.** | Flash attention state. |
| **MMap** | Memory-map state. |
| **Kv. off.** | KV offload state. |
| **LoRA** | Saved LoRA configuration indicator. |
| **Spec. dec.** | Speculative decoding support/state. |
| **Refresh** | Re-read active preset data from the local model endpoint. |
| **Delete** | Delete the saved preset/profile row. |

### 3.1 Preset tooltip

Hover the info icon next to a preset to view saved profile details (model name, VRAM, context, flags, speculative decoding, etc.). The tooltip is scrollable for long content.

### 3.2 Preset actions

| Action | Availability | Effect |
| --- | --- | --- |
| **Refresh active preset** | Active llama.cpp preset row only | Reads current model properties and updates the saved preset/profile data. |
| **Delete preset** | Rows where delete is allowed | Permanently removes the saved preset/profile JSON file after confirmation. |

### 3.3 LoRA

- `-` means no saved LoRA data for that row.
- A LoRA badge means saved LoRA setup exists.
- Hover the badge to inspect the saved LoRA configuration.
- Click the badge only on the **active** preset row to open the LoRA setup modal (same LoRA setup flow as Chat). Non-active rows are view-only.

### 3.4 Failed presets

Failed/incompatible preset rows appear when a saved llama.cpp preset/profile could not be loaded for the current model/setup (this is a model/preset compatibility situation, not an application error).

| What you see | Meaning |
| --- | --- |
| **Greyed row** | The saved preset/profile is marked as failed/incompatible. |
| **`-` in service and n_ctx columns** | No usable capability/context data is available for that failed preset. |
| **Delete** | Removes the saved failed preset/profile data. |
| **Refresh** | Available only when the failed preset is the current active llama.cpp preset; re-reads preset/model data from the running model. |

### 3.5 Friendly preset name

Preset hashes are kept for exact preset matching, but you can add a readable friendly name.

1. On the Maintenance page, double-click the preset hash/name in the **Preset** column.
2. Type the friendly name.
3. Press **Enter** or click outside to save. Press **Esc** to cancel.
4. Clear the value and save to remove the friendly name.

When a friendly name exists:

- Maintenance shows the friendly name instead of the hash.
- Chat shows the friendly name in the model preset label (for example `fit_on::<preset_name>`).
- Hover the friendly name to see the original hash in a tooltip.

---

## 4. Benchmarks

The Benchmarks view groups JSON files from `Benchmark-prompts/` by progress state:

| Group | Meaning |
| --- | --- |
| **Created** | Benchmark file has no `answers` yet. |
| **Answered** | Benchmark items contain answers, but no scores. |
| **Scored** | Benchmark answers contain score data. |

Groups are collapsed by default. Open a group to see its files.

Each file row shows the filename, creator model label (or "Creator model not recorded"), and action icons. Hover a file row to see saved metadata (category, difficulty, topic counts, total items, notes).

### 4.1 Open JSON editor

Click the **Edit JSON values** icon on a file row to open the editor panel on the right. The file list remains on the left.

### 4.2 File actions

| Action | Where shown | Effect |
| --- | --- | --- |
| **Edit JSON values** | All groups | Opens the JSON value editor for the selected file. |
| **Remove scores** | Scored | Removes `score`, `evaluation_status`, and `scoring_method` from all answers after confirmation. File moves to **Answered**. |
| **Remove answers** | Answered, Scored | Removes all `answers` from benchmark items after confirmation. File moves to **Created**. |
| **Delete** | All groups | Permanently deletes the benchmark JSON file after confirmation. |

Destructive actions require confirmation.

---

## 5. JSON value editor

The JSON editor is designed for safe data correction: it edits **values only** (keys/structure remain read-only).

### 5.1 Editing workflow

1. Open a file with **Edit JSON values**.
2. Expand/collapse the JSON tree as needed.
3. Click the **pen** icon next to a value.
4. Edit the raw value in the multiline input.
5. Click **Save (floppy)** to apply the value in the editor, or **Revert (arrow)** to cancel that value edit.
6. Click **Save JSON** in the editor footer to write changes to the file.

### 5.2 Behavior notes

- Per-value **Save/Revert** updates only the current editor state (not the file).
- Footer **Save JSON** writes the file.
- Footer **Reset** restores the last loaded/saved file content in the editor.
- Footer **Close** closes the editor panel.
- String values containing newlines are shown with line breaks in view mode.
- Fenced code-block strings and `answer_type: "code"` response values are rendered as code blocks in view mode; editing switches to raw text.

---

## 6. Conversations

The Conversations view provides access to chat JSON data in two groups:

| Group | Source |
| --- | --- |
| **Saved** | Saved chats stored in the local database. |
| **Exported** | JSON files stored in the `Exported-chat` folder. |

Groups are collapsed by default. Open a group to see its items. Tab headers are sorted alphabetically (case-insensitive).

### 6.1 Saved

Each saved chat tab shows a summary:

| Field | Meaning |
| --- | --- |
| **Request-response pairs** | Number of user requests in the saved chat. |
| **Requests** | Number of user messages. |
| **Responses** | Number of assistant messages. |
| **Last saved** | Last saved timestamp from the local database. |
| **First request** | Timestamp of the first user request. |
| **Last request** | Timestamp of the last user request. |

Below the summary, the **JSON file editing** editor shows the selected saved chat JSON. The editor uses the same value-editing behavior as the benchmark JSON editor (5): tree view, value-only inline edit, **Save JSON**, and **Reset**. Saving updates the saved chat record in the local database.

### 6.2 Exported

Each exported chat tab shows the same summary fields, with **Last exported** taken from the exported JSON file timestamp.

Below the summary, the **JSON file editing** editor shows the selected exported JSON file content. Saving updates the corresponding file in `Exported-chat/`.

---

## 7. Notes and safety

- Maintenance actions can modify or delete local files/data. Use them intentionally, especially Delete/Remove actions.
- The JSON editor is for value fixes; it does not rename keys or restructure JSON.
- Conversation JSON edits affect saved chat database records or exported JSON files. Use them intentionally.
- If a destructive action was performed by mistake, restore from your own backup/copy of the benchmark or profile files.
