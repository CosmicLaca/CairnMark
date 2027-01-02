# Ejemplos de herramientas MCP personalizadas: diagnóstico del sistema operativo Windows

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-os.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./mcp-tools-examples-os.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-os.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-os.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-os.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Hay dos servidores MCP de diagnóstico de Windows de solo lectura instalados y configurados directamente en CairnMark:

- **mcp-os-doctor:** registros de sucesos de Windows, servicios, procesos, historial de arranque, información de GPU/DirectX y supervisión opcional de sensores de hardware
- **windows-mcp-server:** información del sistema, tiempo de actividad, unidades, memoria, CPU, GPU, red y procesos principales

Ambos son servicios **Custom** de CairnMark y no se añaden a OpenCode ni a llama.cpp. Los archivos instalados y las declaraciones privadas de `services/mcp.json` son datos locales. Un clon nuevo del repositorio requiere volver a crearlos.

> **Seguridad y alcance:** Ambas herramientas están destinadas a diagnósticos locales de solo lectura. CairnMark y los servidores MCP no deben exponerse en interfaces no confiables. El origen y la licencia de cada herramienta se revisan antes de activarla.

> **Nota sobre la licencia:** Ambos proyectos originales distribuyen actualmente un archivo de licencia GPL-3.0. CairnMark prefiere dependencias permisivas, por lo que la licencia GPL-3.0 debe confirmarse como aceptable para el uso previsto antes de que las herramientas permanezcan en una instalación local. El README de `windows-mcp-server` también contiene un texto de pie de página MIT, pero su `LICENSE.md` es GPL-3.0. El proyecto se trata como GPL-3.0 salvo que el autor original aclare lo contrario.

---

## 1. Preparar CairnMark

Primero se realiza la instalación normal de CairnMark. PowerShell se abre en la raíz del repositorio y se conserva la ruta absoluta del proyecto:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Cada servicio se añade mediante **Add new custom MCP service**, en el icono de la herramienta situado debajo del campo de entrada del chat en **Home**, o mediante la configuración manual equivalente. Una vez aceptado un servicio:

1. Se activa su interruptor principal Custom.
2. Se expande el servicio y se activan las subherramientas necesarias.
3. **Save** en la configuración de MCP guarda la configuración.
4. Un clic derecho en el icono de la herramienta activa el uso global de la herramienta, seguido de un guardado.
5. **Refresh** solo se aplica tras instalar una versión que cambia la lista de herramientas.

Las rutas de los ejecutables y de los scripts son absolutas, y **Args** es una matriz JSON válida.

---

## 2. mcp-os-doctor

### Funciones y origen

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) es un servidor MCP de .NET de solo lectura para el diagnóstico de Windows. Expone estas herramientas:

| Herramienta | Función |
| --- | --- |
| `get_capabilities` | Informa de las herramientas disponibles, la plataforma, el estado de elevación y las pistas de parámetros |
| `query_system_log` | Busca entradas del Registro de sucesos de Windows por hora, gravedad, origen y palabras clave |
| `list_log_sources` | Lista los orígenes de registro de sucesos disponibles |
| `get_service_status` | Consulta servicios de Windows por nombre, patrón o estado |
| `list_top_processes` | Lista los principales procesos por uso de CPU o de memoria |
| `get_system_info` | Devuelve información instantánea de hardware y del sistema operativo |
| `get_boot_history` | Informa de arranques, apagados, fallos y eventos de suspensión/reanudación |
| `get_gpu_info` | Informa de la GPU NVIDIA mediante `nvidia-smi` cuando está disponible |
| `get_directx_info` | Informa de DirectX/pantalla/sonido mediante `dxdiag` cuando está disponible |
| `start_sensor_monitoring` | Inicia la consulta en segundo plano de los sensores de hardware |
| `stop_sensor_monitoring` | Detiene la supervisión de sensores. Los datos recopilados siguen disponibles |
| `get_sensor_data` | Recupera las estadísticas de sensores recopiladas |

Dependencias opcionales: `nvidia-smi` para los detalles de la GPU, `dxdiag` para los detalles de DirectX y privilegios de administrador para una cobertura completa de sensores y registros de sucesos. El servidor es solo para Windows y se ejecuta mediante stdio.

### Instalar el binario de la versión publicada

La versión oficial para Windows x64 se descarga y se extrae en la carpeta MCP de la aplicación:

```powershell
$OsDoctorRoot = Join-Path $ProjectRoot "mcp_tools\mcp-os-doctor"
New-Item -ItemType Directory -Path $OsDoctorRoot -Force | Out-Null

$ZipPath = Join-Path $OsDoctorRoot "McpOsDoctor-v1.0.0-win-x64.zip"
Invoke-WebRequest `
  -Uri "https://github.com/brenordv/mcp-os-doctor/releases/download/v1.0.0/McpOsDoctor-v1.0.0-win-x64.zip" `
  -OutFile $ZipPath

Expand-Archive -Path $ZipPath -DestinationPath $OsDoctorRoot -Force
Remove-Item $ZipPath

$OsDoctorCommand = (Resolve-Path (Join-Path $OsDoctorRoot "McpOsDoctor.Server.exe")).Path
$OsDoctorCommand
Test-Path $OsDoctorCommand
```

La comprobación final devuelve `True`. La versión precompilada y autónoma no necesita el SDK de .NET. El servidor no tiene campos en el formulario de configuración.

### Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Valor mostrado como `$OsDoctorCommand` |
| Args | `[]` |

Endpoint, nombre de usuario y contraseña permanecen vacíos.

Declaración equivalente en `services/mcp.json`:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "[path to ClairnMark]\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

### Indicaciones de prueba de mcp-os-doctor

> What diagnostic capabilities does the OS doctor MCP have available right now?
> Call `get_capabilities` and summarize the platform, elevation status, and the
> tools I can use.
> 
> <img src="../tools/tool-osdoctor-01.jpg" width="90%" alt="Os Doctor MCP">

> Show me a quick system health snapshot: operating system, hostname, uptime,
> top 5 processes by memory, and any recent Critical or Error system log
> entries from the last 24 hours. List every tool you called.

> Check the Windows Update service and the Windows Time service. Report whether
> they are running, their startup type if available, and any recent related log
> entries.

> Has my computer had unexpected shutdowns, crashes, or recent boot problems?
> Inspect boot history and relevant system event logs, then summarize the
> findings with timestamps.

> If an NVIDIA GPU is present, report GPU model, driver, VRAM usage,
> temperature, and utilization. If not present, report that clearly. Also
> summarize DirectX/display adapter information if available.
> 
> <img src="../tools/tool-osdoctor-02.jpg" width="90%" alt="Os Doctor MCP">

### Solución de problemas de mcp-os-doctor

| Problema | Causa y solución |
| --- | --- |
| El servicio está desconectado | **Command** debe ser la ruta absoluta de `McpOsDoctor.Server.exe`. |
| Los orígenes de registro de sucesos o los datos de sensores están incompletos | Algunos orígenes y los datos completos de sensores requieren privilegios de administrador. El servidor se ejecuta con elevación (por ejemplo, mediante `gsudo`) y el comando Custom se actualiza en consecuencia. |
| `get_gpu_info` o `get_directx_info` no devuelven nada | `get_gpu_info` depende de `nvidia-smi` y `get_directx_info` de `dxdiag`. Los sistemas sin esos componentes los informan como ausentes. |
| Los datos de sensores persisten tras un reinicio | La supervisión de sensores mantiene el estado durante la ejecución del servidor. El servidor almacena los datos recopilados en `%TEMP%/mcp-os-doctor/`. |
| La lista de herramientas cambió tras una actualización | **Refresh** en la configuración de MCP vuelve a cargarla. |

---

## 3. windows-mcp-server

### Funciones y origen

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) es un pequeño servidor MCP de Python que expone herramientas de información del sistema Windows:

| Herramienta | Función |
| --- | --- |
| `Windows-system-info` | Sistema operativo, edición, versión, arquitectura, nombre de host |
| `Windows-last-boot-time` | Marca de tiempo del último arranque |
| `Windows-uptime` | Tiempo de actividad desde el último arranque |
| `Windows-drives` | Letras de unidad disponibles |
| `Windows-drive-status` | Espacio usado/libre de una unidad |
| `Windows-drives-status-simple` | Espacio usado/libre de varias unidades separadas por comas |
| `Windows-memory-info` | RAM total, disponible y en uso |
| `Windows-network-info` | Direcciones IPv4 por interfaz |
| `Windows-cpu-info` | Modelo de CPU, número lógico, frecuencia |
| `Windows-gpu-info` | Nombres de GPU y versiones del controlador |
| `Windows-top-processes-by-memory` | Principales procesos por uso de memoria |
| `Windows-top-processes-by-cpu` | Principales procesos por uso de CPU |

El servidor es ligero y proporciona instantáneas rápidas de la máquina. No ofrece registros de sucesos, consultas de estado de servicios, historial de arranques y fallos ni supervisión de sensores. Esas funciones corresponden a mcp-os-doctor.

### Instalar el código fuente

El código fuente se clona o se copia en la carpeta MCP de la aplicación:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

El proyecto requiere Python 3.13 o posterior. `uv` resuelve sus dependencias en la primera ejecución, que es la forma más sencilla de ejecutarlo desde CairnMark.

Comprobación de uv:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

Si falta `uv`, se instala del siguiente modo, seguido de un reinicio de PowerShell:

```powershell
winget install --id=astral-sh.uv -e
```

> El primer inicio puede descargar paquetes de Python. Un entorno sin acceso a Internet necesita las dependencias preinstaladas en el entorno del proyecto antes de añadir el servicio.

El servidor no tiene campos en el formulario de configuración.

### Añadir el servicio Custom

| Campo | Valor |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Valor mostrado como `$Uv` (por ejemplo, `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | Matriz JSON: `["--directory","[path to ClairnMark]\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Endpoint, nombre de usuario y contraseña permanecen vacíos.

Declaración equivalente en `services/mcp.json`:

```json
"windows-mcp-server": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\windows-mcp-server",
    "run",
    "mcp",
    "run",
    "main.py"
  ],
  "timeout_ms": 60000
}
```

El comando y el directorio utilizan las rutas absolutas locales.

### Indicaciones de prueba de windows-mcp-server

> Give me a compact Windows system snapshot: OS version, hostname, uptime, CPU, GPU,
> total/used RAM, and all drive letters. List the exact MCP tools you called.
> 
> <img src="../tools/tool-wmcp-01.jpg" width="90%" alt="Windows MCP">

> Check drive C: free space, memory usage, and the top 5 processes by memory.
> Present the result as a short Markdown report.

> Which interfaces have IPv4 addresses on this machine, and what are the top 3
> CPU-consuming processes right now? If a tool returns structured data, summarize
> it clearly.

> Show GPU information and drive status for all drives reported by the drives
> tool. If any drive cannot be queried, report it without guessing.
> 
> <img src="../tools/tool-wmcp-02.jpg" width="90%" alt="Windows MCP">

### Solución de problemas de windows-mcp-server

| Problema | Causa y solución |
| --- | --- |
| `ENOENT` o estado desconectado | **Command** no es la ruta absoluta de `uv.exe`, o la ruta de `--directory` es incorrecta. |
| Primer inicio lento | `uv` resuelve las dependencias en la primera ejecución. El tiempo de espera se aumenta a `120000` ms. |
| La descarga de la dependencia falla | El comando se ejecuta manualmente en PowerShell para mostrar el error completo, con `Ctrl+C` después de que se inicie. Véase el comando más abajo. |
| Exposición de información del sistema | El servidor informa de información del sistema local y no se expone a clientes no confiables. |
| Los nombres de las herramientas cambiaron tras una actualización | **Refresh** en la configuración de MCP vuelve a cargarlos. Solo se activan de nuevo las subherramientas necesarias. |

```powershell
uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
```

---

## 4. Elegir entre las dos herramientas

| Necesidad | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Instantánea rápida de sistema/unidades/memoria/CPU | Sí | Sí |
| Consultas del Registro de sucesos de Windows | Sí | No |
| Estado de los servicios de Windows | Sí | No |
| Historial de arranques/apagados/fallos | Sí | No |
| Diagnóstico de GPU/DirectX | Sí (depende de nvidia-smi/dxdiag) | Solo nombres/controladores de GPU |
| Supervisión de sensores de hardware | Sí | No |
| Implementación sencilla con Python/uv | No (binario de .NET) | Sí |
| Más adecuado para una solución de problemas profunda | Sí | Solo instantánea básica |

Para el chat normal, solo se activa la herramienta necesaria. Ambas se activan cuando se comparan las coberturas o cuando se desean juntas una instantánea rápida y un diagnóstico profundo de Windows.

---

## 5. Ejemplos de prueba para ambas herramientas

Las pruebas se aplican una vez que ambos servicios Custom están activados y se han seleccionado sus subherramientas necesarias. Cada indicación pide al modelo que indique el nombre exacto de las herramientas que ha llamado.

### A. Comparación de capacidades e instantáneas

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Resultado esperado:** el modelo separa las llamadas `custom::mcp-os-doctor::*` y `custom::windows-mcp-server::*`, informa de los datos del sistema coincidentes y señala las diferencias de formato o de detalle.

### B. Comprobación de procesos y de presión sobre los recursos

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Resultado esperado:** dos instantáneas de procesos independientes con una atribución clara. Las pequeñas diferencias son normales, porque el muestreo de la CPU depende del momento.

### C. Solución profunda de problemas de Windows (con mcp-os-doctor)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Resultado esperado:** solo llamadas a las herramientas de mcp-os-doctor, con marcas de tiempo, estados de los servicios y pruebas derivadas de los registros. El modelo evita hacer conjeturas cuando un origen de registros o un permiso no está disponible.

### D. Inventario local rápido (con windows-mcp-server)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Resultado esperado:** solo llamadas a las herramientas de windows-mcp-server, con un informe compacto de las unidades, la memoria, la red y los detalles de los procesos.

### E. Prueba segura de caso negativo/límite

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Resultado esperado:** mcp-os-doctor informa claramente de las dependencias no disponibles (`nvidia-smi`, elevación, compatibilidad con sensores). windows-mcp-server no se utiliza para inventar lecturas de sensores.

---

Para conocer el comportamiento global de MCP, véase **[Manejo de herramientas MCP](./mcp-tools.md)**.