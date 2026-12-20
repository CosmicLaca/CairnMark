# Chat workspace

---

| <a href="chat.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/chat.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/chat.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

The Home page combines model selection, system prompt, generation controls, attachments, chat tabs, saved conversations, search, and MCP tools.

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

| I want to | Go to |
| --- | --- |
| Find a model by capability, speed, or quality | [1.2](#12-model-list-filters) |
| Use a LoRA adapter | [1.4](#14-lora-adapters-llamacpp) |
| Use or verify speculative decoding | [1.5](#15-speculative-decoding-llamacpp) |
| Keep a context small | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Use different settings per chat | [3.2](#32-per-tab-setup) |
| Compare models on one prompt | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Turn response threat detection on or off | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Find an old message | [7](#7-search-and-tags) |
| Back up or move a chat | [3.6](#36-save-load-import-and-export) |
| Check grammar in a text/Markdown attachment | [5.2](#52-grammar-check-languagetool) |
| Limit the tools a model sees | [6](#6-mcp-tools) |

---

## 1. Getting started

### 1.1 First message

1. Enable providers and models on **[Setup models](model-setup.md)**.
2. Select a model under **Active model for the chat**.
3. Enter an optional system prompt and generation settings.
4. Type a message and select **Send**.

Each assistant bubble shows provider, model, response time, token counts, and the request body (**Show API request body**). **Use this model** reselects the bubble's model if it is still available.

<img src="./chat/dialog-01.jpg" width="82%" alt="Chat conversation with assistant response details">

### 1.2 Model list filters

Provider buttons above the selector show one provider at a time. The icon row below filters by capability, speed, and quality. Select an icon to turn its filter on (green) and select it again to turn it off.

| Filter | Levels | Logic |
| --- | --- | --- |
| Capability | image, video, audio, tools, reasoning, speculative decoding | **AND**: image + speculative decoding lists only models with both |
| Speed | five levels (4.5) | **OR**: no selection or all five turns the filter off |
| Quality | happy face above 4, neutral face 3 to 4, sad face below 3 (4.6) | **OR**: models without a quality value are hidden while any icon is on. All three icons list every model with a quality value. No selection turns the filter off |

<img src="./chat/model-filter-01.jpg" width="50%" alt="Model list filtered by provider, capability, speed, and quality icons">

Provider, capability, speed, quality, and name search combine with **AND**. An empty result is possible.

### 1.3 Saved setup

**Save setup** stores the selected model, system prompt, temperature, top p, top k, min p, seed, and the recent-message limit. The additional parameter modal is not part of it.

<img src="./chat/chat-setup.jpg" width="30%" alt="Save setup button and saved form values">

### 1.4 LoRA adapters (llama.cpp)

**LoRA setup** below the model selector manages LoRA adapters of the selected llama.cpp model.

<img src="./chat/chat-lora.jpg" width="40%" alt="Chat controls: streaming, reasoning, context, and compaction options">

| Action | Behavior |
| --- | --- |
| Open | Checks the model on the llama.cpp server (`/v1/models`) for LoRA data. Without LoRA data the modal shows a message and sends no request to the slower adapter endpoint. |
| Load | Uses the saved LoRA settings of the model. Without saved settings it reads the loaded adapters from llama.cpp (`/lora-adapters?model=...`). |
| Reload LoRA list | Re-reads the adapter list from llama.cpp and replaces the list in the modal. |
| Adapter row | On/Off switch and `scale` (step `0.1`). Off sets scale `0` and disables the input. On enables the input with scale `1` by default. |
| Save LoRA setting | Stores the switches and scales per model. |

Each chat request checks the runtime `--lora` state on `/v1/models`. The request body gets a `lora` key only when LoRA is confirmed and saved settings exist. Enabled adapters send their saved scale, disabled ones send `0`.

A reply shows a LoRA icon next to the request-body icon when any used scale is above `0`. The tooltip lists names and scales. The LoRA setup frame shows the same icon when saved settings exist.

### 1.5 Speculative decoding (llama.cpp)

Speculative decoding can accelerate generation by drafting several tokens and keeping the ones accepted by the main model. CairnMark recognizes configured **MTP** (including integrated MTP), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr**, and **n-gram** speculation. These mechanisms share one capability icon; its tooltip identifies the detected mechanism.

Open **Set more parameters** once for a local llama.cpp model to detect and save its speculative-decoding support. The saved result is reused on later opens, including a saved unsupported result, so CairnMark does not repeatedly probe the server. If the llama.cpp launch configuration changes, use **Delete from local DB**, then reopen the modal to detect the model again.

<img src="./chat/model-params.jpg" width="80%" alt="Chat controls: streaming, reasoning, context, and compaction options">

The shared icon appears beside supported models, in the **Additional model parameters** header, and as a filter below the chat model selector. Select the filter to list only models with detected speculative-decoding support. The icon indicates that the loaded model is configured for speculation; it does not guarantee that a particular reply accepted draft tokens.

When a reply actually uses speculation, its assistant bubble shows the same icon. Hover over it to see the mechanism name and the available per-request details, such as drafted-token count, accepted-token count, and acceptance percentage reported by llama.cpp.

Some draft models are designed for a particular base model or LoRA. Use only a documented compatible combination; for a paired LoRA and MTP, load both in the same llama.cpp preset with the recommended LoRA scale. The draft model is fixed when the model instance starts, even though LoRA scales can be changed per request.

llama.cpp's router may automatically discover an `mtp-*.gguf` sidecar stored beside the main model, even when the active preset does not explicitly name it. To keep separate speculative and non-speculative launch configurations, store sidecars outside the main model directory and reference them only from the speculative preset. Speculation cannot currently be switched off reliably for one chat request; use a llama.cpp configuration started without the draft mechanism when you need a guaranteed non-speculative run.

### 1.6 Context and parameters per llama.cpp preset

The real context size of a llama.cpp model can change with the active startup preset (for example different memory, GPU, cache, or speculative settings). CairnMark saves context and model parameters separately for each preset, so one preset does not reuse another preset's values.

Open **Set more parameters** for the selected local model to read and save its current context size and parameters. The model label shows the saved context for the active preset, and the info icon next to the preset id shows the preset details.

If you start llama.cpp with a different preset, CairnMark treats it as a different setup: the context meter shows unknown context and the **Set more parameters** indicator turns red until you read parameters again for that preset. This prevents using an old context value by mistake.

In the chat model list, a red dot and warm background mark models whose parameters have not been read yet for the current preset. After reading parameters, the mark disappears.

If a model cannot be loaded by llama.cpp with the current preset, it is marked as unavailable for that preset in the chat model list. After fixing or changing the preset, use the small unlock button next to that model to clear the mark, then read parameters again.

---

## 2. Generation controls

<img src="./chat/chat-controls.jpg" width="80%" alt="Chat controls: streaming, reasoning, context, and compaction options">

### 2.1 Streaming, cache, weights, threat detection, and abort

| Control | Effect |
| --- | --- |
| **Stream responses** | Renders the answer as Markdown while it is generated. Off: a loading bubble shows character progress. Saved when you send a request. |
| **Cache** | Prompt caching. On: the server reuses the unchanged start of the conversation, so follow-ups usually start faster. Off: every request is processed from scratch, which gives fair timings. |
| **Weights** | Helps the model prioritize the current request and newer conversation context over older turns. It affects chats with multiple user requests. Off (default): sends the conversation history without weighting. The global setting is saved when you send a request. |
| **Thr. Det.** | Threat and hidden-malware detection for model responses. It is on by default. Turn it off only when you intentionally need an unfiltered response for security research. |
| **Abort** | Stops the active request and removes your unanswered last message. Completed assistant messages stay. |

The red **Thr. Det.** switch is beside **Cache**, separated from the other controls by a vertical line. Its setting is saved for the selected model only when you select **Send**; changing the switch without sending does not save it. Selecting another model loads that model's saved setting, or uses the default **On** state if it has never been saved.

The saved setting applies to that model across CairnMark, including chat, benchmark creation, benchmark runs, and other model-response workflows. Pages without the switch show a shield badge near their model selector: the checked shield means detection is on, and the crossed shield means it is off. Detection reduces the risk from suspicious response content but is not a guarantee that every malicious response will be identified.

### 2.2 Reasoning

For llama.cpp models that support reasoning effort, a **Reasoning** switch appears beside **Stream responses**. On: choose a level the model offers (for example **low**, **medium**, **xhigh**). Off: thinking is disabled for the request. The switch is off after every page reload.

Reasoning effort controls hidden thinking. Limit answer length with a maximum-token parameter.

### 2.3 Context and compaction

The context meter estimates input and output tokens against the model's context size. For a local llama.cpp model, this size is saved for the active startup preset; if you change the preset, read parameters again so the meter uses the correct value.

- **Prev. messages** keeps that many recent user/assistant pairs. **Send all previous** removes the limit.
- **Compact** summarizes the conversation with the model. The summary becomes the new starting point. Automatic compaction runs at a chosen percentage when the context size is known. Edit the prompts in `System-prompts/compress_system.md` and `compress_user.md`.
- The trash icon on a summary bubble deletes the summary. The earlier messages become active context again, and both meters are recalculated with the current **Prev. messages** value.

---

## 3. Conversations

### 3.1 Chat tabs

Each tab is an independent conversation with its own messages, context meter, and attachment list.

<img src="./chat/chat-tabs.jpg" width="90%" alt="Chat tabs above the conversation with the add-tab button">

- **+** creates an empty tab (`Chat 1`, `Chat 2`, …). Up to 10 tabs can be open.
- Double-click a title to rename. `Enter` or a click elsewhere saves.
- Tabs and their conversations survive a reload. A tab without messages is not kept. One empty tab is shown when no tab has messages.
- The first tab cannot be closed. **×** on other tabs deletes the tab and its messages. **Clear chat** does the same for the active tab.

Search (7), the attachments accordion (5.2), the context values, and the saved-chat actions (3.6) follow the active tab.

### 3.2 Per-tab setup

The gear icon at the left of a tab header opens **[tab name] tab related settings**.

<img src="./chat/per-tab-setup.jpg" width="40%" alt="User message with Copy, Re-use, and Answer again icons">

- **Enable tab setup:** on = the tab uses its own setup, off = it uses the global **Chat setup** in the right sidebar.
- The tab setup holds model, LoRA (on/off and scale, from the saved LoRA settings of the model), system prompt, generation parameters, and additional model parameters.
- **Prev. messages** / **Send all previous messages** override the global history setting for the tab. The global history controls are locked while a tab setup is on, and the context counter uses the tab value.
- **Weights** under **Generation parameters** overrides the global **Weights** switch while the tab setup is enabled.
- **Set more parameters** starts from the global saved model parameters. **Set** saves tab-local values, **Unset** clears them. Global parameters stay unchanged.
- **Save setup** stores the setup with the tab. Deleting the tab deletes its setup.

### 3.3 Message actions

Your messages have three icons:

- **Copy** puts the text on the clipboard.
- **Re-use** puts the message back in the message box for editing and resending.
- **Answer again** re-sends the message with the current model and settings and adds the answer as a response tab (3.4).

<img src="./chat/chat-icons.jpg" width="90%" alt="User message with Copy, Re-use, and Answer again icons">

Hovering over **Answer again** previews the context: both meters show the values of the request that would be sent (history before that message, latest compaction summary, **Prev. messages** (2.3), no 👎 pairs (3.5), no unselected response tabs). Moving the pointer away restores the current values.

Assistant bubbles have **Raw** (unformatted answer) and **Copy**.

Shortcuts, listed above the message box: `Enter` sends, `Shift+Enter` adds a new line, `↑` edits the last message.

### 3.4 Response tabs

Each **Answer again** adds a **Response n** tab below the message, up to 10 per request.

<img src="./chat/chat-responses.jpg" width="90%" alt="Response tabs below a user message">

- Click a tab to switch answers. The tooltip names the model.
- The last clicked tab is the request's default and stays active after a reload.
- A later request sends only the default answer (the first one if none was chosen) for each earlier message, within the **Prev. messages** limit (2.3).
- **Answer again** reuses the original attachments and drops the types the selected model cannot handle (image, audio, video).

### 3.5 History feedback

Each assistant reply has two thumbs at the right end of the bottom row, next to the **#** tag icon (7.3):

- **👍 Use in history** (default) keeps the reply in the history and in the context calculation.
- **👎 Exclude from history** removes the reply and its user message from the history sent to the model and from the context meters.

<img src="./chat/chat-history.jpg" width="90%" alt="Row below a reply with Raw, Copy, rating stars, and history thumbs">

A thumb can be changed at any time. The active thumb is blue, the inactive one grey, and the meters update immediately.

### 3.6 Save, load, import, and export

All actions apply to the active tab.

| Action | Effect |
| --- | --- |
| **Save chat** | Stores a named copy. The tab title is the default name. |
| **Load** | Puts the selected saved chat into the tab and renames the tab. |
| **Replace** | Overwrites the selected saved chat with the tab's conversation. |
| **Delete** | Removes the selected saved chat and clears the tab. |
| **Export** | Writes an import-ready JSON file to `Exported-chat/`. |
| **Import** | Validates an exported file, then replaces the tab's history. |

Error bubbles, link screenshots (4.8), and document cards (4.9) persist across reload, load, export, and import.

To try an example, select **Import** and open `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json`.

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
| All code | **Save** | Opens the system save dialog and stores only the code, with an extension that matches the language. |
| All code | Accordion arrow | Collapses or expands the source. Blocks start collapsed at 400 px with a vertical scrollbar. |
| HTML | **Show** / **Code** | Renders a sanitized preview in a sandboxed frame, or returns to the source. |
| HTML | Globe icon | Opens the raw HTML in a new browser tab. |
| HTML | Image icon (**Preview HTML**) | Shows the whole page as a floating preview on hover. A click opens the save dialog for a JPEG of it. |
| SVG (` ```svg `) | **Show** / **Code** | Renders the SVG as a vector image, or returns to the source. |

A rendered HTML or SVG preview keeps its full height. The accordion arrow is disabled until you return to **Code**.

<img src="./chat/html-preview.jpg" width="90%" alt="HTML code block with Show, Save, Copy, open-in-new-tab, and Preview HTML controls and a floating page preview">

<img src="./chat/chat-code02.jpg" width="90%" alt="HTML reply shown as a rendered preview in the chat bubble">

<img src="./chat/chat-code01.jpg" width="90%" alt="HTML reply shown as highlighted source code in the chat bubble">

### 4.2 Table export

Rendered Markdown tables have an export footer. It exports only that table:

| Icon | Output |
| --- | --- |
| **PDF** | A4 portrait PDF |
| **DOC** | Word-compatible RTF (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Markdown table (`.md`) |

Each icon opens the standard save dialog, or a browser download when the dialog is not available. PDF export requires the `fpdf2` Python package.

### 4.3 Response export

The assistant response footer also has four export icons (left of **Use history** / **Exclude history**):

| Icon | Output |
| --- | --- |
| **TXT** | Plain readable text (`.txt`, markup removed) |
| **MD** | Original Markdown (`.md`) |
| **PDF** | A4 portrait PDF (`.pdf`) |
| **RTF** | Word-compatible RTF (`.rtf`) |

Each icon opens the standard save dialog, or a browser download when the dialog is not available. The file name uses the active chat tab name. PDF/RTF exports keep readable structure (headings, lists, quotes, code blocks) without Markdown/HTML tags. PDF export requires the `fpdf2` Python package.

### 4.4 Response details

- A failed request adds a red error bubble with the same details as a successful reply (provider, model, system prompt, request body, time).
- A tool icon next to **Show API request body** appears when a reply used MCP tools. Hover to list the tools called, in `provider::tool` form.
- A speculative-decoding icon appears when that reply used a supported draft mechanism. Hover to see its type and the available drafted-token, accepted-token, and acceptance details.

Two thin lines in the bubble header show:

- **Upper line:** input + output tokens of this exchange against the model's maximum context size. It runs from green through blue and orange to red as it fills.
- **Lower line:** speed of this reply compared with the usual speed of its model (4.5).

<img src="./chat/assistant-icons.jpg" width="85%" alt="Assistant bubble header with context and speed meter lines and tool icon">

Hover over a line for exact values. The context line is grey when the context size is unknown. Open **Set more parameters** once to read it from a local model.

### 4.5 Speed

Speed is output tokens per second. Failed replies, replies under 30 output tokens, and replies that used MCP tools are not counted.

**Model speedometer.** A speedometer appears beside the model name in assistant bubbles and model dropdowns.

- Model speed = total output tokens / total response time.
- A model is eligible once it has at least 1,000 total output tokens. Levels appear when at least three models are eligible. Before that, the tooltip shows tokens/s only.
- The level compares the model with the median speed of the eligible models:

| Level | Speed compared with the median |
| --- | --- |
| Very fast | 2.0× or above |
| Fast | 1.3× to below 2.0× |
| Average | 0.77× to below 1.3× |
| Slow | 0.5× to below 0.77× |
| Very slow | below 0.5× |

The tooltip shows tokens/s, the ratio to the median, and the reply count. Levels shift until more replies are measured. The model list speed filter (1.2) uses these levels.

<img src="./chat/speedomaters.jpg" width="50%" alt="Speedometer icons showing relative model speed levels">

**Reply speed line.** The lower header line compares one reply with the usual speed of its model (the model's totals without that reply):

| Reply speed vs usual | Line fill |
| --- | --- |
| 0.25× | empty |
| 0.5× | 25% |
| 1× | 50% |
| 2× | 75% |
| 4× or more | 100% |

If the model has fewer than 1,000 output tokens left without the reply, the median of the eligible models is the reference. The tooltip shows tokens/s, the ratio, the reference, and the tokens and time of the reply. After a model switch it may add "Includes model load."

### 4.6 Model quality

Every assistant reply except a failed one has a five-star rating in the bottom row. **Raw** and **Copy** are on the left, the history thumbs and **#** tag icon on the right.

- Stars are grey and turn blue on hover. Values run from 0.5 to 5 in 0.5 steps.
- A click saves the rating. A click on the same rating clears it.

A quality ring appears next to the speedometer once a model has at least 3 ratings. It fills in proportion to the score and shows the rounded score in the center.

- **Score:** weighted average. Every model counts as if it had three extra ratings of 3.5, so one rating cannot make a model look best or worst. Real ratings outweigh them as they accumulate.
- **Filter:** the model list uses three smiley faces: above 4, 3 to 4, below 3 (1.2).
- **Totals:** ratings stay in the model totals after a chat is deleted. Importing a chat does not add its ratings again.

### 4.7 Images, audio, and video in answers

- **Images:** direct public image URLs show as previews and keep their link (25 MB download limit). Private-network targets and sites that need a login, CAPTCHA, hotlink permission, or an expiring token stay ordinary links.
- **Audio and video:** direct audio URLs become compact players. Supported YouTube and Vimeo watch URLs become video players. Search pages and unsupported hosts stay links.
- **Reverse search:** uploaded image previews offer **Google Lens**, **TinEye**, and **Yandex**. CairnMark opens the provider's upload page and you send the image. For public external images CairnMark passes the image URL to the provider.

<img src="./chat/embedd-images.jpg" width="80%" alt="Image preview in a response with download and reverse-search buttons">

### 4.8 Webpage link screenshots

Hovering over a public HTTP/HTTPS link can show a 320-pixel-high screenshot. CairnMark captures up to five distinct pages per response and skips pages that do not return HTTP 200, are not safe public destinations, or load too slowly.

<img src="./chat/link-screenshot.jpg" width="80%" alt="Screenshot preview shown when hovering a webpage link">

Right-click the chat tool icon to switch **Capture webpage preview** on or off and set its timeout (1–30 seconds, default on and 2 seconds). The other options of that dialog are in **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.9 Generated documents

When an MCP tool creates a document in `Generated-documents/`, the reply shows a card with the filename and a download action. Content and cards appear above a separator, **Raw** and **Copy** below it.

Hovering over a card, or a document in the attachments accordion (5.2), opens a floating preview up to 480 × 600 pixels. Move the pointer into the panel to scroll. It closes when the pointer leaves both the name and the panel.

- **PDF** displays directly.
- **DOCX, ODT, text, Markdown, JSON, and CSV** display as a simple HTML view with headings, text formatting, lists, and tables.

Previews need no LibreOffice. Download the original for exact pagination, embedded media, advanced styles, or legacy formats such as `.doc`.

---

## 5. Attachments

### 5.1 Attaching files

<img src="./chat/chat-attachments-01.jpg" width="70%" alt="Attachment button in the chat composer">

Supported files are checked before they are sent to a provider.

| Type | Handling |
| --- | --- |
| Images | Resized for the request. A local preview can be kept. |
| Video | Converted at the FPS you select. Optional audio analysis is sent as a second request. |
| Audio | Converted to a provider-compatible format. |
| Documents | Sent as extracted text. MinerU reads supported binary documents when its endpoint is configured. |

`ffmpeg` must be on `PATH` for audio and video conversion.

Media preference switches are saved separately. Cancelling the parameter modal drops its temporary fields. Saving keeps them until the page reloads.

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

When a `.txt` or `.md` file is attached and the configured LanguageTool endpoint is reachable, a **Grammar check** selector appears near the attachment controls.

- **None** (default): no grammar check.
- **Auto**: detect the language automatically.
- **Language code**: check using the selected language.

<img src="./chat/language-tool01.jpg" width="40%" alt="Language tool">

Use the **Level** switch for stricter checking (`picky`). Leave it off for normal checking, which is usually better for technical text.

Click the gear button to open **LanguageTool settings**:

- **API access**: set the **Endpoint URL** (required). **Username** and **Access token** are optional and only needed for an official LanguageTool API account. Saved settings are used the next time you open or run a grammar check.
- **Request parameters**: optional checks such as **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only**, and **Dictionary**. For technical manuals, keeping `TYPOS` disabled can reduce false positives on product names and code-like terms.

<img src="./chat/language-tool02.jpg" width="50%" alt="Language tool">

When a language other than **None** is selected, the attached text/Markdown file is checked before sending. The corrected text is used for the request, and the corrected file is saved and offered as a downloadable document in the answer.

### 5.3 Chat attachments accordion

When the active tab contains files or links, a collapsed **Chat attachments** row appears above the conversation. It lists **Images**, **Audios**, **Videos**, **Documents**, and **External links**.

- Local items show the filename and a download action.
- Hovering over an image filename shows a floating preview.
- A moved or deleted file keeps its name with a **Missing** notice.

<img src="./chat/chat-attachments.jpg" width="70%" alt="Chat attachments accordion listing images, documents, and links">

Deleting or clearing a tab removes only the preview copies that no other tab or saved chat uses. Files in `Generated-documents/` are never deleted with a chat. Manage that folder yourself.

---

## 6. MCP tools

The tool button appears for models that support tool calls. With **Automatic tool scope** on, a quick bar next to it lists each enabled service. Select a service to open its tools, then switch single tools on (red LED) or off (grey LED) for the next request. Only the selected tools are sent to the model, which keeps tool definitions small.

<img src="./tools/tool-connect.jpg" width="35%" alt="Chat tool button for connecting MCP tools">

<img src="./chat/mcp-quick.jpg" width="70%" alt="Quick tool bar under the message box with service LEDs and a tool dropdown">

- **[MCP tool handling](mcp-tools.md)**: switches, status, and global policy
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: the quick bar in detail
- **[Local SearXNG setup](tool-setup.md)**
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**

---

## 7. Search and tags

The search bar above the chat tabs searches the active tab. **Word search** matches the text you type. **Semantic search** matches the meaning of response tags.

<img src="./chat/searchbar.jpg" width="90%" alt="Search bar with semantic search switch, Body, tags, user, case, and match switches, and result counter">

### 7.1 Searching a chat

1. Type a query and select **Search**, or press `Enter`. Search does not run while you type.
2. Move between matches with **▲** and **▼** (they show the position, for example 3/5), or with `Enter` and `Shift+Enter`.
3. Press `Escape` or clear the input to restore the full chat. While a search is active, user/assistant pairs without a match are hidden.

Word search syntax: plain terms must all match (AND), `-term` excludes, `"phrase"` matches exactly. Matches are highlighted. Search is unavailable when the query is empty or when **Body**, **#Tags**, and **User** are all off.

| Control | Effect |
| --- | --- |
| **Semantic search** switch | On: finds replies by the meaning of their tags. Off: word search. Disabled when the active chat has no tag embeddings. When embeddings exist, the last state is restored. |
| **Body** | Searches the text of assistant replies. |
| **#Tags** | Searches saved response tags. Disabled when the active chat has no saved tags. When tags exist, the last state is restored. |
| **User** | Includes your own messages (words and phrases only). |
| **C. Sens.** | Case-sensitive matching. |
| **Match** | Whole-word matching. |
| **▲ ▼** and counter | Previous or next match, and the position among all matches. |
| Gear button | Opens **Tag and search settings** (7.2). |

Semantic search compares the query with the tags of each assistant reply, so a reply can match with different words. It searches tags only. Replies without a usable embedding trigger a notice (for example "Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used") and are searched by body words. Generate tags or regenerate the embedding (7.3) to include them.

<img src="./chat/search-results.jpg" width="90%" alt="Search results with non-matching message pairs hidden and a match counter">

### 7.2 Tag and search settings

The gear button on the right of the search bar opens **Tag and search settings**. **Save settings** saves and closes the dialog.

<img src="./chat/search-global-setup.jpg" width="70%" alt="Tag and search settings dialog with tag generation and embedding options">

To set up semantic search:

1. Turn on **Auto-generate tags** and select a **Tag model**.
2. Turn on **Enable embeddings** and select an **Embedding model**.
3. Select **Save settings**.

New replies get tags and embeddings automatically. Existing replies get them through the tag icon (7.3).

**Tag generation**

| Setting | Effect |
| --- | --- |
| **Auto-generate tags** | Creates tags after each new assistant response. Requires a tag model. Off: tags are created on demand only (7.3). |
| **Tag model** | The model that writes the tags. Any chat model in the list works, and a small, fast one is enough. |
| **Set tag generation parameters** | Parameters for tag generation only. llama.cpp lists all parameters the server reports, other providers show temperature, top p, top k, min p, and max tokens. Tag generation runs without reasoning, streaming, or MCP tools, and with prompt caching on. |
| **Tag generation prompt** | Instructions sent to the tag model. The default asks for 3 to 30 concise, normalized keywords in `keyword1; keyword2; keyword3;` format. |

**Embeddings and semantic search**

| Setting | Effect |
| --- | --- |
| **Enable embeddings** | Generates and stores embeddings for response tags. Stays off until an embedding model is selected. |
| **Embedding model** | Lists the models in the `embedding/` folder. You manage the folder yourself. A small model such as Qwen3-Embedding-0.6B works well. |
| **Similarity threshold** | Minimum score (0 to 1) for a semantic match. Higher values return fewer, closer matches. |
| **Max semantic results** | Limit of semantic matches (1 to 100). |
| **Normalize embeddings** | Normalizes vectors before comparison. |

### 7.3 Response tags

Assistant replies show a **#** tag icon next to the history thumbs. The icon changes with the state of the reply's tags and embedding.

- **Left click** generates tags for the reply. A spinner shows while it works.
- **Right click** opens **Response tags**:

| Action | Effect |
| --- | --- |
| Tag list | Edit the tags by hand. |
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
| Context meter has no maximum | The context size is unknown. Open the local model's parameter modal once to read it. For llama.cpp, read it again after changing the startup preset. Hosted models may not report one. |
| MTP appears after starting a non-MTP llama.cpp preset | The llama.cpp router can automatically discover an `mtp-*.gguf` sidecar beside the main model. Move the sidecar to a separate directory, reference it only from the MTP preset, and restart llama.cpp. In CairnMark, delete the model's saved local parameter data and reopen **Set more parameters** to refresh detection. |
| Speculative support is missing or shows an old type | Detection is cached after the first check, including an unsupported result. Use **Delete from local DB** in **Set more parameters**, then reopen it while the intended llama.cpp preset is active. |
| Media conversion fails | Check that `ffmpeg` is available in the terminal that started CairnMark. Retry with a smaller file or a lower video FPS. |
| Imported chat is rejected | Import a JSON file exported by CairnMark. Invalid or oversized content is rejected and the current conversation stays unchanged. |
| **Semantic search** switch is disabled | The active chat has no tag embeddings. Enable embeddings (7.2) and generate tags (7.3). |
| **#Tags** switch is disabled | The active chat has no saved tags. Generate and save tags (7.3). |
| Semantic search skips some replies | Those replies have no usable embedding and are searched by body words. Generate tags or regenerate the embedding (7.3). |
