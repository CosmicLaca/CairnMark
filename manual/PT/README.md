# CairnMark

---

| <a href="README.md"><img src="static/icons/flags/us.svg" alt="Inglês (EUA)" title="Inglês (EUA)" height="34"></a> | <a href="manual/DE/README.md"><img src="static/icons/flags/de.svg" alt="Alemão" title="Alemão" height="30"></a> | <img src="static/icons/flags/ch.svg" alt="Suíça" title="Suíça" height="30"> | <img src="static/icons/flags/at.svg" alt="Áustria" title="Áustria" height="30"> | <a href="manual/FR/README.md"><img src="static/icons/flags/fr.svg" alt="Francês" title="Francês" height="30"></a> | <a href="manual/IT/README.md"><img src="static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="manual/ES/README.md"><img src="static/icons/flags/es.svg" alt="Espanhol" title="Espanhol" height="30"></a> | <img src="static/icons/flags/pt.svg" alt="Português" title="Português" height="30"> | <img src="static/icons/flags/nl.svg" alt="Neerlandês" title="Neerlandês" height="30"> | <img src="static/icons/flags/be.svg" alt="Bélgica" title="Bélgica" height="30"> | <img src="static/icons/flags/fi.svg" alt="Finlandês" title="Finlandês" height="30"> | <img src="static/icons/flags/dk.svg" alt="Danês" title="Danês" height="30"> | <img src="static/icons/flags/no.svg" alt="Norueguês" title="Norueguês" height="30"> | <img src="static/icons/flags/se.svg" alt="Sueco" title="Sueco" height="30"> | <img src="static/icons/flags/lt.svg" alt="Lituano" title="Lituano" height="30"> | <img src="static/icons/flags/gr.svg" alt="Grego" title="Grego" height="30"> | <a href="manual/HU/README.md"><img src="static/icons/flags/hu.svg" alt="Húngaro" title="Húngaro" height="30"></a> |
|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <ins>**ENG**</ins> |                                                  <sub>DEU</sub>                                                   | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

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

Um espaço de trabalho de chat privado, em localhost, para modelos de IA locais e hospedados, com suporte a ferramentas MCP.

**Versão de pré-visualização · usuário único · dados locais**

Criado por **Primere Development** · [Repositório no GitHub](https://github.com/CosmicLaca/CairnMark) · [Licença MIT](LICENSE)

O CairnMark oferece uma única interface de navegador para provedores de modelos locais e hospedados. Os corpos de requisição, o contexto do chat, as configurações e o histórico do chat são armazenados no computador local e podem ser inspecionados nele. As requisições a modelos hospedados seguem os termos e a política de privacidade do provedor.

---

<img src="./manual/homepage.jpg" width="98%" alt="Painel">

---

## Principais recursos

### Configuração de modelos

<img src="manual/setup/setup-models.jpg" width="50%" alt="Espaço de trabalho de configuração de modelos">

Provedores compatíveis: llama.cpp, vLLM, principais APIs hospedadas e endpoints personalizados compatíveis com OpenAI. A página descobre catálogos de modelos, ativa e desativa modelos individualmente e verifica a acessibilidade em tempo real. As chaves de API hospedadas são armazenadas criptografadas.

**[Configuração do provedor de modelos e solução de problemas →](manual/model-setup.md)**

---

### Espaço de trabalho de chat

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Espaço de trabalho de chat">

O espaço de trabalho de chat funciona com qualquer modelo ativado. Ele oferece prompts de sistema salvos, controles de geração, respostas em Markdown transmitidas em streaming, anexos e medição do contexto. As conversas podem ser salvas, importadas e exportadas. Uma requisição com falha permanece visível como uma resposta de diagnóstico com o corpo completo da requisição.

- **Abas:** conversas paralelas com configurações de geração individuais por aba. As **abas de resposta** mantêm respostas repetidas a um mesmo prompt de outros modelos ou configurações.
- **Contexto:** limite manual do histórico ou histórico completo, compactação manual e automática (reversível), medição do contexto e controle de histórico 👍/👎 por resposta. Os **Weights** opcionais priorizam a requisição atual e o contexto mais recente em relação a turnos mais antigos.
- **Respostas:** código com realce de sintaxe e botões de salvamento, pré-visualização de HTML e SVG, cartões de download de documentos, pré-visualizações de imagem, áudio e vídeo incorporados e capturas de tela de links de páginas da web. As respostas são exportadas como `.txt`, `.md`, `.rtf` e `.pdf`.
- **Lista de modelos:** indicadores de recursos (mídia, ferramentas, raciocínio) e avaliações de velocidade relativa, ambos utilizáveis como filtros.
- **Anexos:** imagens, documentos, áudio e vídeo, com controle de FPS e análise de áudio separada para vídeo. Os documentos são processados localmente ou por uma instância remota do MinerU. Um sanfonado de anexos do chat lista os arquivos de uma aba.
- **Loop Document Processor**: processamento de documentos em loop por pasta. Selecionam-se nomes de arquivo individuais do caminho selecionado.
- **Pesquisa:** `#tags` de resposta automáticas ou manuais, pesquisa por palavra-chave e pesquisa semântica opcional com um modelo de embedding local ou remoto.
- **LoRA:** adaptadores LoRA configurados por meio do llama.cpp podem ser ativados ou desativados na aplicação.
- **Decodificação especulativa:** **MTP** (incluindo MTP integrado), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** e **n-gram**.
- **Proteção de segurança das respostas:** detecta padrões suspeitos de comandos e tags nas respostas do modelo e bloqueia as respostas sinalizadas. As ferramentas MCP registradas no aplicativo e o fluxo de atualização permanecem permitidos. A opção **Thr. Det.** vermelha na página Home está ativada por padrão. Ela é salva por modelo quando uma requisição é enviada e aplica-se a todos os fluxos de resposta desse modelo, incluindo chat e benchmarks. As páginas sem a opção mostram seu estado por meio de um emblema em forma de escudo. Detalhes: [manual do chat](manual/chat.md#21-streaming-cache-threat-detection-and-abort).
- **Manutenção profunda, no nível dos dados**, para propriedades de modelos, benchmarks e chats.

**[Chat, anexos, contexto e conversas salvas →](manual/chat.md)**

---

### Modelos de interface

O seletor **Template** na parte inferior da barra lateral esquerda altera a interface imediatamente. A seleção é memorizada para páginas e sessões do navegador posteriores.

- **Default:** o design original do CairnMark.
- **Minimalist:** um espaço de trabalho contido e de alto contraste.
- **Modern:** um espaço de trabalho escuro com painéis e controles distintos.

Todos os modelos de interface oferecem as mesmas páginas e controles.

---

### Ferramentas MCP

<img src="manual/tools/tool-setting.jpg" width="50%" alt="Configuração de ferramenta MCP">

Servidores MCP gerenciados pelo llama.cpp e pelo CairnMark ficam disponíveis lado a lado. Os servidores podem ser importados do OpenCode. Os endpoints locais são iniciados e encerrados automaticamente. As opções globais, de serviço e de subferramenta limitam o que um modelo pode chamar, e o escopo da ferramenta pode ser definido por requisição. Os limites de execução, a política de uso de ferramentas e as configurações de pré-visualização de páginas da web são salvos localmente. Cada resposta mostra as ferramentas que utilizou.

**[Manipulação de ferramentas MCP →](manual/mcp-tools.md)**

Guias de configuração e exemplos estão listados em [Manual](#manual).

---

### Criação e verificação de benchmarks

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Criador de benchmarks">

O fluxo de trabalho de benchmarks gera arquivos JSON de benchmark a partir de tópicos e prompts personalizados e os organiza por categoria e dificuldade. Os metadados são editáveis. Cada item é executado em um modelo ativado. As respostas registradas são pontuadas e comparadas em gráficos e tabelas.

**[Criação, navegação, execução, avaliação e resultados de benchmarks →](manual/benchmarks.md)**

---

## Início rápido

Requisitos: Python 3.14, um servidor de modelo local ou uma chave de API de um provedor hospedado e FFmpeg no `PATH` para conversão de áudio e vídeo.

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

**macOS**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

A aplicação está disponível em [http://127.0.0.1:5000](http://127.0.0.1:5000). O CairnMark se vincula apenas a `127.0.0.1`.

**[Instalação, backups, solução de problemas e desenvolvimento →](manual/getting-started.md)**

---

### Primeiro fluxo de trabalho

1. Um provedor é configurado e ativado em **Setup models**.
2. Um modelo é selecionado em **Home** e uma mensagem de teste é enviada.
3. Opcional: um conjunto de prompts é gerado em **Create benchmark JSON** e executado em **Run benchmark**.

As configurações, o histórico do chat e os arquivos de benchmark permanecem no computador local.

---

## Versão e atualizações

A barra superior mostra o rótulo da versão e a versão ao lado de **Local workspace**. O ícone do Git abre o repositório. As versões usam `Major.Minor.Patch`. O número de patch acompanha os commits do Git.

Para instalações feitas com `git clone`, o CairnMark compara o branch `main` local com o repositório público uma vez por dia. Um botão **Update** aparece quando existe um commit mais recente. A atualização avança o repositório de forma rápida (fast-forward) e reinicia o servidor por meio de `run.bat` ou `run.sh`. Um servidor iniciado com `--dev` reinicia em modo de desenvolvimento.

As atualizações são bloqueadas quando a instalação não está em `main`, quando os arquivos rastreados possuem alterações locais ou quando a instalação não é um clone do Git. A saída da atualização e os erros de reinicialização são gravados em `instance/application-update.log`.

---

### Manutenção

Inspeciona e corrige dados locais: perfis predefinidos salvos do llama.cpp (atualizar, excluir, nomes amigáveis), arquivos JSON de benchmark (redefinir respostas ou pontuações, excluir) e chats salvos ou exportados. Um editor JSON somente de valores altera arquivos de benchmark e de chat sem modificar sua estrutura.

**[Página de manutenção →](manual/maintenance.md)**

---

## Manual

- [Instalação, dados locais, backups e desenvolvimento](manual/getting-started.md)
- [Configuração do provedor de modelos](manual/model-setup.md)
- [Espaço de trabalho de chat](manual/chat.md)
- [Manipulação de ferramentas MCP](manual/mcp-tools.md)
- [Configuração de ferramentas MCP e do SearXNG local](manual/tool-setup.md)
- [Exemplos de Weather, Stock, AntV Chart e LibreOffice](manual/mcp-tools-examples.md)
- [Exemplos MCP de Wikipedia e Yahoo Finance](manual/mcp-tools-examples-2.md)
- [Exemplo MCP de Official Time](manual/mcp-tools-examples-3.md)
- [Instalação e testes do MCP MinerU](manual/mcp-tools-examples-mineru.md)
- [Configurações e uso do MCP ComfyUI](manual/mcp-tools-examples-comfyui.md)
- [Configurações e uso do MCP de informações do sistema operacional](manual/mcp-tools-examples-os.md)
- [Configurações e uso do MCP ffmpeg](manual/mcp-tools-example-ffmpeg.md)
- [Instalação e configuração do MCP LanguageTool](manual/mcp-tools-examples-languagetool.md)
- [Fluxo de trabalho de benchmarks](manual/benchmarks.md)
- [Manutenção](manual/maintenance.md)

---

## Licença

O CairnMark é distribuído sob a [Licença MIT](LICENSE). Copyright (c) 2026 Primere Development.