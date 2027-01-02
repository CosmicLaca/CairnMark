# Opsætning af modeludbydere

---

| <a href="model-setup.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/model-setup.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/model-setup.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/model-setup.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/model-setup.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/model-setup.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/model-setup.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/model-setup.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/model-setup.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Et udbyder-arbejdsrum dækker lokale servere, hostede API'er og brugerdefinerede OpenAI-kompatible endpoints. En model er tilgængelig på chat- og benchmark-siderne, når dens udbyder kan nås, og både udbyderen og modellen er aktiveret.

<img src="./setup/setup-models.jpg" width="82%" alt="Side til opsætning af modeludbydere">

---

## Understøttede udbydertyper

| Type | Udbydere | Opdagelsesadfærd |
| --- | --- | --- |
| Lokal multi-model | llama.cpp | Læser den aktuelle katalog og gemmer enkelte modelforbindelser |
| Lokal single-model | vLLM | Gemmer endpointet og læser den aktuelt indlæste model live |
| Hostede API'er | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Læser udbyderkataloget med en API-nøgle og gemmer modelforbindelser. Udvalgte udbydere kan i stedet bruge en installeret CLI |
| Brugerdefineret | Et hvilket som helst kompatibelt lokalt endpoint | Læser et OpenAI-kompatibelt modelkatalog |

**Model providers**-vælgeren filtrerer opsætningskortene. Det valgte filter gemmes omgående og genindlæses ved næste besøg. **Show all providers** rydder filteret. **Add custom provider** åbner dialogen til brugerdefinerede udbydere og lader filteret være uændret.

### Udbyderens tilstandsmarkør

Den numrerede cirkel i hvert udbyderfilter opsummerer udbyderens tilstand. Selve filterknappen er uændret.

<img src="./setup/setup-models-top.jpg" width="95%" alt="Side til opsætning af modeludbydere">

| Udbyderens tilstand | Numreret cirkel |
| --- | --- |
| Offline | Inaktiv fremtoning |
| Online, udbyder slukket | Inaktiv midte med en tynd gul kant |
| Online, udbyder tændt | Aktiv fremtoning med gul fyldning |

Markøren viser, om udbyderen kan nås, og udbyderens overordnede forbindelse. Modelforbindelser er uafhængige og administreres inde i udbyderopsætningen.

---

| Kendt udbyderopsætning                                                         | Brugerdefineret opsætning                                                                 | Brugerdefineret udbyder                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="./setup/setup-models-01.jpg" height="300px" alt="Arbejdsrum til modelopsætning"> | <img src="./setup/setup-models-02.jpg" height="300px" alt="Arbejdsrum til modelopsætning"> | <img src="./setup/setup-models-03.jpg" height="300px" alt="Arbejdsrum til modelopsætning"> |

---

## Tilslut en udbyder

Følgeordenen i opsætningen på **Setup models**:

1. Der vælges en udbyder, og **Open setup** åbner dens dialog.
2. Den lokale adresse og port, eller API-nøglen til den hostede udbyder, indtastes.
3. **Read Models** indlæser kataloget.
4. De katalogposter, der skal beholdes, aktiveres.
5. **Save Configuration** gemmer opsætningen.
6. Udbyderen tændes, efter at dens status er rapporteret som online.

Nye udbyderkonfigurationer starter deaktiverede. En aktiveret udbyder, der ikke kan nås, slukkes automatisk, så en utilgængelig model ikke kan forblive aktiv.

<img src="./setup/setup-models-04.jpg" width="600px" alt="Arbejdsrum til modelopsætning">

### Brug en installeret udbyder-CLI

OpenAI, Anthropic, Google Gemini, OpenCode og Grok kan køre gennem deres lokalt installerede kommandolinjeklienter. CairnMark sender da ingen direkte API-anmodninger. Kommandoerne er `codex`, `claude`, `gemini`, `opencode` og `grok` henholdsvis.

CLI'en installeres, godkendes og konfigureres uden for CairnMark. I dialogen **Configure provider** aktiverer kontakten **Via CLI** i området **Read Models** CLI-transporten. **Read Models** lister de modelposter, som CLI'en leverer, **Save Configuration** gemmer dem, og udbyderen aktiveres som sædvanligt.

Kontakten viser **CLI installed**, når kørbaren findes. Ellers forbliver den deaktiveret og viser **CLI not installed**. CLI'ens tilgængelighed afgør også, om en gemt CLI-udbyder kan rapportere online og aktiveres.

<img src="./setup/provider-cli.jpg" width="600px" alt="Arbejdsrum til modelopsætning">

Med **Via CLI** tændt:

- API-nøgleinputtet ignoreres. CLI'en bruger sin egen godkendelse og konfiguration. En tidligere gemt CairnMark API-nøgle bevares til senere brug med det direkte API og videregives ikke til CLI-processen.
- **Read Models** læser fra den installerede klient. Codex, Claude og Gemini bruger den model, der findes i deres lokale konfiguration, eller viser **Client-configured default**, når ingen eksplicit model findes. OpenCode og Grok kan returnere deres tilgængelige CLI-modellister.
- De returnerede poster bruger de normale modelforbindelser. **Client-configured default** står for et modelvalg, der administreres fuldstændigt af udbyderklienten.
- Modelvælgerne navngiver transporten, for eksempel `OpenCode.CLI::model-name` eller `OpenAI.CLI::Client-configured default`.
- Chat, oprettelse af benchmarks, benchmark-kørsler og modelbaseret evaluering bruger CLI-transporten, når den valgte udbyder er gemt i CLI-tilstand.

Direkte API-nøgletilstand genoptages med **Via CLI** slukket, en ny kataloglæsning og en lagring. De to transporter deler én overordnet tænd/sluk-tilstand for udbyderen. Den gemte transport afgør, hvilket katalog og hvilken eksekveringssti der bruges.

CLI-tilstand understøtter kun tekstanmodninger. CairnMark-bilag og CairnMark MCP-værktøjskald er ikke tilgængelige gennem CLI-adapterne.

### Eksempler på lokale endpoints

Typiske lokale værdier:

- llama.cpp: `http://127.0.0.1` og port `8080`
- vLLM: `http://127.0.0.1` og port `8001`
- en OpenAI-kompatibel desktopserver: dens viste vært og port, ofte `http://127.0.0.1:1234`

Værdierne fra den kørende server er gældende. CairnMark selv forbliver bundet til localhost, samtidig med at der oprettes forbindelse til et andet lokalt endpoint.

---

## Tilføj en brugerdefineret udbyder

**Add custom provider** bruges til lokale applikationer, der stiller et OpenAI-kompatibelt modelkatalog og en chat-completions-API til rådighed. Dialogen modtager:

1. Et unikt visningsnavn.
2. Serveradressen og porten.
3. En API-nøgle, kun når den lokale server kræver det.

Læsning af kataloget, valg af modeller og lagring afslutter opsætningen.

---

## Håndtering af API-nøgler

Nøgler til hostede udbydere krypteres, før de gemmes lokalt. Krypteringsnøglen gemmes separat i `.secret/encryption.key`. Gemte nøgler returneres ikke til browseren.

`instance/` og `.secret/` sikkerhedskopieres sammen. Det er umuligt at læse de krypterede legitimationsoplysninger, hvis kun databaserne genoprettes.

---

## Modelparametre

Lokale llama.cpp- og vLLM-modeller kan stille standardparametre for sampling til rådighed. CairnMark cachear dem pr. `provider::model`. Når parameterruden åbnes senere, læses cachen.

Sletningen af den cachede række for en lokal model får næste åbning af ruden til at hente nye standardværdier. Yderligere parametre i ruden gælder kun i sessionen. **Save setup** gemmer kun de vigtigste chatfelter, der er beskrevet i **[chat-guiden](chat.md)**.

---

## Modelopsætning og capabilities

Hver modelrække i en udbyderopsætning har en knap **Model setup**. Den åbner ruden **Model settings**, hvor kontekststørrelse og capability-flag defineres, når udbyderen ikke rapporterer dem gennem et API (hostede udbydere).

<img src="./setup/model-setup.jpg" width="400px" alt="Arbejdsrum til modelopsætning">

- **n_ctx**: kontekststørrelse i tokens. For llama.cpp følger den den registrerede starttilstand (`n_ctx`, `fit_off` eller `fit_on`). For hostede udbydere gemmes den under det valgte API-niveau (standard `Free`).
- **Modalities**: support for billed-, video- og lydinput. Gemte værdier styrer uploadknapperne til medier i chat.
- **Chat template capabilities**: flag for tool call og tool-support. Gemte værdier styrer capability-indikatoren for tools og tool-ikonet i modelvælgerne.
- **API tier**: kun for hostede udbydere. Niveauet svarer til adgangsnøglen, og kontekststørrelsen gemmes pr. niveau. Chat-statuslinjen viser `API::<tier>` (for eksempel `API::Plus`).

Standardværdier: `4096` tokens for `n_ctx`, alle kontakter for modalitet og tools slukket, niveauet `Free`. Gemte capability-data vises også som ikoner ved siden af modelnavne i oversigten over opsætningen og i modelvælgerens rullemenuer i hele applikationen.

---

## Udbyderfilter i modelvælgeren

Rullemenuerne i modelvælgeren på siderne til chat, oprettelse af benchmark og kørsel af benchmark indeholder et kompakt udbyderfilter over listen.

<img src="./chat/model-filter.jpg" width="400px" alt="Arbejdsrum til modelopsætning">

- **All** er altid tilgængelig og viser alle aktive modeller.
- Yderligere knapper vises kun for udbydere, der er online og aktiveret.
- En udbyderknap begrænser rullemenuen til den pågældende udbyders modeller.
- Hver side husker sit eget filter og genindlæser det, når den åbnes igen.

## Fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| En udbyder kan ikke aktiveres | Kontroller, at konfigurationen er gemt, samt adresse, port, type af API-nøgle, kontorettigheder og udbyderens tilgængelighed. Læs kataloget igen efter ændring af legitimationsoplysninger. For vLLM skal serveren have en indlæst model. |
| En model mangler på chat- eller benchmark-sider | Udbyderen skal være online og aktiveret, og modelforbindelsen skal være aktiveret. Konfigurationen skal gemmes efter ændring af modelforbindelser. For en live single-model-udbyder skal siden genindlæses, efter at serveren har skiftet model. |
| En forespørgsel til et hostet katalog mislykkes | Udbyderfejl opsummeres uden at afsløre hemmeligheder. Nøglen skal høre til den valgte udbyder. En Groq-nøgle fungerer f.eks. ikke som en xAI Grok-nøgle. Når nøglen accepteres, men adgang til kataloget nægtes, gælder fakturerings- og brugsrettighederne i udbyderens dashboard. |
| En CLI-udbyder kan ikke læse modeller eller køre en forespørgsel | Kontroller, at CLI'en ligger på `PATH`, og at opsætningsdialogen viser **CLI installed**. Kør udbyderklienten direkte for at bekræfte, at den er godkendt, og gennemfører en forespørgsel med sin aktuelle konfiguration. Åbn udbyderopsætningen igen, kør **Read Models**, og gem det opdaterede CLI-katalog. **Client-configured default** ændres i konfigurationen til udbyderens CLI. **Via CLI** slukket med en gemt API-nøglekonfiguration genopretter direkte API-adgang. |