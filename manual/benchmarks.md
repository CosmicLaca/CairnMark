# Benchmark workflow

CairnMark stores benchmark prompt sets as user-owned JSON files. The workflow is
split into creation, organization, preview/editing, and execution.

## Create benchmark JSON

<!-- Screenshot placeholder: replace manual/create-benchmark.jpg when needed. -->
<img src="create-benchmark.jpg" width="82%" alt="Create benchmark page">

1. Choose an existing category or create a new one.
2. Select Easy, Normal, or Hard.
3. Choose an enabled model.
4. Add one or more topics and request-response pair counts.
5. Review the system and user prompt templates.
6. Adjust the page-specific **Benchmark setup** sidebar if needed.
7. Generate the file.

Generation progress follows topics as the model streams JSON. CairnMark extracts
the first valid JSON value, writes it atomically to `Benchmark-prompts/`, and
saves category, difficulty, generation prompt, and model metadata in
`instance/cairnmark.db`.

The default prompt templates are:

- `System-prompts/create_benchmark-SYSTEM.md`; and
- `System-prompts/create_benchmark-USER.md`.

### Benchmark creation settings

The right-hand **Benchmark setup** sidebar controls only benchmark JSON
creation. Its **Generation parameters** include Temperature, Top P, Top K,
Seed, and Min P. The randomize switch beside Seed decides whether CairnMark
uses the entered seed or generates one for the request.

Use **Save setup** to store these values and the **Create log** choice in the
local database. They are restored when the Create benchmark page is opened
again and do not change the Chat or Run benchmark settings. The selected model
is also remembered when **Create benchmark** is clicked and is restored when a
saved selection is available.

**Set more parameters** opens the Additional model parameters dialog. Click
**Set** to include its current parameters in creation requests. Click **Unset**
to exclude all additional parameters; the main values in the sidebar continue
to be used.

**Use LoRA** (llama.cpp) appears when the selected model has saved LoRA settings
in the local database. Turn it on to use those saved LoRA scales for benchmark
generation; turn it off to send the model's saved LoRA adapters with scale `0`.
The selected LoRA setting is saved when you click **Create benchmark**.

**Quick tool setting** lets you choose MCP tools for benchmark generation. It
uses the global MCP setup (enabled tools, policy, automatic-scope/global
guidance settings). Only system-wide enabled tools/subtools are shown. Select a
service to choose enabled subtools; the selection is saved as the benchmark
creation tool scope when you click **Create benchmark**. If no saved tool data
exists, the quick tool setting starts off.

When **Create log** is enabled, CairnMark records the request bodies and raw
JSON responses for the complete creation process under
`Benchmark-prompts/logs/`. Log data is grouped by the benchmark's main topic.

Every generation step is an independent model request. CairnMark sends only the
special benchmark system prompt and the current user prompt with its
placeholders filled. It does not send conversation history. MCP tools are used
only when they are selected in **Quick tool setting** and allowed by the global
MCP policy.

## Browse and edit files

<!-- Screenshot placeholder: replace manual/view-benchmark.jpg when needed. -->
<img src="view-benchmark.jpg" width="82%" alt="Benchmark browser and preview">

The Run benchmark page discovers `.json` files directly inside
`Benchmark-prompts/`. Categories and difficulty filters come from saved
metadata. A preview shows topics, requests, expected responses, and recorded
answers without executing a model.

Select a file to edit its category, difficulty, notes, generation prompt, and
model name. Creating a category before any benchmark uses it stores that name in
the database; category matching is case-insensitive.

### Edit benchmark item fields

Inside the **View benchmark** preview, each benchmark item shows editable
metadata fields below the request/response. Only values are editable; keys and
the original `request` are not changed by this editor.

- `answer_type` is selected from allowed values.
- `numeric_tolerance` can be set as a number or left empty.
- `accepted_answers` and `key_points` are edited as row-by-row lists (add/remove
  rows).

Use **Save** to persist the current item's field changes to the benchmark JSON
file, or **Reset** to restore that item's original loaded values. Unsaved
metadata edits are discarded when the preview is closed or reloaded. The
response text editor keeps its own immediate save action.

## Run a benchmark

<!-- Screenshot placeholder: replace manual/run-benchmark.jpg when needed. -->
<img src="run-benchmark.jpg" width="82%" alt="Run benchmark page">

1. Select a benchmark file and click **Create benchmark** to open its setup.
2. Choose an enabled model in the left **Create benchmark setup** panel.
3. Review the system prompt.
4. Adjust the independent **Benchmark setup** sidebar on the right.
5. Optionally enable logging.
6. Click **Run benchmark**.

The two setup areas are separate panels. **Create benchmark setup** contains
the selected file's model and prompt controls. The right-hand **Benchmark
setup** contains the run-only Generation parameters, logging option, and setup
actions.

### Benchmark run settings

The Run benchmark sidebar provides Temperature, Top P, Top K, Seed, and Min P,
including the randomize-seed switch. Use **Save setup** to store these values
and the **Create log** choice in the local database. CairnMark restores them on
the next visit to the Run benchmark page. These settings are separate from
both Chat and Create benchmark settings.

Use **Set more parameters** when the selected model needs additional supported
parameters. **Set** includes the dialog values in benchmark requests, while
**Unset** removes them and leaves only the main sidebar parameters active.

Each request sends only its `request` value to the model. The expected
`response`, evaluation fields, and every other JSON key stay local. CairnMark
records the model answer and response time in that request's `answers` array.

The file is replaced atomically in its original directory. Unknown keys such as
`answer_type` are preserved. Optional logs are written to
`Benchmark-prompts/logs/`.

## Auto review

The **Auto review** control in a benchmark item's header opens a review flow for
that item.

### Review settings

Use the setup (wheel) button to open **Auto review settings**:

- **Review model** selects the model used for review.
- **Auto review system prompt** is editable. The default comes from
  `System-prompts/review_system.md`; if you save a custom prompt it overrides
  the default. **Reset to default** removes the saved prompt and reloads the
  external file.
- **Auto review user prompt** is shown as a preview and is editable before a
  run, but it is not saved. The template comes from
  `System-prompts/review_user.md` and is filled with the current item context
  (`request`, review JSON without `request`, category, topic, and difficulty).
- **Set review generation parameters** configures review-only generation
  parameters (saved separately from tag-generation settings).
- **Use LoRA** appears only when the selected review model has saved LoRA settings in the local database (same saved setup as Chat). The LoRA icon tooltip shows saved LoRA names and scales. Default is off. When on, Auto review uses the saved LoRA scales; when off, it sends LoRA scales as `0`. LoRA is included in the request only when the running llama.cpp model reports a `--lora` runtime argument.

**Save settings** persists the review model, system prompt, review generation
parameters, and the Use LoRA switch state. Settings are loaded when the modal opens.

### Review result

Running Auto review opens **Check the review**. While the model is responding,
you can **Abort** the review. When a result is returned, CairnMark shows a short
explanation and a proposed JSON diff. The ready status also shows a request-body
icon; click it to inspect the temporary API request body used for that review
(not saved to the database). The diff view keeps git-style changes,
shows line numbers, highlights the `request` line, and soft-wraps `\n` for
display only.

The proposed JSON can be edited with **Edit/Save/Cancel** in the modal
(front-end only). **Apply** updates the current benchmark item in the view,
including the response value, but it does not write the file. Use the benchmark
item's **Save** button to persist applied changes to JSON. **Cancel** closes the
modal without changing the view.

If the review fails, the error is shown and Apply is disabled. The debug (eye)
button can show the raw response payload for inspection.

## File expectations

- Files must use the `.json` extension.
- Files must be directly inside `Benchmark-prompts/`.
- The JSON must use supported nested topic/request structures.
- The browser treats file content and model output as untrusted text.

If a file is missing, validate its extension and JSON syntax, then reload the
page. CairnMark never scans arbitrary directories for benchmark data.

## Current limits

Automated evaluation, benchmark result history, result export, and accounts are
not working features in the preview. The evaluation page remains development
only and should not be treated as a completed workflow.
