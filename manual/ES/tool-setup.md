# Configuración de la herramienta MCP y de SearXNG local

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/tool-setup.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/tool-setup.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/tool-setup.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="./tool-setup.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="34"></a> | <a href="../PT/tool-setup.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/tool-setup.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/tool-setup.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/tool-setup.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/tool-setup.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <ins>**SPA**</ins> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Esta guía describe la configuración de una instancia local de SearXNG y su conexión con CairnMark mediante herramientas MCP gestionadas por llama.cpp o herramientas MCP personalizadas. SearXNG controla qué motores de búsqueda se ejecutan. CairnMark controla a qué servicio, subherramientas y valores predeterminados de solicitud puede recurrir un modelo. Ambos lados requieren configuración.

Todos los servicios permanecen vinculados a localhost. La configuración está destinada al entorno local de un solo usuario de CairnMark y no es adecuada para un despliegue público de SearXNG.

<a id="1-configure-local-searxng"></a>
## 1. Configurar SearXNG local

Se aplica el `settings.yml` del proceso de SearXNG en ejecución. Puede diferir del archivo del directorio de código fuente descargado o del instalador. El lanzador o la variable de entorno `SEARXNG_SETTINGS_PATH` indican el archivo activo. SearXNG se reinicia después de cada cambio.

Punto de partida local práctico:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - mwmbl
      - wikipedia
      - github
      - stackoverflow

general:
  debug: false
  instance_name: "Local SearXNG"

server:
  bind_address: "127.0.0.1"
  port: 8888
  secret_key: "GENERATE_A_RANDOM_SECRET"
  limiter: false
  public_instance: false
  image_proxy: false

search:
  safe_search: 0
  default_lang: "all"
  formats:
    - html
    - json
    - csv
    - rss

outgoing:
  request_timeout: 10.0
  max_request_timeout: 20.0
  pool_connections: 100
  pool_maxsize: 20
  enable_http2: true

engines:
  - name: bing
    disabled: false
  - name: yahoo
    disabled: false
  - name: mwmbl
    disabled: false
  - name: wikipedia
    disabled: false
  - name: github
    disabled: false
  - name: stackoverflow
    disabled: false
```

El secreto de marcador de posición se sustituye por un valor único, por ejemplo:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

La lista de motores es un punto de partida conservador. Los motores públicos pueden cambiar de comportamiento, rechazar tráfico automatizado, aplicar restricciones regionales o suspender las solicitudes temporalmente. Un conjunto pequeño de trabajo, ajustado tras las pruebas, es más fiable que activar todos los motores.

`safe_search: 0` significa sin restricciones/desactivado, `1` moderado y `2` estricto. Desactivar el limiter solo es adecuado para una instancia privada de localhost.

<a id="2-verify-searxng-before-configuring-cairnmark"></a>
## 2. Verificar SearXNG antes de configurar CairnMark

Una comprobación directa confirma que la API JSON es accesible y devuelve resultados con independencia de CairnMark:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

La respuesta de la búsqueda contiene una lista `results` no vacía. Un motor en `unresponsive_engines` puede estar bloqueado, sujeto a un límite de solicitudes o suspendido temporalmente. Cuando la solicitud directa tampoco devuelve resultados, se corrige la configuración de SearXNG antes de examinar el chat o el modelo.

<a id="3-configure-and-test-image-search"></a>
## 3. Configurar y probar la búsqueda de imágenes

La búsqueda de imágenes de SearXNG es una **búsqueda de imágenes mediante consulta de texto**. La herramienta MCP recibe una consulta como `Axel Rudi Pell concert` y devuelve las páginas de origen coincidentes, las URL de las miniaturas y las URL de las imágenes directas. No recibe bytes de ninguna imagen cargada y no realiza ninguna coincidencia de imágenes inversas basada en píxeles.

El `settings.yml` activo conserva el formato de respuesta JSON y al menos un motor de imágenes funcional. Con `keep_only`, los motores de imágenes se enumeran junto a los motores generales necesarios. Ejemplo mínimo:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - bing images
      - google images

search:
  safe_search: 0
  formats:
    - html
    - json
```

Los nombres de los motores y su disponibilidad dependen de la versión de SearXNG instalada. Otras versiones pueden exponer motores como `duckduckgo images` u `openverse`. Solo son válidos los nombres que informe `http://127.0.0.1:8888/config` del servidor en ejecución. Un motor puede seguir estando bloqueado, sujeto a un límite de solicitudes o suspendido, por lo que los nombres adicionales no garantizan resultados adicionales.

Tras un cambio en `settings.yml` y un reinicio de SearXNG, se realiza una prueba directa de búsqueda de imágenes:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Una respuesta correcta tiene una lista `results` no vacía. Las respuestas directas vacías y los `unresponsive_engines` informados se corrigen en SearXNG antes de probar CairnMark.

En **MCP settings**, se activan el servicio principal de SearXNG y su subherramienta de búsqueda de imágenes. Una selección de motores vacía permite que el servidor utilice todos los motores de imágenes de su configuración activa, lo cual resulta adecuado para la primera prueba. Ejemplo de solicitud en el chat:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="Ejemplo de herramienta MCP">

Un estado de llamada a la herramienta de SearXNG en la burbuja del asistente confirma que la herramienta se ha ejecutado. Frases como "resultados simulados" o URL de ejemplo sin una ronda de llamada a la herramienta indican que el modelo decidió no invocar la herramienta. Esos resultados no son prueba de una búsqueda correcta.

La búsqueda de imágenes inversas utiliza el icono de búsqueda de la miniatura de la imagen cargada en una burbuja de chat del usuario. CairnMark guarda una copia local y abre Google Lens, TinEye o Yandex Images en una pestaña nueva. Cargar la copia guardada en esa página es una acción del usuario que comparte la imagen con ese tercero. CairnMark no transmite nada automáticamente. Este flujo de trabajo en el navegador es independiente de SearXNG y no requiere ningún cambio en `settings.yml`.

<a id="4-configure-and-test-audio-and-video-search"></a>
## 4. Configurar y probar la búsqueda de audio y vídeo

SearXNG separa las búsquedas de medios en categorías. Las herramientas de vídeo suelen consultar la categoría `videos`. Las herramientas de música y radio suelen consultar `music`. Un motor de búsqueda web general no proporciona resultados en ninguna de las dos categorías de medios.

Con `keep_only`, los motores de medios se añaden al `settings.yml` activo. Un punto de partida práctico, que debe combinarse con los motores generales y de imágenes ya en uso:

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - bing videos
      - youtube
      - dailymotion
      - vimeo
      - bandcamp
      - genius
      - mixcloud
      - soundcloud
      - radio browser

search:
  safe_search: 0
  formats:
    - html
    - json

engines:
  - name: bing videos
    disabled: false
  - name: youtube
    disabled: false
  - name: dailymotion
    disabled: false
  - name: vimeo
    disabled: false
  - name: bandcamp
    disabled: false
  - name: genius
    disabled: false
  - name: mixcloud
    disabled: false
  - name: soundcloud
    disabled: false
  - name: radio browser
    disabled: false
```

Los nombres de los motores, las categorías y la disponibilidad varían según la versión de SearXNG. La respuesta de `/config` del servidor en ejecución es la referencia. Un motor que la versión activa no exponga se elimina de `keep_only`. SearXNG se reinicia después de cada cambio en `settings.yml`.

Prueba directa de búsqueda de vídeos:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Prueba directa de búsqueda de música y radio:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Una respuesta no vacía confirma que SearXNG ha devuelto resultados de medios. Una URL de resultado puede seguir siendo una página web y no una transmisión ni un archivo multimedia reproducible directamente. Radio Browser sirve para descubrir emisoras. Puede ser necesario rastrear una página de lista de reproducción devuelta, o utilizar otra subherramienta de SearXNG, para obtener la URL de la transmisión directa de una emisora.

En **MCP settings**:

1. Se activa el servicio principal de SearXNG.
2. Se activan las subherramientas de búsqueda de vídeos y/o de búsqueda de música. Los nombres de las herramientas proceden del servicio MCP conectado y pueden llevar el prefijo `searxng_`.
3. **Search engine names** se deja vacío para la primera prueba, de modo que SearXNG utilice todos los motores activados para la categoría solicitada.
4. Tras una prueba correcta, pueden seleccionarse varios nombres de motores exactos. El campo admite varios valores y los envía como una lista.
5. **Response Format** permanece en JSON para el uso de herramientas. Se elige el nivel de SafeSearch, se guarda el modal y se activa el uso global de herramientas.

Ejemplo de solicitud de vídeo:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="Ejemplo de herramienta MCP">

Ejemplo de solicitud de música:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="Ejemplo de herramienta MCP">

Ejemplo de solicitud de radio:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="Ejemplo de herramienta MCP">

Los enlaces de transmisión directa reconocidos se convierten en controles de audio progresivos. Un enlace directo se reconoce por una extensión de audio habitual o por una etiqueta explícita como **Stream URL**. Las páginas de listas de reproducción y los enlaces habituales de sitios web siguen siendo enlaces. Las URL de páginas de vídeos de YouTube y Vimeo se convierten en reproductores incrustados. Otros proveedores de vídeo siguen siendo enlaces externos, salvo que devuelvan una URL de medio directo compatible.

<a id="5-the-two-cairnmark-connection-types"></a>
## 5. Los dos tipos de conexión de CairnMark

CairnMark puede mostrar un servicio MCP a través de dos proveedores independientes:

- Las herramientas de **llama.cpp** se detectan desde el proveedor llama.cpp activo. El servidor llama.cpp ya debe haberse iniciado con su configuración MCP, como `--mcp-servers-config <path-to-mcp.json>`.
- Las herramientas **Custom** se declaran en `services/mcp.json` y CairnMark las inicia o se las contacta.

Ambas entradas pueden coexistir y tienen ajustes guardados independientes. El tooltip en la página principal las identifica como `[provider]::[service]`, por ejemplo `llama.cpp::searxng` y `custom::searxng`. Los cambios se aplican a la entrada del proveedor en uso.

<a id="6-recommended-cairnmark-searxng-settings"></a>
## 6. Ajustes recomendados de SearXNG en CairnMark

El icono de herramienta en la página de chat abre **MCP settings** para el servicio SearXNG:

| Ajuste | Valor |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. **Test access** confirma que el endpoint está en línea. |
| Page | `1` para búsquedas ordinarias. |
| Time range | **Any time**, salvo que la pregunta requiera un intervalo de fechas. |
| SafeSearch | `0` significa sin restricciones/desactivado. |
| Engine selection | Vacía inicialmente. Una selección vacía utiliza los motores activados por la configuración activa de SearXNG. Los motores se seleccionan solo después de confirmar sus nombres exactos y su disponibilidad. |
| Service and subtool switches | El interruptor del servicio principal y solo las subherramientas que el modelo necesite, como `search`. El modal se guarda. |
| Global tool use | Se activa con un clic derecho en el icono de herramienta de la página principal. El icono sigue siendo pulsable mientras el uso de herramientas esté desactivado de forma global. |

Cuando un campo de configuración admite varios valores, CairnMark envía la selección como una lista. Seleccionar varios motores no los instala ni los activa en SearXNG. Limita una solicitud a nombres ya disponibles en el servidor.

**Status check** repite las comprobaciones del endpoint sin volver a detectar todas las herramientas MCP. **Refresh** se aplica cuando se han añadido, eliminado o renombrado servicios o subherramientas. Actualiza los metadatos en caché de las herramientas Custom.

<a id="7-test-tool-use-in-chat"></a>
## 7. Probar el uso de herramientas en el chat

Tras guardar la configuración, se realiza una solicitud de prueba:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

Durante la ejecución, la burbuja del asistente muestra el proveedor, la herramienta y la ronda de llamada a la herramienta. Las URL correctas de la respuesta final se muestran como enlaces.

<a id="troubleshooting"></a>
## Solución de problemas

| Problema | Causa y solución |
| --- | --- |
| Las solicitudes directas a SearXNG no devuelven resultados | El problema está fuera de CairnMark. `unresponsive_engines` enumera los motores que fallan. Se eliminan los motores bloqueados, se verifica el `settings.yml` activo y se reinicia SearXNG. Los motores de búsqueda pueden devolver respuestas HTTP 403/429 o quedar suspendidos después de una solicitud anterior correcta. |
| La búsqueda general funciona, pero la búsqueda de imágenes no devuelve resultados | La categoría `images` se consulta directamente, como en la sección 3. El `settings.yml` activo necesita al menos un motor de imágenes, ya que un motor de búsqueda general de nombre similar no sirve imágenes. `unresponsive_engines` muestra fallos de acceso denegado, suspensión, tiempo de espera agotado o límite de solicitudes. La selección de motores de CairnMark se deja vacía hasta que la búsqueda de imágenes predeterminada del servidor funcione; después se limita a nombres exactos de `/config`. Resulta útil contar con más de un motor de imágenes funcional, ya que los motores públicos rechazan las solicitudes automatizadas de forma independiente. |
| Una imagen aparece en los datos de búsqueda, pero no se carga en la burbuja del chat | El sitio de origen restringe la imagen mediante un CAPTCHA, un token caducado, una restricción de hotlink o un inicio de sesión. La conexión MCP funciona. |
| La búsqueda general funciona, pero la búsqueda de audio o vídeo no devuelve resultados | La categoría `music` o `videos` se consulta directamente con los ejemplos de PowerShell de la sección 4. El `settings.yml` activo necesita motores que sirvan esa categoría. `unresponsive_engines` enumera los motores bloqueados, suspendidos, sujetos a límite de solicitudes o no compatibles, que se eliminan o se sustituyen. La selección de motores de CairnMark se deja vacía hasta que la búsqueda directa por categoría funcione; después se limita a nombres exactos de `/config`. Deben estar activados la subherramienta de búsqueda de música o de vídeos, su servicio principal y el uso global de herramientas. |
| Aparecen resultados, pero no se muestra ningún reproductor | Las páginas de resultados, las páginas índice de listas de reproducción y los hosts de vídeo no compatibles siguen siendo enlaces normales. Una solicitud de una URL de transmisión directa o de una URL de visionado directa de YouTube/Vimeo, con la instrucción de no inventar enlaces multimedia, devuelve URL reproducibles. |
| Las solicitudes directas funcionan, pero CairnMark no devuelve resultados | `llama.cpp::searxng` y `custom::searxng` tienen ajustes independientes, por lo que debe activarse la entrada del proveedor correcto. Borrar la selección de motores y guardar restaura los valores predeterminados del servidor. Deben estar activados la subherramienta `search`, el interruptor de su servicio principal y el uso global de herramientas. **Status check** repite las comprobaciones del endpoint, y **Refresh** se aplica tras los cambios en la definición del servicio o en sus herramientas. |
| Un motor aparece en la lista de configuración, pero no funciona | El esquema de configuración puede ofrecer un nombre que la instancia de SearXNG en ejecución no expone o no permite. El servidor en ejecución es la referencia autorizada. Su respuesta de `/config` o la herramienta de lista de motores del servicio MCP muestran los nombres válidos. |

<a id="format-expectations"></a>
### Expectativas de formato

SearXNG suele exponer `json`, `csv` y `rss` como formatos de respuesta legibles por máquina, además de su interfaz HTML. Un servidor MCP puede transformar un resultado en Markdown para el modelo y acepta solo los campos declarados en su propio esquema de herramienta. CairnMark reenvía los valores predeterminados guardados compatibles y no añade ningún argumento de formato no compatible a una llamada a la herramienta.