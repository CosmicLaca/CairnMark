# Eksempel på tilpasset MCP-værktøj: Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-3.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-3.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-3.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-3.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-3.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="mcp-tools-examples-3.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="34"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-3.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <ins>**DAN**</ins> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Den officielle [Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time) er installeret og konfigureret direkte i CairnMark. Den returnerer den aktuelle tid i en IANA-tidszone og omregner et tidspunkt mellem to IANA-tidszoner. Den kræver ingen API-nøgle eller ekstern konto. Dens to værktøjer tilføjer en lille prompt-omkostning.

Det er en **Custom**-tjeneste i CairnMark, og den bliver ikke tilføjet til OpenCode eller llama.cpp. uv-cachen og den private `services/mcp.json` er lokale data. En frisk kloning af repositoryet kræver, at de oprettes på ny.

---

<a id="1-prepare-cairnmark"></a>
## 1. Forbered CairnMark

Den almindelige installation af CairnMark kommer først. PowerShell åbnes i repository-roden, og den absolutte projectsti bevares til de følgende kommandoer:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Tjenesten tilføjes via **Add new custom MCP service** under værktøjsikonet under chat-inputfeltet på **Home**. Efter at tjenesten er accepteret:

1. Dennes Custom-parent-switch aktiveres.
2. Tjenesten udvides, og `get_current_time` og `convert_time` aktiveres.
3. **Save** i MCP-indstillinger gemmer opsætningen.
4. Et højreklik på værktøjsikonet aktiverer global værktøjsbrug, efterfulgt af en lagring.

**Command** modtager en absolut executable-sti, og **Args** modtager en gyldig JSON-array.

---

<a id="2-install-python-and-uv"></a>
## 2. Installér Python og uv

Time-serveren bruger Python og `uvx`-runneren, som leveres af uv. Kontrol af de aktuelle installationer:

```powershell
py --version
uv --version
uvx --version
```

En manglende uv eller uvx installeres med Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell lukkes og genåbnes efter installationen, repository-roden åbnes igen, og `$ProjectRoot` oprettes på ny. Den absolutte runner-sti:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

<a id="3-prepare-the-application-local-time-server"></a>
## 3. Forbered den applicationslokale Time-server

Den lokale pakkecache oprettes under `mcp_tools/time`, og serveren downloades på forhånd:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Den sidste kommando starter stdio-MCP-serveren og venter på en klient. `Ctrl+C` stopper den, efter at downloaden er afsluttet, og serveren er startet. Den cache-installation bliver liggende.

JSON-værdien på én linje til **Args**-feltet i CairnMark:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

Den komplette outputlinje, inklusive de indledende og afsluttende firkantede parenteser, kopieres. Formodlen accepterer kun en JSON-array af strenge, så `$TimeArgs`, `$TimeCache` og andre PowerShell-variabelnavne er ikke gyldige indgange.

For en CairnMark-installation i `E:\!Works\AI\!Applications\ClairnMark` indeholder **Args**:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

Eksemplet bruger foranske skråstregers, hvilket undgår JSON-escapning af Windows-backslashes. Den genererede PowerShell-output kan indeholde escapede backslashes, hvilket også er gyldig JSON.

Serveren installeres ikke i CairnMarks virtuelle hovedmiljø. Pakken og miljøet bliver liggende i `mcp_tools/time/cache`.

---

<a id="4-add-the-custom-service"></a>
## 4. Tilføj Custom-tjenesten

| Felt | Værdi |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Værdien, der skrives ud som `$Uvx` |
| Args | Den komplette JSON på én linje, der skrives ud af kommandoen i afsnit 3 |

Endpoint, brugernavn og adgangskode bliver stående tomme. Argumentet `--offline` får almindelige opstart til at bruge den applicationslokale cache og springer PyPI-tjekket over.

`--local-timezone` er ikke en del af **Args**. Efter at navnet `Time` er indtastet, vises dropdown-listen **Local IANA timezone** under forbindelsesfelterne. Dennes standardværdi er `Europe/Budapest`. CairnMark tilføjer den gemte indstilling og værdi, når serveren startes, hvilket svarer til `--local-timezone=Europe/Budapest`. Værdien er et IANA-tidszonename som `Europe/Budapest`, `America/New_York` eller `Asia/Tokyo`, og ikke en forkortelse som `CET` eller `EST`.

Tidszonen definerer, hvad et uspecificeret "now" betyder. `get_current_time` accepterer stadig et hvilket som helst gyldigt IANA-tidszone i en forespørgsel.

---

<a id="5-test-prompts"></a>
## 5. Testprompts

Test af aktuelle tid:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Test af omregning:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

Test af lokal tidszone:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

Når **Local IANA timezone** er ændret til `America/New_York`, og tjenesten er gemt, returnerer testen af lokal tidszone den nye tidszone. Det grundlæggende **Args**-felt forbliver uændret.

---

<a id="6-troubleshooting"></a>
## 6. Fejlfinding

| Problem | Årsag og løsning |
| --- | --- |
| `spawn ... ENOENT` | **Command** er ikke den absolutte sti, der skrives ud som `$Uvx`. |
| **Args must be a JSON array of strings** | Feltet indeholder en PowerShell-variabel, en kommando, en ren sti eller en fejlbehæftet JSON. Den fulde array på én linje fra afsnit 3 indsættes, og hvert element bruger dobbelte citationstegn. |
| Offline-fejl fra uv | Cachen er ufuldstændig. `--offline` fjernes midlertidigt, tjenesten startes én gang uden fejl, og argumentet genindsættes. Den midlertidige online **Args**-værdi begynder med `"--isolated"`. |
| Tidszonefejl | Opsætningsværdien er ikke et gyldigt IANA-tidszonename. Navne som `Europe/Budapest` er gyldige, men det er ikke visningsnavne og forkortelser. |
| Uventet tidsforskel | Tidszoneoffsets ændrer sig med reglerne for sommertid. Værktøjets resultat er gældende, ikke en fast forskel mellem to steder. |

---

<a id="7-updating-the-local-installation"></a>
## 7. Opdatering af den lokale installation

Cachen opdateres ved at køre den online kommando med `--refresh` på ny, efterfulgt af `Ctrl+C` efter opstart:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Efter en opdatering genindlæser **Refresh** i MCP-indstillingerne værktøjslisten. Nytilføjede eller omdøbte værktøjer gennemgås, før de aktiveres.

For globale switches, kørselsgrænser, tjenestestatus, refresh-adfærd og generel fejlfinding henvises der til **[MCP tool handling](./mcp-tools.md)**. Eksemplerne med Wikipedia og Yahoo Finance findes i **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.