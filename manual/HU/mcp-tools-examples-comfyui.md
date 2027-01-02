# ComfyUI MCP beállítások és használat

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

A CairnMark a `comfyui-mcp` MCP-szerven keresztül kapcsolódik meglévő ComfyUI-telepítéshez. A ComfyUI, a modellek, az egyedi csomópontok (custom node) és az MCP csomag telepítése nem tartozik jelen útmutató hatályára, és a CairnMark konfigurálása előtt fejeződik be.

A ComfyUI a helyi API-ját, általában a `http://127.0.0.1:8188` címen teszi elérhetővé. A CairnMark ezt a végpontot használja állapotellenőrzéshez, generáláskövetéshez és képkinyeréshez.

> **Helyi hozzáférés:** A helyi ComfyUI-végpont a localhosthoz kötve marad, hacsak nem konfigurálják tudatosan a hitelesítést és a biztonságos távoli hozzáférést. A távoli végpont promptokat, munkafolyamatokat, feltöltött bemeneteket és generált médiafájlokat kap.

## Alkalmazásszintű MCP-szabályok

A **Home → MCP settings** menüpont a `comfyui` MCP-szinteket az alábbi alkalmazásszintű értékekkel listázza:

| Mező | Érték |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | A meglévő parancs, amely elindítja a `comfyui-mcp`-t, jellemzően `npx` |
| Args | A `comfyui-mcp` meglévő argumentumai, jellemzően `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` elegendő a mindennapi MCP-hívásokhoz |

A ComfyUI beállítási panel a következő mezőket tartalmazza:

| Beállítási mező | Példa | Cél |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | API-cím, amelyet állapot-, sor-, előzmény- és médiakérelmekhez használnak |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Opcionális parancs, amely elindítja a ComfyUI-t, ha az API az eszközhivás idején offline |
| API stop command | Üres | Opcionális leállító szkript. Az üres mező érvényes |
| Test access | Button | Ellenőrzi, hogy a végpont elérhető-e, média generálása nélkül |

A start és stop parancsok abszolút útvonalakat használnak. A perjes és a Windows-os fordított perjel egyaránt elfogadott.

Az MCP-időtúllépés és a képgenerálás várakoztatása egymástól független. A `comfyui-mcp` általában gyorsan prompt-azonosítót ad vissza, így egy 10 másodperces MCP-időtúllépés elegendő. A CairnMark ezután legfeljebb 300 másodpercet vár a beküldött ComfyUI-promptra, beolvassa annak kimenetét a ComfyUI előzményeiből, majd letölti a képet.

## Automatikus indítás és leállítás

A start és stop parancsok opcionálisak. A CairnMark ellenőrzi a végpontot, ha egy engedélyezett ComfyUI-eszköz van hívva:

- **Végpont online:** A ComfyUI-t külsőleg elindítottnak tekinti. A CairnMark nem futtatja a start parancsot, nem veszi birtokba a folyamatot, és később sem állítja le azt.
- **Végpont offline, mentett start command:** A CairnMark elindítja a ComfyUI-t anélkül, hogy új terminálablakot nyitana meg. Az asszisztens tevékenységcímke a **Starting ComfyUI...** feliratot mutatja. Az MCP-eszköshívás az API válaszának megjelenése után következik.
- **Élettartam:** egy kéréshez indított függőség az adott kérés összes eszköshívési körében elérhető marad. Az asszisztens válaszának vagy egy hibának bekövetkeztekor áll le. Csak azt a folyamatot állítja le, amelyet a CairnMark indított az adott kéréshez. Az már online lévő service érintetlen marad.
- **Leállítás:** a mentett API stop command a CairnMark saját folyamatfájának befejezése előtt fut le. Üres stop mező esetén a CairnMark Ctrl+C-szerű megszakítást küld a folyamatcsoportnak, a kényszerű befejezést csak tartalék megoldásként használja.

Az automatic-tool-scope gyorstervben az offline service, amelyhez start command van rendelve, kiválasztható marad, és megjeleníti az automatikus indítás állapotát. A start command nélküli offline service addig nem érhető el, amíg a végpontja el nem érhető.

## ComfyUI-al-eszközök kiválasztása

A `comfyui-mcp` számos eszközt tesz elérhetővé. Az összes engedélyezése szokványos képgeneráláshoz nem ajánlott, mert minden engedélyezett sémát consumption-t jelent a modell kontextusából, és a modell választási lehetőségeit is növeli.

Ajánlott kis profilok:

| Cél | Ezeket az al-eszközöket engedélyezni | Megjegyzések |
| --- | --- | --- |
| Generálás ismert checkpointtal | `generate_image` | Legkisebb és ajánlott profil. A CairnMark vár, majd automatikusan csatolja az eredményt |
| Telepített checkpointok felfedezése | `list_local_models` | Ideiglenesen engedélyezve, majd a pontos fájlnév átmásolása után letiltva |
| Feladat vagy régebbi kép kézi áttekintése | `queue`, `get_image` | A CairnMark által kezelt szokványos generáláshoz nem szükséges |
| Generálási alapértékek mentése | `get_defaults` | Ideiglenesen engedélyezve, hogy a checkpoint- és mintavételi alapértékeket be lehessen olvasni vagy el lehessen menteni |
| API-munkafolyamat létrehozása és futtatása | `create_workflow`, `enqueue_workflow` | Fejlett gráfszintű vezérlés a magasabb szintű generátor helyett |
| Meglévő munkafolyamat használata | `get_workflow`, `enqueue_workflow` | Betölt egy munkafolyamatot, majd beküldi annak API-formátumú gráfját |
| Generált munkafolyamat tárolása | `save_workflow` | A ComfyUI felhasználói munkafolyamat-tárába ír, és felülírhatja az azonos fájlnévű fájlt |
| Képből kép vagy hivatkozási bemenet | `upload_image`, `generate_image` | A bemenetet előbb feltöltik, majd a ComfyUI-fájlnév hivatkozik rá |
| Telepített modellfájlok áttekintése | `list_local_models`, `model_metadata` | A metaadat-ellenőrzés drágább. A jelöltlista kicsi marad |

A destruktív vagy adminisztratív eszközök (modell törlése, sor ürítése, újraindítás, egyedi csomópont telepítése, manifest alkalmazása) csak az adott kérésre engedélyezendők, amelyek szükséglik őket. A pontos argumentumokat a hívás engedélyezése előtt át kell vizsgálni.

Az **Automatic tool scope** bekapcsolása esetén a chatbevitel alatti gyors accordionban lehet kiválasztani az aktuális profilt. A piros LED a belefoglalt al-eszközt, a szürke LED a kizártat jelöli. A kiválasztás az üzenet elküldésekor mentődik el, és oldaltöltés után áll vissza. Egy LEDre kattintás önmagában nem ment.

## Alapvető szövegből képbe generálási tesztek

Ezekhez a promptokhoz csak a `generate_image` szükséges.

SD 1.x-es teszt pontos checkpointtal:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="CairnMark chat workspace">

Különböző seeddel végzett teszt:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="CairnMark chat workspace">

SDXL-es teszt, ahol a helyőrzőt pontosan telepített fájlnév váltja fel:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="CairnMark chat workspace">

Az explicit seed ismétlődővé teszi a generálást. Ugyanaz a gráf, prompt, checkpoint és seed lehetővé teszi a ComfyUI számára, hogy újra felhasználja gyorsítótárazott csomópontjait. Ezért a `0.01 seconds` körüli terminálfutási idő sikeres gyorsítótárazott eredmény, nem pedig hiba. A megváltozott seed új futást eredményez.

## Modellek listázása a válasz elárasztása nélkül

Ezekhez a promptokhoz csak a `list_local_models` szükséges, ideiglenesen engedélyezve.

SDXL-jelöltek:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="CairnMark chat workspace">

SD 1.x-jelöltek:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="CairnMark chat workspace">

Csoportosított jelöltek:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="CairnMark chat workspace">

Az `list_local_models` elsősorban fájneveket és modellkategóriákat ad vissza. A fájlnévből következtetett architektúra csak valószínű besorolás. Kicsi jelöltkészlet esetén a `model_metadata` ideiglenesen engedélyezve van, és az asszisztens legfeljebb öt pontos fájnevet ellenőriz.

## Alapértékek és újra felhasználható munkafolyamatok

A `get_defaults` ideiglenesen engedélyezett, hogy gyakran használt checkpointot lehessen menteni:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="CairnMark chat workspace">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="CairnMark chat workspace">


A későbbi `generate_image`-hívásban megadott explicit értékek felülírják a mentett alapértékeket.

Egy generált API-munkafolyamathoz a `create_workflow` és `enqueue_workflow` szükséges:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Egy mentett munkafolyamathoz a `get_workflow` és `enqueue_workflow` szükséges:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

A munkafolyamat-eszközök csomópontszintű vezérlést szolgálnak. Szokványos szövegből képbe generálási kéréseknél a `generate_image` kisebb és megbízhatóbb hívási sorrenddel rendelkezik.

## Eredmény megjelenítése és helyi fájlok

Miután a `generate_image` visszaadja a prompt-azonosítót, a CairnMark a fennmaradó lépéseket anélkül fejezi be, hogy a modell pollolná vagy tippelné a fájlnévét:

1. Megvárja a hozzáillő ComfyUI-előzmény-bejegyzést.
2. Beolvassa az első generált kép hivatkozását.
3. Lekéri az eredeti kép bájait a ComfyUI-tól.
4. Átméretezés vagy újramentés nélkül, előzménymásolatként tárolja az `instance/preview` mappában.

Az asszisztens-buborék nagyobb előzmény, fordított képkeresés és letöltés vezérlőkkel jeleníti meg az előzményt. Az eredeti ComfyUI-kimenet a saját kimeneti könyvtárában marad. A chat az előzménymásoltra hivatkozik, így a mentett és importált beszélgetések megőrzik helyi média-hozzátartozásukat.

## Hibaelhárítás

| Probléma | Ok és megoldás |
| --- | --- |
| A service szürke és nem érhető el | Nincs mentett start command, és a konfigurált végpont offline. A ComfyUI-t manuálisan indítják el, vagy mentenek egy abszolút útvonalat a start-command mezőbe. |
| A **Starting ComfyUI...** felirat marad látható | A ComfyUI nem válaszolt az indítási időkereten belül. A terminál elindítási vagy egyedi csomópont-hibákat mutat. A végpont és a port ellenőrzésre kerül. |
| A prompt 0,01 másodperc alatt futott le | Az előzményt ellenőrzik, mielőtt hibának minősítenék. Ugyanazzal a rögzített seeddel és munkafolyamattal minden csomópont gyorsítótárazott lehet, és az előző kimenet azonnal visszaérkezik. |
| Az asszisztens ugyanazt a generálást ismételten beküldi | Csak a `generate_image` engedélyezve van alapgeneráláshoz, és a CairnMark újraindul. |
| A checkpoint nem található | A `list_local_models` által megadott pontos relatív fájlnév használatra, almappákkal és a `.safetensors` kiterjesztéssel együtt. |
| Nem jelenik meg kép | A ComfyUI előzményében olyan képkimenetnek kell lennie, amely lekérdezhető. A kimenet PNG, JPEG, WebP vagy GIF formátumú legyen. |
| Nagy eszközkontextus | A felfedező, sor, munkafolyamat, modellkezelő és diagnosztikai eszközök használat után ki vannak kapcsolva. A gyors automatikus-hatókör-kiválasztás csak a következő prompt által igényelt eszközöket tartalmazza. |
| Az útmutató másik service-ről említ | A **Tool guidance template** általános megfogalmazást használ, és megtartja a `{tools}` helyőrzőt. Lásd a lenti példát. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

A globális eszközkapcsolókról, a futtatási korlátozásokról és az automatikus-hatókör viselkedéséről a **[MCP tool handling](./mcp-tools.md)** leírásban olvasható.