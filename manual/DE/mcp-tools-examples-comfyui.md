# ComfyUI MCP-Einstellungen und Verwendung

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="34"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"> | <img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"> | <img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"> | <img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <ins>**DEU**</ins> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Dieser Leitfaden verbindet CairnMark über den Dienst `comfyui-mcp` mit einer
bestehenden ComfyUI-Installation. Er behandelt nicht die Installation von
ComfyUI, Modellen, benutzerdefinierten Nodes oder dem MCP-Paket. Führen Sie
diese Schritte aus, bevor Sie CairnMark konfigurieren.

ComfyUI sollte seine lokale API bereitstellen, normalerweise unter
`http://127.0.0.1:8188`. CairnMark verwendet diesen Endpunkt für Health-Checks,
Generation-Tracking und das Abrufen von Bildern.

> **Lokaler Zugriff:** Halten Sie einen lokalen ComfyUI-Endpunkt an localhost
> gebunden, sofern Sie nicht absichtlich Authentifizierung und sicheren
> Fernzugriff konfiguriert haben. Ein Fernendpunkt empfängt Prompts,
> Workflows, hochgeladene Eingaben und generierte Medien.

## Anwendungsebenen-Diensteinstellungen

Öffnen Sie **Home → MCP settings**, wählen Sie den Dienst `comfyui` aus und
überprüfen Sie dessen anwendungsebenen Werte:

| Feld | Wert |
| --- | --- |
| Name | `comfyui` |
| Typ | Lokaler MCP-Dienst |
| Command | Der vorhandene Befehl, der `comfyui-mcp` startet, üblicherweise `npx` |
| Args | Die vorhandenen Argumente für `comfyui-mcp`, üblicherweise `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` ist für normale MCP-Aufrufe ausreichend |

Das ComfyUI-Setup-Panel enthält diese Felder:

| Setup-Feld | Beispiel | Zweck |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | API für Health-, Queue-, History- und Medienanfragen |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Optionaler Befehl, der verwendet wird, wenn die API zum Zeitpunkt des Tool-Calls offline ist |
| API stop command | Leer | Optionales Stoppskript; ein leeres Feld ist gültig |
| Test access | Button auswählen | Prüft `<endpoint>/system_stats`, ohne Medien zu generieren |

Verwenden Sie einen absoluten Pfad für einen Start- oder Stop-Befehl. Vorwärts-
schrägstriche und Windows-Rückwärts- schrägstriche werden beide im gespeicherten
Setup-Feld akzeptiert.

Das MCP-Timeout und das Warten auf die Bildgenerierung sind getrennt.
`comfyui-mcp` gibt normalerweise schnell eine Prompt-ID zurück, daher ist ein
MCP-Timeout von 10 Sekunden ausreichend. CairnMark wartet dann bis zu 300
Sekunden auf den eingereichten ComfyUI-Prompt, liest dessen Ausgabe aus
`/history` und lädt das Bild über `/view` herunter.

## Automatischer Start und Stopp

Die Start- und Stopp-Befehle sind optional. CairnMark prüft den Endpunkt, wenn
ein aktiviertes ComfyUI-Tool tatsächlich aufgerufen wird:

1. Wenn der Endpunkt bereits online ist, geht CairnMark davon aus, dass
   ComfyUI extern gestartet wurde. Es führt den Start-Befehl nicht aus,
   beansprucht nicht die Ownership dieses Prozesses und stoppt ihn später nicht.
2. Wenn der Endpunkt offline ist und ein API start command gespeichert ist,
   startet CairnMark diesen, ohne ein weiteres Terminalfenster zu öffnen, und
   zeigt **Starting ComfyUI...** in der Beschriftung der Assistentenaktivität an.
3. CairnMark wartet auf `/system_stats`, bevor es den MCP-Tool-Call ausführt.
4. Eine für die Anfrage gestartete Dependency bleibt über alle Tool-Call-Runden
   in dieser Anfrage hinweg verfügbar und wird dann nach der Assistentenantwort
   oder nach einem Fehler gestoppt.
5. Nur ein Prozess, der von CairnMark für diese Anfrage gestartet wurde, kommt
   für diesen automatischen Shutdown infrage. Ein Dienst, der bereits online war,
   bleibt unberührt.
6. Wenn ein API stop command gespeichert ist, führt CairnMark ihn aus, bevor es
   seine eigene Prozessstruktur beendet. Ist das Stop-Feld leer, sendet es einen
   Ctrl+C-Interrupt an die Prozessgruppe und verwendet erzwungene Beendigung nur
   als Fallback.

Im Schnellmenü des automatischen Tool-Scopes bleibt ein offlineer Dienst mit
konfiguriertem Start-Befehl auswählbar und verwendet den visuellen Zustand für
Auto-Start. Ein offlineer Dienst ohne Start-Befehl ist nicht verfügbar, bis sein
Endpunkt erreichbar ist.

## Auswählen von ComfyUI-Subtools

`comfyui-mcp` stellt viele Tools bereit. Aktivieren Sie nicht alle davon für die
gewöhnliche Bildgenerierung. Jedes aktivierte Schema verbraucht Model-Kontext und
gibt dem Modell mehr mögliche Aktionen zur Auswahl.

Empfohlene kleine Profile:

| Ziel | Diese Subtools aktivieren | Hinweise |
| --- | --- | --- |
| Generieren mit einem bekannten Checkpoint | `generate_image` | Kleinstes und empfohlenes Profil; CairnMark wartet und fügt das Ergebnis automatisch an |
| Installierte Checkpoints ermitteln | `list_local_models` | Vorübergehend aktivieren, dann deaktivieren, nachdem der genaue Dateiname kopiert wurde |
| Einen Job oder ein älteres Bild manuell prüfen | `queue`, `get_image` | Nicht erforderlich für die normale, von CairnMark verwaltete Generierung |
| Generierungs-Defaults speichern | `get_defaults` | Vorübergehend aktivieren, um Checkpoint- und Sampling-Defaults zu lesen oder zu speichern |
| Einen API-Workflow erstellen und ausführen | `create_workflow`, `enqueue_workflow` | Erweiterte Graph-Steuerung anstelle des High-Level-Generators |
| Einen vorhandenen Workflow verwenden | `get_workflow`, `enqueue_workflow` | Lädt einen Workflow und reicht seinen Graph im API-Format ein |
| Einen generierten Workflow speichern | `save_workflow` | Schreibt in die ComfyUI-Benutzer-Workflow-Bibliothek und kann denselben Dateinamen überschreiben |
| Image-to-Image oder Referenzeingabe | `upload_image`, `generate_image` | Laden Sie die Eingabe zuerst hoch und referenzieren Sie dann ihren ComfyUI-Dateinamen |
| Installierte Modelldateien prüfen | `list_local_models`, `model_metadata` | Die Metadateninspektion ist aufwendiger; halten Sie die Kandidatenliste klein |

Aktivieren Sie destruktive oder administrative Tools wie das Entfernen von
Modellen, das Leeren der Queue, Neustart, die Installation von Custom-Nodes und
das Anwenden von Manifesten nur für die Anfrage, die sie benötigt. Überprüfen Sie
die genauen Argumente, bevor Sie den Call zulassen.

Wenn **Automatic tool scope** aktiviert ist, verwenden Sie das schnelle
Akkordeon unter der Chat-Eingabe, um nur das aktuelle Profil auszuwählen. Die
rote LED bedeutet, dass ein Subtool enthalten ist; die graue LED bedeutet, dass
es ausgeschlossen ist. Die aktuelle Schnellauswahl wird beim Senden der Nachricht
in `instance/tools.db` gespeichert, nicht wenn eine LED angeklickt wird, und wird
nach dem Neuladen der Seite wiederhergestellt.

## Einfache Text-to-Image-Tests

Aktivieren Sie für diese Prompts nur `generate_image`.

SD-1.x-Test mit einem genauen Checkpoint:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="CairnMark chat workspace">

Test mit anderem Seed:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="CairnMark chat workspace">

SDXL-Test, bei dem der Platzhalter durch einen genauen installierten Dateinamen
ersetzt wird:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="CairnMark chat workspace">

Ein expliziter Seed macht eine Generierung reproduzierbar. Wenn Sie denselben
Graphen, Prompt, Checkpoint und Seed erneut einreichen, kann ComfyUI seine
gecachten Nodes wiederverwenden. Eine Terminal-Laufzeit in der Nähe von
`0.01 seconds` kann daher ein erfolgreiches Cache-Ergebnis sein und kein Fehler.
Ändern Sie den Seed, wenn Sie einen neuen Lauf testen.

## Modelle auflisten, ohne die Antwort zu überfluten

Aktivieren Sie vorübergehend nur `list_local_models`.

SDXL-Kandidaten:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="CairnMark chat workspace">

SD-1.x-Kandidaten:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="CairnMark chat workspace">

Gruppierte Kandidaten:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="CairnMark chat workspace">

`list_local_models` gibt primär Dateinamen und Modelkategorien zurück. Eine aus
einem Dateinamen abgeleitete Architektur ist nur eine wahrscheinliche
Klassifizierung. Aktivieren Sie für einen kleinen Kandidatensatz vorübergehend
`model_metadata` und bitten Sie den Assistenten, höchstens fünf genaue
Dateinamen zu verifizieren.

## Defaults und wiederverwendbare Workflows

Aktivieren Sie vorübergehend `get_defaults`, um einen häufig verwendeten
Checkpoint zu speichern:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="CairnMark chat workspace">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="CairnMark chat workspace">


Explizite Werte in einem späteren `generate_image`-Call überschreiben gespeicherte
Defaults.

Für einen generierten API-Workflow aktivieren Sie `create_workflow` und
`enqueue_workflow`:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Für einen gespeicherten Workflow aktivieren Sie `get_workflow` und
`enqueue_workflow`:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Verwenden Sie Workflow-Tools, wenn eine Steuerung auf Node-Ebene erforderlich
ist. Für normale Text-to-Image-Anfragen hat `generate_image` eine kleinere und
zuverlässigere Call-Sequenz.

## Ergebnisanzeige und lokale Dateien

Nachdem `generate_image` seine Prompt-ID zurückgegeben hat, führt CairnMark die
verbleibenden Schritte aus, ohne das Modell zum Pollen oder Raten eines
Dateinamens aufzufordern:

1. Warten auf den passenden `/history/<prompt_id>`-Datensatz;
2. Lesen der ersten generierten Bildreferenz;
3. Abrufen der Original-Bytes über den `/view`-Endpunkt von ComfyUI; und
4. Kopieren dieser Bytes ohne Skalierung oder Re-Encoding in das Verzeichnis
   `instance/preview` von CairnMark.

Die Assistentenblase zeigt die Vorschau mit den vorhandenen Steuerungen für die
größere Vorschau, die inverse Bildersuche und den Download an. Die ursprüngliche
ComfyUI-Ausgabe bleibt in ihrem eigenen Ausgabeverzeichnis. Die Vorschaukopie von
CairnMark wird vom Chat referenziert, damit gespeicherte und importierte
Konversationen ihre lokale Medienzuordnung beibehalten können.

## Fehlerbehebung

- **Dienst ist grau und nicht verfügbar:** Es ist kein Start-Befehl gespeichert
  und der konfigurierte Endpunkt ist offline. Starten Sie ComfyUI manuell oder
  speichern Sie einen absoluten Pfad zum Start-Befehl.
- **Starting ComfyUI... bleibt sichtbar:** ComfyUI hat `/system_stats` nicht
  innerhalb des Startfensters bereitgestellt. Prüfen Sie sein Terminal auf
  Start- oder Custom-Node-Fehler und überprüfen Sie Endpunkt und Port.
- **Prompt wurde in 0,01 Sekunden ausgeführt:** Sehen Sie in die History, bevor
  Sie dies als Fehler behandeln. Bei demselben festen Seed und demselben Workflow
  können alle Nodes gecacht sein und die vorherige Ausgabe kann sofort
  zurückgegeben werden.
- **Der Assistent reicht dieselbe Generierung mehrfach ein:** Aktivieren Sie für
  die grundlegende Generierung nur `generate_image` und starten Sie CairnMark
  neu, damit die automatische Logik für History- und Bildabruf aktiv ist.
- **Checkpoint nicht gefunden:** Kopieren Sie den genauen relativen Dateinamen,
  den `list_local_models` meldet, einschließlich Unterordner und der
  `.safetensors`-Erweiterung.
- **Es wird kein Bild angezeigt:** Bestätigen Sie, dass die ComfyUI-History eine
  Bildausgabe enthält, dass `/view` sie abrufen kann und dass die Ausgabe PNG,
  JPEG, WebP oder GIF ist.
- **Großer Tool-Kontext:** Schalten Sie Discovery-, Queue-, Workflow-,
  Model-Management- und Diagnose-Tools nach der Verwendung aus. Die Schnellauswahl
  des automatischen Scopes sollte nur die Tools enthalten, die der nächste Prompt
  benötigt.
- **Die Anleitung erwähnt einen anderen Dienst:** Bearbeiten Sie **Tool guidance
  template**, sodass es eine generische Formulierung verwendet und `{tools}`
  behält, zum Beispiel:

  ```text
  MCP tool access is enabled. Use only the tools listed below:
  {tools}
  ```

Globale Toolschalter, Ausführungslimits und das Verhalten des automatischen
Scopes finden Sie unter **[MCP tool handling](./mcp-tools.md)**.