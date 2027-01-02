<a id="mcp-tool-handling"></a>
# Håndtering af MCP-værktøjer

---

| <a href="../mcp-tools.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="mcp-tools.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Aktiverede MCP-værktøjer kan gøres tilgængelige for kompatible chatmodeller. Værktøjsadgang er slået fra ved første kørsel. Tre switch-niveauer styrer det: den globale switch, hovedtjenesteswitchen og de enkelte subtool-switches.

---

| Opsætning af hovedværktøj                                                              | Værktøjsopsætning                                                                   | Endpoint-indstilling                                                                 |
|-----------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------|
| <img src="../tools/tool-setting-01.jpg" height="300px" alt="Indstilling af MCP-værktøj"> | <img src="../tools/tool-setting-02.jpg" height="300px" alt="Indstilling af MCP-værktøj"> | <img src="../tools/tool-setting-03.jpg" height="300px" alt="Indstilling af MCP-værktøj"> |
 
---

<a id="connection-sources"></a>
## Forbindelseskilder

| Kilde | Ejerskab | Opdagelse |
| --- | --- | --- |
| llama.cpp | Den aktive llama.cpp-server | Serveren starter med sin egen MCP-konfiguration |
| Brugerdefineret | CairnMark | Deklarationer gemmes i `services/mcp.json` (stdio eller streamable HTTP) |

En tjeneste kan findes gennem begge kilder. Kvalificerede navne som `llama::searxng` og `custom::searxng` holder deres gemte indstillinger adskilte.

---

<a id="first-setup"></a>
## Første opsætning

Værktøjsknappen på Home åbner **MCP settings**. Første opsætning foregår således:

1. Der oprettes en ny Custom-konfiguration, hvis ingen findes, eller brugbare MCP-deklarationer importeres fra OpenCode.
2. En nåbar tjeneste udvides.
3. Dens hovedswitch og kun de nødvendige subtools aktiveres.
4. Tjenestespecifikke opsætningsfelter udfyldes.
5. **Save** gemmer opsætningen.
6. Et højreklik på værktøjsknappen aktiverer global værktøjsbrug, efterfulgt af en yderligere lagring.

<img src="../tools/first-mcp.jpg" height="400px" alt="Indstilling af MCP-værktøj">

OpenCode-importen tilbydes kun ved første opsætning og køres aldrig automatisk. Private forbindelsesdeklarationer forbliver i `services/mcp.json`.

---

<a id="service-specific-setup-forms"></a>
## Tjenestespecifikke opsætningsformer

Nogle tjenesteyder en opsætningsform. Understøttede felttyper: tekst, adgangskode, heltal, liste, boolean-switch og endpoint. Der findes former til SearXNG, PostgreSQL, ComfyUI, Wikipedia, `yfmcp` og `yahoo-finance-mcp-server`.

Felter med adgangskode gemmes krypteret. Værdierne bruges kun til tjenestekald og returneres ikke til browseren.

---

<a id="save-status-check-and-refresh"></a>
## Lagring, statuskontrol og opfriskning

- **Save** gemmer indstillinger og switch-tilstande for tjenester, der var nåbare under den aktuelle modalsession.
- **Status check** gentager nåbarhedstjekkene. CACHEDe værktøjsdefinitioner og gemte switches forbliver uændrede.
- **Refresh** finder Custom-subtools på ny og erstatter de cachede definitioner for den pågældende tjeneste.
- **Cancel** lukker modalen uden at gemme redigerede felter.

<img src="../tools/tool-setup.jpg" height="400px" alt="Global indstilling af MCP-værktøj">

**Status check** bruges til problemer med tilgængelighed. **Refresh** anvendes, når en tjeneste tilføjer, fjerner eller omdøber værktøjer.

---

<a id="global-tool-status-and-execution-policy"></a>
## Global værktøjsstatus og eksekveringspolitik

Et højreklik på værktøjsikonet under chat-inputfeltet åbner **Tool status**. Indstillingerne gælder for alle MCP-kilder og gemmes med **Save**:

| Indstilling | Standard | Formål |
| --- | ---: | --- |
| Enable/Disable tools | Fra | Sætter alle gemte værktøjstjenester på pause eller tillader dem uden at ændre deres individuelle switches |
| Automatic tool scope | Fra | Aktiverer genvejområdet på Home-siden til at vælge de præcise værktøjer, der gøres tilgængelige for modellen |
| Maximum tool-call rounds | 15 | Begrænser antallet af fortsættelsrunder mellem model og værktøj pr. svar; interval 1–20 |
| Maximum total tool calls | 30 | Begrænser alle kald i ét svar, herunder parallelle kald; interval 1–100 |
| Stop after consecutive failures | 2 | Afslutter værktøjseksekvering efter gentagne fejl; interval 1–10 |
| Maximum result characters | 20.000 | Afkorter hvert værktøjsresultat, inden det returneres til modellen; interval 1.000–500.000 |
| Tool-use policy | Automatic | Styrer hvornår aktiverede definitioner sendes til modellen |
| Add tool guidance to system prompt | Til | Tilføjer instruktioner, der kun gælder under kørsel, samt navnene på de aktiverede værktøjer |
| Tool guidance template | Indbygget | Tilpasser vejledningen under kørsel; `{tools}` modtager genvejområdets liste eller den fulde kvalificerede værktøjsliste |
| Capture webpage preview | Til | Opretter hover-screenshots af almindelige offentlige sidelinks i assistentsvar |
| Webpage preview timeout | 2 sekunder | Begrænser hver sideoptagelse; interval 1–30 sekunder |

<img src="../tools/tool-global.jpg" height="550px" alt="Global indstilling af MCP-værktøj">

Den globale switch lader valg af tjeneste og subtools uændrede. Fra sætter dem på pause. Til genopretter det tidligere valgte sæt.

<a id="automatic-tool-scope"></a>
### Automatic tool scope

Værktøjsdefinitioner forbruger input-kontekst og sendes på ny i hver model-fortsættelsesrunde. Med mange aktiverede tjenester kan skemaerne bruge betydeligt flere input-tokens end brugerprompten.

**Automatic tool scope** tilføjer en pil til hurtig opsætning ved siden af værktøjsikonet på Home. Den vandrette accordion opregner alle aktiverede hovedtjenester. En rød LED markerer en tjeneste med mindst ét valgt subtool, en grå LED en tjeneste uden nogen. Et klik på et tjenestenavn åbner dennes subtool-menu. Et klik på et subtool skifter det mellem rød og grå.

En tjeneste med mere end fire subtools viser en switch **All sub-tools** i den første dropdown-række. Til vælger alle opregnede subtools, fra afiner dem. Tjenester med fire eller færre subtools udelader switchen.

Genvejområdet er en anmodnings-allowlist oven på **MCP settings**:

<img src="../tools/tool-autoscope.jpg" width="95%" alt="Global indstilling af MCP-værktøj">

- Det aktiverer aldrig en tjeneste eller et subtool, der er deaktiveret i MCP settings.
- En hovedtjeneste bliver automatisk grå, når alle dens subtools er slået fra.
- Når alle subtools i genvejområdet er slået fra, bliver hovedværktøjsikonet inaktivt, og der sendes ingen værktøjsdefinitioner.
- Ændring af en LED redigerer kun den aktuelle browsertilstand.
- **Send** gemmer det aktuelle genvejområde. Ved genindlæsning af Home genoprettes det samme valg.

Med Automatic tool scope aktiveret modtager `{tools}` i vejledningsskabelonen kun de valgte navne, uden udbyder:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

Denne vejledning tilføjes den udgående systemprompt, og kun de værktøjer, hvis `Service: tool`-navne optræder i den genererede liste, gøres tilgængelige. Brugerpromptens ordning spiller ingen rolle for værktøjsvalget. Model-synlige skemaer og systemvejledning svarer derfor til accordionen.

<img src="../tools/auto-scope.jpg" width="95%" alt="Global indstilling af MCP-værktøj">

Med **Automatic tool scope** slået fra er accordionen skjult, og det fulde aktiverede værktøjsset forbliver aktivt. `{tools}` bevarer da de kvalificerede identiteter, f.eks. `custom::Time::get_current_time`.

Værktøjsbrugspolitikker:

- **Automatic:** modellen vælger aktiverede værktøjer, når det er nyttigt.
- **Ask before each response:** en prompt beder om tilladelse, inden aktiverede værktøjer sendes med anmodningen.
- **Manual only:** værktøjer gøres kun tilgængelige, når brugermeddelelsen begynder med `/tool` eller `/tools`.

Værktøjsvejledning tilføjes kun på anmodningstidspunktet. Den synlige og gemte systemprompt forbliver uændret. En brugerdefineret skabelon uden `{tools}` får den anmodnings-synlige værktøjsliste tilføjet automatisk.

---

<a id="tool-execution"></a>
## Værktøjseksekvering

Når alle tre switch-niveauer er aktiveret, sendes de aktiverede definitioner til modellen, indsnævrede af **Automatic tool scope**, når det er aktivt. Modellen vælger et synligt værktøj, CairnMark validerer og eksekverer det, tilføjer resultatet til modeltranskriptet og beder modellen om at fortsætte. Værktøjer med samme navn fra forskellige kilder forbliver adskilte.

Eksekveringen standser ved det konfigurerede grænse for antal runder, samlede kald eller på hinanden følgende fejl. CairnMark fjerner derefter værktøjsdefinitionerne og anmoder om et endeligt svar. Under eksekveringen viser loading-blæren `provider::tool call... [n]`. Efter værktøjsarbejdet vender den tilbage til den normale thinking-tilstand.

En afsluttet assistent-blære viser et værktøjsikon ved siden af **Show API request body**, når mindst ét værktøj er blevet kaldt. Værktøjshinweisen opregner hver separate `provider::tool`-identitet, som svaret har brugt. Markeringen gemmes sammen med aktiv historie, gemte chats og eksporterede samtaler.

Brugerdefinerede stdio-tjenester forbliver forbundet gennem hele assistentens værktøjsløb. Stateful servere som LibreOffice kan derfor oprette et dokument, genbruge dets dokument-id på tværs af redigeringskald, gemme det og lukke det, inden MCP-processen afsluttes.

En vellykket LibreOffice-lagring i `Generated-documents` giver et dokumentkort med en download-handling. Kortet genoprettes, når aktiv historie indlæses, en gemt samtale genoptages eller en chat importeres, så længe filen findes lokalt. Et eksisterende gem-til-mål får et filnavn med tidsstempel og bliver ikke overskrevet.

---

<a id="searxng"></a>
## SearXNG

Lokal SearXNG-installation, maskinkonfiguration, direkte API-tjek, eksempler på billed-, lyd- og videosøgning samt fejlfinding er beskrevet i **[Vejledning til opsætning af MCP-værktøj og lokal SearXNG](./tool-setup.md)**.

<a id="custom-tool-examples"></a>
## Eksempler på brugerdefinerede værktøjer

- **[Eksempler på brugerdefinerede MCP-værktøjer](./mcp-tools-examples.md)**: installation, formværdier, testprompts, håndtering af output og fejlfinding for de medfølgende eksempler Weather og Stock, AntV Chart og LibreOffice.
- **[Wikipedia- og Yahoo Finance MCP-eksempler](./mcp-tools-examples-2.md)**: applicationslokale Wikipedia- og to Yahoo Finance-alternativer uden API-nøgle, med PowerShell-installation, skemastyrede standardværdier, testprompts og opdateringsinstruktioner.
- **[Installation og opsætning af LanguageTool MCP](./mcp-tools-examples-languagetool.md)**: lokal kontrol af stavning, grammatik, tegnsætning og stil gennem en eksisterende LanguageTool-server.

---

| Søg radiostation (afspiller ved resultatet)                              | Søg aktuelle oplysninger                                                     |
|-----------------------------------------------------------------------------|---------------------------------------------------------------------------------|
| <img src="../tools/tool-example-01.jpg" height="400px" alt="Eksempel på MCP-værktøj"> | <img src="../tools/tool-example-02.jpg" height="400px" alt="Eksempel på MCP-værktøj"> |


| Læs indhold fra lokalt og fra webbet                                      | Opsummér oplysninger via websøgning                                           |
|-----------------------------------------------------------------------------|---------------------------------------------------------------------------------|
| <img src="../tools/tool-example-03.jpg" height="400px" alt="Eksempel på MCP-værktøj"> | <img src="../tools/tool-example-04.jpg" height="400px" alt="Eksempel på MCP-værktøj"> |

<a id="troubleshooting"></a>
## Fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| Værktøjsknappen mangler | Den aktive model rapporterer ikke værktøjskaldsfærdighed i sine gemte modelparametre. Ved at åbne parametermodalen lokalt igen opfriskes færdighederne. Alternativt vælges en model, der er i stand til det. |
| En tjeneste er offline | Kommando, argumenter, URL og timeout kontrolleres i `services/mcp.json`. For et endpoint-skema kontrollerer **Test access** ikke-gemte værdier. Til llama.cpp-værktøjer skal serveren være startet med den tilsigtede MCP-konfiguration. **Status check** følges efter korrektionen af endpointet. |
| Et værktøj er synligt, men bliver aldrig kaldt | De globale, tjeneste- og subtool-switches skal alle være aktiveret. En eksplicit anmodning om at bruge værktøjet, kombineret med kravet om at returnere kilde-URL'er eller værktøjsafledte fakta i stedet for simulerede eksempler, gør kaldet mere sandsynligt. |