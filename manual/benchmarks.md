# Benchmark workflow

CairnMark stores benchmark prompt sets as user-owned JSON files. The workflow covers creating a file, browsing and editing it, running it against one or more models, optionally reviewing reference answers, and evaluating recorded model answers.

## Contents

1. [Overview](#1-overview)
2. [Create benchmark JSON](#2-create-benchmark-json)
3. [Browse and edit files](#3-browse-and-edit-files)
4. [Run a benchmark](#4-run-a-benchmark)
5. [Auto review](#5-auto-review)
6. [Evaluate a benchmark](#6-evaluate-a-benchmark)
7. [File expectations](#7-file-expectations)
8. [Current limits](#8-current-limits)
9. [Troubleshooting](#9-troubleshooting)

**Quick find**

| I want to | Go to |
| --- | --- |
| Generate a prompt set | [2.1](#21-steps) |
| Use tools or a LoRA while generating | [2.2](#22-creation-settings) |
| Change an expected answer or an item field | [3.3](#33-edit-item-fields) |
| Run a file against a model | [4.1](#41-steps) |
| See what a model receives and what is stored | [4.3](#43-what-is-sent-and-stored) |
| Let a model check an item | [5](#5-auto-review) |
| Score recorded model answers | [6](#6-evaluate-a-benchmark) |
| Fix a missing file | [9](#9-troubleshooting) |

---

## 1. Overview

| Step | Page | Result |
| --- | --- | --- |
| Create | **Create benchmark JSON** | A new `.json` file in `Benchmark-prompts/` |
| Browse and edit | **Run benchmark** | Preview, metadata, and item field edits |
| Run | **Run benchmark** | Model answers and response times stored in the file |
| Review | **Run benchmark** (item header) | Proposed fixes for one item |
| Evaluate | **Evaluate benchmark** | Scores added to supported recorded answers |

Benchmark files live directly in `Benchmark-prompts/`. Prompt templates are in `System-prompts/`. Optional logs go to `Benchmark-prompts/logs/`.

---

## 2. Create benchmark JSON

<img src="create-benchmark.jpg" width="82%" alt="Create benchmark page">

### 2.1 Steps

1. Choose an existing category or create a new one.
2. Select Easy, Normal, or Hard.
3. Choose an enabled model.
4. Select the allowed answer types and whether detailed open answers may use `key_points`.
5. Add one or more topics and the number of request-response pairs for each.
6. Review the system and user prompt templates. The defaults are `System-prompts/create_benchmark-SYSTEM.md` and `create_benchmark-USER.md`.
7. Adjust the **Benchmark setup** sidebar if needed (2.2).
8. Generate the file.

Progress follows the topics while the model streams JSON. **Abort** in the progress notice stops the active creation process. CairnMark extracts the first valid JSON value and writes it atomically to `Benchmark-prompts/`. Category, difficulty, generation prompt, and model are saved with the file as metadata.

### 2.2 Creation settings

The right-hand **Benchmark setup** sidebar controls only benchmark creation. It does not change the Chat or Run benchmark settings.

| Setting | Effect |
| --- | --- |
| **Desired answer type** | Selects any combination of `open`, `exact`, and `numeric`. At least one must remain selected. The generator is instructed to create only the selected types. All three are selected by default and this temporary choice is not saved. |
| **Allow detailed, long answers** | Available only when `open` is selected. On permits, but does not require, open items with a populated `key_points` list. Off requires open items to keep `key_points` empty. It starts on and is not saved. |
| Generation parameters | Temperature, Top P, Top K, Seed, and Min P. The randomize switch beside Seed decides whether the entered seed is used or CairnMark generates one for the request. |
| **Save setup** | Stores the generation parameters and the **Create log** choice. They are restored on the next visit. |
| **Set more parameters** | Opens the Additional model parameters dialog. **Set** adds its parameters to creation requests. **Unset** removes all additional parameters, and the main sidebar values stay in use. |
| **Use LoRA** (llama.cpp) | Appears when the selected model has saved LoRA settings. On: uses the saved scales. Off: sends the saved adapters with scale `0`. Saved when you create the benchmark. |
| **Quick tool setting** | Chooses MCP tools for generation from the global MCP setup (enabled tools, policy, automatic-scope and guidance settings). Only tools enabled system-wide are listed. Select a service to choose its subtools. Saved as the creation tool scope when you create the benchmark. Starts off when no saved tool data exists. |
| **Create log** | Records request bodies and raw JSON responses of the whole creation under `Benchmark-prompts/logs/`, grouped by the benchmark's main topic. |

The selected model is remembered when you create the benchmark and restored when a saved selection is available.

### 2.3 How generation works

- Every generation step is an independent model request.
- A request contains only the benchmark system prompt and the current user prompt with its placeholders filled. The answer-type and long-answer choices are included in these placeholders. No conversation history is sent.
- MCP tools are used only when they are selected in **Quick tool setting** and allowed by the global MCP policy.

---

## 3. Browse and edit files

<img src="view-benchmark.jpg" width="82%" alt="Benchmark browser and preview">

### 3.1 Browse and preview

The Run benchmark page lists `.json` files directly inside `Benchmark-prompts/`. Category and difficulty filters come from the saved metadata. Each file card identifies the provider and model that created it as `provider::model`. Its hover tooltip shows category, difficulty, notes when available, every main topic with its item count, and the total item count. A preview shows topics, requests, expected responses, and recorded answers without running a model.

### 3.2 Edit file metadata

Select a file to edit its category, difficulty, notes, generation prompt, and model name. Category names are matched case-insensitively. A category you create before any benchmark uses it is stored under that name.

### 3.3 Edit item fields

In the **View benchmark** preview each item shows editable metadata fields below the request and response. Only values are editable. Keys and the original `request` stay unchanged.

| Field | Editor |
| --- | --- |
| `answer_type` | Selection from `open`, `exact`, and `numeric` |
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

The progress notice appears directly above **Create benchmark setup** and identifies the item currently being processed. Use its **Abort** action to stop the active run.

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
- The model answer, selected `model_name`, and `response_time` are appended to the item's `answers` array. A later run adds another occurrence rather than overwriting earlier answers.
- The file is replaced atomically in its original directory. Unknown keys such as `answer_type` are preserved.

---

## 5. Auto review

The visually joined **Auto review** action and settings control in an item's header opens a review flow for that item. Auto review is available only before that item has evaluation scores. Once an answer in the item contains a `score` key, the action is disabled so an evaluated reference answer cannot be changed afterward. This check is performed separately for every item.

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

## 6. Evaluate a benchmark

The **Evaluate benchmark** page is available in both development and normal user mode. It adds scores to recorded model answers by assigning each benchmark item to one mutually exclusive scoring branch.

### 6.1 Setup and start

1. Select a benchmark file. The file tooltip lists its category, difficulty, notes, topic-by-topic item counts, and total item count.
2. Click **Evaluate benchmark** to open the setup below the selection frame.
3. Choose the language model used for LLM-assisted comparisons.
4. Choose a local embedding model when the file contains detailed `open` items with populated `key_points`. Evaluation always normalizes vectors before cosine comparison. The selected model must have a model-specific calibration; the initial calibrated evaluator is `Qwen3-Embedding-0.6B`.
5. Review the system and user prompts under **Prompt customization**. Defaults load from `System-prompts/evaluate_benchmark-SYSTEM.md` and `evaluate_benchmark-USER.md`, and edited text is used for evaluation requests.
6. Adjust the right-hand **Evaluation setup**, including evaluation generation parameters and **Create log**, then save the setup if required.
7. Start the evaluation.

Saved evaluation settings are separate from Chat, benchmark creation, and benchmark-run settings. The progress notice appears immediately above **Evaluate benchmark setup**, shows the current topic, item, and model answer, and provides **Abort** while work is active.

### 6.2 Scorer selection

The values of `answer_type`, `key_points`, and `numeric_tolerance` select exactly one branch. An item is never scored by multiple branches in one evaluation.

| Item shape | Scorer |
| --- | --- |
| `exact`, empty `key_points`, and `numeric_tolerance: null` | Python exact matching, structured-value handling, then length-aware difflib when an exact match is unavailable |
| `exact` with a numeric tolerance and empty `key_points` | Python numeric and unit-aware tolerance scoring |
| `numeric` with empty `key_points` | Python numeric and unit-aware tolerance scoring; a missing tolerance is treated as zero |
| `open` with empty `key_points` | Selected language model compares the model answer with the reference and accepted answers |
| `open` with one or more `key_points` | The selected calibrated local embedding model measures soft key-point coverage |
| Invalid or unsupported combinations | Left unchanged |

Formula division is kept inside the formula rather than being mistaken for competing answers. Difflib is suitable for textual or formula variants but is not used to judge numeric correctness, because a numerically wrong answer can still be textually very similar.

### 6.3 Requests, scores, and repeat protection

- Scores use the documented `0`–`100` scale. Exact matches normally produce `100`, definite mismatches produce `0`, and difflib may produce an intermediate score.
- An LLM request contains only one benchmark item and one model answer. Items are not batched together.
- Reference data may include `response`, `accepted_answers`, `answer_type`, `numeric_tolerance`, and the surrounding category and topic context. It is used for comparison and is never sent to the model being benchmarked during the earlier Run benchmark step.
- Only the resulting `score` is added to the related entry in `answers`. Other evaluation details are saved as evaluation metadata in the local database, including the scoring method/version and relevant model identity when applicable.
- If an answer already contains a `score` key, it is skipped even when its value is `null`. This prevents accidental double scoring. Recomputing such an answer requires an explicit development or manual correction workflow.
- LLM-assisted scoring uses the prompt currently shown in the setup. Existing saved prompt edits are therefore reproducible configuration, not display-only text.
- Embedding-assisted scoring compares each key point with answer sentences using the benchmark category and question as shared context. It combines soft semantic coverage with lexical token F1, applies the documented critical-token cap, and marks uncertain scores for review. The audit data records the embedding model name, content hash, backend and library versions, device, numeric precision, forced normalization, and calibration values.
- If the selected calibrated embedding backend cannot load or execute, the branch records the backend failure and falls back to lexical token F1 with confidence fixed at `0.5`; scores from `25` through `75` require review.
- Embedding scores in the uncertainty band, low-confidence results, and negation mismatches are provisional `needs_review` results. Their score remains visible in the JSON, but they must be excluded from aggregates until manually resolved.
- Completion reports the operational result without presenting the detailed score report; result analysis belongs to a separate future page.

### 6.4 Embedding-assisted key-point evaluation

This branch is used only when `answer_type` is `open` and `key_points` contains one or more values. The initial tested configuration uses the local `Qwen3-Embedding-0.6B` model through Sentence Transformers on CPU with `float32` values. Model files are loaded locally without downloading or executing remote model code, and vectors are always L2-normalized before cosine comparison.

For each key point, the evaluator compares the key point with the answer's sentences. Both sides use the same contextual input:

```text
Category: {category}
Q: {request}
A: {key point or answer sentence}
```

The highest sentence similarity supplies soft coverage for that key point. The primary score is the mean key-point coverage and is combined with lexical token F1 according to the evaluation methodology. Missing critical numbers, acronyms, or named tokens can cap the score. Without an NLI model, a negation mismatch forces manual review rather than being treated as a confident semantic match.

The local model is loaded once and benchmark objects are embedded in separate batches. This keeps memory bounded and lets the progress notice report genuinely completed answer and object counts while the embedding work runs. The tested Science benchmark processed 42 embedding-dependent answers across 14 objects with no backend errors.

Only `score` is written into each JSON answer. The automatic state (`scored` or `needs_review`), confidence, key-point similarities, lexical score, critical-token findings, scorer version, calibration, and embedding model identity/hash are stored in `benchmark_metadata.evaluation_data`. Consequently, `needs_review` is not visible in the benchmark JSON. The future result view must read this database audit state, label provisional rows, and exclude them from aggregates until a manual decision exists.

---

## 7. File expectations

- The extension is `.json`.
- The file is directly inside `Benchmark-prompts/`. CairnMark does not scan other directories.
- The JSON uses the supported nested topic and request structure shown below.
- File content and model output are treated as untrusted text in the browser.

```json
[
  {
    "Topic name": {
      "benchmarks": [
        {
          "request": "Question shown to the benchmarked model",
          "response": "Validated reference answer",
          "accepted_answers": ["Equivalent answer"],
          "answer_type": "exact",
          "numeric_tolerance": null,
          "key_points": [],
          "answers": [
            {
              "model_name": "provider::model",
              "model_answer": "Recorded answer",
              "response_time": 1.25,
              "score": 100
            }
          ]
        }
      ]
    }
  }
]
```

---

## 8. Current limits

The embedding branch currently requires a calibrated local model and does not use an NLI contradiction model. Unknown embedding models are rejected instead of silently applying another model's thresholds. A dedicated result-analysis page, manual review resolution, benchmark result history, exports, and accounts are also not available yet.

---

## 9. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| A file is missing from the list | Check the `.json` extension, the location directly in `Benchmark-prompts/`, and the JSON syntax. Then reload the page. |
| Review changes are gone after reopening the file | **Apply** does not write the file. Use the item's **Save** (5.2). |
| Edited item fields are gone | Unsaved edits are discarded when the preview closes or reloads. Use **Save** first (3.3). |
| **Apply** is disabled | The review failed. Use the debug (eye) button to read the raw response. |
| **Auto review** is disabled for one item | That item already contains an evaluation `score`. Evaluated references are locked against later automatic changes. |
| Evaluation skips an answer | Any existing `score` key is treated as already processed, including `"score": null`. |
| Detailed open evaluation reports an uncalibrated model | Select `Qwen3-Embedding-0.6B`. Thresholds cannot safely be shared between embedding models. |
| A scored JSON answer does not show `needs_review` | This state is stored in database evaluation metadata, not in the benchmark JSON. It will be displayed by the planned result view. |
| Evaluation stops after **Abort** | This is expected. Scores already written before the abort remain in the file, and a later run skips them. |
| **Use LoRA** is missing | The selected model has no saved LoRA settings. Set them up in the chat (chat.md, section 1.4). |
