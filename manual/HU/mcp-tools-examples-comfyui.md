# ComfyUI MCP beállítások és használat

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="34"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <ins>**HUN**</ins> |

---

Ez az útmutató a CairnMarkot kapcsolja össze egy meglévő ComfyUI-telepítéssel a
`comfyui-mcp` szolgáltatáson keresztül. Nem tárgyalja a ComfyUI, a modellek, az
egyedi csomópontok (custom nodes) vagy az MCP csomag telepítését. Végezze el
ezeket a lépéseket a CairnMark konfigurálása előtt.

A ComfyUI adja ki a helyi API-t, általában a
`http://127.0.0.1:8188` címen. A CairnMark ezt a végpontot használja
állapotellenőrzéshez, generálás-követéshez és képkinyeréshez.

> **Helyi hozzáférés:** Tartsa a helyi ComfyUI végpontot a localhosthoz kötve,
> hacsak nem konfigurálta szándékosan a hitelesítést és a biztonságos távoli
> hozzáférést. Egy távoli végpont promptokat, munkafolyamatokat, feltöltött
> bemeneteket és generált médiafájlokat kap.

## Alkalmazásszintű szolgáltatásbeállítások

Nyissa meg a **Home → MCP settings** menüpontot, válassza ki a `comfyui`
szolgáltatást, és ellenőrizze az alkalmazásszintű értékeit:

| Mező | Érték |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | A meglévő parancs, amely elindítja a `comfyui-mcp`-t, általában `npx` |
| Args | A meglévő argumentumok a `comfyui-mcp` számára, általában `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` elegendő a szokásos MCP hívásokhoz |

A ComfyUI beállítási panel a következő mezőket tartalmazza:

| Beállítási mező | Példa | Cél |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | API az állapot, a sor (queue), az előzmények (history) és a média kéréseihez |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Opcionális parancs, amelyet akkor használ, amikor az API offline az eszközhívás időpontjában |
| API stop command | Üres | Opcionális leállító szkript; az üres mező érvényes |
| Test access | Válassza ki a gombot | A `<endpoint>/system_stats` ellenőrzése média generálása nélkül |

Használjon abszolút útvonalat elindító vagy leállító parancsnál. A perjelek és a
Windows-i fordított perjelek egyaránt elfogadottak a mentett beállítási mezőben.

Az MCP időkorlátja és a képgenerálás várakozása külön dolog. A `comfyui-mcp`
általában gyorsan visszatér egy prompt ID-val, így egy 10 másodperces MCP
időkorlát elegendő. A CairnMark ezután legfeljebb 300 másodpercen keresztül vár
a beküldött ComfyUI promptra, beolvassa annak kimenetét a `/history` végpontból,
és letölti a képet a `/view` végponton keresztül.

## Automatikus indítás és leállítás

Az indító és leállító parancsok opcionálisak. A CairnMark akkor ellenőrzi a
végpontot, amikor egy engedélyezett ComfyUI eszköz ténylegesen le van hívva:

1. Ha a végpont már online, a CairnMark feltételezi, hogy a ComfyUI-t kívülről
   indították. Nem futtatja el az indító parancsot, nem vállalta át annak
   folyamatát, és később sem állítja le.
2. Ha a végpont offline, és van mentett API start command, a CairnMark azt
   indítja el egy másik terminálablak megnyitása nélkül, és a **Starting
   ComfyUI...** felirat jelenik meg a asszisztens aktivitás-jelzőjében.
3. A CairnMark megvárja a `/system_stats` választ, mielőtt az MCP eszközhívást
   végrehajtja.
4. A kéréshez indított függőség elérhető marad minden eszközhívési körben abba a
   kérésben, majd leáll az asszisztens válaszát követően, vagy egy hiba esetén.
5. Csak a CairnMark által adott kéréshez indított folyamat jelölhető ki erre az
   automatikus leállításra. Egy már online szolgáltatást érintetlenül hagy.
6. Ha van mentett API stop command, a CairnMark lefuttatja azt, mielőtt
   megszünteti a saját folyamatfáját. Ha a stop mező üres, Ctrl+C-szerű
   megszakítást küld a folyamatcsoportnak, és a kényszerű befejezést csak
   tartalék megoldásként használja.

Az automatikus-eszközhatókör (Automatic tool scope) gyorstervében egy offline
szolgáltatás, amelyhez indító parancs van rendelve, kiválasztható marad, és az
auto-start vizuális állapotot használja. Egy indító parancs nélküli offline
szolgáltatás nem érhető el, amíg a végpontja el nem érhető.

## ComfyUI aleszközök kiválasztása

A `comfyui-mcp` számos eszközt nyújt. Ne engedélyezze az összeset szokásos
képgeneráláshoz. Minden engedélyezett sémát consumptiont jelent a modell
kontextusból, és több lehetséges műveletet ad a modell választási lehetőségeihez.

Ajánlott kis profilok:

| Cél | Ezeket az aleszközöket engedélyezze | Megjegyzések |
| --- | --- | --- |
| Generálás ismert checkpointtal | `generate_image` | Legkisebb és ajánlott profil; a CairnMark vár, és automatikusan csatolja az eredményt |
| Telepített checkpointok felfedezése | `list_local_models` | Engedélyezze ideiglenesen, majd tiltsa le a pontos fájlnév átmásolása után |
| Feladat vagy régebbi kép kézi ellenőrzése | `queue`, `get_image` | Nem szükséges a normális, CairnMark által kezelt generáláshoz |
| Generálási alapértékek mentése | `get_defaults` | Engedélyezze ideiglenesen a checkpoint és a mintavételi alapértékek olvasásához vagy mentéséhez |
| API munkafolyamat építése és futtatása | `create_workflow`, `enqueue_workflow` | Fejlett gráfszintű vezérlés a magas szintű generátor helyett |
| Meglévő munkafolyamat használata | `get_workflow`, `enqueue_workflow` | Betölt egy munkafolyamatot, és beküldi az API-formátumú gráfját |
| Generált munkafolyamat tárolása | `save_workflow` | A ComfyUI felhasználói munkafolyamat-tárába ír, és felülírhatja azonos fájlnévű elemet |
| Image-to-image vagy hivatkozási bemenet | `upload_image`, `generate_image` | Töltse fel előbb a bemenetet, majd hivatkozzon a ComfyUI-fájlnévre |
| Telepített modellfájlok ellenőrzése | `list_local_models`, `model_metadata` | A metaadatok ellenőrzése drágább; tartsa kicsinek a jelöltlistát |

A pusztító vagy adminisztratív eszközöket, például a modell eltávolítását, a sor
ürítését, az újraindítást, az egyedi csomópontok telepítését és a manifest
alkalmazását csak arra a kérésre engedélyezze, amelyben szükség van rájuk. Nézze
át a pontos argumentumokat a hívás engedélyezése előtt.

Amikor az **Automatic tool scope** engedélyezve van, használja a chatbevitel
alatti gyorstollót (quick accordion), és csak az aktuális profilt válassza ki.
A piros LED azt jelenti, hogy egy aleszköz be van kapcsolva; a szürke LED azt,
hogy ki van kapcsolva. Az aktuális gyors kiválasztás az üzenet elküldésekor
mentődik a `instance/tools.db` fájlba, nem pedig egy LED megnyomásakor, és az
oldal újratöltése után visszaáll.

## Alapvető szövegből képbe generálási tesztek

Ezekhez a promptokhoz csak a `generate_image` eszközt engedélyezze.

SD 1.x teszt pontos checkpointtal:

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

SDXL teszt, ahol a helyőrzőt (placeholder) pontosan telepített fájlnévvel
helyettesíti:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="CairnMark chat workspace">

A explicit seed ismétlődővé (reprodukálhatóvá) teszi a generálást. Ha ugyanazt a
gráfot, promptot, checkpointot és seedet küldi be újra, a ComfyUI újra tudja
használni a gyorsítótárazott csomópontjait. Ezért a `0.01 seconds` körüli
futásidő lehet sikeres, gyorsítótárazott eredmény is, nem hiba. Friss futás
tesztelésekor változtassa meg a seedet.

## Modellek listázása a válasz elárasztása nélkül

Ideiglenesen csak a `list_local_models` eszközt engedélyezze.

SDXL jelöltek:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="CairnMark chat workspace">

SD 1.x jelöltek:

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

A `list_local_models` elsősorban fájneveket és modellkategóriákat ad vissza. Egy
fájlnévből következtetett architektúra csak valószínű besorolás. Kicsi
jelöltkészlet esetén engedélyezze ideiglenesen a `model_metadata` eszközt, és
kérje meg az asszisztenst, hogy legfeljebb öt pontos fájnevet ellenőrizzen.

## Alapértékek és újrahasznosítható munkafolyamatok

Engedélyezze ideiglenesen a `get_defaults` eszközt, hogy mentse egy gyakran
használt checkpointot:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="CairnMark chat workspace">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="CairnMark chat workspace">


A későbbi `generate_image` hívásban megadott explicit értékek felülírják a
mentett alapértékeket.

Generált API munkafolyamathoz engedélyezze a `create_workflow` és
`enqueue_workflow` eszközt:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Mentett munkafolyamathoz engedélyezze a `get_workflow` és `enqueue_workflow`
eszközt:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Használjon munkafolyamat-eszközöket, ha csomópont szintű vezérlés szükséges.
Szokásos szövegből képbe kéréseknél a `generate_image` kisebb és
megbízhatóbb hívási sorrenddel dolgozik.

## Eredmény megjelenítése és helyi fájlok

Miután a `generate_image` visszatér a prompt ID-val, a CairnMark a további
lépéseket anélkül intézi, hogy a modellt kérné arra, hogy ellenőrizzen vagy
tippeljen egy fájlnévet:

1. megvárja a hozzá tartozó `/history/<prompt_id>` bejegyzést;
2. beolvassa az első generált kép hivatkozását;
3. lekéri az eredeti bájtokat a ComfyUI `/view` végpontján keresztül; és
4. átmásolja ezeket a bájtokat átméretezés vagy újramérnökdölés nélkül a
   CairnMark `instance/preview` könyvtárába.

Az asszisztens buborék a meglévő nagyobb előnézet, fordított képkeresés és
letöltés vezérlőkkel együtt jeleníti meg az előnézetet. Az eredeti ComfyUI
kimenet a saját kimeneti könyvtárában marad. A CairnMark előnézeti másolatát a
chat hivatkozza, így a mentett és importált beszélgetések megőrizhetik a helyi
médiakapcsolatukat.

## Hibaelhárítás

- **A szolgáltatás szürke és nem érhető el:** nincs mentett indító parancs, és a
  konfigurált végpont offline. Indítsa el a ComfyUI-t kézzel, vagy mentsen egy
  abszolút útvonalat az indító parancshoz.
- **A „Starting ComfyUI...” felirat marad látható:** a ComfyUI nem adta ki a
  `/system_stats` végpontot az indítási időablakon belül. Ellenőrizze a
  terminálját indítási vagy egyedi csomópont-hibák esetén, és ellenőrizze a
  végpontot és a portot.
- **A prompt 0.01 másodperc alatt futott le:** vizsgálja meg az előzményeket,
  mielőtt hibának tekintené. Ugyanazzal a rögzített seeddel és
  munkafolyamattal minden csomópont gyorsítótárazott lehet, és az előző
  kimenet azonnal visszaadható.
- **Az asszisztens ugyanazt a generálást ismételi:** az alapvető generáláshoz
  csak a `generate_image` eszközt engedélyezze, és indítsa újra a CairnMarkot,
  hogy az automatikus előzmény- és képkinyerési logika aktív legyen.
- **A checkpoint nem található:** másolja be a `list_local_models` által
  megadott pontos relatív fájnevet, a almappákkal és a `.safetensors`
  kiterjesztéssel együtt.
- **Nem jelenik meg kép:** győződjön meg róla, hogy a ComfyUI history
  tartalma tartalmaz képkimenetet, hogy a `/view` le tudja kérni azt, és hogy a
  kimenet PNG, JPEG, WebP vagy GIF.
- **Nagy eszközkontextus:** kapcsolja ki használat után a felfedező, sorkezelési
  (queue), munkafolyamat-, modellkezelési és diagnosztikai eszközöket. A gyors
  automatikus-hatókör kiválasztásának csak a következő prompthoz szükséges
  eszközöket kell tartalmaznia.
- **Az útmutató másik szolgáltatást említ:** szerkessze a **Tool guidance
  template**-et, hogy általános megfogalmazást használjon, és megtartsa a
  `{tools}` beillesztést, például:

  ```text
  MCP tool access is enabled. Use only the tools listed below:
  {tools}
  ```

Az globális eszközkapcsolókról, a futtatási korlátról és az
automatikus-hatókör viselkedéséről a **[MCP tool handling](./mcp-tools.md)**
oldalon talál further information.