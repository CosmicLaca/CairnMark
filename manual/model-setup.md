# Model provider setup

---

| <a href="model-setup.md"><img src="../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/model-setup.md"><img src="../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="FR/model-setup.md"><img src="../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/model-setup.md"><img src="../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/model-setup.md"><img src="../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/model-setup.md"><img src="../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/model-setup.md"><img src="../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

One provider workspace covers local servers, hosted APIs, and OpenAI-compatible custom endpoints. A model is available on the chat and benchmark pages when its provider is reachable and both the provider and the model are enabled.

<img src="./setup/setup-models.jpg" width="82%" alt="Model provider setup page">

---

## Supported provider types

| Type | Providers | Discovery behavior |
| --- | --- | --- |
| Local multi-model | llama.cpp | Reads the live catalog and saves individual model switches |
| Local single-model | vLLM | Saves the endpoint and reads the currently loaded model live |
| Hosted APIs | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Reads the provider catalog with an API key and saves model switches. Selected providers can use an installed CLI instead |
| Custom | Any compatible local endpoint | Reads an OpenAI-compatible model catalog |

The **Model providers** selector filters the setup cards. The selected filter is saved immediately and restored on the next visit. **Show all providers** clears the filter. **Add custom provider** opens the custom-provider dialog and leaves the filter unchanged.

### Provider state marker

The numbered circle in each provider filter summarizes the provider state. The filter button itself is unchanged.

<img src="./setup/setup-models-top.jpg" width="95%" alt="Model provider setup page">

| Provider state | Numbered circle |
| --- | --- |
| Offline | Inactive appearance |
| Online, provider off | Inactive center with a thin yellow border |
| Online, provider on | Yellow-filled active appearance |

The marker shows provider reachability and the provider-level switch. Model switches are independent and managed inside the provider setup.

---

| Known provider setup                                                         | Custom setup                                                                 | Custom provider                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="./setup/setup-models-01.jpg" height="300px" alt="Model setup workspace"> | <img src="./setup/setup-models-02.jpg" height="300px" alt="Model setup workspace"> | <img src="./setup/setup-models-03.jpg" height="300px" alt="Model setup workspace"> |

---

## Connect a provider

The setup sequence on **Setup models**:

1. A provider is chosen and **Open setup** opens its dialog.
2. The local address and port, or the hosted-provider API key, are entered.
3. **Read Models** loads the catalog.
4. The catalog entries to keep are enabled.
5. **Save Configuration** stores the setup.
6. The provider is turned on after its status reports online.

New provider configurations start disabled. An enabled provider that becomes unreachable is turned off automatically, so an unavailable model cannot stay active.

<img src="./setup/setup-models-04.jpg" width="600px" alt="Model setup workspace">

### Use an installed provider CLI

OpenAI, Anthropic, Google Gemini, OpenCode, and Grok can run through their locally installed command-line clients. CairnMark then sends no direct API requests. The commands are `codex`, `claude`, `gemini`, `opencode`, and `grok`, respectively.

The CLI is installed, authenticated, and configured outside CairnMark. In the **Configure provider** dialog, the **Via CLI** switch in the **Read Models** area enables the CLI transport. **Read Models** lists the CLI-provided model entries, **Save Configuration** stores them, and the provider is enabled as usual.

The switch shows **CLI installed** when the executable is found. Otherwise it stays disabled and shows **CLI not installed**. CLI availability also decides whether a saved CLI provider can report online and be enabled.

<img src="./setup/provider-cli.jpg" width="600px" alt="Model setup workspace">

With **Via CLI** on:

- The API-key input is ignored. The CLI uses its own authentication and configuration. A previously saved CairnMark API key is retained for later direct-API use and is not passed to the CLI process.
- **Read Models** reads from the installed client. Codex, Claude, and Gemini use the model found in their local configuration, or show **Client-configured default** when no explicit model is found. OpenCode and Grok can return their available CLI model lists.
- The returned entries use the normal model switches. **Client-configured default** stands for a model choice managed entirely by the provider client.
- Model selectors name the transport, for example `OpenCode.CLI::model-name` or `OpenAI.CLI::Client-configured default`.
- Chat, benchmark creation, benchmark runs, and model-based evaluation use the CLI transport whenever the selected provider is saved in CLI mode.

Direct API-key mode returns with **Via CLI** off, a new catalog read, and a save. Both transports share one provider-level on/off state. The saved transport decides which catalog and execution path is used.

CLI mode supports text requests only. CairnMark attachments and CairnMark MCP tool calls are unavailable through the CLI adapters.

### Local endpoint examples

Typical local values:

- llama.cpp: `http://127.0.0.1` and port `8080`
- vLLM: `http://127.0.0.1` and port `8001`
- a desktop OpenAI-compatible server: its displayed host and port, often `http://127.0.0.1:1234`

The values reported by the running server apply. CairnMark itself stays bound to localhost while contacting another local endpoint.

---

## Add a custom provider

**Add custom provider** serves local applications that expose an OpenAI-compatible model catalog and chat-completions API. The dialog takes:

1. A unique display name.
2. The server address and port.
3. An API key, only when the local server requires one.

Reading the catalog, selecting models, and saving complete the setup.

---

## API key handling

Hosted-provider keys are encrypted before they are stored locally. The encryption key is stored separately in `.secret/encryption.key`. Saved keys are not returned to the browser.

`instance/` and `.secret/` are backed up together. Restoring only the databases makes the encrypted credentials unreadable.

---

## Model parameters

Local llama.cpp and vLLM models can expose default sampling parameters. CairnMark caches them per `provider::model`. Opening the parameter modal later reads the cache.

Deleting the cached row of a local model makes the next modal open fetch fresh defaults. Extra modal parameters last for the session only. **Save setup** stores only the main chat fields described in the **[chat guide](chat.md)**.

---

## Model setup and capabilities

Each model row in a provider setup has a **Model setup** button. It opens the **Model settings** modal, where context size and capability flags are defined when the provider does not report them through an API (hosted providers).

<img src="./setup/model-setup.jpg" width="400px" alt="Model setup workspace">

- **n_ctx**: context size in tokens. For llama.cpp it follows the detected starting mode (`n_ctx`, `fit_off`, or `fit_on`). For hosted providers it is stored under the selected API tier (default `Free`).
- **Modalities**: vision, video, and audio input support. Saved values control the media upload buttons in chat.
- **Chat template capabilities**: tool-call and tool support flags. Saved values control the tool capability indicator and the tool icon in model selectors.
- **API tier**: hosted providers only. The tier matches the access key, and the context size is saved per tier. The chat status line shows `API::<tier>` (for example `API::Plus`).

Defaults: `4096` tokens for `n_ctx`, all modality and tool switches off, tier `Free`. Saved capability data also appears as icons next to model names in the setup list and in model selector dropdowns throughout the application.

---

## Model selector provider filter

Model selector dropdowns on the chat, create benchmark, and run benchmark pages include a compact provider filter above the list.

<img src="./chat/model-filter.jpg" width="400px" alt="Model setup workspace">

- **All** is always available and shows every active model.
- Further buttons appear only for providers that are online and enabled.
- A provider button limits the dropdown to the models of that provider.
- Each page remembers its own filter and restores it when reopened.

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| A provider cannot be enabled | Check that the configuration is saved, and the address, port, API-key type, account permissions, and provider availability. Read the catalog again after changing credentials. For vLLM, the server needs a loaded model. |
| A model is missing from chat or benchmark pages | The provider must be online and enabled, and the model switch enabled. The configuration must be saved after changing model switches. For a live single-model provider, the page needs a reload after the server changes its model. |
| A hosted catalog request fails | Provider errors are summarized without exposing secrets. The key must belong to the selected provider. A Groq key, for example, does not work as an xAI Grok key. When the key is accepted but catalog access is denied, billing and usage permissions in the provider dashboard apply. |
| A CLI provider cannot read models or run a request | Check that the CLI is on `PATH` and the setup dialog shows **CLI installed**. Run the provider client directly to confirm it is authenticated and completes a request with its current configuration. Reopen the provider setup, run **Read Models**, and save the refreshed CLI catalog. **Client-configured default** is changed in the provider CLI configuration. **Via CLI** off with a saved API-key configuration restores direct API access. |
