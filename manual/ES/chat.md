# Espacio de trabajo de chat

---

| <a href="../chat.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/chat.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/chat.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/chat.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./chat.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/chat.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/chat.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/chat.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/chat.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/chat.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

La página Home es el espacio de trabajo de chat. Contiene el selector de modelo, el system prompt, los controles de generación, los archivos adjuntos, las pestañas de chat, las conversaciones guardadas, la búsqueda y las herramientas MCP.

<img src="../chat/chat-main.jpg" width="82%" alt="Página Home de CairnMark con el espacio de trabajo de chat, el selector de modelo y el compositor">

## Contenido

1. [Primeros pasos](#1-getting-started)
2. [Controles de generación](#2-generation-controls)
3. [Conversaciones](#3-conversations)
4. [Respuestas](#4-replies)
5. [Archivos adjuntos](#5-attachments)
6. [Herramientas MCP](#6-mcp-tools)
7. [Búsqueda y etiquetas](#7-search-and-tags)
8. [Solución de problemas](#8-troubleshooting)

**Búsqueda rápida**

| Tema | Sección |
| --- | --- |
| Selección de modelo por capacidad, velocidad o calidad | [1.2](#12-model-list-filters) |
| Adaptadores LoRA | [1.4](#14-lora-adapters-llamacpp) |
| Decodificación especulativa | [1.5](#15-speculative-decoding-llamacpp) |
| Limitar el tamaño de contexto | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Ajustes independientes por chat | [3.2](#32-per-tab-setup) |
| Comparar modelos con un mismo prompt | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Detección de amenazas en la respuesta | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Localizar mensajes antiguos | [7](#7-search-and-tags) |
| Copia de seguridad y transferencia de chats | [3.6](#36-save-load-import-and-export) |
| Comprobación gramatical de archivos adjuntos de texto/Markdown | [5.2](#52-grammar-check-languagetool) |
| Limitar las herramientas ofrecidas a un modelo | [6](#6-mcp-tools) |

---

## 1. Primeros pasos

### 1.1 Primer mensaje

Un mensaje requiere un modelo activado. Los proveedores y los modelos se activan en **[Setup models](model-setup.md)**. El modelo se elige en **Active model for the chat**. El system prompt y los ajustes de generación son opcionales. **Send** envía el mensaje.

Cada burbuja del asistente muestra el proveedor, el modelo, el tiempo de respuesta, el recuento de tokens y el cuerpo de la solicitud (**Show API request body**). **Use this model** vuelve a seleccionar el modelo de la burbuja si sigue disponible.

<img src="../chat/dialog-01.jpg" width="82%" alt="Conversación de chat con detalles de la respuesta del asistente">

### 1.2 Filtros de la lista de modelos

Los botones de proveedor situados sobre el selector limitan la lista a un proveedor. La fila de iconos inferior filtra por capacidad, velocidad y calidad. Un icono se vuelve verde cuando su filtro está activado y gris cuando está desactivado.

| Filtro | Niveles | Lógica |
| --- | --- | --- |
| Capacidad | image, video, audio, tools, reasoning, speculative decoding | **AND**: image + speculative decoding lista solo los modelos que tienen ambos |
| Velocidad | cinco niveles (4.5) | **OR**: sin selección o con los cinco seleccionados, el filtro se desactiva |
| Calidad | cara feliz por encima de 4, cara neutra entre 3 y 4, cara triste por debajo de 3 (4.6) | **OR**: los modelos sin valor de calidad se ocultan mientras cualquier icono esté activado. Los tres iconos listan todos los modelos con un valor de calidad. Sin selección, el filtro se desactiva |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Lista de modelos filtrada por iconos de proveedor, capacidad, velocidad y calidad">

El proveedor, la capacidad, la velocidad, la calidad y la búsqueda por nombre se combinan con **AND**. El resultado puede estar vacío.

### 1.3 Configuración guardada

**Save setup** almacena el modelo seleccionado, el system prompt, la temperatura, el top p, el top k, el min p, la seed y el límite de mensajes recientes. La ventana modal de parámetros adicionales queda excluida.

<img src="../chat/chat-setup.jpg" width="30%" alt="Botón Save setup y valores del formulario guardados">

### 1.4 Adaptadores LoRA (llama.cpp)

**LoRA setup**, debajo del selector de modelo, administra los adaptadores LoRA del modelo llama.cpp seleccionado.

<img src="../chat/chat-lora.jpg" width="40%" alt="Controles de chat: opciones de streaming, reasoning, contexto y compactación">

| Acción | Comportamiento |
| --- | --- |
| Open | Comprueba si el modelo aporta datos LoRA. Sin datos LoRA, la ventana modal muestra un mensaje. |
| Load | Aplica los ajustes LoRA guardados del modelo. Sin ajustes guardados, se listan los adaptadores cargados actualmente en llama.cpp. |
| Reload LoRA list | Vuelve a leer la lista de adaptadores desde llama.cpp y sustituye la lista en la ventana modal. |
| Fila del adaptador | Interruptor On/Off y `scale` (paso `0.1`). Off fija la escala en `0` y desactiva el campo de entrada. On activa el campo de entrada con escala `1` de forma predeterminada. |
| Save LoRA setting | Almacena los interruptores y las escalas por modelo. |

Una solicitud de chat incluye los ajustes LoRA cuando el modelo tiene LoRA activado y existen ajustes guardados. Los adaptadores activados usan su escala guardada; los desactivados usan `0`.

Una respuesta muestra un icono LoRA junto al icono del cuerpo de la solicitud cuando alguna escala utilizada está por encima de `0`. El tooltip lista los nombres y las escalas. El marco de LoRA setup muestra el mismo icono cuando existen ajustes guardados.

### 1.5 Decodificación especulativa (llama.cpp)

La decodificación especulativa acelera la generación. Un mecanismo de borrador propone varios tokens y el modelo principal conserva los aceptados. CairnMark reconoce la especulación **MTP** configurada (incluido MTP integrado), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** y **n-gram**. Todos los mecanismos comparten un único icono de capacidad. Su tooltip indica el mecanismo detectado.

Al abrir **Set more parameters** para un modelo local de llama.cpp se detecta y se guarda su compatibilidad con la decodificación especulativa. El resultado guardado, incluido «unsupported», se reutiliza en aperturas posteriores. Tras un cambio en la configuración de inicio de llama.cpp, **Delete from local DB** seguido de la reapertura de la ventana modal repite la detección.

<img src="../chat/model-params.jpg" width="80%" alt="Controles de chat: opciones de streaming, reasoning, contexto y compactación">

El icono aparece junto a los modelos compatibles, en la cabecera **Additional model parameters** y como filtro debajo del selector de modelo del chat. El filtro lista solo los modelos con compatibilidad detectada. El icono indica que el modelo cargado está configurado para la especulación. No indica que una respuesta concreta haya aceptado tokens del borrador.

Una burbuja del asistente muestra el icono cuando su respuesta ha utilizado especulación. El tooltip da el nombre del mecanismo y los detalles informados por llama.cpp: número de tokens del borrador, número de tokens aceptados y porcentaje de aceptación.

Algunos modelos de borrador funcionan solo con un modelo base o un LoRA concreto. Solo las combinaciones documentadas son compatibles. Un LoRA emparejado y MTP se cargan en el mismo preset de llama.cpp, con la escala LoRA recomendada. El modelo de borrador queda fijo cuando se inicia la instancia del modelo. Las escalas LoRA pueden cambiar por solicitud.

llama.cpp puede detectar automáticamente un sidecar `mtp-*.gguf` almacenado junto al modelo principal, incluso cuando el preset activo no lo nombra. Las configuraciones especulativas y no especulativas separadas exigen que los sidecars se almacenen fuera del directorio del modelo principal y se referencien solo desde el preset especulativo. La especulación no se puede desactivar de forma fiable para una sola solicitud. Una ejecución no especulativa garantizada requiere una configuración de llama.cpp iniciada sin el mecanismo de borrador.

### 1.6 Contexto y parámetros por preset de llama.cpp

El tamaño de contexto de un modelo llama.cpp depende del preset de inicio activo (ajustes de memoria, GPU, caché o especulativos). CairnMark guarda el contexto y los parámetros del modelo por separado para cada preset.

**Set more parameters** lee y guarda el tamaño de contexto y los parámetros actuales del modelo local seleccionado. La etiqueta del modelo muestra el contexto guardado para el preset activo. El icono de información junto al id del preset muestra los detalles del preset.

Un preset distinto cuenta como una configuración distinta. El medidor de contexto muestra entonces un contexto desconocido y el indicador de **Set more parameters** se vuelve rojo hasta que se vuelvan a leer los parámetros para ese preset.

En la lista de modelos del chat, un punto rojo y un fondo cálido marcan los modelos cuyos parámetros no se han leído para el preset actual. La marca desaparece tras la lectura.

Un modelo que llama.cpp no puede cargar con el preset actual se marca como no disponible en la lista de modelos. El pequeño botón de desbloqueo junto al modelo borra la marca. A continuación se vuelven a leer los parámetros.

---

## 2. Controles de generación

<img src="../chat/chat-controls.jpg" width="80%" alt="Controles de chat: opciones de streaming, reasoning, contexto y compactación">

### 2.1 Streaming, caché, pesos, detección de amenazas y aborto

| Control | Efecto |
| --- | --- |
| **Stream responses** | Renderiza la respuesta como Markdown mientras se genera. Off: una burbuja de carga muestra el progreso de caracteres. Se guarda al enviar. |
| **Cache** | Caché de prompt. On: se reutiliza el inicio inalterado de la conversación, por lo que los seguimientos suelen empezar más rápido. Off: cada solicitud se procesa desde cero, lo que da tiempos comparables. |
| **Weights** | Da prioridad a la solicitud actual y al contexto más reciente frente a los turnos antiguos. Relevante para chats con varias solicitudes del usuario. Off (predeterminado): el historial se envía sin ponderar. El ajuste global se guarda al enviar. |
| **Thr. Det.** | Detección de amenazas y malware oculto en las respuestas del modelo. Activada de forma predeterminada. Off devuelve respuestas sin filtrar, por ejemplo para investigación en seguridad. |
| **Abort** | Detiene la solicitud activa y elimina el último mensaje sin respuesta. Los mensajes del asistente completados se conservan. |

El interruptor rojo **Thr. Det.** está junto a **Cache**, separado del resto de controles por una línea vertical. Su ajuste se guarda por modelo en **Send**. Cambiar el interruptor sin enviar no lo guarda. Al seleccionar otro modelo se carga el ajuste guardado de ese modelo, o **On** si no existe ninguno.

El ajuste guardado se aplica al modelo en todo CairnMark: chat, creación de benchmarks, ejecuciones de benchmark y otros flujos de trabajo de respuesta del modelo. Las páginas sin el interruptor muestran una insignia de escudo cerca del selector de modelo. Un escudo marcado significa que la detección está activada; un escudo tachado, desactivada. La detección reduce el riesgo del contenido de respuesta sospechoso. No identifica todas las respuestas maliciosas.

### 2.2 Reasoning

Para los modelos llama.cpp compatibles con el esfuerzo de razonamiento, aparece un interruptor **Reasoning** junto a **Stream responses**. On: se puede seleccionar un nivel ofrecido por el modelo (por ejemplo **low**, **medium**, **xhigh**). Off: el razonamiento interno se desactiva para la solicitud. El interruptor está desactivado tras cada recarga de la página.

El esfuerzo de razonamiento controla el razonamiento interno oculto. La longitud de la respuesta se limita con un parámetro de tokens máximos.

### 2.3 Contexto y compactación

El medidor de contexto estima los tokens de entrada y de salida en relación con el tamaño de contexto del modelo. Para un modelo local de llama.cpp, el tamaño se guarda por preset de inicio (1.6).

- **Prev. messages** conserva el número indicado de pares usuario/asistente recientes. **Send all previous** elimina el límite.
- **Compact** resume la conversación con el modelo. El resumen pasa a ser el nuevo punto de partida. La compactación automática se ejecuta en el porcentaje elegido cuando se conoce el tamaño de contexto. Los prompts se editan en `System-prompts/compress_system.md` y `compress_user.md`.
- El icono de papelera en una burbuja de resumen elimina el resumen. Los mensajes anteriores vuelven a ser contexto activo y ambos medidores se recalculan con el valor actual de **Prev. messages**.

---

## 3. Conversaciones

### 3.1 Pestañas de chat

Cada pestaña es una conversación independiente con sus propios mensajes, su medidor de contexto y su lista de archivos adjuntos.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Pestañas de chat sobre la conversación, con el botón para añadir pestaña">

- **+** crea una pestaña vacía (`Chat 1`, `Chat 2`, …). Se pueden tener abiertas un máximo de 10 pestañas.
- Haciendo doble clic en un título se renombra la pestaña. `Enter` o un clic en otro lugar guarda.
- Las pestañas y sus conversaciones sobreviven a una recarga. Una pestaña sin mensajes se descarta. Se muestra una pestaña vacía cuando ninguna pestaña tiene mensajes.
- La primera pestaña no se puede cerrar. **×** en las demás pestañas elimina la pestaña y sus mensajes. **Clear chat** hace lo mismo con la pestaña activa.

La búsqueda (7), el acordeón de archivos adjuntos (5.3), los valores de contexto y las acciones de chat guardado (3.6) se aplican a la pestaña activa.

### 3.2 Configuración por pestaña

El icono de engranaje a la izquierda de la cabecera de una pestaña abre **[tab name] tab related settings**.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Mensaje del usuario con los iconos Copy, Re-use y Answer again">

- **Enable tab setup:** activado, la pestaña usa su propia configuración. Desactivado, la pestaña usa el **Chat setup** global de la barra lateral derecha.
- La configuración de la pestaña contiene el modelo, LoRA (on/off y escala, a partir de los ajustes LoRA guardados del modelo), el system prompt, los parámetros de generación y los parámetros adicionales del modelo.
- **Prev. messages** / **Send all previous messages** sustituyen el ajuste global de historial para la pestaña. Los controles globales de historial quedan bloqueados mientras la configuración de la pestaña está activada. El contador de contexto usa el valor de la pestaña.
- **Weights** en **Generation parameters** sustituye al interruptor global **Weights** mientras la configuración de la pestaña está activada.
- **Set more parameters** parte de los parámetros globales guardados del modelo. **Set** guarda los valores locales de la pestaña; **Unset** los borra. Los parámetros globales permanecen sin cambios.
- **Save setup** almacena la configuración con la pestaña. Eliminar la pestaña elimina su configuración.

### 3.3 Acciones sobre los mensajes

Los mensajes del usuario tienen cinco iconos:

- **Copy** coloca el texto en el portapapeles.
- **Re-use** devuelve el mensaje al cuadro de mensajes para editarlo y reenviarlo.
- **Answer again** reenvía el mensaje con el modelo y los ajustes actuales y añade la respuesta como una pestaña de respuesta (3.4).
- **Edit** abre el texto de la solicitud en un editor en línea. **Resend** envía el texto editado con el modelo y los ajustes actuales y sustituye la respuesta activa de esa solicitud. **Cancel** cierra el editor sin modificar la solicitud ni la respuesta. Si la solicitud editada no se puede responder, la solicitud original permanece sin cambios.
- **Delete** elimina la solicitud y todas las respuestas del asistente relacionadas del chat. Si la solicitud tiene varias pestañas de respuesta, todas se eliminan a la vez. Al eliminar una solicitud, la selección de **Saved conversations** también se restablece al valor predeterminado.

<img src="../chat/chat-icons.jpg" width="90%" alt="Mensaje del usuario con los iconos Copy, Re-use y Answer again">

Al pasar el cursor sobre **Answer again** se previsualiza el contexto. Ambos medidores muestran los valores de la solicitud que se enviaría: el historial anterior a ese mensaje, el último resumen de compactación, **Prev. messages** (2.3), sin pares con 👎 (3.5), sin pestañas de respuesta no seleccionadas. Al alejar el puntero se restauran los valores actuales.

Cuando se reenvía una solicitud editada, la respuesta se actualiza en la respuesta activa y la selección de **Saved conversations** vuelve al valor predeterminado.

Las burbujas del asistente tienen **Raw** (respuesta sin formato) y **Copy**.

Atajos, listados sobre el cuadro de mensajes: `Enter` envía, `Shift+Enter` añade un salto de línea, `↑` edita el último mensaje.

### 3.4 Pestañas de respuesta

Cada **Answer again** añade una pestaña **Response n** debajo del mensaje, hasta 10 por solicitud.

<img src="../chat/chat-responses.jpg" width="90%" alt="Pestañas de respuesta debajo de un mensaje del usuario">

- Un clic en una pestaña cambia la respuesta. El tooltip indica el modelo.
- La última pestaña en la que se hace clic es la predeterminada de la solicitud y sigue activa tras una recarga.
- Una solicitud posterior envía solo la respuesta predeterminada de cada mensaje anterior (la primera si no se eligió ninguna), dentro del límite de **Prev. messages** (2.3).
- Cuando existe más de una respuesta, cada burbuja de respuesta muestra un pequeño icono de papelera en su esquina superior derecha. Elimina solo esa respuesta. Si tras eliminar queda una respuesta, esa respuesta restante se conserva y su icono de eliminación queda oculto; la última respuesta restante solo puede eliminarse con el icono de eliminación de la solicitud del usuario.
- **Answer again** reutiliza los archivos adjuntos originales y descarta los tipos que el modelo seleccionado no puede procesar (imagen, audio, vídeo).

### 3.5 Valoración del historial

Cada respuesta del asistente tiene dos pulgares en el extremo derecho de la fila inferior, junto al icono de etiqueta **#** (7.3):

- **👍 Use in history** (predeterminado) mantiene la respuesta en el historial y en el cálculo del contexto.
- **👎 Exclude from history** elimina la respuesta y su mensaje del usuario del historial enviado al modelo y de los medidores de contexto.

<img src="../chat/chat-history.jpg" width="90%" alt="Fila debajo de una respuesta con Raw, Copy, estrellas de valoración y pulgares de historial">

Se puede cambiar un pulgar en cualquier momento. El pulgar activo es azul y el inactivo, gris. Los medidores se actualizan de inmediato.

### 3.6 Guardar, cargar, importar y exportar

Todas las acciones se aplican a la pestaña activa.

| Acción | Efecto |
| --- | --- |
| **Save chat** | Almacena una copia con nombre. El título de la pestaña es el nombre predeterminado. |
| **Load** | Coloca en la pestaña el chat guardado seleccionado y renombra la pestaña. |
| **Replace** | Sobrescribe el chat guardado seleccionado con la conversación de la pestaña. |
| **Delete** | Elimina el chat guardado seleccionado y vacía la pestaña. |
| **Export** | Escribe un archivo JSON listo para importar en `Exported-chat/`. |
| **Import** | Valida un archivo exportado y a continuación sustituye el historial de la pestaña. |

Las burbujas de error, las capturas de enlaces (4.8) y las tarjetas de documentos (4.9) persisten a través de la recarga, la carga, la exportación y la importación.

El archivo `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` es un ejemplo para **Import**.

<img src="../chat/chat-controls.jpg" width="70%" alt="Botones Save chat, Load, Replace, Delete, Export e Import">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Selección de chat guardado y diálogo de importación o exportación">

---

## 4. Respuestas

### 4.1 Código, HTML y SVG

Las respuestas renderizan Markdown con bloques de código con resaltado de sintaxis.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Cabecera de bloque de código con etiqueta de idioma, Copy, Save y flecha del acordeón">

| Bloque | Control | Efecto |
| --- | --- | --- |
| Todo el código | **Copy** | Copia el código. |
| Todo el código | **Save** | Abre el diálogo de guardado del sistema y almacena solo el código, con una extensión acorde al idioma. |
| Todo el código | Flecha del acordeón | Contrae o expande el código fuente. Los bloques empiezan contraídos a 400 px con una barra de desplazamiento vertical. |
| HTML | **Show** / **Code** | Alterna entre una vista previa saneada en un marco aislado (sandbox) y el código fuente. |
| HTML | Icono de globo | Abre el HTML sin procesar en una nueva pestaña del navegador. |
| HTML | Icono de imagen (**Preview HTML**) | Muestra la página completa como vista previa flotante al pasar el cursor. Un clic abre el diálogo de guardado para un JPEG de la página. |
| SVG (` ```svg `) | **Show** / **Code** | Alterna entre la imagen vectorial renderizada y el código fuente. |

Una vista previa de HTML o SVG renderizado conserva su altura completa. La flecha del acordeón queda desactivada hasta que **Code** se vuelve a mostrar.

<img src="../chat/html-preview.jpg" width="90%" alt="Bloque de código HTML con los controles Show, Save, Copy, open-in-new-tab y Preview HTML, y una vista previa flotante de la página">

<img src="../chat/chat-code02.jpg" width="90%" alt="Respuesta HTML mostrada como vista previa renderizada en la burbuja del chat">

<img src="../chat/chat-code01.jpg" width="90%" alt="Respuesta HTML mostrada como código fuente resaltado en la burbuja del chat">

### 4.2 Exportación de tablas

Las tablas Markdown renderizadas tienen un pie de exportación. Cada icono exporta solo esa tabla:

| Icono | Salida |
| --- | --- |
| **PDF** | PDF A4 en vertical |
| **DOC** | RTF compatible con Word (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Tabla Markdown (`.md`) |

Cada icono abre el diálogo de guardado estándar, o una descarga del navegador cuando el diálogo no está disponible. La exportación a PDF requiere el paquete de Python `fpdf2`.

### 4.3 Exportación de la respuesta

El pie de la respuesta del asistente tiene cuatro iconos de exportación, a la izquierda de **Use history** / **Exclude history**:

| Icono | Salida |
| --- | --- |
| **TXT** | Texto legible sin formato (`.txt`, con el marcado eliminado) |
| **MD** | Markdown original (`.md`) |
| **PDF** | PDF A4 en vertical (`.pdf`) |
| **RTF** | RTF compatible con Word (`.rtf`) |

Cada icono abre el diálogo de guardado estándar, o una descarga del navegador cuando el diálogo no está disponible. El nombre del archivo es el nombre de la pestaña de chat activa. Las exportaciones a PDF y RTF conservan encabezados, listas, citas y bloques de código sin etiquetas Markdown/HTML. La exportación a PDF requiere el paquete de Python `fpdf2`.

### 4.4 Detalles de la respuesta

- Una solicitud fallida añade una burbuja de error roja con los mismos detalles que una respuesta correcta: proveedor, modelo, system prompt, cuerpo de la solicitud, tiempo.
- Un icono de herramienta junto a **Show API request body** marca las respuestas que han utilizado herramientas MCP. El tooltip lista las herramientas llamadas en el formato `provider::tool`.
- Un icono de decodificación especulativa marca las respuestas que han utilizado un mecanismo de borrador compatible. El tooltip muestra su tipo y los detalles disponibles sobre tokens del borrador, tokens aceptados y aceptación.

Dos líneas finas en la cabecera de la burbuja muestran:

- **Línea superior:** tokens de entrada + salida del intercambio en relación con el tamaño de contexto máximo del modelo. El color va del verde al azul y naranja hasta el rojo a medida que la línea se llena.
- **Línea inferior:** velocidad de la respuesta en comparación con la velocidad habitual de su modelo (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Cabecera de la burbuja del asistente con las líneas de los medidores de contexto y velocidad y el icono de herramienta">

Un tooltip en cada línea da los valores exactos. La línea de contexto es gris cuando el tamaño de contexto es desconocido. **Set more parameters** lee el tamaño de un modelo local.

### 4.5 Velocidad

La velocidad son tokens de salida por segundo. Se excluyen las respuestas fallidas, las respuestas con menos de 30 tokens de salida y las respuestas que han utilizado herramientas MCP.

**Velocímetro del modelo.** Un velocímetro aparece junto al nombre del modelo en las burbujas del asistente y en los menús desplegables de modelos.

- Velocidad del modelo = tokens de salida totales / tiempo total de respuesta.
- Un modelo es elegible a partir de 1000 tokens de salida totales. Los niveles aparecen cuando al menos tres modelos son elegibles. Antes de eso, el tooltip muestra solo tokens/s.
- El nivel compara el modelo con la velocidad mediana de los modelos elegibles:

| Nivel | Velocidad comparada con la mediana |
| --- | --- |
| Muy rápida | 2,0× o superior |
| Rápida | de 1,3× a menos de 2,0× |
| Media | de 0,77× a menos de 1,3× |
| Lenta | de 0,5× a menos de 0,77× |
| Muy lenta | por debajo de 0,5× |

El tooltip muestra tokens/s, la proporción respecto a la mediana y el número de respuestas. Los niveles varían hasta que se midan más respuestas. El filtro de velocidad de la lista de modelos (1.2) utiliza estos niveles.

<img src="../chat/speedomaters.jpg" width="50%" alt="Iconos de velocímetro que muestran los niveles de velocidad relativa del modelo">

**Línea de velocidad de la respuesta.** La línea inferior de la cabecera compara una respuesta con la velocidad habitual de su modelo (los totales del modelo sin esa respuesta):

| Velocidad de la respuesta frente a la habitual | Relleno de la línea |
| --- | --- |
| 0,25× | vacío |
| 0,5× | 25 % |
| 1× | 50 % |
| 2× | 75 % |
| 4× o más | 100 % |

Si el modelo tiene menos de 1000 tokens de salida sin la respuesta, la referencia es la mediana de los modelos elegibles. El tooltip muestra tokens/s, la proporción, la referencia y los tokens y el tiempo de la respuesta. Tras un cambio de modelo puede añadirse «Includes model load.».

### 4.6 Calidad del modelo

Cada respuesta del asistente, salvo una fallida, tiene una valoración de cinco estrellas en la fila inferior. **Raw** y **Copy** están a la izquierda; los pulgares del historial y el icono de etiqueta **#**, a la derecha.

- Las estrellas son grises y se vuelven azules al pasar el cursor. Los valores van de 0,5 a 5 en pasos de 0,5.
- Un clic guarda la valoración. Un clic sobre la misma valoración la borra.

<img src="../chat/qualitymeters.jpg" width="50%" alt="Iconos de velocímetro que muestran los niveles de velocidad relativa del modelo">

Un anillo de calidad aparece junto al velocímetro en cuanto un modelo tiene al menos 3 valoraciones. Se rellena proporcionalmente al resultado y muestra el resultado redondeado en el centro.

- **Resultado:** media ponderada. Cada modelo cuenta como si tuviera tres valoraciones adicionales de 3,5, de modo que una sola valoración no decide entre el mejor y el peor. Las valoraciones reales pesan más que las adicionales a medida que se acumulan.
- **Filtro:** la lista de modelos utiliza tres caras sonrientes: por encima de 4, de 3 a 4, por debajo de 3 (1.2).
- **Totales:** las valoraciones permanecen en los totales del modelo tras eliminar un chat. Importar un chat no vuelve a añadir sus valoraciones.

### 4.7 Imágenes, audio y vídeo en las respuestas

- **Imágenes:** las URL públicas directas de imágenes se muestran como vistas previas y conservan su enlace (límite de descarga de 25 MB). Los destinos en redes privadas y los sitios que requieren inicio de sesión, CAPTCHA, permiso de hotlink o un token con caducidad siguen siendo enlaces ordinarios.
- **Audio y vídeo:** las URL directas de audio se convierten en reproductores compactos. Las URL de visualización de YouTube y Vimeo compatibles se convierten en reproductores de vídeo. Las páginas de búsqueda y los hosts no compatibles siguen siendo enlaces.
- **Búsqueda inversa:** las vistas previas de imágenes subidas ofrecen **Google Lens**, **TinEye** y **Yandex**. Para las imágenes subidas, CairnMark abre la página de carga del proveedor y la imagen se envía allí. Para las imágenes externas públicas, CairnMark pasa la URL de la imagen al proveedor.

<img src="../chat/embedd-images.jpg" width="80%" alt="Vista previa de imagen en una respuesta, con botones de descarga y búsqueda inversa">

### 4.8 Capturas de pantallas de enlaces web

Al pasar el cursor sobre un enlace HTTP/HTTPS público puede mostrarse una captura de pantalla de 320 píxeles de alto. CairnMark captura hasta cinco páginas distintas por respuesta. Se omiten las páginas que no devuelven HTTP 200, que no son destinos públicos seguros o que cargan demasiado despacio.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Vista previa de la captura de pantalla mostrada al pasar el cursor sobre un enlace web">

Un clic derecho en el icono de herramienta del chat activa o desactiva **Capture webpage preview** y fija su tiempo de espera (1–30 segundos; activado y 2 segundos de forma predeterminada). Las demás opciones de ese diálogo se describen en **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.9 Documentos generados

Un documento creado por una herramienta MCP en `Generated-documents/` aparece en la respuesta como una tarjeta con el nombre del archivo y una acción de descarga. El contenido y las tarjetas se muestran sobre un separador; **Raw** y **Copy**, debajo de él.

Al pasar el cursor sobre una tarjeta, o sobre un documento en el acordeón de archivos adjuntos (5.3), se abre una vista previa flotante de hasta 480 × 600 píxeles. El puntero se desplaza hacia el panel para hacer scroll. La vista previa se cierra cuando el puntero abandona tanto el nombre como el panel.

- **PDF** se muestra directamente.
- **DOCX, ODT, texto, Markdown, JSON y CSV** se muestran como una vista HTML sencilla con encabezados, formato de texto, listas y tablas.

Las vistas previas funcionan sin LibreOffice. El original descargado proporciona la paginación exacta, los medios incrustados, los estilos avanzados y los formatos heredados como `.doc`.

---

## 5. Archivos adjuntos

### 5.1 Adjuntar archivos

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Botón de adjuntos en el compositor del chat">

Los archivos compatibles se comprueban antes de enviarse a un proveedor.

| Tipo | Tratamiento |
| --- | --- |
| Imágenes | Se redimensionan para la solicitud. Puede conservarse una vista previa local. |
| Vídeo | Se convierte a los FPS seleccionados. El análisis de audio opcional se envía como una segunda solicitud. |
| Audio | Se convierte a un formato compatible con el proveedor. |
| Documentos | Se envían como texto extraído. Si no se ha configurado un punto final de MinerU, solo están disponibles los archivos `.txt`, `.md` y `.json`. Cuando se configura un punto final de MinerU, una comprobación de disponibilidad habilita los tipos de documentos binarios compatibles; si el punto final no está disponible, la selección recae en `.txt`, `.md` y `.json`. Haz clic con el botón derecho del ratón en el icono del documento o de la carpeta para abrir la configuración de MinerU. |

La conversión de audio y vídeo requiere `ffmpeg` en el `PATH`.

Los interruptores de preferencia de medios se guardan por separado. Cancelar la ventana modal de parámetros descarta sus campos temporales. Guardar los conserva hasta que se recarga la página.

**Imagen**

<img src="../chat/media-01.jpg" width="70%" alt="Imagen adjunta a un mensaje del chat">
<img src="../chat/media-01a.jpg" width="70%" alt="Análisis de la imagen adjunta realizado por el modelo">

**Vídeo**

<img src="../chat/media-02.jpg" width="70%" alt="Vídeo adjunto con el ajuste de FPS">
<img src="../chat/media-02a.jpg" width="70%" alt="Análisis del vídeo adjunto realizado por el modelo">

**Audio**

<img src="../chat/media-03.jpg" width="70%" alt="Archivo de audio adjunto a un mensaje del chat">
<img src="../chat/media-03a.jpg" width="70%" alt="Análisis del audio adjunto realizado por el modelo">

### 5.2 Comprobación gramatical (LanguageTool)

Aparece un selector **Grammar check** cerca de los controles de adjuntos cuando se adjunta un archivo `.txt` o `.md` y el endpoint de LanguageTool configurado es accesible.

- **None** (predeterminado): sin comprobación gramatical.
- **Auto**: detecta el idioma automáticamente.
- **Código de idioma**: comprueba con el idioma seleccionado.

<img src="../chat/language-tool01.jpg" width="40%" alt="Language tool">

El interruptor **Level** activa una comprobación más estricta (`picky`). La comprobación normal, la predeterminada, suele ser adecuada para texto técnico.

El botón de engranaje abre **LanguageTool settings**:

- **API access**: **Endpoint URL** (obligatorio). **Username** y **Access token** son opcionales y se aplican a una cuenta oficial de la API de LanguageTool. Los ajustes guardados se utilizan en comprobaciones gramaticales posteriores.
- **Request parameters**: comprobaciones opcionales como **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** y **Dictionary**. Para manuales técnicos, desactivar `TYPOS` reduce los falsos positivos en nombres de productos y términos similares a código.

<img src="../chat/language-tool02.jpg" width="50%" alt="Language tool">

Con un idioma distinto de **None** seleccionado, el archivo de texto/Markdown adjunto se comprueba antes de enviarse. El texto corregido se utiliza para la solicitud. El archivo corregido se guarda y se ofrece como documento descargable en la respuesta.

### 5.3 Acordeón de archivos adjuntos del chat

Aparece una fila contraída de **Chat attachments** sobre la conversación cuando la pestaña activa contiene archivos o enlaces. Lista **Images**, **Audios**, **Videos**, **Documents** y **External links**.

- Los elementos locales muestran el nombre del archivo y una acción de descarga.
- Al pasar el cursor sobre el nombre de una imagen se muestra una vista previa flotante.
- Un archivo movido o eliminado conserva su nombre con un aviso **Missing**.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Acordeón de archivos adjuntos del chat que lista imágenes, documentos y enlaces">

Eliminar o vaciar una pestaña elimina solo las copias de vista previa que no utiliza ninguna otra pestaña ni ningún chat guardado. Los archivos de `Generated-documents/` nunca se eliminan con un chat. La carpeta se administra manualmente.

### 5.4 Carpeta por lotes

El icono de carpeta situado junto a **Uplad document** permite seleccionar una carpeta para el procesamiento por lotes. Al hacer clic con el botón izquierdo se inicia la selección de la carpeta. Cuando se configura un punto final de MinerU, se utiliza la misma comprobación de disponibilidad que para la carga de documentos: si MinerU está en línea, se cuentan los tipos de documentos compatibles; si no está disponible, solo se cuentan los archivos `.txt`, `.md` y `.json`. Sin un punto final de MinerU configurado, solo se cuentan los archivos `.txt`, `.md` y `.json`. Solo se incluyen los archivos de la carpeta seleccionada; las subcarpetas se ignoran.

Cuando se encuentran archivos compatibles, aparece un cuadro de carpeta con el nombre de la carpeta y `X files / N selected`. La flecha hacia arriba abre la lista de archivos compatibles. Los archivos se pueden seleccionar o deseleccionar individualmente; cuando se listan más de 3 archivos, un interruptor **All files** los selecciona o deselecciona a todos.

En **Send**, los archivos seleccionados se procesan uno a uno con el mismo prompt y la misma configuración. El progreso se muestra sobre el campo de entrada como `Processing: filename size 1/N`, con **Abort** para detener el lote. Los archivos basados en texto se envían como texto extraído. Los archivos binarios compatibles se procesan a través de MinerU antes de la solicitud cuando MinerU está disponible, igual que en la carga de un único documento. El cuadro de carpeta se elimina cuando termina el lote.

---

## 6. Herramientas MCP

El botón de herramientas aparece para los modelos compatibles con llamadas a herramientas. Con **Automatic tool scope** activado, una barra rápida junto al botón lista cada servicio activado. Un servicio abre su lista de herramientas. Las herramientas individuales se activan (LED rojo) o desactivan (LED gris) para la siguiente solicitud. Solo se envían al modelo las herramientas seleccionadas, lo que mantiene pequeñas las definiciones de herramientas.

<img src="../tools/tool-connect.jpg" width="35%" alt="Botón de herramientas del chat para conectar herramientas MCP">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Barra rápida de herramientas bajo el cuadro de mensajes, con LED de servicios y un desplegable de herramientas">

- **[MCP tool handling](mcp-tools.md)**: interruptores, estado y política global
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)**: la barra rápida en detalle
- **[Local SearXNG setup](tool-setup.md)**
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**

---

## 7. Búsqueda y etiquetas

La barra de búsqueda sobre las pestañas de chat busca en la pestaña activa. **Word search** coincide con el texto escrito. **Semantic search** coincide con el significado de las etiquetas de las respuestas.

<img src="../chat/searchbar.jpg" width="90%" alt="Barra de búsqueda con el interruptor de semantic search, los interruptores Body, tags, user, case y match, y el contador de resultados">

### 7.1 Buscar en un chat

1. **Search** o `Enter` ejecuta la consulta. La búsqueda no se ejecuta mientras se escribe.
2. **▲** y **▼** (que muestran la posición, por ejemplo 3/5), o `Enter` y `Shift+Enter`, se desplazan entre las coincidencias.
3. `Escape` o vaciar el campo de entrada restaura el chat completo. Mientras una búsqueda está activa, se ocultan los pares usuario/asistente sin coincidencia.

Sintaxis de la búsqueda por palabras: los términos sencillos deben coincidir todos (AND), `-term` excluye, `"phrase"` coincide exactamente. Las coincidencias se resaltan. La búsqueda no está disponible cuando la consulta está vacía o cuando **Body**, **#Tags** y **User** están todos desactivados.

| Control | Efecto |
| --- | --- |
| Interruptor **Semantic search** | On: encuentra respuestas por el significado de sus etiquetas. Off: búsqueda por palabras. Desactivado cuando el chat activo no tiene embeddings de etiquetas. Cuando existen embeddings, se restaura el último estado. |
| **Body** | Busca en el texto de las respuestas del asistente. |
| **#Tags** | Busca en las etiquetas de respuesta guardadas. Desactivado cuando el chat activo no tiene etiquetas guardadas. Cuando existen etiquetas, se restaura el último estado. |
| **User** | Incluye los mensajes propios del usuario (solo palabras y frases). |
| **C. Sens.** | Coincidencia sensible a mayúsculas y minúsculas. |
| **Match** | Coincidencia de palabra completa. |
| **▲ ▼** y contador | Coincidencia anterior o siguiente, y la posición entre todas las coincidencias. |
| Botón de engranaje | Abre **Tag and search settings** (7.2). |

La búsqueda semántica compara la consulta con las etiquetas de cada respuesta del asistente, por lo que una respuesta puede coincidir con palabras diferentes. Solo busca en las etiquetas. Las respuestas sin un embedding utilizable provocan un aviso (por ejemplo «Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used») y se buscan por palabras del cuerpo. Generar etiquetas o regenerar el embedding (7.3) las incluye.

<img src="../chat/search-results.jpg" width="90%" alt="Resultados de búsqueda con los pares de mensajes que no coinciden ocultos y un contador de coincidencias">

### 7.2 Ajustes de etiquetas y búsqueda

El botón de engranaje a la derecha de la barra de búsqueda abre **Tag and search settings**. **Save settings** guarda y cierra el diálogo.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Diálogo Tag and search settings con opciones de generación de etiquetas y de embeddings">

La búsqueda semántica requiere tres pasos:

1. Activar **Auto-generate tags** y seleccionar un **Tag model**.
2. Activar **Enable embeddings** y seleccionar un **Embedding model**.
3. Seleccionar **Save settings**.

Las nuevas respuestas reciben entonces etiquetas y embeddings automáticamente. Las respuestas existentes los reciben a través del icono de etiqueta (7.3).

**Generación de etiquetas**

| Ajuste | Efecto |
| --- | --- |
| **Auto-generate tags** | Crea etiquetas después de cada nueva respuesta del asistente. Requiere un modelo de etiquetas. Off: las etiquetas se crean solo a demanda (7.3). |
| **Tag model** | El modelo que redacta las etiquetas. Puede usarse cualquier modelo de chat de la lista. Un modelo pequeño y rápido es suficiente. |
| **Set tag generation parameters** | Parámetros solo para la generación de etiquetas. llama.cpp lista todos los parámetros que informa el servidor. Otros proveedores muestran temperatura, top p, top k, min p y max tokens. La generación de etiquetas se ejecuta sin reasoning, sin streaming ni herramientas MCP, y con la caché de prompt activada. |
| **Tag generation prompt** | Instrucciones enviadas al modelo de etiquetas. El predeterminado solicita de 3 a 30 palabras clave concisas y normalizadas en el formato `keyword1; keyword2; keyword3;`. |

**Embeddings y búsqueda semántica**

| Ajuste | Efecto |
| --- | --- |
| **Enable embeddings** | Genera y almacena embeddings para las etiquetas de las respuestas. Permanece desactivado hasta que se selecciona un modelo de embeddings. |
| **Embedding model** | Lista los modelos de la carpeta `embedding/`. La carpeta se administra manualmente. Un modelo pequeño como Qwen3-Embedding-0.6B es suficiente. |
| **Similarity threshold** | Puntuación mínima (de 0 a 1) para una coincidencia semántica. Los valores más altos devuelven menos coincidencias y más cercanas. |
| **Max semantic results** | Límite de coincidencias semánticas (de 1 a 100). |
| **Normalize embeddings** | Normaliza los vectores antes de la comparación. |

### 7.3 Etiquetas de respuesta

Las respuestas del asistente muestran un icono de etiqueta **#** junto a los pulgares del historial. El icono cambia según el estado de las etiquetas y del embedding de la respuesta.

- **Clic izquierdo** genera etiquetas para la respuesta. Un spinner muestra el progreso.
- **Clic derecho** abre **Response tags**:

| Acción | Efecto |
| --- | --- |
| Tag list | Edición manual de las etiquetas. |
| **Generate tags** | Muestra las nuevas etiquetas solo como vista previa. |
| **Save tags** | Las guarda, cierra el diálogo y crea el embedding cuando los embeddings están activados. |
| **Regenerate embedding** | Vuelve a construir el embedding a partir de las etiquetas guardadas con los ajustes de embedding actuales. Requiere etiquetas guardadas. |
| **Delete tags** | Elimina las etiquetas y el embedding. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Diálogo Response tags con la lista de etiquetas y los botones Generate tags, Regenerate embedding, Save tags y Delete tags">

Las etiquetas son palabras clave normalizadas separadas por punto y coma y un espacio, por ejemplo `python; async-io; error-handling;`. Las etiquetas guardadas sirven para ambas búsquedas: sus embeddings alimentan la búsqueda semántica y el texto de las etiquetas se busca por palabra clave cuando **#Tags** está activado (7.1).

---

## 8. Solución de problemas

| Problema | Causa y solución |
| --- | --- |
| El medidor de contexto no tiene máximo | El tamaño de contexto es desconocido. **Set more parameters** del modelo local lo lee. En llama.cpp, los parámetros se vuelven a leer tras un cambio del preset de inicio. Los modelos alojados pueden no informar de un tamaño. |
| MTP aparece tras iniciar un preset de llama.cpp sin MTP | El enrutador de llama.cpp puede detectar automáticamente un sidecar `mtp-*.gguf` junto al modelo principal. Mover el sidecar a un directorio aparte, referenciarlo solo desde el preset MTP y reiniciar llama.cpp lo evita. En CairnMark, eliminar los datos de parámetros locales guardados del modelo y volver a abrir **Set more parameters** actualiza la detección. |
| Falta la compatibilidad especulativa o se muestra un tipo antiguo | La detección se guarda en caché tras la primera comprobación, incluido un resultado de no compatibilidad. **Delete from local DB** en **Set more parameters**, seguido de reabrirlo mientras el preset de llama.cpp previsto está activo, repite la detección. |
| La conversión de medios falla | `ffmpeg` debe estar disponible en el terminal que inició CairnMark. Un archivo más pequeño o menos FPS en el vídeo pueden ayudar. |
| Se rechaza un chat importado | Solo se aceptan archivos JSON exportados por CairnMark. El contenido no válido o demasiado grande se rechaza y la conversación actual permanece sin cambios. |
| El interruptor **Semantic search** está desactivado | El chat activo no tiene embeddings de etiquetas. Active los embeddings (7.2) y genere etiquetas (7.3). |
| El interruptor **#Tags** está desactivado | El chat activo no tiene etiquetas guardadas. Genere y guarde etiquetas (7.3). |
| La búsqueda semántica omite algunas respuestas | Estas respuestas no tienen un embedding utilizable y se buscan por palabras del cuerpo. Genere etiquetas o regenere el embedding (7.3). |