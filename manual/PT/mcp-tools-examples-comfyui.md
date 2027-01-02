<a id="comfyui-mcp-settings-and-usage"></a>
# Configurações e uso do ComfyUI no MCP

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

O CairnMark conecta-se a uma instalação existente do ComfyUI por meio do serviço `comfyui-mcp`. A instalação do ComfyUI, dos modelos, dos nós personalizados e do pacote MCP está fora do escopo deste guia e é concluída antes de o CairnMark ser configurado.

O ComfyUI expõe sua API local, normalmente em `http://127.0.0.1:8188`. O CairnMark usa esse endpoint para verificações de integridade, acompanhamento de gerações e obtenção de imagens.

> **Acesso local:** Um endpoint local do ComfyUI permanece vinculado ao localhost, a menos que a autenticação e o acesso remoto seguro sejam configurados de forma deliberada. Um endpoint remoto recebe prompts, workflows, entradas enviadas e mídias geradas.

<a id="application-level-service-settings"></a>
## Configurações do serviço no nível da aplicação

**Home → MCP settings** lista o serviço `comfyui` com os seguintes valores no nível da aplicação:

| Campo | Valor |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | O comando existente que inicia o `comfyui-mcp`, normalmente `npx` |
| Args | Os argumentos existentes para o `comfyui-mcp`, normalmente `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` é suficiente para chamadas MCP comuns |

O painel de configuração do ComfyUI contém os seguintes campos:

| Campo de configuração | Exemplo | Finalidade |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | Endereço da API usado para solicitações de integridade, fila, histórico e mídia |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Comando opcional que inicia o ComfyUI quando a API está offline no momento da chamada da ferramenta |
| API stop command | Vazio | Script de parada opcional. Um campo vazio é válido |
| Test access | Botão | Verifica se o endpoint está acessível, sem gerar mídia |

Os comandos de inicialização e de parada usam caminhos absolutos. Barras normais e barras invertidas do Windows são aceitas.

O timeout do MCP e a espera pela geração da imagem são separados. O `comfyui-mcp` normalmente retorna rapidamente um ID de prompt, de modo que um timeout de MCP de 10 segundos é suficiente. Em seguida, o CairnMark aguarda até 300 segundos pelo prompt do ComfyUI enviado, lê sua saída no histórico do ComfyUI e baixa a imagem.

<a id="automatic-start-and-stop"></a>
## Inicialização e parada automáticas

Os comandos de inicialização e de parada são opcionais. O CairnMark verifica o endpoint quando uma ferramenta do ComfyUI ativada é chamada:

- **Endpoint online:** o ComfyUI é tratado como iniciado externamente. O CairnMark não executa o comando de inicialização, não assume o controle do processo e não o interrompe posteriormente.
- **Endpoint offline, comando de inicialização salvo:** o CairnMark inicia o ComfyUI sem abrir outra janela de terminal. O rótulo de atividade do assistente mostra **Starting ComfyUI...**. A chamada da ferramenta MCP ocorre depois que a API responde.
- **Tempo de vida:** uma dependência iniciada para uma solicitação permanece disponível em todas as rodadas de chamadas de ferramentas dessa solicitação. Ela é interrompida após a resposta do assistente ou após um erro. Apenas um processo iniciado pelo CairnMark para aquela solicitação é interrompido. Um serviço que já estava online permanece intocado.
- **Encerramento:** um comando de parada da API salvo é executado antes de o CairnMark encerrar sua própria árvore de processos. Com o campo de parada vazio, o CairnMark envia uma interrupção do tipo Ctrl+C ao grupo de processos e usa o encerramento forçado apenas como recurso alternativo.

No menu rápido do escopo de ferramentas automático, um serviço offline com um comando de inicialização configurado continua selecionável e mostra o estado de inicialização automática. Um serviço offline sem um comando de inicialização fica indisponível até que seu endpoint esteja acessível.

<a id="choosing-comfyui-subtools"></a>
## Escolha das subferramentas do ComfyUI

O `comfyui-mcp` expõe muitas ferramentas. Não é recomendado ativá-las todas para a geração comum de imagens, porque cada esquema ativado consome o contexto do modelo e acrescenta possíveis ações entre as quais o modelo pode escolher.

Perfis pequenos recomendados:

| Objetivo | Ativar estas subferramentas | Observações |
| --- | --- | --- |
| Gerar com um checkpoint conhecido | `generate_image` | Perfil mais simples e recomendado. O CairnMark aguarda e anexa o resultado automaticamente |
| Descobrir os checkpoints instalados | `list_local_models` | Ativada temporariamente e desativada depois de copiado o nome exato do arquivo |
| Inspecionar manualmente um trabalho ou uma imagem mais antiga | `queue`, `get_image` | Não é necessário para a geração normal gerenciada pelo CairnMark |
| Salvar os padrões de geração | `get_defaults` | Ativada temporariamente para ler ou gravar os padrões de checkpoint e de amostragem |
| Criar e executar um workflow de API | `create_workflow`, `enqueue_workflow` | Controle avançado do grafo em vez do gerador de alto nível |
| Usar um workflow existente | `get_workflow`, `enqueue_workflow` | Carrega um workflow e envia seu grafo no formato de API |
| Armazenar um workflow gerado | `save_workflow` | Grava na biblioteca de workflows do usuário do ComfyUI e pode sobrescrever o mesmo nome de arquivo |
| Imagem para imagem ou entrada de referência | `upload_image`, `generate_image` | A entrada é enviada primeiro e depois referenciada pelo nome de arquivo do ComfyUI |
| Inspecionar os arquivos de modelos instalados | `list_local_models`, `model_metadata` | A inspeção de metadados é mais cara. A lista de candidatos permanece pequena |

As ferramentas destrutivas ou administrativas (remoção de modelos, limpeza da fila, reinicialização, instalação de nós personalizados, aplicação de manifestos) são ativadas somente para a solicitação que as necessita. Os argumentos exatos são revisados antes de a chamada ser permitida.

Com **Automatic tool scope** ativado, o acordeão rápido sob o campo de chat seleciona o perfil atual. Um LED vermelho marca uma subferramenta incluída, um LED cinza uma excluída. A seleção é gravada quando a mensagem é enviada e restaurada após um recarregamento da página. Clicar apenas em um LED não a grava.

<a id="basic-text-to-image-tests"></a>
## Testes básicos de texto para imagem

Esses prompts exigem apenas `generate_image`.

Teste com SD 1.x e um checkpoint exato:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="CairnMark chat workspace">

Teste com uma seed diferente:

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="CairnMark chat workspace">

Teste com SDXL, com o marcador de posição substituído por um nome de arquivo instalado exato:

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="CairnMark chat workspace">

Uma seed explícita torna uma geração reproduzível. O mesmo grafo, prompt, checkpoint e seed permitem que o ComfyUI reutilize seus nós em cache. Um tempo de execução no terminal próximo de `0.01 seconds` é, portanto, um resultado em cache bem-sucedido e não um erro. Uma seed alterada produz uma nova execução.

<a id="listing-models-without-flooding-the-response"></a>
## Listar modelos sem sobrecarregar a resposta

Esses prompts exigem apenas `list_local_models`, ativada temporariamente.

Candidatos a SDXL:

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="CairnMark chat workspace">

Candidatos a SD 1.x:

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="CairnMark chat workspace">

Candidatos agrupados:

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="CairnMark chat workspace">

`list_local_models` retorna principalmente nomes de arquivos e categorias de modelos. Uma arquitetura inferida a partir de um nome de arquivo é apenas uma classificação provável. Para um conjunto pequeno de candidatos, `model_metadata` é ativada temporariamente e o assistente verifica no máximo cinco nomes de arquivo exatos.

<a id="defaults-and-reusable-workflows"></a>
## Padrões e workflows reutilizáveis

`get_defaults` é ativada temporariamente para salvar um checkpoint usado com frequência:

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="CairnMark chat workspace">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="CairnMark chat workspace">


Valores explícitos em uma chamada posterior de `generate_image` sobrepõem os padrões salvos.

Um workflow de API gerado exige `create_workflow` e `enqueue_workflow`:

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Um workflow salvo exige `get_workflow` e `enqueue_workflow`:

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

As ferramentas de workflow servem ao controle no nível dos nós. Para solicitações comuns de texto para imagem, `generate_image` tem uma sequência de chamadas menor e mais confiável.

<a id="result-display-and-local-files"></a>
## Exibição do resultado e arquivos locais

Depois que `generate_image` retorna seu ID de prompt, o CairnMark conclui as etapas restantes sem que o modelo faça polling nem suponha um nome de arquivo:

1. Aguarda o registro correspondente no histórico do ComfyUI.
2. Lê a primeira referência de imagem gerada.
3. Obtém os bytes da imagem original do ComfyUI.
4. Armazena-os sem redimensionamento nem recodificação como uma cópia de visualização na pasta `instance/preview`.

A bolha do assistente exibe a visualização com os controles de visualização ampliada, pesquisa de imagem reversa e download. A saída original do ComfyUI permanece em seu próprio diretório de saída. O chat faz referência à cópia de visualização, de modo que conversas salvas e importadas mantêm sua associação de mídia local.

<a id="troubleshooting"></a>
## Solução de problemas

| Problema | Causa e correção |
| --- | --- |
| O serviço está cinza e indisponível | Nenhum comando de inicialização foi salvo e o endpoint configurado está offline. O ComfyUI é iniciado manualmente, ou um caminho absoluto de comando de inicialização é salvo. |
| **Starting ComfyUI...** permanece visível | O ComfyUI não respondeu dentro da janela de inicialização. Seu terminal mostra erros de inicialização ou de nós personalizados. O endpoint e a porta são verificados. |
| O prompt foi executado em 0.01 segundos | O histórico é inspecionado antes de ser tratado como falha. Com a mesma seed fixa e o mesmo workflow, todos os nós podem estar em cache e a saída anterior retorna imediatamente. |
| O assistente envia a mesma geração repetidamente | Apenas `generate_image` está ativada para a geração básica, e o CairnMark é reiniciado. |
| Checkpoint não encontrado | É usado o nome de arquivo relativo exato informado por `list_local_models`, incluindo subpastas e a extensão `.safetensors`. |
| Nenhuma imagem aparece | O histórico do ComfyUI deve conter uma saída de imagem que possa ser obtida. A saída deve ser PNG, JPEG, WebP ou GIF. |
| Contexto de ferramenta grande | As ferramentas de descoberta, fila, workflow, gerenciamento de modelos e diagnóstico são desativadas após o uso. A seleção rápida de escopo automático contém apenas as ferramentas exigidas pelo próximo prompt. |
| A orientação menciona outro serviço | **Tool guidance template** usa uma redação genérica e mantém `{tools}`. Veja o exemplo abaixo. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

Quanto aos interruptores globais de ferramentas, aos limites de execução e ao comportamento do escopo automático, consulte **[MCP tool handling](./mcp-tools.md)**.