# Instalación, datos locales y desarrollo

---

| <a href="../getting-started.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/getting-started.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/getting-started.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/getting-started.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./getting-started.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/getting-started.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/getting-started.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

## Requisitos

- Python 3.14
- Git, para clonar el repositorio
- Un servidor de modelo local en funcionamiento o una clave de API de un proveedor alojado
- FFmpeg en el `PATH`, para la conversión de vídeo y audio

## Windows 11

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

## Linux

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

## macOS

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Si no se dispone de `python3`, Python 3.14 puede obtenerse desde python.org o mediante Homebrew (`brew install python@3.14`).

## Ejecución

La aplicación está disponible en [http://127.0.0.1:5000](http://127.0.0.1:5000). La terminal del lanzador permanece abierta mientras CairnMark está en ejecución. **Ctrl+C** la detiene.

La variable de entorno `PORT` establece otro puerto:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark escucha únicamente en `127.0.0.1`. Se trata de una aplicación local de un solo usuario, no de un servicio alojado ni multiusuario.

## Primera sesión

1. Se configura y se activa un proveedor en **Setup models**.
2. Se selecciona un modelo activado en **Home** y se envía un mensaje de prueba.
3. Se crea un JSON de benchmark pequeño.
4. El archivo se previsualiza en **Run benchmark**.
5. Una vez verificado el contenido, el archivo se ejecuta contra un modelo activado.

## Datos locales

| Ubicación | Contenido |
| --- | --- |
| `instance/cairnmark.db` | Configuración de proveedores, metadatos de benchmark, categorías y configuración del chat |
| `instance/chathistory.db` | Historial activo, chats guardados y system prompts guardados |
| `instance/parameters.db` | Parámetros de generación local en caché |
| `instance/tools.db` | Conmutadores de MCP, ajustes, contraseñas cifradas y definiciones en caché |
| `.secret/` | Clave de cifrado para las credenciales de proveedores y MCP |
| `Benchmark-prompts/` | Archivos JSON de benchmark y registros opcionales |
| `System-prompts/` | Prompts de generación, ejecución, evaluación y compactación editables |
| `Exported-chat/` | Exportaciones de conversaciones listas para importar |
| `services/mcp.json` | Declaraciones de Custom MCP privadas |

Una copia de seguridad completa copia `instance/`, `.secret/`, `Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` y `services/mcp.json` conjuntamente, con CairnMark detenido. Estos elementos pueden contener credenciales, prompts privados, archivos adjuntos y respuestas del modelo, por lo que no son adecuados para su publicación.

---

> Configuración universal local de llama.cpp: (https://github.com/CosmicLaca/local_llama) 

---

## Solución de problemas

| Problema | Causa y solución |
| --- | --- |
| El puerto 5000 está ocupado | Otro proceso utiliza el puerto. Detenerlo, o establecer otro `PORT` antes del inicio, resuelve el conflicto. |
| Falta un archivo de benchmark | El archivo debe ser un `.json` válido y encontrarse directamente dentro de `Benchmark-prompts/`. |
| Se necesitan más registros de diagnóstico | El inicio con `CAIRNMARK_LOG_LEVEL=DEBUG` aumenta el detalle del registro. Las claves de proveedor y el contenido de las solicitudes quedan excluidos de los registros de la aplicación. |

## Desarrollo

`--dev` muestra páginas de marcador de posición exclusivas de desarrollo:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

La batería de pruebas automatizada:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

Las pruebas utilizan bases de datos temporales aisladas y proveedores simulados. No se requiere ningún servicio real de llama.cpp, vLLM, MCP ni API alojada.