# Configuração da ferramenta MCP e do SearXNG local

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/tool-setup.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/tool-setup.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/tool-setup.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/tool-setup.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./tool-setup.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/tool-setup.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/tool-setup.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/tool-setup.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/tool-setup.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Este guia descreve a configuração de uma instância local do SearXNG e sua conexão com o CairnMark por meio de ferramentas gerenciadas pelo llama.cpp ou ferramentas MCP personalizadas. O SearXNG controla quais mecanismos de busca são executados. O CairnMark controla qual serviço, quais subferramentas e quais padrões de solicitação um modelo pode usar. Ambos os lados exigem configuração.

Todos os serviços permanecem vinculados ao localhost. A configuração se destina ao ambiente local de usuário único do CairnMark e não é adequada para uma implantação pública do SearXNG.

## 1. Configurar o SearXNG local

<a id="1-configure-local-searxng"></a>

O `settings.yml` do processo SearXNG em execução é o que se aplica. Ele pode ser diferente do arquivo no diretório de código-fonte baixado ou do instalador. O inicializador ou a variável de ambiente `SEARXNG_SETTINGS_PATH` indica o arquivo ativo. O SearXNG reinicia após cada alteração.

Um ponto de partida local prático:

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

O valor provisório da chave secreta é substituído por um valor exclusivo, por exemplo:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

A lista de mecanismos é um ponto de partida conservador. Mecanismos públicos podem alterar o comportamento, rejeitar tráfego automatizado, aplicar restrições regionais ou suspender solicitações temporariamente. Um pequeno conjunto funcional, ajustado após testes, é mais confiável do que ativar todos os mecanismos.

`safe_search: 0` significa irrestrito/desativado, `1` moderado, `2` rigoroso. Desativar o limiter é adequado apenas para uma instância privada no localhost.

## 2. Verificar o SearXNG antes de configurar o CairnMark

<a id="2-verify-searxng-before-configuring-cairnmark"></a>

Uma verificação direta confirma que a API JSON está acessível e retorna resultados independentemente do CairnMark:

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

A resposta da busca contém uma lista `results` não vazia. Um mecanismo em `unresponsive_engines` pode estar bloqueado, com limite de taxa ou temporariamente suspenso. Quando a solicitação direta também não retorna resultados, a configuração do SearXNG é corrigida antes de se examinar o chat ou o modelo.

## 3. Configurar e testar a busca de imagens

<a id="3-configure-and-test-image-search"></a>

A busca de imagens do SearXNG é uma **busca de imagens por consulta de texto**. A ferramenta MCP recebe uma consulta como `Axel Rudi Pell concert` e retorna as páginas de origem correspondentes, URLs de miniaturas e URLs de imagens diretas. Ela não recebe bytes de imagem carregados e não realiza correspondência de imagem reversa baseada em pixels.

O `settings.yml` ativo mantém o formato de resposta JSON e pelo menos um mecanismo de imagens funcional. Com `keep_only`, os mecanismos de imagens são listados ao lado dos mecanismos gerais obrigatórios. Exemplo mínimo:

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

Os nomes e a disponibilidade dos mecanismos dependem da versão instalada do SearXNG. Outras versões podem expor mecanismos como `duckduckgo images` ou `openverse`. Somente os nomes informados por `http://127.0.0.1:8888/config` do servidor em execução são válidos. Um mecanismo ainda pode estar bloqueado, com limite de taxa ou suspenso, de modo que nomes adicionais não garantem resultados adicionais.

Após uma alteração do `settings.yml` e uma reinicialização do SearXNG, realize um teste direto de busca de imagens:

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Uma resposta funcional tem uma lista `results` não vazia. Respostas diretas vazias e `unresponsive_engines` informados são corrigidos no SearXNG antes de o CairnMark ser testado.

Em **MCP settings**, o serviço principal do SearXNG e sua subferramenta de busca de imagens são ativados. Uma seleção de mecanismos vazia permite que o servidor use todos os mecanismos de imagens de sua configuração ativa, o que é adequado para o primeiro teste. Exemplo de solicitação no chat:

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="Exemplo de ferramenta MCP">

Um status de chamada de ferramenta do SearXNG na bolha do assistente confirma que a ferramenta foi executada. Frases como "simulated results" ou URLs de exemplo sem uma rodada de chamada de ferramenta significam que o modelo optou por não acionar a ferramenta. Tais resultados não constituem evidência de uma busca bem-sucedida.

A busca de imagem reversa usa o ícone de busca na miniatura da imagem carregada em uma bolha de chat do usuário. O CairnMark salva uma cópia local e abre o Google Lens, o TinEye ou o Yandex Images em uma nova aba. Carregar a cópia salva nessa página é uma ação do usuário que compartilha a imagem com esse terceiro. O CairnMark não transmite nada automaticamente. Este fluxo no navegador é independente do SearXNG e não exige alteração do `settings.yml`.

## 4. Configurar e testar a busca de áudio e vídeo

<a id="4-configure-and-test-audio-and-video-search"></a>

O SearXNG separa as buscas de mídia em categorias. As ferramentas de vídeo normalmente consultam a categoria `videos`. As ferramentas de música e rádio normalmente consultam `music`. Um mecanismo geral de busca na web não fornece resultados em nenhuma das categorias de mídia.

Com `keep_only`, os mecanismos de mídia são adicionados ao `settings.yml` ativo. Um ponto de partida prático, a ser combinado com os mecanismos gerais e de imagens já em uso:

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

Os nomes, as categorias e a disponibilidade dos mecanismos variam conforme a versão do SearXNG. A resposta de `/config` do servidor em execução é a referência. Um mecanismo que a versão ativa não expõe é removido de `keep_only`. O SearXNG reinicia após cada alteração do `settings.yml`.

Teste direto de busca de vídeo:

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Teste direto de busca de música e rádio:

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Uma resposta não vazia confirma que o SearXNG retornou resultados de mídia. Uma URL de resultado ainda pode ser uma página da web, e não uma stream ou um arquivo de mídia reproduzível diretamente. O Radio Browser serve para a descoberta de estações. Uma página de playlist retornada pode precisar ser rastreada, ou outra subferramenta do SearXNG usada, para obter a URL da stream direta de uma estação.

Em **MCP settings**:

1. O serviço principal do SearXNG é ativado.
2. As subferramentas de busca de vídeo e/ou de busca de música são ativadas. Os nomes das ferramentas vêm do serviço MCP conectado e podem levar o prefixo `searxng_`.
3. **Search engine names** permanece vazio para o primeiro teste, para que o SearXNG use todos os mecanismos ativados para a categoria solicitada.
4. Após um teste bem-sucedido, vários nomes exatos de mecanismos podem ser selecionados. O campo aceita vários valores e os envia como uma lista.
5. **Response Format** permanece em JSON para o uso de ferramentas. O nível do SafeSearch é escolhido, o modal é salvo e o uso global de ferramentas é ativado.

Exemplo de solicitação de vídeo:

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="Exemplo de ferramenta MCP">

Exemplo de solicitação de música:

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="Exemplo de ferramenta MCP">

Exemplo de solicitação de rádio:

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="Exemplo de ferramenta MCP">

Links diretos de stream reconhecidos se tornam controles de áudio com carregamento tardio. Um link direto é reconhecido por uma extensão de áudio comum ou por um rótulo explícito, como **Stream URL**. Páginas de playlist e links comuns de sites permanecem como links. URLs de páginas de vídeo do YouTube e do Vimeo se tornam players incorporados. Outros provedores de vídeo permanecem como links externos, a menos que retornem uma URL de mídia direta compatível.

## 5. Os dois tipos de conexão do CairnMark

<a id="5-the-two-cairnmark-connection-types"></a>

O CairnMark pode exibir um serviço MCP por meio de dois provedores independentes:

- As ferramentas **llama.cpp** são descobertas a partir do provedor llama.cpp ativo. O servidor llama.cpp já deve estar iniciado com sua configuração MCP, como `--mcp-servers-config <path-to-mcp.json>`.
- As ferramentas **Custom** são declaradas em `services/mcp.json` e iniciadas ou contatadas pelo CairnMark.

As duas entradas podem coexistir e possuem configurações salvas separadas. A dica de ferramenta na página principal as identifica como `[provider]::[service]`, por exemplo `llama.cpp::searxng` e `custom::searxng`. As alterações se aplicam à entrada do provedor em uso.

## 6. Configurações recomendadas do SearXNG no CairnMark

<a id="6-recommended-cairnmark-searxng-settings"></a>

O ícone de ferramenta na página do chat abre **MCP settings** para o serviço SearXNG:

| Configuração | Valor |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. **Test access** confirma que o endpoint está on-line. |
| Page | `1` para buscas comuns. |
| Time range | **Any time**, a menos que a pergunta exija um intervalo de datas. |
| SafeSearch | `0` significa irrestrito/desativado. |
| Engine selection | Vazio inicialmente. Uma seleção vazia usa os mecanismos ativados pela configuração ativa do SearXNG. Os mecanismos são selecionados somente depois que seus nomes exatos e sua disponibilidade forem confirmados. |
| Chaves de serviço e subferramenta | A chave do serviço principal e apenas as subferramentas de que o modelo precisa, como `search`. O modal é salvo. |
| Global tool use | Ativado por um clique com o botão direito no ícone de ferramenta da página principal. O ícone permanece clicável enquanto o uso global de ferramentas estiver desativado. |

Quando um campo de configuração admite vários valores, o CairnMark envia a seleção como uma lista. Selecionar vários mecanismos não os instala nem os ativa no SearXNG. Isso apenas restringe uma solicitação a nomes já disponíveis no servidor.

**Status check** repete as verificações do endpoint sem redescobrir cada ferramenta MCP. **Refresh** se aplica quando serviços ou subferramentas foram adicionados, removidos ou renomeados. Ele atualiza os metadados em cache das ferramentas Custom.

## 7. Testar o uso de ferramentas no chat

<a id="7-test-tool-use-in-chat"></a>

Após salvar a configuração, envie uma solicitação de teste:

> Use the SearXNG search tool to find the current singer of Axel Rudi Pell.
> Include the result URLs.

Durante a execução, a bolha do assistente mostra o provedor, a ferramenta e a rodada de chamada de ferramenta. URLs bem-sucedidas na resposta final são exibidas como links.

## Solução de problemas

<a id="troubleshooting"></a>

| Problema | Causa e correção |
| --- | --- |
| Solicitações diretas ao SearXNG não retornam resultados | O problema está fora do CairnMark. `unresponsive_engines` lista os mecanismos com falha. Os mecanismos bloqueados são removidos, o `settings.yml` ativo é verificado e o SearXNG é reiniciado. Os mecanismos de busca podem retornar respostas HTTP 403/429 ou ser suspensos após uma solicitação bem-sucedida anterior. |
| A busca geral funciona, mas a busca de imagens não retorna resultados | A categoria `images` é consultada diretamente, como na seção 3. O `settings.yml` ativo precisa de pelo menos um mecanismo de imagens, pois um mecanismo de busca geral de nome semelhante não fornece imagens. `unresponsive_engines` mostra falhas de acesso negado, suspensão, tempo esgotado ou limite de taxa. A seleção de mecanismos do CairnMark permanece vazia até que a busca de imagens padrão do servidor funcione; depois, é restrita a nomes exatos de `/config`. Mais de um mecanismo de imagens funcional ajuda, pois os mecanismos públicos rejeitam solicitações automatizadas de forma independente. |
| Uma imagem aparece nos dados de busca, mas não carrega na bolha do chat | O site de origem restringe a imagem por meio de um CAPTCHA, token expirado, restrição de hotlink ou login. A conexão MCP funciona. |
| A busca geral funciona, mas a busca de áudio ou vídeo não retorna resultados | A categoria `music` ou `videos` é consultada diretamente com os exemplos do PowerShell na seção 4. O `settings.yml` ativo precisa de mecanismos que forneçam essa categoria. `unresponsive_engines` lista mecanismos bloqueados, suspensos, com limite de taxa ou não compatíveis, que são removidos ou substituídos. A seleção de mecanismos do CairnMark permanece vazia até que a busca direta da categoria funcione; depois, é restrita a nomes exatos de `/config`. A subferramenta de busca de música ou de vídeo, seu serviço principal e o uso global de ferramentas devem estar todos ativados. |
| Os resultados aparecem, mas nenhum player é exibido | Páginas de busca, páginas de índice de playlist e hosts de vídeo não compatíveis permanecem como links comuns. Uma solicitação de uma URL de stream direta ou de uma URL de visualização direta do YouTube/Vimeo, com a instrução de não inventar links de mídia, retorna URLs reproduzíveis. |
| As solicitações diretas funcionam, mas o CairnMark não retorna resultados | `llama.cpp::searxng` e `custom::searxng` têm configurações independentes, de modo que a entrada do provedor correto deve estar ativada. Limpar a seleção de mecanismos e salvar restaura os padrões do servidor. A subferramenta `search`, sua chave de serviço principal e o uso global de ferramentas devem estar ativados. **Status check** repete as verificações do endpoint, e **Refresh** se aplica após alterações na definição do serviço ou em suas ferramentas. |
| Um mecanismo aparece na lista de configuração, mas não funciona | O esquema de configuração pode oferecer um nome que a instância SearXNG em execução não expõe ou não permite. O servidor em execução é a fonte autoritativa. Sua resposta de `/config` ou a ferramenta de lista de mecanismos do serviço MCP mostra os nomes válidos. |

### Expectativas de formato

<a id="format-expectations"></a>

O SearXNG normalmente expõe `json`, `csv` e `rss` como formatos de resposta legíveis por máquina, além de sua interface HTML. Um servidor MCP pode transformar um resultado em Markdown para o modelo e aceita apenas os campos declarados em seu próprio esquema de ferramenta. O CairnMark encaminha os padrões salvos compatíveis e não acrescenta nenhum argumento de formato não compatível a uma chamada de ferramenta.