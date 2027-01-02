<a id="comfyui-mcp-settings-and-usage"></a>
# ComfyUI MCP-asetukset ja käyttö

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="./mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="34"></a> | <a href="../DA/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <ins>**FIN**</ins> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark yhdistää olemassa olevaan ComfyUI-asennukseen `comfyui-mcp`-palvelun kautta. ComfyUI:n, mallien, mukautettujen solmujen ja MCP-paketin asennus ei kuulu tähän oppaaseen, ja se suoritetaan ennen kuin CairnMark määritetään.

ComfyUI tarjoaa paikallisen API-rajapintansa, tyypillisesti osoitteessa `http://127.0.0.1:8188`. CairnMark käyttää sitä päätepistettä tarkistuksiin, generointien seurantaan ja kuvien noutoon.

> **Paikallinen käyttöyhteys:** Paikallinen ComfyUI-päätepiste pysyy sidottuna localhostiin, ellei todennusta ja turvallista etäkäyttöä ole määritetty nimenomaisesti. Etäpäätepisteelle lähetetään kehotteita, työkulkuja, ladattuja syötteitä ja generoitua mediaa.

<a id="application-level-service-settings"></a>
## Sovellustason palveluasetukset

**Home → MCP settings** -valinnasta löytyy `comfyui`-palvelu seuraavilla sovellustason arvoilla:

| Kenttä | Arvo |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | Olemassa oleva komento, joka käynnistää `comfyui-mcp`-palvelun, yleensä `npx` |
| Args | Olemassa olevat argumentit `comfyui-mcp`-palvelulle, yleensä `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` riittää tavallisiin MCP-kutsuihin |

ComfyUI-asetuspaneelissa on seuraavat kentät:

| Asetuskenttä | Esimerkki | Tarkoitus |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | API-osoite, jota käytetään terveys-, jono-, historia- ja mediapyyntöihin |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Valinnainen komento, joka käynnistää ComfyUI:n, kun API ei ole verkossa työkalukutsun aikana |
| API stop command | Tyhjä | Valinnainen pysäytyskomento. Tyhjä kenttä on kelvollinen |
| Test access | Painike | Tarkistaa, että päätepiste on tavoitettavissa, ilman median generointia |

Käynnistys- ja pysäytyskomennot käyttävät absoluuttisia polkuja. Sekä kaksiosaiset viivat että Windows-taikaperäiset kenoviivat hyväksytään.

MCP-aikakatkaisu ja kuvan generointia odottaminen ovat erillisiä toisistaan. `comfyui-mcp` palauttaa tyypillisesti nopeasti kehotteen tunnuksen, joten 10 sekunnin MCP-aikakatkaisu riittää. Tämän jälkeen CairnMark odottaa enintään 300 sekuntia lähetetyn ComfyUI-kehotteen valmistumista, lukee sen tulosteen ComfyUI:n historiasta ja lataa kuvan.

<a id="automatic-start-and-stop"></a>
## Automaattinen käynnistys ja pysäytys

Käynnistys- ja pysäytyskomennot ovat valinnaisia. CairnMark tarkistaa päätepisteen, kun käytössä olevaa ComfyUI-työkalua kutsutaan:

- **Päätepiste verkossa:** ComfyUI katsotaan käynnistyneeksi ulkoisesti. CairnMark ei suorita käynnistyskomentoa, ei ota prosessia hallintaansa eikä pysäytä sitä myöhemmin.
- **Päätepiste offline, käynnistyskomento tallennettu:** CairnMark käynnistää ComfyUI:n avaamatta toista päätteikkunaa. Avustajan tilamerkintä näyttää **Starting ComfyUI...**. MCP-työkalukutsu suoritetaan sen jälkeen, kun API vastaa.
- **Elinaika:** pyynnön vuoksi käynnistetty riippuvuus pysyy käytettävissä kaikkien kyseisen pyynnön työkalukierrosten aikana. Se pysäytetään avustajan vastauksen tai virheen jälkeen. Vain CairnMarkin kyseistä pyyntöä varten käynnistämä prosessi pysäytetään. Jo verkossa ollut palvelu jätetään koskematta.
- **Sammutus:** tallennettu API stop command suoritetaan ennen kuin CairnMark lopettaa oman prosessipuunsa. Tyhjällä pysäytyskentällä CairnMark lähettää prosessiryhmälle Ctrl+C-tyyppisen keskeytyksen ja käyttää pakotettua lopetusta vasta varatoimenpiteenä.

Automaattisen työkalualueen pikavalikossa offline-tilassa oleva palvelu, jolle on määritetty käynnistyskomento, pysyy valittavissa ja näyttää automaattisen käynnistyksen tilan. Offline-tilassa olevaa palvelua, jolla ei ole käynnistyskomentoa, ei voi käyttää, ennen kuin sen päätepiste on tavoitettavissa.

<a id="choosing-comfyui-subtools"></a>
# ComfyUI-alatyökalujen valitseminen

`comfyui-mcp` tarjoaa monia työkaluja. Kaikkien niiden ottaminen käyttöön tavallista kuvan generointia varten ei ole suositeltavaa, koska jokainen käytössä oleva skeema kuluttaa mallin kontekstia ja lisää mallin valitsemia mahdollisia toimintoja.

Suositeltavat pienet profiilit:

| Tavoite | Ota nämä alatyökalut käyttöön | Huomautukset |
| --- | --- | --- |
| Generointi tunnetulla checkpointilla | `generate_image` | Pienin ja suositeltu profiili. CairnMark odottaa ja liittää tuloksen automaattisesti |
| Asennettujen checkpointtien tunnistaminen | `list_local_models` | Otetaan käyttöön väliaikaisesti ja poistetaan käytöstä tarkkanimisen tiedoston kopiointisen jälkeen |
| Työn tai vanhemman kuvan manuaalinen tarkastelu | `queue`, `get_image` | Ei tarpeellinen CairnMarkin hallitsemaan generointiin |
| Generointioletusten tallentaminen | `get_defaults` | Otetaan käyttöön väliaikaisesti checkpointin ja näytteistysoletusten lukemista tai tallentamista varten |
| API-työkulun luominen ja ajaminen | `create_workflow`, `enqueue_workflow` | Edistynyt solmutasoin ohjaus ylä tason generoinnin sijaan |
| Olemassa olevan työkulun käyttö | `get_workflow`, `enqueue_workflow` | Lataa työkulun ja lähettää sen API-muodon mukaisen solmukaavion |
| Generoidun työkulun tallentaminen | `save_workflow` | Kirjoittaa ComfyUI:n käyttäjätyökulukirjastoon ja voi korvata saman nimisen tiedoston |
| Kuvasta kuvaan -syöte tai viitesyöte | `upload_image`, `generate_image` | Syöte ladataan ensin ja viitataan siihen sen ComfyUI-tiedostonimellä |
| Asennettujen mallitiedostojen tarkastelu | `list_local_models`, `model_metadata` | Metatietojen tarkastelu on kalliimpaa. Ehdokaslistaa pysytään pieninä |

Tuhoavia tai hallinnollisia työkaluja (mallien poistaminen, jonon tyhjentäminen, uudelleenkäynnistys, mukautettujen solmujen asennus, manifestin soveltaminen) käytetään vain pyynnössä, joka niitä tarvitsee. Tarkat argumentit tarkistetaan ennen kuin kutsu sallitaan.

**Automatic tool scope** -valinnalla ollessa käytössä chat-kentän alapuolella oleva pikakordion valitsee nykyisen profiilin. Punainen LED merkitsee sisällytettyä alatyökalua ja harmaa LED suljettua alatyökalua. Valinta tallennetaan viestiä lähetettäessä ja palautetaan sivun uudelleenlatauksen jälkeen. Vain LED-valinnan napsauttaminen ei tallenna sitä.

<a id="basic-text-to-image-tests"></a>
## Perustekstistä kuvaksi -testit

Nämä kehotteet vaativat vain `generate_image`-työkalun.

SD 1.x -testi tarkalla checkpointilla:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="CairnMarkin chat-työtila">

Eri siemenarvon testi:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="CairnMarkin chat-työtila">

SDXL-testi, jossa paikkamerkki korvataan tarkalla asennetulla tiedostonimellä:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="CairnMarkin chat-työtila">

Selkeä siemenarvo tekee generoinnista toistettavan. Samat solmukaavio, kehotte, checkpoint ja siemenarvo sallivat ComfyUI:n käyttää välimuistissa olevia solmuja. Pääteajan `0.01 seconds` on siksi onnistunut välimuistittu tulos eikä virhe. Muutettu siemenarvo tuottaa uuden ajon.

<a id="listing-models-without-flooding-the-response"></a>
## Mallien luetteleminen ilman vastausta tukahduttavia määriä

Nämä kehotteet vaativat vain `list_local_models`-työkalun, joka otetaan käyttöön väliaikaisesti.

SDXL-ehdokkaat:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="CairnMarkin chat-työtila">

SD 1.x -ehdokkaat:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="CairnMarkin chat-työtila">

Ryhmitellyt ehdokkaat:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="CairnMarkin chat-työtila">

`list_local_models` palauttaa pääasiassa tiedostonimet ja mallikategoriat. Tiedostonimestä päätelty arkkitehtuuri on vain todennäköinen luokitus. Pienelle ehdokasjoukolle otetaan `model_metadata`-työkalu käyttöön väliaikaisesti, ja avustaja tarkistaa enintään viisi tarkkaa tiedostonimeä.

<a id="defaults-and-reusable-workflows"></a>
## Oletukset ja uudelleenkäytettävät työkulut

`get_defaults` otetaan käyttöön väliaikaisesti usein käytetyn checkpointin tallentamiseksi:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="CairnMarkin chat-työtila">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="CairnMarkin chat-työtila">


Selkeät arvot myöhemmässä `generate_image`-kutsussa ohittavat tallennetut oletukset.

Generoitu API-työkulukehotte vaatii `create_workflow`- ja `enqueue_workflow`-työkalut:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Tallennettu työkulukehotte vaatii `get_workflow`- ja `enqueue_workflow`-työkalut:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Työkulutyökalut palvelevat solmutasoista ohjausta. Tavallisiin tekstistä kuvaksi -pyyntöihin `generate_image`-työkalulla on pienempi ja luotettavampi kutsujärjestys.

<a id="result-display-and-local-files"></a>
## Tulosten näyttäminen ja paikalliset tiedostot

Kun `generate_image` on palauttanut kehotteen tunnuksen, CairnMark suorittaa loput vaiheet ilman mallin kyselyä tai tiedostonimen arvaamista:

1. Se odottaa vastaavaa ComfyUI-historiatietuetta.
2. Se lukee ensimmäisen generoidun kuvaviitteen.
3. Se hakee alkuperäisen kuvan tavut ComfyUI:lta.
4. Se tallentaa ne ilman koon muutosta tai uudelleenkoodausta esikatselukopiona `instance/preview`-kansioon.

Avustajakuvaajassa näytetään esikatselu, jossa on suuremman esikatselun, kuvahauin ja lataustoiminnot. Alkuperäinen ComfyUI-tuloste säilyy omassa tulostushakemistossaan. Chat viittaa esikatselukopioon, joten tallennetut ja tuodut keskustelut säilyttävät paikallisen mediayhteytensä.

<a id="troubleshooting"></a>
## Vianmääritys

| Ongelma | Syy ja korjaus |
| --- | --- |
| Palvelu on harmaa eikä ole käytettävissä | Käynnistyskomentoa ei ole tallennettu ja määritetty päätepiste on offline-tilassa. ComfyUI käynnistetään manuaalisesti tai absoluuttinen käynnistyskomento-polku tallennetaan. |
| **Starting ComfyUI...** näkyy yhä | ComfyUI ei vastannut käynnistysikkunan aikana. Sen pääte näyttää käynnistys- tai mukautetun solmun virheet. Päätepiste ja portti tarkistetaan. |
| Kehote suoritettiin 0,01 sekunnissa | Historia tarkistetaan ennen kuin sitä pidetään virheenä. Samalla kiinteällä siemenarvolla ja työkululla kaikki solmut voivat olla välimuistissa, ja aiempi tulos palautuu välittömästi. |
| Avustaja lähettää saman generoinnin useasti | Perusgenerointiin on otettu vain `generate_image`-työkalu käyttöön, ja CairnMark käynnistetään uudelleen. |
| Checkpointia ei löydy | Käytetään `list_local_models`-työkalun ilmoittamaa tarkkaa suhteellista tiedostonimeä, mukaan lukien alihakemistot ja `.safetensors`-päätteen. |
| Kuvaa ei näy | ComfyUI-historiassa on oltava noudettavissa oleva kuvatuloste. Tulosteen on oltava PNG-, JPEG-, WebP- tai GIF-muodossa. |
| Suuri työkalukonteksti | Tunnistus-, jono-, työkulutyökalut, mallinhallinta ja diagnostiset työkalut otetaan pois käytöstä käytön jälkeen. Pikavalinnassa automaattiselta alueelta on vain seuraavan kehotteen vaatimat työkalut. |
| Ohje mainitsee toisen palvelun | **Tool guidance template** käyttää yleistä sanamuotoa ja säilyttää `{tools}`. Katso alla oleva esimerkki. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

Yleisistä työkalukytkimistä, suoritusrajoista ja automaattisen alueen toiminnasta katso **[MCP tool handling](./mcp-tools.md)**.