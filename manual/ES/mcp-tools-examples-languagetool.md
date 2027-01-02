<a id="languagetool-mcp-installation-and-setup"></a>
# Instalación y configuración de LanguageTool MCP

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark se conecta a un servidor local de LanguageTool ya en ejecución mediante el wrapper no oficial [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server). El wrapper utiliza MCP sobre stdio y reenvía las comprobaciones a la API HTTP local de LanguageTool.

Se da por supuesto que LanguageTool está disponible en `http://127.0.0.1:8081`. Su instalación y configuración propias quedan fuera de esta guía.

> **Requisito de procesamiento local:** La URL base de la API de LanguageTool en el formulario de configuración se establece explícitamente en `http://127.0.0.1:8081/v2`. El endpoint predeterminado del wrapper es un servidor LanguageTool externo. Con la URL local, el texto comprobado permanece en la máquina y no se requiere ninguna clave de API.

LanguageTool comprueba la ortografía, la gramática, la puntuación y el estilo. No traduce texto.

---

## 1. Requisitos

- Un servidor local de LanguageTool en ejecución en el puerto `8081`
- Git
- Node.js 18 o posterior y npm
- CairnMark capaz de iniciar servicios Custom MCP locales

Comprobación de Node.js y de la API local de LanguageTool en PowerShell:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

La prueba de la API devuelve una respuesta JSON con una colección `matches`. Una solicitud del navegador a `http://127.0.0.1:8081/` que devuelva "Missing arguments" es normal, porque la dirección raíz no es una operación de API.

---

## 2. Instalar el wrapper MCP

Se abre PowerShell en la raíz del repositorio de CairnMark:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` aplica actualizaciones de seguridad compatibles de las dependencias. `npm audit fix --force` requiere revisar y probar primero sus cambios de dependencias incompatibles.

Comprobación del servidor stdio compilado y de Node.js:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` devuelve `True`. Las rutas absolutas impresas se utilizan en la configuración de CairnMark.

---

## 3. Añadir el servicio Custom MCP a CairnMark

**Home → MCP settings → Add new custom MCP service** toma estos valores:

| Campo | Valor |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Ruta absoluta impresa como `$Node` |
| Args | Matriz JSON que contiene la ruta absoluta `dist\index.js` |

El nombre se introduce exactamente como se muestra, porque CairnMark lo utiliza para cargar el formulario de configuración correspondiente.

PowerShell genera el valor de Args, lo que evita escribir barras invertidas Windows escapadas:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Solo como ejemplo:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

El endpoint, el nombre de usuario y la contraseña permanecen vacíos. El servicio se comunica con CairnMark a través de stdio.

**Add tool** añade el servicio. El descubrimiento de herramientas no envía texto a LanguageTool.

---

## 4. Guardar la configuración local de LanguageTool

Una vez que aparezca el Custom service, su formulario de configuración toma estos valores:

| Campo de configuración | Valor local | Función |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Dirige las comprobaciones a la API local de LanguageTool |
| Maximum text length | `40000` | Limita el tamaño de una solicitud de comprobación |

**Save** en el formulario de configuración almacena los valores para este servicio MCP. CairnMark se los transmite al wrapper cuando inicia el proceso. No se requieren variables de entorno de usuario ni del sistema de Windows.

La URL local incluye `/v2`. Sin la URL local guardada, el wrapper utiliza un endpoint externo de LanguageTool.

Una vez guardada la configuración del servicio:

1. El servicio principal Custom queda activado.
2. `languagetool-mcp-server` se expande y se activan las subherramientas de LanguageTool necesarias.
3. **Save** almacena la configuración.
4. Un clic derecho en el botón de la herramienta de chat activa el uso global de herramientas, seguido de otro guardado.

**Status check** se aplica después de que el servidor local de LanguageTool se inicia o se detiene. **Refresh** se aplica únicamente cuando el wrapper añade, elimina o renombra herramientas.

El wrapper expone actualmente estas herramientas:

| Herramienta | Función |
| --- | --- |
| `lt_check_text` | Coincidencias completas de ortografía, gramática, puntuación y estilo |
| `lt_check_text_summary` | Resumen compacto de problemas para textos más largos |
| `lt_list_languages` | Idiomas admitidos por el servidor conectado |

---

## 5. Probar desde el chat

El descubrimiento se verifica primero, sin enviar un documento:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Prueba breve de corrección:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Ejemplo en alemán:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Extracto de un documento más largo:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

Se prefiere un código de idioma explícito. La advertencia de fastText en el inicio de LanguageTool significa que la detección automática de idioma es menos fiable. Las comprobaciones con un idioma especificado no se ven afectadas.

Un documento completo subido requiere primero la extracción del texto, y después se envían a LanguageTool secciones manejables. Las correcciones se revisan antes de sustituir el original, porque las sugerencias de LanguageTool son diagnósticos y no ediciones garantizadas.

El wrapper excluye los bloques de código cercados, las tablas GFM, los bloques HTML y la sintaxis de Markdown de las comprobaciones del texto. El texto de las celdas de tabla que necesite corrección se comprueba por separado.

---

## 6. Actualización y solución de problemas

El wrapper se actualiza desde su directorio de instalación:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

**Refresh** en MCP settings vuelve a cargar entonces la lista de herramientas. Los nombres de las herramientas detectadas se revisan antes de activar herramientas nuevas.

| Problema | Causa y solución |
| --- | --- |
| `node` is not recognized | Node.js 18 o posterior está instalado, PowerShell se ha vuelto a abrir y se ha utilizado la ruta absoluta de `(Get-Command node).Source`. |
| `dist\index.js` is missing | `npm install` y `npm run build` se han ejecutado en el directorio MCP clonado. |
| The MCP service is offline | Command es la ruta absoluta de Node.js y Args es una matriz JSON válida de una sola línea que contiene la ruta absoluta del servidor. |
| LanguageTool connection refused | El servidor local de LanguageTool está iniciado y `http://127.0.0.1:8081/v2/check` se ha verificado con la prueba de PowerShell de la sección 1. |
| Checks use the wrong server | La **LanguageTool API base URL** guardada incluye `/v2`. La configuración del servicio se ha guardado y **Status check** se ha repetido. |
| Automatic language detection is poor | Se ha transmitido un código explícito como `en-US`, `de-DE` o `hu-HU`. |
| A language is unavailable | `lt_list_languages` enumera los idiomas de la instalación de LanguageTool conectada. El wrapper solo utiliza estos. |
| Large input fails | El texto se divide en secciones inferiores a la **Maximum text length** guardada. |

Respecto a los interruptores globales, el ámbito automático de las herramientas, los límites de ejecución y el comportamiento de actualización, véase **[MCP tool handling](./mcp-tools.md)**.