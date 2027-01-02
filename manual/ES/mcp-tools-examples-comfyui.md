# Configuración y uso de ComfyUI en MCP

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark se conecta a una instalación existente de ComfyUI a través del servicio `comfyui-mcp`. La instalación de ComfyUI, los modelos, los nodos personalizados y el paquete MCP queda fuera del alcance de esta guía y se completa antes de configurar CairnMark.

ComfyUI expone su API local, normalmente en `http://127.0.0.1:8188`. CairnMark utiliza ese endpoint para las comprobaciones de estado, el seguimiento de la generación y la obtención de imágenes.

> **Acceso local:** Un endpoint local de ComfyUI permanece vinculado a localhost, salvo que se configuren de forma deliberada la autenticación y el acceso remoto seguro. Un endpoint remoto recibe prompts, flujos de trabajo, entradas subidas y medios generados.

## Ajustes del servicio a nivel de aplicación

**Home → MCP settings** lista el servicio `comfyui` con estos valores a nivel de aplicación:

| Campo | Valor |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | El comando existente que inicia `comfyui-mcp`, habitualmente `npx` |
| Args | Los argumentos existentes para `comfyui-mcp`, habitualmente `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` es suficiente para las llamadas MCP ordinarias |

El panel de configuración de ComfyUI contiene estos campos:

| Campo de configuración | Ejemplo | Función |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | Dirección de API utilizada para las solicitudes de estado, cola, historial y medios |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Comando opcional que inicia ComfyUI cuando la API está desconectada en el momento de la llamada a la herramienta |
| API stop command | Vacío | Script de detención opcional. Un campo vacío es válido |
| Test access | Botón | Comprueba que el endpoint sea accesible, sin generar medios |

Los comandos de inicio y detención utilizan rutas absolutas. Se aceptan tanto las barras diagonales como las barras invertidas de Windows.

El timeout de MCP y la espera de la generación de la imagen son independientes. `comfyui-mcp` normalmente devuelve rápidamente un ID de prompt, por lo que un timeout de MCP de 10 segundos es suficiente. A continuación, CairnMark espera hasta 300 segundos a que ComfyUI procese el prompt enviado, lee su salida del historial de ComfyUI y descarga la imagen.

## Inicio y detención automáticos

Los comandos de inicio y detención son opcionales. CairnMark comprueba el endpoint cuando se llama a una herramienta de ComfyUI activada:

- **Endpoint en línea:** se considera que ComfyUI se ha iniciado externamente. CairnMark no ejecuta el comando de inicio, no reclama el proceso y no lo detiene posteriormente.
- **Endpoint desconectado, comando de inicio guardado:** CairnMark inicia ComfyUI sin abrir otra ventana de terminal. La etiqueta de actividad del asistente muestra **Starting ComfyUI...**. La llamada a la herramienta MCP se realiza después de que la API responda.
- **Duración:** una dependencia iniciada para una solicitud permanece disponible en todas las rondas de llamadas a herramientas de esa solicitud. Se detiene tras la respuesta del asistente o tras un error. Solo se detiene un proceso lanzado por CairnMark para esa solicitud. Un servicio que ya estaba en línea permanece intacto.
- **Cierre:** un comando de detención de API guardado se ejecuta antes de que CairnMark finalice su propio árbol de procesos. Con el campo de detención vacío, CairnMark envía una interrupción de tipo Ctrl+C al grupo de procesos y utiliza la finalización forzada solo como recurso alternativo.

En el menú rápido del ámbito de herramientas automático, un servicio desconectado con un comando de inicio configurado sigue siendo seleccionable y muestra el estado de inicio automático. Un servicio desconectado sin comando de inicio no está disponible hasta que su endpoint sea accesible.

## Selección de subherramientas de ComfyUI

`comfyui-mcp` expone muchas herramientas. No se recomienda activar todas ellas para la generación ordinaria de imágenes, porque cada esquema activado consume contexto del modelo y añade posibles acciones entre las que el modelo debe elegir.

Perfiles pequeños recomendados:

| Objetivo | Activar estas subherramientas | Notas |
| --- | --- | --- |
| Generar con un checkpoint conocido | `generate_image` | Perfil más pequeño y recomendado. CairnMark espera y adjunta el resultado automáticamente |
| Descubrir los checkpoints instalados | `list_local_models` | Se activa temporalmente y se desactiva después de copiar el nombre de archivo exacto |
| Inspeccionar manualmente un trabajo o una imagen antigua | `queue`, `get_image` | No es necesario para la generación normal gestionada por CairnMark |
| Guardar los valores predeterminados de generación | `get_defaults` | Se activa temporalmente para leer o persistir los valores predeterminados de checkpoint y muestreo |
| Crear y ejecutar un flujo de trabajo de API | `create_workflow`, `enqueue_workflow` | Control avanzado del grafo en lugar del generador de alto nivel |
| Utilizar un flujo de trabajo existente | `get_workflow`, `enqueue_workflow` | Carga un flujo de trabajo y envía su grafo en formato de API |
| Almacenar un flujo de trabajo generado | `save_workflow` | Escribe en la biblioteca de flujos de trabajo del usuario de ComfyUI y puede sobrescribir el mismo nombre de archivo |
| Imagen a imagen o entrada de referencia | `upload_image`, `generate_image` | La entrada se sube primero y después se hace referencia a ella mediante su nombre de archivo de ComfyUI |
| Inspeccionar los archivos de modelo instalados | `list_local_models`, `model_metadata` | La inspección de metadatos es más costosa. La lista de candidatos se mantiene reducida |

Las herramientas destructivas o administrativas (eliminación de modelos, vaciado de la cola, reinicio, instalación de nodos personalizados, aplicación de manifiestos) se activan solo para la solicitud que las necesita. Los argumentos exactos se revisan antes de permitir la llamada.

Con **Automatic tool scope** activado, el acordeón rápido bajo el campo de chat selecciona el perfil actual. Un LED rojo marca una subherramienta incluida y un LED gris una excluida. La selección se guarda al enviar el mensaje y se restaura tras recargar la página. Hacer clic solo en un LED no la guarda.

## Pruebas básicas de texto a imagen

Estos prompts solo requieren `generate_image`.

Prueba de SD 1.x con un checkpoint exacto:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Prueba con una semilla distinta:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Prueba de SDXL, con el marcador de posición sustituido por un nombre de archivo instalado exacto:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Una semilla explícita hace que una generación sea reproducible. El mismo grafo, prompt, checkpoint y semilla permiten que ComfyUI reutilice sus nodos en caché. Por ello, un tiempo de ejecución en la terminal cercano a `0.01 seconds` es un resultado almacenado en caché correcto y no un error. Una semilla modificada produce una ejecución nueva.

## Listado de modelos sin saturar la respuesta

Estos prompts solo requieren `list_local_models`, activada temporalmente.

Candidatos de SDXL:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Candidatos de SD 1.x:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Candidatos agrupados:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

`list_local_models` devuelve principalmente nombres de archivo y categorías de modelos. Una arquitectura deducida de un nombre de archivo es solo una clasificación probable. Para un conjunto reducido de candidatos, `model_metadata` se activa temporalmente y el asistente verifica como máximo cinco nombres de archivo exactos.

## Valores predeterminados y flujos de trabajo reutilizables

`get_defaults` se activa temporalmente para guardar un checkpoint de uso frecuente:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">


Los valores explícitos en una llamada posterior a `generate_image` anulan los valores predeterminados guardados.

Un flujo de trabajo de API generado requiere `create_workflow` y `enqueue_workflow`:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Un flujo de trabajo guardado requiere `get_workflow` y `enqueue_workflow`:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Las herramientas de flujo de trabajo ofrecen control a nivel de nodo. Para las solicitudes ordinarias de texto a imagen, `generate_image` tiene una secuencia de llamadas más corta y más fiable.

## Visualización del resultado y archivos locales

Después de que `generate_image` devuelva su ID de prompt, CairnMark completa los pasos restantes sin que el modelo sondee ni adivine un nombre de archivo:

1. Espera el registro correspondiente del historial de ComfyUI.
2. Lee la primera referencia de imagen generada.
3. Obtiene los bytes de la imagen original desde ComfyUI.
4. Los almacena sin redimensionar ni volver a codificar como copia de vista previa en la carpeta `instance/preview`.

La burbuja del asistente muestra la vista previa con los controles de vista previa ampliada, búsqueda de imagen inversa y descarga. La salida original de ComfyUI permanece en su propio directorio de salida. El chat hace referencia a la copia de vista previa, de modo que las conversaciones guardadas e importadas conservan su asociación con los medios locales.

## Solución de problemas

| Problema | Causa y solución |
| --- | --- |
| El servicio aparece en gris y no está disponible | No hay ningún comando de inicio guardado y el endpoint configurado está desconectado. Se inicia ComfyUI manualmente, o se guarda una ruta absoluta del comando de inicio. |
| **Starting ComfyUI...** permanece visible | ComfyUI no respondió dentro de la ventana de inicio. Su terminal muestra errores de inicio o de nodos personalizados. Se verifican el endpoint y el puerto. |
| El prompt se ejecutó en 0,01 segundos | Se inspecciona el historial antes de tratarlo como un fallo. Con la misma semilla fija y el mismo flujo de trabajo, todos los nodos pueden estar en caché y la salida anterior se devuelve de inmediato. |
| El asistente envía la misma generación repetidamente | Solo se activa `generate_image` para la generación básica y se reinicia CairnMark. |
| No se encuentra el checkpoint | Se utiliza el nombre de archivo relativo exacto que informa `list_local_models`, incluidas las subcarpetas y la extensión `.safetensors`. |
| No aparece ninguna imagen | El historial de ComfyUI debe contener una salida de imagen que se pueda recuperar. La salida debe ser PNG, JPEG, WebP o GIF. |
| Contexto de herramienta grande | Las herramientas de descubrimiento, cola, flujo de trabajo, gestión de modelos y diagnóstico se desactivan después de su uso. La selección rápida del ámbito automático contiene solo las herramientas necesarias para el siguiente prompt. |
| La guía menciona otro servicio | **Tool guidance template** utiliza una redacción genérica y conserva `{tools}`. Véase el ejemplo siguiente. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

Respecto de los interruptores globales de herramientas, los límites de ejecución y el comportamiento del ámbito automático, véase **[MCP tool handling](./mcp-tools.md)**.