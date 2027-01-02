# Chat workspace

---

| <a href="chat.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/chat.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/chat.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/chat.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/chat.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/chat.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/chat.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/chat.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="DA/chat.md"><img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/chat.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

The Home page is the chat workspace. It contains the model selector, system prompt, generation controls, attachments, chat tabs, saved conversations, search, and MCP tools.

<img src="./chat/chat-main.jpg" width="82%" alt="CairnMark Home page with the chat workspace, model selector, and composer">

## Contents

1. [Getting started](#1-getting-started)
2. [Generation controls](#2-generation-controls)
3. [Conversations](#3-conversations)
4. [Replies](#4-replies)
5. [Attachments](#5-attachments)
6. [MCP tools](#6-mcp-tools)
7. [Search and tags](#7-search-and-tags)
8. [Troubleshooting](#8-troubleshooting)

**Quick find**

| Topic | Section |
| --- | --- |
| Model selection by capability, speed, or quality | [1.2](#12-model-list-filters) |
| LoRA adapters | [1.4](#14-lora-adapters-llamacpp) |
| Speculative decoding | [1.5](#15-speculative-decoding-llamacpp) |
| Limiting context size | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Separate settings per chat | [3.2](#32-per-tab-setup) |
| Comparing models on one prompt | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Response threat detection | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Finding old messages | [7](#7-search-and-tags) |
| Backup and transfer of chats | [3.6](#36-save-load-import-and-export) |
| Grammar check of text/Markdown attachments | [5.2](#52-grammar-check-languagetool) |
| Limiting the tools offered to a model | [6](#6-mcp-tools) |
| Reusable task instructions (skills) | [2.4](#24-skills) |
| Response shape, tone, or language | [2.5](#25-style-and-language) |
| Table export or chart view | [4.2](#42-table-export-and-chart-view) |

---

## 1. Getting started

### 1.1 First message

A message requires an enabled model. Providers and models are enabled on **[Setup models](model-setup.md)**. The model is chosen under **Active model for the chat**. System prompt and generation settings are optional. **Send** submits the message.

Each assistant bubble shows provider, model, response time, token counts, and the request body (**Show API request body**). **Use this model** reselects the bubble's model if it is still available.

<img src="./chat/dialog-01.jpg" width="82%" alt="Chat conversation with assistant response details">

### 1.2 Model list filters

Provider buttons above the selector limit the list to one provider. The icon row below filters by capability, speed, and quality. An icon turns green when its filter is on and grey when it is off.

| Filter | Levels | Logic |
| --- | --- | --- |
| Capability | image, video, audio, tools, reasoning, speculative decoding | **AND**: image + speculative decoding lists only models with both |
| Speed | five levels (4.5) | **OR**: no selection or all five selected turns the filter off |
| Quality | happy face above 4, neutral face 3 to 4, sad face below 3 (4.6) | **OR**: models without a quality value are hidden while any icon is on. All three icons list every model with a quality value. No selection turns the filter off |

<img src="./chat/model-filter-01.jpg" width="50%" alt="Model list filtered by provider, capability, speed, and quality icons">

Provider, capability, speed, quality, and name search combine with **AND**. The result can be empty.

### 1.3 Saved setup

**Save setup** stores the selected model, system prompt, temperature, top p, top k, min p, seed, and the recent-message limit. The additional parameter modal is excluded.

<img src="./chat/chat-setup.jpg" width="30%" alt="Save setup button and saved form values">

### 1.4 LoRA adapters (llama.cpp)

**LoRA setup**, below the model selector, manages the LoRA adapters of the selected llama.cpp model.

<img src="./chat/chat-lora.jpg" width="40%" alt="Chat controls: streaming, reasoning, context, and compaction options">

| Action | Behavior |
| --- | --- |
| Open | Checks whether the model provides LoRA data. Without LoRA data the modal shows a message. |
| Load | Applies the saved LoRA settings of the model. Without saved settings, the adapters currently loaded in llama.cpp are listed. |
| Reload LoRA list | Re-reads the adapter list from llama.cpp and replaces the list in the modal. |
| Adapter row | On/Off switch and `scale` (step `0.1`). Off sets scale `0` and disables the input. On enables the input with scale `1` by default. |
| Save LoRA setting | Stores the switches and scales per model. |

A chat request includes the LoRA settings when the model has LoRA enabled and saved settings exist. Enabled adapters use their saved scale, disabled adapters use `0`.

A reply shows a LoRA icon next to the request-body icon when any used scale is above `0`. The tooltip lists names and scales. The LoRA setup frame shows the same icon when saved settings exist.

### 1.5 Speculative decoding (llama.cpp)

Speculative decoding accelerates generation. A draft mechanism proposes several tokens, and the main model keeps the accepted ones. CairnMark recognizes configured **MTP** (including integrated MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr**, and **n-gram** speculation. All mechanisms share one capability icon. Its tooltip names the detected mechanism.

Opening **Set more parameters** for a local llama.cpp model detects and saves its speculative-decoding support. The saved result, including "unsupported", is reused on later opens. After a change of the llama.cpp launch configuration, **Delete from local DB** followed by reopening the modal repeats the detection.

<img src="./chat/model-params.jpg" width="80%" alt="Chat controls: streaming, reasoning, context, and compaction options">

The icon appears beside supported models, in the **Additional model parameters** header, and as a filter below the chat model selector. The filter lists only models with detected support. The icon shows that the loaded model is configured for speculation. It does not show that a particular reply accepted draft tokens.

An assistant bubble shows the icon when its reply used speculation. The tooltip gives the mechanism name and the details reported by llama.cpp: drafted-token count, accepted-token count, and acceptance percentage.

Some draft models work only with a particular base model or LoRA. Only documented combinations are compatible. A paired LoRA and MTP are loaded in the same llama.cpp preset, with the recommended LoRA scale. The draft model is fixed when the model instance starts. LoRA scales can change per request.

llama.cpp can automatically pick up an `mtp-*.gguf` sidecar stored beside the main model, even when the active preset does not name it. Separate speculative and non-speculative configurations require the sidecars to be stored outside the main model directory and referenced only from the speculative preset. Speculation cannot be switched off reliably for a single request. A guaranteed non-speculative run requires a llama.cpp configuration started without the draft mechanism.

### 1.6 Context and parameters per llama.cpp preset

The context size of a llama.cpp model depends on the active startup preset (memory, GPU, cache, or speculative settings). CairnMark saves context and model parameters separately for each preset.

**Set more parameters** reads and saves the current context size and parameters of the selected local model. The model label shows the saved context for the active preset. The info icon next to the preset id shows the preset details.

A different preset counts as a different setup. The context meter then shows an unknown context, and the **Set more parameters** indicator turns red until the parameters are read again for that preset.

In the chat model list, a red dot and warm background mark models whose parameters are unread for the current preset. The mark disappears after reading.

A model that llama.cpp cannot load with the current preset is marked unavailable in the model list. The small unlock button next to the model clears the mark. The parameters are then read again.

---

## 2. Generation controls

<img src="./chat/chat-controls.jpg" width="80%" alt="Chat controls: streaming, reasoning, context, and compaction options">

### 2.1 Streaming, cache, weights, threat detection, and abort

| Control | Effect |
| --- | --- |
| **Stream responses** | Renders the answer as Markdown while it is generated. Off: a loading bubble shows character progress. Saved on send. |
| **Cache** | Prompt caching. On: the unchanged start of the conversation is reused, so follow-ups usually start faster. Off: every request is processed from scratch, which gives comparable timings. |
| **Weights** | Prioritizes the current request and newer context over older turns. Relevant for chats with several user requests. Off (default): the history is sent unweighted. The global setting is saved on send. |
| **Thr. Det.** | Threat and hidden-malware detection for model responses. On by default. Off returns unfiltered responses, for example for security research. |
| **Abort** | Stops the active request and removes the unanswered last message. Completed assistant messages stay. |

The red **Thr. Det.** switch sits beside **Cache**, separated from the other controls by a vertical line. Its setting is saved per model on **Send**. Changing the switch without sending does not save it. Selecting another model loads that model's saved setting, or **On** if none exists.

The saved setting applies to the model throughout CairnMark: chat, benchmark creation, benchmark runs, and other model-response workflows. Pages without the switch show a shield badge near the model selector. A checked shield means detection is on, a crossed shield means off. Detection reduces the risk from suspicious response content. It does not identify every malicious response.

### 2.2 Reasoning

For llama.cpp models that support reasoning effort, a **Reasoning** switch appears beside **Stream responses**. On: a level offered by the model (for example **low**, **medium**, **xhigh**) is selectable. Off: thinking is disabled for the request. The switch is off after every page reload.

Reasoning effort controls hidden thinking. Answer length is limited with a maximum-token parameter.

### 2.3 Context and compaction

The context meter estimates input and output tokens against the context size of the model. For a local llama.cpp model, the size is saved per startup preset (1.6).

- **Prev. messages** keeps the given number of recent user/assistant pairs. **Send all previous** removes the limit.
- **Compact** summarizes the conversation with the model. The summary becomes the new starting point. Automatic compaction runs at a chosen percentage when the context size is known. The prompts are edited in `System-prompts/compress_system.md` and `compress_user.md`.
- The trash icon on a summary bubble deletes the summary. The earlier messages become active context again, and both meters are recalculated with the current **Prev. messages** value.

### 2.4 Skills

Skills are reusable instruction sets you can turn on for a request. When a skill is selected, CairnMark applies its instructions to your message so the model follows that task style without you repeating the same prompt every time.

- **App. Skills** contains built-in skills shipped with CairnMark.
- **User Skills** contains your own skills. This selector appears when you have at least one custom skill.
- Open a skill selector, then click a skill to turn it on or off. **All skills** toggles the whole list. You can select more than one skill.
- Selected skills stay selected for the next messages until you turn them off.

**Add a custom user skill**

1. Create a folder for the skill inside the `Skills` folder.
2. Put a `SKILL.md` file in that folder.
3. In `SKILL.md`, add a short description and the instructions the model should follow.
4. Reload the Chat page. The new skill appears in **User Skills**.

Benefits: faster repeatable workflows, more consistent results, and less prompt writing for tasks you do often.

### 2.5 Style and language

The **Style and language** block in Chat setup adds optional response instructions to the next request.

- **Shape** sets the response format (for example table, checklist, JSON, report).
- **Tone** sets the writing style (for example business, concise, academic).
- **Language** sets the response language.
- Leave a selector on **None** to skip it. Multiple selected values can be used together.

Benefit: consistent output format, tone, and language without repeating the same instruction in every message.

---

## 3. Conversations

### 3.1 Chat tabs

Each tab is an independent conversation with its own messages, context meter, and attachment list.

<img src="./chat/chat-tabs.jpg" width="90%" alt="Chat tabs above the conversation with the add-tab button">

- **+** creates an empty tab (`Chat 1`, `Chat 2`, …). Up to 10 tabs can be open.
- Double-clicking a title renames the tab. `Enter` or a click elsewhere saves.
- Tabs and their conversations survive a reload. A tab without messages is discarded. One empty tab is shown when no tab has messages.
- The first tab cannot be closed. **×** on other tabs deletes the tab and its messages. **Clear chat** does the same for the active tab.

Search (7), the attachments accordion (5.3), the context values, and the saved-chat actions (3.6) apply to the active tab.

### 3.2 Per-tab setup

The gear icon at the left of a tab header opens **[tab name] tab related settings**.

<img src="./chat/per-tab-setup.jpg" width="40%" alt="User message with Copy, Re-use, and Answer again icons">

- **Enable tab setup:** on, the tab uses its own setup. Off, the tab uses the global **Chat setup** in the right sidebar.
- The tab setup holds model, LoRA (on/off and scale, from the saved LoRA settings of the model), system prompt, generation parameters, and additional model parameters.
- **Prev. messages** / **Send all previous messages** override the global history setting for the tab. The global history controls are locked while a tab setup is on. The context counter uses the tab value.
- **Weights** under **Generation parameters** overrides the global **Weights** switch while the tab setup is enabled.
- **Set more parameters** starts from the global saved model parameters. **Set** saves tab-local values, **Unset** clears them. Global parameters remain unchanged.
- **Save setup** stores the setup with the tab. Deleting the tab deletes its setup.

### 3.3 Message actions

User messages have six icons:

- **Copy** puts the text on the clipboard.
- **Re-use** returns the message to the message box for editing and resending.
- **Answer again** re-sends the message with the current model and settings and adds the answer as a response tab (3.4).
- **Edit** opens the request text in an inline editor. **Resend** sends the edited text with the current model and settings and replaces the active answer for that request. **Cancel** closes the editor without changing the request or the answer. If the edited request cannot be answered, the original request remains unchanged.
- **Open as new tab** creates a new chat tab containing the conversation up to and including that request/response pair. The new tab is not activated automatically. It keeps only the selected response for each request (no inactive `Response n` tabs) and omits request/response pairs that were excluded from history. Messages after the clicked request are not included.
- **Delete** removes the request and all related assistant answers from the chat. If the request has multiple response tabs, all of them are removed together. Deleting a request also resets the **Saved conversations** selection to the default value.

<img src="./chat/chat-icons.jpg" width="90%" alt="User message with Copy, Re-use, and Answer again icons">

Hovering over **Answer again** previews the context. Both meters show the values of the request that would be sent: history before that message, latest compaction summary, **Prev. messages** (2.3), no 👎 pairs (3.5), no unselected response tabs. Moving the pointer away restores the current values.

When an edited request is resent, the response is updated in the active answer and the **Saved conversations** selection returns to the default value.

Assistant bubbles have **Raw** (unformatted answer) and **Copy**.

Shortcuts, listed above the message box: `Enter` sends, `Shift+Enter` adds a new line, `↑` edits the last message.

### 3.4 Response tabs

Each **Answer again** adds a **Response n** tab below the message, up to 10 per request.

<img src="./chat/chat-responses.jpg" width="90%" alt="Response tabs below a user message">

- A click on a tab switches the answer. The tooltip names the model.
- The last clicked tab is the default of the request and stays active after a reload.
- A later request sends only the default answer of each earlier message (the first if none was chosen), within the **Prev. messages** limit (2.3).
- When more than one response exists, each response bubble shows a small trash icon in its top-right corner. It deletes only that response. If deleting leaves one response, that remaining response stays and its delete icon is hidden; the last remaining response can be removed only with the user request's delete icon.
- **Answer again** reuses the original attachments and drops the types the selected model cannot handle (image, audio, video).

### 3.5 History feedback

Each assistant reply has two thumbs at the right end of the bottom row, next to the **#** tag icon (7.3):

- **👍 Use in history** (default) keeps the reply in the history and in the context calculation.
- **👎 Exclude from history** removes the reply and its user message from the history sent to the model and from the context meters.

<img src="./chat/chat-history.jpg" width="90%" alt="Row below a reply with Raw, Copy, rating stars, and history thumbs">

A thumb can be changed at any time. The active thumb is blue, the inactive one grey. The meters update immediately.

### 3.6 Save, load, import, and export

All actions apply to the active tab.

| Action | Effect |
| --- | --- |
| **Save chat** | Stores a named copy. The tab title is the default name. |
| **Load** | Puts the selected saved chat into the tab and renames the tab. |
| **Replace** | Overwrites the selected saved chat with the conversation of the tab. |
| **Delete** | Removes the selected saved chat and clears the tab. |
| **Export** | Writes an import-ready JSON file to `Exported-chat/`. |
| **Import** | Validates an exported file, then replaces the history of the tab. |

Error bubbles, link screenshots (4.8), and document cards (4.9) persist across reload, load, export, and import.

The file `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` is an example for **Import**.

<img src="./chat/chat-controls.jpg" width="70%" alt="Save chat, Load, Replace, Delete, Export, and Import buttons">
<img src="./chat/chat-controls-02.jpg" width="70%" alt="Saved chat selection and import or export dialog">

---

## 4. Replies

### 4.1 Code, HTML, and SVG

Replies render Markdown with syntax-highlighted code blocks.

<img src="./chat/codeblock-header.jpg" width="90%" alt="Code block header with language label, Copy, Save, and accordion arrow">

| Block | Control | Effect |
| --- | --- | --- |
| All code | **Copy** | Copies the code. |
| All code | **Save** | Opens the system save dialog and stores only the code, with an extension matching the language. |
| All code | Accordion arrow | Collapses or expands the source. Blocks start collapsed at 400 px with a vertical scrollbar. |
| HTML | **Show** / **Code** | Switches between a sanitized preview in a sandboxed frame and the source. |
| HTML | Globe icon | Opens the raw HTML in a new browser tab. |
| HTML | Image icon (**Preview HTML**) | Shows the whole page as a floating preview on hover. A click opens the save dialog for a JPEG of the page. |
| SVG (` ```svg `) | **Show** / **Code** | Switches between the rendered vector image and the source. |

A rendered HTML or SVG preview keeps its full height. The accordion arrow is disabled until **Code** is shown again.

<img src="./chat/html-preview.jpg" width="90%" alt="HTML code block with Show, Save, Copy, open-in-new-tab, and Preview HTML controls and a floating page preview">

<img src="./chat/chat-code02.jpg" width="90%" alt="HTML reply shown as a rendered preview in the chat bubble">

<img src="./chat/chat-code01.jpg" width="90%" alt="HTML reply shown as highlighted source code in the chat bubble">

### 4.2 Table export and chart view

Rendered Markdown tables have a footer with a chart icon and export icons. Each action applies only to that table.

- **Chart icon** opens a table view modal. Available views: Column, Horizontal, Line, Scatter, Bubble, Doughnut, Radar, Table, and Fancy table.
- **SVG / JPG / PDF / DOC / XLS / MD** in the modal exports the current chart or table data.

| Icon | Output |
| --- | --- |
| **PDF** | A4 portrait PDF |
| **DOC** | Word-compatible RTF (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Markdown table (`.md`) |
| **JSON** | JSON data (`.json`) |

Export icons open the standard save dialog, or a browser download when the dialog is unavailable. PDF export requires the `fpdf2` Python package.

Benefit: table results can be reused as files or quickly inspected as charts without leaving the chat.

### 4.3 Response export

The assistant response footer has four export icons, left of **Use history** / **Exclude history**:

| Icon | Output |
| --- | --- |
| **TXT** | Plain readable text (`.txt`, markup removed) |
| **MD** | Original Markdown (`.md`) |
| **PDF** | A4 portrait PDF (`.pdf`) |
| **RTF** | Word-compatible RTF (`.rtf`) |

Each icon opens the standard save dialog, or a browser download when the dialog is unavailable. The file name is the name of the active chat tab. PDF and RTF exports keep headings, lists, quotes, and code blocks without Markdown/HTML tags. PDF export requires the `fpdf2` Python package.

### 4.4 Response details

- A failed request adds a red error bubble with the same details as a successful reply: provider, model, system prompt, request body, time.
- A tool icon next to **Show API request body** marks replies that used MCP tools. The tooltip lists the called tools in `provider::tool` form.
- A speculative-decoding icon marks replies that used a supported draft mechanism. The tooltip shows its type and the available drafted-token, accepted-token, and acceptance details.

Two thin lines in the bubble header show:

- **Upper line:** input + output tokens of the exchange against the maximum context size of the model. The color runs from green through blue and orange to red as the line fills.
- **Lower line:** speed of the reply compared with the usual speed of its model (4.5).

<img src="./chat/assistant-icons.jpg" width="85%" alt="Assistant bubble header with context and speed meter lines and tool icon">

A tooltip on each line gives exact values. The context line is grey when the context size is unknown. **Set more parameters** reads the size from a local model.

### 4.5 Speed

Speed is output tokens per second. Failed replies, replies under 30 output tokens, and replies that used MCP tools are excluded.

**Model speedometer.** A speedometer appears beside the model name in assistant bubbles and model dropdowns.

- Model speed = total output tokens / total response time.
- A model is eligible from 1,000 total output tokens. Levels appear when at least three models are eligible. Before that, the tooltip shows tokens/s only.
- The level compares the model with the median speed of the eligible models:

| Level | Speed compared with the median |
| --- | --- |
| Very fast | 2.0× or above |
| Fast | 1.3× to below 2.0× |
| Average | 0.77× to below 1.3× |
| Slow | 0.5× to below 0.77× |
| Very slow | below 0.5× |

The tooltip shows tokens/s, the ratio to the median, and the reply count. Levels shift until more replies are measured. The speed filter of the model list (1.2) uses these levels.

<img src="./chat/speedomaters.jpg" width="50%" alt="Speedometer icons showing relative model speed levels">

**Reply speed line.** The lower header line compares one reply with the usual speed of its model (the model totals without that reply):

| Reply speed vs usual | Line fill |
| --- | --- |
| 0.25× | empty |
| 0.5× | 25% |
| 1× | 50% |
| 2× | 75% |
| 4× or more | 100% |

If the model has fewer than 1,000 output tokens without the reply, the median of the eligible models is the reference. The tooltip shows tokens/s, the ratio, the reference, and the tokens and time of the reply. After a model switch it can add "Includes model load."

### 4.6 Model quality

Every assistant reply except a failed one has a five-star rating in the bottom row. **Raw** and **Copy** are on the left, the history thumbs and **#** tag icon on the right.

- Stars are grey and turn blue on hover. Values run from 0.5 to 5 in 0.5 steps.
- A click saves the rating. A click on the same rating clears it.

<img src="./chat/qualitymeters.jpg" width="50%" alt="Speedometer icons showing relative model speed levels">

A quality ring appears next to the speedometer once a model has at least 3 ratings. It fills in proportion to the score and shows the rounded score in the center.

- **Score:** weighted average. Every model counts as if it had three extra ratings of 3.5, so a single rating does not decide between best and worst. Real ratings outweigh the extra ones as they accumulate.
- **Filter:** the model list uses three smiley faces: above 4, 3 to 4, below 3 (1.2).
- **Totals:** ratings stay in the model totals after a chat is deleted. Importing a chat does not add its ratings again.

### 4.7 Images, audio, and video in answers

- **Images:** direct public image URLs show as previews and keep their link (25 MB download limit). Private-network targets and sites that require a login, CAPTCHA, hotlink permission, or an expiring token remain ordinary links.
- **Audio and video:** direct audio URLs become compact players. Supported YouTube and Vimeo watch URLs become video players. Search pages and unsupported hosts remain links.
- **Reverse search:** uploaded image previews offer **Google Lens**, **TinEye**, and **Yandex**. For uploaded images, CairnMark opens the upload page of the provider and the image is sent there. For public external images, CairnMark passes the image URL to the provider.

<img src="./chat/embedd-images.jpg" width="80%" alt="Image preview in a response with download and reverse-search buttons">

### 4.8 Webpage link screenshots

Hovering over a public HTTP/HTTPS link can show a screenshot, 320 pixels high. CairnMark captures up to five distinct pages per response. Pages that do not return HTTP 200, are not safe public destinations, or load too slowly are skipped.

<img src="./chat/link-screenshot.jpg" width="80%" alt="Screenshot preview shown when hovering a webpage link">

A right click on the chat tool icon switches **Capture webpage preview** on or off and sets its timeout (1–30 seconds, default on and 2 seconds). The other options of that dialog are described in **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.9 Generated documents

A document created by an MCP tool in `Generated-documents/` appears in the reply as a card with the filename and a download action. Content and cards are shown above a separator, **Raw** and **Copy** below it.

Hovering over a card, or over a document in the attachments accordion (5.3), opens a floating preview up to 480 × 600 pixels. The pointer moves into the panel to scroll. The preview closes when the pointer leaves both the name and the panel.

- **PDF** displays directly.
- **DOCX, ODT, text, Markdown, JSON, and CSV** display as a simple HTML view with headings, text formatting, lists, and tables.

Previews work without LibreOffice. The downloaded original provides exact pagination, embedded media, advanced styles, and legacy formats such as `.doc`.

---

## 5. Attachments

### 5.1 Attaching files

<img src="./chat/chat-attachments-01.jpg" width="70%" alt="Attachment button in the chat composer">

Supported files are checked before they are sent to a provider.

| Type | Handling |
| --- | --- |
| Images | Resized for the request. A local preview can be kept. |
| Video | Converted at the selected FPS. Optional audio analysis is sent as a second request. |
| Audio | Converted to a provider-compatible format. |
| Documents | Sent as extracted text. Without a configured MinerU endpoint, only `.txt`, `.md`, and `.json` files are available. When a MinerU endpoint is configured, an availability check enables supported binary document types; if the endpoint is unavailable, the selection falls back to `.txt`, `.md`, and `.json`. Right-click the document or folder icon to open MinerU settings. |

Audio and video conversion requires `ffmpeg` on `PATH`.

Media preference switches are saved separately. Cancelling the parameter modal discards its temporary fields. Saving keeps them until the page reloads.

**Image**

<img src="./chat/media-01.jpg" width="70%" alt="Image attached to a chat message">
<img src="./chat/media-01a.jpg" width="70%" alt="Model's analysis of the attached image">

**Video**

<img src="./chat/media-02.jpg" width="70%" alt="Video attached with FPS setting">
<img src="./chat/media-02a.jpg" width="70%" alt="Model's analysis of the attached video">

**Audio**

<img src="./chat/media-03.jpg" width="70%" alt="Audio file attached to a chat message">
<img src="./chat/media-03a.jpg" width="70%" alt="Model's analysis of the attached audio">

### 5.2 Grammar check (LanguageTool)

A **Grammar check** selector appears near the attachment controls when a `.txt` or `.md` file is attached and the configured LanguageTool endpoint is reachable.

- **None** (default): no grammar check.
- **Auto**: detects the language automatically.
- **Language code**: checks with the selected language.

<img src="./chat/language-tool01.jpg" width="40%" alt="Language tool">

The **Level** switch enables stricter checking (`picky`). Normal checking, the default, usually suits technical text.

The gear button opens **LanguageTool settings**:

- **API access**: **Endpoint URL** (required). **Username** and **Access token** are optional and apply to an official LanguageTool API account. Saved settings are used for later grammar checks.
- **Request parameters**: optional checks such as **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only**, and **Dictionary**. For technical manuals, disabling `TYPOS` reduces false positives on product names and code-like terms.

<img src="./chat/language-tool02.jpg" width="50%" alt="Language tool">

With a language other than **None** selected, the attached text/Markdown file is checked before sending. The corrected text is used for the request. The corrected file is saved and offered as a downloadable document in the answer.

### 5.3 Chat attachments accordion

A collapsed **Chat attachments** row appears above the conversation when the active tab contains files or links. It lists **Images**, **Audios**, **Videos**, **Documents**, and **External links**.

- Local items show the filename and a download action.
- Hovering over an image filename shows a floating preview.
- A moved or deleted file keeps its name with a **Missing** notice.

<img src="./chat/chat-attachments.jpg" width="70%" alt="Chat attachments accordion listing images, documents, and links">

Deleting or clearing a tab removes only the preview copies that no other tab or saved chat uses. Files in `Generated-documents/` are never deleted with a chat. The folder is managed manually.

### 5.4 Folder batch

The folder icon next to **Upload document** selects a folder for batch processing. Left-click starts folder selection. When a MinerU endpoint is configured, the same availability check is used as for document upload: with MinerU online, supported document types are counted; if unavailable, only `.txt`, `.md`, and `.json` files are counted. Without a configured MinerU endpoint, only `.txt`, `.md`, and `.json` files are counted. Only files in the selected folder are included; subfolders are ignored.

When supported files are found, a folder box appears with the folder name and `X files / N selected`. The up arrow opens the supported file list. Files can be selected or deselected individually; when more than 3 files are listed, an **All files** switch selects or deselects all.

On **Send**, selected files are processed one by one with the same prompt and setup. Progress is shown above the input as `Processing: filename size 1/N`, with **Abort** to stop the batch. Text-based files are sent as extracted text. Compatible binary files are processed through MinerU before the request when MinerU is available, the same as a single document upload. The folder box is removed when the batch finishes.

---

## 6. MCP tools

The tool button appears for models that support tool calls. With **Automatic tool scope** on, a quick bar next to the button lists each enabled service. A service opens its tool list. Single tools switch on (red LED) or off (grey LED) for the next request. Only the selected tools are sent to the model, which keeps the tool definitions small.

<img src="./tools/tool-connect.jpg" width="35%" alt="Chat tool button for connecting MCP tools">

<img src="./chat/mcp-quick.jpg" width="70%" alt="Quick tool bar under the message box with service LEDs and a tool dropdown">

- **[MCP tool handling](mcp-tools.md)**: switches, status, and global policy
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: the quick bar in detail
- **[Local SearXNG setup](tool-setup.md)**
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**

---

## 7. Search and tags

The search bar above the chat tabs searches the active tab. **Word search** matches the typed text. **Semantic search** matches the meaning of response tags.

<img src="./chat/searchbar.jpg" width="90%" alt="Search bar with semantic search switch, Body, tags, user, case, and match switches, and result counter">

### 7.1 Searching a chat

1. **Search** or `Enter` runs the query. Search does not run while typing.
2. **▲** and **▼** (showing the position, for example 3/5), or `Enter` and `Shift+Enter`, move between matches.
3. `Escape` or clearing the input restores the full chat. While a search is active, user/assistant pairs without a match are hidden.

Word search syntax: plain terms must all match (AND), `-term` excludes, `"phrase"` matches exactly. Matches are highlighted. Search is unavailable when the query is empty or when **Body**, **#Tags**, and **User** are all off.

| Control | Effect |
| --- | --- |
| **Semantic search** switch | On: finds replies by the meaning of their tags. Off: word search. Disabled when the active chat has no tag embeddings. When embeddings exist, the last state is restored. |
| **Body** | Searches the text of assistant replies. |
| **#Tags** | Searches saved response tags. Disabled when the active chat has no saved tags. When tags exist, the last state is restored. |
| **User** | Includes the user's own messages (words and phrases only). |
| **C. Sens.** | Case-sensitive matching. |
| **Match** | Whole-word matching. |
| **▲ ▼** and counter | Previous or next match, and the position among all matches. |
| **▲ ▼** and request number | Jumps to the previous or next user request in the active chat and shows the current request number. The number updates when you send a request or switch/load/import a chat; scrolling does not change it. |
| Gear button | Opens **Tag and search settings** (7.2). |

Semantic search compares the query with the tags of each assistant reply, so a reply can match with different words. It searches tags only. Replies without a usable embedding trigger a notice (for example "Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used") and are searched by body words. Generating tags or regenerating the embedding (7.3) includes them.

<img src="./chat/search-results.jpg" width="90%" alt="Search results with non-matching message pairs hidden and a match counter">

### 7.2 Tag and search settings

The gear button on the right of the search bar opens **Tag and search settings**. **Save settings** saves and closes the dialog.

<img src="./chat/search-global-setup.jpg" width="70%" alt="Tag and search settings dialog with tag generation and embedding options">

Semantic search requires three steps:

1. Turn on **Auto-generate tags** and select a **Tag model**.
2. Turn on **Enable embeddings** and select an **Embedding model**.
3. Select **Save settings**.

New replies then receive tags and embeddings automatically. Existing replies receive them through the tag icon (7.3).

**Tag generation**

| Setting | Effect |
| --- | --- |
| **Auto-generate tags** | Creates tags after each new assistant response. Requires a tag model. Off: tags are created on demand only (7.3). |
| **Tag model** | The model that writes the tags. Any chat model in the list is usable. A small, fast model is sufficient. |
| **Set tag generation parameters** | Parameters for tag generation only. llama.cpp lists all parameters the server reports. Other providers show temperature, top p, top k, min p, and max tokens. Tag generation runs without reasoning, streaming, or MCP tools, and with prompt caching on. |
| **Tag generation prompt** | Instructions sent to the tag model. The default asks for 3 to 30 concise, normalized keywords in `keyword1; keyword2; keyword3;` format. |

**Embeddings and semantic search**

| Setting | Effect |
| --- | --- |
| **Enable embeddings** | Generates and stores embeddings for response tags. Stays off until an embedding model is selected. |
| **Embedding model** | Lists the models in the `embedding/` folder. The folder is managed manually. A small model such as Qwen3-Embedding-0.6B is sufficient. |
| **Similarity threshold** | Minimum score (0 to 1) for a semantic match. Higher values return fewer, closer matches. |
| **Max semantic results** | Limit of semantic matches (1 to 100). |
| **Normalize embeddings** | Normalizes vectors before comparison. |

### 7.3 Response tags

Assistant replies show a **#** tag icon next to the history thumbs. The icon changes with the state of the tags and embedding of the reply.

- **Left click** generates tags for the reply. A spinner shows progress.
- **Right click** opens **Response tags**:

| Action | Effect |
| --- | --- |
| Tag list | Manual editing of the tags. |
| **Generate tags** | Shows new tags as a preview only. |
| **Save tags** | Saves them, closes the dialog, and creates the embedding when embeddings are enabled. |
| **Regenerate embedding** | Rebuilds the embedding from the saved tags with the current embedding settings. Requires saved tags. |
| **Delete tags** | Removes the tags and the embedding. |

<img src="./chat/search-assistant-tags.jpg" width="90%" alt="Response tags dialog with tag list and Generate tags, Regenerate embedding, Save tags, and Delete tags buttons">

Tags are normalized keywords separated by a semicolon and a space, for example `python; async-io; error-handling;`. Saved tags serve both searches: their embeddings power semantic search, and the tag text is searched by keyword when **#Tags** is on (7.1).

---

## 8. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| Context meter has no maximum | The context size is unknown. **Set more parameters** of the local model reads it. For llama.cpp, the parameters are read again after a change of the startup preset. Hosted models may not report a size. |
| MTP appears after starting a non-MTP llama.cpp preset | The llama.cpp router can automatically discover an `mtp-*.gguf` sidecar beside the main model. Moving the sidecar to a separate directory, referencing it only from the MTP preset, and restarting llama.cpp prevents this. In CairnMark, deleting the saved local parameter data of the model and reopening **Set more parameters** refreshes the detection. |
| Speculative support is missing or shows an old type | Detection is cached after the first check, including an unsupported result. **Delete from local DB** in **Set more parameters**, followed by reopening it while the intended llama.cpp preset is active, repeats the detection. |
| Media conversion fails | `ffmpeg` must be available in the terminal that started CairnMark. A smaller file or a lower video FPS can help. |
| Imported chat is rejected | Only JSON files exported by CairnMark are accepted. Invalid or oversized content is rejected and the current conversation stays unchanged. |
| **Semantic search** switch is disabled | The active chat has no tag embeddings. Enable embeddings (7.2) and generate tags (7.3). |
| **#Tags** switch is disabled | The active chat has no saved tags. Generate and save tags (7.3). |
| Semantic search skips some replies | These replies have no usable embedding and are searched by body words. Generate tags or regenerate the embedding (7.3). |
