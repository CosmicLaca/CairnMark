# Benchmark workflow

CairnMark stores benchmark prompt sets as user-owned JSON files. This manual covers the whole process: creating a file, browsing and editing it, running it against models, optionally reviewing reference answers, and scoring the recorded answers.

## Contents

1. [Overview](#1-overview)
2. [Create benchmark JSON](#2-create-benchmark-json)
3. [Browse and edit files](#3-browse-and-edit-files)
4. [Run a benchmark](#4-run-a-benchmark)
5. [Auto review](#5-auto-review)
6. [Evaluate a benchmark](#6-evaluate-a-benchmark)
7. [Show benchmark results](#7-show-benchmark-results)
8. [File expectations](#8-file-expectations)
9. [Current limits](#9-current-limits)
10. [Troubleshooting](#10-troubleshooting)

**Quick find**

| I want to | Go to |
| --- | --- |
| Understand the answer types and key terms | [1.3](#13-key-terms) |
| Generate a prompt set | [2.1](#21-steps) |
| Use tools or a LoRA while generating | [2.2](#22-creation-settings) |
| Change an expected answer or an item field | [3.3](#33-edit-item-fields) |
| Run a file against a model | [4.1](#41-steps) |
| See what a model receives and what is stored | [4.3](#43-what-is-sent-and-stored) |
| Let a model check an item | [5](#5-auto-review) |
| Score recorded model answers | [6](#6-evaluate-a-benchmark) |
| Know how each item is scored | [6.2](#62-scorer-selection) |
| Compare models in charts or a table | [7](#7-show-benchmark-results) |
| Know what happens on a rerun | [1.5](#15-reruns-and-locks) |
| Fix a missing file | [10](#10-troubleshooting) |

---

## 1. Overview

### 1.1 The workflow at a glance

| Step | Page | Result |
| --- | --- | --- |
| Create | **Create benchmark JSON** | A new `.json` file in `Benchmark-prompts/` |
| Browse and edit | **Run benchmark** | Preview, file details, and item field edits |
| Run | **Run benchmark** | Model answers and response times stored in the file |
| Review (optional) | **Run benchmark** (item header) | Proposed fixes for one item |
| Evaluate | **Evaluate benchmark** | Scores added to the recorded answers |
| Show | **Show benchmarks** | Interactive charts, tables, and exports |

### 1.2 Before you start

- Set up at least one provider and enable a model on **Setup models**. You need one for creating, running, reviewing, and language-model evaluation.
- For key-point evaluation of detailed open answers, the local embedding model `Qwen3-Embedding-0.6B` must be available (see [6.4](#64-embedding-assisted-key-point-evaluation)).

### 1.3 Key terms

| Term | Meaning |
| --- | --- |
| **Item** | One question with its reference answer and settings, inside a topic. |
| **Reference answer** | The validated correct answer (the `response` field). It is never sent to the model being benchmarked. |
| **Accepted answers** | Other correct ways to write the same answer, such as `x = 10` for `10`. |
| **Answer type** | `exact`: one correct value or name. `numeric`: a number that may be rounded within a tolerance. `open`: an explanation or description with many valid wordings. `code`: a source-code implementation whose syntax and behavior must be checked. |
| **Numeric tolerance** | The allowed deviation for a numeric answer, as a fraction (for example `0.01` means 1%). Empty means no tolerance. |
| **Key points** | Short statements that a good `open` answer should contain. They let the evaluator measure how much of the expected content an answer covers. |
| **Score** | A value from `0` to `100` added to a model answer by evaluation. |
| **Needs review** | An automatic numeric score that is uncertain. The score remains usable, while `evaluation_status` and `review_reason` make the uncertainty visible (see [6.3](#63-requests-scores-and-repeat-protection)). |

### 1.4 Where files live

| Folder | Content |
| --- | --- |
| `Benchmark-prompts/` | Benchmark `.json` files. CairnMark does not scan other directories. |
| `Benchmark-prompts/logs/` | Optional logs of creation, run, and evaluation. |
| `System-prompts/` | Prompt templates that you can review and customize in each step. |

### 1.5 Reruns and locks

| Action | What happens |
| --- | --- |
| Run a file again | New answers are added. Earlier answers stay. |
| Evaluate again | Only answers without a `score` are scored. Existing scores are kept, even an empty one. |
| Abort an evaluation | Scores already written stay. A later evaluation continues with the remaining answers. |
| Auto review an item | Disabled once any answer in that item has a score. |
| Apply a review | Changes the view only. Use the item's **Save** to write the file. |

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
7. Adjust the **Benchmark setup** sidebar if needed ([2.2](#22-creation-settings)).
8. Generate the file.

Progress follows the topics while the model streams its output. **Abort** in the progress notice stops the creation. CairnMark takes the first valid JSON from the output and saves it in `Benchmark-prompts/`. Category, difficulty, generation prompt, and model are saved with the file.

### 2.2 Creation settings

The right-hand **Benchmark setup** sidebar controls only benchmark creation. It does not change the Chat or Run benchmark settings.

| Setting | Effect |
| --- | --- |
| **Desired answer type** | Selects any combination of `open`, `exact`, `numeric`, and `code`. At least one must stay selected. Before requests are sent, the enabled types are arranged in randomized cycles containing each selected type once. This keeps partial files balanced without making the order predictable. If a generated reference is source code, its final answer type is always normalized to `code`, even when `code` was not selected. All four are selected by default, and this temporary choice is not saved. |
| **Allow detailed, long answers** | Available only when `open` is selected. On permits, but does not require, open items with `key_points`. Off requires open items to keep `key_points` empty. It starts on and is not saved. |
| Generation parameters | Temperature, Top P, Top K, and Min P. CairnMark generates a fresh seed for every creation attempt. |
| **More variants** | When enabled, each creation attempt samples Temperature, Top P, Top K, and Min P from the ranges shown below the switch. The adjacent setup wheel opens the range editor. Its **Save** button applies a page-local draft; the main **Save setup** action persists it. When disabled, the entered generation values are used exactly. |
| **Similarity cutoff** | Controls the local duplicate check from `0.1` to `1.0`; the default is `0.8`. CairnMark compares exact request fingerprints and independently supported task intent with all earlier requests in the current topic. Generic request wording is removed using `static/benchmark-similarity-stopwords.txt`; shared function-style identifiers support genuine paraphrases, while different inline expressions and decisive alternatives reduce false matches. Reference, key-point, and code/AST comparison is limited to the five most recent items of the same final type. Retry behavior is selected independently by answer type from controlled generation tests: numeric uses targeted calculation correction, code uses global task novelty, and exact/open repeat the strict schema-focused contract. Detailed open retries require a non-empty `key_points` example, while concise open retries keep it empty. If three structurally valid candidates remain above the cutoff, CairnMark saves the candidate with the lowest similarity and continues. Other invalid candidates receive four attempts; a candidate that remains invalid is discarded and replaced without reducing the requested pair total. |
| **Save setup** | Stores the generation parameters, custom **More variants** ranges, **More variants**, **Similarity cutoff**, and the **Create log** choice and restores them on the next visit. |
| **Set more parameters** | Opens the Additional model parameters dialog. **Set** adds its parameters to creation requests. **Unset** removes them and keeps only the main sidebar values. |
| **Use LoRA** (llama.cpp) | Appears when the selected model has saved LoRA settings. On: uses the saved scales. Off: sends the saved adapters with scale `0`. Saved when you create the benchmark. |
| **Quick tool setting** | Chooses the tools the model may use during generation. Only tools enabled system-wide in the tool setup are listed. Select a service to choose its individual tools. Saved when you create the benchmark. Starts off when nothing is saved. |
| **Create log** | Records every request attempt, raw and normalized response, validation failure, similarity profile, type override, and selected fallback in `Benchmark-prompts/logs/`, grouped by the benchmark's main topic. An in-progress attempt is written before the model call, so an interrupted run remains auditable. |

#### Random parameter ranges

Select the setup wheel beside **More variants** to open the **Random parameter ranges** modal. It provides minimum and maximum values for Temperature, Top P, Top K, and Min P. When **More variants** is on, every creation attempt samples independently from these ranges; when it is off, the modal values are ignored and the main parameter inputs are used exactly.

The defaults are Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, and Min P `0.00–0.12`. Temperature must remain within `0–2`, Top P and Min P within `0–1`, and Top K within `0–200`; every minimum must be no greater than its maximum.

**Cancel** closes the modal without applying edits. The modal's **Save** button applies the ranges to the current page only. Use the sidebar's main **Save setup** button to persist those applied ranges and restore them on the next visit.

The selected model is remembered when you create the benchmark and restored on the next visit when it is available.

### 2.3 How generation works

- Every generation step is an independent model request.
- A request contains only the benchmark system prompt and the current user prompt with its placeholders filled in. The answer-type and long-answer choices are part of those placeholders. No conversation history is sent.
- Every returned object is validated before saving: `request` and `response` must be non-empty strings, list fields must contain strings, non-numeric items must use a null tolerance, and numeric items must use a tolerance from `0.001` to `0.05`.
- Generated `accepted_answers` are normalized before saving: empty values, exact duplicates, and entries equivalent to the main `response` after Unicode and whitespace normalization are removed.
- Code references are stored as raw source without surrounding Markdown fences. Prose alternatives are removed from code `accepted_answers`. Numeric implementation tasks must contain an actual input value; examples, bounds, or a reference to omitted code do not satisfy this requirement.
- Tools are used only when they are selected in **Quick tool setting** and allowed by the global tool policy.

---

## 3. Browse and edit files

<img src="view-benchmark.jpg" width="82%" alt="Benchmark browser and preview">

### 3.1 Browse and preview

The **Run benchmark** page lists the `.json` files directly inside `Benchmark-prompts/`. Category and difficulty filters come from each file's saved details.

- Each file card shows which provider and model created it, as `provider::model`.
- The hover tooltip shows category, difficulty, notes (when available), every main topic with its item count, and the total item count.
- **View benchmark** opens a preview of the topics, requests, expected responses, and recorded answers. It does not run a model.

### 3.2 Edit file details

Select a file to edit its category, difficulty, notes, generation prompt, and model name. Category names are matched case-insensitively. A category you create before any benchmark uses it is kept under that name.

### 3.3 Edit item fields

In the **View benchmark** preview, each item shows editable fields below the request and response. Only values are editable. The field names and the original `request` stay unchanged.

| Field | Editor |
| --- | --- |
| `answer_type` | Selection from `open`, `exact`, `numeric`, and `code` |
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

1. Select a benchmark file and click **Create benchmark** to open its setup. Despite its label, this button opens the run setup for the file, not the creation page.
2. Choose an enabled model in the left **Create benchmark setup** panel.
3. Review the system prompt.
4. Adjust the right-hand **Benchmark setup** sidebar.
5. Optionally enable logging.
6. Click **Run benchmark**.

The progress notice appears directly above **Create benchmark setup** and shows the item being processed. Use its **Abort** action to stop the run.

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
- The expected `response`, the evaluation fields, and every other field stay local.
- The model answer, the selected `model_name`, and the `response_time` are added to the item's `answers` list. A later run adds another answer and does not overwrite earlier ones.
- All other fields of the file are preserved.

---

## 5. Auto review

Auto review lets a model check one item and propose fixes. It is the joined **Auto review** and settings control in an item's header.

It is available only before the item has any score. Once an answer in the item has a `score`, the action is disabled so that an already evaluated reference answer cannot be changed afterward. The check is made separately for every item.

### 5.1 Review settings

The wheel button opens **Auto review settings**.

| Setting | Effect |
| --- | --- |
| **Review model** | The model that performs the review. |
| **Auto review system prompt** | Editable. The default comes from `System-prompts/review_system.md`, and a saved custom prompt overrides it. **Reset to default** removes the saved prompt and reloads the default. |
| **Auto review user prompt** | A preview that you can edit before a run, but it is not saved. The template comes from `System-prompts/review_user.md` and is filled with the item context: the `request`, the rest of the item, and its category, topic, and difficulty. |
| **Set review generation parameters** | Parameters used for reviews only, saved separately from the other generation settings. |
| **Use LoRA** | Appears only when the review model has saved LoRA settings (the same setup as in the chat, see [chat.md, section 1.4](chat.md#14-lora-adapters-llamacpp)). The icon tooltip lists the saved names and scales. Default: off. On: sends the saved scales. Off: sends scale `0`. LoRA is included only when the running llama.cpp model supports it. |

**Save settings** stores the review model, the system prompt, the review generation parameters, and the **Use LoRA** state, and loads them when the dialog opens.

### 5.2 Review result

Running Auto review opens **Check the review**.

1. While the model responds, **Abort** stops the review.
2. A finished review shows a short explanation and a proposed change as a diff with line numbers. The `request` line is highlighted, and line breaks are wrapped for display only.
3. The ready status shows a request icon. Click it to inspect the request that was sent. It is not saved.
4. **Edit**, **Save**, and **Cancel** change the proposal inside the dialog only. This edit is not written anywhere.
5. **Apply** updates the current item in the view, including the response value. It does not write the file.
6. **Cancel** closes the dialog without changing the view.

**Saving takes two steps.** After **Apply**, use the item's **Save** button to write the changes to the benchmark file ([3.3](#33-edit-item-fields)).

If the review fails, the error is shown and **Apply** is disabled. The debug (eye) button shows the raw response.

---

## 6. Evaluate a benchmark

The **Evaluate benchmark** page adds scores to the recorded model answers. Each item is scored by exactly one scoring branch, chosen from the item's settings.

### 6.1 Setup and start

1. Select a benchmark file. The file tooltip lists its category, difficulty, notes, topic-by-topic item counts, and total item count.
2. Click **Evaluate benchmark** to open the setup below the selection frame.
3. Choose the language model used for language-model comparisons.
4. Choose a local embedding model when the file contains detailed prose `open` items with `key_points`. Implementation/code tasks use the selected language model instead. The embedding model must have a built-in calibration; the initial calibrated model is `Qwen3-Embedding-0.6B`.
5. Review the system and user prompts under **Prompt customization**. The defaults come from `System-prompts/evaluate_benchmark-SYSTEM.md` and `evaluate_benchmark-USER.md`, and your edited text is used for the evaluation requests.
6. Adjust the right-hand **Evaluation setup**, including the evaluation generation parameters and **Create log**, then save the setup if you want to keep it.
7. Start the evaluation.

Saved evaluation settings are separate from the Chat, benchmark creation, and benchmark run settings. The progress notice appears directly above **Evaluate benchmark setup**, shows the current topic, item, and model answer, and offers **Abort** while work is active.

### 6.2 Scorer selection

The item's `answer_type`, `key_points`, `numeric_tolerance`, content, and each candidate answer's length select one branch for that answer occurrence. Different answers in one item may use different branches, but one answer is never scored by two primary branches.

| Answer type | Key points | Tolerance | Scoring branch |
| --- | --- | --- | --- |
| `exact` | none | empty | **Deterministic comparison:** normalization, structured matching, contextual concise matching, and text similarity |
| `exact` | none | set | **Numeric scoring** with units and tolerance |
| `numeric` | none | set or empty (empty counts as zero) | **Numeric scoring** with units and tolerance |
| `open` short structured result | any | any | **Deterministic ordered comparison:** required outputs receive proportional credit, such as `50` for one of two outputs |
| `open` short prose | one or more | any | **Embedding comparison:** the local model measures key-point and acceptable-reference coverage |
| `open` long prose | any | any | **Language-model comparison:** the selected model judges functional meaning against all reference sources |
| `open` implementation/code task | any | any | **Language-model code evaluation:** syntax and requested behavior use the full `0`–`100` scale |
| `code` (Python) | optional functional requirements | empty | **AST + language-model code evaluation:** invalid Python scores `0`; valid code is structurally audited and then judged for requested behavior |
| `code` (other languages) | optional functional requirements | empty | **Language-model code evaluation:** syntax and requested behavior are judged without Python AST parsing |
| any other combination | | | Left unscored |

A division sign inside a formula stays part of the formula and is not mistaken for competing answers. Text similarity suits textual or formula variants, but it never judges numeric correctness: a numerically wrong answer can look very similar as text.

### 6.3 Requests, scores, and repeat protection

**Scores**
- Scores use a `0`–`100` scale. An exact match normally gives `100`, a definite mismatch gives `0`, and text similarity can give an intermediate score.
- Implementation/code answers are judged by syntax and requested behavior. Fully working code gives `100`, unusable code or a central defect gives `0`, and partially working code may receive an intermediate score. Style and unrequested conveniences do not reduce a working solution.
- Explicit Python `code` answers are extracted from Markdown fences when needed and parsed with Python's standard-library `ast` module, then compiled without execution to validate scope rules. Invalid syntax receives `0` with `scoring_method: ast python`. Valid syntax and structural facts are supplied to the evaluator, recorded as `ast + llm [model]`; AST validity alone never proves functional correctness or awards `100`.
- Legacy or incorrectly typed `exact` items are checked conservatively: when the request and reference clearly require Python source code, the same AST gate is used. Automatic source-code detection is never applied to `open` or `numeric` items. Ordinary exact outputs, names, formulas, lists, numeric answers, and prose are not treated as source code merely because Python could parse them as an expression.
- The selected language model's numeric score is used directly without forcing it into binary values or equal key-point increments. Before a score from any method is written to the benchmark JSON, it is rounded to the nearest integer using conventional half-up rounding. Key-point and outcome rows remain audit evidence.
- `response`, every `accepted_answers` entry, and `key_points` are sent together. Responses and accepted answers are valid alternatives; key points describe behavior that the answer should satisfy.
- A reference consistency concern never removes the numeric result. It adds `evaluation_status: needs_review` and `review_reason: reference_conflict` while the candidate is still scored.
- The reference audit checks accepted alternatives and key points for factual or functional conflicts. A broken reference cannot by itself turn an otherwise correct candidate into a fatal zero.
- Evidence is checked for exact candidate excerpts. Invalid evidence adds a review marker but does not discard a valid numeric score or cause repeated requests.
- Evaluator JSON with unescaped quotation marks is repaired conservatively before it is rejected. A non-fatal difference between holistic score and key-point coverage keeps the model's score and is marked **needs review** without another model call. An impossible contradiction, such as a fatal zero with nearly complete code coverage, is reconciled from the returned rubric immediately instead of triggering repeated requests or unrelated lexical fallback.
- Fatal code results and perfect code scores are checked against their returned rubric: one secondary defect cannot erase substantial working behavior, and an unmet required behavior cannot accompany an unquestioned `100`.
- Answers that differ only by safe presentation details, such as surrounding whitespace, repeated prose whitespace, line-ending style, or prose capitalization, reuse one score within the same item and evaluation configuration. Code normalization preserves case and meaningful internal layout.
- A long explanation that contains a short exact answer keeps its exact-match score but is marked **needs review** when deterministic code cannot verify the additional claims.
- If every answer in an item has a non-LLM score of `0`, the selected language model reassesses the complete item. Positive reassessment scores replace the zero results; a block that already contains an LLM score is not recursively reassessed.
- Embedding-based scores in the uncertain range, low-confidence results, and scoped polarity conflicts are marked **needs review**, but always retain a numeric `score`.

**What is sent**
- A language-model request contains one benchmark item and one model answer. Items are not combined into one request.
- The item-level reference audit is a separate request containing one benchmark item and no candidate answers. It runs once per item that has key points.
- The comparison uses the reference answer, every accepted answer, all key points, the answer type, the numeric tolerance, and the category and topic as context. This data is used only for comparison and is never sent to the model being benchmarked during the Run benchmark step. If you choose a remote language model, this data is sent to that service.
- The language-model prompt shown in the setup is the one used, so your saved edits are part of the evaluation configuration, not just display text.

**What is written**
- `score`, `evaluation_status`, and the concise `scoring_method` are added to the matching entry in `answers`. Review rows also contain `review_reason`; their `score` remains numeric. Detailed method version, evaluator identity, local model-file fingerprint when available, confidence, consistency checks, evidence validation, and audit data are kept in the evaluation log.
- Evaluation metadata and external evaluation logs retain only the latest run for each benchmark and scoring stage. Re-evaluating the same file replaces the previous database run record and its corresponding log instead of appending history.
- Item-level method promotion records the original method, trigger reasons, whether promotion succeeded, and any rollback reason in the audit data.
- Temporary evaluator failures use stable error codes and up to three attempts with short backoff. When deterministic recovery produces a numeric review score, it is reported as recovered rather than as a terminal evaluation error.

**Repeat protection**
- An answer that already has a `score` key is skipped, even when its value is `null`. This prevents accidental double scoring. Rescoring such an answer needs a manual correction or a development workflow.

**Finish**
- When the evaluation completes, CairnMark reports what was done. Open **Show benchmarks** for result analysis.

### 6.4 Embedding-assisted key-point evaluation

This branch is used for compact non-code `open` answers with one or more `key_points`. Long prose and implementation tasks use the selected language model; compact order-sensitive structured results use deterministic proportional scoring.

- **Model:** the local `Qwen3-Embedding-0.6B` model runs on your computer. Nothing is downloaded or run from remote sources during evaluation.
- **Comparison:** each key point and each acceptable reference is compared with the answer. The best matching sentence gives key-point coverage, and the best matching `response` or `accepted_answers` alternative can raise the reference score. The category and question are shared context on both sides.
- **Score:** key-point coverage, best acceptable-reference similarity, and word overlap are combined. If numbers, acronyms, or names from the key points are missing, the score is capped.
- **Negation:** polarity is compared only between substantially overlapping claims. A direct negation reversal scores `0`; unrelated uses of a negation word do not invalidate the entire answer.
- **Uncertainty:** when coverage is weak or conflicting, the numeric embedding score is retained with **needs review**. It is not promoted to a second language-model method, so compact answers remain on their selected branch.
- **Missing coverage:** semantic similarity alone cannot produce a high score when no key point has independent lexical or conceptual support. With no supported key point and no token overlap, the score is zero; otherwise it is capped at `40` and marked for review.
- **Calibration:** each supported embedding model has its own built-in calibration. Unknown models are rejected rather than scored with another model's thresholds.
- **Progress:** answers are processed in batches, so the progress notice shows the real numbers of completed answers and items.
- **If the embedding model fails to load or run:** CairnMark records the failure and falls back to the word-overlap score only. The confidence is fixed at `0.5`, and scores from `25` through `75` need review.

---

## 7. Show benchmark results

**Show benchmarks** lists files that contain evaluated answers. Select a file to compare models using its scores and response times.

- Choose one of the column, line, area, scatter, bubble, radar, doughnut, mixed, or stacked chart views.
- Use **Results scope** to show the category summary, one or more topics, or both. Summary values stay visually distinct from topic values.
- Use **Answer types** to include only `exact`, `numeric`, `open`, or `code` items. Types that do not occur in the selected file are greyed out and unavailable.
- Use **Status** to include **Scored** answers, **Needs review** answers, or both. A status that does not occur in the file is greyed out and unavailable.
- Use **Method** to filter by the recorded `scoring_method`. Model-backed methods use compact labels such as **LLM**, **Embedding**, and **AST + LLM**; hover over a button to see the model name. Only methods present in the selected file are shown.
- A normal click toggles multiple values in **Results scope**, **Answer types**, **Status**, and **Method**. **Ctrl+click** makes the clicked value the only active value in its own group. Each group keeps at least one available value selected. These filters apply to both quality scores and response-time speed data, including tables and exports.
- Use **Score banding** to snap displayed quality and relative-speed percentages to the nearest selected band. **None** keeps the calculated value; **Tens** uses 10-point steps; **15-point** uses 0, 15, 30, 45, 60, 75, 90, and 100; **Fifths**, **Quarters**, **Thirds**, and **Halves** use their named divisions of the 0–100 scale. Exactly one mode is active. Banding affects charts, tables, labels, and displayed winner calculations, but never changes scores stored in the benchmark JSON.
- **Quality** uses the selected scored and needs-review results. **Speed** converts response time to a relative speed percentage, where the fastest displayed result is `100%`. Either metric or both may be shown.
- Switch between average and median aggregation. The table uses the same selected scopes, metrics, and aggregation as the charts.
- In the table, quality winners are bold dark red and speed winners are bold dark blue. Summary-column best values are underlined.

### 7.1 Exporting results

The export controls below the result view use the currently selected topics, category summary, quality or speed metrics, and average or median aggregation.

- **SVG** saves the chart as true vector graphics with editable text and preserves the displayed chart dimensions and layout.
- **JPG** saves a raster image at 2048 pixels wide, 80% image quality, and the chart's original aspect ratio.
- **PDF**, **DOC**, **XLS**, and **MD** export the chart's selected data as a structured table generated in the background; switching to the table view is not required. The DOC export uses the broadly compatible RTF document format.
- Chart exports use the selected benchmark filename as their filename base. Exports started from the visible table retain the table-specific filename.

---

## 8. File expectations

- The extension is `.json`.
- The file is directly inside `Benchmark-prompts/`.
- The file lists topics. Each topic holds its items, and each item uses the fields below.
- File content and model output are shown as plain text, so they cannot run anything in the browser.

| Field | Required | Meaning |
| --- | --- | --- |
| `request` | yes | The question shown to the benchmarked model |
| `response` | yes | The validated reference answer |
| `accepted_answers` | no | Equivalent correct answers |
| `answer_type` | recommended | `open`, `exact`, `numeric`, or `code` |
| `numeric_tolerance` | for numeric items | Allowed deviation, or empty |
| `key_points` | for detailed `open` items | Statements the answer should cover, or empty |
| `answers` | added by Run | The recorded answers. Each has `model_name`, `model_answer`, `response_time`, and, after evaluation, `score` |

Fields that do not apply to an item are kept empty, not removed.

---

## 9. Current limits

- Key-point evaluation needs a calibrated local embedding model and does not use a contradiction model.
- Unknown embedding models are rejected.
- Not available yet: manual resolution of needs-review scores, benchmark result history, and accounts.

---

## 10. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| A file is missing from the list | Check the `.json` extension, the location directly in `Benchmark-prompts/`, and the JSON syntax. Then reload the page. |
| Review changes are gone after reopening the file | **Apply** does not write the file. Use the item's **Save** ([5.2](#52-review-result)). |
| Edited item fields are gone | Unsaved edits are discarded when the preview closes or reloads. Use **Save** first ([3.3](#33-edit-item-fields)). |
| **Apply** is disabled | The review failed. Use the debug (eye) button to read the raw response. |
| **Auto review** is disabled for one item | That item already contains a score. Evaluated reference answers are locked against later automatic changes. |
| Evaluation skips an answer | Any existing `score` key counts as already processed, including `"score": null`. |
| Key-point evaluation reports an uncalibrated model | Select `Qwen3-Embedding-0.6B`. Thresholds cannot safely be shared between embedding models. |
| A scored answer does not show **needs review** | This mark is kept by CairnMark outside the file. The planned result view will show it. |
| Evaluation stops after **Abort** | This is expected. Scores already written stay in the file, and a later run skips them. |
| **Use LoRA** is missing | The selected model has no saved LoRA settings. Set them up in the chat (see chat.md, section 1.4). |
