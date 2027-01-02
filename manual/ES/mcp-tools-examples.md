# Ejemplos de herramientas MCP personalizadas

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./mcp-tools-examples.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/mcp-tools-examples.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Esta guía configura cuatro servicios MCP directamente en CairnMark:

- el ejemplo de meteorología en Python incluido
- el ejemplo de información bursátil en Python incluido
- un servidor AntV Chart MCP instalado localmente
- un servidor LibreOffice MCP instalado localmente

Los cuatro son servicios **Custom** de CairnMark. No requieren ninguna configuración MCP en llama.cpp y no se configura ninguna herramienta dentro de llama.cpp.

La base de datos MCP, los ajustes guardados, las credenciales, los paquetes de Node instalados y el archivo privado `services/mcp.json` son datos locales. Cada instalación añade los servicios a través de la aplicación y guarda sus propios ajustes.

---

## 1. Preparar CairnMark

En primer lugar, se realiza la instalación normal de CairnMark. Los comandos suponen una terminal de PowerShell abierta en la raíz del repositorio:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

El entorno principal de Python ya proporciona el paquete Python de MCP que utilizan `weather_server.py` y `stock_server.py`. Estos dos ejemplos no necesitan entornos virtuales independientes.

**Add new custom MCP service** se encuentra en el icono de herramientas situado debajo del campo de entrada del chat en **Home**. Un servicio stdio local utiliza estos campos:

| Campo | Función |
| --- | --- |
| Name | Nombre único del servicio que se muestra en CairnMark |
| Timeout (ms) | Duración máxima de inicio, descubrimiento y llamada |
| Command | Ruta absoluta a Python, Node.js u otro ejecutable |
| Args (JSON array) | Matriz JSON que contiene el script del servidor y los argumentos |

Los campos endpoint, username y password están presentes de forma predeterminada. Los cuatro servidores stdio no utilizan endpoint ni username, por lo que endpoint permanece vacío. El ejemplo bursátil utiliza el campo password para su clave de API.

**Add tool** inicia el comando, realiza el descubrimiento MCP y añade el servicio solo cuando este es accesible. A continuación:

1. El servicio principal Custom se activa.
2. El servicio se expande y solo se activan las subherramientas necesarias.
3. **Save** en los ajustes de MCP guarda la configuración.
4. Un clic derecho en el icono de herramientas activa el uso global de herramientas, seguido de un guardado de los ajustes globales.

Para flujos de trabajo con documentos, una configuración inicial útil es de 15 rondas de llamadas a herramientas, 30 llamadas en total y dos fallos consecutivos. Las solicitudes breves de meteorología y bursátil normalmente requieren una o dos llamadas.

---

## 2. Ejemplo de meteorología

### Qué utiliza

`mcp_tools/weather_server.py` es un servidor MCP stdio local en Python. Se pone en contacto con las API públicas de geocodificación y previsiones de Open-Meteo a través de HTTPS. Necesita acceso a internet y no requiere clave de API.

| Herramienta | Función |
| --- | --- |
| `get_current_weather` | Condiciones actuales de una ubicación indicada |
| `get_weather_forecast` | Una previsión diaria de uno a siete días |

La meteorología actual admite grados Celsius o Fahrenheit y las unidades de velocidad del viento `kmh`, `mph`, `ms` y `kn`. Las solicitudes de previsión admiten de uno a siete días.

### Verificar los archivos

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Ambos comandos devuelven `True`. No se necesita ninguna instalación adicional de paquetes tras los requisitos normales de CairnMark.

### Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

PowerShell genera los valores locales exactos:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

La primera salida se introduce en **Command** y la matriz JSON en **Args**. Endpoint, username y password permanecen vacíos. **Add tool** añade el servicio. Ambas subherramientas de meteorología se activan y la configuración se guarda.

### Prompts de prueba

> Use the Weather tool to report the current weather in Budapest, Hungary.
> Include observation time, temperature, apparent temperature, humidity,
> precipitation, wind speed, and source.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="Espacio de trabajo del chat de CairnMark">

> Use the Weather forecast tool for a five-day forecast for London, United
> Kingdom. Return a Markdown table with date, conditions, minimum and maximum
> temperature, and maximum precipitation probability.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="Espacio de trabajo del chat de CairnMark">

---

### Solución de problemas de meteorología

| Problema | Causa y solución |
| --- | --- |
| Nombre de lugar ambiguo | Se añade el país o la región al prompt. |
| `No location was found` | La geocodificación de Open-Meteo no devolvió ninguna coincidencia. |
| Error de accesibilidad | Normalmente se trata de un problema de internet, DNS, proxy o cortafuegos, no de un problema de configuración MCP. |
| Error de previsión | El valor de `days` debe estar entre 1 y 7. |

---

## 3. Ejemplo de información bursátil

### Qué utiliza

`mcp_tools/stock_server.py` es un servidor MCP stdio local en Python con Alpha Vantage como base. Requiere acceso a internet y una clave de API de Alpha Vantage. Los datos financieros devueltos son informativos y no constituyen asesoramiento de inversión.

| Herramienta | Función |
| --- | --- |
| `search_stock_symbols` | Busca símbolos de ticker de acciones, ETF o fondos de inversión |
| `get_stock_quote` | Obtiene la última cotización de cierre disponible |
| `get_daily_stock_prices` | Obtiene de una a 100 filas diarias OHLCV recientes |

El nivel gratuito de la API puede devolver datos con retraso o de cierre y puede aplicar límites de solicitudes. CairnMark informa de los errores del proveedor y no inventa valores.

### Verificar los archivos

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | La clave de API de Alpha Vantage |

PowerShell genera los valores del comando y de los argumentos:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Endpoint y username permanecen vacíos. La clave de API se introduce solo en **Password**. CairnMark almacena los campos de contraseña cifrados y proporciona el valor al proceso del servidor. La clave no se coloca en el comando, los argumentos, la URL ni la respuesta del chat.

**Add tool** añade el servicio. El servicio principal y las subherramientas bursátiles necesarias se activan y la configuración se guarda.

### Prompts de prueba

> Use the Stock tool to search for the ticker symbol of International Business
> Machines. Return symbol, company name, region, currency, and match score.

> Use the Stock tool to retrieve the latest available IBM quote. Include the
> trading date, open, high, low, price, previous close, change, change percent,
> volume, data freshness, and source.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="Espacio de trabajo del chat de CairnMark">

> Use the Stock tool to retrieve the ten most recent daily prices for MSFT and
> present date, open, high, low, close, and volume in a table.

### Solución de problemas bursátiles

| Problema | Causa y solución |
| --- | --- |
| `An Alpha Vantage API key is required` | El campo password está vacío o no se guardó. |
| Respuestas `Information` o `Note` del proveedor | Normalmente se trata de un límite de la API. |
| Ticker incierto | Una búsqueda del símbolo antes de la solicitud de cotización lo resuelve. |
| Clave de API en el endpoint o en el prompt | La clave pertenece solo a **Password**. |

---

## 4. AntV Chart MCP

### Instalación local

Un manifiesto de paquetes con versión fijada se almacena en `mcp_tools/antv-chart`. La carpeta `node_modules` es datos de instalación local. Se requiere Node.js 18 o posterior.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

El comando final devuelve `True`. El manifiesto fija `@antv/mcp-server-chart` en la versión `0.9.10`.

### Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Ruta absoluta devuelta por `(Get-Command node).Source` |
| Args | Ruta del servidor de gráficos seguida de `--transport`, `stdio` |

PowerShell genera los valores para el formulario:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Endpoint, username y password permanecen vacíos. **Add tool** añade el servicio. El servicio principal y solo los generadores de gráficos previstos se activan.

### Prompts de prueba

> Use AntV Chart to create a line chart of monthly revenue: January 12000,
> February 14500, March 13200, April 17800, May 19300, June 22100. Title it
> “First Half Revenue”, label the Y axis “USD”, and return the generated chart.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="Espacio de trabajo del chat de CairnMark">

> Use AntV Chart to create a dual-axis chart. Months: Jan, Feb, Mar, Apr, May.
> Sales: 120, 150, 135, 180, 210. Profit-margin percentages: 12, 15, 14, 18, 21. 
> Use columns for sales and a line for profit margin.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="Espacio de trabajo del chat de CairnMark">

### Respuestas y descargas de gráficos

El proceso MCP se ejecuta localmente y el resultado de un gráfico puede alojarse en una URL de imagen externa. CairnMark comprueba el tipo MIME de la respuesta. Cuando la URL devuelve una imagen, con o sin extensión de nombre de archivo, el mensaje del asistente muestra una vista previa de la imagen, una acción de búsqueda inversa de imágenes y un botón de descarga.

Cuando el host remoto caduca o bloquea la URL posteriormente, un chat guardado conserva el enlace mientras la imagen desaparece. Las imágenes de gráficos importantes se descargan mientras siguen siendo accesibles.

### Solución de problemas de AntV

| Problema | Causa y solución |
| --- | --- |
| **Add tool** falla | Deben verificarse la ruta absoluta de Node y la ruta de `build/index.js`. |
| Falta `node_modules` | Se vuelve a ejecutar `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` tras un clon nuevo o tras eliminar el directorio `node_modules`. |
| Aparece un hipervínculo en lugar de una imagen | La URL no devolvió un tipo MIME de imagen o no fue accesible. |
| El modelo elige el tipo de gráfico incorrecto | Se activan solo las subherramientas de gráficos necesarias para el prompt. |

---

## 5. LibreOffice MCP

### Requisitos y archivos locales

LibreOffice se instala localmente en primer lugar. La integración utiliza el Python integrado de LibreOffice, ya que ese intérprete incluye el puente UNO necesario.

La integración local consta de:

- `mcp_tools/libreoffice_server.py`, el lanzador de CairnMark
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, el servidor MCP
- `mcp_tools/lo-profile-custom/`, datos de perfil local generados
- `Generated-documents/`, salida de documentos generados

El perfil y los documentos generados son datos locales. El servidor LibreOffice MCP incluido tiene licencia Apache-2.0. No se requiere ningún contenedor Docker ni ninguna instalación independiente de paquetes de Python.

Los comandos siguientes verifican la instalación y localizan el Python integrado de LibreOffice. La ruta corresponde a una ubicación habitual de Windows y cambia si LibreOffice se instala en otro lugar:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

Las tres comprobaciones devuelven `True`.

### Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Ruta absoluta a `program/python.exe` de LibreOffice |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

PowerShell genera el valor del argumento:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Endpoint, username y password permanecen vacíos. **Add tool** añade el servicio. La generación de documentos de Writer requiere al menos estas subherramientas:

- `lo_new`
- `writer_append`
- `writer_insert_table`, para tablas
- `writer_list_styles` y `writer_set_paragraph`, para estilos de párrafo
- `lo_save`
- `lo_close`

Las herramientas de Calc, Impress, Draw, conversión, imagen y lectura de documentos se activan solo cuando un prompt las necesita.

### Flujos de trabajo con documentos con estado

`lo_new` o `lo_open` devuelve un ID de documento. CairnMark mantiene vivo el proceso MCP stdio Custom durante todo el bucle de herramientas del asistente, por lo que el mismo ID sigue siendo válido para las llamadas de anexar, tabla, guardar y cerrar. La sesión se cierra después de la respuesta del asistente. Por lo tanto, un prompt crea, edita, guarda y cierra el documento dentro de una sola respuesta.

Las 15 rondas y 30 llamadas totales recomendadas permiten un flujo de trabajo de Writer más largo. Cuando la ejecución se detiene antes de `lo_save`, los límites globales, el ajuste de fallos consecutivos y la transcripción de llamadas a herramientas del asistente muestran la causa.

### Salida, nombres a prueba de colisiones y descargas

Los nombres de guardado relativos se escriben dentro de `Generated-documents`. El lanzador restringe el acceso de LibreOffice a los archivos a ese directorio de salida.

El guardar como de LibreOffice nunca sobrescribe un destino existente. El primer guardado conserva el nombre solicitado. Cuando el nombre ya existe, el servidor añade la fecha y la hora locales hasta los segundos:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Una segunda colisión dentro del mismo segundo recibe un sufijo numérico adicional. El resultado de la herramienta devuelve la ruta real. CairnMark muestra ese nombre de archivo en el mensaje del asistente como una tarjeta de documento con una flecha de descarga.

Las tarjetas de documento se restauran cuando se vuelve a cargar un chat activo, se reanuda una conversación guardada o se importa una exportación de chat de CairnMark, siempre que el archivo al que se hace referencia exista dentro de `Generated-documents`. El JSON del chat no incrusta los bytes del documento. Mover una conversación a otra instalación requiere copiar `Generated-documents` por separado.

### Prompt de prueba de Writer

> Use LibreOffice tools to create a professionally formatted Writer document
> about renewable energy. Add the title “Renewable Energy Outlook 2035” using a
> title or heading style. Write substantial sections about solar power, wind
> energy, and energy storage. Insert a table with columns Technology, Typical
> Efficiency, Main Advantage, Main Challenge, and Outlook. Add a conclusion.
> Save the document as `renewable-energy-outlook-2035.docx`, then close it.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="Espacio de trabajo del chat de CairnMark">

El servidor admite estilos de párrafo y tablas estructuradas. Su herramienta `writer_insert_table` no expone colores de fondo granulares por celda ni formato en negrita de celdas individuales. El modelo informa de los estilos no admitidos y no afirma que se hayan aplicado.

### Solución de problemas de LibreOffice

| Problema | Causa y solución |
| --- | --- |
| `unknown doc_id` | Un proceso anterior de CairnMark no conservó la sesión MCP Custom. Se reinicia CairnMark tras la actualización y se repite el prompt completo. |
| No hay tarjeta de documento | `lo_save` no se completó, la ruta devuelta está fuera de `Generated-documents` o el archivo se movió o eliminó. |
| Nombre de archivo con marca de tiempo | Es esperable cuando el destino solicitado ya existe. |
| Conflicto de puerto o de perfil | Otra integración utiliza el mismo perfil de LibreOffice. El lanzador de CairnMark utiliza su propia canalización con nombre y el directorio `lo-profile-custom`. |
| LibreOffice instalado fuera de `C:\Program Files\LibreOffice` | El `program/python.exe` real es el comando del servicio Custom, y el valor predeterminado `LO_MCP_SOFFICE` en `mcp_tools/libreoffice_server.py` se actualiza cuando es necesario. |

---

## 6. Solución general de problemas

| Problema | Causa y solución |
| --- | --- |
| El servicio es rechazado por **Add tool** | La ruta del comando debe ser absoluta. **Args** debe ser una matriz JSON válida de cadenas, no una matriz de PowerShell ni una línea de comandos sin formato. Las rutas JSON utilizan barras diagonales o barras invertidas escapadas. Los comandos `Test-Path` comprueban el ejecutable y el punto de entrada del servidor. Un inicio lento de LibreOffice requiere un timeout más largo. |
| El servicio está en línea, pero el modelo no lo utiliza | Deben estar activados el uso global de herramientas, el interruptor del servicio principal Custom y el interruptor individual de la subherramienta. **Refresh** se aplica tras instalar una versión diferente del paquete o cambiar las herramientas expuestas. El prompt de prueba nombra la herramienta de forma explícita. |
| El texto sin formato de la llamada a herramientas aparece en la respuesta del asistente | El modelo necesita un soporte fiable de llamadas a herramientas. CairnMark recupera las plantillas de llamadas sin formato compatibles de llama.cpp, incluido el texto multilínea de Writer. La ejecución sigue deteniéndose en el límite de rondas, de llamadas totales o de fallos configurado. |
| Un chat guardado o importado no tiene descarga | Las tarjetas de documento se reconstruyen a partir de resultados de guardado de LibreOffice verificados. El archivo al que se hace referencia debe existir en `Generated-documents`. El registro de la conversación no es una copia de seguridad del documento. |

Respecto al interruptor global, la directiva de ejecución, los estados de los servicios y el comportamiento de actualización, consulte **[MCP tool handling](./mcp-tools.md)**. SearXNG cuenta con su propia **[local SearXNG setup guide](./tool-setup.md)**.