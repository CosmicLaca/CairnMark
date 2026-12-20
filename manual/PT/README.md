# CairnMark

---

<a href="README.md"><img src="static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="manual/DE/README.md"><img src="static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 
<img src="static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> 
<img src="static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32">
<img src="static/icons/flags/es.svg" alt="Español" title="Español" width="32"> 
<img src="static/icons/flags/pt.svg" alt="Português" title="Português" width="32">

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](manual/mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Um espaço de trabalho de chat privado e em localhost para modelos de IA locais e hospedados, com suporte a ferramentas MCP.

**Lançamento de prévia · usuário único · dados locais**

Criado por **Primere Development** · [repositório no GitHub](https://github.com/CosmicLaca/CairnMark) · [Licença MIT](LICENSE)

O CairnMark reúne provedores de modelos locais e hospedados em uma única interface no navegador. Os corpos das requisições, o contexto do chat, as configurações e o histórico de conversas permanecem no seu computador e continuam inspecionáveis.

---

<img src="./manual/homepage.jpg" width="98%" alt="Dashboard">

---

## Destaques

- **Chats em abas** e **abas de resposta**: execute conversas paralelas e responda novamente um prompt com outro modelo ou outras configurações. Configurações individuais por aba para os parâmetros de geração.
- **Controle de contexto:** limite manual de histórico para modelos de contexto pequeno (ou envie tudo), compactação manual e automática, compactação reversível, medição de contexto e controle de histórico por resposta com 👍/👎.
- **Ferramentas MCP:** servidores gerenciados pelo llama.cpp e pelo CairnMark lado a lado, importação opcional do OpenCode, escopo de ferramentas por requisição e inicialização e encerramento automáticos de endpoints locais.
- **Respostas ricas:** código com realce de sintaxe e botões de salvar, pré-visualização de HTML e SVG na bolha, cartões de download de documentos, pré-visualizações de imagem, áudio e vídeo embutidos e capturas de tela de links de páginas web.
- **Lista de modelos:** indicadores de capacidade (mídia, ferramentas, raciocínio) e avaliações de velocidade relativa, ambos utilizáveis como filtros.
- **Anexos:** imagens, documentos, áudio e vídeo com controle de FPS e análise de áudio separada, processamento de documentos com MinerU local ou remoto e um sanfonado de anexos do chat.
- **Pesos opcionais:** ajuda o modelo a priorizar a solicitação atual e o contexto mais recente da conversa em vez de turnos mais antigos.
- **Pesquisa no chat:** #tags de resposta automáticas ou manuais, pesquisa por palavra-chave e pesquisa semântica opcional usando embedding local ou remoto
- **Suporte a LoRA** Configure adaptadores LoRA via llama.cpp e use ou desative-os na aplicação
- **Suporte a decodificação especulativa:** **MTP** (incluindo MTP integrado), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** e **n-gram**
- **Modelos de interface:** alterne instantaneamente entre os designs Default, Minimalist e Modern sem mudar a funcionalidade das páginas.
- **Proteção de segurança das respostas:** detecta padrões suspeitos de comandos/tags nas respostas do modelo, bloqueia as respostas sinalizadas e mantém permitidas as ferramentas MCP registradas no aplicativo/o fluxo de atualização. O botão vermelho **Thr. Det.** na página Home fica ativado por padrão e é salvo por modelo quando uma requisição é enviada. Seu estado se aplica globalmente a todos os fluxos de resposta que usam aquele modelo, incluindo chat, criação de benchmark, execuções de benchmark e outros recursos; as páginas sem o botão mostram seu estado com um selo de escudo. Veja o [manual do chat](manual/chat.md#21-streaming-cache-threat-detection-and-abort).
- **Salvar/Exportar:** **.txt** em texto simples, **.md** com formatação markdown, **.rtf** e **.pdf** para exportar toda a resposta

---

## Principais recursos

### Configuração de modelos

<img src="manual/setup/setup-models.jpg" width="50%" alt="Model setup workspace">

Conecte llama.cpp, vLLM, as principais APIs hospedadas ou um endpoint compatível com OpenAI personalizado. Descubra catálogos de modelos, ative e desative modelos individualmente, verifique a acessibilidade em tempo real e mantenha as chaves de API hospedadas criptografadas em repouso.

**[Configuração de provedores de modelos e solução de problemas →](manual/model-setup.md)**

### Espaço de trabalho de chat

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Chat workspace">

Converse com qualquer modelo ativado usando prompts de sistema salvos, controles de geração, Markdown em streaming, anexos e medição de contexto. Salve, importe e exporte conversas. Requisições com falha permanecem visíveis como respostas de diagnóstico com o corpo completo da requisição.

**[Chat, anexos, contexto e conversas salvas →](manual/chat.md)**

### Modelos de interface

Use o seletor **Template** na parte inferior da barra lateral esquerda para alterar a interface imediatamente. O modelo selecionado é lembrado para as páginas e sessões do navegador posteriores.

- **Default** mantém o design original do CairnMark.
- **Minimalist** oferece um espaço de trabalho contido e de alto contraste.
- **Modern** oferece um espaço de trabalho escuro e futurista, com painéis e controles distintos.

Os modelos usam as mesmas páginas, controles, HTML e JavaScript. Apenas os arquivos CSS correspondentes são carregados do diretório do modelo selecionado, de modo que todos os recursos da aplicação e os identificadores de elementos permanecem consistentes entre os designs.

### Ferramentas MCP

<img src="manual/tools/tool-setting.jpg" width="50%" alt="MCP tool setting">

Botões globais, de serviço e de subferramenta limitam o que o modelo pode chamar. Limites de execução, política de uso de ferramentas e configurações de pré-visualização de páginas web são salvos localmente. Cada resposta mostra quais ferramentas foram usadas.

- **[Tratamento de ferramentas MCP](manual/mcp-tools.md)**
- **[Configuração de um SearXNG local e testes diretos](manual/tool-setup.md)**
- **[Weather, Stock, AntV Chart, LibreOffice](manual/mcp-tools-examples.md)**
- **[Exemplos de Wikipedia e Yahoo Finance](manual/mcp-tools-examples-2.md)**
- **[Exemplo oficial de Time MCP](manual/mcp-tools-examples-3.md)**
- **[Instalação e testes do MinerU MCP](manual/mcp-tools-examples-mineru.md)**
- **[Configurações e uso do ComfyUI MCP](manual/mcp-tools-examples-comfyui.md)**
- **[Configurações e uso do OS info MCP](manual/mcp-tools-examples-os.md)**
- **[Configurações e uso do ffmpeg MCP](manual/mcp-tools-example-ffmpeg.md)**
- **[Instalação e configuração do LanguageTool MCP](manual/mcp-tools-examples-languagetool.md)**

### Criação e verificação de benchmarks

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Benchmark creator">

Gere JSONs de benchmark a partir de tópicos e prompts personalizados, organize os arquivos por categoria e dificuldade, edite metadados e execute cada requisição contra um modelo ativado.

**[Criação, navegação e execução de benchmarks →](manual/benchmarks.md)**

Avaliação, histórico e exportação de resultados de benchmark, contas e hospedagem multiusuário não estão implementados nesta prévia.

---

## Início rápido

Requisitos: Python 3.14, um servidor de modelo local ou uma chave de API de provedor hospedado, e FFmpeg no `PATH` para conversão de áudio e vídeo.

**Windows 11**

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

**Linux**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Abra [http://127.0.0.1:5000](http://127.0.0.1:5000). O CairnMark se vincula apenas a `127.0.0.1`.

**[Instalação, backups, solução de problemas e desenvolvimento →](manual/getting-started.md)**

### Primeiro fluxo de trabalho

1. Configure e ative um provedor em **Setup models**.
2. Selecione um modelo em **Home** e envie uma mensagem de teste.
3. Opcional: gere um conjunto de prompts em **Create benchmark JSON** e execute-o em **Run benchmark**.

Configurações, histórico de chat e arquivos de benchmark permanecem no seu computador. Requisições a modelos hospedados seguem os termos e a política de privacidade daquele provedor.

---

## Versão e atualizações

A barra superior mostra o rótulo de lançamento e a versão ao lado de **Local workspace**. O ícone do Git abre o repositório. As versões usam `Major.Minor.Patch`; o número de patch acompanha os commits do Git.

Para instalações feitas com `git clone`, o CairnMark compara o branch local `main` com o repositório público uma vez por dia. Um botão **Update** aparece quando existe um commit mais recente. Ele avança o repositório (fast-forward) e reinicia o servidor por meio de `run.bat` ou `run.sh`; um servidor iniciado com `--dev` reinicia em modo de desenvolvimento.

As atualizações são bloqueadas quando a instalação não está em `main`, os arquivos rastreados têm alterações locais ou a instalação não é um clone do Git. A saída da atualização e os erros de reinicialização são gravados em `instance/application-update.log`.

---

## Manual

- [Instalação, dados locais, backups e desenvolvimento](manual/getting-started.md)
- [Configuração de provedores de modelos](manual/model-setup.md)
- [Espaço de trabalho de chat](manual/chat.md)
- [Tratamento de ferramentas MCP](manual/mcp-tools.md)
- [Configuração de ferramentas MCP e de um SearXNG local](manual/tool-setup.md)
- [Exemplos de Weather, Stock, AntV Chart, LibreOffice](manual/mcp-tools-examples.md)
- [Exemplos de Wikipedia e Yahoo Finance MCP](manual/mcp-tools-examples-2.md)
- [Exemplo oficial de Time MCP](manual/mcp-tools-examples-3.md)
- [Instalação e testes do MinerU MCP](manual/mcp-tools-examples-mineru.md)
- [Configurações e uso do ComfyUI MCP](manual/mcp-tools-examples-comfyui.md)
- [Fluxo de trabalho de benchmark](manual/benchmarks.md)

---

## Licença

O CairnMark é distribuído sob a [Licença MIT](LICENSE). Copyright (c) 2026 Primere Development.