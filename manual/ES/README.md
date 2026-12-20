# CairnMark

---

<a href="README.md"><img src="static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="manual/DE/README.md"><img src="static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 
<img src="static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> 
<img src="static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32">
<img src="static/icons/flags/es.svg" alt="Español" title="Español" width="32"> 
<img src="static/icons/flags/pt.svg" alt="Português" title="Português" width="32">

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](manual/mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Un espacio de trabajo de chat privado y en localhost para modelos de IA locales y alojados, con compatibilidad con herramientas MCP.

**Versión de prueba · un solo usuario · datos locales**

Creado por **Primere Development** · [Repositorio de GitHub](https://github.com/CosmicLaca/CairnMark) · [Licencia MIT](LICENSE)

CairnMark reúne en una sola interfaz de navegador los proveedores de modelos locales y alojados. Los cuerpos de las solicitudes, el contexto del chat, la configuración y el historial del chat permanecen en su equipo y siguen siendo inspeccionables.

---

<img src="./manual/homepage.jpg" width="98%" alt="Panel de control">

---

## Aspectos destacados

- **Chats con pestañas** y **pestañas de respuesta**: mantenga conversaciones en paralelo y vuelva a responder un mismo prompt con otro modelo u otros ajustes. Ajustes individuales por pestaña para los parámetros de generación.
- **Control del contexto:** límite manual del historial para modelos de contexto reducido (o envío de todo), compactación manual y automática, compactación reversible, medición del contexto y control del historial con 👍/👎 por respuesta.
- **Herramientas MCP:** servidores gestionados por llama.cpp y por CairnMark en paralelo, importación opcional desde OpenCode, alcance de herramientas por solicitud e inicio y detención automáticos de los endpoints locales.
- **Respuestas enriquecidas:** código con resaltado de sintaxis y botones para guardar, vista previa de HTML y SVG en la burbuja, tarjetas para descargar documentos, vistas previas de imágenes, audio y video en línea, y capturas de los enlaces a páginas web.
- **Lista de modelos:** indicadores de capacidades (medios, herramientas, razonamiento) y valoraciones de velocidad relativa, ambos utilizables como filtros.
- **Archivos adjuntos:** imágenes, documentos, audio y video con control de FPS y análisis de audio por separado, procesamiento de documentos con MinerU local o remoto, y un acordeón de adjuntos del chat.
- **Pesos opcionales:** ayudan al modelo a priorizar la solicitud actual y el contexto más reciente de la conversación frente a los turnos anteriores.
- **Búsqueda en el chat:** etiquetas # automáticas o manuales en las respuestas, búsqueda por palabras clave y búsqueda semántica opcional mediante embeddings locales o remotos.
- **Compatibilidad con LoRA** configure adaptadores LoRA a través de llama.cpp y úselos o desactívelos en la aplicación.
- **Compatibilidad con decodificación especulativa:** **MTP** (incluido el MTP integrado), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** y **n-gram**
- **Plantillas de interfaz:** cambie al instante entre los diseños Predeterminado, Minimalista y Moderno sin alterar la funcionalidad de las páginas.
- **Protección de seguridad de las respuestas:** detecta patrones sospechosos de comandos o etiquetas en las respuestas del modelo, bloquea las respuestas marcadas y permite el flujo registrado de herramientas MCP/actualizaciones dentro de la aplicación. El interruptor rojo **Thr. Det.** en la página Home está activado de forma predeterminada y se guarda por modelo cuando se envía una solicitud. Su estado se aplica de forma global a todos los flujos de respuesta que utilicen ese modelo, incluidos el chat, la creación de benchmarks, la ejecución de benchmarks y otras funciones; las páginas sin el interruptor muestran su estado con una insignia de escudo. Consulte el [manual del chat](manual/chat.md#21-streaming-cache-threat-detection-and-abort).
- **Guardar/exportar:** exportación a texto sin formato **.txt**, con formato markdown **.md**, **.rtf** y **.pdf** de toda la respuesta

---

## Funciones principales

### Configuración de modelos

<img src="manual/setup/setup-models.jpg" width="50%" alt="Espacio de trabajo de configuración de modelos">

Conecte llama.cpp, vLLM, las principales APIs alojadas o un endpoint personalizado compatible con OpenAI. Descubra catálogos de modelos, active y desactive modelos de forma individual, compruebe la disponibilidad en tiempo real y mantenga las claves de las APIs alojadas cifradas en reposo.

**[Configuración y solución de problemas de proveedores de modelos →](manual/model-setup.md)**

### Espacio de trabajo de chat

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Espacio de trabajo de chat">

Chatee con cualquier modelo activado utilizando prompts de sistema guardados, controles de generación, Markdown en streaming, archivos adjuntos y medición del contexto. Guarde, importe y exporte conversaciones. Las solicitudes fallidas permanecen visibles como respuestas de diagnóstico con el cuerpo completo de la solicitud.

**[Chat, adjuntos, contexto y conversaciones guardadas →](manual/chat.md)**

### Plantillas de interfaz

Use el selector **Template** cerca de la parte inferior de la barra lateral izquierda para cambiar la interfaz de inmediato. La plantilla seleccionada se recuerda para las páginas posteriores y las sesiones del navegador.

- **Default** conserva el diseño original de CairnMark.
- **Minimalist** ofrece un espacio de trabajo sobrio y de alto contraste.
- **Modern** ofrece un espacio de trabajo oscuro y futurista con paneles y controles diferenciados.

Las plantillas utilizan las mismas páginas, controles, HTML y JavaScript. Solo se cargan los archivos CSS correspondientes desde el directorio de la plantilla seleccionada, por lo que todas las funciones de la aplicación y los identificadores de los elementos siguen siendo coherentes entre diseños.

### Herramientas MCP

<img src="manual/tools/tool-setting.jpg" width="50%" alt="Configuración de herramientas MCP">

Los interruptores globales, de servicio y de subherramienta limitan lo que el modelo puede invocar. Los límites de ejecución, la política de uso de herramientas y los ajustes de vista previa de páginas web se guardan localmente. Cada respuesta muestra qué herramientas ha utilizado.

- **[Gestión de herramientas MCP](manual/mcp-tools.md)**
- **[Configuración de SearXNG local y pruebas directas](manual/tool-setup.md)**
- **[Clima, acciones, AntV Chart, LibreOffice](manual/mcp-tools-examples.md)**
- **[Ejemplos de Wikipedia y Yahoo Finance](manual/mcp-tools-examples-2.md)**
- **[Ejemplo de Official Time MCP](manual/mcp-tools-examples-3.md)**
- **[Instalación y pruebas de MinerU MCP](manual/mcp-tools-examples-mineru.md)**
- **[Configuración y uso de ComfyUI MCP](manual/mcp-tools-examples-comfyui.md)**
- **[Configuración y uso de OS info MCP](manual/mcp-tools-examples-os.md)**
- **[Configuración y uso de ffmpeg MCP](manual/mcp-tools-example-ffmpeg.md)**
- **[Instalación y configuración de LanguageTool MCP](manual/mcp-tools-examples-languagetool.md)**

### Creación y comprobación de benchmarks

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Creador de benchmarks">

Genere JSON de benchmark a partir de temas y prompts personalizados, organice los archivos por categoría y dificultad, edite los metadatos y ejecute cada solicitud contra un modelo activado.

**[Creación, exploración y ejecución de benchmarks →](manual/benchmarks.md)**

La evaluación, el historial y la exportación de resultados de benchmarks, las cuentas y el alojamiento multiusuario no están implementados en esta versión de prueba.

---

## Inicio rápido

Requisitos: Python 3.14, un servidor de modelos local o una clave de API de un proveedor alojado, y FFmpeg en el `PATH` para la conversión de audio y video.

**Windows 11**

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

**Linux**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Abra [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark se vincula únicamente a `127.0.0.1`.

**[Instalación, copias de seguridad, solución de problemas y desarrollo →](manual/getting-started.md)**

### Primer flujo de trabajo

1. Configure y active un proveedor en **Setup models**.
2. Seleccione un modelo en **Home** y envíe un mensaje de prueba.
3. Opcional: genere un conjunto de prompts en **Create benchmark JSON** y ejecútelo desde **Run benchmark**.

La configuración, el historial del chat y los archivos de benchmark permanecen en su equipo. Las solicitudes a modelos alojados se rigen por los términos y la política de privacidad de ese proveedor.

---

## Versión y actualizaciones

La barra superior muestra la etiqueta de la versión y el número de junto a **Local workspace**. El icono de Git abre el repositorio. Las versiones siguen el formato `Major.Minor.Patch`; el número de parche sigue los commits de Git.

En las instalaciones realizadas con `git clone`, CairnMark compara la rama local `main` con el repositorio público una vez al día. Aparece un botón **Update** cuando existe un commit más reciente. Este avanza el repositorio de forma rápida (fast-forward) y reinicia el servidor mediante `run.bat` o `run.sh`; un servidor iniciado con `--dev` se reinicia en modo de desarrollo.

Las actualizaciones se bloquean cuando la instalación no está en `main`, los archivos bajo seguimiento tienen cambios locales o la instalación no es un clon de Git. La salida de las actualizaciones y los errores de reinicio se escriben en `instance/application-update.log`.

---

## Manual

- [Instalación, datos locales, copias de seguridad y desarrollo](manual/getting-started.md)
- [Configuración de proveedores de modelos](manual/model-setup.md)
- [Espacio de trabajo de chat](manual/chat.md)
- [Gestión de herramientas MCP](manual/mcp-tools.md)
- [Configuración de herramientas MCP y SearXNG local](manual/tool-setup.md)
- [Ejemplos de clima, acciones, AntV Chart y LibreOffice](manual/mcp-tools-examples.md)
- [Ejemplos de Wikipedia y Yahoo Finance MCP](manual/mcp-tools-examples-2.md)
- [Ejemplo de Official Time MCP](manual/mcp-tools-examples-3.md)
- [Instalación y pruebas de MinerU MCP](manual/mcp-tools-examples-mineru.md)
- [Configuración y uso de ComfyUI MCP](manual/mcp-tools-examples-comfyui.md)
- [Flujo de trabajo de benchmarks](manual/benchmarks.md)

---

## Licencia

CairnMark se publica bajo la [Licencia MIT](LICENSE). Copyright (c) 2026 Primere Development.