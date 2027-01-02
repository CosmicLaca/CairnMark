# ComfyUI MCP-instellingen en gebruik

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark maakt verbinding met een bestaande ComfyUI-installatie via de service `comfyui-mcp`. De installatie van ComfyUI, modellen, custom nodes en het MCP-pakket valt buiten deze handleiding en wordt voltooid voordat CairnMark wordt geconfigureerd.

ComfyUI stelt zijn lokale API beschikbaar, doorgaans op `http://127.0.0.1:8188`. CairnMark gebruikt dat endpoint voor health checks, generatie-tracking en het ophalen van afbeeldingen.

> **Lokale toegang:** Een lokaal ComfyUI-endpoint blijft gebonden aan localhost, tenzij verificatie en veilige externe toegang bewust worden geconfigureerd. Een extern endpoint ontvangt prompts, workflows, geüploade invoer en gegenereerde media.

## Service-instellingen op applicatieniveau

**Home → MCP settings** toont de service `comfyui` met deze waarden op applicatieniveau:

| Veld | Waarde |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | De bestaande opdracht die `comfyui-mcp` start, doorgaans `npx` |
| Args | De bestaande argumenten voor `comfyui-mcp`, doorgaans `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` is voldoende voor ordinary MCP-calls |

Het ComfyUI-setuppaneel bevat deze velden:

| Setup-veld | Voorbeeld | Doel |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | API-adres dat wordt gebruikt voor health-, queue-, history- en media-verzoeken |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Optionele opdracht die ComfyUI start wanneer de API offline is op het moment van de tool-call |
| API stop command | Leeg | Optioneel stopscript. Een leeg veld is geldig |
| Test access | Knop | Controleert of het endpoint bereikbaar is, zonder media te genereren |

Start- en stopopdrachten gebruiken absolute paden. Forward slashes en Windows-backslashes worden beide geaccepteerd.

De MCP-timeout en de wachttijd voor het genereren van afbeeldingen zijn gescheiden. `comfyui-mcp` geeft doorgaans snel een prompt-ID terug, dus een MCP-timeout van 10 seconden is voldoende. CairnMark wacht vervolgens tot 300 seconden op de ingediende ComfyUI-prompt, leest de output uit de ComfyUI-history en downloadt de afbeelding.

## Automatisch starten en stoppen

De start- en stopopdrachten zijn optioneel. CairnMark controleert het endpoint wanneer een ingeschakelde ComfyUI-tool wordt aangeroepen:

- **Endpoint online:** ComfyUI wordt beschouwd als extern gestart. CairnMark voert de startopdracht niet uit, claimt het proces niet en stopt het later niet.
- **Endpoint offline, startopdracht opgeslagen:** CairnMark start ComfyUI zonder een ander terminalvenster te openen. Het activiteitslabel van de assistent toont **Starting ComfyUI...**. De MCP-tool-call volgt nadat de API reageert.
- **Looptijd:** een dependency die voor een verzoek is gestart, blijft beschikbaar gedurende alle tool-call-ronden van dat verzoek. Het stopt na de assistent-response of na een fout. Alleen een proces dat door CairnMark voor dat verzoek is gestart, wordt gestopt. Een service die al online was, blijft onaangeroerd.
- **Afsluiten:** een opgeslagen API stop command wordt uitgevoerd voordat CairnMark zijn eigen procesboom beëindigt. Bij een leeg stopveld stuurt CairnMark een interrupt in de stijl van Ctrl+C naar de procesgroep en gebruikt geforceerde beëindiging alleen als fallback.

In het snelmenu van de automatische tool-scope blijft een offline service met een geconfigureerde startopdracht selecteerbaar en toont het de autostart-status. Een offline service zonder startopdracht is niet beschikbaar totdat het endpoint bereikbaar is.

## ComfyUI-subtools kiezen

`comfyui-mcp` stelt veel tools beschikbaar. Het is niet aanbevolen om ze allemaal in te schakelen voor ordinary image generation, omdat elk ingeschakeld schema modelcontext verbruikt en extra acties toevoegt waaruit het model kan kiezen.

Aanbevolen kleine profielen:

| Doel | Schakel deze subtools in | Opmerkingen |
| --- | --- | --- |
| Genereren met een bekend checkpoint | `generate_image` | Kleinste en aanbevolen profiel. CairnMark wacht en voegt het resultaat automatisch toe |
| Geïnstalleerde checkpoints ontdekken | `list_local_models` | Tijdelijk ingeschakeld, daarna uitgeschakeld nadat de exacte bestandsnaam is gekopieerd |
| Handmatig een job of oudere afbeelding inspecteren | `queue`, `get_image` | Niet nodig voor normale, door CairnMark beheerde generatie |
| Generatiestandaardwaarden opslaan | `get_defaults` | Tijdelijk ingeschakeld om checkpoint- en samplingstandaarden te lezen of vast te leggen |
| Een API-workflow bouwen en uitvoeren | `create_workflow`, `enqueue_workflow` | Geavanceerde graph-controle in plaats van de high-level generator |
| Een bestaande workflow gebruiken | `get_workflow`, `enqueue_workflow` | Laadt een workflow en dient het graph in API-formaat in |
| Een gegenereerde workflow opslaan | `save_workflow` | Schrijft naar de workflow-bibliotheek van de ComfyUI-gebruiker en kan dezelfde bestandsnaam overschrijven |
| Image-to-image of referentie-invoer | `upload_image`, `generate_image` | De invoer wordt eerst geüpload en daarna gerefereerd aan de hand van de ComfyUI-bestandsnaam |
| Geïnstalleerde modelbestanden inspecteren | `list_local_models`, `model_metadata` | Metadata-inspectie is duurder. De kandidatenlijst blijft klein |

Destructieve of administratieve tools (modelverwijdering, queue wissen, herstart, installatie van custom nodes, toepassen van een manifest) worden alleen ingeschakeld voor het verzoek dat ze nodig heeft. De exacte argumenten worden gecontroleerd voordat de call wordt toegestaan.

Bij ingeschakelde **Automatic tool scope** kiest de snelle accordeon onder het chatinvoerveld het huidige profiel. Een rode LED markeert een opgenomen subtool, een grijze LED een uitgesloten. De selectie wordt opgeslagen wanneer het bericht wordt verzonden en hersteld na het herladen van de pagina. Alleen op een LED klikken leidt niet tot opslaan.

## Basistests voor text-to-image

Voor deze prompts is alleen `generate_image` nodig.

SD 1.x-test met een exact checkpoint:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="CairnMark chatwerkruimte">

Test met een andere seed:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="CairnMark chatwerkruimte">

SDXL-test, waarbij de placeholder is vervangen door een exacte geïnstalleerde bestandsnaam:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="CairnMark chatwerkruimte">

Een expliciete seed maakt een generatie reproduceerbaar. Met hetzelfde graph, prompt, checkpoint en seed kan ComfyUI zijn gecachte nodes hergebruiken. Een executietijd in de terminal van ongeveer `0.01 seconds` is daarom een succesvol gecachete resultaat en geen fout. Een gewijzigde seed levert een nieuwe run op.

## Modellen opsommen zonder de response te laten overlopen

Voor deze prompts is alleen `list_local_models` nodig, tijdelijk ingeschakeld.

SDXL-kandidaten:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="CairnMark chatwerkruimte">

SD 1.x-kandidaten:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="CairnMark chatwerkruimte">

Gegroepeerde kandidaten:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="CairnMark chatwerkruimte">

`list_local_models` geeft voornamelijk bestandsnamen en modelcategorieën terug. Een uit een bestandsnaam afgeleide architectuur is slechts een waarschijnlijke classificatie. Voor een kleine set kandidaten wordt `model_metadata` tijdelijk ingeschakeld en controleert de assistent niet meer dan vijf exacte bestandsnamen.

## Standaardwaarden en herbruikbare workflows

`get_defaults` wordt tijdelijk ingeschakeld om een vaak gebruikt checkpoint op te slaan:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="CairnMark chatwerkruimte">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="CairnMark chatwerkruimte">


Expliciete waarden in een latere `generate_image`-call overschrijven de opgeslagen standaardwaarden.

Een gegenereerde API-workflow vereist `create_workflow` en `enqueue_workflow`:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Een opgeslagen workflow vereist `get_workflow` en `enqueue_workflow`:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Workflowtools bieden controle op node-niveau. Voor ordinary text-to-image-verzoeken heeft `generate_image` een kleinere en betrouwbaardere call-reeks.

## Resultaatweergave en lokale bestanden

Nadat `generate_image` de prompt-ID heeft teruggegeven, voltooit CairnMark de overige stappen zonder dat het model pollt of een bestandsnaam raadt:

1. Het wacht op het bijbehorende history-record van ComfyUI.
2. Het leest de eerste gegenereerde afbeeldingsreferentie.
3. Het haalt de oorspronkelijke afbeeldingsbytes op bij ComfyUI.
4. Het slaat ze op zonder scaling of re-encoding als preview-kopie in de map `instance/preview`.

Het assistent-luchtballonnetje toont de preview met de knoppen voor grotere preview, reverse image search en download. De oorspronkelijke ComfyUI-output blijft in de eigen outputmap. De chat verwijst naar de preview-kopie, zodat opgeslagen en geïmporteerde gesprekken hun lokale mediakoppeling behouden.

## Probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| Service is grijs en niet beschikbaar | Er is geen startopdracht opgeslagen en het geconfigureerde endpoint is offline. ComfyUI wordt handmatig gestart, of er wordt een absoluut pad naar de startopdracht opgeslagen. |
| **Starting ComfyUI...** blijft zichtbaar | ComfyUI heeft niet binnen de starttijd gereageerd. De terminal toont fouten bij het opstarten of bij custom nodes. Endpoint en poort worden gecontroleerd. |
| Prompt uitgevoerd in 0.01 seconden | De history wordt geïnspecteerd voordat dit als een fout wordt beschouwd. Met dezelfde vaste seed en workflow kunnen alle nodes gecacht zijn, waarna de eerdere output direct terugkomt. |
| De assistent dient dezelfde generatie herhaaldelijk in | Er is alleen `generate_image` ingeschakeld voor basisgeneratie en CairnMark wordt herstart. |
| Checkpoint niet gevonden | Er wordt de exacte relatieve bestandsnaam gebruikt die door `list_local_models` is gerapporteerd, inclusief submappen en de extensie `.safetensors`. |
| Er verschijnt geen afbeelding | De ComfyUI-history moet een afbeeldingsoutput bevatten die kan worden opgehaald. De output moet PNG, JPEG, WebP of GIF zijn. |
| Groot toolcontext | Discovery-, queue-, workflow-, modelbeheer- en diagnostische tools worden na gebruik uitgeschakeld. De snelle selectie voor de automatische scope bevat alleen de tools die de volgende prompt vereist. |
| De guidance verwijst naar een andere service | **Tool guidance template** gebruikt algemene formulering en behoudt `{tools}`. Zie het voorbeeld hieronder. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

Zie **[MCP tool handling](./mcp-tools.md)** voor globale toolschakelaars, executielimieten en het gedrag van de automatische scope.