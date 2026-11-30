# Chat workspace

---

The Home page combines model selection, system prompts, generation controls,
attachments, context management, parallel chat tabs, saved conversations, and
optional MCP tools.

<img src="homepage.jpg" width="82%" alt="CairnMark Home page with the chat workspace, model selector, and composer">

---

## Start a conversation

1. Select or create a chat tab.
2. Enable providers and models on **[Setup models](model-setup.md)**.
3. Select a model under **Active model for the chat**.
4. Enter an optional system prompt and generation settings.
5. Type a message and select **Send**.

Each assistant bubble shows the provider, model, response time, token counts,
and the request body (**Show API request body**) for debugging. **Use this
model** on a bubble selects that response's model again, if it is still
available.

<img src="dialog-01.jpg" width="82%" alt="Chat conversation with assistant response details">

### Message actions

Each of your messages has small icons:

- **Copy** puts the message text on the clipboard.
- **Re-use** puts the message back into the message box, so you can edit it and
  send it again.
- **Answer again** re-sends your message with the current model and settings,
  and stacks the new answer under your message as a response tab.

Assistant bubbles have **Raw** (show the unformatted answer) and **Copy**.

### Response tabs (multiple answers to one request)

When you **Answer again** on a user message, each new answer appears as an
additional **Response n** tab under that user bubble, up to 10 tabs per request.

- Click a tab to switch between answers. The active tab is highlighted.
- Each tab shows `Used [model name] model.` as a tooltip.
- Your last clicked tab is saved as the default for that request and stays active
  after a reload.
- Forked variants do **not** pollute conversation history: a later normal request
  sends only the default (or first) assistant variant per user turn, plus the
  previous user/assistant pairs kept by the **Prev. messages** setting.
- Forked variants reuse your original message's attachments, dropping any type
  the selected model cannot handle (vision, audio, video).

The hint line above the message box lists the keyboard shortcuts: `Enter` sends,
`Shift+Enter` adds a new line, and `↑` edits the last message.

### Code and HTML rendering in assistant replies

Assistant replies render Markdown, including fenced code blocks.

- **Code blocks** include a **Copy** button and syntax highlighting. Long lines
  wrap when possible, and the block keeps a horizontal scroll fallback for code
  that still needs it.
- **HTML/HTM code blocks** also include a **Show** / **Code** toggle. **Show**
  renders a sanitized preview in a sandboxed frame; **Code** returns to the
  source view. The preview is sized to the rendered content (up to the preview
  height limit) so you can inspect the output without leaving the chat.

### Chat history feedback

Each assistant reply has thumbs feedback in the action row below the reply
(next to **Raw** / **Copy**):

- **👍 Use in history** (default) keeps the response in normal conversation
  history and includes it in context calculations.
- **👎 Exclude from history** marks the response as unuseful or replaced. When a
  request is sent, that response and its parent user request are ignored in the
  model history and are not counted in the context meters.

Click a thumb to change it. The active choice is blue, the inactive choice is
grey, and the context meters are recalculated immediately.

### Filter the model list

Provider buttons above the selector show one provider at a time. The icon row
below it filters by image, video, audio, tool, and reasoning support, followed
by five relative-speed levels. Select an icon to turn its filter on (green) and
select it again to turn it off.

- Capability filters use **AND**: image + reasoning shows only models with both.
- Speed filters use **OR**: selecting the two fastest levels shows models in
  either one. Selecting none, or all five, disables speed filtering.
- Provider, capability, speed, and name search work together. An empty result
  is normal.

<img src="model-filter-01.jpg" width="50%" alt="Model list filtered by provider, capability, and speed icons">

---

## Chat tabs

Chats are split into independent tabs, so you can run several conversations in
parallel. Every tab has its own messages, context meter, and attachment list.

- **+** creates an empty tab (`Chat 1`, `Chat 2`, …). Up to 10 tabs can be open.
- Double-click a tab title to rename it. Press `Enter` or click elsewhere to
  save.
- Tabs and their conversations are restored after a reload.
- The first tab cannot be closed. **×** on other tabs deletes the tab and its
  messages. **Clear** does the same for the active tab.
- Empty tabs are not kept. If no tab has messages, one empty tab is shown.

The **Chat attachments** accordion and context values always follow the active
tab. Saved-chat actions (**Save chat**, **Load**, and so on) also work on the
active tab: **Load** puts the saved conversation into that tab and renames the
tab to match, and **Save chat** starts with the tab title as the name.

Closing or clearing a tab never removes files that another tab or a saved chat
still uses.

---

## Response metadata and failed requests

If a request fails, CairnMark adds a red error bubble instead of leaving your
message unanswered. It keeps the same details as a successful response
(provider, model, system prompt, request body, time) and stays red after
reloads, loading, export, and import.

When a response used MCP tools, a tool icon appears next to **Show API request
body**. Hover over it to see which tools were actually called, in
`provider::tool` form.

### Per-response meters

Two thin lines in each completed assistant bubble header show:

- **Upper line:** the response's input + output tokens compared with the
  model's maximum context size. It measures that one exchange, not the whole
  conversation.
- **Lower line:** the response time compared with 300 seconds (a full line is
  five minutes).

<img src="assistant-icons.jpg" width="85%" alt="Assistant bubble header with context and response-time meter lines and tool icon">

Both lines go from green through blue and orange to red as they fill. Hover to
see exact values. The context line stays grey when the model's context size is
unknown; use **Set more parameters** once to read it from a local model.

### Relative model speedometer

Once a model has completed a response that reported output tokens, a small
speedometer appears beside its name in assistant bubbles and model dropdowns.
Hover to see its average speed in tokens per second.

<img src="speedomaters.jpg" width="50%" alt="Speedometer icons showing relative model speed levels">

A model's speed is compared with the average of all measured models (= 100%):

- 300% or more: very fast
- 150% to below 300%: fast
- above 100% to below 150%: moderately fast
- one third of average to 100%: regular
- below one third of average: very slow

Failed requests and providers that don't report output tokens are ignored.
Ratings can shift noticeably in the beginning, until more responses are
measured.

---

## Saved setup

**Save setup** remembers the main form values:

- selected model
- system prompt
- temperature, top p, top k, min p, and seed
- recent-message limit

<img src="chat-setup.jpg" width="30%" alt="Save setup button and saved form values">

The additional parameter modal is not part of the saved setup.

---

# Controls

<img src="chat-controls.jpg" width="80%" alt="Chat controls: streaming, reasoning, context, and compaction options">

## Streaming and cancellation

**Stream responses** shows the answer as Markdown while it is generated. With
streaming off, a loading bubble shows character progress until the full answer
arrives. The switch is saved when you send a request.

**Cache** turns prompt caching on or off. When it is on, the server can reuse
the unchanged beginning of the conversation instead of processing it again,
which usually makes follow-up replies start faster. Turn it off if you want
every request to be processed from scratch, for example when comparing
timings.

**Abort** stops the active request and removes your unanswered last message.
Completed assistant messages stay.

---

## Reasoning controls

For llama.cpp models that support reasoning effort, a **Reasoning** switch
appears beside **Stream responses**. Turn it on to choose from the levels the
model offers (for example **low**, **medium**, or **xhigh**). With the switch
off, thinking is disabled for the request.

The switch always starts off after a page reload. Models without reasoning
support don't show it. Reasoning effort affects hidden thinking, not answer
length; use a maximum-token parameter for a strict limit.

---

## Conversation context

The context meter estimates input and output tokens against the model's context
size. **Prev. messages** keeps that many recent user/assistant pairs;
**Send all previous** removes the limit.

**Compact** summarizes the conversation with the model, and the summary becomes
the new starting point. Automatic compaction can run at a chosen percentage when
the context size is known. The prompts used are editable in
`System-prompts/compress_system.md` and `compress_user.md`.

Compaction is a summary, not an archive, but it is **reversible**: the trash
icon on a compacted summary bubble deletes the summary, the earlier messages
become active context again, and both meters are recalculated using the current
**Prev. messages** setting.

---

## Attachments

<img src="chat-attachments-01.jpg" width="70%" alt="Attachment button in the chat composer">

You can attach supported images, documents, audio, and video. Files are checked
before being sent to a provider.

- **Images** are resized for the request and can keep a local preview.
- **Video** is converted at the FPS you select; optional audio analysis is sent
  as a second request.
- **Audio** is converted to a provider-compatible format.
- **Documents** are sent as extracted text. MinerU can read supported binary
  documents when its endpoint is configured.
- **FFmpeg** must be on `PATH` for audio and video conversion.

### Image attachment

<img src="media-01.jpg" width="70%" alt="Image attached to a chat message">
<img src="media-01a.jpg" width="70%" alt="Model's analysis of the attached image">

### Video attachment

<img src="media-02.jpg" width="70%" alt="Video attached with FPS setting">
<img src="media-02a.jpg" width="70%" alt="Model's analysis of the attached video">

### Audio attachment

<img src="media-03.jpg" width="70%" alt="Audio file attached to a chat message">
<img src="media-03a.jpg" width="70%" alt="Model's analysis of the attached audio">

Media preference switches are saved separately. Cancelling a parameter modal
drops its temporary fields from the next request; saving keeps them until the
page is reloaded.

---

## Chat attachments accordion

When the active tab contains files or links, a collapsed **Chat attachments**
row appears above the conversation. Open it for a scrollable list grouped into
**Images**, **Audios**, **Videos**, **Documents**, and **External links**.

- Local items show the filename and a download action.
- Hovering an image filename shows a floating preview.
- If a file was moved or deleted, its name stays with a **Missing** notice.

<img src="chat-attachments.jpg" width="70%" alt="Chat attachments accordion listing images, documents, and links">

Deleting or clearing a chat removes only preview copies that nothing else uses.
Files created by MCP tools in `Generated-documents/` are never deleted with a
chat; manage that folder yourself.

---

## Generated document downloads and previews

When an MCP tool creates a document in `Generated-documents/`, the assistant
response shows a card with the filename and a download action. The card stays
with the response after reloads, loading, export, and import. Response content
and cards appear above a separator; **Raw** and **Copy** are below it.

Hover over a card (or a document in the **Chat attachments** accordion) to open
a floating preview of up to 480 × 600 pixels. Move the pointer into the panel to
scroll; it closes when the pointer leaves both the name and the panel.

- **PDF** files are shown directly.
- **DOCX and ODT** files get a lightweight HTML view with headings, text
  formatting, lists, and tables.
- **Text, Markdown, JSON, and CSV** files use the same HTML view.

Previews are for quick reading and don't need LibreOffice. Download the original
to see exact pagination, embedded media, advanced styles, or legacy formats such
as `.doc`.

---

## Images, audio, and video in answers

Direct public image URLs can appear as previews and keep their original link.
Private-network targets are rejected and downloads are limited to 25 MB. Sites
that need a login, CAPTCHA, hotlink permission, or an expiring token stay
ordinary links.

Direct audio URLs become compact players, and supported YouTube and Vimeo watch
URLs become video players. Search pages and unsupported hosts stay links.

Uploaded image previews offer **Google Lens**, **TinEye**, and **Yandex**
reverse-search shortcuts. A local upload can't be sent automatically, so
CairnMark opens the provider's upload page and you send the image yourself.

<img src="embedd-images.jpg" width="70%" alt="Image preview in a response with download and reverse-search buttons">

Public external images in an answer have the same search button next to their
download button; here CairnMark passes the image URL to the provider for you.
Images that fail to load remain ordinary links.

---

## Webpage link screenshots

Hovering an ordinary public HTTP/HTTPS link in an answer can show a
320-pixel-high screenshot. CairnMark captures at most five distinct pages per
response and skips pages that don't return HTTP 200, aren't safe public
destinations, or take too long. Screenshots stay with their links after reloads,
loading, export, and import.

<img src="link-screenshot.jpg" width="70%" alt="Screenshot preview shown when hovering a webpage link">

Right-click the chat tool icon to turn **Capture webpage preview** on or off and
set its timeout (1–30 seconds; default: on, 2 seconds). The other options in
that dialog are described in
**[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

---

## Save, replace, import, and export chats

All actions apply to the active tab.

- **Save chat** stores a named copy, starting with the tab title as its name.
- **Load** puts the selected saved chat into the tab and renames the tab.
- **Replace** overwrites the selected saved chat with the tab's conversation.
- **Delete** removes the selected saved chat and clears the tab.
- **Export** writes an import-ready JSON file to `Exported-chat/`.
- **Import** checks an exported file, then replaces the tab's history.

To try a ready-made example, select **Import** and open
`Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json`.

<img src="chat-controls.jpg" width="70%" alt="Save chat, Load, Replace, Delete, Export, and Import buttons">
<img src="chat-controls-02.jpg" width="70%" alt="Saved chat selection and import or export dialog">

---

## MCP tools

The tool button appears only for models that support tool calls. See
**[MCP tool handling](mcp-tools.md)** for switches, status, global policy, and
behavior. The local SearXNG setup is in **[tool-setup.md](tool-setup.md)**, and
Weather, Stock, AntV Chart, and LibreOffice examples are in
**[mcp-tools-examples.md](mcp-tools-examples.md)**.

<img src="tool-connect.jpg" width="35%" alt="Chat tool button for connecting MCP tools">

---

## Troubleshooting

**The context meter has no maximum.** Open the local model's parameter modal
once so CairnMark can read its context size. Hosted models may not report one.

**Media conversion fails.** Make sure `ffmpeg` is available in the same terminal
used to start CairnMark, then retry with a smaller file or lower video FPS.

**An imported chat is rejected.** Import a JSON file exported by CairnMark.
Invalid or oversized content is rejected and your current conversation is kept.
