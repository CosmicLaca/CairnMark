<a id="benchmark-workflow"></a>
# Flujo de trabajo de benchmark

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/benchmarks.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/benchmarks.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/benchmarks.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./benchmarks.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/benchmarks.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/benchmarks.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/benchmarks.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/benchmarks.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/benchmarks.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Los conjuntos de preguntas de benchmark se almacenan como archivos JSON sin formato propiedad del usuario. El flujo de trabajo abarca la creación de un conjunto, su exploración y edición, su ejecución frente a modelos, la puntuación de las respuestas registradas y la comparación de los resultados.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Navegador y vista previa de benchmark">

<hr>

<a id="contents"></a>
## Contenido

1. [Descripción general](#1-overview)
2. [Crear un benchmark](#2-create-a-benchmark)
3. [Explorar y editar archivos](#3-browse-and-edit-files)
4. [Ejecutar un benchmark](#4-run-a-benchmark)
5. [Revisión automática (opcional)](#5-auto-review-optional)
6. [Evaluar un benchmark](#6-evaluate-a-benchmark)
7. [Mostrar resultados](#7-show-results)
8. [Formato del archivo](#8-file-format)
9. [Límites actuales](#9-current-limits)
10. [Solución de problemas](#10-troubleshooting)

**Búsqueda rápida**

| Tema | Sección |
| --- | --- |
| Términos y tipos de respuesta | [1.3](#13-key-terms) |
| Generación de un conjunto de preguntas | [2.1](#21-steps) |
| Cambio de una respuesta esperada o de un ajuste de elemento | [3.3](#33-edit-an-item) |
| Ejecución de un archivo frente a un modelo | [4.1](#41-steps) |
| Comprobación de un elemento basada en el modelo | [5](#5-auto-review-optional) |
| Puntuación de las respuestas registradas | [6.1](#61-steps) |
| Método de puntuación por respuesta | [6.2](#62-how-each-answer-is-scored) |
| Marcas «Needs review» | [6.3](#63-scores-and-review-marks) |
| Comparación de modelos en gráficos o tablas | [7](#7-show-results) |
| Efecto de las ejecuciones y evaluaciones repetidas | [1.5](#15-reruns-and-locks) |
| Archivos que faltan | [10](#10-troubleshooting) |

---

<a id="1-overview"></a>
## 1. Descripción general

<a id="11-the-process-at-a-glance"></a>
### 1.1 El proceso de un vistazo

| Paso | Página | Resultado |
| --- | --- | --- |
| 1. Crear | **Create benchmark JSON** | Un archivo `.json` nuevo |
| 2. Explorar y editar | **Run benchmark** | Vista previa, detalles del archivo, ajustes de elementos editados |
| 3. Ejecutar | **Run benchmark** | Respuestas del modelo y tiempos de respuesta guardados en el archivo |
| 4. Revisar (opcional) | **Run benchmark**, encabezado del elemento | Correcciones propuestas para un elemento |
| 5. Evaluar | **Evaluate benchmark** | Puntuaciones añadidas a las respuestas registradas |
| 6. Mostrar | **Show benchmarks** | Gráficos, tablas y exportaciones |

<a id="12-prerequisites"></a>
### 1.2 Requisitos previos

- Hay un proveedor configurado y al menos un modelo activado en **Setup models**. Crear, ejecutar, revisar y evaluar requieren cada uno un modelo activado.
- La puntuación detallada de respuestas `open` mediante puntos clave requiere el modelo de embeddings local `Qwen3-Embedding-0.6B` ([6.2](#62-how-each-answer-is-scored)).

<a id="13-key-terms"></a>
### 1.3 Términos clave

| Término | Significado |
| --- | --- |
| **Item** | Una pregunta con su respuesta de referencia y sus ajustes, dentro de un tema. |
| **Reference answer** | La respuesta correcta validada (el campo `response`). Nunca se envía al modelo evaluado con el benchmark. |
| **Accepted answers** | Otras formas correctas de escribir la misma respuesta, por ejemplo `x = 10` para `10`. |
| **Answer type** | `exact`: un valor o nombre correcto. `numeric`: un número que puede estar redondeado dentro de una tolerancia. `open`: una explicación con muchas redacciones válidas. `code`: una implementación de código fuente cuya sintaxis y comportamiento se comprueban. |
| **Numeric tolerance** | La desviación permitida de una respuesta numérica, como fracción (`0.01` significa 1 %). Vacío significa que no hay tolerancia. |
| **Key points** | Afirmaciones breves que debe contener una buena respuesta `open`. Miden cuánto del contenido esperado cubre una respuesta. |
| **Score** | Un número entero de `0` a `100` que la evaluación añade a una respuesta del modelo. |
| **Needs review** | Una puntuación incierta. Sigue siendo utilizable y lleva una marca para su inspección manual ([6.3](#63-scores-and-review-marks)). |

<a id="14-where-files-are-kept"></a>
### 1.4 Dónde se guardan los archivos

| Ubicación | Contenido |
| --- | --- |
| `Benchmark-prompts/` | Archivos `.json` de benchmark. Solo se lee esta carpeta, no sus subcarpetas. |
| `Benchmark-prompts/logs/` | Registros opcionales de creaciones, ejecuciones y evaluaciones. |
| `System-prompts/` | Plantillas de prompt editables: `create_benchmark-SYSTEM.md` y `create_benchmark-USER.md`, `review_system.md` y `review_user.md`, `evaluate_benchmark-SYSTEM.md` y `evaluate_benchmark-USER.md`. |

<a id="15-reruns-and-locks"></a>
### 1.5 Nuevas ejecuciones y bloqueos

| Acción | Qué ocurre |
| --- | --- |
| Ejecutar de nuevo un archivo | Se añaden respuestas nuevas. Las respuestas anteriores se conservan. |
| Evaluar de nuevo | Solo se puntúan las respuestas sin `score`. Las puntuaciones existentes se conservan, incluida una vacía. |
| Abortar una evaluación | Las puntuaciones ya escritas se conservan. Una evaluación posterior continúa con las respuestas restantes. |
| Revisar automáticamente un elemento | No está disponible cuando cualquier respuesta del elemento tiene una puntuación o el elemento ha superado la revisión. |
| Aplicar una revisión | Guarda el estado de la revisión. Los cambios de campo propuestos permanecen solo en la vista hasta que el **Save** del elemento los escriba. |
| Evaluar de nuevo el mismo archivo | El registro de evaluación anterior de ese archivo se sustituye. |

---

<a id="2-create-a-benchmark"></a>
## 2. Crear un benchmark

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Página Create benchmark">

<a id="21-steps"></a>
### 2.1 Pasos

La página de creación admite estas entradas, en este orden:

1. Una categoría existente o una nueva.
2. Dificultad: Easy, Normal o Hard.
3. Un modelo activado.
4. Los tipos de respuesta permitidos y si las respuestas `open` detalladas pueden usar puntos clave.
5. Uno o más temas, cada uno con el número de pares pregunta-respuesta.
6. Los prompts de sistema y de usuario. Las ediciones se aplican solo a la creación actual.
7. La barra lateral **Benchmark setup** ([2.2](#22-settings)).
8. La generación del archivo.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Página Create benchmark">

El progreso sigue los temas mientras el modelo escribe. **Abort** en el aviso de progreso detiene la creación. El archivo nuevo se guarda en `Benchmark-prompts/` junto con su categoría, dificultad, prompt de generación y modelo.

<a id="22-settings"></a>
### 2.2 Ajustes

La barra lateral **Benchmark setup** de la derecha se aplica solo a la creación de benchmarks, no a Chat ni a Run benchmark.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Página Create benchmark">

| Ajuste | Efecto |
| --- | --- |
| **Desired answer type** | Cualquier combinación de `open`, `exact`, `numeric` y `code`, con al menos uno seleccionado. Los tipos elegidos se mezclan de forma uniforme a lo largo del archivo. Una referencia que sea código fuente se guarda siempre como `code`. Los cuatro están activados al inicio de cada visita. |
| **Allow detailed, long answers** | Disponible con `open`. Activado: los elementos `open` pueden incluir puntos clave. Desactivado: los elementos `open` no tienen puntos clave. Comienza activado. |
| **Generation parameters** | Temperature, Top P, Top K y Min P. Cada intento usa una semilla aleatoria nueva. |
| **More variants** | Activado: cada intento extrae Temperature, Top P, Top K y Min P al azar de rangos ([más abajo](#random-parameter-ranges)). Desactivado: se usan exactamente los valores introducidos. |
| **Similarity cutoff** | De `0.1` a `1.0`, con `0.8` como valor predeterminado. Un elemento nuevo demasiado similar a un elemento anterior del mismo tema se vuelve a intentar. Los valores más bajos son más estrictos. Si tres intentos siguen por encima del límite, se conserva el candidato menos similar y la generación continúa. |
| **Set more parameters** | Abre el cuadro de diálogo *Additional model parameters*. **Set** añade sus valores a las solicitudes de creación. **Unset** los elimina. |
| **Use LoRA** (llama.cpp) | Aparece cuando el modelo seleccionado tiene ajustes de LoRA guardados. Activado: se usan las escalas guardadas. Desactivado: los adaptadores permanecen cargados con escala `0`. |
| **Quick tool setting** | Selecciona las herramientas que el modelo puede usar durante la generación. Solo se listan las herramientas activadas a nivel de sistema. Un servicio puede seleccionarse completo o por herramienta. Comienza desactivado. |
| **Create log** | Escribe cada intento de solicitud, respuesta y candidato rechazado en `Benchmark-prompts/logs/`, agrupados por tema principal. Una creación interrumpida deja su registro. |
| **Save setup** | Almacena los parámetros de generación, More variants y sus rangos, Similarity cutoff y la opción Create log para la siguiente visita. |

El modelo seleccionado, las herramientas y la opción de LoRA se recuerdan en la creación.

<a id="random-parameter-ranges"></a>
#### Rangos de parámetros aleatorios

La rueda de ajustes junto a **More variants** abre el editor de rangos.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Página Create benchmark">

- Valores predeterminados: Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Límites: Temperature `0–2`, Top P y Min P `0–1`, Top K `0–200`. Cada mínimo no debe superar su máximo.
- **Save** en el editor aplica los rangos solo a la página actual. **Save setup** los conserva para la siguiente visita. **Cancel** descarta las ediciones.

<a id="23-how-generation-works"></a>
### 2.3 Cómo funciona la generación

- Cada elemento es una solicitud independiente al modelo. Solo se envían los prompts, sin historial de conversación.
- Cada elemento generado se comprueba antes de guardarse. Requiere una pregunta y una respuesta de referencia. Los campos de lista deben contener texto. Los elementos numéricos requieren una tolerancia de `0.001` a `0.05`; los demás, ninguna. Los elementos no válidos se vuelven a intentar (hasta cuatro intentos) y se sustituyen, de modo que se conserva el número de pares solicitado.
- Las respuestas aceptadas duplicadas y vacías se eliminan. Las referencias de código se guardan como código sin formato, sin cercas de Markdown. Las tareas de código numéricas deben contener un valor de entrada real.
- Las herramientas se usan solo cuando están seleccionadas en **Quick tool setting** y permitidas por la política global de herramientas.

---

<a id="3-browse-and-edit-files"></a>
## 3. Explorar y editar archivos

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Navegador y vista previa de benchmark">

<a id="31-browse-and-preview"></a>
### 3.1 Explorar y previsualizar

La página **Run benchmark** lista los archivos `.json` de `Benchmark-prompts/`. Sus filtros de categoría y dificultad usan los detalles guardados en cada archivo.

- Una tarjeta de archivo muestra el proveedor y el modelo que crearon el archivo (`provider::model`).
- El consejo emergente al pasar el cursor muestra la categoría, la dificultad, las notas (cuando están disponibles), cada tema principal con su número de elementos y el número total de elementos.
- **View benchmark** abre una vista previa de los temas, las preguntas, las respuestas de referencia y las respuestas registradas. No se ejecuta ningún modelo.

<a id="32-edit-file-details"></a>
### 3.2 Editar los detalles del archivo

Al seleccionar un archivo puede editarse su categoría, dificultad, notas, prompt de generación y nombre de modelo. Los nombres de categoría no distinguen entre mayúsculas y minúsculas. Una categoría creada antes de que ningún archivo la utilice se conserva.

<a id="33-edit-an-item"></a>
### 3.3 Editar un elemento

En la vista previa, cada elemento muestra campos editables debajo de su pregunta y su respuesta de referencia. Solo son editables los valores. La pregunta permanece sin cambios.

| Campo | Editor |
| --- | --- |
| `answer_type` | Selección de `open`, `exact`, `numeric` o `code` |
| `numeric_tolerance` | Un número, o vacío |
| `accepted_answers` | Lista de filas (añadir y quitar filas) |
| `key_points` | Lista de filas (añadir y quitar filas) |

- **Save** escribe los cambios del elemento actual en el archivo.
- **Reset** restaura los valores que tenía el elemento al cargarse.
- Las ediciones no guardadas se pierden cuando la vista previa se cierra o se recarga.
- El editor de texto de la respuesta de referencia guarda de inmediato.

---

<a id="4-run-a-benchmark"></a>
## 4. Ejecutar un benchmark

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Página Run benchmark">

<a id="41-steps"></a>
### 4.1 Pasos

La ejecución sigue este orden:

1. Se selecciona un archivo y se hace clic en **Create benchmark**. Pese a su etiqueta, el botón abre la configuración de la ejecución para el archivo.
2. Se elige un modelo en el panel **Create benchmark setup** de la izquierda. Solo se listan los modelos activados.
3. Se revisa el prompt de sistema.
4. Se ajusta la barra lateral **Benchmark setup** de la derecha.
5. El registro es opcional.
6. **Run benchmark** inicia la ejecución.

El aviso de progreso situado encima de la configuración muestra el elemento actual. **Abort** detiene la ejecución.

**Create benchmark setup** (izquierda) contiene el modelo y el prompt. **Benchmark setup** (derecha) contiene los parámetros de generación y las opciones que se aplican solo a las ejecuciones.

<a id="42-run-settings"></a>
### 4.2 Ajustes de la ejecución

- La barra lateral incluye Temperature, Top P, Top K, Seed y Min P, con un interruptor para aleatorizar la semilla.
- **Save setup** almacena estos valores y la opción **Create log** para la siguiente visita. Están separados de los ajustes de Chat y Create benchmark.
- **Set more parameters** aporta parámetros adicionales admitidos para los modelos que los necesitan. **Set** añade los valores del cuadro de diálogo a las solicitudes de ejecución. **Unset** los elimina.
- **Use LoRA** (llama.cpp) aparece cuando el modelo seleccionado tiene ajustes de LoRA guardados. Activado: las escalas de los adaptadores guardadas se usan en la ejecución. Desactivado: los adaptadores permanecen inactivos. El ajuste se guarda con la configuración de la página.
- **Quick tool setting** selecciona qué herramientas MCP activadas globalmente puede usar el modelo durante la ejecución. Puede seleccionarse un servicio completo o herramientas individuales. La selección se guarda con la configuración de la página.
- **Create log** activado escribe registros en `Benchmark-prompts/logs/`.

<a id="43-what-is-sent-and-saved"></a>
### 4.3 Qué se envía y se guarda

- Cada solicitud envía solo la pregunta del elemento. La respuesta de referencia y todos los demás campos permanecen locales.
- La respuesta del modelo, su nombre y el tiempo de respuesta se añaden a las respuestas del elemento. Una ejecución posterior añade más respuestas y nunca sobrescribe las anteriores.
- Todo el demás contenido del archivo se conserva.

---

<a id="5-auto-review-optional"></a>
## 5. Revisión automática (opcional)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Página Run benchmark">

La revisión automática comprueba las preguntas del benchmark y los datos de referencia antes de la evaluación. Está disponible en **View benchmark**, dentro de un tema desplegado:

- **Auto review** en el encabezado de un elemento comprueba un par pregunta-respuesta.
- **Auto review topic** en el encabezado del tema comprueba todos los elementos elegibles del tema.

Los elementos con un `score` de respuesta del modelo están bloqueados. Los elementos que superaron la revisión se omiten. Por lo tanto, una revisión posterior del tema comprueba solo los elementos sin revisar y los elementos con un cambio recomendado pendiente.

<a id="51-settings"></a>
### 5.1 Ajustes

El botón de rueda abre **Auto review settings**.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Página Run benchmark">

| Ajuste | Efecto |
| --- | --- |
| **Review model** | El modelo que realiza la revisión. |
| **Auto review system prompt** | Editable. **Reset to default** restaura el prompt original. |
| **Auto review user prompt** | Una vista previa editable, rellenada con el elemento (pregunta, otros campos, categoría, tema, dificultad). No se guarda. |
| **Set review generation parameters** | Parámetros solo para las revisiones. |
| **Use LoRA** | Aparece solo cuando el modelo de revisión tiene ajustes de LoRA guardados (véase [chat.md, sección 1.4](chat.md#14-lora-adapters-llamacpp)). Desactivado de forma predeterminada. El consejo emergente del icono lista los nombres y las escalas guardados. LoRA se aplica solo si el modelo de llama.cpp en ejecución lo admite. |

**Save settings** conserva el modelo de revisión, el prompt de sistema, los parámetros y la opción de LoRA. La revisión de elementos y la revisión de temas comparten estos ajustes. La rueda de cualquiera de los dos encabezados abre la misma configuración.

<a id="52-the-review-result"></a>
### 5.2 El resultado de la revisión

La revisión automática abre **Check the review**.

1. **Abort** detiene la revisión mientras el modelo responde.
2. Una revisión finalizada muestra una explicación breve y el cambio propuesto como un diff con números de línea.
3. El icono de solicitud muestra la solicitud que se envió. No se guarda.
4. **Edit**, **Save** y **Cancel** modifican la propuesta solo dentro del cuadro de diálogo.
5. **Apply** actualiza el elemento en la vista, incluida la respuesta de referencia. No escribe el archivo.
6. **Cancel** cierra el cuadro de diálogo sin cambios.

Guardar requiere dos pasos. Después de **Apply**, el botón **Save** del elemento escribe los cambios en el archivo ([3.3](#33-edit-an-item)).

- **Save** escribe la propuesta mostrada y marca el elemento como superado.
- **Reset** descarta la propuesta mostrada y restaura los valores leídos por última vez del archivo. La recomendación de la revisión se conserva.
- Cerrar o recargar la vista previa descarta una propuesta que se aplicó pero no se guardó.

Una revisión fallida muestra el error y desactiva **Apply**. El botón de depuración (ojo) muestra la respuesta sin procesar.

<a id="53-review-a-complete-topic"></a>
### 5.3 Revisar un tema completo

1. Se abre el acordeón del tema y su rueda de ajustes modifica la configuración de revisión compartida si es necesario.
2. **Auto review topic** inicia la revisión.
3. Cada resultado aparece en el cuadro de diálogo de revisión existente. La propuesta se aplica a los campos visibles de ese elemento, seguida de una breve pausa antes del siguiente elemento.
4. Un tema completado cierra el cuadro de diálogo automáticamente. Los elementos en rojo permanecen en la página para un **Save** o **Reset** individual.

Durante la ejecución, la página y la barra lateral quedan bloqueadas. **Abort** detiene los elementos restantes y deja el cuadro de diálogo abierto para inspeccionar el último resultado.

La revisión de temas nunca guarda los campos de referencia propuestos. Solo registra el estado de la revisión en el JSON. Todo cambio de contenido propuesto sigue siendo una edición no guardada hasta el **Save** del elemento.

<a id="54-status-lights"></a>
### 5.4 Luces de estado

| Luz | Significado | Acción requerida |
| --- | --- | --- |
| Gris | El elemento no tiene estado de revisión. | Revisión del elemento o del tema. |
| Rojo | El revisor recomienda un cambio. | Inspeccionar la propuesta visible y después **Save** o **Reset** del elemento. |
| Verde | La revisión superó, o la corrección recomendada se guardó. | Ninguna. |

---

<a id="6-evaluate-a-benchmark"></a>
## 6. Evaluar un benchmark

La página **Evaluate benchmark** añade puntuaciones a las respuestas registradas.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Página Run benchmark">

<a id="61-steps"></a>
### 6.1 Pasos

La evaluación sigue este orden:

1. Se selecciona un archivo. El consejo emergente lista su categoría, dificultad, notas y número de elementos.
2. **Evaluate benchmark** abre la configuración.
3. Se elige un modelo de lenguaje para las comparaciones con modelo de lenguaje.
4. Se elige un modelo de embeddings local cuando el archivo tiene elementos `open` de prosa breve con puntos clave. El modelo necesita una calibración integrada. El modelo calibrado inicial es `Qwen3-Embedding-0.6B`.
5. Los prompts de sistema y de usuario se revisan en **Prompt customization**. Las ediciones se aplican a las solicitudes de evaluación.
6. Se ajusta y opcionalmente se guarda la **Evaluation setup** de la derecha (parámetros de generación y **Create log**).
7. Comienza la evaluación.

Los ajustes de evaluación están separados de los ajustes de Chat, Create benchmark y Run benchmark. El aviso de progreso muestra el tema, el elemento y la respuesta actuales, y ofrece **Abort**.

La configuración del modelo de evaluación incluye los mismos controles **Use LoRA** y **Quick tool setting** que Create benchmark: las escalas de los adaptadores LoRA guardados (llama.cpp, cuando estén disponibles) y una selección de herramientas MCP activadas globalmente. Estas opciones se guardan con la Evaluation setup y se aplican solo a esta página.

<a id="62-how-each-answer-is-scored"></a>
### 6.2 Cómo se puntúa cada respuesta

Cada respuesta se puntúa con un método. El método depende del tipo de elemento, sus puntos clave y su tolerancia, su contenido y la longitud de la respuesta. Las respuestas de un mismo elemento pueden usar métodos distintos.

| Elemento | Método de puntuación |
| --- | --- |
| `exact`, sin tolerancia | **Comparación de texto:** coincidencia normalizada y estructurada, coincidencia de respuestas breves dentro de un texto más largo y similitud de texto |
| `exact` con tolerancia, o `numeric` | **Puntuación numérica** con unidades y tolerancia (una tolerancia `numeric` vacía cuenta como cero) |
| `open`, resultado estructurado breve | **Comparación ordenada:** cada salida requerida recibe un crédito proporcional, por ejemplo `50` para una de dos salidas |
| `open`, prosa breve con puntos clave | **Comparación de embeddings:** el modelo local mide en qué medida se cubren los puntos clave y las referencias aceptables |
| `open`, prosa larga | **Comparación con modelo de lenguaje:** el modelo juzga el significado frente a todas las fuentes de referencia |
| `open`, tarea de código | **Evaluación de código con modelo de lenguaje:** sintaxis y comportamiento solicitado |
| `code`, Python | **Comprobación de sintaxis y después modelo de lenguaje:** un Python no válido obtiene `0`. El código válido se juzga después por el comportamiento solicitado |
| `code`, otros lenguajes | **Evaluación de código con modelo de lenguaje** sin la comprobación de sintaxis |
| Cualquier otra combinación | Queda sin puntuar |

- Un signo de división dentro de una fórmula sigue formando parte de la fórmula.
- La similitud de texto ayuda con las variantes de redacción y de fórmulas. No decide la corrección numérica, porque una respuesta numéricamente errónea puede parecer similar como texto.
- Una sintaxis de Python válida no demuestra que el código funcione, por lo que una comprobación de sintaxis por sí sola no puede dar `100`.
- El código dentro de cercas de Markdown se lee desde el interior de las cercas. Un elemento `exact` cuya solicitud y referencia exigen claramente código Python recibe la misma comprobación de sintaxis. Ningún otro elemento se trata como código.

**Comparación de embeddings en detalle**

- El modelo se ejecuta en el equipo local. La evaluación no descarga nada ni ejecuta nada de forma remota.
- Cada punto clave y cada referencia aceptable se compara con la respuesta. La categoría y la pregunta sirven de contexto común en ambos lados.
- Se combinan la cobertura de los puntos clave, la similitud con la mejor referencia aceptable y la coincidencia de palabras. Los números, acrónimos o nombres de los puntos clave que falten limitan la puntuación.
- Una inversión por negación directa entre afirmaciones coincidentes puntúa `0`. Los usos no relacionados de una palabra de negación no invalidan la respuesta.
- Sin apoyo real en ningún punto clave, la puntuación es `0` cuando no hay palabras coincidentes y como máximo `40` (needs review) en los demás casos. Una cobertura débil o contradictoria conserva su puntuación y se marca como needs review.
- Cada modelo admitido tiene su propia calibración integrada. Los modelos desconocidos se rechazan.
- Si el modelo no puede cargarse o ejecutarse, la puntuación se reduce a la coincidencia de palabras. Las puntuaciones de `25` a `75` requieren entonces revisión.

<a id="63-scores-and-review-marks"></a>
### 6.3 Puntuaciones y marcas de revisión

**Puntuaciones**

- Las puntuaciones son números enteros de `0` a `100`. Una coincidencia exacta suele dar `100`, una discrepancia clara `0`, y la similitud de texto puede dar un valor intermedio.
- Código: un código totalmente funcional da `100`, un código inutilizable o un defecto central `0`, y un código parcialmente funcional puede recibir una puntuación intermedia. El estilo y los extras no solicitados no reducen la puntuación de una solución funcional.
- Las respuestas que solo difieren en espacios en blanco circundantes, espacios en blanco repetidos, finales de línea o mayúsculas (en prosa) reciben la misma puntuación dentro de un elemento.
- Una explicación larga que contiene la respuesta exacta breve conserva su puntuación de coincidencia y se marca como needs review, porque las afirmaciones adicionales no pueden verificarse automáticamente.
- Si todas las respuestas de un elemento obtienen `0` en las comprobaciones automáticas, el modelo de lenguaje vuelve a comprobar el elemento completo. Los resultados positivos sustituyen los ceros.
- La respuesta de referencia, las respuestas aceptadas y los puntos clave se usan en conjunto. Las respuestas de referencia y las respuestas aceptadas son alternativas válidas. Los puntos clave describen el contenido de una buena respuesta.

**Needs review**

Una respuesta needs review conserva su puntuación numérica. La marca permite la inspección manual y el filtrado en los resultados ([7](#7-show-results)). Posibles motivos:

| Motivo de revisión | Significado |
| --- | --- |
| `reference_conflict` | La respuesta de referencia, las respuestas aceptadas o los puntos clave parecen contradecirse entre sí o con los hechos. La respuesta sigue puntuándose. Una referencia defectuosa por sí sola no puede convertir una respuesta correcta en un cero. |
| `invalid_evidence_quote` | Una cita aportada por el modelo de lenguaje para respaldar su puntuación no se encontró en la respuesta. La puntuación se conserva. |
| `expanded_exact_answer` | Una explicación larga contiene la respuesta exacta breve. |
| `unmatched_key_point_coverage` | La puntuación por embeddings encontró una cobertura de puntos clave débil o poco clara. |
| `semantic_lexical_disagreement` | En la puntuación por embeddings, la similitud de significado y la coincidencia de palabras apuntan en direcciones distintas. |

**Qué se envía**

- Una solicitud al modelo de lenguaje contiene un elemento y una respuesta. Los elementos nunca se combinan.
- Cada elemento con puntos clave recibe además una comprobación de referencia separada, sin respuestas del modelo.
- Los datos de referencia se usan solo para la comparación y nunca se envían al modelo evaluado con el benchmark. Con un modelo de lenguaje remoto para la evaluación, los datos de referencia y la respuesta se envían a ese servicio.
- Los prompts mostrados en la configuración son los prompts utilizados. Las ediciones guardadas forman parte de la configuración de la evaluación.

**Qué se guarda**

- `score`, `evaluation_status` y `scoring_method` se añaden a cada respuesta del archivo. Las respuestas de revisión también reciben `review_reason`.
- Los detalles adicionales (versión del método, identidad del evaluador, confianza, comprobaciones) se conservan en el registro de evaluación. Evaluar de nuevo un archivo sustituye su registro anterior.
- Los fallos temporales del modelo se vuelven a intentar automáticamente, hasta tres veces.

**Protección frente a repeticiones**

Una respuesta con un `score` se omite, incluida una puntuación vacía. Esto evita la doble puntuación. Volver a puntuar tal respuesta requiere eliminar su puntuación del archivo manualmente.

---

<a id="7-show-results"></a>
## 7. Mostrar resultados

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Página Run benchmark">

**Show benchmarks** lista los archivos que contienen respuestas evaluadas. Un archivo seleccionado se compara por modelo en cuanto a puntuación y tiempo de respuesta.

<a id="71-controls"></a>
### 7.1 Controles

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Página Run benchmark">

| Control | Qué hace |
| --- | --- |
| **Chart type** | Columnas, barras horizontales, líneas, dispersión, burbujas, radar, anillo, mixto, apilado, tabla estándar o Fancy table. |
| **Table** | Un resumen compacto por modelo con el mismo ámbito activo, las mismas métricas, la misma agregación y los mismos filtros que los gráficos. |
| **Fancy table** | Una matriz de comparación por tarea y modelo. Las celdas usan los colores de puntuación y muestran la puntuación, una vista previa de la respuesta, el tiempo de respuesta o la velocidad, el estado de la evaluación y el método de puntuación. Los resultados de media o mediana aparecen encima y debajo de las filas de tareas. |
| **Results scope** | Resumen por categoría, uno o más temas, o ambos. Los valores del resumen se mantienen visualmente distinguibles de los valores de los temas. |
| **Answer types** | Incluye solo los elementos `exact`, `numeric`, `open` o `code`. Los tipos ausentes en el archivo aparecen atenuados. |
| **Method** | Filtra por el método de puntuación registrado. Los métodos basados en el modelo usan etiquetas compactas como **LLM**, **Embedding** y **AST + LLM** (la comprobación de sintaxis de Python más el modelo de lenguaje). El consejo emergente muestra el nombre del modelo. Solo se muestran los métodos presentes en el archivo. |
| **Evaluation status** | Muestra las respuestas con uno o más estados de evaluación, como **Scored** o **Needs review**. Solo se muestran los estados presentes en el archivo seleccionado. |
| **Score banding** | Ajusta los porcentajes mostrados a bandas: **None** (valores exactos), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** o **Halves**. Hay un modo activo. El banding cambia solo la visualización. Las puntuaciones del archivo permanecen sin cambios. |
| **Merge** | Mientras los resultados de un benchmark están abiertos, otros archivos de la misma colección muestran un interruptor **Merge**. Activado: los resultados de ese archivo se suman a la vista actual del gráfico y la tabla. Pueden combinarse varios archivos de la misma colección. La vista se actualiza de inmediato al activar una combinación. Los resultados combinados no se guardan como un archivo nuevo. Cuando los archivos combinados usan niveles de dificultad distintos, aparece un filtro **Difficulty** para los resultados combinados. |
| **Quality / Speed** | Quality muestra las puntuaciones. Speed se muestra como porcentaje relativo (`%`, el resultado más rápido = `100 %`) o como tokens por segundo (`t/sec`), seleccionado con el pequeño conmutador junto a **Speed**. Puede mostrarse uno u ambos. El modo `%` / `t/sec` seleccionado se recuerda para la siguiente vista de resultados abierta. |
| **Speed weight** | El número pequeño bajo **Speed** determina cuánto pesa la velocidad en el resultado combinado Quality + Speed. `100` es el equilibrio normal. Los valores más bajos reducen la influencia de la velocidad. `0` elimina la velocidad de la clasificación combinada, de modo que un modelo rápido pero de menor calidad no quede por delante de mejores respuestas. El valor se recuerda para la siguiente vista de benchmark abierta. |
| **Average / Median** | Selecciona la agregación. La tabla usa el mismo ámbito, las mismas métricas y la misma agregación que los gráficos. |

---

| Vista de tabla normal                                                         | Vista de Fancy table                                                      | Vista de gráfico                                                         |
|------------------------------------------------------------------------------|----------------------------------------------------------------------------|----------------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Tabla normal"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Tabla fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Gráfico"> |

---

**Clics en los filtros.** Un clic normal alterna los valores en **Results scope**, **Answer types**, **Method** y **Evaluation status**. **Ctrl+clic** convierte el valor pulsado en el único activo de su grupo. Cada grupo mantiene al menos un valor seleccionado. Los filtros se aplican a los gráficos, las tablas, las exportaciones y tanto a los datos de calidad como a los de velocidad.

**Lectura de las tablas.** En la tabla estándar, los ganadores en calidad aparecen en rojo oscuro en negrita y los ganadores en velocidad en azul oscuro en negrita. Los mejores valores de la columna de resumen están subrayados. En la **Fancy table**, cada fila es una tarea del benchmark y cada modelo tiene su propia columna. Al pasar el cursor sobre una tarea o una vista previa de la respuesta se muestra su contenido completo. La vista previa se acorta solo en pantalla. Las exportaciones contienen la pregunta original completa y la respuesta del modelo.

<a id="72-export"></a>
### 7.2 Exportación

Las exportaciones usan los temas, el resumen, las métricas y la agregación actuales.

| Formato | Resultado |
| --- | --- |
| **SVG** | El gráfico como gráficos vectoriales con texto editable, en el tamaño y la disposición mostrados |
| **JPG** | Una imagen de 2048 píxeles de ancho con la proporción de aspecto del gráfico |
| **PDF**, **DOC**, **XLS**, **MD** | Los datos del gráfico como tabla, sin cambiar antes a una vista de tabla. Las exportaciones PDF y DOC de la Fancy table conservan sus colores de puntuación y su jerarquía visual en páginas A4 apaisadas. DOC usa el formato RTF, de amplia compatibilidad. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Página Run benchmark">

Las exportaciones de gráficos llevan el nombre del archivo seleccionado. Las exportaciones de la tabla visible conservan su nombre específico de tabla. Las exportaciones de tablas contienen el texto completo de la pregunta y la respuesta, incluso cuando la vista del navegador muestra una vista previa más corta.

---

<a id="8-file-format"></a>
## 8. Formato del archivo

Un archivo de benchmark es un archivo `.json` colocado directamente en `Benchmark-prompts/`. Lista los temas. Cada tema contiene sus elementos. Cada elemento usa estos campos:

| Campo | Obligatorio | Significado |
| --- | --- | --- |
| `request` | sí | La pregunta que se muestra al modelo evaluado con el benchmark |
| `response` | sí | La respuesta de referencia validada |
| `accepted_answers` | no | Respuestas correctas equivalentes |
| `answer_type` | recomendado | `open`, `exact`, `numeric` o `code` |
| `numeric_tolerance` | elementos numéricos | Desviación permitida, o vacío |
| `key_points` | elementos `open` detallados | Afirmaciones que la respuesta debe cubrir, o vacío |
| `answers` | añadidos por Run | Las respuestas registradas (véase más abajo) |

Los campos que no corresponden a un elemento permanecen en el archivo con un valor vacío.

Cada respuesta registrada contiene `model_name`, `model_answer` y `response_time`. La evaluación añade `score`, `evaluation_status` y `scoring_method`, además de `review_reason` para las respuestas needs review.

El contenido procedente de archivos y modelos se muestra como texto sin formato y no puede ejecutar nada en el navegador.

---

<a id="9-current-limits"></a>
## 9. Límites actuales

- La puntuación por puntos clave con el modelo de embeddings requiere un modelo local calibrado. Las contradicciones solo se detectan como inversiones por negación directa.
- Los modelos de embeddings desconocidos se rechazan.
- No disponible: la resolución manual de las puntuaciones needs review, un historial de resultados de benchmarks anteriores y cuentas.

---

<a id="10-troubleshooting"></a>
## 10. Solución de problemas

| Problema | Causa y solución |
| --- | --- |
| Falta un archivo en la lista | Compruebe la extensión `.json`, que el archivo esté directamente en `Benchmark-prompts/` y la sintaxis JSON. Después, recargue la página. |
| Los cambios de la revisión desaparecen al volver a abrir el archivo | **Apply** no escribe el archivo. Lo hace el **Save** del elemento ([5.2](#52-the-review-result)). |
| Desaparecen los campos de un elemento editado | Las ediciones no guardadas se pierden cuando la vista previa se cierra o se recarga. Primero hay que usar **Save** ([3.3](#33-edit-an-item)). |
| **Apply** está desactivado | La revisión falló. El botón de depuración (ojo) muestra la respuesta sin procesar. |
| **Auto review** está desactivado para un elemento | El elemento tiene una puntuación o un estado verde **Review passed**. Las respuestas de referencia evaluadas o superadas quedan bloqueadas frente a otra revisión automática. |
| Falta **Use LoRA** | El modelo seleccionado no tiene ajustes de LoRA guardados. Se configuran en el chat (véase chat.md, sección 1.4). |
| La evaluación omite una respuesta | Cualquier `score` existente cuenta como procesado, incluida una puntuación vacía. |
| Un elemento queda sin puntuar | Su combinación de tipo de respuesta, puntos clave y tolerancia no está admitida ([6.2](#62-how-each-answer-is-scored)). Los valores se editan en [3.3](#33-edit-an-item). |
| La puntuación por puntos clave informa de un modelo sin calibrar | `Qwen3-Embedding-0.6B` es el modelo calibrado. La calibración no se puede compartir entre modelos de embeddings. |
| La evaluación se detiene tras **Abort** | Comportamiento esperado. Las puntuaciones ya escritas permanecen en el archivo y una evaluación posterior continúa con el resto. |
| Falta un archivo en **Show benchmarks** | Solo se listan los archivos con respuestas evaluadas. Primero debe ejecutarse una evaluación. |
| Un botón de filtro aparece atenuado | El tipo de respuesta no aparece en el archivo seleccionado. Los botones de estado y método solo aparecen cuando sus valores están presentes en el archivo. |