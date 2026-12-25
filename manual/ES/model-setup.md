# Configuración del proveedor de modelos

---

| <a href="../model-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/model-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/model-setup.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/model-setup.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./model-setup.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/model-setup.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/model-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Un espacio de trabajo de proveedor cubre servidores locales, API alojadas y endpoints personalizados compatibles con OpenAI. Un modelo está disponible en las páginas de chat y de benchmark cuando su proveedor es accesible y tanto el proveedor como el modelo están activados.

<img src="../setup/setup-models.jpg" width="82%" alt="Página de configuración del proveedor de modelos">

---

## Tipos de proveedor admitidos

| Tipo | Proveedores | Comportamiento de detección |
| --- | --- | --- |
| Local multimodelo | llama.cpp | Lee el catálogo en vivo y guarda los interruptores individuales de modelo |
| Local de un solo modelo | vLLM | Guarda el endpoint y lee en vivo el modelo actualmente cargado |
| API alojadas | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Lee el catálogo del proveedor con una API key y guarda los interruptores de modelo. Determinados proveedores seleccionados pueden usar en su lugar una CLI instalada |
| Personalizado | Cualquier endpoint local compatible | Lee un catálogo de modelos compatible con OpenAI |

El selector **Model providers** filtra las tarjetas de configuración. El filtro seleccionado se guarda de inmediato y se restaura en la siguiente visita. **Show all providers** borra el filtro. **Add custom provider** abre el cuadro de diálogo de proveedor personalizado y deja el filtro sin cambios.

### Indicador de estado del proveedor

El círculo numerado de cada filtro de proveedor resume el estado del proveedor. El propio botón del filtro no cambia.

<img src="../setup/setup-models-top.jpg" width="95%" alt="Página de configuración del proveedor de modelos">

| Estado del proveedor | Círculo numerado |
| --- | --- |
| Desconectado | Aspecto inactivo |
| Conectado, proveedor desactivado | Centro inactivo con un fino borde amarillo |
| Conectado, proveedor activado | Aspecto activo con relleno amarillo |

El indicador muestra la accesibilidad del proveedor y el interruptor a nivel de proveedor. Los interruptores de modelo son independientes y se gestionan dentro de la configuración del proveedor.

---

| Configuración de proveedor conocido                                                       | Configuración personalizada                                                                 | Proveedor personalizado                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="../setup/setup-models-01.jpg" height="300px" alt="Espacio de trabajo de configuración de modelos"> | <img src="../setup/setup-models-02.jpg" height="300px" alt="Espacio de trabajo de configuración de modelos"> | <img src="../setup/setup-models-03.jpg" height="300px" alt="Espacio de trabajo de configuración de modelos"> |

---

## Conectar un proveedor

La secuencia de configuración en **Setup models**:

1. Se elige un proveedor y **Open setup** abre su cuadro de diálogo.
2. Se introducen la dirección y el puerto locales, o la API key del proveedor alojado.
3. **Read Models** carga el catálogo.
4. Se activan las entradas del catálogo que se desean conservar.
5. **Save Configuration** guarda la configuración.
6. El proveedor se activa cuando su estado informa de que está conectado.

Las configuraciones de proveedores nuevos empiezan desactivadas. Un proveedor activado que deja de ser accesible se desactiva automáticamente, de modo que un modelo no disponible no puede seguir activo.

<img src="../setup/setup-models-04.jpg" width="600px" alt="Espacio de trabajo de configuración de modelos">

### Usar una CLI de proveedor instalada

OpenAI, Anthropic, Google Gemini, OpenCode y Grok pueden ejecutarse mediante sus clientes de línea de comandos instalados localmente. CairnMark, por lo tanto, no envía solicitudes directas a la API. Los comandos son `codex`, `claude`, `gemini`, `opencode` y `grok`, respectivamente.

La CLI se instala, se autentica y se configura fuera de CairnMark. En el cuadro de diálogo **Configure provider**, el interruptor **Via CLI** en el área **Read Models** activa el transporte por CLI. **Read Models** lista las entradas de modelo que aporta la CLI, **Save Configuration** las guarda y el proveedor se activa como de costumbre.

El interruptor muestra **CLI installed** cuando se encuentra el ejecutable. En caso contrario, permanece desactivado y muestra **CLI not installed**. La disponibilidad de la CLI también determina si un proveedor CLI guardado puede informar de estar conectado y activarse.

<img src="../setup/provider-cli.jpg" width="600px" alt="Espacio de trabajo de configuración de modelos">

Con **Via CLI** activado:

- Se ignora el campo de API key. La CLI usa su propia autenticación y configuración. Una API key de CairnMark guardada previamente se conserva para su uso posterior directo con la API y no se transmite al proceso de la CLI.
- **Read Models** lee desde el cliente instalado. Codex, Claude y Gemini usan el modelo encontrado en su configuración local, o muestran **Client-configured default** cuando no se encuentra ningún modelo explícito. OpenCode y Grok pueden devolver sus listas de modelos CLI disponibles.
- Las entradas devueltas usan los interruptores de modelo normales. **Client-configured default** representa una elección de modelo gestionada íntegramente por el cliente del proveedor.
- Los selectores de modelo nombran el transporte, por ejemplo `OpenCode.CLI::model-name` u `OpenAI.CLI::Client-configured default`.
- El chat, la creación de benchmarks, las ejecuciones de benchmark y la evaluación basada en modelos usan el transporte por CLI siempre que el proveedor seleccionado esté guardado en modo CLI.

El modo directo con API key vuelve con **Via CLI** desactivado, una nueva lectura del catálogo y un guardado. Ambos transportes comparten un único estado de activación/desactivación a nivel de proveedor. El transporte guardado decide qué catálogo y qué ruta de ejecución se utilizan.

El modo CLI solo admite solicitudes de texto. Los adjuntos de CairnMark y las llamadas a herramientas MCP de CairnMark no están disponibles a través de los adaptadores CLI.

### Ejemplos de endpoints locales

Valores locales típicos:

- llama.cpp: `http://127.0.0.1` y puerto `8080`
- vLLM: `http://127.0.0.1` y puerto `8001`
- un servidor de escritorio compatible con OpenAI: el host y el puerto que muestra, a menudo `http://127.0.0.1:1234`

Se aplican los valores que informa el servidor en ejecución. CairnMark sigue vinculado a localhost mientras contacta con otro endpoint local.

---

## Añadir un proveedor personalizado

**Add custom provider** sirve para aplicaciones locales que exponen un catálogo de modelos compatible con OpenAI y una API de chat completions. El cuadro de diálogo admite:

1. Un nombre para mostrar único.
2. La dirección y el puerto del servidor.
3. Una API key, solo cuando el servidor local la requiere.

Leer el catálogo, seleccionar modelos y guardar completan la configuración.

---

## Tratamiento de la API key

Las claves de proveedores alojados se cifran antes de guardarse localmente. La clave de cifrado se guarda por separado en `.secret/encryption.key`. Las claves guardadas no se devuelven al navegador.

`instance/` y `.secret/` se guardan juntos. Restaurar solo las bases de datos hace que las credenciales cifradas no puedan leerse.

---

## Parámetros del modelo

Los modelos locales de llama.cpp y vLLM pueden exponer parámetros de muestreo predeterminados. CairnMark los almacena en caché por `provider::model`. Abrir el modal de parámetros más tarde lee la caché.

Eliminar la fila en caché de un modelo local hace que la siguiente apertura del modal obtenga valores predeterminados nuevos. Los parámetros adicionales del modal solo duran durante la sesión. **Save setup** guarda únicamente los campos principales de chat descritos en la **[guía de chat](chat.md)**.

---

## Configuración y capacidades del modelo

Cada fila de modelo en la configuración de un proveedor tiene un botón **Model setup**. Abre el modal **Model settings**, donde se definen el tamaño de contexto y los indicadores de capacidades cuando el proveedor no los informa mediante una API (proveedores alojados).

<img src="../setup/model-setup.jpg" width="400px" alt="Espacio de trabajo de configuración de modelos">

- **n_ctx**: tamaño de contexto en tokens. En llama.cpp sigue el modo inicial detectado (`n_ctx`, `fit_off` o `fit_on`). En proveedores alojados se guarda bajo el nivel de API seleccionado (predeterminado `Free`).
- **Modalities**: compatibilidad con entrada de imagen, vídeo y audio. Los valores guardados controlan los botones de subida de contenido multimedia en el chat.
- **Capacidades de la plantilla de chat**: indicadores de compatibilidad con tool-call y tools. Los valores guardados controlan el indicador de capacidad de herramientas y el icono de herramientas en los selectores de modelo.
- **API tier**: solo proveedores alojados. El nivel coincide con la clave de acceso, y el tamaño de contexto se guarda por nivel. La línea de estado del chat muestra `API::<tier>` (por ejemplo, `API::Plus`).

Valores predeterminados: `4096` tokens para `n_ctx`, todos los interruptores de modalidades y herramientas desactivados, nivel `Free`. Los datos de capacidades guardados también aparecen como iconos junto a los nombres de los modelos en la lista de configuración y en los menús desplegables de los selectores de modelo en toda la aplicación.

---

## Filtro de proveedor en el selector de modelos

Los menús desplegables del selector de modelo en las páginas de chat, create benchmark y run benchmark incluyen un filtro de proveedor compacto sobre la lista.

<img src="../chat/model-filter.jpg" width="400px" alt="Espacio de trabajo de configuración de modelos">

- **All** está siempre disponible y muestra todos los modelos activos.
- Los botones adicionales aparecen solo para los proveedores que están conectados y activados.
- Un botón de proveedor limita el desplegable a los modelos de ese proveedor.
- Cada página recuerda su propio filtro y lo restaura al volver a abrirse.

## Solución de problemas

| Problema | Causa y solución |
| --- | --- |
| No se puede activar un proveedor | Compruebe que la configuración esté guardada, así como la dirección, el puerto, el tipo de API key, los permisos de la cuenta y la disponibilidad del proveedor. Vuelva a leer el catálogo después de cambiar las credenciales. En vLLM, el servidor necesita un modelo cargado. |
| Falta un modelo en las páginas de chat o benchmark | El proveedor debe estar conectado y activado, y el interruptor del modelo activado. La configuración debe guardarse después de cambiar los interruptores de modelo. En un proveedor de un solo modelo en vivo, la página necesita recargarse después de que el servidor cambie de modelo. |
| Falla una solicitud al catálogo alojado | Los errores del proveedor se resumen sin exponer secretos. La clave debe pertenecer al proveedor seleccionado. Por ejemplo, una clave de Groq no funciona como clave de xAI Grok. Cuando la clave se acepta pero se deniega el acceso al catálogo, se aplican la facturación y los permisos de uso del panel del proveedor. |
| Un proveedor CLI no puede leer modelos ni ejecutar una solicitud | Compruebe que la CLI esté en `PATH` y que el cuadro de diálogo de configuración muestre **CLI installed**. Ejecute el cliente del proveedor directamente para confirmar que está autenticado y completa una solicitud con su configuración actual. Vuelva a abrir la configuración del proveedor, ejecute **Read Models** y guarde el catálogo CLI actualizado. **Client-configured default** se cambia en la configuración de la CLI del proveedor. Desactivar **Via CLI** con una configuración de API key guardada restaura el acceso directo a la API. |