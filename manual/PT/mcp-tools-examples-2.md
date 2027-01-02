<a id="custom-mcp-tool-examples-wikipedia-and-yahoo-finance"></a>
# Exemplos de ferramentas MCP personalizadas: Wikipedia e Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-2.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-2.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./mcp-tools-examples-2.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/mcp-tools-examples-2.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-2.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-2.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Este guia instala e configura três serviços MCP sem chave de API diretamente no CairnMark:

- Wikipedia MCP: pesquisa de artigos, resumos, seções, links, dados principais e tópicos relacionados
- `yfmcp`: um servidor Yahoo Finance com muitos recursos
- `yahoo-finance-mcp-server`: uma alternativa menor, um servidor Yahoo Finance

Todos os três são serviços **Custom** do CairnMark e não são adicionados ao OpenCode nem ao llama.cpp. Os pacotes instalados, os caches do uv e o arquivo privado `services/mcp.json` são dados locais. Um clone novo do repositório exige que eles sejam recriados.

A Wikipedia não precisa de chave de API. Ambos os servidores financeiros usam endpoints não oficiais do Yahoo Finance por meio do `yfinance`. Aplicam-se os termos, a disponibilidade, o atraso de dados e os limites de solicitação do Yahoo. A saída é informativa e não constitui aconselhamento financeiro.

---

<a id="1-prepare-cairnmark"></a>
## 1. Preparar o CairnMark

Primeiro, faz-se a instalação normal do CairnMark. O PowerShell abre na raiz do repositório, e o caminho absoluto do projeto é mantido para os comandos seguintes:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Cada servidor é adicionado por meio de **Add new custom MCP service**, no ícone de ferramenta abaixo do campo de entrada do chat, em **Home**. Depois que um serviço é aceito:

1. A sua chave-mestra Custom é ativada.
2. O serviço é expandido e as subferramentas necessárias são ativadas.
3. **Save** nas configurações de MCP armazena a configuração.
4. Um clique com o botão direito no ícone da ferramenta ativa o uso global da ferramenta, seguido de um save.
5. **Refresh** só tem efeito depois de instalar uma versão que altera a lista de ferramentas.

A primeira descoberta pode demorar mais, porque o pipx ou o uv cria um ambiente Python isolado. **Command** recebe um caminho absoluto de executável e **Args** uma matriz JSON válida.

---

<a id="2-wikipedia-mcp"></a>
## 2. Wikipedia MCP

<a id="features-and-source"></a>
### Recursos e fonte

O [Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) disponibiliza pesquisa na Wikipedia, artigos completos, resumos, seções, links, coordenadas, dados principais e tópicos relacionados. Ele suporta vários idiomas da Wikipedia e um cache de respostas opcional.

<a id="install-python-and-pipx"></a>
### Instalar o Python e o pipx

O Wikipedia MCP é instalado em `mcp_tools/wikipedia-mcp`, separadamente do ambiente virtual principal do CairnMark. Ele requer Python 3.11 ou mais recente e o pipx. Instalação de um `pipx` ausente:

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

O `ensurepath` pode solicitar o reinício do PowerShell. Os comandos abaixo usam `py -m pipx` e funcionam antes de o shell reiniciado encontrar o `pipx.exe`.

Cria-se um diretório home do pipx local da aplicação e instala-se o servidor:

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

A verificação final retorna `True`. As quatro variáveis `PIPX_*` permanecem definidas para `py -m pipx upgrade wikipedia-mcp` e para desinstalar a cópia local.

<a id="add-the-custom-service"></a>
### Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Valor impresso como `$WikipediaCommand` |
| Args | `[]` |

Endpoint, nome de usuário e senha permanecem vazios. `--language` e `--enable-cache` não são fixados em **Args**. O formulário de configuração disponibiliza:

- um seletor de idioma com o inglês como padrão
- uma chave **Enable response cache**, ativada por padrão

O CairnMark converte esses dois campos armazenados nos argumentos `--language` e `--enable-cache` do servidor. Uma alteração de idioma exige apenas **Set up**, a seleção do idioma e **Save**.

O servidor upstream publica cada operação com um nome curto e um segundo alias com o prefixo `wikipedia_`. Ambos são ferramentas MCP públicas equivalentes. Apenas um conjunto fica ativado. Os nomes mais curtos são mais fáceis de o modelo selecionar, de modo que os aliases com prefixo permanecem desativados.

<a id="wikipedia-test-prompts"></a>
### Prompts de teste da Wikipedia

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="CairnMark chat workspace">

Com o idioma da configuração alterado para húngaro e armazenado:

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="CairnMark chat workspace">

<a id="wikipedia-troubleshooting"></a>
### Solução de problemas da Wikipedia

| Problema | Causa e correção |
| --- | --- |
| `spawn ... ENOENT` ou um serviço offline | **Command** não é o caminho absoluto para `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`. |
| **Args** vazio ou inválido | O valor é corrigido para a matriz JSON `[]`. |
| Resposta da edição errada da Wikipedia | **Set up** é reaberto, o idioma é confirmado e as configurações do serviço são armazenadas. |
| Título de artigo ambíguo | Faz-se primeiro uma pesquisa. Um título exato retornado é então usado nas ferramentas de resumo ou de artigo. |
| Ferramentas duplicadas | Apenas um de cada par de alias curto/com prefixo permanece ativado. |

---

<a id="3-install-uv-for-the-yahoo-finance-servers"></a>
## 3. Instalar o uv para os servidores Yahoo Finance

Ambos os servidores Yahoo Finance usam `uvx`. Verificação da instalação existente:

```powershell
uv --version
uvx --version
```

Um comando ausente é instalado com o Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

O PowerShell é fechado e reaberto após a instalação, a raiz do repositório é aberta novamente e `$ProjectRoot` é recriado. O caminho absoluto do runner:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

As seções seguintes colocam o cache de cada pacote na sua própria subpasta de `mcp_tools`.

---

<a id="4-yfmcp"></a>
## 4. yfmcp

<a id="features-and-local-installation"></a>
### Recursos e instalação local

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) disponibiliza pesquisa de tickers, informações da empresa, histórico de preços, notícias, demonstrações financeiras, dados de fundos, detentores, opções, dados de analistas, líderes de setor e screeners.

Cria-se o cache local e faz-se o pré-download da versão atual:

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

O último comando inicia o servidor MCP stdio e aguarda um cliente. `Ctrl+C` o interrompe depois de o download terminar e o servidor iniciar. A instalação em cache permanece.

A matriz de argumentos JSON para o CairnMark:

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

<a id="add-the-custom-service"></a>
### Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Valor impresso como `$Uvx` |
| Args | JSON impresso a partir de `$YfmcpArgs` |

Endpoint, nome de usuário e senha permanecem vazios. O argumento `--offline` faz com que as execuções normais usem o cache local e ignorem a verificação do PyPI.

O formulário de configuração disponibiliza valores padrão para:

- período do histórico e intervalo de preços
- inclusão de dados de pré-mercado e pós-mercado
- demonstrações financeiras anuais, trimestrais ou dos últimos 12 meses
- tipos de opção calls, puts ou ambos
- tipo de pesquisa de cotação/notícias
- número de resultados principais do setor
- região do screener

Esses são valores padrão para chamadas de ferramentas, e não argumentos de inicialização do uvx. Um valor armazenado vai apenas para as ferramentas cujo esquema de entrada MCP suporte esse campo. Um argumento escolhido pelo modelo para a solicitação atual tem prioridade.

<a id="yfmcp-test-prompts"></a>
### Prompts de teste do yfmcp

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

> Retrieve AAPL option expiration dates, select the nearest
> available date, and summarize both calls and puts for that date. Clearly show
> the expiration date and identify the tools used.
> 
> <img src="../tools/tool-yfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Show the ten largest Technology-sector companies and then
> retrieve detailed ticker information for the first company. State that the
> Yahoo Finance source is unofficial.
> 
> <img src="../tools/tool-yfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

<a id="yfmcp-troubleshooting"></a>
### Solução de problemas do yfmcp

| Problema | Causa e correção |
| --- | --- |
| **Add tool** expira o tempo na primeira inicialização | O pré-download deve ter sido concluído. O tempo limite permanece em `120000`. |
| Erro do uv offline | O cache está incompleto. `--offline` é removido temporariamente, o servidor é iniciado uma vez com sucesso e o argumento é restaurado. |
| Falha no histórico intradiário | Os intervalos intradiários exigem períodos curtos e compatíveis. Um intervalo de um minuto não pode recuperar muitos meses de histórico. |
| Listagem regional inesperada | A pesquisa de tickers pode retornar listagens regionais diferentes. A bolsa ou o país é incluído quando a empresa possui vários símbolos. |
| O modelo tem dificuldade em escolher uma ferramenta | Apenas as ferramentas necessárias para o fluxo de trabalho ficam ativadas. |

---

<a id="5-yahoo-finance-mcp-server"></a>
## 5. yahoo-finance-mcp-server

<a id="features-and-local-installation"></a>
### Recursos e instalação local

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) é uma alternativa menor. Ele disponibiliza informações de ações, preços históricos, notícias, ações corporativas, demonstrações, detentores, datas e cadeias de opções e recomendações de analistas.

Cria-se e aquece-se o seu cache separado:

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

`Ctrl+C` interrompe o servidor depois que ele informa que foi iniciado. Os argumentos do formulário:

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

<a id="add-the-custom-service"></a>
### Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Valor impresso como `$Uvx` |
| Args | JSON impresso a partir de `$YahooServerArgs` |

Endpoint, nome de usuário e senha permanecem vazios. O formulário de configuração disponibiliza valores padrão para:

- período e intervalo do histórico
- demonstrações de resultados, balanço patrimonial e fluxo de caixa anuais ou trimestrais
- tipo de informação sobre detentores
- opções call ou put
- recomendações ou upgrades/downgrades
- histórico de recomendações em meses

Assim como no `yfmcp`, um padrão é adicionado somente quando a ferramenta chamada suporta o campo e o modelo não forneceu um valor.

<a id="alternative-server-test-prompts"></a>
### Prompts de teste do servidor alternativo

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="CairnMark chat workspace">

> Retrieve NVIDIA's quarterly income
> statement and institutional holders. Summarize the important values without
> presenting them as investment advice.
> 
> <img src="../tools/tool-jfmcp-02.jpg" width="90%" alt="CairnMark chat workspace">

> Find the available SPY option expiration
> dates, select the nearest date, and retrieve its call option chain. State the
> selected expiration date and the exact tools used.
> 
> <img src="../tools/tool-jfmcp-03.jpg" width="90%" alt="CairnMark chat workspace">

<a id="alternative-server-troubleshooting"></a>
### Solução de problemas do servidor alternativo

| Problema | Causa e correção |
| --- | --- |
| Os padrões da configuração não se aplicam | O nome exato do serviço carrega o formulário de configuração correspondente. |
| A solicitação da cadeia de opções falha | As datas de expiração válidas são recuperadas primeiro. |
| Demonstrações, detentores, recomendações ou opções ausentes | Eles não estão disponíveis para todos os tickers. |
| O histórico intradiário está incompleto | O histórico intradiário do Yahoo é limitado e pode ter atrasos ou limites de taxa. |

---

<a id="6-compare-the-two-yahoo-finance-servers"></a>
## 6. Comparar os dois servidores Yahoo Finance

Ambos os servidores usam `yfinance`, de modo que os serviços se sobrepõem. Suas interfaces MCP diferem. O `yfmcp` é mais amplo e inclui pesquisa de tickers, fundos, screeners e operações de analistas mais detalhadas. O `yahoo-finance-mcp-server` é menor e mais fácil de o modelo navegar.

O chat normal usa um serviço financeiro, o que reduz a ambiguidade de ferramentas. Ambos permanecem ativados ao comparar esquemas, ao verificar se um servidor trata melhor um ticker ou ao demonstrar fontes equivalentes.

Prompt de comparação:

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="CairnMark chat workspace">

As duas respostas podem diferir, porque os servidores podem selecionar campos, formatação, versões de dependências ou momentos de solicitação diferentes do `yfinance`. A concordância entre os dois wrappers não é uma confirmação independente, porque ambos usam o Yahoo Finance.

---

<a id="7-updating-the-local-installations"></a>
## 7. Atualizar as instalações locais

A Wikipedia é atualizada com as variáveis do pipx locais da aplicação usadas durante a instalação:

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Qualquer cache do uv é atualizado executando novamente o seu comando de aquecimento online com `--refresh`, seguido de `Ctrl+C` após a inicialização:

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Após qualquer atualização, **Refresh** nas configurações de MCP recarrega a lista de ferramentas. As ferramentas recém-adicionadas ou renomeadas são verificadas antes de serem ativadas. O formulário de configuração pode precisar de uma atualização quando um servidor upstream alterar os valores de argumento aceitos.

Quanto às chaves globais, aos limites de execução, ao status do serviço, ao comportamento de atualização e à solução geral de problemas, consulte **[MCP tool handling](./mcp-tools.md)**. O primeiro grupo de exemplos locais está em **[Custom MCP tool examples](./mcp-tools-examples.md)**.