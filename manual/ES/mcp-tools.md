# Manejo de herramientas MCP

---

| <a href="../mcp-tools.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/mcp-tools.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./mcp-tools.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/mcp-tools.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Las herramientas MCP habilitadas pueden exponerse a modelos de chat compatibles. El acceso a herramientas está desactivado de forma predeterminada. Tres niveles de interruptor lo controlan: el interruptor global, el interruptor del servicio principal y los interruptores individuales de subherramientas.

---

| Configuración de la herramienta principal                                                                             | Configuración de la herramienta                                                                                | Ajuste del endpoint                                                                          |
|---------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|
| <img src="../tools/tool-setting-01.jpg" height="300px" alt="Ajuste de la herramienta MCP"> | <img src="../tools/tool-setting-02.jpg" height="300px" alt="Ajuste de la herramienta MCP"> | <img src="../tools/tool-setting-03.jpg" height="300px" alt="Ajuste de la herramienta MCP"> |
 
---

## Fuentes de conexión

| Fuente | Propiedad | Detección |
| --- | --- | --- |
| llama.cpp | El servidor llama.cpp activo | El servidor se inicia con su propia configuración MCP |
| Custom | CairnMark | Las declaraciones se almacenan en `services/mcp.json` (stdio o HTTP streamable) |

Un servicio puede existir a través de ambas fuentes. Los nombres cualificados como `llama::searxng` y `custom::searxng` mantienen sus ajustes guardados por separado.

---

## Primer ajuste

El botón de herramientas en Home abre **MCP settings**. El primer ajuste se realiza del siguiente modo:

1. Sin una configuración Custom, se crea una nueva o se importan declaraciones MCP utilizables desde OpenCode.
2. Se despliega un servicio accesible.
3. Se activa su interruptor principal y solo las subherramientas necesarias.
4. Se rellenan los campos de ajuste específicos del servicio.
5. **Save** almacena el ajuste.
6. Un clic derecho en el botón de herramientas activa el uso global de herramientas, seguido de otro guardado.

<img src="../tools/first-mcp.jpg" height="400px" alt="Ajuste de la herramienta MCP">

La importación desde OpenCode se ofrece solo en el primer ajuste y nunca se ejecuta de forma automática. Las declaraciones de conexión privadas permanecen en `services/mcp.json`.

---

## Formularios de ajuste específicos del servicio

Algunos servicios proporcionan un formulario de ajuste. Tipos de campo admitidos: texto, contraseña, entero, lista, interruptor booleano y endpoint. Existen formularios para SearXNG, PostgreSQL, ComfyUI, Wikipedia, `yfmcp` y `yahoo-finance-mcp-server`.

Los campos de contraseña se almacenan cifrados. Los valores se utilizan solo para las llamadas al servicio y no se devuelven al navegador.

---

## Guardar, comprobación de estado y actualización

- **Save** almacena los ajustes y los estados de los interruptores de los servicios que eran accesibles durante la sesión actual del modal.
- **Status check** repite las comprobaciones de accesibilidad. Las definiciones de herramientas almacenadas en caché y los interruptores guardados permanecen sin cambios.
- **Refresh** vuelve a detectar las subherramientas Custom y sustituye las definiciones en caché de ese servicio.
- **Cancel** cierra el modal sin guardar los campos editados.

<img src="../tools/tool-setup.jpg" height="400px" alt="Ajuste global de la herramienta MCP">

**Status check** sirve para problemas de disponibilidad. **Refresh** se aplica después de que un servicio añada, elimine o cambie el nombre de herramientas.

---

## Estado global de las herramientas y política de ejecución

Un clic derecho en el icono de herramientas situado debajo del campo de entrada del chat abre **Tool status**. Los ajustes se aplican a todas las fuentes MCP y se guardan con **Save**:

| Ajuste | Valor predeterminado | Finalidad |
| --- | ---: | --- |
| Enable/Disable tools | Off | Pausa o permite todos los servicios de herramientas guardados sin cambiar sus interruptores individuales |
| Automatic tool scope | Off | Activa el alcance rápido de la página Home para elegir las herramientas exactas expuestas al modelo |
| Maximum tool-call rounds | 15 | Limita las rondas de continuación modelo-herramienta por respuesta; intervalo de 1 a 20 |
| Maximum total tool calls | 30 | Limita todas las llamadas en una respuesta, incluidas las llamadas paralelas; intervalo de 1 a 100 |
| Stop after consecutive failures | 2 | Finaliza la ejecución de herramientas tras fallos repetidos; intervalo de 1 a 10 |
| Maximum result characters | 20.000 | Trunca cada resultado de herramienta antes de devolverlo al modelo; intervalo de 1.000 a 500.000 |
| Tool-use policy | Automatic | Controla cuándo se envían las definiciones habilitadas al modelo |
| Add tool guidance to system prompt | On | Añade instrucciones solo de tiempo de ejecución y los nombres de las herramientas habilitadas |
| Tool guidance template | Built in | Personaliza la guía de tiempo de ejecución; `{tools}` recibe la lista del alcance rápido o la lista completa de herramientas cualificadas |
| Capture webpage preview | On | Crea capturas al pasar el cursor sobre enlaces normales a páginas públicas en las respuestas del asistente |
| Webpage preview timeout | 2 segundos | Limita cada captura de página; intervalo de 1 a 30 segundos |

<img src="../tools/tool-global.jpg" height="550px" alt="Ajuste global de la herramienta MCP">

El interruptor global deja sin cambios las selecciones de servicio y subherramienta. Off las pausa. On restaura el conjunto seleccionado previamente.

### Alcance automático de herramientas

Las definiciones de herramientas consumen contexto de entrada y se envían de nuevo en cada ronda de continuación del modelo. Con muchos servicios habilitados, los esquemas pueden utilizar muchos más tokens de entrada que el prompt del usuario.

**Automatic tool scope** añade una flecha de ajuste rápido junto al icono de herramientas en Home. El acordeón horizontal lista todos los servicios principales habilitados. Un LED rojo marca un servicio con al menos una subherramienta seleccionada; un LED gris, un servicio sin ninguna. Un clic en el nombre de un servicio abre su menú de subherramientas. Un clic en una subherramienta la alterna entre rojo y gris.

Un servicio con más de cuatro subherramientas muestra un interruptor **All sub-tools** en la primera fila del desplegable. On selecciona todas las subherramientas listadas; off las desmarca. Los servicios con cuatro o menos subherramientas omiten el interruptor.

El alcance rápido es una lista de permitidos de solicitudes por encima de **MCP settings**:

<img src="../tools/tool-autoscope.jpg" width="95%" alt="Ajuste global de la herramienta MCP">

- Nunca habilita un servicio ni una subherramienta que esté desactivada en MCP settings.
- Un servicio principal se vuelve gris automáticamente cuando todas sus subherramientas están en off.
- Con todas las subherramientas del alcance rápido en off, el icono principal de herramientas queda inactivo y no se envía ninguna definición de herramienta.
- Cambiar un LED edita solo el estado actual del navegador.
- **Send** guarda el alcance rápido actual. Al recargar Home se restaura la misma selección.

Con Automatic tool scope activado, `{tools}` en la plantilla de guía recibe solo los nombres seleccionados, sin proveedor:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

Esta guía se añade al prompt de sistema saliente, y solo se exponen las herramientas cuyos nombres `Service: tool` aparecen en la lista generada. La redacción del prompt del usuario no desempeña ningún papel en la selección de herramientas. Por lo tanto, los esquemas visibles para el modelo y la guía del sistema coinciden con el acordeón.

<img src="../tools/auto-scope.jpg" width="95%" alt="Ajuste global de la herramienta MCP">

Con **Automatic tool scope** en off, el acordeón permanece oculto y el conjunto completo de herramientas habilitadas sigue activo. `{tools}` conserva entonces las identidades cualificadas, como `custom::Time::get_current_time`.

Políticas de uso de herramientas:

- **Automatic:** el modelo elige las herramientas habilitadas cuando resulta útil.
- **Ask before each response:** un aviso solicita permiso antes de que las herramientas habilitadas se envíen con la solicitud.
- **Manual only:** las herramientas se exponen solo cuando el mensaje del usuario empieza por `/tool` o `/tools`.

La guía de herramientas se añade únicamente en el momento de la solicitud. El prompt de sistema visible y guardado permanece sin cambios. Una plantilla personalizada sin `{tools}` recibe la lista de herramientas visible para la solicitud añadida automáticamente.

---

## Ejecución de herramientas

Con los tres niveles de interruptor activados, las definiciones habilitadas se envían al modelo, reducidas por **Automatic tool scope** cuando está activo. El modelo selecciona una herramienta visible, CairnMark la valida y la ejecuta, añade el resultado a la transcripción del modelo y solicita al modelo que continúe. Las herramientas con el mismo nombre procedentes de distintas fuentes permanecen diferenciadas.

La ejecución se detiene en el límite configurado de rondas, de llamadas totales o de fallos consecutivos. A continuación, CairnMark elimina las definiciones de herramientas y solicita una respuesta final. Durante la ejecución, la burbuja de carga muestra `provider::tool call... [n]`. Tras el trabajo de la herramienta, vuelve al estado normal de razonamiento.

Una burbuja del asistente completada muestra un icono de herramienta junto a **Show API request body** cuando se ha llamado a al menos una herramienta. El texto emergente lista cada identidad `provider::tool` distinta utilizada por la respuesta. El marcador se almacena con el historial activo, los chats guardados y las conversaciones exportadas.

Los servicios stdio personalizados permanecen conectados durante todo el bucle de herramientas del asistente. Por ello, los servidores con estado como LibreOffice pueden crear un documento, reutilizar su ID de documento entre las llamadas de edición, guardarlo y cerrarlo antes de que finalice el proceso MCP.

Un guardado correcto de LibreOffice dentro de `Generated-documents` genera una tarjeta de documento con una acción de descarga. La tarjeta se restaura al cargar el historial activo, al reanudar una conversación guardada o al importar un chat, siempre que el archivo exista localmente. Un destino de guardado ya existente recibe un nombre de archivo con marca de tiempo y no se sobrescribe.

---

## SearXNG

La instalación local de SearXNG, la configuración de motores, las comprobaciones directas de la API, los ejemplos de búsqueda de imágenes, audio y vídeo, y la resolución de problemas se describen en la **[guía de ajuste de la herramienta MCP y de SearXNG local](./tool-setup.md)**.

## Ejemplos de herramientas personalizadas

- **[Ejemplos de herramientas MCP personalizadas](./mcp-tools-examples.md)**: instalación, valores del formulario, prompts de prueba, manejo de la salida y resolución de problemas para los ejemplos incluidos Weather y Stock, AntV Chart y LibreOffice.
- **[Ejemplos MCP de Wikipedia y Yahoo Finance](./mcp-tools-examples-2.md)**: Wikipedia local de la aplicación y dos alternativas de Yahoo Finance sin clave, con instalación de PowerShell, valores predeterminados controlados por el esquema, prompts de prueba e instrucciones de actualización.
- **[Instalación y ajuste de LanguageTool MCP](./mcp-tools-examples-languagetool.md)**: comprobaciones locales de ortografía, gramática, puntuación y estilo mediante un servidor LanguageTool existente.

---

| Buscar una emisora de radio (reproductor en el resultado)                             | Buscar información actual                                               |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="../tools/tool-example-01.jpg" height="400px" alt="Ejemplo de herramienta MCP"> | <img src="../tools/tool-example-02.jpg" height="400px" alt="Ejemplo de herramienta MCP"> |


| Leer contenido de archivos locales y de la web                                    | Resumir información mediante búsqueda web                                            |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------|
| <img src="../tools/tool-example-03.jpg" height="400px" alt="Ejemplo de herramienta MCP"> | <img src="../tools/tool-example-04.jpg" height="400px" alt="Ejemplo de herramienta MCP"> |

## Resolución de problemas

| Problema | Causa y solución |
| --- | --- |
| El botón de herramientas no aparece | El modelo activo no informa de la capacidad de llamada a herramientas en los parámetros de modelo guardados. Volver a abrir el modal de parámetros locales actualiza las capacidades. Como alternativa, se selecciona un modelo con esa capacidad. |
| Un servicio está sin conexión | El comando, los argumentos, la URL y el tiempo de espera se comprueban en `services/mcp.json`. En un esquema de endpoint, **Test access** comprueba los valores no guardados. Para las herramientas de llama.cpp, el servidor debe haberse iniciado con la configuración MCP prevista. **Status check** se aplica tras la corrección del endpoint. |
| Una herramienta es visible pero nunca se llama | Los interruptores global, de servicio y de subherramienta deben estar todos activados. Una solicitud explícita de usar la herramienta, combinada con la exigencia de devolver URLs de origen o datos derivados de la herramienta en lugar de ejemplos simulados, aumenta la probabilidad de la llamada. |