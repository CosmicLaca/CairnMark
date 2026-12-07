# Benchmark workflow

CairnMark stores benchmark prompt sets as user-owned JSON files. The workflow has four steps: create a file, browse and edit it, run it against a model, and optionally review items with a model.

## Contents

1. [Overview](#1-overview)
2. [Create benchmark JSON](#2-create-benchmark-json)
3. [Browse and edit files](#3-browse-and-edit-files)
4. [Run a benchmark](#4-run-a-benchmark)
5. [Auto review](#5-auto-review)
6. [File expectations](#6-file-expectations)
7. [Current limits](#7-current-limits)
8. [Troubleshooting](#8-troubleshooting)

**Quick find**

| I want to | Go to |
| --- | --- |
| Generate a prompt set | [2.1](#21-steps) |
| Use tools or a LoRA while generating | [2.2](#22-creation-settings) |
| Change an expected answer or an item field | [3.3](#33-edit-item-fields) |
| Run a file against a model | [4.1](#41-steps) |
| See what a model receives and what is stored | [4.3](#43-what-is-sent-and-stored) |
| Let a model check an item | [5](#5-auto-review) |
| Fix a missing file | [8](#8-troubleshooting) |

---

## 1. Overview

| Step | Page | Result |
| --- | --- | --- |
| Create | **Create benchmark JSON** | A new `.json` file in `Benchmark-prompts/` |
| Browse and edit | **Run benchmark** | Preview, metadata, and item field edits |
| Run | **Run benchmark** | Model answers and response times stored in the file |
| Review | **Run benchmark** (item header) | Proposed fixes for one item |

Benchmark files live directly in `Benchmark-prompts/`. Prompt templates are in `System-prompts/`. Optional logs go to `Benchmark-prompts/logs/`.

---

## 2. Create benchmark JSON

<img src="create-benchmark.jpg" width="82%" alt="Create benchmark page">

### 2.1 Steps

1. Choose an existing category or create a new one.
2. Select Easy, Normal, or Hard.
3. Choose an enabled model.
4. Add one or more topics and the number of request-response pairs for each.
5. Review the system and user prompt templates. The defaults are `System-prompts/create_benchmark-SYSTEM.md` and `create_benchmark-USER.md`.
6. Adjust the **Benchmark setup** sidebar if needed (2.2).
7. Generate the file.

Progress follows the topics while the model streams JSON. CairnMark extracts the first valid JSON value and writes it atomically to `Benchmark-prompts/`. Category, difficulty, generation prompt, and model are saved with the file as metadata.

### 2.2 Creation settings

The right-hand **Benchmark setup** sidebar controls only benchmark creation. It does not change the Chat or Run benchmark settings.

| Setting | Effect |
| --- | --- |
| Generation parameters | Temperature, Top P, Top K, Seed, and Min P. The randomize switch beside Seed decides whether the entered seed is used or CairnMark generates one for the request. |
| **Save setup** | Stores the generation parameters and the **Create log** choice. They are restored on the next visit. |
| **Set more parameters** | Opens the Additional model parameters dialog. **Set** adds its parameters to creation requests. **Unset** removes all additional parameters, and the main sidebar values stay in use. |
| **Use LoRA** (llama.cpp) | Appears when the selected model has saved LoRA settings. On: uses the saved scales. Off: sends the saved adapters with scale `0`. Saved when you create the benchmark. |
| **Quick tool setting** | Chooses MCP tools for generation from the global MCP setup (enabled tools, policy, automatic-scope and guidance settings). Only tools enabled system-wide are listed. Select a service to choose its subtools. Saved as the creation tool scope when you create the benchmark. Starts off when no saved tool data exists. |
| **Create log** | Records request bodies and raw JSON responses of the whole creation under `Benchmark-prompts/logs/`, grouped by the benchmark's main topic. |

The selected model is remembered when you create the benchmark and restored when a saved selection is available.

### 2.3 How generation works

- Every generation step is an independent model request.
- A request contains only the benchmark system prompt and the current user prompt with its placeholders filled. No conversation history is sent.
- MCP tools are used only when they are selected in **Quick tool setting** and allowed by the global MCP policy.

---

## 3. Browse and edit files

<img src="view-benchmark.jpg" width="82%" alt="Benchmark browser and preview">

### 3.1 Browse and preview

The Run benchmark page lists `.json` files directly inside `Benchmark-prompts/`. Category and difficulty filters come from the saved metadata. A preview shows topics, requests, expected responses, and recorded answers without running a model.

### 3.2 Edit file metadata

Select a file to edit its category, difficulty, notes, generation prompt, and model name. Category names are matched case-insensitively. A category you create before any benchmark uses it is stored under that name.

### 3.3 Edit item fields

In the **View benchmark** preview each item shows editable metadata fields below the request and response. Only values are editable. Keys and the original `request` stay unchanged.

| Field | Editor |
| --- | --- |
| `answer_type` | Selection from allowed values. [List the allowed values.] |
| `numeric_tolerance` | A number, or empty |
| `accepted_answers` | Row-by-row list (add and remove rows) |
| `key_points` | Row-by-row list (add and remove rows) |

- **Save** writes the current item's changes to the benchmark file.
- **Reset** restores the item's originally loaded values.
- Unsaved edits are discarded when the preview is closed or reloaded.
- The response text editor has its own immediate save.

---

## 4. Run a benchmark

<img src="run-benchmark.jpg" width="82%" alt="Run benchmark page">

### 4.1 Steps

1. Select a benchmark file and click **Create benchmark** to open its setup.
2. Choose an enabled model in the left **Create benchmark setup** panel.
3. Review the system prompt.
4. Adjust the right-hand **Benchmark setup** sidebar.
5. Optionally enable logging.
6. Click **Run benchmark**.

The page has two separate setup areas:

- **Create benchmark setup** (left): the selected file's model and prompt controls.
- **Benchmark setup** (right): run-only generation parameters, the logging option, and the setup actions.

### 4.2 Run settings

The right-hand sidebar has Temperature, Top P, Top K, Seed, and Min P, including the randomize-seed switch.

- **Save setup** stores these values and the **Create log** choice. They are restored on the next visit and are separate from the Chat and Create benchmark settings.
- **Set more parameters** is for models that need additional supported parameters. **Set** includes the dialog values in run requests. **Unset** removes them and leaves only the main sidebar parameters.
- With **Create log** on, logs are written to `Benchmark-prompts/logs/`.

### 4.3 What is sent and stored

- Each request sends only the item's `request` value to the model.
- The expected `response`, evaluation fields, and every other JSON key stay local.
- The model answer and response time are recorded in the item's `answers` array. [State whether a second run appends or overwrites, and which fields (for example the model name) each entry records.]
- The file is replaced atomically in its original directory. Unknown keys such as `answer_type` are preserved.

---

## 5. Auto review

The **Auto review** control in an item's header opens a review flow for that item.

### 5.1 Review settings

The wheel button opens **Auto review settings**.

| Setting | Effect |
| --- | --- |
| **Review model** | The model that performs the review. |
| **Auto review system prompt** | Editable. The default comes from `System-prompts/review_system.md`, and a saved custom prompt overrides it. **Reset to default** removes the saved prompt and reloads the file. |
| **Auto review user prompt** | A preview that is editable before a run but not saved. The template comes from `System-prompts/review_user.md` and is filled with the item context: `request`, the review JSON without `request`, category, topic, and difficulty. |
| **Set review generation parameters** | Parameters for reviews only, saved separately from the tag-generation settings. |
| **Use LoRA** | Appears only when the review model has saved LoRA settings (the same saved setup as in the chat, see [chat.md, section 1.4](chat.md#14-lora-adapters-llamacpp)). The icon tooltip lists the saved names and scales. Default: off. On: sends the saved scales. Off: sends scale `0`. LoRA is included only when the running llama.cpp model reports a `--lora` runtime argument. |

**Save settings** stores the review model, system prompt, review generation parameters, and the **Use LoRA** state. They load when the modal opens.

### 5.2 Review result

Running Auto review opens **Check the review**.

- While the model responds, **Abort** stops the review.
- A result shows a short explanation and a proposed JSON diff. The diff uses git-style changes with line numbers and highlights the `request` line. `\n` is soft-wrapped for display only.
- The ready status shows a request-body icon. Click it to inspect the temporary API request body of this review. It is not saved.
- **Edit**, **Save**, and **Cancel** change the proposed JSON inside the modal. This edit is not written anywhere.
- **Apply** updates the current item in the view, including the response value. It does not write the file.
- **Cancel** closes the modal without changing the view.

**Saving takes two steps.** After **Apply**, use the item's **Save** button to write the changes to the benchmark file (3.3).

If the review fails, the error is shown and **Apply** is disabled. The debug (eye) button shows the raw response payload.

---

## 6. File expectations

- The extension is `.json`.
- The file is directly inside `Benchmark-prompts/`. CairnMark does not scan other directories.
- The JSON uses the supported nested topic and request structure. [Add a minimal example file.]
- File content and model output are treated as untrusted text in the browser.

---

## 7. Current limits

Automated evaluation, benchmark result history, result export, and accounts are not available in the preview. The evaluation page is for development only and is not a finished workflow.

---

## 8. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| A file is missing from the list | Check the `.json` extension, the location directly in `Benchmark-prompts/`, and the JSON syntax. Then reload the page. |
| Review changes are gone after reopening the file | **Apply** does not write the file. Use the item's **Save** (5.2). |
| Edited item fields are gone | Unsaved edits are discarded when the preview closes or reloads. Use **Save** first (3.3). |
| **Apply** is disabled | The review failed. Use the debug (eye) button to read the raw response. |
| **Use LoRA** is missing | The selected model has no saved LoRA settings. Set them up in the chat (chat.md, section 1.4). |
