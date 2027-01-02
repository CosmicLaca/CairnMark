# Exemplos de ferramentas MCP personalizadas

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./mcp-tools-examples.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/mcp-tools-examples.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Este guia configura quatro serviços MCP diretamente no CairnMark:

- o exemplo de meteorologia em Python incluído
- o exemplo de informações de ações em Python incluído
- um servidor AntV Chart MCP instalado localmente
- um servidor LibreOffice MCP instalado localmente

Todos os quatro são serviços **Custom** do CairnMark. Não é necessária nenhuma configuração de MCP do llama.cpp, e nenhuma ferramenta é configurada dentro do llama.cpp.

O banco de dados MCP, as chaves salvas, as credenciais, os pacotes Node instalados e o arquivo privado `services/mcp.json` são dados locais. Cada instalação adiciona os serviços por meio da aplicação e salva suas próprias configurações.

---

## 1. Preparar o CairnMark

Primeiro é realizada a instalação normal do CairnMark. Os comandos pressupõem um terminal do PowerShell aberto na raiz do repositório:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

O ambiente Python principal já fornece o pacote Python MCP usado por `weather_server.py` e `stock_server.py`. Esses dois exemplos não exigem ambientes virtuais separados.

**Add new custom MCP service** fica no ícone de ferramenta abaixo do campo de entrada do chat, em **Home**. Um serviço stdio local usa estes campos:

| Campo | Finalidade |
| --- | --- |
| Name | Nome exclusivo do serviço exibido no CairnMark |
| Timeout (ms) | Duração máxima de inicialização, descoberta e chamada |
| Command | Caminho absoluto para o Python, o Node.js ou outro executável |
| Args (JSON array) | Matriz JSON contendo o script do servidor e os argumentos |

Os campos de endpoint, nome de usuário e senha estão presentes por padrão. Os quatro servidores stdio não usam endpoint e nome de usuário, portanto o endpoint permanece vazio. O exemplo de ações usa o campo de senha para sua chave de API.

**Add tool** inicia o comando, realiza a descoberta MCP e adiciona o serviço somente quando ele está acessível. Em seguida:

1. O serviço pai Custom é ativado.
2. O serviço é expandido e apenas as subferramentas necessárias são ativadas.
3. **Save** nas configurações de MCP armazena a configuração.
4. Um clique com o botão direito no ícone da ferramenta ativa o uso global de ferramentas, seguido de um salvamento das configurações globais.

Para fluxos de trabalho com documentos, uma configuração inicial útil é de 15 rodadas de chamadas de ferramentas, 30 chamadas no total e duas falhas consecutivas. Solicitações curtas de meteorologia e de ações normalmente exigem uma ou duas chamadas.

---

## 2. Exemplo de meteorologia

### O que ele usa

`mcp_tools/weather_server.py` é um servidor MCP stdio local em Python. Ele acessa as APIs públicas de geocodificação e de previsões do Open-Meteo por HTTPS. Requer acesso à internet e nenhuma chave de API.

| Ferramenta | Finalidade |
| --- | --- |
| `get_current_weather` | Condições atuais de um local especificado por nome |
| `get_weather_forecast` | Uma previsão diária de um a sete dias |

O tempo atual admite Celsius ou Fahrenheit e as unidades de velocidade do vento `kmh`, `mph`, `ms` e `kn`. As solicitações de previsão admitem de um a sete dias.

### Verificar os arquivos

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Ambos os comandos retornam `True`. Nenhuma instalação adicional de pacotes é necessária após os requisitos normais do CairnMark.

### Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

O PowerShell gera os valores locais exatos:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

A primeira saída é inserida em **Command**, e a matriz JSON em **Args**. Endpoint, nome de usuário e senha permanecem vazios. **Add tool** adiciona o serviço. Ambas as subferramentas de meteorologia são ativadas e a configuração é salva.

### Prompts de teste

> Use a ferramenta Weather para informar o tempo atual em Budapeste, Hungria.
> Inclua o horário da observação, a temperatura, a temperatura percebida, a
> umidade, a precipitação, a velocidade do vento e a fonte.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="Área de trabalho do chat do CairnMark">

> Use a ferramenta Weather forecast para uma previsão de cinco dias para
> Londres, Reino Unido. Retorne uma tabela Markdown com data, condições,
> temperatura mínima e máxima e probabilidade máxima de precipitação.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="Área de trabalho do chat do CairnMark">

---

### Solução de problemas de meteorologia

| Problema | Causa e correção |
| --- | --- |
| Nome de local ambíguo | O país ou a região é acrescentado ao prompt. |
| `No location was found` | A geocodificação do Open-Meteo não retornou nenhuma correspondência. |
| Erro de acessibilidade | Normalmente um problema de internet, DNS, proxy ou firewall, e não de configuração do MCP. |
| Erro de previsão | O valor de `days` deve estar entre 1 e 7. |

---

## 3. Exemplo de informações de ações

### O que ele usa

`mcp_tools/stock_server.py` é um servidor MCP stdio local em Python com suporte do Alpha Vantage. Requer acesso à internet e uma chave de API do Alpha Vantage. Os dados financeiros retornados são informativos e não constituem recomendação de investimento.

| Ferramenta | Finalidade |
| --- | --- |
| `search_stock_symbols` | Localiza símbolos de ações, ETFs ou fundos de investimento (tickers) |
| `get_stock_quote` | Recupera a cotação do fim do dia mais recente disponível |
| `get_daily_stock_prices` | Recupera de uma a 100 linhas diárias OHLCV recentes |

O nível gratuito da API pode retornar dados atrasados ou do fim do dia e pode impor limites de solicitações. O CairnMark informa os erros do provedor e não inventa valores.

### Verificar os arquivos

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | A chave de API do Alpha Vantage |

O PowerShell gera os valores do comando e dos argumentos:

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Endpoint e nome de usuário permanecem vazios. A chave de API é inserida apenas em **Password**. O CairnMark armazena os campos de senha de forma criptografada e fornece o valor ao processo do servidor. A chave não é colocada no comando, nos argumentos, na URL nem na resposta do chat.

**Add tool** adiciona o serviço. O serviço pai e as subferramentas de ações necessárias são ativados e a configuração é salva.

### Prompts de teste

> Use a ferramenta Stock para pesquisar o símbolo da International Business
> Machines. Retorne o símbolo, o nome da empresa, a região, a moeda e a
> pontuação da correspondência.

> Use a ferramenta Stock para recuperar a cotação mais recente disponível da
> IBM. Inclua a data de negociação, a abertura, a máxima, a mínima, o preço, o
> fechamento anterior, a variação, a variação percentual, o volume, a
> atualidade dos dados e a fonte.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="Área de trabalho do chat do CairnMark">

> Use a ferramenta Stock para recuperar os dez preços diários mais recentes da
> MSFT e apresentar data, abertura, máxima, mínima, fechamento e volume em uma
> tabela.

### Solução de problemas de ações

| Problema | Causa e correção |
| --- | --- |
| `An Alpha Vantage API key is required` | O campo de senha está vazio ou não foi salvo. |
| Respostas `Information` ou `Note` do provedor | Normalmente um limite da API. |
| Ticker incerto | Uma pesquisa de símbolo antes da solicitação da cotação resolve a questão. |
| Chave de API no endpoint ou no prompt | A chave pertence apenas a **Password**. |

---

## 4. AntV Chart MCP

### Instalar localmente

Um manifesto de pacote com versão fixa é armazenado em `mcp_tools/antv-chart`. A pasta `node_modules` é dado de instalação local. É necessário o Node.js 18 ou mais recente.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

O último comando retorna `True`. O manifesto fixa `@antv/mcp-server-chart` na versão `0.9.10`.

### Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Caminho absoluto retornado por `(Get-Command node).Source` |
| Args | Caminho do servidor de gráficos, seguido de `--transport`, `stdio` |

O PowerShell gera os valores para o formulário:

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Endpoint, nome de usuário e senha permanecem vazios. **Add tool** adiciona o serviço. O serviço pai e apenas os geradores de gráficos planejados são ativados.

### Prompts de teste

> Use o AntV Chart para criar um gráfico de linhas da receita mensal: janeiro
> 12000, fevereiro 14500, março 13200, abril 17800, maio 19300, junho 22100.
> Intitule-o “First Half Revenue”, rotule o eixo Y como “USD” e retorne o
> gráfico gerado.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="Área de trabalho do chat do CairnMark">

> Use o AntV Chart para criar um gráfico de dois eixos. Meses: jan, fev, mar,
> abr, mai. Vendas: 120, 150, 135, 180, 210. Porcentagens de margem de lucro:
> 12, 15, 14, 18, 21. Use colunas para as vendas e uma linha para a margem de
> lucro.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="Área de trabalho do chat do CairnMark">

### Respostas e downloads de gráficos

O processo MCP é executado localmente, e um resultado de gráfico pode ser hospedado em uma URL externa de imagem. O CairnMark verifica o tipo MIME da resposta. Quando a URL retorna uma imagem, com ou sem extensão de nome de arquivo, o balão do assistente mostra uma pré-visualização da imagem, uma ação de pesquisa de imagem inversa e um botão de download.

Quando o host remoto mais tarde expira ou bloqueia a URL, um chat salvo mantém o link, mas a imagem desaparece. As imagens de gráficos importantes são baixadas enquanto estão acessíveis.

### Solução de problemas do AntV

| Problema | Causa e correção |
| --- | --- |
| **Add tool** falha | O caminho absoluto do Node e o caminho de `build/index.js` precisam ser verificados. |
| `node_modules` ausente | `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` é executado novamente após um clone novo ou após a exclusão de um diretório `node_modules`. |
| Um hiperligação aparece em vez de uma imagem | A URL não retornou um tipo MIME de imagem ou não pôde ser acessada. |
| O modelo escolhe o tipo de gráfico errado | Apenas as subferramentas de gráficos necessárias para o prompt estão ativadas. |

---

## 5. LibreOffice MCP

### Requisitos e arquivos locais

O LibreOffice é instalado localmente primeiro. A integração usa o Python integrado do LibreOffice, porque esse interpretador inclui a ponte UNO necessária.

A integração local consiste em:

- `mcp_tools/libreoffice_server.py`, o iniciador do CairnMark
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, o servidor MCP
- `mcp_tools/lo-profile-custom/`, dados de perfil local gerados
- `Generated-documents/`, saída de documentos gerados

O perfil e os documentos gerados são dados locais. O servidor LibreOffice MCP incluído tem licença Apache-2.0. Não é necessário nenhum contêiner Docker nem nenhuma instalação separada de pacotes Python.

Os comandos a seguir verificam a instalação e localizam o Python integrado do LibreOffice. O caminho é um local comum do Windows e muda quando o LibreOffice é instalado em outro local:

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

As três verificações retornam `True`.

### Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Caminho absoluto para `program/python.exe` do LibreOffice |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

O PowerShell gera o valor do argumento:

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Endpoint, nome de usuário e senha permanecem vazios. **Add tool** adiciona o serviço. A geração de documentos do Writer exige, no mínimo, estas subferramentas:

- `lo_new`
- `writer_append`
- `writer_insert_table`, para tabelas
- `writer_list_styles` e `writer_set_paragraph`, para estilos de parágrafo
- `lo_save`
- `lo_close`

As ferramentas do Calc, do Impress, do Draw, de conversão, de imagem e de leitura de documentos são ativadas somente quando um prompt as necessita.

### Fluxos de trabalho de documentos com estado

`lo_new` ou `lo_open` retorna um ID de documento. O CairnMark mantém o processo MCP stdio Custom ativo durante todo o ciclo de ferramentas do assistente, de modo que o mesmo ID permanece válido para chamadas de acréscimo, tabela, salvamento e fechamento. A sessão é encerrada após a resposta do assistente. Portanto, um prompt cria, edita, salva e fecha o documento dentro de uma única resposta.

As 15 rodadas e as 30 chamadas no total recomendadas permitem um fluxo de trabalho mais longo no Writer. Quando a execução é interrompida antes de `lo_save`, os limites globais, a configuração de falhas consecutivas e a transcrição das chamadas de ferramentas do assistente mostram a causa.

### Saída, nomes à prova de colisões e downloads

Os nomes de salvamento relativos são gravados dentro de `Generated-documents`. O iniciador restringe o acesso do LibreOffice aos arquivos àquele diretório de saída.

O salvar como do LibreOffice nunca sobrescreve um destino existente. O primeiro salvamento mantém o nome solicitado. Quando o nome já existe, o servidor acrescenta a data e a hora locais até os segundos:

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Uma segunda colisão dentro do mesmo segundo recebe um sufixo numérico adicional. O resultado da ferramenta retorna o caminho real. O CairnMark mostra esse nome de arquivo no balão do assistente como um cartão de documento com uma seta de download.

Os cartões de documentos são restaurados quando um chat ativo é recarregado, uma conversa salva é retomada ou uma exportação de chat do CairnMark é importada, desde que o arquivo referenciado exista dentro de `Generated-documents`. O JSON do chat não incorpora os bytes do documento. Mover uma conversa para outra instalação exige copiar `Generated-documents` separadamente.

### Prompt de teste do Writer

> Use as ferramentas do LibreOffice para criar um documento do Writer com
> formatação profissional sobre energia renovável. Acrescente o título
> “Renewable Energy Outlook 2035” usando um estilo de título ou de cabeçalho.
> Escreva seções substanciais sobre energia solar, energia eólica e
> armazenamento de energia. Insira uma tabela com as colunas Technology,
> Typical Efficiency, Main Advantage, Main Challenge e Outlook. Acrescente uma
> conclusão. Salve o documento como `renewable-energy-outlook-2035.docx` e
> depois o feche.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="Área de trabalho do chat do CairnMark">

O servidor admite estilos de parágrafo e tabelas estruturadas. Sua ferramenta `writer_insert_table` não disponibiliza cores de fundo granulares de células nem formatação em negrito de células individuais. O modelo informa a formatação não suportada e não afirma que ela foi aplicada.

### Solução de problemas do LibreOffice

| Problema | Causa e correção |
| --- | --- |
| `unknown doc_id` | Um processo mais antigo do CairnMark não manteve a sessão MCP Custom. O CairnMark é reiniciado após a atualização e o prompt completo é repetido. |
| Nenhum cartão de documento | `lo_save` não foi concluído, o caminho retornado está fora de `Generated-documents` ou o arquivo foi movido ou excluído. |
| Nome de arquivo com carimbo de data e hora | Esperado quando o destino solicitado já existe. |
| Conflito de porta ou de perfil | Outra integração usa o mesmo perfil do LibreOffice. O iniciador do CairnMark usa seu próprio canal sem nome (named pipe) e o diretório `lo-profile-custom`. |
| LibreOffice instalado fora de `C:\Program Files\LibreOffice` | O `program/python.exe` real é o comando do serviço Custom, e o padrão `LO_MCP_SOFFICE` em `mcp_tools/libreoffice_server.py` é atualizado quando necessário. |

---

## 6. Solução geral de problemas

| Problema | Causa e correção |
| --- | --- |
| O serviço é rejeitado por **Add tool** | O caminho do comando deve ser absoluto. **Args** deve ser uma matriz JSON válida de strings, e não uma matriz do PowerShell nem uma linha de comando simples. Os caminhos JSON usam barras normais ou barras invertidas escapadas. Os comandos `Test-Path` verificam o executável e o ponto de entrada do servidor. Uma inicialização lenta do LibreOffice exige um timeout mais longo. |
| O serviço está online, mas o modelo não o usa | O uso global de ferramentas, a chave do serviço pai Custom e a chave individual da subferramenta devem estar todos ativados. **Refresh** se aplica após a instalação de uma versão diferente do pacote ou a alteração das ferramentas expostas. O prompt de teste nomeia a ferramenta explicitamente. |
| Texto bruto de chamada de ferramenta aparece na resposta do assistente | O modelo precisa de suporte confiável a chamadas de ferramentas. O CairnMark recupera modelos de chamada bruta compatíveis do llama.cpp, incluindo texto multilinha do Writer. A execução ainda é interrompida no limite de rodadas, de chamadas totais ou de falhas configurado. |
| Um chat salvo ou importado não tem download | Os cartões de documentos são reconstruídos a partir de resultados de salvamento verificados do LibreOffice. O arquivo referenciado deve existir em `Generated-documents`. O registro da conversa não é um backup do documento. |

Quanto à chave global, à política de execução, aos estados dos serviços e ao comportamento de atualização, consulte **[Tratamento de ferramentas MCP](./mcp-tools.md)**. O SearXNG possui seu próprio **[guia de configuração local do SearXNG](./tool-setup.md)**.