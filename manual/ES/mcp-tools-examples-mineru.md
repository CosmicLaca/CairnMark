<a id="mineru-mcp-installation-and-test-examples"></a>
# MinerU: ejemplos de instalación y prueba de MCP

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Hay cuatro opciones de MinerU MCP disponibles para CairnMark:

1. `mineru-selfhosted-mcp`: un puente hacia una API de MinerU bajo el control del usuario
2. `mineru-mcp`: el paquete comunitario anterior, con modos local y en la nube
3. `mineru-open-mcp`: el servicio MCP oficial en la nube de MinerU
4. `mineru-fastmcp-wrapper`: un pequeño wrapper local para un endpoint síncrono compatible de MinerU

Los comandos siguientes son solo instrucciones. CairnMark no instala ninguno de estos paquetes de forma automática, y el repositorio no contiene paquetes MCP descargados, declaraciones de servicios privados, tokens ni documentos generados.

Las descripciones de los paquetes están disponibles en PyPI para [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) y [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/). La API actual de self-hosted está documentada en el [repositorio oficial de MinerU](https://github.com/opendatalab/MinerU).

> **Privacidad de los documentos:** `mineru-open-mcp` envía documentos a la nube de MinerU. `mineru-selfhosted-mcp`, `mineru-mcp` en modo local y el wrapper envían los documentos a la dirección de API exacta guardada en sus campos de configuración de CairnMark. La dirección se verifica antes de activar un servicio.

## Comparación

Las opciones MCP permiten que el asistente de chat llame a MinerU, por lo que no se necesita un flujo de trabajo manual aparte de carga y copia.

| Opción | Ubicación del procesamiento | Ventaja principal | API compatible | Uso más adecuado | Limitación principal |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Servidor local o remoto de self-hosted | Conjunto de herramientas más completo (salud, análisis, cargas por fases, bibliotecas, mantenimiento) y la mejor automatización | APIs actuales de MinerU basadas en tareas, como `/v1/tasks` | Flujos de trabajo repetidos con documentos privados controlados desde el chat | Más herramientas y configuración de las que requiere una carga sencilla |
| `mineru-mcp` | API local en modo local, nube en modo remoto | Interfaz de dos herramientas con detección del idioma de OCR | APIs locales heredadas que exponen `/file_parse` | Probar una implementación anterior compatible con MinerU | La versión 1.0.0 requiere soluciones alternativas para las dependencias y stdio, y no analiza mediante MinerU 4.1.7 |
| `mineru-open-mcp` | Nube de MinerU | Servicio oficial sin necesidad de mantener un servidor local de MinerU | API de la nube de MinerU | Pruebas rápidas con archivos públicos o no confidenciales | Los documentos salen de la máquina. El modo Flash tiene límites de archivos y de salida |
| `mineru-fastmcp-wrapper` | El servidor de MinerU configurado | Código reducido y auditable, con una única herramienta específica | `/file_parse` o `/v1/file_parse` síncronos | Una API personalizada o heredada con un formato de respuesta conocido | Requiere adaptación para APIs basadas en tareas y otros formatos de respuesta |
| MinerU local sin MCP | Servidor local de MinerU | Menos componentes, dependencias y capas de protocolo | Lo que el cliente de carga local admita de forma directa | Cargas puntuales que solo necesitan el documento convertido | El asistente no puede iniciar el análisis, seleccionar herramientas, comprobar el estado ni automatizar pasos posteriores |

Para un único documento cargado, MinerU local directo sin MCP suele ser la mejor opción. Se inicia más rápido, tiene menos puntos de fallo, evita la sobrecarga de selección de herramientas y de contexto, y muestra los errores de la API de forma más directa. MCP resulta aplicable cuando el asistente elige documentos de forma repetida, inicia el análisis, inspecciona el estado de salud, procesa varios archivos o continúa automáticamente con el Markdown devuelto. Para MinerU 4.1.7, `mineru-selfhosted-mcp` ofrece estas capacidades automatizadas.

---

## 1. Preparar PowerShell y uv

PowerShell se abre en la raíz del repositorio de CairnMark:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Comprobación de Python y uv:

```powershell
py --version
uv --version
uvx --version
```

Si falta uv, se instala así, seguido de un reinicio de PowerShell y de una nueva creación de `$ProjectRoot`:

```powershell
winget install --id=astral-sh.uv -e
```

El campo **Command** de CairnMark siempre admite una ruta absoluta:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

**Home → MCP settings → Add new custom MCP service** añade cada servicio. El nombre del servicio se introduce exactamente como se indica en esta guía, porque el nombre selecciona el panel de configuración correspondiente. Después de guardar un servicio nuevo, **Refresh** carga sus herramientas, se activan las subherramientas necesarias y se guardan los ajustes de MCP.

---

## 2. Puente de self-hosted: `mineru-selfhosted-mcp`

Esta es la opción recomendada cuando la API de MinerU se ejecuta en la máquina local o en un servidor bajo el control del usuario. El paquete actual expone herramientas de salud, documentos, directorios, carga por fases, idioma de OCR y limpieza.

### Preparar la caché de uv

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

`Ctrl+C` detiene el servidor después de que el paquete se descargue y el servidor stdio se inicie. El valor de Args para el modo sin conexión:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

### Valores del servicio en CairnMark

| Campo | Valor |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Ruta absoluta impresa como `$Uvx` |
| Args | JSON completo de una sola línea impreso arriba |

El panel de configuración proporciona estos valores al proceso iniciado:

| Campo de configuración | Valor de prueba local | Valor de prueba para self-hosted remoto |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (versiones actuales) | Vacío, salvo que sea obligatorio | Token del servidor si es obligatorio |
| MinerU API token (versiones heredadas) | Vacío | Solo para una versión que documente un token |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Desactivado | Desactivado, salvo que el puente deba usar un proxy configurado |
| Log directory | Ruta absoluta local opcional | Ruta absoluta local opcional |
| Published download directory | Vacío para stdio local | Se define solo para el modo HTTP alojado |
| Published download base URL | Vacío para stdio local | URL de descarga pública para el modo HTTP alojado |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio` cuando CairnMark inicia el puente |
| HTTP bind host / port | Valores predeterminados | Se usa solo cuando el servidor MCP se aloja por separado |
| Staged upload directory | Opcional | Directorio del lado del servidor en el modo HTTP alojado |

**La MinerU API base URL se define siempre de forma explícita.** Algunas versiones publicadas usan de forma predeterminada una dirección IP externa, y una dirección omitida puede enviar documentos a un servidor fuera del control del usuario. Las versiones actuales usan una API key y las versiones anteriores un API token. Solo se define el campo que admite la versión instalada.

Una API remota se verifica primero, sin cargar ningún documento:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

Se prefiere una VPN, un túnel SSH o un proxy inverso HTTPS. Una API de MinerU sin autenticación no se expone directamente a Internet público.

### Prompts de prueba

Prueba solo de estado de salud:

> Llama a `mineru_health`. Indica la dirección de API configurada, el estado de la
> respuesta y la versión del servicio o sus capacidades. No cargues ni analices
> ningún documento.

Prueba de análisis local:

> Analiza el documento local `C:/absolute/path/test.pdf`. Devuelve el Markdown,
> conserva los encabezados y las tablas, e indica la herramienta exacta de MinerU
> llamada, el tiempo transcurrido, el número de archivos completados y el número
> de archivos fallidos.

Prueba del puente remoto:

> Usa el servicio de MinerU de self-hosted configurado para analizar
> `C:/absolute/path/test.pdf`. Devuelve solo los dos primeros encabezados y el
> primer párrafo; después, indica si se ha creado un ZIP o una URL de descarga.

Prueba de limpieza:

> Lista lo que la herramienta de limpieza del registro de MinerU eliminaría si se
> conservaran los últimos siete días. No elimines nada salvo que la herramienta
> admita una simulación; si no la admite, explícalo y detente.

---

## 3. Paquete comunitario: `mineru-mcp`

El paquete proporciona `parse_documents` y `get_ocr_languages`. Su modo local se activa mediante el campo de configuración **Use local MinerU API**. En PyPI hay paquetes y forks con nombres similares. Se verifica que el paquete instalado sea exactamente [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) y se revisan su mantenedor y sus rutas antes de procesar archivos privados.

### Instalar en un entorno aislado local de la aplicación

```powershell
$CommunityRoot = Join-Path $ProjectRoot "mcp_tools\mineru-mcp"
$CommunityVenv = Join-Path $CommunityRoot ".venv"
New-Item -ItemType Directory -Path $CommunityRoot -Force | Out-Null

py -m venv $CommunityVenv
$CommunityPython = Join-Path $CommunityVenv "Scripts\python.exe"
& $CommunityPython -m pip install --upgrade pip
& $CommunityPython -m pip install "mineru-mcp==1.0.0" "pydantic==2.13.5"
& $CommunityPython -m mineru.cli --help
```

La salida de ayuda confirma que el paquete se importa correctamente, sin iniciar el servidor.

### Valores del servicio en CairnMark

| Campo | Valor |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Ruta absoluta guardada en `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Valores de configuración para un servicio local:

| Campo de configuración | Valor |
| --- | --- |
| Use local MinerU API | Activado |
| Local MinerU API base URL | `http://127.0.0.1:8100` para el ejemplo local de MinerU 4.1.7 |
| Remote MinerU API base URL | Predeterminado. Se ignora en modo local |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

La CLI del paquete escribe banners de inicio en la salida estándar, lo que corrompe el protocolo MCP stdio. El valor de Args alternativo indicado arriba inicia el servidor directamente y deja la salida estándar reservada para los mensajes de MCP. La versión 1.0.0 también se niega a iniciarse sin una API key, incluso en modo local. El marcador `local` no vacío satisface esa comprobación de inicio y no se envía a la ruta local `/file_parse`.

`mineru-mcp==1.0.0` instala un SDK de MCP anterior que no es compatible con Pydantic 2.14. Fijar Pydantic en 2.13.5 evita un fallo durante la importación. Un entorno local de la aplicación ya existente se repara con:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

El fijado solo corrige el inicio del proceso. El paquete comunitario envía los documentos a `/file_parse`, mientras que MinerU 4.1.7 expone su flujo de procesamiento mediante `/v1/tasks`. Por lo tanto, el paquete comunitario no puede analizar documentos con la API de MinerU 4.1.7 `http://127.0.0.1:8100`, aunque `/v1/health` informe de que todo está correcto. `mineru-selfhosted-mcp` sí da servicio a esta API. Para probar el paquete comunitario se necesita una API de MinerU heredada que implemente `/file_parse`.

Prompts de prueba:

> Llama a `get_ocr_languages` y muestra cinco códigos de idioma, incluido el
> inglés si está disponible. No analices ningún documento.

> Usando el modo de API local, analiza `C:/absolute/path/test.pdf` con el OCR
> desactivado y el idioma `en`. Devuelve el título y el primer párrafo del
> Markdown, e indica el directorio de salida.

---

## 4. Servicio oficial en la nube: `mineru-open-mcp`

Este es el paquete MCP oficial de MinerU. No es de self-hosted y envía el documento seleccionado a la nube de MinerU. Sin un token, usa el modo Flash: salida solo en Markdown con un máximo de 20 páginas y 10 MB. La [documentación de la API de MinerU](https://mineru.net/apiManage/docs) describe estos límites de Flash. Este modo no es adecuado para documentos confidenciales.

### Preparar la caché de uv

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

`Ctrl+C` detiene el servidor. El valor de Args para el modo sin conexión:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

### Valores del servicio en CairnMark

| Campo | Valor |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Ruta absoluta impresa como `$Uvx` |
| Args | JSON completo de una sola línea impreso arriba |

| Campo de configuración | Valor |
| --- | --- |
| MinerU cloud API token | Vacío para el modo Flash; en otro caso, el token personal |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Se ignora en modo stdio |

Prueba del modo Flash con un documento no confidencial:

> Analiza las páginas 1-2 de `C:/absolute/path/public-test.pdf` usando el modo
> Flash de MinerU. Devuelve los encabezados del Markdown, identifica la
> herramienta llamada e indica cualquier URL de la nube o ruta de salida guardada
> localmente.

Prueba con URL remota:

> Analiza en Markdown las dos primeras páginas de esta URL de PDF público.
> Conserva las tablas y las fórmulas, y lista la herramienta exacta de MinerU
> llamada: `PUBLIC_PDF_URL`.

---

## 5. Wrapper FastMCP mínimo: `mineru-fastmcp-wrapper`

El wrapper se aplica cuando una API de self-hosted expone una ruta multipart síncrona compatible con `/file_parse` o `/v1/file_parse`. La API general `/v1/tasks` de MinerU 4.x usa pasos de creación, carga, sondeo y descarga. `mineru-selfhosted-mcp` da servicio a esa API, y el wrapper ligero se deja sin ampliar.

Se crea un entorno aislado:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Un entorno de wrapper creado con Pydantic 2.14 se repara antes de iniciar el servidor:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

FastMCP 2.11.2 instala el SDK de MCP 1.10.1, que importa una utilidad interna de Pydantic que Pydantic 2.14 eliminó. El fijado en 2.13.5 mantiene el SDK importable.

El wrapper se guarda como `mcp_tools/mineru-fastmcp-wrapper/server.py`:

```python
import io
import os
import zipfile
from pathlib import Path

import httpx
from fastmcp import FastMCP


mcp = FastMCP("MinerU local wrapper")


@mcp.tool
def parse_document(file_path: str) -> str:
    """Parse one local document through the configured MinerU endpoint."""
    source = Path(file_path).resolve(strict=True)
    base_url = os.environ["MINERU_BASE_URL"].rstrip("/")
    parse_path = os.getenv("MINERU_PARSE_PATH", "/file_parse")
    timeout = float(os.getenv("MINERU_TIMEOUT", "1800"))
    token = os.getenv("MINERU_API_TOKEN", "").strip()
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    with source.open("rb") as document:
        response = httpx.post(
            f"{base_url}{parse_path}",
            headers=headers,
            files={"files": (source.name, document, "application/octet-stream")},
            timeout=timeout,
        )
    response.raise_for_status()
    if response.content.startswith(b"PK"):
        with zipfile.ZipFile(io.BytesIO(response.content)) as archive:
            markdown_name = next(
                name for name in archive.namelist() if name.endswith(".md")
            )
            markdown = archive.read(markdown_name).decode("utf-8", "replace")
    else:
        payload = response.json()
        results = payload.get("results") or []
        markdown = results[0].get("md_content", "") if results else ""
    if not markdown.strip():
        raise RuntimeError("MinerU response did not contain Markdown")
    output_dir = Path(os.getenv("OUTPUT_DIR", "./mineru-out"))
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"{source.stem}.md"
    output_path.write_text(markdown, encoding="utf-8")
    return f"{markdown}\n\nSaved to: {output_path.resolve()}"


if __name__ == "__main__":
    mcp.run()
```

Un inicio del wrapper, seguido de `Ctrl+C` cuando alcance el estado de espera de stdio:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

### Valores del servicio en CairnMark

| Campo | Valor |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Ruta absoluta guardada en `$WrapperPython` |
| Args | Matriz JSON que contiene la ruta absoluta de `server.py` |

PowerShell genera el campo Args, lo que evita escribir barras diagonales invertidas escapadas:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Campo de configuración | Valor |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Vacío, salvo que el servicio lo requiera |
| Synchronous parse route | Coincide con la API: `/file_parse` o `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Prueba del wrapper:

> Usa `parse_document` en `C:/absolute/path/test.pdf`. Devuelve el título del
> Markdown, el primer párrafo y la ruta absoluta del Markdown guardado.

---

## 6. Actualización, secretos y solución de problemas

Los valores de configuración se transmiten solo al proceso MCP iniciado. Los campos de tipo contraseña se guardan cifrados y no aparecen ni en Args ni en el formulario después de guardar.

El tiempo de espera de CairnMark se mide en milisegundos. `1800000` corresponde al habitual tiempo de espera de análisis de 1800 segundos de los paquetes.

| Problema | Causa y solución |
| --- | --- |
| `spawn ... ENOENT` | **Command** no es una ruta absoluta de un ejecutable. |
| **Args must be a JSON array of strings** | La matriz JSON de una sola línea tiene un formato incorrecto, o se pegó el nombre de una variable de PowerShell en lugar de su salida. |
| Una comprobación de salud se completa correctamente, pero el análisis falla | Una comprobación de salud correcta no demuestra la compatibilidad con la API. Se comparan las rutas esperadas por el paquete MCP instalado con la versión del servidor MinerU. |
| Un inicio de uv sin conexión falla | Se vuelve a ejecutar el comando de caché en línea y se permite que se inicie, seguido de `Ctrl+C`. Después se restauran los Args con `--offline`. |
| Las herramientas cambiaron después de actualizar un paquete | **Refresh** en los ajustes de MCP vuelve a cargar la lista de herramientas. Los nombres de las herramientas detectadas de forma nueva se revisan antes de activarlas. |

Respecto a los interruptores globales de herramientas, al alcance automático rápido, a los límites de ejecución y al comportamiento de actualización de los servicios, consulte **[MCP tool handling](./mcp-tools.md)**.