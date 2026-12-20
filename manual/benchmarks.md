# Benchmark workflow

---

| <a href="benchmarks.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/benchmarks.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/benchmarks.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark keeps benchmark question sets as plain JSON files that you own. This manual covers the whole process: creating a set, browsing and editing it, running it against models, scoring the recorded answers, and comparing the results.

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

| I want to | Go to |
| --- | --- |
| Understand the terms and answer types | [1.3](#13-key-terms) |
| Generate a question set | [2.1](#21-steps) |
| Change an expected answer or an item setting | [3.3](#33-edit-an-item) |
| Run a file against a model | [4.1](#41-steps) |
| Let a model check an item | [5](#5-auto-review-optional) |
| Score the recorded answers | [6.1](#61-steps) |
| Know how an answer is scored | [6.2](#62-how-each-answer-is-scored) |
| Understand a "needs review" mark | [6.3](#63-scores-and-review-marks) |
| Compare models in charts or tables | [7](#7-show-results) |
| Know what happens when I rerun something | [1.5](#15-reruns-and-locks) |
| Fix a missing file | [10](#10-troubleshooting) |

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

### 1.2 Before you start

- Set up a provider and enable at least one model on **Setup models**. You need one to create, run, review, and evaluate.
- To score detailed `open` answers with key points, the local embedding model `Qwen3-Embedding-0.6B` must be available (see [6.2](#62-how-each-answer-is-scored)).

### 1.3 Key terms

| Term | Meaning |
| --- | --- |
| **Item** | One question with its reference answer and settings, inside a topic. |
| **Reference answer** | The validated correct answer (the `response` field). It is never sent to the model being benchmarked. |
| **Accepted answers** | Other correct ways to write the same answer, such as `x = 10` for `10`. |
| **Answer type** | `exact`: one correct value or name. `numeric`: a number that may be rounded within a tolerance. `open`: an explanation with many valid wordings. `code`: a source-code implementation whose syntax and behavior are checked. |
| **Numeric tolerance** | The allowed deviation of a numeric answer, as a fraction (`0.01` means 1%). Empty means no tolerance. |
| **Key points** | Short statements a good `open` answer should contain. They help measure how much of the expected content an answer covers. |
| **Score** | A whole number from `0` to `100` added to a model answer by evaluation. |
| **Needs review** | A score that is uncertain. It stays usable and is marked so you can look at it (see [6.3](#63-scores-and-review-marks)). |

### 1.4 Where files are kept

| Location | Content |
| --- | --- |
| `Benchmark-prompts/` | Your benchmark `.json` files. CairnMark looks only in this folder, not in subfolders. |
| `Benchmark-prompts/logs/` | Optional logs of creation, runs, and evaluations. |
| `System-prompts/` | Prompt templates you can review and edit in each step: `create_benchmark-SYSTEM.md` and `create_benchmark-USER.md`, `review_system.md` and `review_user.md`, `evaluate_benchmark-SYSTEM.md` and `evaluate_benchmark-USER.md`. |

### 1.5 Reruns and locks

| Action | What happens |
| --- | --- |
| Run a file again | New answers are added. Earlier answers stay. |
| Evaluate again | Only answers without a `score` are scored. Existing scores are kept, even an empty one. |
| Abort an evaluation | Scores already written stay. A later evaluation continues with the remaining answers. |
| Auto review an item | Not possible once any answer in that item has a score or the item has already passed review. |
| Apply a review | Saves the review status, but keeps proposed field changes in the view only. Use the item's **Save** to write those changes. |
| Evaluate the same file again | The previous evaluation log for that file is replaced, not appended. |

---

## 2. Create a benchmark

<img src="./benchmark/create-benchmark.jpg" width="82%" alt="Create benchmark page">

### 2.1 Steps

1. Choose an existing category or create a new one.
2. Select Easy, Normal, or Hard.
3. Choose an enabled model.
4. Select the allowed answer types, and whether detailed `open` answers may use key points.
5. Add one or more topics and the number of question-answer pairs for each.
6. Review the system and user prompts. Your edits are used for this creation.
7. Adjust the **Benchmark setup** sidebar if needed ([2.2](#22-settings)).
8. Generate the file.

<img src="./benchmark/benchmark-setup01.jpg" width="82%" alt="Create benchmark page">

Progress follows the topics while the model writes. **Abort** in the progress notice stops the creation. The new file is saved in `Benchmark-prompts/` together with its category, difficulty, generation prompt, and model.

### 2.2 Settings

The right-hand **Benchmark setup** sidebar affects only benchmark creation, not Chat or Run benchmark.

<img src="./benchmark/benchmark-setup02.jpg" width="40%" alt="Create benchmark page">

| Setting | Effect |
| --- | --- |
| **Desired answer type** | Any mix of `open`, `exact`, `numeric`, and `code`, with at least one selected. The chosen types are mixed evenly through the file. A reference that is source code is always saved as `code`, even if `code` was not selected. All four are on at the start of each visit. |
| **Allow detailed, long answers** | Available with `open`. On: open items may include key points. Off: open items have no key points. Starts on. |
| **Generation parameters** | Temperature, Top P, Top K, and Min P. A fresh random seed is used for every attempt. |
| **More variants** | On: every attempt draws Temperature, Top P, Top K, and Min P at random from ranges ([below](#random-parameter-ranges)). Off: your entered values are used exactly. |
| **Similarity cutoff** | From `0.1` to `1.0`, default `0.8`. A new item that is too similar to an earlier one in the same topic is retried. Lower values are stricter. If three attempts stay above the cutoff, the least similar candidate is kept and generation continues. |
| **Set more parameters** | Opens the *Additional model parameters* dialog. **Set** adds its values to creation requests. **Unset** removes them. |
| **Use LoRA** (llama.cpp) | Appears when the selected model has saved LoRA settings. On: uses the saved scales. Off: the adapters stay loaded at scale `0`. |
| **Quick tool setting** | Chooses the tools the model may use while generating. Only tools enabled system-wide are listed. Select a service to choose its individual tools. Starts off. |
| **Create log** | Writes every request attempt, response, and rejected candidate to `Benchmark-prompts/logs/`, grouped by main topic. An interrupted run still leaves its log. |
| **Save setup** | Stores the generation parameters, More variants and its ranges, Similarity cutoff, and the Create log choice for your next visit. |

The selected model, tools, and LoRA choice are remembered when you create a benchmark.

#### Random parameter ranges

The setup wheel next to **More variants** opens the range editor.

<img src="./benchmark/benchmark-setup03.jpg" width="40%" alt="Create benchmark page">

- Defaults: Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Limits: Temperature `0–2`, Top P and Min P `0–1`, Top K `0–200`. Each minimum must not exceed its maximum.
- **Save** in the editor applies the ranges to the current page only. Use **Save setup** to keep them for the next visit. **Cancel** discards your edits.

### 2.3 How generation works

- Every item is an independent model request. Only the prompts are sent, with no conversation history.
- Every generated item is checked before it is saved. It needs a question and a reference answer, list fields must contain text, numeric items must have a tolerance from `0.001` to `0.05`, and other items must have none. Invalid items are retried (up to four attempts) and replaced, so the number of pairs you asked for is kept.
- Duplicate and empty accepted answers are removed. Code references are saved as plain source without Markdown fences, and numeric code tasks must contain a real input value.
- Tools are used only when you selected them in **Quick tool setting** and the global tool policy allows them.

---

## 3. Browse and edit files

<img src="./benchmark/view-benchmark.jpg" width="82%" alt="Benchmark browser and preview">

### 3.1 Browse and preview

The **Run benchmark** page lists the `.json` files in `Benchmark-prompts/`. Its category and difficulty filters come from each file's saved details.

- A file card shows which provider and model created the file (`provider::model`).
- The hover tooltip shows category, difficulty, notes (when available), each main topic with its item count, and the total item count.
- **View benchmark** opens a preview of topics, questions, reference answers, and recorded answers. It does not run a model.

### 3.2 Edit file details

Select a file to edit its category, difficulty, notes, generation prompt, and model name. Category names are not case-sensitive. A category you create before any file uses it is kept.

### 3.3 Edit an item

In the preview, each item shows editable fields below its question and reference answer. Only values can be edited. The question itself stays unchanged.

| Field | Editor |
| --- | --- |
| `answer_type` | Choose `open`, `exact`, `numeric`, or `code` |
| `numeric_tolerance` | A number, or empty |
| `accepted_answers` | List of rows (add and remove rows) |
| `key_points` | List of rows (add and remove rows) |

- **Save** writes the current item's changes to the file.
- **Reset** restores the values the item had when it was loaded.
- Unsaved edits are lost when the preview is closed or reloaded.
- The reference answer's text editor has its own immediate save.

---

## 4. Run a benchmark

<img src="./benchmark/run-benchmark.jpg" width="82%" alt="Run benchmark page">

### 4.1 Steps

1. Select a file and click **Create benchmark**. Despite its label, this button opens the run setup for the file, not the creation page.
2. Choose an enabled model in the left **Create benchmark setup** panel.
3. Review the system prompt.
4. Adjust the right-hand **Benchmark setup** sidebar.
5. Optionally turn on logging.
6. Click **Run benchmark**.

The progress notice above the setup shows the item being processed. **Abort** stops the run.

The page has two setup areas: **Create benchmark setup** (left) holds the model and prompt, and **Benchmark setup** (right) holds the run-only generation parameters and options.

### 4.2 Run settings

- The sidebar has Temperature, Top P, Top K, Seed, and Min P, with a switch to randomize the seed.
- **Save setup** stores these values and the **Create log** choice for your next visit. They are separate from the Chat and Create benchmark settings.
- **Set more parameters** is for models that need extra supported parameters. **Set** adds the dialog values to run requests. **Unset** removes them.
- **Use LoRA** (llama.cpp) appears when the selected model has saved LoRA settings. Turn it on to use those saved adapter scales for the run, or off to keep the adapters inactive. The setting is saved with the page setup.
- **Quick tool setting** lets you choose which globally enabled MCP tools the model may use during the run. Only tools enabled system-wide are listed, and you can select a whole service or individual tools. The selection is saved with the page setup.
- With **Create log** on, logs are written to `Benchmark-prompts/logs/`.

### 4.3 What is sent and saved

- Each request sends only the item's question to the model. The reference answer and all other fields stay local.
- The model's answer, its name, and the response time are added to the item's answers. A later run adds more answers and never overwrites earlier ones.
- All other content of the file is preserved.

---

## 5. Auto review (optional)

<img src="./benchmark/auto-review.jpg" width="82%" alt="Run benchmark page">

Auto review checks benchmark questions and reference data before evaluation. Open **View benchmark**, expand a topic, then use either:

- **Auto review** in an item's header to check one question-answer pair; or
- **Auto review topic** in the topic header to check every eligible item in that topic.

Items that already contain a model-answer `score` are locked. Items that have passed review are also skipped, so a later topic review checks only unreviewed items and items where changes are still recommended.

### 5.1 Settings

The wheel button opens **Auto review settings**.

<img src="./benchmark/auto-review-set.jpg" width="50%" alt="Run benchmark page">

| Setting | Effect |
| --- | --- |
| **Review model** | The model that performs the review. |
| **Auto review system prompt** | Editable. **Reset to default** restores the original prompt. |
| **Auto review user prompt** | A preview you can edit before a run. It is filled with the item (question, other fields, category, topic, difficulty) and is not saved. |
| **Set review generation parameters** | Parameters used for reviews only. |
| **Use LoRA** | Appears only when the review model has saved LoRA settings (see [chat.md, section 1.4](chat.md#14-lora-adapters-llamacpp)). Off by default. The icon tooltip lists the saved names and scales. LoRA is used only if the running llama.cpp model supports it. |

**Save settings** keeps the review model, the system prompt, the parameters, and the LoRA choice. Item review and topic review share these settings; the wheel in either header opens the same setup.

### 5.2 The review result

Running Auto review opens **Check the review**.

1. While the model responds, **Abort** stops the review.
2. A finished review shows a short explanation and the proposed change as a diff with line numbers.
3. The request icon shows the request that was sent. It is not saved.
4. **Edit**, **Save**, and **Cancel** change the proposal inside the dialog only.
5. **Apply** updates the item in the view, including the reference answer. It does not write the file.
6. **Cancel** closes the dialog without changes.

**Saving takes two steps.** After **Apply**, use the item's **Save** button to write the changes to the file ([3.3](#33-edit-an-item)).

- **Save** writes the displayed proposal and marks the item as passed.
- **Reset** discards the displayed proposal and restores the values last read from the file. It does not clear the review recommendation.
- Closing or reloading the preview discards any proposal that was applied but not saved.

If the review fails, the error is shown and **Apply** is disabled. The debug (eye) button shows the raw response.

### 5.3 Review a complete topic

1. Open the topic accordion and use its settings wheel if you need to change the shared review setup.
2. Click **Auto review topic**.
3. Watch each result in the existing review dialog. CairnMark applies the proposal to that item's visible fields and pauses briefly before continuing.
4. A completed topic closes the dialog automatically. Review the red items in the page and use their individual **Save** or **Reset** buttons.

During the run, the page and sidebar are locked to prevent navigation from interrupting the sequence. **Abort** stops the remaining items and leaves the dialog open so you can inspect the last result.

Topic review never saves proposed reference fields automatically. It records only the review status in the JSON; every proposed content change remains an unsaved front-end edit until you press that item's **Save**.

### 5.4 Status lights

| Light | Meaning | What to do |
| --- | --- | --- |
| Grey | The item has no review status yet. | Run an item or topic review. |
| Red | The reviewer recommends a change. | Inspect the visible proposal, then **Save** or **Reset** the item. |
| Green | The review passed, or you saved the recommended correction. | No further review is required. |

---

## 6. Evaluate a benchmark

The **Evaluate benchmark** page adds scores to the recorded answers.

<img src="./benchmark/evaluate.jpg" width="96%" alt="Run benchmark page">

### 6.1 Steps

1. Select a file. The tooltip lists its category, difficulty, notes, and item counts.
2. Click **Evaluate benchmark** to open the setup.
3. Choose the language model used for language-model comparisons.
4. Choose a local embedding model if the file has short prose `open` items with key points. The model must have a built-in calibration; the initial calibrated model is `Qwen3-Embedding-0.6B`.
5. Review the system and user prompts under **Prompt customization**. Your edits are used for the evaluation requests.
6. Adjust the right-hand **Evaluation setup** (generation parameters and **Create log**) and save it if you want to keep it.
7. Start the evaluation.

Evaluation settings are separate from the Chat, Create benchmark, and Run benchmark settings. The progress notice shows the current topic, item, and answer, and offers **Abort**.

The evaluation model setup also includes the same **Use LoRA** and **Quick tool setting** controls as Create benchmark: you can apply saved LoRA adapter scales (llama.cpp, when available) and limit the model to selected globally enabled MCP tools. These choices are saved with the Evaluation setup and apply only to this page.

### 6.2 How each answer is scored

Each answer is scored by one method, chosen from the item's type, its key points and tolerance, its content, and the answer's length. Answers in the same item can therefore use different methods.

| Item | Scoring method |
| --- | --- |
| `exact`, no tolerance | **Text comparison:** normalized and structured matching, matching of short answers within a longer text, and text similarity |
| `exact` with a tolerance, or `numeric` | **Number scoring** with units and tolerance (an empty `numeric` tolerance counts as zero) |
| `open`, short structured result | **Ordered comparison:** each required output gets proportional credit, for example `50` for one of two outputs |
| `open`, short prose with key points | **Embedding comparison:** the local model measures how well the key points and acceptable references are covered |
| `open`, long prose | **Language-model comparison:** the model judges meaning against all reference sources |
| `open`, code task | **Language-model code evaluation:** syntax and requested behavior |
| `code`, Python | **Syntax check, then language model:** invalid Python scores `0`; valid code is then judged for the requested behavior |
| `code`, other languages | **Language-model code evaluation** without the syntax check |
| Any other combination | Left unscored |

- A division sign inside a formula stays part of the formula.
- Text similarity helps with wording and formula variants but never decides numeric correctness: a numerically wrong answer can look very similar as text.
- Valid Python syntax alone never proves the code works, so a syntax check by itself cannot give `100`.
- Code in Markdown fences is read from inside the fences. Mistyped `exact` items whose request and reference clearly require Python code get the same syntax check. Other items are never treated as code just because they could be parsed.

**Embedding comparison in detail**

- The model runs on your computer. Nothing is downloaded or run remotely during evaluation.
- Each key point and each acceptable reference is compared with the answer. The category and question are shared context on both sides.
- Key-point coverage, similarity to the best acceptable reference, and word overlap are combined. If numbers, acronyms, or names from the key points are missing, the score is capped.
- A direct negation reversal between overlapping claims scores `0`. Unrelated uses of a negation word do not invalidate the answer.
- If no key point has real support, the score is `0` when no words overlap and at most `40` (needs review) otherwise. Weak or conflicting coverage keeps its score and is marked needs review.
- Each supported model has its own built-in calibration. Unknown models are rejected.
- If the model cannot load or run, CairnMark falls back to word overlap only. Scores from `25` to `75` then need review.

### 6.3 Scores and review marks

**Scores**

- Scores are whole numbers from `0` to `100`. An exact match normally gives `100`, a clear mismatch `0`, and text similarity can give an in-between value.
- Code: fully working code gives `100`, unusable code or a central defect `0`, and partially working code may get an in-between score. Style and unrequested extras do not lower a working solution.
- Answers that differ only by surrounding whitespace, repeated whitespace, line endings, or capitalization (in prose) get the same score within an item.
- A long explanation that contains the short exact answer keeps its match score but is marked needs review, because the extra claims cannot be verified automatically.
- If every answer in an item scored `0` from the automatic checks, the language model re-checks the whole item, and positive results replace the zeros.
- The reference answer, all accepted answers, and the key points are used together. Reference answers and accepted answers are valid alternatives. Key points describe what a good answer should contain.

**Needs review**

A needs-review answer **keeps its numeric score**. It is marked so you can look at it, and you can filter it in the results ([7](#7-show-results)). Reasons you may see:

| Review reason | Meaning |
| --- | --- |
| `reference_conflict` | The reference answer, accepted answers, or key points seem to contradict each other or the facts. The answer is still scored, and a broken reference alone cannot turn a correct answer into a zero. |
| `invalid_evidence_quote` | A quote the language model gave to support its score could not be found in the answer. The score is kept. |
| `expanded_exact_answer` | A long explanation contains the short exact answer. |
| `unmatched_key_point_coverage` | Embedding scoring found weak or unclear key-point coverage. |
| `semantic_lexical_disagreement` | In embedding scoring, meaning similarity and word overlap point in different directions. |

**What is sent**

- A language-model request contains one item and one answer. Items are never combined.
- Each item with key points also gets one separate reference check, without any model answers.
- The reference data is used only for comparison and is never sent to the model being benchmarked. If you choose a remote language model, the reference data and the answer are sent to that service.
- The prompts shown in the setup are the ones used, so your saved edits are part of the evaluation configuration.

**What is saved**

- `score`, `evaluation_status`, and `scoring_method` are added to each answer in the file. Review answers also get `review_reason`.
- Extra details (method version, evaluator identity, confidence, checks) are kept in the evaluation log. Evaluating a file again replaces its previous log.
- Temporary model failures are retried automatically, up to three times.

**Repeat protection**

An answer that already has a `score` is skipped, even if the score is empty. This prevents double scoring. To score such an answer again, correct the file by hand and remove its score first.

---

## 7. Show results

<img src="./benchmark/benchmark-chart01.jpg" width="96%" alt="Run benchmark page">

**Show benchmarks** lists the files that contain evaluated answers. Select a file to compare models by score and response time.

### 7.1 Controls

<img src="./benchmark/benchmark-chart-header.jpg" width="96%" alt="Run benchmark page">

| Control | What it does |
| --- | --- |
| **Chart type** | Column, horizontal bar, line, scatter, bubble, radar, doughnut, mixed, stacked, standard table, or Fancy table. |
| **Table** | A compact model summary using the same active scope, metrics, aggregation, and filters as the charts. |
| **Fancy table** | A task-by-model comparison matrix. Cells use score colors and include the score, an answer preview, response time or speed, evaluation status, and scoring method. Average or median results appear above and below the task rows. |
| **Results scope** | Category summary, one or more topics, or both. Summary values stay visually distinct from topic values. |
| **Answer types** | Include only `exact`, `numeric`, `open`, or `code` items. Types missing from the file are greyed out. |
| **Method** | Filter by the recorded scoring method. Model-based methods use compact labels such as **LLM**, **Embedding**, and **AST + LLM** (the Python syntax check plus the language model). Hover to see the model name. Only methods present in the file are shown. |
| **Evaluation status** | Show answers with one or more evaluation states, such as **Scored** or **Needs review**. Only statuses present in the selected file are shown. |
| **Score banding** | Snaps displayed percentages to bands: **None** (exact values), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds**, or **Halves**. One mode is active. Banding changes only what is displayed. It never changes scores in the file. |
| **Merge** | When a benchmark's results are open, other files in the same collection show a **Merge** switch. Turn it on to include that file's results in the current chart and table view. You can merge several files from the same collection, and the view updates immediately when you turn a merge on or off. Merged results are not saved as a new file. If merged files use different difficulty levels, a **Difficulty** filter appears so you can narrow the combined results. |
| **Quality / Speed** | Quality shows scores. Speed can be shown as a relative percentage (`%`, fastest result = `100%`) or as tokens per second (`t/sec`) using the small toggle next to **Speed**. Show either or both. The selected `%` / `t/sec` mode is remembered for the next opened results view. |
| **Speed weight** | The small number under **Speed** controls how much speed counts in the combined Quality + Speed result. `100` keeps the normal balance. Lower values reduce speed's influence, and `0` means speed does not affect the combined ranking (useful when a fast but lower-quality model should not outrank better answers). The selected value is remembered for the next opened benchmark view. |
| **Average / Median** | Choose the aggregation. The table uses the same scope, metrics, and aggregation as the charts. |


---

| Normal table view                                                          | Fancy table view                                                         | Chart view                                                         |
|----------------------------------------------------------------------------|--------------------------------------------------------------------------|--------------------------------------------------------------------|
| <img src="./benchmark/table-normal.jpg" height="200px" alt="Table normal"> | <img src="./benchmark/table-fancy.jpg" height="200px" alt="Table fancy"> | <img src="./benchmark/table-chart.jpg" height="200px" alt="Chart"> |
 
---

**Clicking filters.** A normal click toggles values in **Results scope**, **Answer types**, **Method**, and **Evaluation status**. **Ctrl+click** makes the clicked value the only active one in its group. Each group keeps at least one value selected. The filters apply to charts, tables, exports, and both quality and speed data.

**Reading the tables.** In the standard table, quality winners are bold dark red and speed winners are bold dark blue. Best values in the summary column are underlined. In the **Fancy table**, each row is one benchmark task and each model has its own column. Hover over a task or answer preview to read its complete content. The preview is shortened only on screen; exports always contain the full original question and model answer.

### 7.2 Export

Exports use your current topics, summary, metrics, and aggregation.

| Format | Result |
| --- | --- |
| **SVG** | The chart as vector graphics with editable text, in the displayed size and layout |
| **JPG** | A 2048-pixel-wide image at the chart's aspect ratio |
| **PDF**, **DOC**, **XLS**, **MD** | The chart's data as a table. You do not need to switch to a table view first. Fancy-table PDF and DOC exports preserve its score colors and visual hierarchy on landscape A4 pages. DOC uses the widely compatible RTF format. |

<img src="./benchmark/benchmark-chart-export.jpg" width="96%" alt="Run benchmark page">

Chart exports are named after the selected file. Exports from the visible table keep their table-specific name. Table exports contain complete question and answer text even when the browser view shows a shorter preview.

---

## 8. File format

A benchmark file is a `.json` file placed directly in `Benchmark-prompts/`. It lists topics, each topic holds its items, and each item uses these fields:

| Field | Required | Meaning |
| --- | --- | --- |
| `request` | yes | The question shown to the benchmarked model |
| `response` | yes | The validated reference answer |
| `accepted_answers` | no | Equivalent correct answers |
| `answer_type` | recommended | `open`, `exact`, `numeric`, or `code` |
| `numeric_tolerance` | numeric items | Allowed deviation, or empty |
| `key_points` | detailed `open` items | Statements the answer should cover, or empty |
| `answers` | added by Run | The recorded answers (see below) |

Fields that do not apply to an item are left empty, not removed.

Each recorded answer contains `model_name`, `model_answer`, and `response_time`. After evaluation it also contains `score`, `evaluation_status`, and `scoring_method`, plus `review_reason` for needs-review answers.

Content from files and models is shown as plain text, so it cannot run anything in your browser.

---

## 9. Current limits

- Key-point scoring with the embedding model needs a calibrated local model and does not detect contradictions beyond direct negation reversals.
- Unknown embedding models are rejected.
- Not available yet: manual resolution of needs-review scores, a history of earlier benchmark results, and accounts.

---

## 10. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| A file is missing from the list | Check the `.json` extension, that the file is directly in `Benchmark-prompts/`, and the JSON syntax. Then reload the page. |
| Review changes are gone after reopening the file | **Apply** does not write the file. Use the item's **Save** ([5.2](#52-the-review-result)). |
| Edited item fields are gone | Unsaved edits are lost when the preview closes or reloads. Use **Save** first ([3.3](#33-edit-an-item)). |
| **Apply** is disabled | The review failed. Use the debug (eye) button to read the raw response. |
| **Auto review** is disabled for one item | That item already has a score or a green **Review passed** status. Evaluated or passed reference answers are locked against another automatic review. |
| **Use LoRA** is missing | The selected model has no saved LoRA settings. Set them up in the chat (see chat.md, section 1.4). |
| Evaluation skips an answer | Any existing `score` counts as already processed, including an empty one. |
| An item stays unscored | Its combination of answer type, key points, and tolerance is not supported ([6.2](#62-how-each-answer-is-scored)). Check them in [3.3](#33-edit-an-item). |
| Key-point scoring reports an uncalibrated model | Select `Qwen3-Embedding-0.6B`. Calibration cannot be shared between embedding models. |
| Evaluation stops after **Abort** | This is expected. Scores already written stay in the file, and a later evaluation continues with the rest. |
| A file is missing from **Show benchmarks** | Only files that contain evaluated answers are listed. Run an evaluation first. |
| A filter button is greyed out | That answer type does not occur in the selected file. Status and method buttons are shown only when their values occur in the file. |
