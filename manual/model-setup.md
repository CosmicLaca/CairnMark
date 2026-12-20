# Model provider setup

---

| <a href="model-setup.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/model-setup.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/model-setup.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

---

CairnMark uses one provider workspace for local servers, hosted APIs, and
OpenAI-compatible custom endpoints. A model becomes available to chat and
benchmark pages only when its provider is reachable and both the provider and
model are enabled.

<img src="./setup/setup-models.jpg" width="82%" alt="Model provider setup page">

---

## Supported provider types

| Type | Providers | Discovery behavior |
| --- | --- | --- |
| Local multi-model | llama.cpp | Reads the live catalog and saves individual model switches |
| Local single-model | vLLM | Saves the endpoint and reads the currently loaded model live |
| Hosted APIs | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Uses an API key to read the provider catalog and save model switches; selected providers can alternatively use an installed CLI |
| Custom | Any compatible local endpoint | Reads an OpenAI-compatible `/v1/models` catalog |

The **Model providers** selector filters the setup cards. The selected filter is
saved immediately and restored on the next visit. **Show all providers** clears
the filter; **Add custom provider** opens the custom-provider dialog without
changing it.

### Provider state marker

The numbered circle in each provider filter gives a compact status summary
without changing the filter button itself:

<img src="./setup/setup-models-top.jpg" width="95%" alt="Model provider setup page">

| Provider state | Numbered circle |
| --- | --- |
| Offline | Inactive appearance |
| Online, provider off | Inactive center with a thin yellow border |
| Online, provider on | Yellow-filled active appearance |

The marker reflects provider reachability and its provider-level switch. Model
switches remain independent and are managed inside the provider setup.

---

| Known provider setup                                                         | Custom setup                                                                 | Custom provider                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="./setup/setup-models-01.jpg" height="300px" alt="Model setup workspace"> | <img src="./setup/setup-models-02.jpg" height="300px" alt="Model setup workspace"> | <img src="./setup/setup-models-03.jpg" height="300px" alt="Model setup workspace"> |

---

## Connect a provider

1. Open **Setup models** and choose a provider.
2. Select **Open setup**.
3. Enter the local address and port, or the hosted-provider API key.
4. Select **Read Models**.
5. Enable the catalog entries CairnMark should retain.
6. Select **Save Configuration**.
7. Turn on the provider after its status reports online.

New provider configurations start disabled. If an enabled provider becomes
unreachable, CairnMark turns it off so an unavailable model cannot remain
active accidentally.

<img src="./setup/setup-models-04.jpg" width="600px" alt="Model setup workspace">

### Use an installed provider CLI

OpenAI, Anthropic, Google Gemini, OpenCode, and Grok can run through their
locally installed command-line clients instead of CairnMark sending direct API
requests. The supported commands are `codex`, `claude`, `gemini`, `opencode`,
and `grok`, respectively.

1. Install, authenticate, and configure the provider's CLI outside CairnMark.
2. Open that provider's **Configure provider** dialog.
3. In the **Read Models** area, turn on **Via CLI**.
4. Select **Read Models**, review the CLI-provided model entry or entries, and
   select **Save Configuration**.
5. Enable the provider normally.

CairnMark checks whether the corresponding executable is available. The switch
shows **CLI installed** when it can be used; otherwise it remains disabled and
shows **CLI not installed**. CLI availability also determines whether a saved
CLI provider can report as online and be enabled.

<img src="./setup/provider-cli.jpg" width="600px" alt="Model setup workspace">

While **Via CLI** is on:

- CairnMark ignores its API-key input and uses the CLI's own authentication and
  configuration. A previously saved CairnMark API key is retained for later
  direct-API use but is not passed to the CLI process.
- **Read Models** reads from the installed client. Codex, Claude, and Gemini use
  the model found in their local configuration, or expose **Client-configured
  default** when no explicit model is found. OpenCode and Grok can return their
  available CLI model lists.
- The returned entries use CairnMark's normal model switches. Enable the models
  that should appear in selectors; **Client-configured default** represents the
  model choice managed entirely by the provider client.
- Model selectors identify the transport explicitly, for example
  `OpenCode.CLI::model-name` or `OpenAI.CLI::Client-configured default`.
- Chat, benchmark creation, benchmark runs, and model-based evaluation use the
  CLI transport whenever the selected provider is saved in CLI mode.

Turn **Via CLI** off, read the API catalog again, and save to return to direct
API-key mode. The two transports share one provider-level on/off state, but the
saved transport choice determines which catalog and execution path CairnMark
uses.

CLI mode currently supports text requests only. CairnMark attachments and
CairnMark MCP tool calls are not available through these CLI adapters.

### Local endpoint examples

Typical local values are:

- llama.cpp: `http://127.0.0.1` and port `8080`;
- vLLM: `http://127.0.0.1` and port `8001`; and
- a desktop OpenAI-compatible server: its displayed host and port, often
  `http://127.0.0.1:1234`.

Use the values reported by the running server. CairnMark remains bound to
localhost even when it contacts another local endpoint.

---

## Add a custom provider

Use **Add custom provider** when a local application exposes an OpenAI-compatible
model catalog and chat-completions API.

1. Enter a unique display name.
2. Enter the server address and port.
3. Add an API key only when that local server requires one.
4. Read the catalog, select models, and save.

---

## API key handling

Hosted-provider keys are encrypted before they are written to
`instance/cairnmark.db`. The encryption key is stored separately in
`.secret/encryption.key`. Saved keys are never returned to browser JavaScript.

Back up `instance/` and `.secret/` together. Restoring only the databases makes
encrypted credentials unreadable.

---

## Model parameters

Local llama.cpp and vLLM models can expose default sampling parameters from a
`/props` endpoint. CairnMark caches those values per `provider::model` in
`instance/parameters.db`. Opening the parameter modal later reads the cache.

Deleting a cached local row makes the next modal open fetch fresh defaults.
Extra modal parameters are session-only; **Save setup** stores only the main
chat fields documented in the **[chat guide](chat.md)**.

---

## Model setup and capabilities

Each model row in a provider setup has a **Model setup** button. It opens a
**Model settings** modal where context size and capability flags can be defined
when the provider does not expose them through an API (hosted providers).

<img src="./setup/model-setup.jpg" width="400px" alt="Model setup workspace">

- **n_ctx** – context size in tokens. For llama.cpp this follows the detected
  starting mode (`n_ctx`, `fit_off`, or `fit_on`); for hosted providers it is
  stored under the selected API tier (default `Free`).
- **Modalities** – vision, video, and audio input support. Saved values drive the
  media upload buttons in chat.
- **Chat template capabilities** – tool-call and tool support flags. Saved values
  drive the tool capability indicator and the tool icon in model selectors.
- **API tier** – for hosted providers only. Select the tier that matches the
  access key; the context size is saved per tier. The chat status line shows
  `API::<tier>` (for example `API::Plus`).

Defaults are `4096` tokens for `n_ctx`, all modality/tool switches off, and the
`Free` tier. Saved capability data is also shown as icons next to model names in
the setup list and in model selector dropdowns throughout the app.

---

## Model selector provider filter

Model selector dropdowns on the chat, create benchmark, and run benchmark pages
include a compact provider filter above the list.

<img src="./chat/model-filter.jpg" width="400px" alt="Model setup workspace">

- **All** is always available and shows every active model.
- Additional buttons appear only for providers that are online and enabled.
- Selecting a provider filters the dropdown to that provider's models.
- Each page remembers its own selected filter in the local database and restores
  it when the page is reopened.

## Troubleshooting

### A provider cannot be enabled

- Confirm that configuration was saved.
- Check the address, port, API-key type, account permissions, and provider
  availability.
- Read the catalog again after changing credentials.
- For vLLM, confirm that the server currently has a model loaded.

### A model is missing from chat or benchmark pages

- Confirm that the provider is online and enabled.
- Confirm that the model switch is enabled.
- Save the configuration after changing model switches.
- For a live single-model provider, reload after the server changes its model.

### A hosted catalog request fails

Provider errors are intentionally summarized without exposing secrets. Verify
the key belongs to the selected provider; for example, a Groq key is not an xAI
Grok key. Check billing or usage permissions in the provider dashboard when the
key is accepted but catalog access is denied.

### A CLI provider cannot read models or run a request

- Confirm the CLI is available on `PATH` and the setup dialog reports
  **CLI installed**.
- Run the provider client directly and confirm it is authenticated and can
  complete a request with its current local configuration.
- Reopen the provider setup, select **Read Models**, and save the refreshed CLI
  catalog.
- If CairnMark shows **Client-configured default**, change the model in the
  provider CLI configuration when a different model is required.
- Turn off **Via CLI** and save an API-key configuration when direct API access
  is preferred.
