# CairnMark

---

| <a href="../../README.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/README.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/README.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/README.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./README.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/README.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Bélgica" title="Bélgica" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/README.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> |                                                  <sub>DEU</sub>                                                   | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](./mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Un espacio de trabajo de chat privado y en localhost para modelos de IA locales y alojados, con compatibilidad con herramientas MCP.

**Versión de vista previa · un solo usuario · datos locales**

Creado por **Primere Development** · [Repositorio de GitHub](https://github.com/CosmicLaca/CairnMark) · [Licencia MIT](LICENSE)

CairnMark ofrece una única interfaz de navegador para proveedores de modelos locales y alojados. Los cuerpos de solicitud, el contexto del chat, los ajustes y el historial de chat se almacenan en el equipo local y pueden inspeccionarse allí. Las solicitudes a modelos alojados se rigen por los términos y la política de privacidad del proveedor.

---

<img src="../homepage.jpg" width="98%" alt="Panel">

---

## Funciones principales

### Configuración de modelos

<img src="../setup/setup-models.jpg" width="50%" alt="Espacio de trabajo de configuración de modelos">

Proveedores compatibles: llama.cpp, vLLM, las principales API alojadas y endpoints personalizados compatibles con OpenAI. La página descubre los catálogos de modelos, activa y desactiva los modelos de forma individual y comprueba la accesibilidad en tiempo real. Las claves API de los proveedores alojados se almacenan cifradas.

**[Configuración del proveedor de modelos y solución de problemas →](./model-setup.md)**

---

### Espacio de trabajo de chat

<img src="../chat/chat-main.jpg" width="50%" alt="Espacio de trabajo de chat">

El espacio de trabajo de chat funciona con cualquier modelo activado. Ofrece prompts de sistema guardados, controles de generación, respuestas Markdown en streaming, archivos adjuntos y medición del contexto. Las conversaciones se pueden guardar, importar y exportar. Una solicitud fallida permanece visible como una respuesta de diagnóstico con el cuerpo completo de la solicitud.

- **Pestañas:** conversaciones en paralelo con ajustes de generación individuales por pestaña. Las **pestañas de respuesta** contienen respuestas repetidas a un mismo prompt procedentes de otros modelos o ajustes.
- **Contexto:** límite manual del historial o historial completo, compactación manual y automática (deshacer), medición del contexto y control del historial mediante 👍/👎 por respuesta. Los **Weights** opcionales priorizan la solicitud actual y el contexto más reciente frente a los turnos anteriores.
- **Respuestas:** código con resaltado de sintaxis y botones para guardarlo, vista previa de HTML y SVG, tarjetas de descarga de documentos, vistas previas de imágenes, audio y vídeo en línea, y capturas de enlaces a páginas web. Las respuestas se exportan como `.txt`, `.md`, `.rtf` y `.pdf`.
- **Lista de modelos:** indicadores de capacidades (medios, herramientas, razonamiento) y valoraciones de velocidad relativa, ambos utilizables como filtros.
- **Archivos adjuntos:** imágenes, documentos, audio y vídeo, con control de FPS y separación del análisis de audio para el vídeo. Los documentos se procesan localmente o mediante una instancia remota de MinerU. Un acordeón de archivos adjuntos del chat lista los archivos de una pestaña.
- **Loop Document Processor**: procesamiento de documentos en bucle por carpeta. Permite seleccionar nombres de archivo individuales de la ruta seleccionada.
- **Búsqueda:** etiquetas `#tags` de respuesta automáticas o manuales, búsqueda por palabras clave y búsqueda semántica opcional con un modelo de embeddings local o remoto.
- **LoRA:** los adaptadores LoRA configurados a través de llama.cpp se pueden activar o desactivar en la aplicación.
- **Decodificación especulativa:** **MTP** (incluido MTP integrado), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** y **n-gram**.
- **Protección de las respuestas:** detecta patrones sospechosos de comandos y etiquetas en las respuestas del modelo y bloquea las respuestas marcadas. Las herramientas MCP registradas en la aplicación y el flujo de actualización siguen permitidos. El interruptor **Thr. Det.** de color rojo en la página Home está activado de forma predeterminada. Se guarda por modelo al enviar una solicitud y se aplica a todos los flujos de respuesta de ese modelo, incluido el chat y los benchmarks. Las páginas sin el interruptor muestran su estado mediante una insignia con forma de escudo. Más detalles: [manual de chat](./chat.md#21-streaming-cache-threat-detection-and-abort).
- **Mantenimiento profundo a nivel de datos** de las propiedades de los modelos, los benchmarks y los chats.

**[Chat, archivos adjuntos, contexto y conversaciones guardadas →](./chat.md)**

---

### Plantillas de interfaz

El selector **Template** situado en la parte inferior de la barra lateral izquierda cambia la interfaz de inmediato. La selección se recuerda para páginas y sesiones del navegador posteriores.

- **Default:** el diseño original de CairnMark.
- **Minimalist:** un espacio de trabajo sobrio y de alto contraste.
- **Modern:** un espacio de trabajo oscuro con paneles y controles diferenciados.

Todas las plantillas ofrecen las mismas páginas y controles.

---

### Herramientas MCP

<img src="../tools/tool-setting.jpg" width="50%" alt="Ajuste de herramientas MCP">

Los servidores MCP gestionados por llama.cpp y por CairnMark están disponibles en paralelo. Los servidores se pueden importar desde OpenCode. Los endpoints locales se inician y se detienen automáticamente. Los interruptores globales, de servicio y de subherramienta limitan lo que un modelo puede invocar, y el alcance de las herramientas se puede definir por solicitud. Los límites de ejecución, la política de uso de herramientas y los ajustes de vista previa de páginas web se guardan localmente. Cada respuesta muestra las herramientas que ha utilizado.

**[Gestión de herramientas MCP →](./mcp-tools.md)**

Las guías de configuración y los ejemplos se enumeran en [Manual](#manual).

---

### Creación y comprobación de benchmarks

<img src="../benchmark/create-benchmark.jpg" width="50%" alt="Creador de benchmarks">

El flujo de trabajo de benchmarks genera archivos JSON de benchmark a partir de temas y prompts personalizados y los organiza por categoría y dificultad. Los metadatos se pueden editar. Cada elemento se ejecuta contra un modelo activado. Las respuestas registradas se puntúan y se comparan en gráficos y tablas.

**[Creación, exploración, ejecución, evaluación y resultados de benchmarks →](./benchmarks.md)**

---

## Inicio rápido

Requisitos: Python 3.14, un servidor de modelos local o una clave API de un proveedor alojado, y FFmpeg en `PATH` para la conversión de audio y vídeo.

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

**macOS**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

La aplicación está disponible en [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark se vincula únicamente a `127.0.0.1`.

**[Instalación, copias de seguridad, solución de problemas y desarrollo →](./getting-started.md)**

---

### Primer flujo de trabajo

1. Se configura y se activa un proveedor en **Setup models**.
2. Se selecciona un modelo en **Home** y se envía un mensaje de prueba.
3. Opcional: se genera un conjunto de prompts en **Create benchmark JSON** y se ejecuta desde **Run benchmark**.

Los ajustes, el historial de chat y los archivos de benchmark permanecen en el equipo local.

---

## Versión y actualizaciones

La barra superior muestra la etiqueta de la versión y el número de compilación junto a **Local workspace**. El icono de Git abre el repositorio. Las versiones siguen el formato `Major.Minor.Patch`. El número de parche sigue los commits de Git.

En las instalaciones realizadas con `git clone`, CairnMark compara la rama `main` local con el repositorio público una vez al día. Aparece un botón **Update** cuando existe un commit más reciente. La actualización aplica un fast-forward al repositorio y reinicia el servidor mediante `run.bat` o `run.sh`. Un servidor iniciado con `--dev` se reinicia en modo de desarrollo.

Las actualizaciones se bloquean cuando la instalación no está en `main`, cuando los archivos seguidos tienen cambios locales o cuando la instalación no es un clon de Git. La salida de la actualización y los errores de reinicio se escriben en `instance/application-update.log`.

---

### Mantenimiento

Inspecciona y corrige los datos locales: perfiles de preset guardados de llama.cpp (actualizar, eliminar, nombres descriptivos), archivos JSON de benchmark (restablecer respuestas o puntuaciones, eliminar) y chats guardados o exportados. Un editor JSON solo de valores modifica los archivos de benchmark y de chat sin alterar su estructura.

**[Página de mantenimiento →](./maintenance.md)**

---

## Manual

- [Instalación, datos locales, copias de seguridad y desarrollo](./getting-started.md)
- [Configuración del proveedor de modelos](./model-setup.md)
- [Espacio de trabajo de chat](./chat.md)
- [Gestión de herramientas MCP](./mcp-tools.md)
- [Configuración de herramientas MCP y de SearXNG local](./tool-setup.md)
- [Ejemplos de Weather, Stock, AntV Chart y LibreOffice](./mcp-tools-examples.md)
- [Ejemplos MCP de Wikipedia y Yahoo Finance](./mcp-tools-examples-2.md)
- [Ejemplo MCP de Official Time](./mcp-tools-examples-3.md)
- [Instalación y pruebas de MinerU MCP](./mcp-tools-examples-mineru.md)
- [Ajustes y uso de ComfyUI MCP](./mcp-tools-examples-comfyui.md)
- [Ajustes y uso de OS info MCP](./mcp-tools-examples-os.md)
- [Ajustes y uso de ffmpeg MCP](./mcp-tools-example-ffmpeg.md)
- [Instalación y configuración de LanguageTool MCP](./mcp-tools-examples-languagetool.md)
- [Flujo de trabajo de benchmarks](./benchmarks.md)
- [Mantenimiento](./maintenance.md)

---

## Licencia

CairnMark se publica bajo la [Licencia MIT](LICENSE). Copyright (c) 2026 Primere Development.