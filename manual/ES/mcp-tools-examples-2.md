<a id="custom-mcp-tool-examples-wikipedia-and-yahoo-finance"></a>
# Ejemplos de herramientas MCP personalizadas: Wikipedia y Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-2.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./mcp-tools-examples-2.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-2.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-2.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-2.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Esta guía instala y configura tres servicios MCP sin clave directamente en CairnMark:

- Wikipedia MCP: búsqueda de artículos, resúmenes, secciones, enlaces, datos clave y temas relacionados
- `yfmcp`: el servidor Yahoo Finance con abundantes funciones
- `yahoo-finance-mcp-server`: un servidor Yahoo Finance alternativo más reducido

Los tres son servicios **Custom** de CairnMark y no se añaden a OpenCode ni a llama.cpp. Los paquetes instalados, las cachés de uv y el archivo privado `services/mcp.json` son datos locales. Un clon nuevo del repositorio requiere que se vuelvan a crear.

Wikipedia no necesita ninguna clave de API. Ambos servidores financieros utilizan endpoints no oficiales de Yahoo Finance a través de `yfinance`. Se aplican los términos, la disponibilidad, el retraso de datos y los límites de solicitudes de Yahoo. El resultado es informativo y no constituye asesoramiento financiero.

---

<a id="1-prepare-cairnmark"></a>
## 1. Preparar CairnMark

En primer lugar se realiza la instalación normal de CairnMark. PowerShell se abre en la raíz del repositorio y la ruta absoluta del proyecto se conserva para los comandos siguientes:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Cada servidor se añade mediante **Add new custom MCP service**, en el icono de herramienta situado debajo del campo de chat de **Home**. Una vez aceptado un servicio:

1. Se activa su interruptor principal Custom.
2. El servicio se despliega y se activan las subherramientas necesarias.
3. **Save** en los ajustes de MCP guarda la configuración.
4. Un clic derecho en el icono de herramienta activa el uso global de la herramienta, seguido de un guardado.
5. **Refresh** solo se aplica tras instalar una versión que modifica la lista de herramientas.

El primer descubrimiento puede tardar más, porque pipx o uv crea un entorno de Python aislado. **Command** admite una ruta absoluta de ejecutable y **Args** una matriz JSON válida.

---

<a id="2-wikipedia-mcp"></a>
## 2. Wikipedia MCP

<a id="features-and-source"></a>
### Funciones y origen

[Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) ofrece la búsqueda en Wikipedia, artículos completos, resúmenes, secciones, enlaces, coordenadas, datos clave y temas relacionados. Admite varios idiomas de Wikipedia y un almacenamiento opcional en caché de las respuestas.

<a id="install-python-and-pipx"></a>
### Instalar Python y pipx

Wikipedia MCP se instala en `mcp_tools/wikipedia-mcp`, de forma separada del entorno virtual principal de CairnMark. Requiere Python 3.11 o posterior y pipx. Instalación de `pipx` si falta:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

`ensurepath` puede solicitar un reinicio de PowerShell. Los comandos siguientes utilizan `py -m pipx` y funcionan antes de que la shell reiniciada encuentre `pipx.exe`.

Se crea un directorio pipx local de la aplicación y se instala el servidor:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"

py -m pipx install wikipedia-mcp

$WikipediaCommand = (
    Resolve-Path (Join-Path $env:PIPX_BIN_DIR "wikipedia-mcp.exe")
).Path
$WikipediaCommand
Test-Path $WikipediaCommand
```

La comprobación final devuelve `True`. Las cuatro variables `PIPX_*` permanecen definidas para `py -m pipx upgrade wikipedia-mcp` y para desinstalar la copia local.

<a id="add-the-custom-service"></a>
### Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Valor mostrado como `$WikipediaCommand` |
| Args | `[]` |

Endpoint, nombre de usuario y contraseña permanecen vacíos. `--language` y `--enable-cache` no se codifican de forma fija en **Args**. El formulario de configuración ofrece:

- un selector de idioma con English como valor predeterminado
- un interruptor **Enable response cache**, activado de forma predeterminada

CairnMark convierte estos dos campos guardados en los argumentos `--language` y `--enable-cache` del servidor. Un cambio de idioma solo requiere **Set up**, la selección del idioma y **Save**.

El servidor original publica cada operación con un nombre corto y un segundo alias con el prefijo `wikipedia_`. Ambos son herramientas MCP públicas equivalentes. Solo se activa un conjunto. Los nombres más cortos resultan más fáciles de seleccionar para un modelo, por lo que los alias con prefijo permanecen desactivados.

<a id="wikipedia-test-prompts"></a>
### Prompts de prueba de Wikipedia

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="Espacio de trabajo de chat de CairnMark">

Con el idioma de configuración cambiado a húngaro y guardado:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="Espacio de trabajo de chat de CairnMark">

<a id="wikipedia-troubleshooting"></a>
### Solución de problemas de Wikipedia

| Problema | Causa y solución |
| --- | --- |
| `spawn ... ENOENT` o un servicio sin conexión | **Command** no es la ruta absoluta de `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`. |
| **Args** vacío o no válido | El valor se corrige a la matriz JSON `[]`. |
| Respuesta de una edición de Wikipedia incorrecta | Se vuelve a abrir **Set up**, se confirma el idioma y se guardan los ajustes del servicio. |
| Título de artículo ambiguo | Primero se realiza una búsqueda. A continuación, un título exacto devuelto se envía a las herramientas de resumen o de artículo. |
| Herramientas duplicadas | Solo permanece activado uno de cada par de alias cortos/con prefijo. |

---

<a id="3-install-uv-for-the-yahoo-finance-servers"></a>
## 3. Instalar uv para los servidores de Yahoo Finance

Ambos servidores de Yahoo Finance utilizan `uvx`. Comprobación de la instalación existente:

```powershell
uv --version
uvx --version
```

Si falta un comando, se instala con Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell se cierra y se vuelve a abrir tras la instalación, se abre de nuevo la raíz del repositorio y se vuelve a crear `$ProjectRoot`. Ruta absoluta del ejecutable:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

Las secciones siguientes colocan la caché de cada paquete en su propia subcarpeta de `mcp_tools`.

---

<a id="4-yfmcp"></a>
## 4. yfmcp

<a id="features-and-local-installation"></a>
### Funciones e instalación local

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) ofrece búsqueda de tickers, información de la empresa, historial de precios, noticias, estados financieros, datos de fondos, tenedores, opciones, datos de analistas, líderes sectoriales y screeners.

Se crea la caché local y se descarga previamente la versión actual:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

El último comando inicia el servidor MCP stdio y espera a un cliente. `Ctrl+C` lo detiene una vez que el servidor se haya iniciado y la descarga haya finalizado. La instalación en caché permanece.

Matriz de argumentos JSON para CairnMark:

```powershell
$YfmcpArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YfmcpCache,
    "yfmcp@latest"
)
ConvertTo-Json -InputObject $YfmcpArgs -Compress
```

<a id="add-the-custom-service-1"></a>
### Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Valor mostrado como `$Uvx` |
| Args | JSON generado a partir de `$YfmcpArgs` |

Endpoint, nombre de usuario y contraseña permanecen vacíos. El argumento `--offline` hace que los inicios normales utilicen la caché local y omitan la comprobación de PyPI.

El formulario de configuración ofrece valores predeterminados para:

- periodo del historial e intervalo de precios
- inclusión de datos premercado y postmercado
- estados financieros anuales, trimestrales o de los últimos doce meses
- calls, puts o ambos tipos de opciones
- tipo de búsqueda de cotizaciones/noticias
- número de resultados principales por sector
- región del screener

Estos son valores predeterminados de las llamadas a herramientas, no argumentos de inicio de uvx. Un valor guardado se aplica únicamente a las herramientas cuyo esquema de entrada MCP admita ese campo. Un argumento elegido por el modelo para la solicitud actual tiene prioridad.

<a id="yfmcp-test-prompts"></a>
### Prompts de prueba de yfmcp

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="Espacio de trabajo de chat de CairnMark">

> Retrieve AAPL option expiration dates, select the nearest
> available date, and summarize both calls and puts for that date. Clearly show
> the expiration date and identify the tools used.
> 
> <img src="../tools/tool-yfmcp-02.jpg" width="90%" alt="Espacio de trabajo de chat de CairnMark">

> Show the ten largest Technology-sector companies and then
> retrieve detailed ticker information for the first company. State that the
> Yahoo Finance source is unofficial.
> 
> <img src="../tools/tool-yfmcp-03.jpg" width="90%" alt="Espacio de trabajo de chat de CairnMark">

<a id="yfmcp-troubleshooting"></a>
### Solución de problemas de yfmcp

| Problema | Causa y solución |
| --- | --- |
| **Add tool** agota el tiempo de espera en el primer inicio | La descarga previa debe haber finalizado. El tiempo de espera permanece en `120000`. |
| Error de uv sin conexión | La caché está incompleta. Se elimina temporalmente `--offline`, el servidor se inicia una vez con éxito y se restaura el argumento. |
| El historial intradía falla | Los intervalos intradía requieren periodos cortos compatibles. Un intervalo de un minuto no puede recuperar muchos meses de historial. |
| Listado regional inesperado | La búsqueda de tickers puede devolver distintos listados regionales. El bolsa o el país se indican cuando la empresa tiene varios símbolos. |
| Al modelo le cuesta elegir una herramienta | Solo se activan las herramientas necesarias para el flujo de trabajo. |

---

<a id="5-yahoo-finance-mcp-server"></a>
## 5. yahoo-finance-mcp-server

<a id="features-and-local-installation-1"></a>
### Funciones e instalación local

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) es una alternativa más reducida. Ofrece información sobre acciones, precios históricos, noticias, acciones corporativas, estados financieros, tenedores, fechas de vencimiento y cadenas de opciones, y recomendaciones de analistas.

Se crea y se calienta su caché separada:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

`Ctrl+C` detiene el servidor cuando informa de que se ha iniciado. Los argumentos del formulario:

```powershell
$YahooServerArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YahooServerCache,
    "yahoo-finance-mcp-server"
)
ConvertTo-Json -InputObject $YahooServerArgs -Compress
```

<a id="add-the-custom-service-2"></a>
### Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Valor mostrado como `$Uvx` |
| Args | JSON generado a partir de `$YahooServerArgs` |

Endpoint, nombre de usuario y contraseña permanecen vacíos. El formulario de configuración ofrece valores predeterminados para:

- periodo e intervalo del historial
- estados de resultados, balances y flujos de caja anuales o trimestrales
- tipo de información sobre tenedores
- opciones call o put
- recomendaciones o subidas/bajadas de calificación
- historial de recomendaciones en meses

Al igual que con `yfmcp`, un valor predeterminado solo se aplica cuando la herramienta llamada admite el campo y el modelo no ha proporcionado ningún valor.

<a id="alternative-server-test-prompts"></a>
### Prompts de prueba del servidor alternativo

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="Espacio de trabajo de chat de CairnMark">

> Retrieve NVIDIA's quarterly income
> statement and institutional holders. Summarize the important values without
> presenting them as investment advice.
> 
> <img src="../tools/tool-jfmcp-02.jpg" width="90%" alt="Espacio de trabajo de chat de CairnMark">

> Find the available SPY option expiration
> dates, select the nearest date, and retrieve its call option chain. State the
> selected expiration date and the exact tools used.
> 
> <img src="../tools/tool-jfmcp-03.jpg" width="90%" alt="Espacio de trabajo de chat de CairnMark">

<a id="alternative-server-troubleshooting"></a>
### Solución de problemas del servidor alternativo

| Problema | Causa y solución |
| --- | --- |
| Los valores predeterminados de configuración no se aplican | El nombre exacto del servicio carga el formulario de configuración correspondiente. |
| La solicitud de la cadena de opciones falla | Primero se recuperan las fechas de vencimiento válidas. |
| Faltan estados financieros, tenedores, recomendaciones u opciones | No están disponibles para todos los tickers. |
| El historial intradía está incompleto | El historial intradía de Yahoo es limitado y puede estar retrasado o sujeto a límites de solicitudes. |

---

<a id="6-compare-the-two-yahoo-finance-servers"></a>
## 6. Comparar los dos servidores de Yahoo Finance

Ambos servidores utilizan `yfinance`, por lo que los servicios se solapan. Sus interfaces MCP son diferentes. `yfmcp` es más amplio e incluye búsqueda de tickers, fondos, screeners y operaciones de analistas más detalladas. `yahoo-finance-mcp-server` es más reducido y más sencillo de manejar para un modelo.

El chat normal utiliza un único servicio financiero, lo que reduce la ambigüedad entre herramientas. Ambos permanecen activados al comparar esquemas, comprobar si un servidor gestiona mejor un ticker o demostrar orígenes equivalentes.

Prompt de comparación:

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="Espacio de trabajo de chat de CairnMark">

Las dos respuestas pueden diferir, porque los servidores pueden seleccionar campos de `yfinance`, formatos, versiones de dependencias o momentos de solicitud distintos. La coincidencia entre los dos wrappers no constituye una confirmación independiente, porque ambos utilizan Yahoo Finance.

---

<a id="7-updating-the-local-installations"></a>
## 7. Actualizar las instalaciones locales

Wikipedia se actualiza con las variables de pipx locales de la aplicación utilizadas durante la instalación:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Cualquier caché de uv se actualiza volviendo a ejecutar su comando de calentamiento en línea con `--refresh`, seguido de `Ctrl+C` tras el inicio:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Tras cualquier actualización, **Refresh** en los ajustes de MCP vuelve a cargar la lista de herramientas. Las herramientas nuevas o renombradas se revisan antes de activarlas. El formulario de configuración puede requerir una actualización cuando un servidor original cambia los valores de argumento aceptados.

Respecto a los interruptores globales, los límites de ejecución, el estado del servicio, el comportamiento de actualización y la solución general de problemas, consulte **[MCP tool handling](./mcp-tools.md)**. El primer grupo de ejemplos locales se encuentra en **[Custom MCP tool examples](./mcp-tools-examples.md)**.