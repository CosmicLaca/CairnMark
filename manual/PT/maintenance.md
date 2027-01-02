# Manutenção

---

| <a href="../maintenance.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/maintenance.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/maintenance.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/maintenance.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/maintenance.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./maintenance.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/maintenance.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/maintenance.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/maintenance.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/maintenance.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:-------------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                    <sub>ENG</sub>                                                     | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

A página Maintenance verifica e corrige dados locais: perfis de predefinições, ficheiros JSON de benchmarks e conversas de chat guardadas ou exportadas. Serve para a resolução de problemas.

---

## Conteúdo

1. [Visão geral](#1-overview)
2. [Informações do sistema](#2-system-info)
3. [Dados do modelo](#3-model-data)
4. [Benchmarks](#4-benchmarks)
5. [Editor de valores JSON](#5-json-value-editor)
6. [Conversas](#6-conversations)
7. [Notas e segurança](#7-notes-and-safety)

**Localização rápida**

| Tópico | Secção |
| --- | --- |
| Barra OS/CPU/RAM/GPU/VRAM | [2](#2-system-info) |
| Detalhes da predefinição/perfil e atualização | [3.2](#32-preset-actions) |
| Distintivo LoRA e configuração LoRA | [3.3](#33-lora) |
| Linhas de predefinições com falha/incompatíveis | [3.4](#34-failed-presets) |
| Nome amigável da predefinição (em vez do hash) | [3.5](#35-friendly-preset-name) |
| Delete / remove answers / remove scores | [4.2](#42-file-actions) |
| Editar apenas valores JSON | [5](#5-json-value-editor) |
| Conversas guardadas (base de dados) | [6.1](#61-saved) |
| Ficheiros JSON de chats exportados | [6.2](#62-exported) |

---

## 1. Visão geral

O seletor **Features** alterna entre três vistas. A página abre em **Model data**.

| Área | Finalidade |
| --- | --- |
| **Model data** | Lista as famílias de modelos llama.cpp detetadas e os respetivos dados de predefinição/perfil guardados. As predefinições podem ser atualizadas ou eliminadas. |
| **Benchmarks** | Lista ficheiros JSON de benchmarks por estado de progresso. Manutenção ao nível do ficheiro: eliminar, repor respostas ou pontuações, editar valores JSON. |
| **Conversations** | Lista conversas de chat guardadas e exportadas e edita o respetivo conteúdo JSON. |

---

## 2. Informações do sistema

<a id="2-system-info"></a>
A barra **System** na parte superior mostra uma fotografia estática da máquina local:

`OS | CPU | RAM | GPU | VRAM`

Os valores são apenas de leitura. A barra documenta o ambiente de execução para permitir comparar o comportamento de modelos e perfis.

---

## 3. Dados do modelo

<a id="3-model-data"></a>
Os dados do modelo estão agrupados por família de modelos. Ao expandir uma família, são apresentadas as respetivas linhas de predefinição/perfil guardadas.

| Coluna | Significado |
| --- | --- |
| **Preset** | Hash da predefinição/perfil guardada, ou o nome amigável da predefinição, quando definido. O ícone de informações abre uma dica com os detalhes do perfil. Ao passar o rato sobre um nome amigável, é mostrado o hash original. |
| **Size** | Dimensão do ficheiro do modelo, quando disponível. |
| **VRAM (MiB)** | Valor de VRAM estimado ou registado, quando disponível. |
| **Ctx.** | Dimensão do contexto. |
| **Inp.** | Definição relacionada com a entrada. |
| **Flash Att.** | Estado da flash attention. |
| **MMap** | Estado do memory-map. |
| **Kv. off.** | Estado da KV offload. |
| **LoRA** | Indicador da configuração LoRA guardada. |
| **Spec. dec.** | Suporte e estado da descodificação especulativa. |
| **Refresh** | Volta a ler os dados da predefinição ativa a partir do endpoint local do modelo. |
| **Delete** | Elimina a linha da predefinição/perfil guardada. |

### 3.1 Dica da predefinição

<a id="31-preset-tooltip"></a>
O ícone de informações junto a uma predefinição mostra os detalhes do perfil guardado: nome do modelo, VRAM, contexto, flags, descodificação especulativa e outros valores. A dica faz scroll quando o conteúdo é longo.

### 3.2 Ações da predefinição

<a id="32-preset-actions"></a>
| Ação | Disponibilidade | Efeito |
| --- | --- | --- |
| **Refresh active preset** | Apenas na linha da predefinição llama.cpp ativa | Lê as propriedades atuais do modelo e atualiza os dados da predefinição/perfil guardados. |
| **Delete preset** | Linhas em que a eliminação é permitida | Remove permanentemente o ficheiro JSON da predefinição/perfil guardada, após confirmação. |

### 3.3 LoRA

<a id="33-lora"></a>
- `-` significa que a linha não tem dados LoRA guardados.
- Um distintivo LoRA significa que existe uma configuração LoRA guardada. Ao passar o rato sobre o distintivo, é mostrada a configuração LoRA guardada.
- Na linha da predefinição **ativa**, o distintivo abre o modal de configuração LoRA, que segue o mesmo fluxo do Chat. Nas restantes linhas, é apenas de visualização.

### 3.4 Predefinições com falha

<a id="34-failed-presets"></a>
Uma linha de predefinição com falha aparece quando não foi possível carregar uma predefinição/perfil llama.cpp guardada para o modelo ou a configuração atual. A causa é uma situação de incompatibilidade entre modelo e predefinição, e não um erro da aplicação.

| Aspeto | Significado |
| --- | --- |
| **Linha atenuada** | A predefinição/perfil guardada está assinalada como com falha ou incompatível. |
| **`-` nas colunas service e n_ctx** | Não existem dados de capacidade ou de contexto utilizáveis para essa predefinição. |
| **Delete** | Remove os dados da predefinição/perfil com falha guardados. |
| **Refresh** | Disponível apenas quando a predefinição com falha é a predefinição llama.cpp ativa atual. Volta a ler os dados da predefinição e do modelo a partir do modelo em execução. |

### 3.5 Nome amigável da predefinição

<a id="35-friendly-preset-name"></a>
Os hashes das predefinições mantêm-se no lugar para garantir a correspondência exata da predefinição. Junto a eles pode ser adicionado um nome amigável legível:

- Um duplo clique no hash ou no nome da predefinição na coluna **Preset** inicia a edição.
- **Enter** ou um clique noutro local guarda o nome. **Esc** cancela.
- Um valor vazio, ao ser guardado, remove o nome amigável.

Com um nome amigável definido:

- A Maintenance mostra o nome amigável em vez do hash.
- O Chat mostra-o no rótulo da predefinição do modelo, por exemplo `fit_on::<preset_name>`.
- Uma dica sobre o nome mostra o hash original.

---

## 4. Benchmarks

<a id="4-benchmarks"></a>
A vista Benchmarks agrupa os ficheiros JSON de `Benchmark-prompts/` por estado de progresso:

| Grupo | Significado |
| --- | --- |
| **Created** | O ficheiro de benchmark ainda não tem `answers`. |
| **Answered** | Os itens do benchmark contêm respostas, mas sem pontuações. |
| **Scored** | As respostas do benchmark contêm dados de pontuação. |

Os grupos estão recolhidos por predefinição e abrem-se para mostrar os respetivos ficheiros.

Uma linha de ficheiro mostra o nome do ficheiro, o rótulo do modelo criador ("Creator model not recorded" quando em falta) e os ícones de ação. Ao passar o rato sobre uma linha, são mostrados os metadados guardados: categoria, dificuldade, contagens de tópicos, total de itens e notas.

### 4.1 Abrir o editor JSON

<a id="41-open-json-editor"></a>
O ícone **Edit JSON values** numa linha de ficheiro abre o painel do editor à direita. A lista de ficheiros permanece à esquerda.

### 4.2 Ações do ficheiro

<a id="42-file-actions"></a>
| Ação | Onde é apresentada | Efeito |
| --- | --- | --- |
| **Edit JSON values** | Todos os grupos | Abre o editor de valores JSON para o ficheiro. |
| **Remove scores** | Scored | Remove `score`, `evaluation_status` e `scoring_method` de todas as respostas, após confirmação. O ficheiro passa para **Answered**. |
| **Remove answers** | Answered, Scored | Remove todas as `answers` dos itens do benchmark, após confirmação. O ficheiro passa para **Created**. |
| **Delete** | Todos os grupos | Elimina permanentemente o ficheiro JSON do benchmark, após confirmação. |

As ações destrutivas exigem confirmação.

---

## 5. Editor de valores JSON

<a id="5-json-value-editor"></a>
O editor altera **apenas os valores**. As chaves e a estrutura são apenas de leitura.

### 5.1 Fluxo de edição

<a id="51-editing-workflow"></a>
1. **Edit JSON values** abre o ficheiro.
2. A árvore JSON expande-se e recolhe-se.
3. O ícone de **caneta** junto a um valor abre-o para edição como texto em bruto numa entrada de várias linhas.
4. **Save (floppy)** aplica o valor no editor. **Revert (arrow)** cancela essa edição do valor.
5. **Save JSON** no rodapé do editor grava as alterações no ficheiro.

### 5.2 Comportamento

<a id="52-behavior"></a>
- **Save** e **Revert** por alteração de valor alteram apenas o estado do editor. O ficheiro permanece inalterado até **Save JSON**.
- **Reset** no rodapé restaura no editor o conteúdo do ficheiro carregado ou guardado mais recentemente.
- **Close** no rodapé fecha o painel do editor.
- Valores de string com quebras de linha mostram as respetivas quebras no modo de visualização.
- Strings com blocos de código delimitados e valores de resposta `answer_type: "code"` são representados como blocos de código no modo de visualização. A edição passa para texto em bruto.

---

## 6. Conversas

<a id="6-conversations"></a>
A vista Conversas dá acesso a dados JSON de chat em dois grupos:

| Grupo | Origem |
| --- | --- |
| **Saved** | Conversas guardadas na base de dados local |
| **Exported** | Ficheiros JSON na pasta `Exported-chat` |

Os grupos estão recolhidos por predefinição e abrem-se para mostrar os respetivos itens. Os cabeçalhos dos separadores estão ordenados alfabeticamente, ignorando maiúsculas e minúsculas.

### 6.1 Guardadas

<a id="61-saved"></a>
Cada separador de conversa guardada mostra um resumo:

| Campo | Significado |
| --- | --- |
| **Request-response pairs** | Número de pares pedido-resposta na conversa guardada |
| **Requests** | Número de mensagens do utilizador |
| **Responses** | Número de mensagens do assistente |
| **Last saved** | Último timestamp guardado na base de dados local |
| **First request** | Timestamp do primeiro pedido do utilizador |
| **Last request** | Timestamp do último pedido do utilizador |

Abaixo do resumo, o editor **JSON file editing** mostra o JSON da conversa guardada selecionada. Funciona como o editor JSON de benchmarks (secção 5): vista em árvore, edição em linha apenas de valores, **Save JSON** e **Reset**. **Save JSON** atualiza o registo da conversa guardada na base de dados local.

### 6.2 Exportadas

<a id="62-exported"></a>
Um separador de conversa exportada mostra os mesmos campos de resumo. **Last exported** recebe o seu valor do timestamp do ficheiro JSON exportado.

Abaixo do resumo, o editor **JSON file editing** mostra o conteúdo do ficheiro JSON exportado selecionado. **Save JSON** atualiza o ficheiro correspondente em `Exported-chat/`.

---

## 7. Notas e segurança

<a id="7-notes-and-safety"></a>
- As ações da Maintenance modificam ou eliminam ficheiros e dados locais. As ações Delete e Remove são irreversíveis.
- O editor JSON corrige valores. Não renomeia chaves nem reestrutura JSON.
- As edições de conversas alteram registos da base de dados de conversas guardadas ou ficheiros JSON exportados.
- Uma ação destrutiva errada só pode ser revertida a partir de uma cópia de segurança ou de uma cópia dos ficheiros de benchmark ou de perfil.