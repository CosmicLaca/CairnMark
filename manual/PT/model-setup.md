# Configuração do provedor de modelos

---

| <a href="../model-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/model-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/model-setup.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/model-setup.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/model-setup.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="./model-setup.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="34"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/model-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Um workspace de provedores abrange servidores locais, APIs hospedadas e endpoints personalizados compatíveis com OpenAI. Um modelo fica disponível nas páginas de chat e de benchmark quando seu provedor está acessível e tanto o provedor quanto o modelo estão ativados.

<img src="../setup/setup-models.jpg" width="82%" alt="Página de configuração do provedor de modelos">

---

## Tipos de provedor compatíveis

| Tipo | Provedores | Comportamento de descoberta |
| --- | --- | --- |
| Local multimodelo | llama.cpp | Lê o catálogo ativo e salva as chaves individuais de cada modelo |
| Local com um único modelo | vLLM | Salva o endpoint e lê ativamente o modelo atualmente carregado |
| APIs hospedadas | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Lê o catálogo do provedor com uma chave de API e salva as chaves dos modelos. Provedores selecionados podem usar uma CLI instalada em vez disso |
| Personalizado | Qualquer endpoint local compatível | Lê um catálogo de modelos compatível com OpenAI |

O seletor **Model providers** filtra os cartões de configuração. O filtro selecionado é salvo imediatamente e restaurado na próxima visita. **Show all providers** limpa o filtro. **Add custom provider** abre o diálogo de provedor personalizado e mantém o filtro inalterado.

### Marcador de estado do provedor

O círculo numerado em cada filtro de provedor resume o estado do provedor. O próprio botão do filtro permanece inalterado.

<img src="../setup/setup-models-top.jpg" width="95%" alt="Página de configuração do provedor de modelos">

| Estado do provedor | Círculo numerado |
| --- | --- |
| Offline | Aparência inativa |
| Online, provedor desligado | Centro inativo com uma fina borda amarela |
| Online, provedor ligado | Aparência ativa preenchida de amarelo |

O marcador mostra a acessibilidade do provedor e a chave ligar/desligar no nível do provedor. As chaves dos modelos são independentes e são gerenciadas dentro da configuração do provedor.

---

| Configuração de provedor conhecido | Configuração personalizada | Provedor personalizado |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="../setup/setup-models-01.jpg" height="300px" alt="Workspace de configuração de modelos"> | <img src="../setup/setup-models-02.jpg" height="300px" alt="Workspace de configuração de modelos"> | <img src="../setup/setup-models-03.jpg" height="300px" alt="Workspace de configuração de modelos"> |

---

## Conectar um provedor

A sequência de configuração em **Setup models**:

1. Um provedor é escolhido e **Open setup** abre seu diálogo.
2. O endereço e a porta locais, ou a chave de API do provedor hospedado, são inseridos.
3. **Read Models** carrega o catálogo.
4. As entradas do catálogo a serem mantidas são ativadas.
5. **Save Configuration** armazena a configuração.
6. O provedor é ligado depois que seu status informar online.

Novas configurações de provedor começam desativadas. Um provedor ativado que se torna inacessível é desligado automaticamente, de modo que um modelo indisponível não possa permanecer ativo.

<img src="../setup/setup-models-04.jpg" width="600px" alt="Workspace de configuração de modelos">

### Usar uma CLI de provedor instalada

OpenAI, Anthropic, Google Gemini, OpenCode e Grok podem ser executados por meio de seus clientes de linha de comando instalados localmente. O CairnMark, então, não envia solicitações diretas de API. Os comandos são `codex`, `claude`, `gemini`, `opencode` e `grok`, respectivamente.

A CLI é instalada, autenticada e configurada fora do CairnMark. No diálogo **Configure provider**, a chave **Via CLI** na área **Read Models** ativa o transporte por CLI. **Read Models** lista as entradas de modelo fornecidas pela CLI, **Save Configuration** as armazena e o provedor é ativado como de costume.

A chave mostra **CLI installed** quando o executável é encontrado. Caso contrário, permanece desativada e mostra **CLI not installed**. A disponibilidade da CLI também determina se um provedor CLI salvo pode informar online e ser ativado.

<img src="../setup/provider-cli.jpg" width="600px" alt="Workspace de configuração de modelos">

Com **Via CLI** ativado:

- A entrada de chave de API é ignorada. A CLI usa sua própria autenticação e configuração. Uma chave de API do CairnMark salva anteriormente é mantida para uso posterior em API direta e não é transmitida ao processo da CLI.
- **Read Models** lê do cliente instalado. Codex, Claude e Gemini usam o modelo encontrado em sua configuração local, ou mostram **Client-configured default** quando nenhum modelo explícito é encontrado. OpenCode e Grok podem retornar suas listas de modelos CLI disponíveis.
- As entradas retornadas usam as chaves de modelo normais. **Client-configured default** representa uma escolha de modelo gerenciada inteiramente pelo cliente do provedor.
- Os seletores de modelo indicam o transporte, por exemplo `OpenCode.CLI::model-name` ou `OpenAI.CLI::Client-configured default`.
- O chat, a criação de benchmarks, as execuções de benchmark e a avaliação baseada em modelos usam o transporte por CLI sempre que o provedor selecionado estiver salvo no modo CLI.

O modo de chave de API direta retorna com **Via CLI** desativado, uma nova leitura do catálogo e um salvamento. Os dois transportes compartilham um único estado ligar/desligar no nível do provedor. O transporte salvo determina qual catálogo e qual caminho de execução são usados.

O modo CLI oferece suporte apenas a solicitações de texto. Os anexos do CairnMark e as chamadas de ferramentas MCP do CairnMark não estão disponíveis por meio dos adaptadores CLI.

### Exemplos de endpoints locais

Valores locais típicos:

- llama.cpp: `http://127.0.0.1` e porta `8080`
- vLLM: `http://127.0.0.1` e porta `8001`
- um servidor OpenAI-compatível em desktop: o host e a porta exibidos, geralmente `http://127.0.0.1:1234`

Valem os valores informados pelo servidor em execução. O CairnMark em si permanece vinculado ao localhost ao contatar outro endpoint local.

---

## Adicionar um provedor personalizado

**Add custom provider** serve a aplicações locais que expõem um catálogo de modelos compatível com OpenAI e uma API de chat-completions. O diálogo recebe:

1. Um nome de exibição exclusivo.
2. O endereço e a porta do servidor.
3. Uma chave de API, somente quando o servidor local exigir uma.

A leitura do catálogo, a seleção dos modelos e o salvamento concluem a configuração.

---

## Tratamento da chave de API

As chaves de provedores hospedados são criptografadas antes de serem armazenadas localmente. A chave de criptografia é armazenada separadamente em `.secret/encryption.key`. As chaves salvas não são devolvidas ao navegador.

`instance/` e `.secret/` são copiadas de reserva juntas. Restaurar apenas os bancos de dados torna as credenciais criptografadas ilegíveis.

---

## Parâmetros do modelo

Modelos locais de llama.cpp e vLLM podem expor parâmetros de amostragem padrão. O CairnMark os armazena em cache por `provider::model`. Abrir o modal de parâmetros posteriormente lê o cache.

Excluir a linha em cache de um modelo local faz com que a próxima abertura do modal busque novos padrões. Parâmetros adicionais do modal valem apenas para a sessão. **Save setup** armazena somente os principais campos de chat descritos no **[guia de chat](chat.md)**.

---

## Configuração e recursos do modelo

Cada linha de modelo em uma configuração de provedor possui um botão **Model setup**. Ele abre o modal **Model settings**, no qual o tamanho de contexto e os marcadores de recursos são definidos quando o provedor não os informa por meio de uma API (provedores hospedados).

<img src="../setup/model-setup.jpg" width="400px" alt="Workspace de configuração de modelos">

- **n_ctx**: tamanho do contexto em tokens. Para llama.cpp, segue o modo inicial detectado (`n_ctx`, `fit_off` ou `fit_on`). Para provedores hospedados, é armazenado sob o nível de API selecionado (padrão `Free`).
- **Modalities**: suporte a entrada de visão, vídeo e áudio. Os valores salvos controlam os botões de upload de mídia no chat.
- **Chat template capabilities**: marcadores de suporte a tool-call e a ferramentas. Os valores salvos controlam o indicador de recursos de ferramentas e o ícone de ferramenta nos seletores de modelo.
- **API tier**: somente provedores hospedados. O nível corresponde à chave de acesso, e o tamanho do contexto é salvo por nível. A linha de status do chat mostra `API::<tier>` (por exemplo, `API::Plus`).

Padrões: `4096` tokens para `n_ctx`, todas as chaves de modalidades e ferramentas desativadas, nível `Free`. Os dados de recursos salvos também aparecem como ícones ao lado dos nomes dos modelos na lista de configuração e nos menus suspensos dos seletores de modelo em toda a aplicação.

---

## Filtro de provedor no seletor de modelos

Os menus suspensos dos seletores de modelo nas páginas de chat, de criação de benchmark e de execução de benchmark incluem um filtro compacto de provedores acima da lista.

<img src="../chat/model-filter.jpg" width="400px" alt="Workspace de configuração de modelos">

- **All** está sempre disponível e mostra todos os modelos ativos.
- Outros botões aparecem somente para provedores que estão online e ativados.
- Um botão de provedor limita o menu suspenso aos modelos desse provedor.
- Cada página lembra seu próprio filtro e o restaura quando reaberta.

## Solução de problemas

| Problema | Causa e solução |
| --- | --- |
| Um provedor não pode ser ativado | Verifique se a configuração está salva, bem como o endereço, a porta, o tipo de chave de API, as permissões da conta e a disponibilidade do provedor. Leia o catálogo novamente após alterar as credenciais. Para vLLM, o servidor precisa de um modelo carregado. |
| Um modelo está ausente das páginas de chat ou de benchmark | O provedor deve estar online e ativado, e a chave do modelo deve estar ativada. A configuração deve ser salva após alterar as chaves dos modelos. Para um provedor local com um único modelo, a página precisa ser recarregada depois que o servidor alterar seu modelo. |
| Uma solicitação de catálogo hospedado falha | Os erros do provedor são resumidos sem expor segredos. A chave deve pertencer ao provedor selecionado. Uma chave da Groq, por exemplo, não funciona como chave da xAI Grok. Quando a chave é aceita, mas o acesso ao catálogo é negado, valem a faturamento e as permissões de uso no painel do provedor. |
| Um provedor CLI não consegue ler modelos ou executar uma solicitação | Verifique se a CLI está no `PATH` e se o diálogo de configuração mostra **CLI installed**. Execute o cliente do provedor diretamente para confirmar que ele está autenticado e conclui uma solicitação com sua configuração atual. Reabra a configuração do provedor, execute **Read Models** e salve o catálogo CLI atualizado. **Client-configured default** é alterado na configuração da CLI do provedor. **Via CLI** desativado com uma configuração de chave de API salva restaura o acesso direto à API. |