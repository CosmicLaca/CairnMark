# Chat workspace

The Home page holds model selection, system prompt, generation controls, attachments, chat tabs, saved conversations, and MCP tools.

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

Provider buttons above the selector show one provider at a time. The icon row below filters by image, video, audio, tool, and reasoning support, then by five relative-speed levels and three quality levels. Select an icon to turn its filter on (green); select it again to turn it off.

- Capability filters combine with **AND**: image + reasoning lists only models with both.
- Speed filters combine with **OR**: the two fastest levels list models in either one. No selection, or all five, disables speed filtering.
- Quality filters (homepage) combine with **OR**: happy face = quality above 4, neutral face = 3 to 4, sad face = below 3. One or two selected icons show matching rated models and hide unrated models. All three selected show every model with any quality value and hide unrated models. No selection disables quality filtering.
- Provider, capability, speed, quality, and name search work together. An empty result is possible.

<img src="model-filter-01.jpg" width="50%" alt="Model list filtered by provider, capability, and speed icons">

### 1.3 Saved setup

**Save setup** stores the selected model, system prompt, temperature, top p, top k, min p, seed, and the recent-message limit. The additional parameter modal is not part of the saved setup.

<img src="chat-setup.jpg" width="30%" alt="Save setup button and saved form values">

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
- The trash icon on a summary bubble deletes the summary. The earlier messages become active context again and both meters are recalculated with the current **Prev. messages** setting.

---

## 3. Conversations

### 3.1 Chat tabs

Each tab is an independent conversation with its own messages, context meter, and attachment list.

<img src="chat-tabs.jpg" width="90%" alt="Chat tabs">

- **+** creates an empty tab (`Chat 1`, `Chat 2`, …). Up to 10 tabs can be open.
- Double-click a title to rename a tab. `Enter` or a click elsewhere saves the name.
- Tabs and their conversations are restored after a reload. A tab without messages is not kept, and one empty tab is shown when no tab has messages.
- The first tab cannot be closed. **×** on other tabs deletes the tab and its messages. **Clear chat** does the same for the active tab.

The attachments accordion (5.2), context values, and saved-chat actions (3.5) follow the active tab.

### 3.2 Message actions

Each of your messages has three icons:

- **Copy** puts the text on the clipboard.
- **Re-use** puts the message back in the message box for editing and resending.
- **Answer again** sends the message again with the current model and settings and adds the answer as a response tab (3.3).

Hover over **Answer again** to preview the context for that request. Both context meters update to the history that would be sent from the hovered message onward. The preview follows the same rules as the real request: pairs excluded from history (3.4), unused response tabs, and messages after the hovered request are left out, while the latest compacted summary and **Prev. messages** (2.3) apply. Move the pointer away to restore the current conversation's values. The new answer uses the same context shown in the preview.

<img src="chat-icons.jpg" width="90%" alt="Chat icons">

Assistant bubbles have **Raw** (unformatted answer) and **Copy**.

Keyboard shortcuts, listed above the message box: `Enter` sends, `Shift+Enter` adds a new line, `↑` edits the last message.

### 3.3 Response tabs

Each **Answer again** adds a **Response n** tab below the message, up to 10 per request.

<img src="chat-responses.jpg" width="90%" alt="Chat icons">

- Click a tab to switch answers. The tooltip names the model used.
- The last clicked tab is the default for that request and stays active after a reload.
- A later request sends only the default answer (the first one if none was chosen) for each earlier message, plus the pairs allowed by **Prev. messages** (2.3).
- **Answer again** reuses the original attachments and drops types the selected model cannot handle (image, audio, video).

### 3.4 History feedback

Each assistant reply has two thumbs next to **Raw** and **Copy**:

- **👍 Use in history** (default) keeps the reply in the conversation history and in the context calculation.
- **👎 Exclude from history** removes the reply and its user message from the history sent to the model and from the context meters.

<img src="chat-history.jpg" width="90%" alt="Chat icons">

Click a thumb to change it at any time. The active thumb is blue, the inactive one grey, and the meters update immediately.

### 3.5 Save, load, import, and export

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

### 4.1 Code and HTML

Replies render Markdown with syntax-highlighted code blocks.

<img src="codeblock-header.jpg" width="90%" alt="HTML code block with Show, Save, Copy, open-in-new-tab, and Preview HTML controls and a floating page preview">

- **Copy** copies the code.
- **Save** opens the system save dialog and stores only the code, with a file extension that matches the language.
- **Accordion arrow** (right side of the code block header) collapses or expands the source code. Code blocks are collapsed by default to 400 px with a vertical scrollbar; click the arrow to show the full code, and click again to collapse. When an HTML block is shown as a rendered preview, the preview stays at full height and the accordion arrow is disabled until you return to **Code** view.

HTML blocks add four controls:

- **Show** renders a sanitized preview in a sandboxed frame. **Code** returns to the source.
- **Open in new tab** (globe icon) opens the raw HTML in a new browser tab.
- **Preview HTML** (image icon) shows the whole page as a floating preview on hover. A click opens the save dialog for the preview as a JPEG.

<img src="html-preview.jpg" width="90%" alt="HTML code block with Show, Save, Copy, open-in-new-tab, and Preview HTML controls and a floating page preview">

<img src="chat-code02.jpg" width="90%" alt="HTML code block with Show, Save, Copy, open-in-new-tab, and Preview HTML controls and a floating page preview">

<img src="chat-code01.jpg" width="90%" alt="HTML code block with Show, Save, Copy, open-in-new-tab, and Preview HTML controls and a floating page preview">

### 4.2 Table export

Rendered Markdown tables in assistant replies include an export footer below the table. The footer has light-blue filetype icons and exports **only that table** (not the full response):

- **PDF** — saves as A4 portrait PDF.
- **DOC** — saves as Word-compatible RTF (`.rtf`).
- **XLS** — saves as Excel SpreadsheetML (`.xls`).
- **MD** — saves as a Markdown table (`.md`).

Clicking an icon opens the standard save dialog (or browser download fallback). PDF export requires the `fpdf2` Python package.

### 4.3 Response details

- A failed request adds a red error bubble with the same details as a successful reply (provider, model, system prompt, request body, time). The bubble stays red after reloads, loading, export, and import.
- A tool icon next to **Show API request body** appears when a reply used MCP tools. Hover over it to list the tools called, in `provider::tool` form.

Two thin lines in the bubble header show:

- **Upper line:** input + output tokens of this exchange against the model's maximum context size.
- **Lower line:** response time against 300 seconds.

<img src="assistant-icons.jpg" width="85%" alt="Assistant bubble header with context and response-time meter lines and tool icon">

Both lines change from green through blue and orange to red as they fill. Hover for exact values. The context line stays grey when the context size is unknown; open **Set more parameters** once to read it from a local model.

### 4.4 Model speedometer

After a model completes a reply that reports output tokens, a speedometer appears beside its name in assistant bubbles and model dropdowns. The level is shown only when the model has at least 1,000 total output tokens and at least three eligible models exist for comparison. Speed is calculated as total output tokens divided by total response time, then compared to the median speed of eligible models. Levels: Very fast (2.0× median or above), Fast (1.3× to below 2.0×), Average (0.77× to below 1.3×), Slow (0.5× to below 0.77×), Very slow (below 0.5×). Hover to see tokens/s, the ratio to the median, and the reply count.

The per-reply speed meter in the assistant header compares that reply's speed to this model's usual speed (its stored totals excluding the current reply). If the model has fewer than 1,000 output tokens left after subtracting the reply, the median of eligible models is used instead. Failed replies, replies under 30 output tokens, and replies that used MCP tools are skipped. The line fill follows `clamp((log2(ratio)+2)/4, 0, 1)`: 50% is usual speed, faster fills more, slower fills less. Tooltip shows tokens/s, ratio to the reference, reference basis, and token/time details; a cold start after a model switch may add "Includes model load."

<img src="speedomaters.jpg" width="50%" alt="Speedometer icons showing relative model speed levels">

Speed is compared with the average of all measured models (100%):

| Level | Share of average |
| --- | --- |
| Very fast | 300% or more |
| Fast | 150% to below 300% |
| Moderately fast | above 100% to below 150% |
| Regular | one third of average to 100% |
| Very slow | below one third of average |

Failed requests and providers that report no output tokens are ignored. Ratings shift until more replies are measured.

### 4.5 Model quality

Each assistant reply (except failed replies) has optional five-star rating below the separator line, in the same row as **Raw** and **Copy**. Stars are grey by default, turn blue on hover, and can be set in 0.5-star steps from 0.5 to 5. Click a rating to save it; click the same rating again to clear it.

A model quality badge appears next to the speedometer in assistant bubbles and model dropdowns when the model has at least 3 ratings. The ring fills in proportion to the weighted quality score, and the center shows the score with one decimal.

- Weighted score: `quality = (3 × m + sum) / (3 + n)`, where `m = 3.5`, `sum` is the total of rating values, and `n` is the number of ratings. This keeps a single high or low rating from outweighing many ratings.
- Levels: 4.5 or above excellent, 3.5 to 4.4 good, 2.5 to 3.4 mixed, below 2.5 poor.
- Ratings stay counted in the model totals after a chat is deleted. Importing a chat does not add its ratings to totals again.

Homepage model selector quality filters are described in [1.2 Model list filters](#12-model-list-filters).

### 4.6 Images, audio, and video in answers

- Direct public image URLs appear as previews and keep their original link. Downloads are limited to 25 MB. Private-network targets, and sites that require a login, CAPTCHA, hotlink permission, or an expiring token, stay ordinary links.
- Direct audio URLs become compact players. Supported YouTube and Vimeo watch URLs become video players. Search pages and unsupported hosts stay links.
- Uploaded image previews offer **Google Lens**, **TinEye**, and **Yandex** reverse-search shortcuts. CairnMark opens the provider's upload page and you send the image yourself.
- Public external images have the same search button next to their download button, and CairnMark passes the image URL to the provider.

<img src="embedd-images.jpg" width="80%" alt="Image preview in a response with download and reverse-search buttons">

### 4.7 Webpage link screenshots

Hovering a public HTTP/HTTPS link in an answer can show a screenshot 320 pixels high. CairnMark captures up to five distinct pages per response and skips pages that do not return HTTP 200, are not safe public destinations, or load too slowly. Screenshots stay with their links after reloads, loading, export, and import.

<img src="link-screenshot.jpg" width="80%" alt="Screenshot preview shown when hovering a webpage link">

Right-click the chat tool icon to switch **Capture webpage preview** on or off and set its timeout (1–30 seconds; default: on, 2 seconds). The other options in that dialog are described in **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.8 Generated documents

When an MCP tool creates a document in `Generated-documents/`, the reply shows a card with the filename and a download action. The card stays with the reply after reloads, loading, export, and import. Content and cards appear above a separator, **Raw** and **Copy** below it.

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

The tool button appears for models that support tool calls.

- **[MCP tool handling](mcp-tools.md)**: switches, status, and global policy.
- **[Local SearXNG setup](tool-setup.md)**.
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**.

<img src="tool-connect.jpg" width="35%" alt="Chat tool button for connecting MCP tools">

---

<img src="mcp-quick.jpg" width="70%" alt="Chat tool button for connecting MCP tools">

---

## 7. Search and tags

The search bar above the chat tab headers searches the active tab. Type a query and select **Search** (or press **Enter** when no match is active). Search does not run while typing. **Enter**/`Shift+Enter` moves between matches when matches exist, **Escape** or clearing the input restores the full chat.

### 7.1 Search controls

- **Mode**: **Exact search** (keyword/phrase matching) or **Semantic search** (embedding similarity on tags). Semantic search is disabled when the active chat has no embedded tags; when embeddings exist, the last saved mode is restored.
- **C. Sens.**: case-sensitive word matching.
- **Match**: whole-word matching.
- **User**: include user requests in word search. User-request search is word/phrase matching only.
- **Body**: search assistant response body.
- **#Tags**: search saved response tags. Disabled when the active chat has no saved tags; when tags exist, the last saved target state is restored.

Query rules for word search: plain terms use AND, `-term` excludes, and `"phrase"` matches a phrase. Exact search highlights matched words in user and assistant bubbles. Search is disabled when the query is empty, or when **Body**, **#Tags**, and **User** are all off.

Semantic search is tag-only. If embeddings are unavailable or some tagged responses have no embedding, Cairnmark shows a notice and falls back to body word search for those missing embeddings.

### 7.2 Tag and search settings

Select the gear button on the right side of the search bar to open **Tag and search settings**. **Save settings** persists the settings and closes the modal.

- **Tag generation mode**: **Manual** generates tags only on demand; **Auto** generates tags after eligible assistant responses. Auto mode requires a tag model.
- **Tag model**: `provider::model` used for tag generation. If the tag model does not support tool calls, MCP tool checks for tag generation are skipped.
- **Tag generation prompt**: prompt sent to the tag model. The default asks for concise, normalized keywords in `keyword1; keyword2; keyword3;` format.
- **Set tag generation parameters**: opens global tag-generation parameters. For llama.cpp models, all cached `/props` parameters are available (same source as model parameters, cached in DB). For other providers, temperature, top p, top k, min p, and max tokens are shown. Saved parameters are global for tag generation only and are not mixed with regular chat response parameters. Tag generation always disables reasoning, enables prompt caching, does not stream, and does not use MCP tools.

Embedding settings:

- **Enable embeddings**: turns semantic embedding generation on/off. Disabled when no embedding model is selected.
- **Embedding model**: local embedding model used for tag embeddings.
- **Similarity threshold**: minimum cosine similarity for semantic matches.
- **Max semantic results**: maximum semantic matches returned.
- **Normalize embeddings**: normalizes embedding vectors before similarity calculation.

### 7.3 Response tags

Assistant responses show a **#** tag icon next to the feedback thumbs. The icon state reflects whether tags/embeddings exist.

- **Left click** the # icon: generate tags for that response (spinner while generating).
- **Right click** the # icon: open **Response tags**. You can edit tags, **Generate tags** (preview only), **Save tags** (persists and closes; generates embedding if embedding is enabled), **Regenerate embedding** (rebuilds embedding from saved tags using current embedding settings), or **Delete tags** (removes tags and embedding).

Tags are saved as normalized keywords separated by semicolon and space, for example: `python; async-io; error-handling;`. Saved tags are required before regenerating embeddings.

---

## 8. Troubleshooting

**The context meter has no maximum.** Open the local model's parameter modal once to read its context size. Hosted models may not report one.

**Media conversion fails.** Check that `ffmpeg` is available in the terminal that started CairnMark, then retry with a smaller file or a lower video FPS.

**An imported chat is rejected.** Import a JSON file exported by CairnMark. Invalid or oversized content is rejected and the current conversation stays unchanged.
