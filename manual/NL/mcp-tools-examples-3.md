# Voorbeeld aangepaste MCP-tool: Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-3.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-3.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-3.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="./mcp-tools-examples-3.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="34"></a> | <a href="../FI/mcp-tools-examples-3.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-3.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-3.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <ins>**NLD**</ins> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

De officiële [Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time) is rechtstreeks in CairnMark geïnstalleerd en geconfigureerd. Deze geeft de huidige tijd in een IANA-timezone terug en zet een tijdstip om tussen twee IANA-timezones. Er is geen API-sleutel of extern account nodig. De twee tools brengen een kleine promptkosten met zich mee.

Het is een **Custom**-service van CairnMark en wordt niet aan OpenCode of llama.cpp toegevoegd. De uv-cache en het private bestand `services/mcp.json` zijn lokale gegevens. Bij een nieuwe clone van de repository moeten deze opnieuw worden aangemaakt.

---

## 1. CairnMark voorbereiden

Eerst de normale CairnMark-installatie. PowerShell wordt in de root van de repository geopend, en het absolute projectpad wordt bewaard voor de volgende commando's:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

De service wordt toegevoegd via **Add new custom MCP service**, onder het pictogram voor tools onder het chatinvoerveld op **Home**. Nadat de service is bevestigd:

1. De Custom-ouder-schakelaar wordt ingeschakeld.
2. De service wordt uitgeklapt en `get_current_time` en `convert_time` worden ingeschakeld.
3. **Save** in de MCP-instellingen slaat de configuratie op.
4. Met een rechtermuisklik op het toolpictogram wordt het globale toolgebruik ingeschakeld, gevolgd door het opslaan.

**Command** neemt een absoluut pad naar een uitvoerbaar bestand, en **Args** een geldige JSON-array.

---

## 2. Python en uv installeren

De Time-server gebruikt Python en de `uvx`-runner die door uv wordt geleverd. Controle van de huidige installaties:

```powershell
py --version
uv --version
uvx --version
```

Een ontbrekende uv of uvx wordt geïnstalleerd met Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell wordt na de installatie gesloten en opnieuw geopend, de root van de repository wordt weer geopend, en `$ProjectRoot` wordt opnieuw aangemaakt. Het absolute pad van de runner:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. De applicatie-lokale Time-server voorbereiden

De lokale packagecache wordt aangemaakt onder `mcp_tools/time` en de server vooraf gedownload:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Het laatste commando start de stdio MCP-server en wacht op een client. `Ctrl+C` stopt deze nadat het downloaden is voltooid en de server is gestart. De installatie in de cache blijft bewaard.

De JSON-waarde op één regel voor het veld **Args** van CairnMark:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

De volledige uitvoerregel, inclusief de openende en sluitende vierkante haken, wordt gekopieerd. Het formulier aanvaardt alleen een JSON-array van tekenreeksen, dus `$TimeArgs`, `$TimeCache` en andere PowerShell-variabelenamen zijn geen geldige invoer.

Voor een CairnMark-installatie op `E:\!Works\AI\!Applications\ClairnMark` bevat **Args**:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

Het voorbeeld gebruikt schuine strepen, waarmee JSON-escaping van Windows-terugstrepen wordt vermeden. De gegenereerde PowerShell-uitvoer kan ge-escapte terugstrepen bevatten, wat ook geldige JSON is.

De server wordt niet in de hoofdvirtuele omgeving van CairnMark geïnstalleerd. Package en omgeving blijven in `mcp_tools/time/cache`.

---

## 4. De Custom-service toevoegen

| Veld | Waarde |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Waarde afgedrukt als `$Uvx` |
| Args | Volledige JSON op één regel, afgedrukt door het commando in sectie 3 |

Endpoint, gebruikersnaam en wachtwoord blijven leeg. Het argument `--offline` zorgt ervoor dat normale starts de applicatie-lokale cache gebruiken en de PyPI-check overslaan.

`--local-timezone` maakt geen deel uit van **Args**. Nadat de naam `Time` is ingevoerd, verschijnt de vervolgkeuzelijst **Local IANA timezone** onder de verbindingsvelden. De standaardwaarde is `Europe/Budapest`. CairnMark voegt de opgeslagen optie en waarde toe bij het starten van de server, equivalent aan `--local-timezone=Europe/Budapest`. De waarde is een IANA-timezonenaam zoals `Europe/Budapest`, `America/New_York` of `Asia/Tokyo`, en geen afkorting zoals `CET` of `EST`.

De lokale timezone bepaalt wat een onbepaalde "nu" betekent. `get_current_time` aanvaardt desalniettemin elke geldige IANA-timezone in een verzoek.

---

## 5. Testprompts

Test voor de huidige tijd:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Test voor conversie:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

Test voor de lokale timezone:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

Wanneer **Local IANA timezone** is gewijzigd in `America/New_York` en de service is opgeslagen, geeft de test voor de lokale timezone de nieuwe timezone terug. Het basisveld **Args** blijft ongewijzigd.

---

## 6. Probleemoplossing

| Probleem | Oorzaak en oplossing |
| --- | --- |
| `spawn ... ENOENT` | **Command** is niet het absolute pad dat is afgedrukt als `$Uvx`. |
| **Args must be a JSON array of strings** | Het veld bevat een PowerShell-variabele, een commando, een gewoon pad of onjuiste JSON. De volledige array op één regel uit sectie 3 wordt geplakt, en elk item gebruikt dubbele aanhalingstekens. |
| Offline uv-fout | De cache is onvolledig. `--offline` wordt tijdelijk verwijderd, de service één keer met succes gestart, en het argument weer hersteld. De tijdelijke online **Args**-waarde begint met `"--isolated"`. |
| Timezone-fout | De ingestelde waarde is geen geldige IANA-timezonenaam. Namen zoals `Europe/Budapest` zijn geldig, weergavenamen en afkortingen niet. |
| Onverwacht tijdsverschil | Timezone-offsets veranderen met de zomertijdregels. Het resultaat van de tool is doorslaggevend, niet een vast verschil tussen twee locaties. |

---

## 7. De lokale installatie bijwerken

De cache wordt ververst door het online commando opnieuw uit te voeren met `--refresh`, gevolgd door `Ctrl+C` na het opstarten:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Na een update laadt **Refresh** in de MCP-instellingen de lijst met tools opnieuw. Nieuw toegevoegde of hernoemde tools worden gecontroleerd voordat ze worden ingeschakeld.

Zie **[MCP tool handling](./mcp-tools.md)** voor globale schakelaars, uitvoeringslimieten, servicestatus, vernieuwingsgedrag en algemene probleemoplossing. De voorbeelden voor Wikipedia en Yahoo Finance staan in **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.