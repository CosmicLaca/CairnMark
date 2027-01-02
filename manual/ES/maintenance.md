<a id="maintenance"></a>
# Mantenimiento

---

| <a href="../maintenance.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/maintenance.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/maintenance.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/maintenance.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./maintenance.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/maintenance.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/maintenance.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/maintenance.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/maintenance.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/maintenance.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:-------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                    <sub>ENG</sub>                                                     | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

La página Maintenance inspecciona y corrige datos locales: perfiles de modelos, archivos JSON de benchmarks y conversaciones de chat guardadas o exportadas. Sirve para la resolución de problemas.

---

## Contenido

1. [Descripción general](#1-overview)
2. [Información del sistema](#2-system-info)
3. [Datos del modelo](#3-model-data)
4. [Benchmarks](#4-benchmarks)
5. [Editor de valores JSON](#5-json-value-editor)
6. [Conversaciones](#6-conversations)
7. [Notas y seguridad](#7-notes-and-safety)

**Búsqueda rápida**

| Tema | Sección |
| --- | --- |
| Barra OS/CPU/RAM/GPU/VRAM | [2](#2-system-info) |
| Detalles del preset/perfil y actualización | [3.2](#32-preset-actions) |
| Indicador LoRA y configuración de LoRA | [3.3](#33-lora) |
| Filas de presets con error/incompatibles | [3.4](#34-failed-presets) |
| Nombre legible del preset (en lugar del hash) | [3.5](#35-friendly-preset-name) |
| Delete / remove answers / remove scores | [4.2](#42-file-actions) |
| Editar solo los valores JSON | [5](#5-json-value-editor) |
| Chats guardados (base de datos) | [6.1](#61-saved) |
| Archivos JSON de chats exportados | [6.2](#62-exported) |

---

<a id="1-overview"></a>
## 1. Descripción general

El selector **Features** permite alternar entre tres vistas. La página se abre en **Model data**.

| Área | Finalidad |
| --- | --- |
| **Model data** | Lista las familias de modelos llama.cpp detectadas y sus datos de preset/perfil guardados. Los presets se pueden actualizar o eliminar. |
| **Benchmarks** | Lista los archivos JSON de benchmarks según su estado de progreso. Mantenimiento a nivel de archivo: eliminar, restablecer respuestas o puntuaciones, editar valores JSON. |
| **Conversations** | Lista las conversaciones de chat guardadas y exportadas y edita su contenido JSON. |

---

<a id="2-system-info"></a>
## 2. Información del sistema

La barra **System** en la parte superior muestra una instantánea estática de la máquina local:

`OS | CPU | RAM | GPU | VRAM`

Los valores son de solo lectura. La barra documenta el entorno de ejecución para comparar el comportamiento de los modelos y los perfiles.

---

<a id="3-model-data"></a>
## 3. Datos del modelo

Los datos del modelo se agrupan por familia de modelos. Al expandir una familia se muestran sus filas de preset/perfil guardadas.

| Columna | Significado |
| --- | --- |
| **Preset** | Hash del preset/perfil guardado, o el nombre legible del preset cuando se ha definido uno. El icono de información abre un comentario emergente con los detalles del perfil. Al situar el cursor sobre un nombre legible se muestra el hash original. |
| **Size** | Tamaño del archivo del modelo, cuando está disponible. |
| **VRAM (MiB)** | Valor de VRAM estimado o registrado, cuando está disponible. |
| **Ctx.** | Tamaño del contexto. |
| **Inp.** | Ajuste relacionado con la entrada. |
| **Flash Att.** | Estado de flash attention. |
| **MMap** | Estado de memory-map. |
| **Kv. off.** | Estado de KV offload. |
| **LoRA** | Indicador de la configuración de LoRA guardada. |
| **Spec. dec.** | Compatibilidad y estado de la decodificación especulativa. |
| **Refresh** | Vuelve a leer los datos del preset activo desde el endpoint local del modelo. |
| **Delete** | Elimina la fila del preset/perfil guardado. |

### 3.1 Comentario emergente del preset

El icono de información junto a un preset muestra los detalles del perfil guardado: nombre del modelo, VRAM, contexto, indicadores, decodificación especulativa y otros valores. El comentario emergente se desplaza cuando el contenido es largo.

### 3.2 Acciones del preset

| Acción | Disponibilidad | Efecto |
| --- | --- | --- |
| **Refresh active preset** | Solo en la fila del preset llama.cpp activo | Lee las propiedades actuales del modelo y actualiza los datos del preset/perfil guardado. |
| **Delete preset** | En las filas donde se permite la eliminación | Elimina de forma permanente el archivo JSON del preset/perfil guardado, tras la confirmación. |

### 3.3 LoRA

- `-` indica que la fila no tiene datos de LoRA guardados.
- Un indicador LoRA significa que existe una configuración de LoRA guardada. Al situar el cursor sobre el indicador se muestra la configuración de LoRA guardada.
- En la fila del preset **activo**, el indicador abre el modal de configuración de LoRA, que sigue el mismo flujo que en Chat. Las demás filas son solo de consulta.

### 3.4 Presets con error

Aparece una fila de preset con error cuando no se ha podido cargar un preset/perfil llama.cpp guardado para el modelo o la configuración actuales. La causa es una situación de compatibilidad entre modelo y preset, y no un error de la aplicación.

| Aspecto | Significado |
| --- | --- |
| **Fila atenuada** | El preset/perfil guardado está marcado como con error o incompatible. |
| **`-` en las columnas service y n_ctx** | No existe ninguna capacidad ni dato de contexto utilizable para ese preset. |
| **Delete** | Elimina los datos del preset/perfil guardado con error. |
| **Refresh** | Disponible solo cuando el preset con error es el preset llama.cpp activo actual. Vuelve a leer los datos del preset y del modelo desde el modelo en ejecución. |

### 3.5 Nombre legible del preset

Los hashes de los preset se mantienen en su lugar para que la correspondencia de presets sea exacta. Junto a ellos se puede añadir un nombre legible:

- Un doble clic en el hash o el nombre del preset en la columna **Preset** inicia la edición.
- **Enter** o un clic en cualquier otro lugar guarda el nombre. **Esc** lo cancela.
- Si se guarda un valor vacío, se elimina el nombre legible.

Con un nombre legible definido:

- Maintenance muestra el nombre legible en lugar del hash.
- Chat lo muestra en la etiqueta del preset del modelo, por ejemplo `fit_on::<preset_name>`.
- Un comentario emergente sobre el nombre muestra el hash original.

---

<a id="4-benchmarks"></a>
## 4. Benchmarks

La vista Benchmarks agrupa los archivos JSON de `Benchmark-prompts/` según su estado de progreso:

| Grupo | Significado |
| --- | --- |
| **Created** | El archivo de benchmark todavía no tiene `answers`. |
| **Answered** | Los elementos del benchmark contienen respuestas, pero no puntuaciones. |
| **Scored** | Las respuestas del benchmark contienen datos de puntuación. |

Los grupos están contraídos de forma predeterminada y se abren para mostrar sus archivos.

Una fila de archivo muestra el nombre del archivo, la etiqueta del modelo creador ("Creator model not recorded" cuando falta) y los iconos de acción. Al situar el cursor sobre una fila se muestran los metadatos guardados: categoría, dificultad, recuento de temas, número total de elementos y notas.

### 4.1 Abrir el editor JSON

El icono **Edit JSON values** de una fila de archivo abre el panel del editor a la derecha. La lista de archivos permanece a la izquierda.

### 4.2 Acciones sobre archivos

| Acción | Dónde se muestra | Efecto |
| --- | --- | --- |
| **Edit JSON values** | Todos los grupos | Abre el editor de valores JSON para el archivo. |
| **Remove scores** | Scored | Elimina `score`, `evaluation_status` y `scoring_method` de todas las respuestas, tras la confirmación. El archivo pasa a **Answered**. |
| **Remove answers** | Answered, Scored | Elimina todas las `answers` de los elementos del benchmark, tras la confirmación. El archivo pasa a **Created**. |
| **Delete** | Todos los grupos | Elimina de forma permanente el archivo JSON del benchmark, tras la confirmación. |

Las acciones destructivas requieren confirmación.

---

<a id="5-json-value-editor"></a>
## 5. Editor de valores JSON

El editor cambia **solo los valores**. Las claves y la estructura son de solo lectura.

### 5.1 Flujo de edición

1. **Edit JSON values** abre el archivo.
2. El árbol JSON se expande y se contrae.
3. El icono de **lápiz** junto a un valor lo abre para su edición como texto sin formato en un campo de entrada multilínea.
4. **Save (disquete)** aplica el valor en el editor. **Revert (flecha)** cancela esa edición de valor.
5. **Save JSON** en el pie del editor escribe los cambios en el archivo.

### 5.2 Comportamiento

- **Save** y **Revert** por cada cambio de valor alteran únicamente el estado del editor. El archivo permanece sin cambios hasta **Save JSON**.
- **Reset** en el pie restablece en el editor el contenido del archivo cargado o guardado por última vez.
- **Close** en el pie cierra el panel del editor.
- Los valores de cadena con saltos de línea muestran sus saltos en el modo de visualización.
- Las cadenas con bloques de código delimitados y los valores de respuesta con `answer_type: "code"` se representan como bloques de código en el modo de visualización. Al editar se cambian a texto sin formato.

---

<a id="6-conversations"></a>
## 6. Conversaciones

La vista Conversaciones da acceso a los datos JSON de chat en dos grupos:

| Grupo | Origen |
| --- | --- |
| **Saved** | Chats guardados almacenados en la base de datos local |
| **Exported** | Archivos JSON en la carpeta `Exported-chat` |

Los grupos están contraídos de forma predeterminada y se abren para mostrar sus elementos. Los encabezados de las pestañas se ordenan alfabéticamente, sin distinguir mayúsculas ni minúsculas.

### 6.1 Saved

Cada pestaña de chat guardado muestra un resumen:

| Campo | Significado |
| --- | --- |
| **Request-response pairs** | Número de solicitudes del usuario en el chat guardado |
| **Requests** | Número de mensajes del usuario |
| **Responses** | Número de mensajes del asistente |
| **Last saved** | Marca de tiempo de la última guarda en la base de datos local |
| **First request** | Marca de tiempo de la primera solicitud del usuario |
| **Last request** | Marca de tiempo de la última solicitud del usuario |

Debajo del resumen, el editor **JSON file editing** muestra el JSON del chat guardado seleccionado. Funciona igual que el editor JSON de benchmarks (sección 5): vista de árbol, edición en línea solo de valores, **Save JSON** y **Reset**. **Save JSON** actualiza el registro del chat guardado en la base de datos local.

### 6.2 Exported

Una pestaña de chat exportado muestra los mismos campos de resumen. **Last exported** toma su valor de la marca de tiempo del archivo JSON exportado.

Debajo del resumen, el editor **JSON file editing** muestra el contenido del archivo JSON exportado seleccionado. **Save JSON** actualiza el archivo correspondiente en `Exported-chat/`.

---

<a id="7-notes-and-safety"></a>
## 7. Notas y seguridad

- Las acciones de Maintenance modifican o eliminan archivos y datos locales. Las acciones Delete y Remove son irreversibles.
- El editor JSON corrige valores. No renombra claves ni reestructura el JSON.
- Las ediciones de conversaciones modifican los registros de la base de datos de chats guardados o los archivos JSON exportados.
- Una acción destructiva errónea solo se puede deshacer a partir de una copia de seguridad o de una copia de los archivos de benchmark o de perfil.