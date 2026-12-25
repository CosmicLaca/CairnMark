# Tratamento de ferramentas MCP

---

| <a href="../mcp-tools.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/mcp-tools.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="./mcp-tools.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="34"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Ferramentas MCP ativadas podem ser disponibilizadas a modelos de chat compatíveis. O acesso a ferramentas fica desativado na primeira execução. Três níveis de interruptor controlam isso: o interruptor global, o interruptor do serviço principal e os interruptores individuais de subferramentas.

---

| Configuração da ferramenta principal                                                                      | Configuração da ferramenta                                                                          | Configuração do endpoint                                                                        |
|---------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| <img src="../tools/tool-setting-01.jpg" height="300px" alt="Configuração da ferramenta MCP"> | <img src="../tools/tool-setting-02.jpg" height="300px" alt="Configuração da ferramenta MCP"> | <img src="../tools/tool-setting-03.jpg" height="300px" alt="Configuração da ferramenta MCP"> |
 
---

## Fontes de conexão

| Fonte | Propriedade | Descoberta |
| --- | --- | --- |
| llama.cpp | O servidor llama.cpp ativo | O servidor inicia com a própria configuração MCP |
| Custom | CairnMark | As declarações são armazenadas em `services/mcp.json` (stdio ou HTTP streamable) |

Um serviço pode existir por meio das duas fontes. Nomes qualificados como `llama::searxng` e `custom::searxng` mantêm suas configurações salvas separadas.

---

## Primeira configuração

O botão de ferramenta em Home abre **MCP settings**. A primeira configuração é executada da seguinte forma:

1. Sem uma configuração Custom, uma nova é criada, ou declarações MCP utilizáveis são importadas do OpenCode.
2. Um serviço acessível é expandido.
3. Seu interruptor principal e apenas as subferramentas necessárias são ativados.
4. Os campos de configuração específicos do serviço são preenchidos.
5. **Save** armazena a configuração.
6. Um clique com o botão direito no botão de ferramenta ativa o uso global de ferramentas, seguido de outro salvamento.

<img src="../tools/first-mcp.jpg" height="400px" alt="Configuração da ferramenta MCP">

A importação do OpenCode é oferecida apenas na primeira configuração e nunca é executada automaticamente. Declarações de conexão privadas permanecem em `services/mcp.json`.

---

## Formulários de configuração específicos do serviço

Alguns serviços fornecem um formulário de configuração. Tipos de campo compatíveis: texto, senha, inteiro, lista, interruptor booleano e endpoint. Existem formulários para SearXNG, PostgreSQL, ComfyUI, Wikipedia, `yfmcp` e `yahoo-finance-mcp-server`.

Campos de senha são armazenados criptografados. Os valores são usados apenas para chamadas de serviço e não são devolvidos ao navegador.

---

## Salvar, verificação de status e atualização

- **Save** armazena as configurações e os estados dos interruptores dos serviços que estavam acessíveis durante a sessão atual do modal.
- **Status check** repete as verificações de acessibilidade. As definições de ferramentas em cache e os interruptores salvos permanecem inalterados.
- **Refresh** redescobre as subferramentas Custom e substitui as definições em cache desse serviço.
- **Cancel** fecha o modal sem salvar os campos editados.

<img src="../tools/tool-setup.jpg" height="400px" alt="Configuração global da ferramenta MCP">

**Status check** serve para problemas de disponibilidade. **Refresh** se aplica depois que um serviço adiciona, remove ou renomeia ferramentas.

---

## Status global da ferramenta e política de execução

Um clique com o botão direito no ícone de ferramenta abaixo do campo de entrada do chat abre **Tool status**. As configurações se aplicam a todas as fontes MCP e são salvas com **Save**:

| Configuração | Padrão | Finalidade |
| --- | ---: | --- |
| Enable/Disable tools | Off | Pausa ou permite todos os serviços de ferramentas salvos sem alterar seus interruptores individuais |
| Automatic tool scope | Off | Ativa o escopo rápido da página Home para escolher as ferramentas exatas disponibilizadas ao modelo |
| Maximum tool-call rounds | 15 | Limita as rodadas de continuação modelo-para-ferramenta por resposta; intervalo de 1 a 20 |
| Maximum total tool calls | 30 | Limita todas as chamadas em uma resposta, incluindo chamadas paralelas; intervalo de 1 a 100 |
| Stop after consecutive failures | 2 | Encerra a execução da ferramenta após falhas repetidas; intervalo de 1 a 10 |
| Maximum result characters | 20.000 | Trunca cada resultado de ferramenta antes de ele retornar ao modelo; intervalo de 1.000 a 500.000 |
| Tool-use policy | Automatic | Controla quando as definições ativadas são enviadas ao modelo |
| Add tool guidance to system prompt | On | Acrescenta instruções somente de tempo de execução e os nomes das ferramentas ativadas |
| Tool guidance template | Built in | Personaliza a orientação de tempo de execução; `{tools}` recebe a lista do escopo rápido ou a lista completa de ferramentas qualificadas |
| Capture webpage preview | On | Cria capturas de tela de hover para links comuns de páginas públicas nas respostas do assistente |
| Webpage preview timeout | 2 segundos | Limita cada captura de página; intervalo de 1 a 30 segundos |

<img src="../tools/tool-global.jpg" height="550px" alt="Configuração global da ferramenta MCP">

O interruptor global deixa as escolhas de serviço e de subferramenta inalteradas. Off as pausa. On restaura o conjunto selecionado anteriormente.

### Escopo rápido de ferramentas

As definições de ferramentas consomem o contexto de entrada e são enviadas novamente em cada rodada de continuação do modelo. Com muitos serviços ativados, os schemas podem usar muito mais tokens de entrada do que o prompt do usuário.

**Automatic tool scope** acrescenta uma seta de configuração rápida ao lado do ícone de ferramenta em Home. O acordeão horizontal lista todos os serviços principais ativados. Um LED vermelho marca um serviço com pelo menos uma subferramenta selecionada; um LED cinza, um serviço sem nenhuma. Um clique no nome de um serviço abre seu menu de subferramentas. Um clique em uma subferramenta alterna-a entre vermelho e cinza.

Um serviço com mais de quatro subferramentas mostra um interruptor **All sub-tools** na primeira linha do menu suspenso. On seleciona todas as subferramentas listadas; off as limpa. Serviços com quatro ou menos subferramentas omitem o interruptor.

O escopo rápido é uma lista de permissões de solicitação sobreposta a **MCP settings**:

<img src="../tools/tool-autoscope.jpg" width="95%" alt="Configuração global da ferramenta MCP">

- Ele nunca ativa um serviço ou uma subferramenta que esteja desativada em MCP settings.
- Um serviço principal fica cinza automaticamente quando todas as suas subferramentas estão desativadas.
- Com todas as subferramentas do escopo rápido desativadas, o ícone da ferramenta principal se torna inativo e nenhuma definição de ferramenta é enviada.
- Alterar um LED edita apenas o estado atual do navegador.
- **Send** salva o escopo rápido atual. Ao recarregar Home, a mesma seleção é restaurada.

Com Automatic tool scope ativado, `{tools}` no modelo de orientação recebe somente os nomes selecionados, sem o provedor:

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

Essa orientação é acrescentada ao prompt de sistema de saída, e apenas as ferramentas cujos nomes `Service: tool` aparecem na lista gerada são disponibilizadas. A redação do prompt do usuário não tem papel na seleção de ferramentas. Os schemas visíveis pelo modelo e a orientação de sistema, portanto, correspondem ao acordeão.

<img src="../tools/auto-scope.jpg" width="95%" alt="Configuração global da ferramenta MCP">

Com **Automatic tool scope** desativado, o acordeão fica oculto e o conjunto completo de ferramentas ativadas permanece ativo. `{tools}` mantém então as identidades qualificadas, como `custom::Time::get_current_time`.

Políticas de uso de ferramentas:

- **Automatic:** o modelo escolhe as ferramentas ativadas quando for útil.
- **Ask before each response:** um prompt solicita permissão antes de as ferramentas ativadas serem enviadas com a solicitação.
- **Manual only:** as ferramentas são disponibilizadas somente quando a mensagem do usuário começa com `/tool` ou `/tools`.

A orientação de ferramentas é acrescentada apenas no momento da solicitação. O prompt de sistema visível e salvo permanece inalterado. Um modelo personalizado sem `{tools}` recebe a lista de ferramentas visível pela solicitação acrescentada automaticamente.

---

## Execução de ferramentas

Com os três níveis de interruptor ativados, as definições ativadas são enviadas ao modelo, reduzidas por **Automatic tool scope** quando ativo. O modelo seleciona uma ferramenta visível, o CairnMark a valida e a executa, acrescenta o resultado à transcrição do modelo e solicita ao modelo que continue. Ferramentas de mesmo nome vindas de fontes diferentes permanecem distintas.

A execução é interrompida no limite de rodadas, de chamadas totais ou de falhas consecutivas configurado. O CairnMark remove então as definições de ferramentas e solicita uma resposta final. Durante a execução, a bolha de carregamento mostra `provider::tool call... [n]`. Depois do trabalho da ferramenta, ela retorna ao estado normal de raciocínio.

Uma bolha de assistente concluída mostra um ícone de ferramenta ao lado de **Show API request body** quando pelo menos uma ferramenta foi chamada. A dica de ferramenta lista cada identidade distinta `provider::tool` usada pela resposta. O marcador é armazenado com o histórico ativo, os chats salvos e as conversas exportadas.

Serviços Custom stdio permanecem conectados durante todo o loop de ferramentas do assistente. Servidores com estado, como o LibreOffice, podem portanto criar um documento, reutilizar seu ID de documento entre as chamadas de edição, salvá-lo e fechá-lo antes de o processo MCP ser encerrado.

Um salvamento bem-sucedido do LibreOffice dentro de `Generated-documents` gera um cartão de documento com uma ação de download. O cartão é restaurado ao carregar o histórico ativo, retomar uma conversa salva ou importar um chat, desde que o arquivo exista localmente. Um destino de salvamento já existente recebe um nome de arquivo com marca temporal e não é sobrescrito.

---

## SearXNG

A instalação local do SearXNG, a configuração de mecanismos, verificações diretas da API, exemplos de pesquisa de imagens, áudio e vídeo e a solução de problemas são descritos no **[Guia de configuração da ferramenta MCP e do SearXNG local](./tool-setup.md)**.

## Exemplos de ferramentas Custom

- **[Exemplos de ferramentas MCP Custom](./mcp-tools-examples.md)**: instalação, valores de formulário, prompts de teste, tratamento da saída e solução de problemas para os exemplos incluídos Weather e Stock, AntV Chart e LibreOffice.
- **[Exemplos MCP de Wikipedia e Yahoo Finance](./mcp-tools-examples-2.md)**: Wikipedia local da aplicação e duas alternativas do Yahoo Finance sem chave, com instalação do PowerShell, padrões controlados pelo schema, prompts de teste e instruções de atualização.
- **[Instalação e configuração do MCP LanguageTool](./mcp-tools-examples-languagetool.md)**: verificações locais de ortografia, gramática, pontuação e estilo por meio de um servidor LanguageTool existente.

---

| Pesquisar emissora de rádio (player no resultado)                             | Pesquisar informações atuais                                               |
|-----------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| <img src="../tools/tool-example-01.jpg" height="400px" alt="Exemplo de ferramenta MCP"> | <img src="../tools/tool-example-02.jpg" height="400px" alt="Exemplo de ferramenta MCP"> |


| Ler conteúdo do dispositivo local e da web                                    | Resumir informações por pesquisa na web                                            |
|-----------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| <img src="../tools/tool-example-03.jpg" height="400px" alt="Exemplo de ferramenta MCP"> | <img src="../tools/tool-example-04.jpg" height="400px" alt="Exemplo de ferramenta MCP"> |

## Solução de problemas

| Problema | Causa e correção |
| --- | --- |
| O botão de ferramenta está ausente | O modelo ativo não informa a capacidade de chamada de ferramentas em seus parâmetros de modelo salvos. Reabrir o modal de parâmetros locais atualiza as capacidades. Alternativamente, um modelo com essa capacidade é selecionado. |
| Um serviço está off-line | Comando, argumentos, URL e tempo limite são verificados em `services/mcp.json`. Para um schema de endpoint, **Test access** verifica valores não salvos. Para ferramentas llama.cpp, o servidor deve ter sido iniciado com a configuração MCP pretendida. **Status check** é executado após a correção do endpoint. |
| Uma ferramenta é visível, mas nunca é chamada | Os interruptores global, de serviço e de subferramenta devem todos estar ativados. Uma solicitação explícita para usar a ferramenta, combinada com a exigência de devolver URLs de origem ou fatos derivados da ferramenta em vez de exemplos simulados, torna a chamada mais provável. |