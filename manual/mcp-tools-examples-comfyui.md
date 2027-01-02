# ComfyUI MCP settings and usage

---

| <a href="mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="DA/mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/mcp-tools-examples-comfyui.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark connects to an existing ComfyUI installation through the `comfyui-mcp` service. The installation of ComfyUI, models, custom nodes, and the MCP package is outside this guide and is completed before CairnMark is configured.

ComfyUI exposes its local API, normally at `http://127.0.0.1:8188`. CairnMark uses that endpoint for health checks, generation tracking, and image retrieval.

> **Local access:** A local ComfyUI endpoint stays bound to localhost, unless authentication and secure remote access are configured deliberately. A remote endpoint receives prompts, workflows, uploaded inputs, and generated media.

## Application-level service settings

**Home → MCP settings** lists the `comfyui` service with these application-level values:

| Field | Value |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | The existing command that starts `comfyui-mcp`, commonly `npx` |
| Args | The existing arguments for `comfyui-mcp`, commonly `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` is sufficient for ordinary MCP calls |

The ComfyUI setup panel contains these fields:

| Setup field | Example | Purpose |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | API address used for health, queue, history, and media requests |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Optional command that starts ComfyUI when the API is offline at tool-call time |
| API stop command | Empty | Optional stop script. An empty field is valid |
| Test access | Button | Checks that the endpoint is reachable, without generating media |

Start and stop commands use absolute paths. Forward slashes and Windows backslashes are both accepted.

The MCP timeout and the image-generation wait are separate. `comfyui-mcp` normally returns a prompt ID quickly, so a 10-second MCP timeout is sufficient. CairnMark then waits up to 300 seconds for the submitted ComfyUI prompt, reads its output from the ComfyUI history, and downloads the image.

## Automatic start and stop

The start and stop commands are optional. CairnMark checks the endpoint when an enabled ComfyUI tool is called:

- **Endpoint online:** ComfyUI is treated as started externally. CairnMark does not run the start command, does not claim the process, and does not stop it later.
- **Endpoint offline, start command saved:** CairnMark starts ComfyUI without opening another terminal window. The assistant activity label shows **Starting ComfyUI...**. The MCP tool call follows after the API responds.
- **Lifetime:** a dependency started for a request stays available across all tool-call rounds of that request. It stops after the assistant response or after an error. Only a process launched by CairnMark for that request is stopped. A service that was already online stays untouched.
- **Shutdown:** a saved API stop command runs before CairnMark terminates its own process tree. With an empty stop field, CairnMark sends a Ctrl+C-style interrupt to the process group and uses forced termination only as a fallback.

In the automatic-tool-scope quick menu, an offline service with a configured start command stays selectable and shows the auto-start state. An offline service without a start command is unavailable until its endpoint is reachable.

## Choosing ComfyUI subtools

`comfyui-mcp` exposes many tools. Enabling all of them for ordinary image generation is not recommended, because every enabled schema consumes model context and adds possible actions for the model to choose from.

Recommended small profiles:

| Goal | Enable these subtools | Notes |
| --- | --- | --- |
| Generate with a known checkpoint | `generate_image` | Smallest and recommended profile. CairnMark waits and attaches the result automatically |
| Discover installed checkpoints | `list_local_models` | Enabled temporarily, then disabled after copying the exact filename |
| Manually inspect a job or older image | `queue`, `get_image` | Not required for normal CairnMark-managed generation |
| Save generation defaults | `get_defaults` | Enabled temporarily to read or persist checkpoint and sampling defaults |
| Build and run an API workflow | `create_workflow`, `enqueue_workflow` | Advanced graph control instead of the high-level generator |
| Use an existing workflow | `get_workflow`, `enqueue_workflow` | Loads a workflow and submits its API-format graph |
| Store a generated workflow | `save_workflow` | Writes to the ComfyUI user workflow library and can overwrite the same filename |
| Image-to-image or reference input | `upload_image`, `generate_image` | The input is uploaded first, then referenced by its ComfyUI filename |
| Inspect installed model files | `list_local_models`, `model_metadata` | Metadata inspection is more expensive. The candidate list stays small |

Destructive or administrative tools (model removal, queue clearing, restart, custom-node installation, manifest application) are enabled only for the request that needs them. The exact arguments are reviewed before the call is allowed.

With **Automatic tool scope** enabled, the quick accordion under the chat input selects the current profile. A red LED marks an included subtool, a grey LED an excluded one. The selection is saved when the message is sent and restored after a page reload. Clicking an LED alone does not save it.

## Basic text-to-image tests

These prompts require only `generate_image`.

SD 1.x test with an exact checkpoint:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="./tools/tool-comfy-01.jpg" width="90%" alt="CairnMark chat workspace">

Different-seed test:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="./tools/tool-comfy-02.jpg" width="90%" alt="CairnMark chat workspace">

SDXL test, with the placeholder replaced by an exact installed filename:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="./tools/tool-comfy-03.jpg" width="90%" alt="CairnMark chat workspace">

An explicit seed makes a generation reproducible. The same graph, prompt, checkpoint, and seed let ComfyUI reuse its cached nodes. A terminal execution time near `0.01 seconds` is therefore a successful cached result and not an error. A changed seed produces a fresh run.

## Listing models without flooding the response

These prompts require only `list_local_models`, enabled temporarily.

SDXL candidates:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="./tools/tool-comfy-04.jpg" width="90%" alt="CairnMark chat workspace">

SD 1.x candidates:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="./tools/tool-comfy-05.jpg" width="90%" alt="CairnMark chat workspace">

Grouped candidates:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="./tools/tool-comfy-06.jpg" width="90%" alt="CairnMark chat workspace">

`list_local_models` returns mainly filenames and model categories. An architecture inferred from a filename is a likely classification only. For a small candidate set, `model_metadata` is enabled temporarily and the assistant verifies no more than five exact filenames.

## Defaults and reusable workflows

`get_defaults` is enabled temporarily to save a frequently used checkpoint:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="./tools/tool-comfy-07.jpg" width="90%" alt="CairnMark chat workspace">
>
> ---
> 
> <img src="./tools/tool-comfy-08.jpg" width="90%" alt="CairnMark chat workspace">


Explicit values in a later `generate_image` call override the saved defaults.

A generated API workflow requires `create_workflow` and `enqueue_workflow`:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

A saved workflow requires `get_workflow` and `enqueue_workflow`:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Workflow tools serve node-level control. For ordinary text-to-image requests, `generate_image` has a smaller and more reliable call sequence.

## Result display and local files

After `generate_image` returns its prompt ID, CairnMark completes the remaining steps without the model polling or guessing a filename:

1. It waits for the matching ComfyUI history record.
2. It reads the first generated image reference.
3. It fetches the original image bytes from ComfyUI.
4. It stores them without resizing or re-encoding as a preview copy in the `instance/preview` folder.

The assistant bubble displays the preview with the larger-preview, reverse-image-search, and download controls. The original ComfyUI output stays in its own output directory. The chat references the preview copy, so saved and imported conversations retain their local media association.

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| Service is grey and unavailable | No start command is saved and the configured endpoint is offline. ComfyUI is started manually, or an absolute start-command path is saved. |
| **Starting ComfyUI...** remains visible | ComfyUI did not answer within the startup window. Its terminal shows startup or custom-node errors. Endpoint and port are verified. |
| Prompt executed in 0.01 seconds | The history is inspected before treating it as a failure. With the same fixed seed and workflow, all nodes can be cached and the previous output returns immediately. |
| The assistant submits the same generation repeatedly | Only `generate_image` is enabled for basic generation, and CairnMark is restarted. |
| Checkpoint not found | The exact relative filename reported by `list_local_models` is used, including subfolders and the `.safetensors` extension. |
| No image appears | ComfyUI history must contain an image output that can be retrieved. The output must be PNG, JPEG, WebP, or GIF. |
| Large tool context | Discovery, queue, workflow, model-management, and diagnostic tools are turned off after use. The quick automatic-scope selection contains only the tools required by the next prompt. |
| Guidance mentions another service | **Tool guidance template** uses generic wording and retains `{tools}`. See the example below. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

For global tool switches, execution limits, and automatic-scope behavior, see **[MCP tool handling](./mcp-tools.md)**.
