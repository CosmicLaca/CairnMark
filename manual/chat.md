# Chat workspace

The Home page combines model selection, system prompt, generation controls, attachments, chat tabs, saved conversations, search, and MCP tools.

<img src="homepage.jpg" width="82%" alt="CairnMark Home page with the chat workspace, model selector, and composer">

## Contents

1. [Getting started](#1-getting-started)
2. [Generation controls](#2-generation-controls)
3. [Conversations](#3-conversations)
4. [Replies](#4-replies)
5. [Attachments](#5-attachments)
6. [MCP tools](#6-mcp-tools)
7. [Search and tags](#7-search-and-tags)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Getting started

### 1.1 First message

1. Enable providers and models on **[Setup models](model-setup.md)**.
2. Select a model under **Active model for the chat**.
3. Enter an optional system prompt and generation settings.
4. Type a message and select **Send**.

Each assistant bubble shows the provider, model, response time, token counts, and the request body (**Show API request body**). **Use this model** on a bubble selects that model again if it is still available.

<img src="dialog-01.jpg" width="82%" alt="Chat conversation with assistant response details">

### 1.2 Model list filters

Provider buttons above the selector show one provider at a time. The icon row below filters by capability (image, video, audio, tools, reasoning), by speed (five levels), and by quality (three levels). Select an icon to turn its filter on (green) and select it again to turn it off.

- **Capability** filters combine with **AND**: image + reasoning lists only models with both.
- **Speed** filters combine with **OR**: the two fastest levels list models in either one. No selection, or all five, turns speed filtering off.
- **Quality** filters combine with **OR**: happy face = above 4, neutral face = 3 to 4, sad face = below 3. Models without a quality value are hidden while any quality icon is on. All three icons show every model that has a quality value. No selection turns quality filtering off.
- Provider, capability, speed, quality, and name search work together. An empty result is possible.

<img src="model-filter-01.jpg" width="50%" alt="Model list filtered by provider, capability, speed, and quality icons">

### 1.3 Saved setup

**Save setup** stores the selected model, system prompt, temperature, top p, top k, min p, seed, and the recent-message limit. The additional parameter modal is not part of the saved setup.

<img src="chat-setup.jpg" width="30%" alt="Save setup button and saved form values">

### 1.4 LoRA adapters (llama.cpp)

Use **LoRA setup** below the model selector to manage LoRA adapters for the selected llama.cpp model.

- **Open:** select **LoRA setup**. CairnMark checks the model on the configured llama.cpp server (`/v1/models`) for LoRA data. If no LoRA is detected for that model, the modal shows a message and no request is sent to the slower adapter endpoint.
- **Load:** when LoRA data exists, saved LoRA settings for that model are loaded from the local database. If no saved settings exist yet, CairnMark reads the loaded adapters from llama.cpp (`/lora-adapters?model=...`).
- **Reload LoRA list:** re-reads the current adapter list from llama.cpp and replaces the modal list.
- **Controls:** each adapter row has an On/Off switch and a `scale` value (`0.1` step). Off sets scale to `0` and disables the input. On enables the input and sets scale to `1` by default (you can adjust it).
- **Save LoRA setting:** stores the current switch/scale values per model in the local database.

When sending a chat request, CairnMark checks the selected model's runtime `--lora` state on `/v1/models` first. The request body includes a `lora` key only when that runtime LoRA check confirms LoRA is available and saved settings exist for the model. Enabled adapters send their saved scale; disabled adapters send scale `0`.

Assistant replies show a LoRA icon next to the request-body icon when any used LoRA scale is greater than `0` (tooltip shows LoRA names and scales). The LoRA setup frame also shows the same icon when saved LoRA settings exist for the selected model.

---

## 2. Generation controls

<img src="chat-controls.jpg" width="80%" alt="Chat controls: streaming, reasoning, context, and compaction options">

### 2.1 Streaming, cache, and abort

- **Stream responses** shows the answer as Markdown while it is generated. With streaming off, a loading bubble shows character progress. The switch is saved when you send a request.
- **Cache** turns prompt caching on or off. With caching on, the server reuses the unchanged start of the conversation, so follow-up replies usually start faster. Turn it off to process every request from scratch, for example when comparing response times.
- **Abort** stops the active request and removes your unanswered last message. Completed assistant messages stay.

### 2.2 Reasoning

For llama.cpp models that support reasoning effort, a **Reasoning** switch appears beside **Stream responses**. Turn it on to choose from the levels the model offers (for example **low**, **medium**, or **xhigh**). With the switch off, thinking is disabled for the request. The switch is off after every page reload.

Reasoning effort controls hidden thinking. Limit answer length with a maximum-token parameter.

### 2.3 Context and compaction

The context meter estimates input and output tokens against the model's context size.

- **Prev. messages** keeps that many recent user/assistant pairs. **Send all previous** removes the limit.
- **Compact** summarizes the conversation with the model, and the summary becomes the new starting point. Automatic compaction runs at a chosen percentage when the context size is known. The compaction prompts are editable in `System-prompts/compress_system.md` and `compress_user.md`.
- The trash icon on a summary bubble deletes the summary. The earlier messages become active context again, and both meters are recalculated with the current **Prev. messages** setting.

---

## 3. Conversations

### 3.1 Chat tabs

Each tab is an independent conversation with its own messages, context meter, and attachment list.

<img src="chat-tabs.jpg" width="90%" alt="Chat tabs above the conversation with the add-tab button">

- **+** creates an empty tab (`Chat 1`, `Chat 2`, …). Up to 10 tabs can be open.
- Double-click a title to rename a tab. `Enter` or a click elsewhere saves the name.
- Tabs and their conversations are restored after a reload. A tab without messages is not kept, and one empty tab is shown when no tab has messages.
- The first tab cannot be closed. **×** on other tabs deletes the tab and its messages. **Clear chat** does the same for the active tab.

Search (7), the attachments accordion (5.2), context values, and saved-chat actions (3.6) follow the active tab.

### 3.2 Per-tab setup

Use the gear icon at the left side of a chat tab header to open **[tab name] tab related settings**.

- **Enable tab setup** turns per-tab overrides on or off. When off, the tab uses the global **Chat setup** from the right sidebar.
- When on, the tab uses its own saved setup: model, LoRA setup (from saved local LoRA settings for the selected model; on/off and scale only), system prompt (select/save/delete for that tab), generation parameters, and additional model parameters.
- **Prev. messages** / **Send all previous messages** in the per-tab setup override the global history setting for that tab. While a per-tab setup is enabled, the global history controls on the main page are locked and the context/token counter is recalculated using the tab setting.
- **Set more parameters** loads global saved model parameters as defaults (when available). **Set** saves tab-local values, **Unset** clears them. No global parameter DB changes are made here.
- **Save setup** stores the tab setup with that tab (in local chat history storage). When the tab is deleted, its saved setup is deleted with it.

### 3.3 Message actions

Each of your messages has three icons:

- **Copy** puts the text on the clipboard.
- **Re-use** puts the message back in the message box for editing and resending.
- **Answer again** sends the message again with the current model and settings and adds the answer as a response tab (3.4).

<img src="chat-icons.jpg" width="90%" alt="User message with Copy, Re-use, and Answer again icons">

Hover over **Answer again** to preview its context. Both context meters show the values for the request that would be sent: the history before the hovered message, with the latest compaction summary and **Prev. messages** (2.3) applied, without pairs excluded by 👎 (3.4) and without response tabs that are not selected. Move the pointer away to restore the current values. The new answer uses the context shown in the preview.

Assistant bubbles have **Raw** (unformatted answer) and **Copy**.

Keyboard shortcuts, listed above the message box: `Enter` sends, `Shift+Enter` adds a new line, `↑` edits the last message.

### 3.4 Response tabs

Each **Answer again** adds a **Response n** tab below the message, up to 10 per request.

<img src="chat-responses.jpg" width="90%" alt="Response tabs below a user message">

- Click a tab to switch answers. The tooltip names the model used.
- The last clicked tab is the default for that request and stays active after a reload.
- A later request sends only the default answer (the first one if none was chosen) for each earlier message, plus the pairs allowed by **Prev. messages** (2.3).
- **Answer again** reuses the original attachments and drops types the selected model cannot handle (image, audio, video).

### 3.5 History feedback

Each assistant reply has two thumbs at the right end of the bottom row, next to the **#** tag icon (7.3):

- **👍 Use in history** (default) keeps the reply in the conversation history and in the context calculation.
- **👎 Exclude from history** removes the reply and its user message from the history sent to the model and from the context meters.

<img src="chat-history.jpg" width="90%" alt="Row below a reply with Raw, Copy, rating stars, and history thumbs">

Click a thumb to change it at any time. The active thumb is blue, the inactive one grey, and the meters update immediately.

### 3.6 Save, load, import, and export

All actions apply to the active tab.

- **Save chat** stores a named copy, starting with the tab title as the name.
- **Load** puts the selected saved chat into the tab and renames the tab.
- **Replace** overwrites the selected saved chat with the tab's conversation.
- **Delete** removes the selected saved chat and clears the tab.
- **Export** writes an import-ready JSON file to `Exported-chat/`.
- **Import** checks an exported file, then replaces the tab's history.

To try an example, select **Import** and open `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json`.

<img src="chat-controls.jpg" width="70%" alt="Save chat, Load, Replace, Delete, Export, and Import buttons">
<img src="chat-controls-02.jpg" width="70%" alt="Saved chat selection and import or export dialog">

---

## 4. Replies

### 4.1 Code, HTML, and SVG

Replies render Markdown with syntax-highlighted code blocks.

<img src="codeblock-header.jpg" width="90%" alt="Code block header with language label, Copy, Save, and accordion arrow">

- **Copy** copies the code.
- **Save** opens the system save dialog and stores only the code, with a file extension that matches the language.
- The **accordion arrow** on the right of the header collapses or expands the source. Code blocks start collapsed at 400 px with a vertical scrollbar. When an HTML or SVG block shows its rendered preview, the preview keeps its full height and the arrow is disabled until you return to **Code**.

HTML blocks add three controls:

- **Show** renders a sanitized preview in a sandboxed frame. **Code** returns to the source.
- **Open in new tab** (globe icon) opens the raw HTML in a new browser tab.
- **Preview HTML** (image icon) shows the whole page as a floating preview on hover. A click opens the save dialog for the preview as a JPEG.

SVG blocks (` ```svg `) add a **Show** / **Code** toggle:

- **Show** renders the SVG source as a vector image inside the code block.
- **Code** returns to the source.

<img src="html-preview.jpg" width="90%" alt="HTML code block with Show, Save, Copy, open-in-new-tab, and Preview HTML controls and a floating page preview">

<img src="chat-code02.jpg" width="90%" alt="HTML reply shown as a rendered preview in the chat bubble">

<img src="chat-code01.jpg" width="90%" alt="HTML reply shown as highlighted source code in the chat bubble">

### 4.2 Table export

Rendered Markdown tables in assistant replies have an export footer below the table. The footer exports **only that table**, not the full reply:

- **PDF**: A4 portrait PDF.
- **DOC**: Word-compatible RTF (`.rtf`).
- **XLS**: Excel SpreadsheetML (`.xls`).
- **MD**: Markdown table (`.md`).

Each icon opens the standard save dialog, or a browser download when the dialog is not available. PDF export requires the `fpdf2` Python package.

### 4.3 Response details

- A failed request adds a red error bubble with the same details as a successful reply (provider, model, system prompt, request body, time). The bubble stays red after reloads, loading, export, and import.
- A tool icon next to **Show API request body** appears when a reply used MCP tools. Hover over it to list the tools called, in `provider::tool` form.

Two thin lines in the bubble header show:

- **Upper line:** input + output tokens of this exchange against the model's maximum context size. It changes from green through blue and orange to red as it fills.
- **Lower line:** the speed of this reply compared with its model's usual speed (4.4).

<img src="assistant-icons.jpg" width="85%" alt="Assistant bubble header with context and speed meter lines and tool icon">

Hover over a line for exact values. The context line stays grey when the context size is unknown; open **Set more parameters** once to read it from a local model.

### 4.4 Speed

Speed is output tokens per second. Failed replies, replies under 30 output tokens, and replies that used MCP tools are not counted.

**Model speedometer.** A speedometer appears beside a model's name in assistant bubbles and model dropdowns. A model's speed is its total output tokens divided by its total response time. A model is eligible for comparison once it has at least 1,000 total output tokens, and its level appears when at least three models are eligible. Before that, the tooltip shows tokens/s only. The level compares the model with the median speed of the eligible models:

| Level | Speed compared with the median |
| --- | --- |
| Very fast | 2.0× or above |
| Fast | 1.3× to below 2.0× |
| Average | 0.77× to below 1.3× |
| Slow | 0.5× to below 0.77× |
| Very slow | below 0.5× |

Hover to see tokens/s, the ratio to the median, and the reply count. Levels shift until more replies are measured. The speed filter in the model list (1.2) uses these levels.

<img src="speedomaters.jpg" width="50%" alt="Speedometer icons showing relative model speed levels">

**Reply speed line.** The lower header line compares one reply with the usual speed of its model, which is the model's totals without that reply. The line is half full at the usual speed, three quarters full at twice the speed, and full at four times the speed. It is a quarter full at half the speed and empty at a quarter of it. If the model has fewer than 1,000 output tokens left after the reply is removed, the median speed of the eligible models is the reference. The tooltip shows tokens/s, the ratio to the reference, which reference was used, and the tokens and time of the reply. After a model switch, the tooltip may add "Includes model load."

### 4.5 Model quality

Each assistant reply except a failed one has a five-star rating in the bottom row of the bubble, between **Raw** and **Copy** on the left and the history thumbs and **#** tag icon on the right. Stars are grey, turn blue on hover, and take values from 0.5 to 5 in 0.5 steps. Click a rating to save it. Click the same rating again to clear it.

A quality ring appears next to the speedometer in assistant bubbles and model dropdowns once a model has at least 3 ratings. The ring fills in proportion to the model's score, and the center shows the rounded score.

- **Score:** a weighted average. Every model is treated as if it had three extra ratings of 3.5, so a single rating cannot make a model look best or worst. The extra ratings lose weight as real ratings accumulate.
- **Filter:** the model list uses three smiley faces instead of the ring: above 4, 3 to 4, and below 3 (1.2).
- **Totals:** ratings stay counted in the model totals after a chat is deleted. Importing a chat does not add its ratings to the totals again.

### 4.6 Images, audio, and video in answers

- Direct public image URLs appear as previews and keep their original link. Downloads are limited to 25 MB. Private-network targets, and sites that require a login, CAPTCHA, hotlink permission, or an expiring token, stay ordinary links.
- Direct audio URLs become compact players. Supported YouTube and Vimeo watch URLs become video players. Search pages and unsupported hosts stay links.
- Uploaded image previews offer **Google Lens**, **TinEye**, and **Yandex** reverse-search shortcuts. CairnMark opens the provider's upload page, and you send the image yourself.
- Public external images have the same search button next to their download button, and CairnMark passes the image URL to the provider.

<img src="embedd-images.jpg" width="80%" alt="Image preview in a response with download and reverse-search buttons">

### 4.7 Webpage link screenshots

Hovering over a public HTTP/HTTPS link in an answer can show a screenshot 320 pixels high. CairnMark captures up to five distinct pages per response and skips pages that do not return HTTP 200, are not safe public destinations, or load too slowly. Screenshots stay with their links after reloads, loading, export, and import.

<img src="link-screenshot.jpg" width="80%" alt="Screenshot preview shown when hovering a webpage link">

Right-click the chat tool icon to switch **Capture webpage preview** on or off and set its timeout (1–30 seconds; default: on, 2 seconds). The other options in that dialog are described in **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.8 Generated documents

When an MCP tool creates a document in `Generated-documents/`, the reply shows a card with the filename and a download action. The card stays with the reply after reloads, loading, export, and import. Content and cards appear above a separator, and **Raw** and **Copy** below it.

Hovering over a card, or over a document in the attachments accordion (5.2), opens a floating preview up to 480 × 600 pixels. Move the pointer into the panel to scroll. The panel closes when the pointer leaves both the name and the panel.

- **PDF** files display directly.
- **DOCX, ODT, text, Markdown, JSON, and CSV** files display as a simple HTML view with headings, text formatting, lists, and tables.

Previews need no LibreOffice. Download the original for exact pagination, embedded media, advanced styles, or legacy formats such as `.doc`.

---

## 5. Attachments

### 5.1 Attaching files

<img src="chat-attachments-01.jpg" width="70%" alt="Attachment button in the chat composer">

Supported images, documents, audio, and video are checked before they are sent to a provider.

- **Images** are resized for the request and can keep a local preview.
- **Video** is converted at the FPS you select. Optional audio analysis is sent as a second request.
- **Audio** is converted to a provider-compatible format.
- **Documents** are sent as extracted text. MinerU reads supported binary documents when its endpoint is configured.
- **FFmpeg** must be on `PATH` for audio and video conversion.

Media preference switches are saved separately. Cancelling the parameter modal drops its temporary fields from the next request. Saving keeps them until the page reloads.

**Image**

<img src="media-01.jpg" width="70%" alt="Image attached to a chat message">
<img src="media-01a.jpg" width="70%" alt="Model's analysis of the attached image">

**Video**

<img src="media-02.jpg" width="70%" alt="Video attached with FPS setting">
<img src="media-02a.jpg" width="70%" alt="Model's analysis of the attached video">

**Audio**

<img src="media-03.jpg" width="70%" alt="Audio file attached to a chat message">
<img src="media-03a.jpg" width="70%" alt="Model's analysis of the attached audio">

### 5.2 Chat attachments accordion

When the active tab contains files or links, a collapsed **Chat attachments** row appears above the conversation. It lists **Images**, **Audios**, **Videos**, **Documents**, and **External links**.

- Local items show the filename and a download action.
- Hovering over an image filename shows a floating preview.
- A moved or deleted file keeps its name with a **Missing** notice.

<img src="chat-attachments.jpg" width="70%" alt="Chat attachments accordion listing images, documents, and links">

Deleting or clearing a tab removes only preview copies that no other tab or saved chat uses. Files in `Generated-documents/` are never deleted with a chat; manage that folder yourself.

---

## 6. MCP tools

The tool button appears for models that support tool calls. With **Automatic tool scope** enabled, a quick bar next to it lists each enabled service. Select a service to open its tools, and switch single tools on (red LED) or off (grey LED) for the next request. Only the selected tools are sent to the model, which keeps tool definitions small.

<img src="tool-connect.jpg" width="35%" alt="Chat tool button for connecting MCP tools">

<img src="mcp-quick.jpg" width="70%" alt="Quick tool bar under the message box with service LEDs and a tool dropdown">

- **[MCP tool handling](mcp-tools.md)**: switches, status, and global policy.
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: the quick bar in detail.
- **[Local SearXNG setup](tool-setup.md)**.
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**.

---

## 7. Search and tags

The search bar above the chat tabs searches the active tab. It has two modes: word search, which matches the text you type, and semantic search, which matches the meaning of response tags.

<img src="searchbar.jpg" width="90%" alt="CairnMark Home page with the chat workspace, model selector, and composer">

### 7.1 Searching a chat

1. Type a query and select **Search**, or press `Enter`. Search does not run while you type.
2. Move between matches with the **▲** and **▼** buttons, which show the current position (for example 3/5), or with `Enter` and `Shift+Enter`.
3. Press `Escape` or clear the input to restore the full chat. While a search is active, user/assistant pairs without a match are hidden.

Word search rules: plain terms must all match (AND), `-term` excludes a term, and `"phrase"` matches an exact phrase. Matched words are highlighted in user and assistant bubbles. Search is unavailable when the query is empty or when **Body**, **#Tags**, and **User** are all off.

| Control | Effect |
| --- | --- |
| **Semantic search** switch | On: finds replies by the meaning of their tags. Off: word search. The switch is disabled when the active chat has no tag embeddings. When embeddings exist, the last chosen state is restored. |
| **Body** | Searches the text of assistant replies. |
| **#Tags** | Searches saved response tags. Disabled when the active chat has no saved tags. When tags exist, the last chosen state is restored. |
| **User** | Includes your own messages. User messages are searched by words and phrases only. |
| **C. Sens.** | Case-sensitive matching. |
| **Match** | Whole-word matching. |
| **▲ ▼** and counter | Previous and next match, and the position among all matches. |
| Gear button | Opens **Tag and search settings** (7.2). |

Semantic search compares your query with the tags of each assistant reply, so a reply can match even when it uses different words. It searches tags only. When some tagged replies have no usable embedding, a notice appears, for example "Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used", and those replies are searched by their body words instead. Generate tags or regenerate the embedding for those replies (7.3) to include them in semantic search.

### 7.2 Tag and search settings

Select the gear button on the right of the search bar to open **Tag and search settings**. **Save settings** saves and closes the dialog.

<img src="search-global-setup.jpg" width="70%" alt="CairnMark Home page with the chat workspace, model selector, and composer">

To set up semantic search:

1. Turn on **Auto-generate tags** and select a **Tag model**.
2. Turn on **Enable embeddings** and select an **Embedding model** from the list.
3. Select **Save settings**.

New replies get tags and embeddings automatically. Existing replies get them through the tag icon (7.3).

**Tag generation**

<img src="search-assistant-tags.jpg" width="90%" alt="CairnMark Home page with the chat workspace, model selector, and composer">

- **Auto-generate tags** creates tags after each new assistant response and requires a tag model. With the switch off, tags are created on demand only (7.3).
- **Tag model** is the model that writes the tags. Any chat model in the list works, and a small, fast model is enough. No special tag model is required.
- **Set tag generation parameters** opens parameters used only for tag generation, separate from regular chat parameters. llama.cpp models list all parameters reported by the server. Other providers show temperature, top p, top k, min p, and max tokens. Tag generation always runs without reasoning, streaming, or MCP tools, and with prompt caching on.
- **Tag generation prompt** holds the instructions sent to the tag model. The default asks for 3 to 30 concise, normalized keywords in `keyword1; keyword2; keyword3;` format.

**Embeddings and semantic search**

- **Enable embeddings** generates and stores embeddings for response tags. It stays off until an embedding model is selected.
- **Embedding model** lists the embedding models in the `embedding/` folder. You manage the folder yourself. A small model such as Qwen3-Embedding-0.6B works well.
- **Similarity threshold** is the minimum score (0 to 1) for a semantic match. Higher values return fewer, closer matches.
- **Max semantic results** limits the number of semantic matches (1 to 100).
- **Normalize embeddings** normalizes vectors before they are compared.

### 7.3 Response tags

Assistant replies show a **#** tag icon next to the history thumbs. The icon changes with the state of the reply's tags and embedding.

- **Left click** generates tags for that reply. A spinner shows while it works.
- **Right click** opens **Response tags** with these actions:
  - Edit the tags by hand in the **Tag list** field.
  - **Generate tags** shows new tags as a preview only.
  - **Save tags** saves them, closes the dialog, and creates the embedding when embeddings are enabled.
  - **Regenerate embedding** rebuilds the embedding from the saved tags with the current embedding settings.
  - **Delete tags** removes the tags and the embedding.

Tags are normalized keywords separated by a semicolon and a space, for example `python; async-io; error-handling;`. Saved tags are required before an embedding can be regenerated.

Saved tags serve both kinds of search: their embeddings power semantic search, and the tag text is searched by keyword when **#Tags** is on (7.1).

<img src="search-results.jpg" width="90%" alt="CairnMark Home page with the chat workspace, model selector, and composer">

---

## 8. Troubleshooting

**The context meter has no maximum.** Open the local model's parameter modal once to read its context size. Hosted models may not report one.

**Media conversion fails.** Check that `ffmpeg` is available in the terminal that started CairnMark, then retry with a smaller file or a lower video FPS.

**An imported chat is rejected.** Import a JSON file exported by CairnMark. Invalid or oversized content is rejected, and the current conversation stays unchanged.

**The Semantic search switch is disabled.** The active chat has no tag embeddings. Enable embeddings (7.2) and generate tags for the replies (7.3).

**The #Tags switch is disabled.** The active chat has no saved tags. Generate and save tags (7.3).

**Semantic search skips some replies.** Those replies have no usable embedding and are searched by body words instead. Generate tags or regenerate the embedding for them (7.3).
