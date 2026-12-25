# Benchmark workflow

---

| <a href="benchmarks.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/benchmarks.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="FR/benchmarks.md"><img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/benchmarks.md"><img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/benchmarks.md"><img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/benchmarks.md"><img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/benchmarks.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Benchmark question sets are stored as plain JSON files owned by the user. The workflow covers creating a set, browsing and editing it, running it against models, scoring the recorded answers, and comparing the results.

<img src="./benchmark/benchmark-chart.jpg" width="98%" alt="Benchmark browser and preview">

<hr>

## Contents

1. [Overview](#1-overview)
2. [Create a benchmark](#2-create-a-benchmark)
3. [Browse and edit files](#3-browse-and-edit-files)
4. [Run a benchmark](#4-run-a-benchmark)
5. [Auto review (optional)](#5-auto-review-optional)
6. [Evaluate a benchmark](#6-evaluate-a-benchmark)
7. [Show results](#7-show-results)
8. [File format](#8-file-format)
9. [Current limits](#9-current-limits)
10. [Troubleshooting](#10-troubleshooting)

**Quick find**

| Topic | Section |
| --- | --- |
| Terms and answer types | [1.3](#13-key-terms) |
| Generating a question set | [2.1](#21-steps) |
| Changing an expected answer or item setting | [3.3](#33-edit-an-item) |
| Running a file against a model | [4.1](#41-steps) |
| Model-based check of an item | [5](#5-auto-review-optional) |
| Scoring the recorded answers | [6.1](#61-steps) |
| Scoring method per answer | [6.2](#62-how-each-answer-is-scored) |
| "Needs review" marks | [6.3](#63-scores-and-review-marks) |
| Comparing models in charts or tables | [7](#7-show-results) |
| Effect of repeated runs and evaluations | [1.5](#15-reruns-and-locks) |
| Missing files | [10](#10-troubleshooting) |

---

## 1. Overview

### 1.1 The process at a glance

| Step | Page | Result |
| --- | --- | --- |
| 1. Create | **Create benchmark JSON** | A new `.json` file |
| 2. Browse and edit | **Run benchmark** | Preview, file details, edited item settings |
| 3. Run | **Run benchmark** | Model answers and response times saved in the file |
| 4. Review (optional) | **Run benchmark**, item header | Proposed fixes for one item |
| 5. Evaluate | **Evaluate benchmark** | Scores added to the recorded answers |
| 6. Show | **Show benchmarks** | Charts, tables, and exports |

### 1.2 Prerequisites

- A provider is set up and at least one model is enabled on **Setup models**. Creating, running, reviewing, and evaluating each need one enabled model.
- Scoring detailed `open` answers with key points requires the local embedding model `Qwen3-Embedding-0.6B` ([6.2](#62-how-each-answer-is-scored)).

### 1.3 Key terms

| Term | Meaning |
| --- | --- |
| **Item** | One question with its reference answer and settings, inside a topic. |
| **Reference answer** | The validated correct answer (the `response` field). It is never sent to the benchmarked model. |
| **Accepted answers** | Other correct ways to write the same answer, such as `x = 10` for `10`. |
| **Answer type** | `exact`: one correct value or name. `numeric`: a number that may be rounded within a tolerance. `open`: an explanation with many valid wordings. `code`: a source-code implementation whose syntax and behavior are checked. |
| **Numeric tolerance** | The allowed deviation of a numeric answer, as a fraction (`0.01` means 1%). Empty means no tolerance. |
| **Key points** | Short statements that a good `open` answer contains. They measure how much of the expected content an answer covers. |
| **Score** | A whole number from `0` to `100` added to a model answer by evaluation. |
| **Needs review** | An uncertain score. It stays usable and carries a mark for manual inspection ([6.3](#63-scores-and-review-marks)). |

### 1.4 Where files are kept

| Location | Content |
| --- | --- |
| `Benchmark-prompts/` | Benchmark `.json` files. Only this folder is read, not its subfolders. |
| `Benchmark-prompts/logs/` | Optional logs of creation, runs, and evaluations. |
| `System-prompts/` | Editable prompt templates: `create_benchmark-SYSTEM.md` and `create_benchmark-USER.md`, `review_system.md` and `review_user.md`, `evaluate_benchmark-SYSTEM.md` and `evaluate_benchmark-USER.md`. |

### 1.5 Reruns and locks

| Action | What happens |
| --- | --- |
| Run a file again | New answers are added. Earlier answers stay. |
| Evaluate again | Only answers without a `score` are scored. Existing scores are kept, including an empty one. |
| Abort an evaluation | Scores already written stay. A later evaluation continues with the remaining answers. |
| Auto review an item | Unavailable once any answer in the item has a score or the item has passed review. |
| Apply a review | Saves the review status. Proposed field changes remain in the view only until the item's **Save** writes them. |
| Evaluate the same file again | The previous evaluation log of that file is replaced. |

---

## 2. Create a benchmark

<img src="./benchmark/create-benchmark.jpg" width="82%" alt="Create benchmark page">

### 2.1 Steps

The creation page takes these inputs, in order:

1. An existing category or a new one.
2. Difficulty: Easy, Normal, or Hard.
3. An enabled model.
4. The allowed answer types, and whether detailed `open` answers may use key points.
5. One or more topics, each with the number of question-answer pairs.
6. The system and user prompts. Edits apply to the current creation only.
7. The **Benchmark setup** sidebar ([2.2](#22-settings)).
8. Generation of the file.

<img src="./benchmark/benchmark-setup01.jpg" width="82%" alt="Create benchmark page">

Progress follows the topics while the model writes. **Abort** in the progress notice stops the creation. The new file is saved in `Benchmark-prompts/` together with its category, difficulty, generation prompt, and model.

### 2.2 Settings

The right-hand **Benchmark setup** sidebar applies only to benchmark creation, not to Chat or Run benchmark.

<img src="./benchmark/benchmark-setup02.jpg" width="40%" alt="Create benchmark page">

| Setting | Effect |
| --- | --- |
| **Desired answer type** | Any mix of `open`, `exact`, `numeric`, and `code`, with at least one selected. The chosen types are mixed evenly through the file. A reference that is source code is always saved as `code`. All four are on at the start of each visit. |
| **Allow detailed, long answers** | Available with `open`. On: open items can include key points. Off: open items have no key points. Starts on. |
| **Generation parameters** | Temperature, Top P, Top K, and Min P. Every attempt uses a fresh random seed. |
| **More variants** | On: every attempt draws Temperature, Top P, Top K, and Min P at random from ranges ([below](#random-parameter-ranges)). Off: the entered values are used exactly. |
| **Similarity cutoff** | `0.1` to `1.0`, default `0.8`. A new item that is too similar to an earlier item of the same topic is retried. Lower values are stricter. If three attempts stay above the cutoff, the least similar candidate is kept and generation continues. |
| **Set more parameters** | Opens the *Additional model parameters* dialog. **Set** adds its values to creation requests. **Unset** removes them. |
| **Use LoRA** (llama.cpp) | Appears when the selected model has saved LoRA settings. On: the saved scales are used. Off: the adapters stay loaded at scale `0`. |
| **Quick tool setting** | Selects the tools the model may use while generating. Only tools enabled system-wide are listed. A service can be selected as a whole or per tool. Starts off. |
| **Create log** | Writes every request attempt, response, and rejected candidate to `Benchmark-prompts/logs/`, grouped by main topic. An interrupted creation leaves its log. |
| **Save setup** | Stores the generation parameters, More variants and its ranges, Similarity cutoff, and the Create log choice for the next visit. |

The selected model, tools, and LoRA choice are remembered on creation.

#### Random parameter ranges

The setup wheel next to **More variants** opens the range editor.

<img src="./benchmark/benchmark-setup03.jpg" width="40%" alt="Create benchmark page">

- Defaults: Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Limits: Temperature `0–2`, Top P and Min P `0–1`, Top K `0–200`. Each minimum must not exceed its maximum.
- **Save** in the editor applies the ranges to the current page only. **Save setup** keeps them for the next visit. **Cancel** discards the edits.

### 2.3 How generation works

- Every item is an independent model request. Only the prompts are sent, without conversation history.
- Every generated item is checked before saving. It requires a question and a reference answer. List fields must contain text. Numeric items require a tolerance from `0.001` to `0.05`, other items none. Invalid items are retried (up to four attempts) and replaced, so the requested number of pairs is kept.
- Duplicate and empty accepted answers are removed. Code references are saved as plain source without Markdown fences. Numeric code tasks must contain a real input value.
- Tools are used only when selected in **Quick tool setting** and allowed by the global tool policy.

---

## 3. Browse and edit files

<img src="./benchmark/view-benchmark.jpg" width="82%" alt="Benchmark browser and preview">

### 3.1 Browse and preview

The **Run benchmark** page lists the `.json` files in `Benchmark-prompts/`. Its category and difficulty filters use the details saved in each file.

- A file card shows the provider and model that created the file (`provider::model`).
- The hover tooltip shows category, difficulty, notes (when available), each main topic with its item count, and the total item count.
- **View benchmark** opens a preview of topics, questions, reference answers, and recorded answers. No model runs.

### 3.2 Edit file details

Selecting a file allows editing its category, difficulty, notes, generation prompt, and model name. Category names are not case-sensitive. A category created before any file uses it is kept.

### 3.3 Edit an item

In the preview, each item shows editable fields below its question and reference answer. Only values are editable. The question stays unchanged.

| Field | Editor |
| --- | --- |
| `answer_type` | Selection of `open`, `exact`, `numeric`, or `code` |
| `numeric_tolerance` | A number, or empty |
| `accepted_answers` | List of rows (add and remove rows) |
| `key_points` | List of rows (add and remove rows) |

- **Save** writes the changes of the current item to the file.
- **Reset** restores the values the item had when loaded.
- Unsaved edits are lost when the preview closes or reloads.
- The text editor of the reference answer saves immediately.

---

## 4. Run a benchmark

<img src="./benchmark/run-benchmark.jpg" width="82%" alt="Run benchmark page">

### 4.1 Steps

The run follows this order:

1. A file is selected and **Create benchmark** is clicked. Despite its label, the button opens the run setup for the file.
2. A model is chosen in the left **Create benchmark setup** panel. Only enabled models are listed.
3. The system prompt is reviewed.
4. The right-hand **Benchmark setup** sidebar is adjusted.
5. Logging is optional.
6. **Run benchmark** starts the run.

The progress notice above the setup shows the current item. **Abort** stops the run.

**Create benchmark setup** (left) holds model and prompt. **Benchmark setup** (right) holds the generation parameters and options that apply to runs only.

### 4.2 Run settings

- The sidebar has Temperature, Top P, Top K, Seed, and Min P, with a switch to randomize the seed.
- **Save setup** stores these values and the **Create log** choice for the next visit. They are separate from the Chat and Create benchmark settings.
- **Set more parameters** supplies extra supported parameters for models that need them. **Set** adds the dialog values to run requests. **Unset** removes them.
- **Use LoRA** (llama.cpp) appears when the selected model has saved LoRA settings. On: the saved adapter scales are used for the run. Off: the adapters stay inactive. The setting is saved with the page setup.
- **Quick tool setting** selects which globally enabled MCP tools the model may use during the run. A whole service or individual tools can be selected. The selection is saved with the page setup.
- **Create log** on writes logs to `Benchmark-prompts/logs/`.

### 4.3 What is sent and saved

- Each request sends only the question of the item. The reference answer and all other fields stay local.
- The model's answer, its name, and the response time are added to the answers of the item. A later run adds more answers and never overwrites earlier ones.
- All other content of the file is preserved.

---

## 5. Auto review (optional)

<img src="./benchmark/auto-review.jpg" width="82%" alt="Run benchmark page">

Auto review checks benchmark questions and reference data before evaluation. It is available in **View benchmark**, inside an expanded topic:

- **Auto review** in an item header checks one question-answer pair.
- **Auto review topic** in the topic header checks every eligible item of the topic.

Items with a model-answer `score` are locked. Items that passed review are skipped. A later topic review therefore checks only unreviewed items and items with a pending recommended change.

### 5.1 Settings

The wheel button opens **Auto review settings**.

<img src="./benchmark/auto-review-set.jpg" width="50%" alt="Run benchmark page">

| Setting | Effect |
| --- | --- |
| **Review model** | The model that performs the review. |
| **Auto review system prompt** | Editable. **Reset to default** restores the original prompt. |
| **Auto review user prompt** | An editable preview, filled with the item (question, other fields, category, topic, difficulty). It is not saved. |
| **Set review generation parameters** | Parameters for reviews only. |
| **Use LoRA** | Appears only when the review model has saved LoRA settings (see [chat.md, section 1.4](chat.md#14-lora-adapters-llamacpp)). Off by default. The icon tooltip lists the saved names and scales. LoRA applies only if the running llama.cpp model supports it. |

**Save settings** keeps the review model, system prompt, parameters, and LoRA choice. Item review and topic review share these settings. The wheel in either header opens the same setup.

### 5.2 The review result

Auto review opens **Check the review**.

1. **Abort** stops the review while the model responds.
2. A finished review shows a short explanation and the proposed change as a diff with line numbers.
3. The request icon shows the request that was sent. It is not saved.
4. **Edit**, **Save**, and **Cancel** change the proposal inside the dialog only.
5. **Apply** updates the item in the view, including the reference answer. It does not write the file.
6. **Cancel** closes the dialog without changes.

Saving takes two steps. After **Apply**, the **Save** button of the item writes the changes to the file ([3.3](#33-edit-an-item)).

- **Save** writes the displayed proposal and marks the item as passed.
- **Reset** discards the displayed proposal and restores the values last read from the file. The review recommendation stays.
- Closing or reloading the preview discards a proposal that was applied but not saved.

A failed review shows the error and disables **Apply**. The debug (eye) button shows the raw response.

### 5.3 Review a complete topic

1. The topic accordion opens, and its settings wheel changes the shared review setup if needed.
2. **Auto review topic** starts the review.
3. Each result appears in the existing review dialog. The proposal is applied to the visible fields of that item, followed by a short pause before the next item.
4. A completed topic closes the dialog automatically. Red items remain in the page for individual **Save** or **Reset**.

During the run, the page and sidebar are locked. **Abort** stops the remaining items and leaves the dialog open for inspecting the last result.

Topic review never saves proposed reference fields. It records only the review status in the JSON. Every proposed content change remains an unsaved edit until the item's **Save**.

### 5.4 Status lights

| Light | Meaning | Required action |
| --- | --- | --- |
| Grey | The item has no review status. | Item or topic review. |
| Red | The reviewer recommends a change. | Inspect the visible proposal, then **Save** or **Reset** the item. |
| Green | The review passed, or the recommended correction was saved. | None. |

---

## 6. Evaluate a benchmark

The **Evaluate benchmark** page adds scores to the recorded answers.

<img src="./benchmark/evaluate.jpg" width="96%" alt="Run benchmark page">

### 6.1 Steps

The evaluation follows this order:

1. A file is selected. The tooltip lists its category, difficulty, notes, and item counts.
2. **Evaluate benchmark** opens the setup.
3. A language model is chosen for language-model comparisons.
4. A local embedding model is chosen when the file has short prose `open` items with key points. The model needs a built-in calibration. The initial calibrated model is `Qwen3-Embedding-0.6B`.
5. The system and user prompts are reviewed under **Prompt customization**. Edits apply to the evaluation requests.
6. The right-hand **Evaluation setup** (generation parameters and **Create log**) is adjusted and optionally saved.
7. The evaluation starts.

Evaluation settings are separate from the Chat, Create benchmark, and Run benchmark settings. The progress notice shows the current topic, item, and answer, and offers **Abort**.

The evaluation model setup includes the same **Use LoRA** and **Quick tool setting** controls as Create benchmark: saved LoRA adapter scales (llama.cpp, when available) and a selection of globally enabled MCP tools. These choices are saved with the Evaluation setup and apply only to this page.

### 6.2 How each answer is scored

Each answer is scored by one method. The method depends on the item type, its key points and tolerance, its content, and the answer length. Answers of the same item can use different methods.

| Item | Scoring method |
| --- | --- |
| `exact`, no tolerance | **Text comparison:** normalized and structured matching, matching of short answers within a longer text, and text similarity |
| `exact` with a tolerance, or `numeric` | **Number scoring** with units and tolerance (an empty `numeric` tolerance counts as zero) |
| `open`, short structured result | **Ordered comparison:** each required output gets proportional credit, for example `50` for one of two outputs |
| `open`, short prose with key points | **Embedding comparison:** the local model measures how well the key points and acceptable references are covered |
| `open`, long prose | **Language-model comparison:** the model judges meaning against all reference sources |
| `open`, code task | **Language-model code evaluation:** syntax and requested behavior |
| `code`, Python | **Syntax check, then language model:** invalid Python scores `0`. Valid code is then judged for the requested behavior |
| `code`, other languages | **Language-model code evaluation** without the syntax check |
| Any other combination | Left unscored |

- A division sign inside a formula stays part of the formula.
- Text similarity helps with wording and formula variants. It does not decide numeric correctness, because a numerically wrong answer can look similar as text.
- Valid Python syntax does not prove that code works, so a syntax check alone cannot give `100`.
- Code in Markdown fences is read from inside the fences. An `exact` item whose request and reference clearly require Python code receives the same syntax check. No other item is treated as code.

**Embedding comparison in detail**

- The model runs on the local computer. Evaluation downloads nothing and runs nothing remotely.
- Each key point and each acceptable reference is compared with the answer. Category and question serve as shared context on both sides.
- Key-point coverage, similarity to the best acceptable reference, and word overlap are combined. Missing numbers, acronyms, or names from the key points cap the score.
- A direct negation reversal between overlapping claims scores `0`. Unrelated uses of a negation word do not invalidate the answer.
- Without real support for any key point, the score is `0` when no words overlap and at most `40` (needs review) otherwise. Weak or conflicting coverage keeps its score and is marked needs review.
- Each supported model has its own built-in calibration. Unknown models are rejected.
- If the model cannot load or run, scoring falls back to word overlap only. Scores from `25` to `75` then need review.

### 6.3 Scores and review marks

**Scores**

- Scores are whole numbers from `0` to `100`. An exact match normally gives `100`, a clear mismatch `0`, and text similarity can give an in-between value.
- Code: fully working code gives `100`, unusable code or a central defect `0`, and partially working code can receive an in-between score. Style and unrequested extras do not lower a working solution.
- Answers that differ only by surrounding whitespace, repeated whitespace, line endings, or capitalization (in prose) receive the same score within an item.
- A long explanation that contains the short exact answer keeps its match score and is marked needs review, because the extra claims cannot be verified automatically.
- If every answer of an item scored `0` in the automatic checks, the language model re-checks the whole item. Positive results replace the zeros.
- Reference answer, accepted answers, and key points are used together. Reference answers and accepted answers are valid alternatives. Key points describe the content of a good answer.

**Needs review**

A needs-review answer keeps its numeric score. The mark allows manual inspection and filtering in the results ([7](#7-show-results)). Possible reasons:

| Review reason | Meaning |
| --- | --- |
| `reference_conflict` | The reference answer, accepted answers, or key points seem to contradict each other or the facts. The answer is still scored. A broken reference alone cannot turn a correct answer into a zero. |
| `invalid_evidence_quote` | A quote given by the language model to support its score was not found in the answer. The score is kept. |
| `expanded_exact_answer` | A long explanation contains the short exact answer. |
| `unmatched_key_point_coverage` | Embedding scoring found weak or unclear key-point coverage. |
| `semantic_lexical_disagreement` | In embedding scoring, meaning similarity and word overlap point in different directions. |

**What is sent**

- A language-model request contains one item and one answer. Items are never combined.
- Each item with key points also receives one separate reference check, without model answers.
- Reference data is used only for comparison and is never sent to the benchmarked model. With a remote language model for evaluation, the reference data and the answer are sent to that service.
- The prompts shown in the setup are the prompts used. Saved edits are part of the evaluation configuration.

**What is saved**

- `score`, `evaluation_status`, and `scoring_method` are added to each answer in the file. Review answers also get `review_reason`.
- Extra details (method version, evaluator identity, confidence, checks) are kept in the evaluation log. Evaluating a file again replaces its previous log.
- Temporary model failures are retried automatically, up to three times.

**Repeat protection**

An answer with a `score` is skipped, including an empty score. This prevents double scoring. Scoring such an answer again requires removing its score from the file by hand.

---

## 7. Show results

<img src="./benchmark/benchmark-chart01.jpg" width="96%" alt="Run benchmark page">

**Show benchmarks** lists the files that contain evaluated answers. A selected file is compared by model on score and response time.

### 7.1 Controls

<img src="./benchmark/benchmark-chart-header.jpg" width="96%" alt="Run benchmark page">

| Control | What it does |
| --- | --- |
| **Chart type** | Column, horizontal bar, line, scatter, bubble, radar, doughnut, mixed, stacked, standard table, or Fancy table. |
| **Table** | A compact model summary with the same active scope, metrics, aggregation, and filters as the charts. |
| **Fancy table** | A task-by-model comparison matrix. Cells use score colors and show the score, an answer preview, response time or speed, evaluation status, and scoring method. Average or median results appear above and below the task rows. |
| **Results scope** | Category summary, one or more topics, or both. Summary values stay visually distinct from topic values. |
| **Answer types** | Includes only `exact`, `numeric`, `open`, or `code` items. Types missing from the file are greyed out. |
| **Method** | Filters by the recorded scoring method. Model-based methods use compact labels such as **LLM**, **Embedding**, and **AST + LLM** (the Python syntax check plus the language model). The tooltip shows the model name. Only methods present in the file are shown. |
| **Evaluation status** | Shows answers with one or more evaluation states, such as **Scored** or **Needs review**. Only statuses present in the selected file are shown. |
| **Score banding** | Snaps displayed percentages to bands: **None** (exact values), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds**, or **Halves**. One mode is active. Banding changes the display only. Scores in the file stay unchanged. |
| **Merge** | While the results of a benchmark are open, other files of the same collection show a **Merge** switch. On: the results of that file join the current chart and table view. Several files of the same collection can be merged. The view updates immediately when a merge is switched. Merged results are not saved as a new file. When merged files use different difficulty levels, a **Difficulty** filter appears for the combined results. |
| **Quality / Speed** | Quality shows scores. Speed shows as a relative percentage (`%`, fastest result = `100%`) or as tokens per second (`t/sec`), selected with the small toggle next to **Speed**. Either or both can be shown. The selected `%` / `t/sec` mode is remembered for the next opened results view. |
| **Speed weight** | The small number under **Speed** sets how much speed counts in the combined Quality + Speed result. `100` is the normal balance. Lower values reduce the influence of speed. `0` removes speed from the combined ranking, so a fast but lower-quality model does not outrank better answers. The value is remembered for the next opened benchmark view. |
| **Average / Median** | Selects the aggregation. The table uses the same scope, metrics, and aggregation as the charts. |

---

| Normal table view                                                          | Fancy table view                                                         | Chart view                                                         |
|----------------------------------------------------------------------------|--------------------------------------------------------------------------|--------------------------------------------------------------------|
| <img src="./benchmark/table-normal.jpg" height="200px" alt="Table normal"> | <img src="./benchmark/table-fancy.jpg" height="200px" alt="Table fancy"> | <img src="./benchmark/table-chart.jpg" height="200px" alt="Chart"> |

---

**Filter clicks.** A normal click toggles values in **Results scope**, **Answer types**, **Method**, and **Evaluation status**. **Ctrl+click** makes the clicked value the only active one in its group. Each group keeps at least one value selected. Filters apply to charts, tables, exports, and both quality and speed data.

**Reading the tables.** In the standard table, quality winners are bold dark red and speed winners are bold dark blue. Best values in the summary column are underlined. In the **Fancy table**, each row is one benchmark task and each model has its own column. Hovering over a task or answer preview shows its complete content. The preview is shortened on screen only. Exports contain the full original question and model answer.

### 7.2 Export

Exports use the current topics, summary, metrics, and aggregation.

| Format | Result |
| --- | --- |
| **SVG** | The chart as vector graphics with editable text, in the displayed size and layout |
| **JPG** | A 2048-pixel-wide image at the aspect ratio of the chart |
| **PDF**, **DOC**, **XLS**, **MD** | The data of the chart as a table, without switching to a table view first. Fancy-table PDF and DOC exports keep its score colors and visual hierarchy on landscape A4 pages. DOC uses the widely compatible RTF format. |

<img src="./benchmark/benchmark-chart-export.jpg" width="96%" alt="Run benchmark page">

Chart exports are named after the selected file. Exports from the visible table keep their table-specific name. Table exports contain complete question and answer text even when the browser view shows a shorter preview.

---

## 8. File format

A benchmark file is a `.json` file placed directly in `Benchmark-prompts/`. It lists topics. Each topic holds its items. Each item uses these fields:

| Field | Required | Meaning |
| --- | --- | --- |
| `request` | yes | The question shown to the benchmarked model |
| `response` | yes | The validated reference answer |
| `accepted_answers` | no | Equivalent correct answers |
| `answer_type` | recommended | `open`, `exact`, `numeric`, or `code` |
| `numeric_tolerance` | numeric items | Allowed deviation, or empty |
| `key_points` | detailed `open` items | Statements the answer should cover, or empty |
| `answers` | added by Run | The recorded answers (see below) |

Fields that do not apply to an item stay in the file with an empty value.

Each recorded answer contains `model_name`, `model_answer`, and `response_time`. Evaluation adds `score`, `evaluation_status`, and `scoring_method`, plus `review_reason` for needs-review answers.

Content from files and models is shown as plain text and cannot run anything in the browser.

---

## 9. Current limits

- Key-point scoring with the embedding model requires a calibrated local model. Contradictions are detected only as direct negation reversals.
- Unknown embedding models are rejected.
- Not available: manual resolution of needs-review scores, a history of earlier benchmark results, and accounts.

---

## 10. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| A file is missing from the list | Check the `.json` extension, that the file is directly in `Benchmark-prompts/`, and the JSON syntax. Then reload the page. |
| Review changes are gone after reopening the file | **Apply** does not write the file. The item's **Save** does ([5.2](#52-the-review-result)). |
| Edited item fields are gone | Unsaved edits are lost when the preview closes or reloads. **Save** comes first ([3.3](#33-edit-an-item)). |
| **Apply** is disabled | The review failed. The debug (eye) button shows the raw response. |
| **Auto review** is disabled for one item | The item has a score or a green **Review passed** status. Evaluated or passed reference answers are locked against another automatic review. |
| **Use LoRA** is missing | The selected model has no saved LoRA settings. They are set up in the chat (see chat.md, section 1.4). |
| Evaluation skips an answer | Any existing `score` counts as processed, including an empty one. |
| An item stays unscored | Its combination of answer type, key points, and tolerance is not supported ([6.2](#62-how-each-answer-is-scored)). The values are edited in [3.3](#33-edit-an-item). |
| Key-point scoring reports an uncalibrated model | `Qwen3-Embedding-0.6B` is the calibrated model. Calibration cannot be shared between embedding models. |
| Evaluation stops after **Abort** | Expected behavior. Scores already written stay in the file, and a later evaluation continues with the rest. |
| A file is missing from **Show benchmarks** | Only files with evaluated answers are listed. An evaluation has to run first. |
| A filter button is greyed out | The answer type does not occur in the selected file. Status and method buttons appear only when their values occur in the file. |
