# MCP tool handling

---

| <a href="mcp-tools.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="FR/mcp-tools.md"><img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools.md"><img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools.md"><img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools.md"><img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Enabled MCP tools can be exposed to compatible chat models. Tool access is off on first run. Three switch levels control it: the global switch, the main service switch, and the individual subtool switches.

---

| Main tool setup                                                                             | Tool setup                                                                                | Endpoint setting                                                                          |
|---------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|
| <img src="./tools/tool-setting-01.jpg" height="300px" alt="MCP tool setting"> | <img src="./tools/tool-setting-02.jpg" height="300px" alt="MCP tool setting"> | <img src="./tools/tool-setting-03.jpg" height="300px" alt="MCP tool setting"> |
 
---

## Connection sources

| Source | Ownership | Discovery |
| --- | --- | --- |
| llama.cpp | The active llama.cpp server | The server starts with its own MCP configuration |
| Custom | CairnMark | Declarations are stored in `services/mcp.json` (stdio or streamable HTTP) |

One service can exist through both sources. Qualified names such as `llama::searxng` and `custom::searxng` keep their saved settings separate.

---

## First setup

The tool button on Home opens **MCP settings**. The first setup runs as follows:

1. Without a Custom configuration, a new one is created, or usable MCP declarations are imported from OpenCode.
2. A reachable service is expanded.
3. Its main switch and only the required subtools are enabled.
4. Service-specific setup fields are filled in.
5. **Save** stores the setup.
6. A right click on the tool button enables global tool use, followed by another save.

<img src="./tools/first-mcp.jpg" height="400px" alt="MCP tool setting">

The OpenCode import is offered on first setup only and never runs automatically. Private connection declarations stay in `services/mcp.json`.

---

## Service-specific setup forms

Some services provide a setup form. Supported field types: text, password, integer, list, boolean switch, and endpoint. Forms exist for SearXNG, PostgreSQL, ComfyUI, Wikipedia, `yfmcp`, and `yahoo-finance-mcp-server`.

Password fields are stored encrypted. The values are used only for service calls and are not returned to the browser.

---

## Save, status check, and refresh

- **Save** stores settings and switch states for services that were reachable during the current modal session.
- **Status check** repeats the reachability checks. Cached tool definitions and saved switches stay unchanged.
- **Refresh** rediscovers the Custom subtools and replaces the cached definitions of that service.
- **Cancel** closes the modal without saving edited fields.

<img src="./tools/tool-setup.jpg" height="400px" alt="MCP tool global setting">

**Status check** serves availability problems. **Refresh** applies after a service adds, removes, or renames tools.

---

## Global tool status and execution policy

A right click on the tool icon below the chat input opens **Tool status**. The settings apply to every MCP source and are saved with **Save**:

| Setting | Default | Purpose |
| --- | ---: | --- |
| Enable/Disable tools | Off | Pauses or permits all saved tool services without changing their individual switches |
| Automatic tool scope | Off | Enables the Home-page quick scope for choosing the exact tools exposed to the model |
| Maximum tool-call rounds | 15 | Limits model-to-tool continuation rounds per response; range 1–20 |
| Maximum total tool calls | 30 | Limits all calls in one response, including parallel calls; range 1–100 |
| Stop after consecutive failures | 2 | Ends tool execution after repeated failures; range 1–10 |
| Maximum result characters | 20,000 | Truncates each tool result before it returns to the model; range 1,000–500,000 |
| Tool-use policy | Automatic | Controls when enabled definitions are sent to the model |
| Add tool guidance to system prompt | On | Appends runtime-only instructions and the enabled tool names |
| Tool guidance template | Built in | Customizes the runtime guidance; `{tools}` receives the quick-scope list or the complete qualified tool list |
| Capture webpage preview | On | Creates hover screenshots for ordinary public page links in assistant responses |
| Webpage preview timeout | 2 seconds | Limits each page capture; range 1–30 seconds |

<img src="./tools/tool-global.jpg" height="550px" alt="MCP tool global setting">

The global switch leaves service and subtool choices unchanged. Off pauses them. On restores the previously selected set.

### Automatic tool scope

Tool definitions consume input context and are sent again in each model continuation round. With many enabled services, the schemas can use substantially more input tokens than the user prompt.

**Automatic tool scope** adds a quick-setup arrow beside the tool icon on Home. The horizontal accordion lists every enabled main service. A red LED marks a service with at least one selected subtool, a grey LED a service with none. A click on a service name opens its subtool menu. A click on a subtool toggles it between red and grey.

A service with more than four subtools shows an **All sub-tools** switch in the first dropdown row. On selects every listed subtool, off clears them. Services with four or fewer subtools omit the switch.

The quick scope is a request allowlist on top of **MCP settings**:

<img src="./tools/tool-autoscope.jpg" width="95%" alt="MCP tool global setting">

- It never enables a service or subtool that is disabled in MCP settings.
- A main service turns grey automatically when all its subtools are off.
- With every quick-scope subtool off, the main tool icon becomes inactive and no tool definitions are sent.
- Changing an LED edits the current browser state only.
- **Send** saves the current quick scope. Reloading Home restores the same selection.

With Automatic tool scope enabled, `{tools}` in the guidance template receives only the selected names, without provider:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

This guidance is appended to the outgoing system prompt, and only the tools whose `Service: tool` names appear in the generated list are exposed. The wording of the user prompt plays no role in tool selection. Model-visible schemas and system guidance therefore match the accordion.

<img src="./tools/auto-scope.jpg" width="95%" alt="MCP tool global setting">

With **Automatic tool scope** off, the accordion is hidden and the complete enabled tool set stays active. `{tools}` then keeps the qualified identities, such as `custom::Time::get_current_time`.

Tool-use policies:

- **Automatic:** the model chooses enabled tools when useful.
- **Ask before each response:** a prompt asks for permission before enabled tools are sent with the request.
- **Manual only:** tools are exposed only when the user message starts with `/tool` or `/tools`.

Tool guidance is appended at request time only. The visible and saved system prompt stays unchanged. A custom template without `{tools}` receives the request-visible tool list appended automatically.

---

## Tool execution

With all three switch levels enabled, the enabled definitions are sent to the model, narrowed by **Automatic tool scope** when active. The model selects a visible tool, CairnMark validates and executes it, appends the result to the model transcript, and asks the model to continue. Same-named tools from different sources stay distinct.

Execution stops at the configured round, total-call, or consecutive-failure limit. CairnMark then removes the tool definitions and requests a final response. During execution the loading bubble shows `provider::tool call... [n]`. After the tool work it returns to the normal thinking state.

A completed assistant bubble shows a tool icon next to **Show API request body** when at least one tool was called. The tooltip lists each distinct `provider::tool` identity used by the response. The marker is stored with active history, saved chats, and exported conversations.

Custom stdio services stay connected for the complete assistant tool loop. Stateful servers such as LibreOffice can therefore create a document, reuse its document ID across editing calls, save it, and close it before the MCP process ends.

A successful LibreOffice save inside `Generated-documents` renders a document card with a download action. The card is restored when loading active history, resuming a saved conversation, or importing a chat, as long as the file exists locally. An existing save-as target receives a timestamped filename and is not overwritten.

---

## SearXNG

Local SearXNG installation, engine configuration, direct API checks, image, audio, and video search examples, and troubleshooting are described in the **[MCP tool and local SearXNG setup guide](./tool-setup.md)**.

## Custom tool examples

- **[Custom MCP tool examples](./mcp-tools-examples.md)**: installation, form values, test prompts, output handling, and troubleshooting for the included Weather and Stock examples, AntV Chart, and LibreOffice.
- **[Wikipedia and Yahoo Finance MCP examples](./mcp-tools-examples-2.md)**: application-local Wikipedia and two key-free Yahoo Finance alternatives, with PowerShell installation, schema-controlled defaults, test prompts, and upgrade instructions.
- **[LanguageTool MCP installation and setup](./mcp-tools-examples-languagetool.md)**: local spelling, grammar, punctuation, and style checks through an existing LanguageTool server.

---

| Search radio station (player on the result)                             | Search actual information                                               |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="./tools/tool-example-01.jpg" height="400px" alt="MCP tool example"> | <img src="./tools/tool-example-02.jpg" height="400px" alt="MCP tool example"> |


| Read content from local and from web                                    | Summarize info by web search                                            |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="./tools/tool-example-03.jpg" height="400px" alt="MCP tool example"> | <img src="./tools/tool-example-04.jpg" height="400px" alt="MCP tool example"> |

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| The tool button is absent | The active model does not report tool-call capability in its saved model parameters. Reopening the local parameter modal refreshes the capabilities. Alternatively, a capable model is selected. |
| A service is offline | Command, arguments, URL, and timeout are checked in `services/mcp.json`. For an endpoint schema, **Test access** checks unsaved values. For llama.cpp tools, the server must have started with the intended MCP configuration. **Status check** follows the correction of the endpoint. |
| A tool is visible but never called | The global, service, and subtool switches must all be enabled. An explicit request to use the tool, combined with the requirement to return source URLs or tool-derived facts instead of simulated examples, makes the call more likely. |
