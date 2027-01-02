# Fluxo de trabalho de benchmark

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/benchmarks.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/benchmarks.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/benchmarks.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/benchmarks.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./benchmarks.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/benchmarks.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/benchmarks.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/benchmarks.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/benchmarks.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Os conjuntos de perguntas de benchmark são armazenados como arquivos JSON simples pertencentes ao usuário. O fluxo de trabalho abrange a criação de um conjunto, a navegação e a edição dele, a execução em relação a modelos, a pontuação das respostas registradas e a comparação dos resultados.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Navegador e visualização prévia de benchmark">

<hr>

## Conteúdo

1. [Visão geral](#1-overview)
2. [Criar um benchmark](#2-create-a-benchmark)
3. [Navegar e editar arquivos](#3-browse-and-edit-files)
4. [Executar um benchmark](#4-run-a-benchmark)
5. [Revisão automática (opcional)](#5-auto-review-optional)
6. [Avaliar um benchmark](#6-evaluate-a-benchmark)
7. [Exibir resultados](#7-show-results)
8. [Formato do arquivo](#8-file-format)
9. [Limites atuais](#9-current-limits)
10. [Solução de problemas](#10-troubleshooting)

**Localização rápida**

| Tópico | Seção |
| --- | --- |
| Termos e tipos de resposta | [1.3](#13-key-terms) |
| Gerar um conjunto de perguntas | [2.1](#21-steps) |
| Alterar uma resposta esperada ou uma configuração de item | [3.3](#33-edit-an-item) |
| Executar um arquivo em relação a um modelo | [4.1](#41-steps) |
| Verificação de um item por modelo | [5](#5-auto-review-optional) |
| Pontuar as respostas registradas | [6.1](#61-steps) |
| Método de pontuação por resposta | [6.2](#62-how-each-answer-is-scored) |
| Marcações "Needs review" | [6.3](#63-scores-and-review-marks) |
| Comparar modelos em gráficos ou tabelas | [7](#7-show-results) |
| Efeito de execuções e avaliações repetidas | [1.5](#15-reruns-and-locks) |
| Arquivos ausentes | [10](#10-troubleshooting) |

---

## 1. Visão geral

### 1.1 O processo em resumo

| Etapa | Página | Resultado |
| --- | --- | --- |
| 1. Criar | **Create benchmark JSON** | Um novo arquivo `.json` |
| 2. Navegar e editar | **Run benchmark** | Visualização prévia, detalhes do arquivo, configurações de item editadas |
| 3. Executar | **Run benchmark** | Respostas do modelo e tempos de resposta salvos no arquivo |
| 4. Revisar (opcional) | **Run benchmark**, cabeçalho do item | Correções propostas para um item |
| 5. Avaliar | **Evaluate benchmark** | Pontuações adicionadas às respostas registradas |
| 6. Exibir | **Show benchmarks** | Gráficos, tabelas e exportações |

### 1.2 Pré-requisitos

- Um provedor está configurado e pelo menos um modelo está ativado em **Setup models**. Criar, executar, revisar e avaliar exigem, cada um, um modelo ativado.
- Para pontuar respostas `open` detalhadas com pontos-chave, é necessário o modelo de embedding local `Qwen3-Embedding-0.6B` ([6.2](#62-how-each-answer-is-scored)).

### 1.3 Termos principais

| Termo | Significado |
| --- | --- |
| **Item** | Uma pergunta com sua resposta de referência e suas configurações, dentro de um tópico. |
| **Reference answer** | A resposta correta validada (o campo `response`). Ela nunca é enviada ao modelo avaliado pelo benchmark. |
| **Accepted answers** | Outras formas corretas de escrever a mesma resposta, como `x = 10` para `10`. |
| **Answer type** | `exact`: um valor ou nome correto. `numeric`: um número que pode ser arredondado dentro de uma tolerância. `open`: uma explicação com muitas formulações válidas. `code`: uma implementação de código-fonte cuja sintaxe e comportamento são verificados. |
| **Numeric tolerance** | O desvio permitido de uma resposta numérica, como fração (`0.01` significa 1%). Vazio significa sem tolerância. |
| **Key points** | Declarações curtas que uma boa resposta `open` deve conter. Elas medem quanto do conteúdo esperado uma resposta abrange. |
| **Score** | Um número inteiro de `0` a `100` adicionado a uma resposta do modelo pela avaliação. |
| **Needs review** | Uma pontuação incerta. Ela permanece utilizável e traz uma marcação para inspeção manual ([6.3](#63-scores-and-review-marks)). |

### 1.4 Onde os arquivos são mantidos

| Local | Conteúdo |
| --- | --- |
| `Benchmark-prompts/` | Arquivos `.json` de benchmark. Somente esta pasta é lida, não suas subpastas. |
| `Benchmark-prompts/logs/` | Logs opcionais de criação, execuções e avaliações. |
| `System-prompts/` | Modelos de prompt editáveis: `create_benchmark-SYSTEM.md` e `create_benchmark-USER.md`, `review_system.md` e `review_user.md`, `evaluate_benchmark-SYSTEM.md` e `evaluate_benchmark-USER.md`. |

### 1.5 Reexecuções e bloqueios

| Ação | O que acontece |
| --- | --- |
| Executar um arquivo novamente | Novas respostas são adicionadas. As respostas anteriores permanecem. |
| Avaliar novamente | Somente as respostas sem `score` são pontuadas. As pontuações existentes são mantidas, inclusive uma vazia. |
| Interromper uma avaliação | As pontuações já gravadas permanecem. Uma avaliação posterior continua com as respostas restantes. |
| Fazer a revisão automática de um item | Indisponível quando qualquer resposta do item tem uma pontuação ou o item foi aprovado na revisão. |
| Aplicar uma revisão | Salva o status de revisão. As alterações de campo propostas permanecem apenas na visualização até que o **Save** do item as grave. |
| Avaliar o mesmo arquivo novamente | O log de avaliação anterior desse arquivo é substituído. |

---

## 2. Criar um benchmark

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Página Create benchmark">

### 2.1 Etapas

A página de criação recebe as seguintes entradas, nesta ordem:

1. Uma categoria existente ou uma nova.
2. Dificuldade: Easy, Normal ou Hard.
3. Um modelo ativado.
4. Os tipos de resposta permitidos e se as respostas `open` detalhadas podem usar pontos-chave.
5. Um ou mais tópicos, cada um com o número de pares pergunta-resposta.
6. Os prompts de sistema e de usuário. As edições se aplicam somente à criação atual.
7. A barra lateral **Benchmark setup** ([2.2](#22-settings)).
8. A geração do arquivo.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Página Create benchmark">

O progresso acompanha os tópicos enquanto o modelo escreve. **Abort** no aviso de progresso interrompe a criação. O novo arquivo é salvo em `Benchmark-prompts/` junto com sua categoria, dificuldade, prompt de geração e modelo.

### 2.2 Configurações

A barra lateral **Benchmark setup** à direita aplica-se somente à criação de benchmark, não ao Chat nem ao Run benchmark.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Página Create benchmark">

| Configuração | Efeito |
| --- | --- |
| **Desired answer type** | Qualquer combinação de `open`, `exact`, `numeric` e `code`, com pelo menos uma selecionada. Os tipos escolhidos são distribuídos uniformemente pelo arquivo. Uma referência que seja código-fonte é sempre salva como `code`. Todos os quatro estão ativados no início de cada visita. |
| **Allow detailed, long answers** | Disponível com `open`. Ativado: os itens open podem incluir pontos-chave. Desativado: os itens open não têm pontos-chave. Começa ativado. |
| **Generation parameters** | Temperature, Top P, Top K e Min P. Cada tentativa usa uma nova semente aleatória. |
| **More variants** | Ativado: cada tentativa sorteia Temperature, Top P, Top K e Min P aleatoriamente dentro de intervalos ([abaixo](#random-parameter-ranges)). Desativado: os valores inseridos são usados exatamente. |
| **Similarity cutoff** | De `0.1` a `1.0`, padrão `0.8`. Um novo item muito semelhante a um item anterior do mesmo tópico é gerado novamente. Valores mais baixos são mais rigorosos. Se três tentativas permanecerem acima do limite, o candidato menos semelhante é mantido e a geração continua. |
| **Set more parameters** | Abre a caixa de diálogo *Additional model parameters*. **Set** adiciona seus valores às solicitações de criação. **Unset** os remove. |
| **Use LoRA** (llama.cpp) | Aparece quando o modelo selecionado tem configurações de LoRA salvas. Ativado: as escalas salvas são usadas. Desativado: os adaptadores permanecem carregados com escala `0`. |
| **Quick tool setting** | Seleciona as ferramentas que o modelo pode usar durante a geração. Somente ferramentas ativadas em todo o sistema são listadas. Um serviço pode ser selecionado como um todo ou por ferramenta. Começa desativado. |
| **Create log** | Grava cada tentativa de solicitação, resposta e candidato rejeitado em `Benchmark-prompts/logs/`, agrupados por tópico principal. Uma criação interrompida deixa seu log. |
| **Save setup** | Armazena os parâmetros de geração, More variants e seus intervalos, Similarity cutoff e a escolha de Create log para a próxima visita. |

O modelo, as ferramentas e a escolha de LoRA selecionados são memorizados na criação.

#### Intervalos de parâmetros aleatórios

A roda de configurações ao lado de **More variants** abre o editor de intervalos.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Página Create benchmark">

- Padrões: Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Limites: Temperature `0–2`, Top P e Min P `0–1`, Top K `0–200`. Cada valor mínimo não pode exceder seu máximo.
- **Save** no editor aplica os intervalos somente à página atual. **Save setup** os mantém para a próxima visita. **Cancel** descarta as edições.

### 2.3 Como funciona a geração

- Cada item é uma solicitação independente ao modelo. Somente os prompts são enviados, sem histórico de conversa.
- Cada item gerado é verificado antes de ser salvo. Ele exige uma pergunta e uma resposta de referência. Os campos de lista devem conter texto. Itens numéricos exigem uma tolerância de `0.001` a `0.05`; os demais, nenhuma. Itens inválidos são gerados novamente (até quatro tentativas) e substituídos, de modo que o número de pares solicitado é mantido.
- Respostas aceitas duplicadas e vazias são removidas. As referências de código são salvas como código simples, sem cercas Markdown. Tarefas de código numéricas devem conter um valor de entrada real.
- As ferramentas são usadas somente quando selecionadas em **Quick tool setting** e permitidas pela política global de ferramentas.

---

## 3. Navegar e editar arquivos

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Navegador e visualização prévia de benchmark">

### 3.1 Navegar e visualizar

A página **Run benchmark** lista os arquivos `.json` em `Benchmark-prompts/`. Seus filtros de categoria e dificuldade usam os detalhes salvos em cada arquivo.

- Um cartão de arquivo mostra o provedor e o modelo que criaram o arquivo (`provider::model`).
- A dica de ferramenta exibida ao passar o cursor mostra a categoria, a dificuldade, as notas (quando disponíveis), cada tópico principal com sua contagem de itens e a contagem total de itens.
- **View benchmark** abre uma visualização prévia de tópicos, perguntas, respostas de referência e respostas registradas. Nenhuma execução de modelo é feita.

### 3.2 Editar os detalhes do arquivo

Ao selecionar um arquivo, é possível editar sua categoria, dificuldade, notas, prompt de geração e nome do modelo. Os nomes de categoria não diferenciam maiúsculas de minúsculas. Uma categoria criada antes de qualquer arquivo a utilizar é mantida.

### 3.3 Editar um item

Na visualização prévia, cada item mostra campos editáveis abaixo de sua pergunta e resposta de referência. Somente os valores são editáveis. A pergunta permanece inalterada.

| Campo | Editor |
| --- | --- |
| `answer_type` | Seleção entre `open`, `exact`, `numeric` ou `code` |
| `numeric_tolerance` | Um número, ou vazio |
| `accepted_answers` | Lista de linhas (adicionar e remover linhas) |
| `key_points` | Lista de linhas (adicionar e remover linhas) |

- **Save** grava as alterações do item atual no arquivo.
- **Reset** restaura os valores que o item tinha ao ser carregado.
- As edições não salvas são perdidas quando a visualização prévia é fechada ou recarregada.
- O editor de texto da resposta de referência salva imediatamente.

---

## 4. Executar um benchmark

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Página Run benchmark">

### 4.1 Etapas

A execução segue esta ordem:

1. Um arquivo é selecionado e **Create benchmark** é clicado. Apesar do rótulo, o botão abre a configuração de execução para o arquivo.
2. Um modelo é escolhido no painel **Create benchmark setup** à esquerda. Somente modelos ativados são listados.
3. O prompt de sistema é revisado.
4. A barra lateral **Benchmark setup** à direita é ajustada.
5. O registro em log é opcional.
6. **Run benchmark** inicia a execução.

O aviso de progresso acima da configuração mostra o item atual. **Abort** interrompe a execução.

**Create benchmark setup** (esquerda) contém o modelo e o prompt. **Benchmark setup** (direita) contém os parâmetros de geração e as opções que se aplicam somente às execuções.

### 4.2 Configurações de execução

- A barra lateral tem Temperature, Top P, Top K, Seed e Min P, com uma opção para sortear a semente aleatoriamente.
- **Save setup** armazena esses valores e a escolha de **Create log** para a próxima visita. Eles são separados das configurações do Chat e do Create benchmark.
- **Set more parameters** fornece parâmetros adicionais compatíveis para modelos que os necessitam. **Set** adiciona os valores da caixa de diálogo às solicitações de execução. **Unset** os remove.
- **Use LoRA** (llama.cpp) aparece quando o modelo selecionado tem configurações de LoRA salvas. Ativado: as escalas dos adaptadores salvos são usadas na execução. Desativado: os adaptadores permanecem inativos. A configuração é salva junto com a configuração da página.
- **Quick tool setting** seleciona quais ferramentas MCP ativadas globalmente o modelo pode usar durante a execução. Um serviço inteiro ou ferramentas individuais podem ser selecionados. A seleção é salva junto com a configuração da página.
- **Create log** ativado grava logs em `Benchmark-prompts/logs/`.

### 4.3 O que é enviado e salvo

- Cada solicitação envia somente a pergunta do item. A resposta de referência e todos os outros campos permanecem locais.
- A resposta do modelo, seu nome e o tempo de resposta são adicionados às respostas do item. Uma execução posterior adiciona mais respostas e nunca sobrescreve as anteriores.
- Todo o restante do conteúdo do arquivo é preservado.

---

## 5. Revisão automática (opcional)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Página Run benchmark">

A revisão automática verifica as perguntas de benchmark e os dados de referência antes da avaliação. Ela está disponível em **View benchmark**, dentro de um tópico expandido:

- **Auto review** no cabeçalho de um item verifica um par pergunta-resposta.
- **Auto review topic** no cabeçalho do tópico verifica todos os itens elegíveis do tópico.

Itens com `score` de resposta do modelo são bloqueados. Itens que passaram pela revisão são ignorados. Por isso, uma revisão posterior de tópico verifica somente itens não revisados e itens com uma alteração recomendada pendente.

### 5.1 Configurações

O botão em forma de roda abre **Auto review settings**.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Página Run benchmark">

| Configuração | Efeito |
| --- | --- |
| **Review model** | O modelo que realiza a revisão. |
| **Auto review system prompt** | Editável. **Reset to default** restaura o prompt original. |
| **Auto review user prompt** | Uma visualização editável, preenchida com o item (pergunta, outros campos, categoria, tópico, dificuldade). Ela não é salva. |
| **Set review generation parameters** | Parâmetros somente para revisões. |
| **Use LoRA** | Aparece somente quando o modelo de revisão tem configurações de LoRA salvas (veja [chat.md, seção 1.4](chat.md#14-lora-adapters-llamacpp)). Desativado por padrão. A dica de ferramenta do ícone lista os nomes e escalas salvos. O LoRA aplica-se somente se o modelo llama.cpp em execução o suportar. |

**Save settings** mantém o modelo de revisão, o prompt de sistema, os parâmetros e a escolha de LoRA. A revisão de item e a revisão de tópico compartilham essas configurações. A roda em qualquer um dos cabeçalhos abre a mesma configuração.

### 5.2 O resultado da revisão

A revisão automática abre **Check the review**.

1. **Abort** interrompe a revisão enquanto o modelo responde.
2. Uma revisão concluída mostra uma breve explicação e a alteração proposta como um diff com números de linha.
3. O ícone de solicitação mostra a solicitação que foi enviada. Ela não é salva.
4. **Edit**, **Save** e **Cancel** alteram a proposta somente dentro da caixa de diálogo.
5. **Apply** atualiza o item na visualização, incluindo a resposta de referência. Isso não grava o arquivo.
6. **Cancel** fecha a caixa de diálogo sem alterações.

Salvar exige duas etapas. Depois de **Apply**, o botão **Save** do item grava as alterações no arquivo ([3.3](#33-edit-an-item)).

- **Save** grava a proposta exibida e marca o item como aprovado.
- **Reset** descarta a proposta exibida e restaura os valores lidos por último do arquivo. A recomendação da revisão permanece.
- Fechar ou recarregar a visualização prévia descarta uma proposta que foi aplicada mas não salva.

Uma revisão com falha mostra o erro e desativa **Apply**. O botão de depuração (olho) mostra a resposta bruta.

### 5.3 Revisar um tópico completo

1. O acordeão do tópico é aberto, e sua roda de configurações altera a configuração de revisão compartilhada, se necessário.
2. **Auto review topic** inicia a revisão.
3. Cada resultado aparece na caixa de diálogo de revisão existente. A proposta é aplicada aos campos visíveis desse item, seguida de uma breve pausa antes do próximo item.
4. Um tópico concluído fecha a caixa de diálogo automaticamente. Os itens em vermelho permanecem na página para um **Save** ou **Reset** individual.

Durante a execução, a página e a barra lateral ficam bloqueadas. **Abort** interrompe os itens restantes e mantém a caixa de diálogo aberta para inspecionar o último resultado.

A revisão de tópico nunca salva campos de referência propostos. Ela registra apenas o status de revisão no JSON. Toda alteração de conteúdo proposta permanece uma edição não salva até o **Save** do item.

### 5.4 Luzes de status

| Luz | Significado | Ação necessária |
| --- | --- | --- |
| Cinza | O item não tem status de revisão. | Revisão do item ou do tópico. |
| Vermelho | O revisor recomenda uma alteração. | Inspecionar a proposta visível e depois **Save** ou **Reset** o item. |
| Verde | A revisão foi aprovada, ou a correção recomendada foi salva. | Nenhuma. |

---

## 6. Avaliar um benchmark

A página **Evaluate benchmark** adiciona pontuações às respostas registradas.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Página Run benchmark">

### 6.1 Etapas

A avaliação segue esta ordem:

1. Um arquivo é selecionado. A dica de ferramenta lista sua categoria, dificuldade, notas e contagens de itens.
2. **Evaluate benchmark** abre a configuração.
3. Um modelo de linguagem é escolhido para comparações por modelo de linguagem.
4. Um modelo de embedding local é escolhido quando o arquivo tem itens `open` em prosa curta com pontos-chave. O modelo requer uma calibração integrada. O modelo calibrado inicial é `Qwen3-Embedding-0.6B`.
5. Os prompts de sistema e de usuário são revisados em **Prompt customization**. As edições se aplicam às solicitações de avaliação.
6. **Evaluation setup** à direita (parâmetros de geração e **Create log**) é ajustado e, opcionalmente, salvo.
7. A avaliação é iniciada.

As configurações de avaliação são separadas das configurações do Chat, do Create benchmark e do Run benchmark. O aviso de progresso mostra o tópico, o item e a resposta atuais e oferece **Abort**.

A configuração do modelo de avaliação inclui os mesmos controles **Use LoRA** e **Quick tool setting** do Create benchmark: escalas de adaptadores LoRA salvas (llama.cpp, quando disponível) e uma seleção de ferramentas MCP ativadas globalmente. Essas escolhas são salvas com a Evaluation setup e aplicam-se somente a esta página.

### 6.2 Como cada resposta é pontuada

Cada resposta é pontuada por um método. O método depende do tipo de item, de seus pontos-chave e tolerância, de seu conteúdo e do comprimento da resposta. Respostas do mesmo item podem usar métodos diferentes.

| Item | Método de pontuação |
| --- | --- |
| `exact`, sem tolerância | **Comparação de texto:** correspondência normalizada e estruturada, correspondência de respostas curtas dentro de um texto mais longo e similaridade de texto |
| `exact` com tolerância, ou `numeric` | **Pontuação numérica** com unidades e tolerância (uma tolerância `numeric` vazia conta como zero) |
| `open`, resultado estruturado curto | **Comparação ordenada:** cada saída exigida recebe crédito proporcional, por exemplo `50` para uma de duas saídas |
| `open`, prosa curta com pontos-chave | **Comparação por embedding:** o modelo local mede o quanto os pontos-chave e as referências aceitáveis são cobertos |
| `open`, prosa longa | **Comparação por modelo de linguagem:** o modelo julga o significado em relação a todas as fontes de referência |
| `open`, tarefa de código | **Avaliação de código por modelo de linguagem:** sintaxe e comportamento solicitado |
| `code`, Python | **Verificação de sintaxe e depois modelo de linguagem:** Python inválido recebe `0`. O código válido é então julgado quanto ao comportamento solicitado |
| `code`, outras linguagens | **Avaliação de código por modelo de linguagem** sem a verificação de sintaxe |
| Qualquer outra combinação | Fica sem pontuação |

- Um sinal de divisão dentro de uma fórmula permanece parte da fórmula.
- A similaridade de texto ajuda com formulações e variantes de fórmulas. Ela não decide a correção numérica, porque uma resposta numericamente incorreta pode parecer semelhante como texto.
- Uma sintaxe Python válida não prova que o código funciona, de modo que uma verificação de sintaxe isolada não pode atribuir `100`.
- O código em cercas Markdown é lido de dentro das cercas. Um item `exact` cuja solicitação e referência exigem claramente código Python recebe a mesma verificação de sintaxe. Nenhum outro item é tratado como código.

**Comparação por embedding em detalhe**

- O modelo é executado no computador local. A avaliação não baixa nem executa nada remotamente.
- Cada ponto-chave e cada referência aceitável é comparado com a resposta. A categoria e a pergunta servem como contexto comum em ambos os lados.
- A cobertura dos pontos-chave, a similaridade com a melhor referência aceitável e a sobreposição de palavras são combinadas. Números, acrônimos ou nomes ausentes dos pontos-chave limitam a pontuação.
- Uma inversão por negação direta entre afirmações sobrepostas recebe `0`. Usos não relacionados de uma palavra de negação não invalidam a resposta.
- Sem suporte real a nenhum ponto-chave, a pontuação é `0` quando não há sobreposição de palavras e, no máximo, `40` (needs review) nos demais casos. Uma cobertura fraca ou conflitante mantém sua pontuação e é marcada como needs review.
- Cada modelo suportado tem sua própria calibração integrada. Modelos desconhecidos são rejeitados.
- Se o modelo não puder ser carregado ou executado, a pontuação recorre somente à sobreposição de palavras. Pontuações de `25` a `75` passam a exigir revisão.

### 6.3 Pontuações e marcações de revisão

**Pontuações**

- As pontuações são números inteiros de `0` a `100`. Uma correspondência exata normalmente dá `100`, uma divergência clara dá `0`, e a similaridade de texto pode dar um valor intermediário.
- Código: código totalmente funcional dá `100`, código inutilizável ou um defeito central dá `0`, e código parcialmente funcional pode receber uma pontuação intermediária. Estilo e extras não solicitados não reduzem a pontuação de uma solução funcional.
- Respostas que diferem apenas por espaços em branco ao redor, espaços em branco repetidos, finais de linha ou uso de maiúsculas (em prosa) recebem a mesma pontuação dentro de um item.
- Uma explicação longa que contém a resposta exata curta mantém sua pontuação de correspondência e é marcada como needs review, porque as afirmações extras não podem ser verificadas automaticamente.
- Se todas as respostas de um item receberam `0` nas verificações automáticas, o modelo de linguagem reverifica o item inteiro. Resultados positivos substituem os zeros.
- A resposta de referência, as respostas aceitas e os pontos-chave são usados em conjunto. As respostas de referência e as respostas aceitas são alternativas válidas. Os pontos-chave descrevem o conteúdo de uma boa resposta.

**Needs review**

Uma resposta needs review mantém sua pontuação numérica. A marcação permite inspeção manual e filtragem nos resultados ([7](#7-show-results)). Possíveis motivos:

| Motivo da revisão | Significado |
| --- | --- |
| `reference_conflict` | A resposta de referência, as respostas aceitas ou os pontos-chave parecem contradizer-se entre si ou aos fatos. A resposta ainda é pontuada. Uma referência defeituosa isolada não pode transformar uma resposta correta em zero. |
| `invalid_evidence_quote` | Uma citação fornecida pelo modelo de linguagem para sustentar sua pontuação não foi encontrada na resposta. A pontuação é mantida. |
| `expanded_exact_answer` | Uma explicação longa contém a resposta exata curta. |
| `unmatched_key_point_coverage` | A pontuação por embedding encontrou uma cobertura de pontos-chave fraca ou pouco clara. |
| `semantic_lexical_disagreement` | Na pontuação por embedding, a similaridade de significado e a sobreposição de palavras apontam em direções diferentes. |

**O que é enviado**

- Uma solicitação a um modelo de linguagem contém um item e uma resposta. Os itens nunca são combinados.
- Cada item com pontos-chave também recebe uma verificação de referência separada, sem respostas do modelo.
- Os dados de referência são usados somente para comparação e nunca são enviados ao modelo avaliado pelo benchmark. Com um modelo de linguagem remoto para a avaliação, os dados de referência e a resposta são enviados a esse serviço.
- Os prompts exibidos na configuração são os prompts utilizados. As edições salvas fazem parte da configuração de avaliação.

**O que é salvo**

- `score`, `evaluation_status` e `scoring_method` são adicionados a cada resposta no arquivo. As respostas de revisão também recebem `review_reason`.
- Detalhes adicionais (versão do método, identidade do avaliador, confiança, verificações) são mantidos no log de avaliação. Avaliar um arquivo novamente substitui seu log anterior.
- Falhas temporárias do modelo são repetidas automaticamente, até três vezes.

**Proteção contra repetição**

Uma resposta com `score` é ignorada, incluindo uma pontuação vazia. Isso evita a pontuação dupla. Pontuar novamente tal resposta exige remover sua pontuação do arquivo manualmente.

---

## 7. Exibir resultados

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Página Run benchmark">

**Show benchmarks** lista os arquivos que contêm respostas avaliadas. Um arquivo selecionado é comparado por modelo em pontuação e tempo de resposta.

### 7.1 Controles

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Página Run benchmark">

| Controle | O que faz |
| --- | --- |
| **Chart type** | Colunas, barras horizontais, linhas, dispersão, bolhas, radar, rosca, misto, empilhado, tabela padrão ou Fancy table. |
| **Table** | Um resumo compacto por modelo com o mesmo escopo ativo, métricas, agregação e filtros dos gráficos. |
| **Fancy table** | Uma matriz de comparação tarefa por modelo. As células usam cores de pontuação e mostram a pontuação, uma visualização prévia da resposta, o tempo de resposta ou a velocidade, o status de avaliação e o método de pontuação. Resultados de média ou mediana aparecem acima e abaixo das linhas de tarefas. |
| **Results scope** | Resumo de categoria, um ou mais tópicos, ou ambos. Os valores de resumo permanecem visualmente distintos dos valores de tópico. |
| **Answer types** | Inclui somente itens `exact`, `numeric`, `open` ou `code`. Os tipos ausentes do arquivo ficam acinzentados. |
| **Method** | Filtra pelo método de pontuação registrado. Os métodos baseados em modelo usam rótulos compactos, como **LLM**, **Embedding** e **AST + LLM** (a verificação de sintaxe Python mais o modelo de linguagem). A dica de ferramenta mostra o nome do modelo. Somente os métodos presentes no arquivo são exibidos. |
| **Evaluation status** | Mostra respostas com um ou mais estados de avaliação, como **Scored** ou **Needs review**. Somente os status presentes no arquivo selecionado são exibidos. |
| **Score banding** | Arredonda as porcentagens exibidas para faixas: **None** (valores exatos), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** ou **Halves**. Um modo está ativo. O banding altera somente a exibição. As pontuações no arquivo permanecem inalteradas. |
| **Merge** | Enquanto os resultados de um benchmark estão abertos, outros arquivos da mesma coleção exibem uma opção **Merge**. Ativado: os resultados desse arquivo juntam-se à visualização atual do gráfico e da tabela. Vários arquivos da mesma coleção podem ser combinados. A visualização é atualizada imediatamente quando uma combinação é ativada. Os resultados combinados não são salvos como um novo arquivo. Quando os arquivos combinados usam níveis de dificuldade diferentes, um filtro **Difficulty** aparece para os resultados combinados. |
| **Quality / Speed** | Quality mostra as pontuações. Speed é exibida como porcentagem relativa (`%`, resultado mais rápido = `100%`) ou como tokens por segundo (`t/sec`), selecionada com o pequeno botão de alternância ao lado de **Speed**. Uma ou ambas podem ser exibidas. O modo `%` / `t/sec` selecionado é memorizado para a próxima visualização de resultados aberta. |
| **Speed weight** | O pequeno número abaixo de **Speed** define quanto a velocidade conta no resultado combinado Quality + Speed. `100` é o equilíbrio normal. Valores mais baixos reduzem a influência da velocidade. `0` remove a velocidade do ranking combinado, de modo que um modelo rápido, mas de qualidade inferior, não ultrapasse respostas melhores. O valor é memorizado para a próxima visualização de benchmark aberta. |
| **Average / Median** | Seleciona a agregação. A tabela usa o mesmo escopo, as mesmas métricas e a mesma agregação dos gráficos. |

---

| Visualização de tabela normal                                                     | Visualização de Fancy table                                                     | Visualização de gráfico                                                     |
|----------------------------------------------------------------------------------|---------------------------------------------------------------------------------|------------------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Tabela normal"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Tabela fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Gráfico"> |

---

**Cliques nos filtros.** Um clique normal alterna valores em **Results scope**, **Answer types**, **Method** e **Evaluation status**. **Ctrl+clique** faz do valor clicado o único ativo em seu grupo. Cada grupo mantém pelo menos um valor selecionado. Os filtros se aplicam a gráficos, tabelas, exportações e a dados de qualidade e de velocidade.

**Leitura das tabelas.** Na tabela padrão, os vencedores de qualidade estão em negrito e vermelho-escuro, e os vencedores de velocidade em negrito e azul-escuro. Os melhores valores na coluna de resumo estão sublinhados. Na **Fancy table**, cada linha é uma tarefa de benchmark e cada modelo tem sua própria coluna. Passar o cursor sobre uma tarefa ou uma visualização prévia de resposta mostra seu conteúdo completo. A visualização prévia é encurtada apenas na tela. As exportações contêm a pergunta original completa e a resposta do modelo.

### 7.2 Exportação

As exportações usam os tópicos, o resumo, as métricas e a agregação atuais.

| Formato | Resultado |
| --- | --- |
| **SVG** | O gráfico como gráfico vetorial com texto editável, no tamanho e no layout exibidos |
| **JPG** | Uma imagem de 2048 pixels de largura na proporção do gráfico |
| **PDF**, **DOC**, **XLS**, **MD** | Os dados do gráfico como uma tabela, sem precisar alternar primeiro para uma visualização de tabela. As exportações PDF e DOC da Fancy table mantêm suas cores de pontuação e hierarquia visual em páginas A4 paisagem. O DOC usa o formato RTF, amplamente compatível. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Página Run benchmark">

As exportações de gráfico recebem o nome do arquivo selecionado. As exportações da tabela visível mantêm seu nome específico de tabela. As exportações de tabela contêm o texto completo da pergunta e da resposta, mesmo quando a visualização no navegador mostra uma prévia mais curta.

---

## 8. Formato do arquivo

Um arquivo de benchmark é um arquivo `.json` colocado diretamente em `Benchmark-prompts/`. Ele lista os tópicos. Cada tópico contém seus itens. Cada item usa os seguintes campos:

| Campo | Obrigatório | Significado |
| --- | --- | --- |
| `request` | sim | A pergunta exibida ao modelo avaliado pelo benchmark |
| `response` | sim | A resposta de referência validada |
| `accepted_answers` | não | Respostas corretas equivalentes |
| `answer_type` | recomendado | `open`, `exact`, `numeric` ou `code` |
| `numeric_tolerance` | itens numéricos | Desvio permitido, ou vazio |
| `key_points` | itens `open` detalhados | Declarações que a resposta deve abordar, ou vazio |
| `answers` | adicionado pelo Run | As respostas registradas (veja abaixo) |

Os campos que não se aplicam a um item permanecem no arquivo com um valor vazio.

Cada resposta registrada contém `model_name`, `model_answer` e `response_time`. A avaliação adiciona `score`, `evaluation_status` e `scoring_method`, além de `review_reason` para as respostas needs review.

O conteúdo de arquivos e modelos é exibido como texto simples e não pode executar nada no navegador.

---

## 9. Limites atuais

- A pontuação por pontos-chave com o modelo de embedding requer um modelo local calibrado. As contradições são detectadas apenas como inversões por negação direta.
- Modelos de embedding desconhecidos são rejeitados.
- Não disponível: resolução manual de pontuações needs review, um histórico de resultados anteriores de benchmark e contas.

---

## 10. Solução de problemas

| Problema | Causa e solução |
| --- | --- |
| Um arquivo está ausente da lista | Verifique a extensão `.json`, se o arquivo está diretamente em `Benchmark-prompts/` e a sintaxe JSON. Em seguida, recarregue a página. |
| As alterações de revisão desaparecem ao reabrir o arquivo | **Apply** não grava o arquivo. O **Save** do item grava ([5.2](#52-the-review-result)). |
| Os campos de item editados desaparecem | As edições não salvas são perdidas quando a visualização prévia é fechada ou recarregada. **Save** vem primeiro ([3.3](#33-edit-an-item)). |
| **Apply** está desativado | A revisão falhou. O botão de depuração (olho) mostra a resposta bruta. |
| **Auto review** está desativado para um item | O item tem uma pontuação ou um status verde **Review passed**. Respostas de referência avaliadas ou aprovadas ficam bloqueadas contra outra revisão automática. |
| **Use LoRA** está ausente | O modelo selecionado não tem configurações de LoRA salvas. Elas são configuradas no chat (veja chat.md, seção 1.4). |
| A avaliação ignora uma resposta | Qualquer `score` existente conta como processado, incluindo um vazio. |
| Um item permanece sem pontuação | Sua combinação de tipo de resposta, pontos-chave e tolerância não é suportada ([6.2](#62-how-each-answer-is-scored)). Os valores são editados em [3.3](#33-edit-an-item). |
| A pontuação por pontos-chave informa um modelo não calibrado | `Qwen3-Embedding-0.6B` é o modelo calibrado. A calibração não pode ser compartilhada entre modelos de embedding. |
| A avaliação é interrompida após **Abort** | Comportamento esperado. As pontuações já gravadas permanecem no arquivo, e uma avaliação posterior continua com as demais. |
| Um arquivo está ausente em **Show benchmarks** | Somente arquivos com respostas avaliadas são listados. É necessário executar uma avaliação primeiro. |
| Um botão de filtro está acinzentado | O tipo de resposta não ocorre no arquivo selecionado. Os botões de status e de método aparecem somente quando seus valores ocorrem no arquivo. |