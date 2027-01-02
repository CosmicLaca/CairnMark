# ComfyUI MCP-Einstellungen und Verwendung

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <a href="../FR/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark stellt über den Dienst `comfyui-mcp` eine Verbindung zu einer vorhandenen ComfyUI-Installation her. Die Installation von ComfyUI, Modellen, Custom Nodes und dem MCP-Paket liegt außerhalb dieses Handbuchs und wird abgeschlossen, bevor CairnMark konfiguriert wird.

ComfyUI stellt seine lokale API bereit, normalerweise unter `http://127.0.0.1:8188`. CairnMark verwendet diesen Endpunkt für Health-Checks, die Verfolgung von Generierungen und den Abruf von Bildern.

> **Lokaler Zugriff:** Ein lokaler ComfyUI-Endpunkt bleibt an localhost gebunden, sofern Authentifizierung und sicherer Fernzugriff nicht bewusst konfiguriert werden. Ein Fernendpunkt empfängt Prompts, Workflows, hochgeladene Eingaben und generierte Medien.

## Dienstkonfiguration auf Anwendungsebene

**Home → MCP settings** listet den Dienst `comfyui` mit diesen anwendungsebenen Werten auf:

| Feld | Wert |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | Der vorhandene Befehl, der `comfyui-mcp` startet, üblicherweise `npx` |
| Args | Die vorhandenen Argumente für `comfyui-mcp`, üblicherweise `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` ist für normale MCP-Aufrufe ausreichend |

Das ComfyUI-Setup-Panel enthält diese Felder:

| Setup-Feld | Beispiel | Zweck |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | API-Adresse, die für Health-, Queue-, History- und Medienanfragen verwendet wird |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Optionaler Befehl, der ComfyUI startet, wenn die API zum Zeitpunkt des Tool-Aufrufs offline ist |
| API stop command | Leer | Optionales Stoppskript. Ein leeres Feld ist gültig |
| Test access | Button | Prüft, ob der Endpunkt erreichbar ist, ohne Medien zu generieren |

Start- und Stop-Befehle verwenden absolute Pfade. Schrägstriche und Windows-Rückstriche werden beide akzeptiert.

Das MCP-Timeout und das Warten auf die Bildgenerierung sind getrennt. `comfyui-mcp` gibt normalerweise schnell eine Prompt-ID zurück, daher ist ein 10-Sekunden-MCP-Timeout ausreichend. CairnMark wartet dann bis zu 300 Sekunden auf den eingereichten ComfyUI-Prompt, liest dessen Ausgabe aus der ComfyUI-History und lädt das Bild herunter.

## Automatischer Start und Stopp

Die Start- und Stop-Befehle sind optional. CairnMark prüft den Endpunkt, wenn ein aktiviertes ComfyUI-Tool aufgerufen wird:

- **Endpunkt online:** ComfyUI wird als extern gestartet behandelt. CairnMark führt den Start-Befehl nicht aus, beansprucht den Prozess nicht und stoppt ihn später nicht.
- **Endpunkt offline, Start-Befehl gespeichert:** CairnMark startet ComfyUI, ohne ein weiteres Terminalfenster zu öffnen. Das Aktivitätslabel des Assistenten zeigt **Starting ComfyUI...**. Der MCP-Tool-Call folgt, sobald die API antwortet.
- **Lebensdauer:** Eine für eine Anfrage gestartete Abhängigkeit bleibt über alle Tool-Call-Runden dieser Anfrage hinweg verfügbar. Sie wird nach der Assistentenantwort oder nach einem Fehler gestoppt. Nur ein Prozess, der von CairnMark für diese Anfrage gestartet wurde, wird gestoppt. Ein Dienst, der bereits online war, bleibt unberührt.
- **Shutdown:** Ein gespeicherter API-Stop-Befehl wird ausgeführt, bevor CairnMark seinen eigenen Prozessbaum beendet. Bei einem leeren Stop-Feld sendet CairnMark ein Ctrl+C-Unterbrechungssignal an die Prozessgruppe und verwendet erzwungene Beendigung nur als Fallback.

Im Schnellmenü des automatischen Tool-Umfangs bleibt ein offlineer Dienst mit konfiguriertem Start-Befehl auswählbar und zeigt den Auto-Start-Status an. Ein offlineer Dienst ohne Start-Befehl ist nicht verfügbar, bis sein Endpunkt erreichbar ist.

## Auswahl von ComfyUI-Subtools

`comfyui-mcp` stellt viele Tools bereit. Es wird nicht empfohlen, alle davon für die normale Bildgenerierung zu aktivieren, da jedes aktivierte Schema Modell-Kontext verbraucht und dem Modell zusätzliche Auswahlhandlungen bietet.

Empfohlene kleine Profile:

| Ziel | Diese Subtools aktivieren | Hinweise |
| --- | --- | --- |
| Generierung mit einem bekannten Checkpoint | `generate_image` | Kleinstes und empfohlenes Profil. CairnMark wartet und fügt das Ergebnis automatisch an |
| Installierte Checkpoints ermitteln | `list_local_models` | Vorübergehend aktiviert und nach dem Kopieren des exakten Dateinamens deaktiviert |
| Einen Job oder ein älteres Bild manuell prüfen | `queue`, `get_image` | Für die normale, von CairnMark verwaltete Generierung nicht erforderlich |
| Generierungs-Standardwerte speichern | `get_defaults` | Vorübergehend aktiviert, um Checkpoint- und Sampling-Standardwerte zu lesen oder zu speichern |
| Einen API-Workflow erstellen und ausführen | `create_workflow`, `enqueue_workflow` | Erweiterte Graph-Steuerung anstelle des High-Level-Generators |
| Einen vorhandenen Workflow verwenden | `get_workflow`, `enqueue_workflow` | Lädt einen Workflow und reicht seinen Graph im API-Format ein |
| Einen generierten Workflow speichern | `save_workflow` | Schreibt in die ComfyUI-Benutzer-Workflow-Bibliothek und kann denselben Dateinamen überschreiben |
| Image-to-image oder Referenzeingabe | `upload_image`, `generate_image` | Die Eingabe wird zuerst hochgeladen und anschließend über ihren ComfyUI-Dateinamen referenziert |
| Installierte Modelldateien prüfen | `list_local_models`, `model_metadata` | Die Metadatenprüfung ist aufwendiger. Die Kandidatenliste bleibt klein |

Destruktive oder administrative Tools (Modellentfernung, Queue-Löschung, Neustart, Custom-Node-Installation, Manifest-Anwendung) werden nur für die Anfrage aktiviert, die sie benötigt. Die exakten Argumente werden überprüft, bevor der Aufruf zugelassen wird.

Bei aktivierter Option **Automatic tool scope** wählt das Schnell-Akkordeon unter der Chat-Eingabe das aktuelle Profil aus. Eine rote LED kennzeichnet ein eingeschlossenes Subtool, eine graue LED ein ausgeschlossenes. Die Auswahl wird beim Senden der Nachricht gespeichert und nach einem Neuladen der Seite wiederhergestellt. Ein Klick nur auf eine LED speichert nichts.

## Einfache Text-to-image-Tests

Diese Prompts erfordern nur `generate_image`.

SD-1.x-Test mit einem exakten Checkpoint:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">

Test mit anderem Seed:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">

SDXL-Test, bei dem der Platzhalter durch einen exakten installierten Dateinamen ersetzt wird:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">

Ein expliziter Seed macht eine Generierung reproduzierbar. Derselbe Graph, derselbe Prompt, derselbe Checkpoint und derselbe Seed lassen ComfyUI seine gecachten Nodes wiederverwenden. Eine Terminal-Ausführungszeit in der Nähe von `0.01 seconds` ist daher ein erfolgreiches Cache-Ergebnis und kein Fehler. Ein geänderter Seed erzeugt einen neuen Lauf.

## Auflisten von Modellen ohne Überflutung der Antwort

Diese Prompts erfordern nur `list_local_models`, das vorübergehend aktiviert ist.

SDXL-Kandidaten:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">

SD-1.x-Kandidaten:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">

Gruppierte Kandidaten:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">

`list_local_models` gibt hauptsächlich Dateinamen und Modellkategorien zurück. Eine aus einem Dateinamen abgeleitete Architektur ist nur eine wahrscheinliche Klassifizierung. Für einen kleinen Kandidatensatz wird `model_metadata` vorübergehend aktiviert, und der Assistent verifiziert nicht mehr als fünf exakte Dateinamen.

## Standardwerte und wiederverwendbare Workflows

`get_defaults` wird vorübergehend aktiviert, um einen häufig verwendeten Checkpoint zu speichern:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="CairnMark-Chat-Arbeitsbereich">


Explizite Werte in einem späteren `generate_image`-Aufruf überschreiben die gespeicherten Standardwerte.

Ein generierter API-Workflow erfordert `create_workflow` und `enqueue_workflow`:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Ein gespeicherter Workflow erfordert `get_workflow` und `enqueue_workflow`:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Workflow-Tools dienen der Steuerung auf Node-Ebene. Für normale Text-to-image-Anfragen hat `generate_image` eine kleinere und zuverlässigere Aufrufsequenz.

## Ergebnisanzeige und lokale Dateien

Nachdem `generate_image` seine Prompt-ID zurückgegeben hat, führt CairnMark die restlichen Schritte aus, ohne dass das Modell abfragt oder einen Dateinamen errät:

1. Es wartet auf den passenden ComfyUI-History-Datensatz.
2. Es liest die erste generierte Bildreferenz.
3. Es ruft die originalen Bildbytes von ComfyUI ab.
4. Es speichert sie ohne Größenänderung oder Neukodierung als Vorschaukopie im Ordner `instance/preview`.

Die Assistentenblase zeigt die Vorschau mit den Steuerelementen für die größere Vorschau, die Rückwärtssuche zum Bild und den Download an. Die originale ComfyUI-Ausgabe verbleibt in ihrem eigenen Ausgabeverzeichnis. Der Chat verweist auf die Vorschaukopie, sodass gespeicherte und importierte Unterhaltungen ihre lokale Medienzuordnung beibehalten.

## Fehlerbehebung

| Problem | Ursache und Lösung |
| --- | --- |
| Dienst ist grau und nicht verfügbar | Es ist kein Start-Befehl gespeichert und der konfigurierte Endpunkt ist offline. ComfyUI wird manuell gestartet, oder es wird ein absoluter Pfad zum Start-Befehl gespeichert. |
| **Starting ComfyUI...** bleibt sichtbar | ComfyUI hat innerhalb des Startfensters nicht geantwortet. Sein Terminal zeigt Start- oder Custom-Node-Fehler. Endpunkt und Port werden überprüft. |
| Prompt wurde in 0,01 Sekunden ausgeführt | Die History wird geprüft, bevor sie als Fehler behandelt wird. Bei derselben festen Seed und demselben Workflow können alle Nodes gecacht sein, und die vorherige Ausgabe wird sofort zurückgegeben. |
| Der Assistent reicht dieselbe Generierung wiederholt ein | Für die normale Generierung ist nur `generate_image` aktiviert, und CairnMark wird neu gestartet. |
| Checkpoint nicht gefunden | Es wird der exakte relative Dateiname verwendet, den `list_local_models` meldet, einschließlich Unterordner und der Erweiterung `.safetensors`. |
| Es wird kein Bild angezeigt | Die ComfyUI-History muss eine Bildausgabe enthalten, die abgerufen werden kann. Die Ausgabe muss PNG, JPEG, WebP oder GIF sein. |
| Großer Tool-Kontext | Discovery-, Queue-, Workflow-, Modellverwaltungs- und Diagnose-Tools werden nach der Verwendung deaktiviert. Die Schnell-Auswahl des automatischen Umfangs enthält nur die Tools, die der nächste Prompt erfordert. |
| Die Anleitung erwähnt einen anderen Dienst | **Tool guidance template** verwendet eine allgemeine Formulierung und behält `{tools}` bei. Siehe das Beispiel unten. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

Zu globalen Tool-Schaltern, Ausführungsgrenzen und dem Verhalten des automatischen Umfangs siehe **[MCP tool handling](./mcp-tools.md)**.