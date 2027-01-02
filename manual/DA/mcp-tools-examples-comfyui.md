# Indstillinger og brug af ComfyUI MCP

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark opretter forbindelse til en eksisterende ComfyUI-installation via tjenesten `comfyui-mcp`. Installationen af ComfyUI, modeller, custom nodes og MCP-pakken hører ikke under denne vejledning og fuldføres, inden CairnMark konfigureres.

ComfyUI stiller sin lokale API til rådighed, normalt på `http://127.0.0.1:8188`. CairnMark bruger dette endpoint til sundhedstjek, sporning af genereringer og hentning af billeder.

> **Lokal adgang:** Et lokalt ComfyUI-endpoint forbliver bundet til localhost, medmindre godkendelse og sikker fjernadgang konfigureres bevidst. Et fjernendpoint modtager prompts, workflows, uploadede input og genererede medier.

## Tjenesteindstillinger på applicationsniveau

**Home → MCP settings** viser tjenesten `comfyui` med disse værdier på applicationsniveau:

| Felt | Værdi |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | Den eksisterende kommando, der starter `comfyui-mcp`, typisk `npx` |
| Args | De eksisterende argumenter for `comfyui-mcp`, typisk `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` er tilstrækkeligt til almindelige MCP-kald |

ComfyUI-opsætningspanelet indeholder disse felter:

| Opsætningsfelt | Eksempel | Formål |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | API-adresse, der bruges til sundheds-, kø-, historik- og mediaanmodninger |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Valgfri kommando, der starter ComfyUI, når API'et er offline på tidspunktet for værktjdkaldet |
| API stop command | Tom | Valgfrit stopscript. Et tomt felt er gyldigt |
| Test access | Knap | Kontrollerer, at endpointet kan nås, uden at der genereres medier |

Start- og stopkommandoer bruger absolute stier. Både foranske skråstreg og Windows-backslash accepteres.

MCP-timeoutet og ventetiden på billedgenerering er separate. `comfyui-mcp` returnerer normalt hurtigt et prompt-ID, så en MCP-timeout på 10 sekunder er tilstrækkelig. CairnMark venter herefter i op til 300 sekunder på den indsendte ComfyUI-prompt, læser sit output fra ComfyUI-historikken og downloader billedet.

## Automatisk start og stop

Start- og stopkommandoer er valgfrie. CairnMark kontrollerer endpointet, når et aktiveret ComfyUI-værktøj kaldes:

- **Endpoint online:** ComfyUI behandles som startet eksternt. CairnMark kører ikke startkommandoen, påtager sig ikke processen og stopper den ikke senere.
- **Endpoint offline, startkommando gemt:** CairnMark starter ComfyUI uden at åbne et andet terminalvindue. Assistentaktivitetsmærket viser **Starting ComfyUI...**. MCP-værktjdkaldet følger efter, at API'et svarer.
- **Levetid:** En afhængighed, der startes for en anmodning, forbliver tilgængelig på tværs af alle værktjdkaldsrunder i den pågældende anmodning. Den stoppes efter assistentsvaret eller efter en fejl. Kun en proces, som CairnMark har startet for den pågældende anmodning, stoppes. En tjeneste, der allerede var online, forbliver urørt.
- **Afslutning:** En gemt API stop-kommando køres, inden CairnMark afslutter sin egen procestræ. Med et tomt stopfelt sender CairnMark et afbrydelse af typen Ctrl+C til procesgruppen og bruger tvungen afslutning kun som fallback.

I quick-menuen for automatisk værktøjsområde forbliver en offline tjeneste med en konfigureret startkommando valgbar, og den viser autostart-tilstanden. En offline tjeneste uden en startkommando er utilgængelig, indtil dens endpoint kan nås.

## Valg af ComfyUI-underværktøjer

`comfyui-mcp` stiller mange værktøjer til rådighed. Det anbefales ikke at aktivere dem alle til almindelig billedgenerering, fordi hvert aktiveret skema forbruger modelkontekst og tilføjer mulige handlinger, som modellen kan vælge mellem.

Anbefalede små profiler:

| Mål | Aktiver disse underværktøjer | Bemærkninger |
| --- | --- | --- |
| Generer med et kendt checkpoint | `generate_image` | Mindste og anbefalede profil. CairnMark venter og vedhæfter resultatet automatisk |
| Find installerede checkpoints | `list_local_models` | Aktiveres midlertidigt og deaktiveres efter kopiering af det præcise filnavn |
| Manuelt undersøg et job eller et ældre billede | `queue`, `get_image` | Ikke nødvendigt til normal generering styret af CairnMark |
| Gem standardindstillinger for generering | `get_defaults` | Aktiveres midlertidigt for at læse eller gemme standardindstillinger for checkpoint og sampling |
| Opbyg og kør et API-workflow | `create_workflow`, `enqueue_workflow` | Avanceret grafkontrol i stedet for den high-level-generator |
| Brug et eksisterende workflow | `get_workflow`, `enqueue_workflow` | Indlæser et workflow og indsender dets graf i API-format |
| Gem et genereret workflow | `save_workflow` | Skriver til ComfyUI's workflow-bibliotek for brugere og kan overskrive det samme filnavn |
| Image-to-image eller referenceinput | `upload_image`, `generate_image` | Inputtet uploades først og refereres herefter via sit ComfyUI-filnavn |
| Undersøg installerede modelfiler | `list_local_models`, `model_metadata` | Metadataundersøgelse er dyrere. Kandidatlisten holdes lille |

Destruktive eller administratorværktøjer (fjernelse af modeller, tømning af kø, genstart, installation af custom nodes, anvendelse af manifest) aktiveres kun til den anmodning, der har brug for dem. De præcise argumenter gennemgås, inden kaldet tillades.

Med **Automatic tool scope** aktiveret vælger quick-accordionen under chat-input den aktuelle profil. En rød LED markerer et medtaget underværktøj, en grå LED et udelukket. Valget gemmes, når beskeden sendes, og genindlæses efter en sidegenindlæsning. Et klik alene på en LED gemmer ikke valget.

## Grundlæggende text-to-image-tests

Disse prompts kræver kun `generate_image`.

SD 1.x-test med et præcist checkpoint:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="CairnMark chat-arbejdsområde">

Test med andet seed:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="CairnMark chat-arbejdsområde">

SDXL-test, hvor pladsholderen er erstattet af et præcist installeret filnavn:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="CairnMark chat-arbejdsområde">

Et eksplicit seed gør en generering reproducerbar. Samme graf, prompt, checkpoint og seed lader ComfyUI genbruge sine cachede noder. En executionstid i terminalen på omkring `0,01 sekunder` er derfor et velfuldt cachede resultat og ikke en fejl. Et ændret seed giver en ny kørsel.

## Opstilling af modeller uden at overbelaste svaret

Disse prompts kræver kun `list_local_models`, aktiveret midlertidigt.

SDXL-kandidater:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="CairnMark chat-arbejdsområde">

SD 1.x-kandidater:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="CairnMark chat-arbejdsområde">

Kandidater i grupper:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="CairnMark chat-arbejdsområde">

`list_local_models` returnerer primært filnavne og modelkategorier. En arkitektur, der udledes fra et filnavn, er kun en sandsynlig klassificering. Til en lille kandidatmængde aktiveres `model_metadata` midlertidigt, og assistenten verificerer op til fem præcise filnavne.

## Standardindstillinger og genbrugelige workflows

`get_defaults` aktiveres midlertidigt for at gemme et ofte brugt checkpoint:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="CairnMark chat-arbejdsområde">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="CairnMark chat-arbejdsområde">


Eksplicitte værdier i et senere `generate_image`-kald tilsidesætter de gemte standardindstillinger.

Et genereret API-workflow kræver `create_workflow` og `enqueue_workflow`:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Et gemt workflow kræver `get_workflow` og `enqueue_workflow`:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Workflow-værktøjer giver kontrol på nodeniveau. Til almindelige text-to-image-anmodninger har `generate_image` en mindre og mere pålidelig kaldsekvens.

## Visning af resultatet og lokale filer

Efter at `generate_image` har returneret sit prompt-ID fuldfører CairnMark de resterende trin uden at modellen poller eller gætter på et filnavn:

1. Den venter på det matchende post i ComfyUI-historikken.
2. Den læser den første genererede billedreference.
3. Den henter de originale billedbytes fra ComfyUI.
4. Den gemmer dem uden at ændre størrelse eller omkode som en forhåndsvisningskopi i mappen `instance/preview`.

Assistentboblen viser forhåndsvisningen med kontrollerne larger-preview, reverse-image-search og download. Det originale ComfyUI-output forbliver i sin egen output-mappe. Chatten refererer til forhåndsvisningskopien, så gemte og importerede samtaler bevarer deres lokale medietilknytning.

## Fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| Tjenesten er grå og utilgængelig | Der er ikke gemt en startkommando, og det konfigurerede endpoint er offline. ComfyUI startes manuelt, eller der gemmes en absolut sti til startkommandoen. |
| **Starting ComfyUI...** forbliver synligt | ComfyUI svarede ikke inden for opstartsperioden. Terminalen viser fejl ved opstart eller custom nodes. Endpoint og port bliver kontrolleret. |
| Prompten blev udført på 0,01 sekunder | Historikken gennemgås, inden den behandles som en fejl. Med det samme faste seed og workflow kan alle noder være cachede, og det tidligere output returneres omgående. |
| Assistenten indsender den samme generering igen og igen | Kun `generate_image` er aktiveret til grundlæggende generering, og CairnMark genstartes. |
| Checkpointet blev ikke fundet | Der bruges det præcise relative filnavn, som `list_local_models` rapporterede, herunder undermapper og filtypen `.safetensors`. |
| Der vises ikke noget billede | ComfyUI-historikken skal indeholde et billedoutput, der kan hentes. Outputtet skal være PNG, JPEG, WebP eller GIF. |
| Stor værktøjskontekst | Opdagelses-, kø-, workflow-, modelhåndterings- og diagnoseværktøjer slås fra efter brug. Den hurtige selection for automatisk omfang indeholder kun de værktøjer, som den næste prompt kræver. |
| Vejledningen nævner en anden tjeneste | **Tool guidance template** bruger generisk formulering og beholder `{tools}.` Se eksemplet nedenfor. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

Der henvises til **[MCP tool handling](./mcp-tools.md)** for globale værktøjsswitches, eksekveringsgrænser og adfærd for automatisk omfang.