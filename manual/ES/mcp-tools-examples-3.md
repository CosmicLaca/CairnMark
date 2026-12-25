# Ejemplo de herramienta MCP personalizada: Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/us.svg" alt="Inglés (EE. UU.)" title="Inglés (EE. UU.)" height="34"></a> | <a href="../DE/mcp-tools-examples-3.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/mcp-tools-examples-3.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./mcp-tools-examples-3.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Bélgica" title="Bélgica" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-3.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

El [Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time) oficial está instalado y configurado directamente en CairnMark. Devuelve la hora actual en una zona horaria IANA y convierte una hora entre dos zonas horarias IANA. No necesita clave de API ni cuenta externa. Sus dos herramientas añaden un pequeño coste de prompt.

Es un servicio **Custom** de CairnMark y no se añade a OpenCode ni a llama.cpp. La caché de uv y el archivo privado `services/mcp.json` son datos locales. Un clon nuevo del repositorio requiere que se vuelvan a crear.

---

## 1. Preparar CairnMark

Primero se realiza la instalación normal de CairnMark. PowerShell se abre en la raíz del repositorio y se conserva la ruta absoluta del proyecto para los comandos siguientes:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

El servicio se añade mediante **Add new custom MCP service**, en el icono de herramienta situado debajo del campo de entrada del chat en **Home**. Una vez aceptado el servicio:

1. Se activa su interruptor principal Custom.
2. Se expande el servicio y se activan `get_current_time` y `convert_time`.
3. **Save** en los ajustes de MCP guarda la configuración.
4. Un clic derecho en el icono de herramienta activa el uso global de la herramienta, seguido de un guardado.

**Command** admite una ruta absoluta de ejecutable y **Args** una matriz JSON válida.

---

## 2. Instalar Python y uv

El servidor Time utiliza Python y el ejecutor `uvx` que proporciona uv. Comprobación de las instalaciones actuales:

```powershell
py --version
uv --version
uvx --version
```

Si falta uv o uvx, se instala con Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell se cierra y se vuelve a abrir después de la instalación, se abre de nuevo la raíz del repositorio y se vuelve a crear `$ProjectRoot`. La ruta absoluta del ejecutor:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. Preparar el servidor Time local de la aplicación

La caché local de paquetes se crea en `mcp_tools/time` y el servidor se descarga previamente:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

El último comando inicia el servidor MCP stdio y espera a un cliente. `Ctrl+C` lo detiene cuando finaliza la descarga y el servidor se inicia. La instalación en caché permanece.

El valor JSON en una sola línea para el campo **Args** de CairnMark:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

Se copia la línea de salida completa, incluidos los corchetes de apertura y cierre. El formulario solo admite una matriz JSON de cadenas, por lo que `$TimeArgs`, `$TimeCache` y otros nombres de variables de PowerShell no son entradas válidas.

Para una instalación de CairnMark en `E:\!Works\AI\!Applications\ClairnMark`, **Args** contiene:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

El ejemplo utiliza barras diagonales, que evitan el escape de las barras invertidas de Windows en JSON. La salida generada por PowerShell puede contener barras invertidas escapadas, que también son JSON válido.

El servidor no se instala en el entorno virtual principal de CairnMark. El paquete y el entorno permanecen en `mcp_tools/time/cache`.

---

## 4. Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Valor impreso como `$Uvx` |
| Args | JSON completo en una sola línea impreso por el comando de la sección 3 |

Endpoint, nombre de usuario y contraseña se dejan vacíos. El argumento `--offline` hace que los lanzamientos normales utilicen la caché local de la aplicación y omita la comprobación de PyPI.

`--local-timezone` no forma parte de **Args**. Tras introducir el nombre `Time`, aparece el desplegable **Local IANA timezone** debajo de los campos de conexión. Su valor predeterminado es `Europe/Budapest`. CairnMark añade la opción y el valor guardados al iniciar el servidor, equivalente a `--local-timezone=Europe/Budapest`. El valor es un nombre de zona horaria IANA, como `Europe/Budapest`, `America/New_York` o `Asia/Tokyo`, y no una abreviatura como `CET` o `EST`.

La zona horaria local define lo que significa un «ahora» sin especificación. `get_current_time` sigue admitiendo cualquier zona horaria IANA válida en una solicitud.

---

## 5. Prompts de prueba

Prueba de la hora actual:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Prueba de conversión:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Prueba de la zona horaria local:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="Espacio de trabajo del chat de CairnMark">

Con **Local IANA timezone** cambiado a `America/New_York` y el servicio guardado, la prueba de la zona horaria local devuelve la nueva zona horaria. El campo **Args** base permanece sin cambios.

---

## 6. Solución de problemas

| Problema | Causa y solución |
| --- | --- |
| `spawn ... ENOENT` | **Command** no es la ruta absoluta impresa como `$Uvx`. |
| **Args must be a JSON array of strings** | El campo contiene una variable de PowerShell, un comando, una ruta sin formato o un JSON mal formado. Se pega la matriz completa en una sola línea de la sección 3, y cada elemento utiliza comillas dobles. |
| Error de uv sin conexión | La caché está incompleta. Se elimina temporalmente `--offline`, se inicia el servicio una vez con éxito y se restaura el argumento. El valor temporal de **Args** en línea comienza por `"--isolated"`. |
| Error de zona horaria | El valor de configuración no es un nombre de zona horaria IANA válido. Nombres como `Europe/Budapest` son válidos; los nombres mostrados y las abreviaturas no lo son. |
| Diferencia de hora inesperada | Los desfases horarios cambian con las reglas del horario de verano. Se aplica el resultado de la herramienta, no una diferencia fija entre dos ubicaciones. |

---

## 7. Actualizar la instalación local

La caché se actualiza volviendo a ejecutar el comando en línea con `--refresh`, seguido de `Ctrl+C` después del inicio:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Tras una actualización, **Refresh** en los ajustes de MCP vuelve a cargar la lista de herramientas. Las herramientas añadidas o renombradas se revisan antes de activarlas.

Respecto a los interruptores globales, los límites de ejecución, el estado del servicio, el comportamiento de actualización y la solución general de problemas, consulte **[MCP tool handling](./mcp-tools.md)**. Los ejemplos de Wikipedia y Yahoo Finance están en **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.