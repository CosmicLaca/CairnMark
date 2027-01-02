# Ejemplo de herramienta MCP personalizada: ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) está instalado y configurado como un servicio MCP **Custom** de CairnMark. Expone operaciones locales de FFmpeg como herramientas MCP. Un modelo de chat con capacidades suficientes puede entonces buscar, inspeccionar, recortar, concatenar, escalar, superponer y extraer fotogramas de archivos multimedia locales.

El servicio se añade solo a CairnMark, no a OpenCode ni a llama.cpp. El paquete instalado, el entorno virtual local y la declaración privada en `services/mcp.json` son datos locales. Un clon nuevo del repositorio requiere que se vuelvan a crear.

> **Seguridad y alcance:** ffmpeg-mcp lee y escribe archivos multimedia locales e invoca binarios locales de FFmpeg/FFplay. Solo deben activarse las subherramientas necesarias y solo con prompts de confianza. CairnMark y el servidor MCP no deben exponerse en interfaces no confiables.

> **Nota sobre la licencia:** ffmpeg-mcp tiene licencia MIT en el proyecto original, lo que es compatible con la política de dependencias con licencias permisivas de CairnMark.

---

## 1. Requisitos previos

### FFmpeg / FFplay

ffmpeg-mcp requiere `ffmpeg` y `ffplay` en `PATH`. Comprobación en PowerShell:

```powershell
ffmpeg -version
ffplay -version
```

Si falta alguna instalación, se resuelve instalando FFmpeg (la compilación completa incluye `ffplay`) y volviendo a abrir PowerShell. En Windows, las opciones habituales son winget, Chocolatey o una compilación estática manual colocada en `PATH`.

### uv y Python

El proyecto original utiliza `uv` y declara `requires-python >=3.10`. En Windows se prefiere un intérprete estable de Python 3.13 para la primera instalación. Los intérpretes de última generación (por ejemplo, Python 3.15) pueden impedir la compilación de dependencias como `pydantic-core`.

Comprobación de uv:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Instalación de `uv` si falta:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell se cierra y se vuelve a abrir después de la instalación.

---

## 2. Instalar ffmpeg-mcp en la carpeta de la aplicación

PowerShell se abre en la raíz del repositorio de CairnMark:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

El código fuente se clona en la carpeta MCP de la aplicación:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Un precalentamiento opcional crea un `.venv` local, instala las dependencias y evita un tiempo de espera agotado en la primera sonda:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

El comando inicia un servidor MCP stdio que espera a un cliente. `Ctrl+C` lo detiene una vez que se ha iniciado sin errores de dependencias.

> Sin `--python 3.13`, uv puede elegir un intérprete instalado más reciente. Cuando la compilación de dependencias falla, `--python 3.13` u otro intérprete compatible de Python 3.10–3.13 lo resuelve.

---

## 3. Esquema de configuración

ffmpeg-mcp no tiene campos en el formulario de configuración de CairnMark. Utiliza los binarios locales de FFmpeg de `PATH`.

---

## 4. Añadir el servicio Custom

El icono de la herramienta bajo el campo de entrada del chat en **Home** abre los ajustes de MCP, donde el servicio MCP Custom se añade manualmente.

| Campo | Valor |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` para la primera ejecución sin precalentamiento) |
| Command | Valor mostrado como `$Uv` (por ejemplo, `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | Matriz JSON: `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Endpoint, nombre de usuario y contraseña permanecen vacíos.

Declaración equivalente en `services/mcp.json`:

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp",
    "run",
    "--python",
    "3.13",
    "ffmpeg-mcp"
  ],
  "timeout_ms": 60000
}
```

El comando y el directorio utilizan las rutas absolutas locales. Un Python compatible dedicado puede sustituir `3.13` mediante la ruta absoluta de su intérprete.

Después de guardar:

1. Se activa el interruptor principal de `ffmpeg-mcp` Custom.
2. Se despliega el servicio y solo se activan las subherramientas necesarias.
3. **Save** en los ajustes de MCP almacena la configuración.
4. Un clic derecho en el icono de la herramienta activa el uso global de la herramienta, seguido de un guardado.
5. **Refresh** solo se aplica tras una actualización de ffmpeg-mcp que cambie los nombres o los esquemas de las herramientas.

---

## 5. Herramientas disponibles

ffmpeg-mcp del proyecto original expone actualmente estas herramientas:

| Herramienta | Función |
| --- | --- |
| `find_video_path` | Busca de forma recursiva en un directorio un archivo de vídeo por nombre completo o parcial |
| `get_video_info` | Devuelve metadatos del vídeo, como duración, fps, códec, ancho y alto |
| `clip_video` | Recorta un vídeo por tiempo de inicio/fin o duración |
| `concat_videos` | Concatena vídeos. Utiliza el modo rápido cuando los formatos son compatibles |
| `play_video` | Reproduce vídeo/audio mediante `ffplay` |
| `overlay_video` | Superpone un vídeo sobre otro con posición/desplazamiento |
| `scale_video` | Escala un vídeo. `-2` conserva la relación de aspecto |
| `extract_frames_from_video` | Extrae fotogramas como PNG/JPG/WEBP en un intervalo elegido |

> El README del proyecto original indica compatibilidad con macOS. En Windows, las herramientas pueden funcionar cuando `ffmpeg`/`ffplay` están instalados y son accesibles. El comportamiento debe verificarse en el entorno de destino antes de usarlo en flujos de trabajo importantes.

---

## 6. Ejemplos de prueba

Las pruebas se realizan una vez que el servicio es accesible y las subherramientas necesarias están activadas. Cada prompt pide al modelo que indique los nombres exactos de las herramientas que ha llamado.

### A. Buscar e inspeccionar un vídeo

> Find a video named `sample.mp4` under `D:\Media` (or my chosen folder), then
> inspect it and report duration, resolution, fps, and codec. List the exact MCP
> tools you called.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Resultado esperado:** `find_video_path` seguida de `get_video_info`, con una ruta clara y un resumen de los metadatos. Si hay varios archivos coincidentes, el modelo indica cuál ha seleccionado.

### B. Recortar un segmento

> Use ffmpeg-mcp to clip `D:\Media\input.mp4` from 00:00:10 to 00:00:25 and
> return the output file path. Tell me which tool you used and the parameters
> you passed.

**Resultado esperado:** una llamada a `clip_video` con inicio/fin o duración. La ruta de salida se indica de forma exacta.

### C. Extraer fotogramas

> Extract one frame per second from `D:\Media\input.mp4` into
> `D:\Media\frames`, as JPG, maximum 10 frames. Report the output folder and the
> tool call details.

**Resultado esperado:** `extract_frames_from_video` con `fps=1`, `format=1` (JPG), `total_frames=10`. La carpeta de salida existe después de la ejecución.

### D. Escalar y concatenar

> Scale `D:\Media\a.mp4` to width 1280 while preserving aspect ratio, then
> concatenate the scaled output with `D:\Media\b.mp4` into
> `D:\Media\joined.mp4`. List each tool call in order.

**Resultado esperado:** `scale_video` seguida de `concat_videos`. Cuando las entradas no son compatibles para una concatenación rápida, el modelo indica el resultado o el error de la herramienta sin hacer suposiciones.

### E. Prueba segura de un caso extremo

> Try to play `D:\Media\missing-file.mp4` with ffmpeg-mcp. If it fails, report
> the error clearly and do not fabricate playback results.

**Resultado esperado:** un error claro de la herramienta o un resultado de no encontrado, sin salida multimedia inventada.

---

## 7. Solución de problemas

| Problema | Causa y solución |
| --- | --- |
| `MCP service is not accessible` / tiempo de espera agotado en la primera sonda | Se resuelve con un precalentamiento mediante `uv --directory ... run --python 3.13 ffmpeg-mcp`, seguido de `Ctrl+C` después del inicio. El tiempo de espera se aumenta a `120000` ms. |
| La compilación de dependencias falla en Python 3.15+ | Se utiliza un intérprete compatible, p. ej. `--python 3.13`. El `.venv` defectuoso se elimina antes de reintentarlo. |
| No se encuentra `ffmpeg` ni `ffplay` | Ambos binarios deben estar en `PATH`. CairnMark se vuelve a abrir después de cambiar el PATH. |
| Archivo no encontrado / salida incorrecta | Los prompts utilizan rutas absolutas. El modelo debe haber buscado en el directorio previsto. |
| `play_video` no abre ninguna ventana o falla en una sesión remota o sin interfaz | FFplay requiere una sesión local con capacidad de GUI. |
| La lista de herramientas ha cambiado tras una actualización | **Refresh** en los ajustes de MCP actualiza la lista. |
| Solicitud del firewall | Se permite el ejecutable local `uv.exe`/Python según sea necesario. El propio servidor MCP se ejecuta mediante stdio. uv solo necesita acceso saliente durante la instalación de dependencias. |

Para obtener información sobre el comportamiento global de MCP, consulte **[MCP tool handling](./mcp-tools.md)**.