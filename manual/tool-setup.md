# MCP tool and local SearXNG setup

---

| <a href="tool-setup.md"><img src="../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="34"></a> | <a href="DE/tool-setup.md"><img src="../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="FR/tool-setup.md"><img src="../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="IT/tool-setup.md"><img src="../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="ES/tool-setup.md"><img src="../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="PT/tool-setup.md"><img src="../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="NL/tool-setup.md"><img src="../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="FI/tool-setup.md"><img src="../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="DA/tool-setup.md"><img src="../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="HU/tool-setup.md"><img src="../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

This guide describes the configuration of a local SearXNG instance and its connection to CairnMark through llama.cpp-managed or Custom MCP tools. SearXNG controls which search engines run. CairnMark controls which service, subtools, and request defaults a model may use. Both sides require configuration.

All services stay bound to localhost. The setup targets the single-user local environment of CairnMark and is unsuitable for a public SearXNG deployment.

## 1. Configure local SearXNG

The `settings.yml` of the running SearXNG process applies. It can differ from the file in the downloaded source or installer directory. The launcher or the `SEARXNG_SETTINGS_PATH` environment variable names the active file. SearXNG restarts after every change.

A practical local starting point:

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

The placeholder secret is replaced with a unique value, for example:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

The engine list is a conservative starting point. Public engines can change behavior, reject automated traffic, apply regional restrictions, or suspend requests temporarily. A small working set, adjusted after testing, is more reliable than enabling every engine.

`safe_search: 0` is unrestricted/off, `1` moderate, `2` strict. Disabling the limiter suits a private localhost instance only.

## 2. Verify SearXNG before configuring CairnMark

A direct check confirms that the JSON API is reachable and returns results independently of CairnMark:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

The search response contains a non-empty `results` list. An engine in `unresponsive_engines` may be blocked, rate-limited, or temporarily suspended. When the direct request also returns no results, the SearXNG configuration is fixed before the chat or model is examined.

## 3. Configure and test image search

SearXNG image search is a **text-query image search**. The MCP tool receives a query such as `Axel Rudi Pell concert` and returns matching source pages, thumbnail URLs, and direct-image URLs. It receives no uploaded image bytes and performs no pixel-based reverse-image matching.

The active `settings.yml` keeps the JSON response format and at least one working image engine. With `keep_only`, the image engines are listed beside the required general engines. Minimal example:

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

Engine names and availability depend on the installed SearXNG version. Other releases can expose engines such as `duckduckgo images` or `openverse`. Only names reported by `http://127.0.0.1:8888/config` of the running server are valid. An engine can still be blocked, rate-limited, or suspended, so additional names do not guarantee additional results.

After a change of `settings.yml` and a restart of SearXNG, a direct image search test:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

A working response has a non-empty `results` list. Empty direct responses and reported `unresponsive_engines` are fixed in SearXNG before CairnMark is tested.

In **MCP settings**, the SearXNG parent service and its image-search subtool are enabled. An empty engine selection lets the server use all image engines of its active configuration, which suits the first test. Example chat request:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="./tools/tool-example-05.jpg" height="650px" alt="MCP tool example">

A SearXNG tool-call status in the assistant bubble confirms that the tool ran. Phrases such as "simulated results", or example URLs without a tool-call round, mean that the model chose not to invoke the tool. Such results are not evidence of a successful search.

Reverse-image search uses the search icon on the uploaded image thumbnail in a user chat bubble. CairnMark saves a local copy and opens Google Lens, TinEye, or Yandex Images in a new tab. Uploading the saved copy on that page is a user action that shares the image with that third party. CairnMark transmits nothing automatically. This browser workflow is independent of SearXNG and needs no `settings.yml` change.

## 4. Configure and test audio and video search

SearXNG separates media searches into categories. Video tools normally query the `videos` category. Music and radio tools normally query `music`. A general web-search engine provides no results in either media category.

With `keep_only`, the media engines are added to the active `settings.yml`. A practical starting point, to be combined with the general and image engines already in use:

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

Engine names, categories, and availability vary by SearXNG release. The `/config` response of the running server is the reference. An engine that the active version does not expose is removed from `keep_only`. SearXNG restarts after every `settings.yml` change.

Direct video search test:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Direct music and radio search test:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

A non-empty response confirms that SearXNG returned media results. A result URL can still be a web page, not a directly playable stream or media file. Radio Browser serves station discovery. A returned playlist page may need to be crawled, or another SearXNG subtool used, to obtain the direct stream URL of a station.

In **MCP settings**:

1. The SearXNG parent service is enabled.
2. The video-search and/or music-search subtools are enabled. Tool names come from the connected MCP service and can carry the `searxng_` prefix.
3. **Search engine names** stays empty for the first test, so SearXNG uses all engines enabled for the requested category.
4. After a successful test, several exact engine names can be selected. The field accepts multiple values and sends them as a list.
5. **Response Format** stays on JSON for tool use. The SafeSearch level is chosen, the modal is saved, and global tool use is enabled.

Example video request:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="./tools/tool-example-06.jpg" width="600px" alt="MCP tool example">

Example music request:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="./tools/tool-example-07.jpg" width="600px" alt="MCP tool example">

Example radio request:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="./tools/tool-example-01.jpg" width="600px" alt="MCP tool example">

Recognized direct stream links become lazy audio controls. A direct link is recognized by a common audio extension or an explicit label such as **Stream URL**. Playlist pages and ordinary website links remain links. YouTube and Vimeo video-page URLs become embedded players. Other video providers remain external links unless they return a supported direct-media URL.

## 5. The two CairnMark connection types

CairnMark can show one MCP service through two independent providers:

- **llama.cpp** tools are discovered from the active llama.cpp provider. The llama.cpp server must already be started with its MCP configuration, such as `--mcp-servers-config <path-to-mcp.json>`.
- **Custom** tools are declared in `services/mcp.json` and started or contacted by CairnMark.

Both entries can coexist and have separate saved settings. The tooltip on the main page identifies them as `[provider]::[service]`, for example `llama.cpp::searxng` and `custom::searxng`. Changes apply to the entry of the provider in use.

## 6. Recommended CairnMark SearXNG settings

The tool icon on the chat page opens **MCP settings** for the SearXNG service:

| Setting | Value |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. **Test access** confirms that the endpoint is online. |
| Page | `1` for ordinary searches. |
| Time range | **Any time**, unless the question requires a date range. |
| SafeSearch | `0` is unrestricted/off. |
| Engine selection | Empty initially. An empty selection uses the engines enabled by the active SearXNG configuration. Engines are selected only after their exact names and availability are confirmed. |
| Service and subtool switches | The main service switch and only the subtools the model needs, such as `search`. The modal is saved. |
| Global tool use | Enabled by a right click on the tool icon of the main page. The icon stays clickable while tool execution is globally disabled. |

When a setup field supports multiple values, CairnMark sends the selection as a list. Selecting several engines does not install or activate them on SearXNG. It restricts a request to names already available on the server.

**Status check** repeats the endpoint checks without rediscovering every MCP tool. **Refresh** applies when services or subtools were added, removed, or renamed. It refreshes the cached Custom tool metadata.

## 7. Test tool use in chat

After saving the setup, a test request:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

During execution, the assistant bubble shows the provider, tool, and tool-call round. Successful URLs in the final response render as links.

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| Direct SearXNG requests return no results | The problem is outside CairnMark. `unresponsive_engines` lists failing engines. Blocked engines are removed, the active `settings.yml` is verified, and SearXNG is restarted. Search engines can return HTTP 403/429 responses or become suspended after an earlier successful request. |
| General search works, image search returns no results | The `images` category is queried directly as in section 3. The active `settings.yml` needs at least one image engine, because a similarly named general-search engine does not serve images. `unresponsive_engines` shows access-denied, suspension, timeout, or rate-limit failures. The CairnMark engine selection stays empty until the default image search of the server works, then is restricted to exact names from `/config`. More than one working image engine helps, because public engines reject automated requests independently. |
| An image appears in search data but does not load in the chat bubble | The source site restricts the image through a CAPTCHA, expiring token, hotlink restriction, or login. The MCP connection works. |
| General search works, audio or video search returns no results | The `music` or `videos` category is queried directly with the PowerShell examples in section 4. The active `settings.yml` needs engines that serve that category. `unresponsive_engines` lists blocked, suspended, rate-limited, or unsupported engines, which are removed or replaced. The CairnMark engine selection stays empty until the direct category search works, then is restricted to exact names from `/config`. The music-search or video-search subtool, its parent service, and global tool use must all be enabled. |
| Results appear but no player is shown | Search pages, playlist index pages, and unsupported video hosts remain normal links. A request for a direct stream URL or a direct YouTube/Vimeo watch URL, with the instruction not to invent media links, returns playable URLs. |
| Direct requests work, CairnMark returns no results | `llama.cpp::searxng` and `custom::searxng` have independent settings, so the correct provider entry must be enabled. Clearing the engine selection and saving restores the server defaults. The `search` subtool, its parent service switch, and global tool use must be enabled. **Status check** repeats the endpoint checks, and **Refresh** applies after changes to the service definition or its tools. |
| An engine appears in the setup list but does not work | The setup schema can offer a name that the running SearXNG instance does not expose or permit. The running server is authoritative. Its `/config` response or the engine-list tool of the MCP service shows the valid names. |

### Format expectations

SearXNG commonly exposes `json`, `csv`, and `rss` as machine-readable response formats, beside its HTML interface. An MCP server can transform a result into Markdown for the model and accepts only the fields declared by its own tool schema. CairnMark forwards supported saved defaults and adds no unsupported format argument to a tool call.
