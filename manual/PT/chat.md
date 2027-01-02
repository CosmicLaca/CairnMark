# Área de trabalho do chat

---

| <a href="../chat.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/chat.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/chat.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/chat.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/chat.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./chat.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/chat.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/chat.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/chat.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/chat.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

A página Home é a área de trabalho do chat. Ela contém o seletor de modelo, o prompt do sistema, os controles de geração, os anexos, as abas de chat, as conversas salvas, a pesquisa e as ferramentas MCP.

<img src="../chat/chat-main.jpg" width="82%" alt="Página Home do CairnMark com a área de trabalho do chat, o seletor de modelo e o compositor">

## Conteúdo

1. [Primeiros passos](#1-getting-started)
2. [Controles de geração](#2-generation-controls)
3. [Conversas](#3-conversations)
4. [Respostas](#4-replies)
5. [Anexos](#5-attachments)
6. [Ferramentas MCP](#6-mcp-tools)
7. [Pesquisa e tags](#7-search-and-tags)
8. [Solução de problemas](#8-troubleshooting)

**Localização rápida**

| Tópico | Seção |
| --- | --- |
| Seleção de modelo por recurso, velocidade ou qualidade | [1.2](#12-model-list-filters) |
| Adaptadores LoRA | [1.4](#14-lora-adapters-llamacpp) |
| Decodificação especulativa | [1.5](#15-speculative-decoding-llamacpp) |
| Limitar o tamanho do contexto | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Configurações separadas por chat | [3.2](#32-per-tab-setup) |
| Comparação de modelos em um mesmo prompt | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Detecção de ameaças em respostas | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Localizar mensagens antigas | [7](#7-search-and-tags) |
| Backup e transferência de chats | [3.6](#36-save-load-import-and-export) |
| Verificação gramatical de anexos de texto/Markdown | [5.2](#52-grammar-check-languagetool) |
| Limitar as ferramentas oferecidas a um modelo | [6](#6-mcp-tools) |

---

## 1. Primeiros passos

### 1.1 Primeira mensagem

Uma mensagem exige um modelo ativado. Os provedores e modelos são ativados em **[Setup models](model-setup.md)**. O modelo é escolhido em **Active model for the chat**. O prompt do sistema e as configurações de geração são opcionais. **Send** envia a mensagem.

Cada balão do assistente mostra o provedor, o modelo, o tempo de resposta, as contagens de tokens e o corpo da solicitação (**Show API request body**). **Use this model** reseleciona o modelo do balão se ele ainda estiver disponível.

<img src="../chat/dialog-01.jpg" width="82%" alt="Conversa de chat com detalhes da resposta do assistente">

### 1.2 Filtros da lista de modelos

Os botões de provedor acima do seletor limitam a lista a um provedor. A linha de ícones abaixo filtra por recurso, velocidade e qualidade. Um ícone fica verde quando seu filtro está ativado e cinza quando está desativado.

| Filtro | Níveis | Lógica |
| --- | --- | --- |
| Recurso | imagem, vídeo, áudio, ferramentas, raciocínio, decodificação especulativa | **E**: imagem + decodificação especulativa lista apenas modelos que possuem ambos |
| Velocidade | cinco níveis (4.5) | **OU**: nenhuma seleção ou as cinco selecionadas desativa o filtro |
| Qualidade | rosto satisfeito acima de 4, rosto neutro de 3 a 4, rosto triste abaixo de 3 (4.6) | **OU**: modelos sem valor de qualidade são ocultados enquanto qualquer ícone estiver ativado. Os três ícones listam todos os modelos com valor de qualidade. Nenhuma seleção desativa o filtro |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Lista de modelos filtrada por provedor e por ícones de recurso, velocidade e qualidade">

Provedor, recurso, velocidade, qualidade e pesquisa por nome se combinam com **E**. O resultado pode ser vazio.

### 1.3 Configuração salva

**Save setup** armazena o modelo selecionado, o prompt do sistema, a temperatura, o top p, o top k, o min p, a seed e o limite de mensagens recentes. O modal de parâmetros adicionais fica excluído.

<img src="../chat/chat-setup.jpg" width="30%" alt="Botão Save setup e valores do formulário salvos">

### 1.4 Adaptadores LoRA (llama.cpp)

**LoRA setup**, abaixo do seletor de modelo, gerencia os adaptadores LoRA do modelo llama.cpp selecionado.

<img src="../chat/chat-lora.jpg" width="40%" alt="Controles do chat: opções de streaming, raciocínio, contexto e compactação">

| Ação | Comportamento |
| --- | --- |
| Open | Verifica se o modelo fornece dados LoRA. Sem dados LoRA, o modal exibe uma mensagem. |
| Load | Aplica as configurações LoRA salvas do modelo. Sem configurações salvas, os adaptadores atualmente carregados no llama.cpp são listados. |
| Reload LoRA list | Relê a lista de adaptadores do llama.cpp e substitui a lista no modal. |
| Linha do adaptador | Botão On/Off e `scale` (passo `0.1`). Off define a escala como `0` e desativa o campo de entrada. On ativa o campo de entrada com escala `1` por padrão. |
| Save LoRA setting | Armazena os botões e as escalas por modelo. |

Uma solicitação de chat inclui as configurações LoRA quando o modelo tem LoRA ativado e existem configurações salvas. Os adaptadores ativados usam a escala salva; os desativados usam `0`.

Uma resposta exibe um ícone LoRA ao lado do ícone do corpo da solicitação quando qualquer escala usada está acima de `0`. A dica de ferramenta lista os nomes e as escalas. A moldura do LoRA setup mostra o mesmo ícone quando existem configurações salvas.

### 1.5 Decodificação especulativa (llama.cpp)

A decodificação especulativa acelera a geração. Um mecanismo de rascunho propõe vários tokens, e o modelo principal mantém os aceitos. O CairnMark reconhece a especulação **MTP** configurada (incluindo MTP integrado), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** e **n-gram**. Todos os mecanismos compartilham um único ícone de recurso. A dica de ferramenta indica o mecanismo detectado.

Abrir **Set more parameters** para um modelo local llama.cpp detecta e salva seu suporte à decodificação especulativa. O resultado salvo, incluindo "não suportado", é reutilizado em aberturas posteriores. Após uma alteração da configuração de inicialização do llama.cpp, **Delete from local DB** seguido da reabertura do modal repete a detecção.

<img src="../chat/model-params.jpg" width="80%" alt="Controles do chat: opções de streaming, raciocínio, contexto e compactação">

O ícone aparece ao lado dos modelos compatíveis, no cabeçalho **Additional model parameters** e como filtro abaixo do seletor de modelo do chat. O filtro lista apenas os modelos com suporte detectado. O ícone indica que o modelo carregado está configurado para especulação. Ele não indica que uma resposta específica aceitou tokens de rascunho.

Um balão do assistente mostra o ícone quando sua resposta usou especulação. A dica de ferramenta informa o nome do mecanismo e os detalhes relatados pelo llama.cpp: contagem de tokens de rascunho, contagem de tokens aceitos e percentual de aceitação.

Alguns modelos de rascunho funcionam apenas com um modelo base ou um LoRA específico. Somente as combinações documentadas são compatíveis. Um LoRA pareado e o MTP são carregados no mesmo preset do llama.cpp, com a escala de LoRA recomendada. O modelo de rascunho é fixo quando a instância do modelo é iniciada. As escalas de LoRA podem mudar por solicitação.

O llama.cpp pode detectar automaticamente um sidecar `mtp-*.gguf` armazenado ao lado do modelo principal, mesmo quando o preset ativo não o nomeia. Configurações especulativas e não especulativas separadas exigem que os sidecars sejam armazenados fora do diretório do modelo principal e referenciados apenas pelo preset especulativo. A especulação não pode ser desativada de forma confiável para uma única solicitação. Uma execução não especulativa garantida exige uma configuração do llama.cpp iniciada sem o mecanismo de rascunho.

### 1.6 Contexto e parâmetros por preset do llama.cpp

O tamanho do contexto de um modelo llama.cpp depende do preset de inicialização ativo (configurações de memória, GPU, cache ou especulativas). O CairnMark salva o contexto e os parâmetros do modelo separadamente para cada preset.

**Set more parameters** lê e salva o tamanho do contexto atual e os parâmetros do modelo local selecionado. O rótulo do modelo mostra o contexto salvo para o preset ativo. O ícone de informações ao lado do id do preset mostra os detalhes do preset.

Um preset diferente conta como uma configuração diferente. O medidor de contexto passa a exibir um contexto desconhecido, e o indicador de **Set more parameters** fica vermelho até que os parâmetros sejam lidos novamente para aquele preset.

Na lista de modelos do chat, um ponto vermelho e um fundo alaranjado marcam os modelos cujos parâmetros não foram lidos para o preset atual. A marcação desaparece após a leitura.

Um modelo que o llama.cpp não consegue carregar com o preset atual é marcado como indisponível na lista de modelos. O pequeno botão de desbloqueio ao lado do modelo remove a marcação. Os parâmetros são então lidos novamente.

---

## 2. Controles de geração

<img src="../chat/chat-controls.jpg" width="80%" alt="Controles do chat: opções de streaming, raciocínio, contexto e compactação">

### 2.1 Streaming, cache, pesos, detecção de ameaças e abortar

| Controle | Efeito |
| --- | --- |
| **Stream responses** | Renderiza a resposta como Markdown enquanto ela é gerada. Off: um balão de carregamento mostra o progresso por caracteres. Salvo no envio. |
| **Cache** | Cache de prompt. On: o início inalterado da conversa é reutilizado, de modo que as mensagens de acompanhamento costumam começar mais rápido. Off: cada solicitação é processada do zero, o que produz tempos comparáveis. |
| **Weights** | Prioriza a solicitação atual e o contexto mais recente em relação a turnos mais antigos. Relevante para chats com várias solicitações do usuário. Off (padrão): o histórico é enviado sem ponderação. A configuração global é salva no envio. |
| **Thr. Det.** | Detecção de ameaças e de malware oculto nas respostas do modelo. Ativada por padrão. Off retorna respostas não filtradas, por exemplo para pesquisa em segurança. |
| **Abort** | Interrompe a solicitação ativa e remove a última mensagem sem resposta. As mensagens concluídas do assistente permanecem. |

O botão vermelho **Thr. Det.** fica ao lado de **Cache**, separado dos outros controles por uma linha vertical. Sua configuração é salva por modelo em **Send**. Alterar o botão sem enviar não o salva. Selecionar outro modelo carrega a configuração salva desse modelo, ou **On** se não existir nenhuma.

A configuração salva se aplica ao modelo em todo o CairnMark: chat, criação de benchmark, execuções de benchmark e outros fluxos de resposta de modelos. As páginas sem o botão exibem um emblema de escudo perto do seletor de modelo. Um escudo com marca significa que a detecção está ativada; um escudo riscado significa desativada. A detecção reduz o risco do conteúdo suspeito das respostas. Ela não identifica toda resposta maliciosa.

### 2.2 Raciocínio

Para modelos llama.cpp compatíveis com esforço de raciocínio, um botão **Reasoning** aparece ao lado de **Stream responses**. On: um nível oferecido pelo modelo (por exemplo **low**, **medium**, **xhigh**) pode ser selecionado. Off: o raciocínio é desativado para a solicitação. O botão fica desligado após cada recarregamento da página.

O esforço de raciocínio controla o raciocínio oculto. O comprimento da resposta é limitado com um parâmetro de tokens máximos.

### 2.3 Contexto e compactação

O medidor de contexto estima os tokens de entrada e de saída em relação ao tamanho do contexto do modelo. Para um modelo local llama.cpp, o tamanho é salvo por preset de inicialização (1.6).

- **Prev. messages** mantém o número informado de pares usuário/assistente recentes. **Send all previous** remove o limite.
- **Compact** resume a conversa com o modelo. O resumo passa a ser o novo ponto de partida. A compactação automática é executada em um percentual escolhido quando o tamanho do contexto é conhecido. Os prompts são editados em `System-prompts/compress_system.md` e `compress_user.md`.
- O ícone de lixeira em um balão de resumo exclui o resumo. As mensagens anteriores voltam a ser contexto ativo, e ambos os medidores são recalculados com o valor atual de **Prev. messages**.

---

## 3. Conversas

### 3.1 Abas de chat

Cada aba é uma conversa independente, com suas próprias mensagens, medidor de contexto e lista de anexos.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Abas de chat acima da conversa, com o botão de adicionar aba">

- **+** cria uma aba vazia (`Chat 1`, `Chat 2`, …). Até 10 abas podem ficar abertas.
- Um clique duplo em um título renomeia a aba. `Enter` ou um clique em outro lugar salva.
- As abas e suas conversas sobrevivem a um recarregamento. Uma aba sem mensagens é descartada. Uma aba vazia é exibida quando nenhuma aba tem mensagens.
- A primeira aba não pode ser fechada. **×** nas outras abas exclui a aba e suas mensagens. **Clear chat** faz o mesmo para a aba ativa.

A pesquisa (7), o acordeão de anexos (5.3), os valores de contexto e as ações de chat salvo (3.6) se aplicam à aba ativa.

### 3.2 Configuração por aba

O ícone de engrenagem à esquerda do cabeçalho de uma aba abre **[tab name] tab related settings**.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Mensagem do usuário com os ícones Copy, Re-use e Answer again">

- **Enable tab setup:** on, a aba usa sua própria configuração. Off, a aba usa a **Chat setup** global na barra lateral direita.
- A configuração da aba contém o modelo, o LoRA (on/off e escala, a partir das configurações LoRA salvas do modelo), o prompt do sistema, os parâmetros de geração e os parâmetros adicionais do modelo.
- **Prev. messages** / **Send all previous messages** substituem a configuração global de histórico para a aba. Os controles globais de histórico ficam bloqueados enquanto a configuração da aba estiver ativada. O contador de contexto usa o valor da aba.
- **Weights** em **Generation parameters** substitui o botão global **Weights** enquanto a configuração da aba estiver ativada.
- **Set more parameters** parte dos parâmetros globais salvos do modelo. **Set** salva os valores locais da aba; **Unset** os limpa. Os parâmetros globais permanecem inalterados.
- **Save setup** armazena a configuração com a aba. Excluir a aba exclui sua configuração.

### 3.3 Ações de mensagem

As mensagens do usuário têm cinco ícones:

- **Copy** coloca o texto na área de transferência.
- **Re-use** devolve a mensagem à caixa de mensagens para edição e reenvio.
- **Answer again** reenvia a mensagem com o modelo e as configurações atuais e adiciona a resposta como uma aba de resposta (3.4).
- **Edit** abre o texto da solicitação em um editor embutido. **Resend** envia o texto editado com o modelo e as configurações atuais e substitui a resposta ativa dessa solicitação. **Cancel** fecha o editor sem alterar a solicitação nem a resposta. Se a solicitação editada não puder ser respondida, a solicitação original permanece inalterada.
- **Delete** remove a solicitação e todas as respostas do assistente relacionadas do chat. Se a solicitação tiver várias abas de resposta, todas são removidas juntas. Excluir uma solicitação também redefine a seleção de **Saved conversations** para o valor padrão.

<img src="../chat/chat-icons.jpg" width="90%" alt="Mensagem do usuário com os ícones Copy, Re-use e Answer again">

Ao passar o cursor sobre **Answer again**, o contexto é exibido em pré-visualização. Ambos os medidores mostram os valores da solicitação que seria enviada: histórico anterior àquela mensagem, resumo de compactação mais recente, **Prev. messages** (2.3), sem pares 👎 (3.5), sem abas de resposta não selecionadas. Afastar o cursor restaura os valores atuais.

Quando uma solicitação editada é reenviada, a resposta é atualizada na resposta ativa e a seleção de **Saved conversations** retorna ao valor padrão.

Os balões do assistente têm **Raw** (resposta sem formatação) e **Copy**.

Atalhos, listados acima da caixa de mensagens: `Enter` envia, `Shift+Enter` adiciona uma nova linha, `↑` edita a última mensagem.

### 3.4 Abas de resposta

Cada **Answer again** adiciona uma aba **Response n** abaixo da mensagem, até 10 por solicitação.

<img src="../chat/chat-responses.jpg" width="90%" alt="Abas de resposta abaixo de uma mensagem do usuário">

- Um clique em uma aba alterna a resposta. A dica de ferramenta indica o modelo.
- A última aba clicada é o padrão da solicitação e permanece ativa após um recarregamento.
- Uma solicitação posterior envia apenas a resposta padrão de cada mensagem anterior (a primeira, se nenhuma foi escolhida), dentro do limite de **Prev. messages** (2.3).
- Quando existe mais de uma resposta, cada balão de resposta mostra um pequeno ícone de lixeira em seu canto superior direito. Ele exclui apenas aquela resposta. Se a exclusão deixar uma resposta, a resposta restante permanece e seu ícone de exclusão fica oculto; a última resposta restante só pode ser removida com o ícone de exclusão da solicitação do usuário.
- **Answer again** reutiliza os anexos originais e descarta os tipos que o modelo selecionado não consegue processar (imagem, áudio, vídeo).

### 3.5 Feedback do histórico

Cada resposta do assistente tem dois polegares na extremidade direita da linha inferior, ao lado do ícone de tag **#** (7.3):

- **👍 Use in history** (padrão) mantém a resposta no histórico e no cálculo do contexto.
- **👎 Exclude from history** remove a resposta e sua mensagem do usuário do histórico enviado ao modelo e dos medidores de contexto.

<img src="../chat/chat-history.jpg" width="90%" alt="Linha abaixo de uma resposta com Raw, Copy, estrelas de avaliação e polegares de histórico">

Um polegar pode ser alternado a qualquer momento. O polegar ativo é azul; o inativo é cinza. Os medidores são atualizados imediatamente.

### 3.6 Salvar, carregar, importar e exportar

Todas as ações se aplicam à aba ativa.

| Ação | Efeito |
| --- | --- |
| **Save chat** | Armazena uma cópia com nome. O título da aba é o nome padrão. |
| **Load** | Coloca o chat salvo selecionado na aba e renomeia a aba. |
| **Replace** | Sobrescreve o chat salvo selecionado com a conversa da aba. |
| **Delete** | Remove o chat salvo selecionado e limpa a aba. |
| **Export** | Grava um arquivo JSON pronto para importação em `Exported-chat/`. |
| **Import** | Valida um arquivo exportado e depois substitui o histórico da aba. |

Balões de erro, capturas de tela de links (4.8) e cartões de documentos (4.9) persistem entre recarregamentos, carregamentos, exportações e importações.

O arquivo `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` é um exemplo para **Import**.

<img src="../chat/chat-controls.jpg" width="70%" alt="Botões Save chat, Load, Replace, Delete, Export e Import">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Seleção de chat salvo e diálogo de importação ou exportação">

---

## 4. Respostas

### 4.1 Código, HTML e SVG

As respostas renderizam Markdown com blocos de código com destaque de sintaxe.

<img src="../chat/codeblock-header.jpg" width="90%" alt="Cabeçalho de bloco de código com rótulo de idioma, Copy, Save e seta do acordeão">

| Bloco | Controle | Efeito |
| --- | --- | --- |
| Todo o código | **Copy** | Copia o código. |
| Todo o código | **Save** | Abre o diálogo de salvar do sistema e armazena apenas o código, com uma extensão correspondente ao idioma. |
| Todo o código | Seta do acordeão | Reúne ou expande o código-fonte. Os blocos começam recolhidos com 400 px e uma barra de rolagem vertical. |
| HTML | **Show** / **Code** | Alterna entre uma pré-visualização sanitizada em uma moldura isolada e o código-fonte. |
| HTML | Ícone de globo | Abre o HTML bruto em uma nova aba do navegador. |
| HTML | Ícone de imagem (**Preview HTML**) | Mostra a página inteira como uma pré-visualização flutuante ao passar o cursor. Um clique abre o diálogo de salvar para um JPEG da página. |
| SVG (` ```svg `) | **Show** / **Code** | Alterna entre a imagem vetorial renderizada e o código-fonte. |

Uma pré-visualização de HTML ou SVG renderizado mantém sua altura total. A seta do acordeão fica desativada até que **Code** seja exibido novamente.

<img src="../chat/html-preview.jpg" width="90%" alt="Bloco de código HTML com os controles Show, Save, Copy, open-in-new-tab e Preview HTML e uma pré-visualização flutuante da página">

<img src="../chat/chat-code02.jpg" width="90%" alt="Resposta HTML exibida como pré-visualização renderizada no balão do chat">

<img src="../chat/chat-code01.jpg" width="90%" alt="Resposta HTML exibida como código-fonte destacado no balão do chat">

### 4.2 Exportação de tabelas

As tabelas Markdown renderizadas têm um rodapé de exportação. Cada ícone exporta apenas aquela tabela:

| Ícone | Saída |
| --- | --- |
| **PDF** | PDF A4 retrato |
| **DOC** | RTF compatível com Word (`.rtf`) |
| **XLS** | Excel SpreadsheetML (`.xls`) |
| **MD** | Tabela Markdown (`.md`) |

Cada ícone abre o diálogo de salvar padrão, ou um download do navegador quando o diálogo não está disponível. A exportação em PDF exige o pacote Python `fpdf2`.

### 4.3 Exportação de respostas

O rodapé da resposta do assistente tem quatro ícones de exportação, à esquerda de **Use history** / **Exclude history**:

| Ícone | Saída |
| --- | --- |
| **TXT** | Texto simples e legível (`.txt`, marcação removida) |
| **MD** | Markdown original (`.md`) |
| **PDF** | PDF A4 retrato (`.pdf`) |
| **RTF** | RTF compatível com Word (`.rtf`) |

Cada ícone abre o diálogo de salvar padrão, ou um download do navegador quando o diálogo não está disponível. O nome do arquivo é o nome da aba de chat ativa. As exportações em PDF e RTF mantêm títulos, listas, citações e blocos de código sem tags Markdown/HTML. A exportação em PDF exige o pacote Python `fpdf2`.

### 4.4 Detalhes da resposta

- Uma solicitação com falha adiciona um balão de erro vermelho com os mesmos detalhes de uma resposta bem-sucedida: provedor, modelo, prompt do sistema, corpo da solicitação, tempo.
- Um ícone de ferramenta ao lado de **Show API request body** marca as respostas que usaram ferramentas MCP. A dica de ferramenta lista as ferramentas chamadas no formato `provider::tool`.
- Um ícone de decodificação especulativa marca as respostas que usaram um mecanismo de rascunho compatível. A dica de ferramenta mostra seu tipo e os detalhes disponíveis de tokens de rascunho, tokens aceitos e aceitação.

Duas linhas finas no cabeçalho do balão mostram:

- **Linha superior:** tokens de entrada + saída da troca em relação ao tamanho máximo de contexto do modelo. A cor varia do verde, passando por azul e laranja, até o vermelho conforme a linha se preenche.
- **Linha inferior:** velocidade da resposta comparada com a velocidade habitual do seu modelo (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="Cabeçalho do balão do assistente com as linhas dos medidores de contexto e velocidade e o ícone de ferramenta">

Uma dica de ferramenta em cada linha fornece os valores exatos. A linha de contexto fica cinza quando o tamanho do contexto é desconhecido. **Set more parameters** lê o tamanho de um modelo local.

### 4.5 Velocidade

A velocidade é a quantidade de tokens de saída por segundo. Respostas com falha, respostas com menos de 30 tokens de saída e respostas que usaram ferramentas MCP são excluídas.

**Velocímetro do modelo.** Um velocímetro aparece ao lado do nome do modelo nos balões do assistente e nos menus suspensos de modelos.

- Velocidade do modelo = total de tokens de saída / tempo total de resposta.
- Um modelo é elegível a partir de 1.000 tokens de saída no total. Os níveis aparecem quando pelo menos três modelos são elegíveis. Antes disso, a dica de ferramenta mostra apenas tokens/s.
- O nível compara o modelo com a velocidade mediana dos modelos elegíveis:

| Nível | Velocidade comparada com a mediana |
| --- | --- |
| Muito rápido | 2,0× ou mais |
| Rápido | de 1,3× a menos de 2,0× |
| Médio | de 0,77× a menos de 1,3× |
| Lento | de 0,5× a menos de 0,77× |
| Muito lento | menos de 0,5× |

A dica de ferramenta mostra tokens/s, a razão em relação à mediana e a contagem de respostas. Os níveis mudam até que mais respostas sejam medidas. O filtro de velocidade da lista de modelos (1.2) usa esses níveis.

<img src="../chat/speedomaters.jpg" width="50%" alt="Ícones de velocímetro mostrando os níveis de velocidade relativa dos modelos">

**Linha de velocidade da resposta.** A linha inferior do cabeçalho compara uma resposta com a velocidade habitual do seu modelo (os totais do modelo sem aquela resposta):

| Velocidade da resposta vs. habitual | Preenchimento da linha |
| --- | --- |
| 0,25× | vazio |
| 0,5× | 25% |
| 1× | 50% |
| 2× | 75% |
| 4× ou mais | 100% |

Se o modelo tiver menos de 1.000 tokens de saída sem a resposta, a mediana dos modelos elegíveis é a referência. A dica de ferramenta mostra tokens/s, a razão, a referência, os tokens e o tempo da resposta. Após uma troca de modelo, ela pode acrescentar "Includes model load."

### 4.6 Qualidade do modelo

Toda resposta do assistente, exceto uma com falha, tem uma avaliação de cinco estrelas na linha inferior. **Raw** e **Copy** ficam à esquerda; os polegares de histórico e o ícone de tag **#** ficam à direita.

- As estrelas são cinzas e ficam azuis ao passar o cursor. Os valores variam de 0,5 a 5 em passos de 0,5.
- Um clique salva a avaliação. Um clique na mesma avaliação a limpa.

<img src="../chat/qualitymeters.jpg" width="50%" alt="Ícones de velocímetro mostrando os níveis de velocidade relativa dos modelos">

Um anel de qualidade aparece ao lado do velocímetro assim que um modelo tiver pelo menos 3 avaliações. Ele se preenche proporcionalmente à pontuação e mostra a pontuação arredondada no centro.

- **Pontuação:** média ponderada. Cada modelo conta como se tivesse três avaliações extras de 3,5, de modo que uma única avaliação não decida entre o melhor e o pior. As avaliações reais superam as extras à medida que se acumulam.
- **Filtro:** a lista de modelos usa três carinhas: acima de 4, de 3 a 4, abaixo de 3 (1.2).
- **Totais:** as avaliações permanecem nos totais do modelo depois que um chat é excluído. Importar um chat não adiciona suas avaliações novamente.

### 4.7 Imagens, áudio e vídeo nas respostas

- **Imagens:** URLs públicos diretos de imagens são exibidos como pré-visualizações e mantêm seu link (limite de download de 25 MB). Destinos em rede privada e sites que exigem login, CAPTCHA, permissão de hotlink ou um token com validade permanecem como links comuns.
- **Áudio e vídeo:** URLs diretos de áudio tornam-se reprodutores compactos. URLs de visualização do YouTube e do Vimeo compatíveis tornam-se reprodutores de vídeo. Páginas de busca e hosts não compatíveis permanecem como links.
- **Pesquisa reversa:** as pré-visualizações de imagens enviadas oferecem **Google Lens**, **TinEye** e **Yandex**. Para imagens enviadas, o CairnMark abre a página de upload do provedor e a imagem é enviada para lá. Para imagens externas públicas, o CairnMark passa o URL da imagem ao provedor.

<img src="../chat/embedd-images.jpg" width="80%" alt="Pré-visualização de imagem em uma resposta, com botões de download e pesquisa reversa">

### 4.8 Capturas de tela de links de páginas web

Ao passar o cursor sobre um link HTTP/HTTPS público, uma captura de tela de 320 pixels de altura pode ser exibida. O CairnMark captura até cinco páginas distintas por resposta. Páginas que não retornam HTTP 200, que não são destinos públicos seguros ou que carregam lentamente são ignoradas.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Pré-visualização de captura de tela exibida ao passar o cursor sobre um link de página web">

Um clique com o botão direito no ícone de ferramenta do chat ativa ou desativa **Capture webpage preview** e define seu tempo limite (1 a 30 segundos, padrão ativado e 2 segundos). As outras opções desse diálogo são descritas em **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.9 Documentos gerados

Um documento criado por uma ferramenta MCP em `Generated-documents/` aparece na resposta como um cartão com o nome do arquivo e uma ação de download. O conteúdo e os cartões são exibidos acima de um separador; **Raw** e **Copy** ficam abaixo dele.

Ao passar o cursor sobre um cartão, ou sobre um documento no acordeão de anexos (5.3), abre-se uma pré-visualização flutuante de até 480 × 600 pixels. O cursor se move para dentro do painel para rolar. A pré-visualização fecha quando o cursor sai tanto do nome quanto do painel.

- **PDF** é exibido diretamente.
- **DOCX, ODT, texto, Markdown, JSON e CSV** são exibidos como uma visualização HTML simples, com títulos, formatação de texto, listas e tabelas.

As pré-visualizações funcionam sem o LibreOffice. O arquivo original baixado fornece paginação exata, mídia incorporada, estilos avançados e formatos legados, como `.doc`.

---

## 5. Anexos

### 5.1 Anexar arquivos

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Botão de anexo no compositor do chat">

Os arquivos compatíveis são verificados antes de serem enviados a um provedor.

| Tipo | Tratamento |
| --- | --- |
| Imagens | Redimensionadas para a solicitação. Uma pré-visualização local pode ser mantida. |
| Vídeo | Convertido no FPS selecionado. A análise de áudio opcional é enviada como uma segunda solicitação. |
| Áudio | Convertido para um formato compatível com o provedor. |
| Documentos | Enviados como texto extraído. Sem um endpoint MinerU configurado, apenas os arquivos `.txt`, `.md` e `.json` estão disponíveis. Quando um endpoint MinerU está configurado, uma verificação de disponibilidade ativa os tipos de documentos binários compatíveis; se o endpoint estiver indisponível, a seleção retorna a `.txt`, `.md` e `.json`. Clique com o botão direito no ícone do documento ou da pasta para abrir as configurações do MinerU. |

A conversão de áudio e vídeo exige `ffmpeg` no `PATH`.

Os botões de preferência de mídia são salvos separadamente. Cancelar o modal de parâmetros descarta seus campos temporários. Salvá-los os mantém até o recarregamento da página.

**Imagem**

<img src="../chat/media-01.jpg" width="70%" alt="Imagem anexada a uma mensagem do chat">
<img src="../chat/media-01a.jpg" width="70%" alt="Análise da imagem anexada feita pelo modelo">

**Vídeo**

<img src="../chat/media-02.jpg" width="70%" alt="Vídeo anexado com a configuração de FPS">
<img src="../chat/media-02a.jpg" width="70%" alt="Análise do vídeo anexado feita pelo modelo">

**Áudio**

<img src="../chat/media-03.jpg" width="70%" alt="Arquivo de áudio anexado a uma mensagem do chat">
<img src="../chat/media-03a.jpg" width="70%" alt="Análise do áudio anexado feita pelo modelo">

### 5.2 Verificação gramatical (LanguageTool)

Um seletor **Grammar check** aparece perto dos controles de anexo quando um arquivo `.txt` ou `.md` está anexado e o endpoint do LanguageTool configurado está acessível.

- **None** (padrão): sem verificação gramatical.
- **Auto**: detecta o idioma automaticamente.
- **Código de idioma**: verifica com o idioma selecionado.

<img src="../chat/language-tool01.jpg" width="40%" alt="LanguageTool">

O botão **Level** ativa uma verificação mais rigorosa (`picky`). A verificação normal, que é o padrão, costuma atender aos textos técnicos.

O botão de engrenagem abre **LanguageTool settings**:

- **API access**: **Endpoint URL** (obrigatório). **Username** e **Access token** são opcionais e se aplicam a uma conta oficial da API do LanguageTool. As configurações salvas são usadas nas verificações gramaticais posteriores.
- **Request parameters**: verificações opcionais, como **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** e **Dictionary**. Para manuais técnicos, desativar `TYPOS` reduz os falsos positivos em nomes de produtos e termos semelhantes a código.

<img src="../chat/language-tool02.jpg" width="50%" alt="LanguageTool">

Com um idioma diferente de **None** selecionado, o arquivo de texto/Markdown anexado é verificado antes do envio. O texto corrigido é usado na solicitação. O arquivo corrigido é salvo e oferecido como documento baixável na resposta.

### 5.3 Acordeão de anexos do chat

Uma linha recolhida **Chat attachments** aparece acima da conversa quando a aba ativa contém arquivos ou links. Ela lista **Images**, **Audios**, **Videos**, **Documents** e **External links**.

- Os itens locais mostram o nome do arquivo e uma ação de download.
- Ao passar o cursor sobre o nome de um arquivo de imagem, uma pré-visualização flutuante é exibida.
- Um arquivo movido ou excluído mantém seu nome com um aviso **Missing**.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Acordeão de anexos do chat listando imagens, documentos e links">

Excluir ou limpar uma aba remove apenas as cópias de pré-visualização que nenhuma outra aba ou chat salvo usa. Os arquivos em `Generated-documents/` nunca são excluídos com um chat. A pasta é gerenciada manualmente.

### 5.4 Pasta em lote

O ícone de pasta ao lado de **Upload document** seleciona uma pasta para processamento em lote. Um clique com o botão esquerdo inicia a seleção da pasta. Quando um endpoint MinerU está configurado, a mesma verificação de disponibilidade usada para o upload de documentos é aplicada: com o MinerU on-line, os tipos de documentos compatíveis são contados; se estiver indisponível, apenas os arquivos `.txt`, `.md` e `.json` são contados. Sem um endpoint MinerU configurado, apenas os arquivos `.txt`, `.md` e `.json` são contados. Somente os arquivos da pasta selecionada são incluídos; as subpastas são ignoradas.

Quando arquivos compatíveis são encontrados, uma caixa de pasta aparece com o nome da pasta e `X files / N selected`. A seta para cima abre a lista de arquivos compatíveis. Os arquivos podem ser selecionados ou desselecionados individualmente; quando mais de 3 arquivos são listados, um botão **All files** seleciona ou desseleciona todos.

Em **Send**, os arquivos selecionados são processados um a um com o mesmo prompt e a mesma configuração. O progresso é exibido acima do campo de entrada como `Processing: filename size 1/N`, com **Abort** para interromper o lote. Os arquivos baseados em texto são enviados como texto extraído. Os arquivos binários compatíveis são processados pelo MinerU antes da solicitação quando o MinerU está disponível, da mesma forma que o upload de um único documento. A caixa de pasta é removida quando o lote termina.

---

## 6. Ferramentas MCP

O botão de ferramenta aparece para modelos compatíveis com chamadas de ferramentas. Com **Automatic tool scope** ativado, uma barra rápida ao lado do botão lista cada serviço ativado. Um serviço abre sua lista de ferramentas. As ferramentas individuais são ativadas (LED vermelho) ou desativadas (LED cinza) para a próxima solicitação. Somente as ferramentas selecionadas são enviadas ao modelo, o que mantém as definições de ferramentas pequenas.

<img src="../tools/tool-connect.jpg" width="35%" alt="Botão de ferramenta do chat para conectar ferramentas MCP">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Barra rápida de ferramentas abaixo da caixa de mensagens, com LEDs de serviços e um menu suspenso de ferramentas">

- **[Tratamento de ferramentas MCP](mcp-tools.md)**: botões, status e política global
- **[Escopo automático de ferramentas](mcp-tools.md#automatic-tool-scope)**: a barra rápida em detalhe
- **[Configuração do SearXNG local](tool-setup.md)**
- **[Exemplos de Weather, Stock, AntV Chart e LibreOffice](mcp-tools-examples.md)**

---

## 7. Pesquisa e tags

A barra de pesquisa acima das abas de chat pesquisa a aba ativa. **Word search** corresponde ao texto digitado. **Semantic search** corresponde ao significado das tags de resposta.

<img src="../chat/searchbar.jpg" width="90%" alt="Barra de pesquisa com o botão de semantic search, e os botões Body, tags, user, case e match, além do contador de resultados">

### 7.1 Pesquisar em um chat

1. **Search** ou `Enter` executa a consulta. A pesquisa não é executada durante a digitação.
2. **▲** e **▼** (que mostram a posição, por exemplo 3/5), ou `Enter` e `Shift+Enter`, navegam entre as correspondências.
3. `Escape` ou limpar o campo de entrada restaura o chat completo. Enquanto uma pesquisa estiver ativa, os pares usuário/assistente sem correspondência ficam ocultos.

Sintaxe da pesquisa por palavras: os termos simples devem corresponder todos (E), `-term` exclui, `"phrase"` corresponde exatamente. As correspondências são destacadas. A pesquisa não está disponível quando a consulta está vazia ou quando **Body**, **#Tags** e **User** estão todos desativados.

| Controle | Efeito |
| --- | --- |
| Botão **Semantic search** | On: encontra respostas pelo significado de suas tags. Off: pesquisa por palavras. Desativado quando o chat ativo não tem embeddings de tags. Quando existem embeddings, o último estado é restaurado. |
| **Body** | Pesquisa o texto das respostas do assistente. |
| **#Tags** | Pesquisa as tags de resposta salvas. Desativado quando o chat ativo não tem tags salvas. Quando existem tags, o último estado é restaurado. |
| **User** | Inclui as mensagens do próprio usuário (somente palavras e frases). |
| **C. Sens.** | Correspondência sensível a maiúsculas e minúsculas. |
| **Match** | Correspondência de palavra inteira. |
| **▲ ▼** e contador | Correspondência anterior ou seguinte, e a posição entre todas as correspondências. |
| Botão de engrenagem | Abre **Tag and search settings** (7.2). |

A pesquisa semântica compara a consulta com as tags de cada resposta do assistente, de modo que uma resposta pode corresponder com palavras diferentes. Ela pesquisa apenas as tags. Respostas sem um embedding utilizável geram um aviso (por exemplo "Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used") e são pesquisadas pelas palavras do corpo. Gerar tags ou regenerar o embedding (7.3) as inclui.

<img src="../chat/search-results.jpg" width="90%" alt="Resultados da pesquisa com pares de mensagens sem correspondência ocultos e um contador de correspondências">

### 7.2 Configurações de tags e pesquisa

O botão de engrenagem à direita da barra de pesquisa abre **Tag and search settings**. **Save settings** salva e fecha o diálogo.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Diálogo de configurações de tags e pesquisa, com opções de geração de tags e embeddings">

A pesquisa semântica exige três etapas:

1. Ativar **Auto-generate tags** e selecionar um **Tag model**.
2. Ativar **Enable embeddings** e selecionar um **Embedding model**.
3. Selecionar **Save settings**.

As novas respostas passam então a receber tags e embeddings automaticamente. As respostas existentes os recebem pelo ícone de tag (7.3).

**Geração de tags**

| Configuração | Efeito |
| --- | --- |
| **Auto-generate tags** | Cria tags após cada nova resposta do assistente. Exige um modelo de tags. Off: as tags são criadas somente sob demanda (7.3). |
| **Tag model** | O modelo que escreve as tags. Qualquer modelo de chat da lista pode ser usado. Um modelo pequeno e rápido é suficiente. |
| **Set tag generation parameters** | Parâmetros apenas para a geração de tags. O llama.cpp lista todos os parâmetros que o servidor informa. Outros provedores mostram temperatura, top p, top k, min p e tokens máximos. A geração de tags é executada sem raciocínio, streaming ou ferramentas MCP, e com o cache de prompt ativado. |
| **Tag generation prompt** | Instruções enviadas ao modelo de tags. O padrão solicita de 3 a 30 palavras-chave concisas e normalizadas no formato `keyword1; keyword2; keyword3;`. |

**Embeddings e pesquisa semântica**

| Configuração | Efeito |
| --- | --- |
| **Enable embeddings** | Gera e armazena embeddings para as tags de resposta. Permanece desativado até que um modelo de embeddings seja selecionado. |
| **Embedding model** | Lista os modelos da pasta `embedding/`. A pasta é gerenciada manualmente. Um modelo pequeno, como o Qwen3-Embedding-0.6B, é suficiente. |
| **Similarity threshold** | Pontuação mínima (0 a 1) para uma correspondência semântica. Valores mais altos retornam menos correspondências, mais próximas. |
| **Max semantic results** | Limite de correspondências semânticas (1 a 100). |
| **Normalize embeddings** | Normaliza os vetores antes da comparação. |

### 7.3 Tags de resposta

As respostas do assistente mostram um ícone de tag **#** ao lado dos polegares de histórico. O ícone muda conforme o estado das tags e do embedding da resposta.

- **Clique com o botão esquerdo** gera tags para a resposta. Um indicador de progresso mostra o andamento.
- **Clique com o botão direito** abre **Response tags**:

| Ação | Efeito |
| --- | --- |
| Lista de tags | Edição manual das tags. |
| **Generate tags** | Mostra novas tags apenas como pré-visualização. |
| **Save tags** | Salva as tags, fecha o diálogo e cria o embedding quando os embeddings estiverem ativados. |
| **Regenerate embedding** | Recria o embedding a partir das tags salvas com as configurações atuais de embeddings. Exige tags salvas. |
| **Delete tags** | Remove as tags e o embedding. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Diálogo de tags de resposta com a lista de tags e os botões Generate tags, Regenerate embedding, Save tags e Delete tags">

As tags são palavras-chave normalizadas separadas por ponto e vírgula e um espaço, por exemplo `python; async-io; error-handling;`. As tags salvas servem às duas pesquisas: seus embeddings alimentam a pesquisa semântica, e o texto das tags é pesquisado por palavra-chave quando **#Tags** está ativado (7.1).

---

## 8. Solução de problemas

| Problema | Causa e correção |
| --- | --- |
| O medidor de contexto não tem valor máximo | O tamanho do contexto é desconhecido. **Set more parameters** do modelo local o lê. Para o llama.cpp, os parâmetros são lidos novamente após uma alteração do preset de inicialização. Modelos hospedados podem não informar um tamanho. |
| O MTP aparece após iniciar um preset llama.cpp sem MTP | O roteador do llama.cpp pode detectar automaticamente um sidecar `mtp-*.gguf` ao lado do modelo principal. Mover o sidecar para um diretório separado, referenciá-lo apenas pelo preset MTP e reiniciar o llama.cpp evita isso. No CairnMark, excluir os dados locais de parâmetros salvos do modelo e reabrir **Set more parameters** atualiza a detecção. |
| O suporte especulativo está ausente ou mostra um tipo antigo | A detecção é armazenada em cache após a primeira verificação, incluindo um resultado de não compatibilidade. **Delete from local DB** em **Set more parameters**, seguido da reabertura com o preset llama.cpp pretendido ativo, repete a detecção. |
| A conversão de mídia falha | O `ffmpeg` deve estar disponível no terminal que iniciou o CairnMark. Um arquivo menor ou um FPS de vídeo mais baixo pode ajudar. |
| O chat importado é rejeitado | Somente arquivos JSON exportados pelo CairnMark são aceitos. Conteúdo inválido ou com tamanho excessivo é rejeitado e a conversa atual permanece inalterada. |
| O botão **Semantic search** está desativado | O chat ativo não tem embeddings de tags. Ative os embeddings (7.2) e gere as tags (7.3). |
| O botão **#Tags** está desativado | O chat ativo não tem tags salvas. Gere e salve as tags (7.3). |
| A pesquisa semântica ignora algumas respostas | Essas respostas não têm um embedding utilizável e são pesquisadas pelas palavras do corpo. Gere as tags ou regenere o embedding (7.3). |