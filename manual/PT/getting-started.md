<a id="installation-local-data-and-development"></a>
# Instalação, dados locais e desenvolvimento

---

| <a href="../getting-started.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/getting-started.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/getting-started.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/getting-started.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/getting-started.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="./getting-started.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="34"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/getting-started.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

<a id="requirements"></a>
## Requisitos

- Python 3.14
- Git, para clonar o repositório
- Um servidor de modelo local em execução ou uma chave de API de um provedor hospedado
- FFmpeg no `PATH`, para conversão de vídeo e áudio

<a id="windows-11"></a>
## Windows 11

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

<a id="linux"></a>
## Linux

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

<a id="macos"></a>
## macOS

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

Sem `python3`, o Python 3.14 está disponível em python.org ou por meio do Homebrew (`brew install python@3.14`).

<a id="running"></a>
## Execução

A aplicação está disponível em [http://127.0.0.1:5000](http://127.0.0.1:5000). O terminal do iniciador permanece aberto enquanto o CairnMark estiver em execução. **Ctrl+C** o interrompe.

A variável de ambiente `PORT` define outra porta:

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

O CairnMark escuta apenas em `127.0.0.1`. Trata-se de uma aplicação local de usuário único, e não de um serviço hospedado ou multiusuário.

<a id="first-session"></a>
## Primeira sessão

1. Um provedor é configurado e ativado em **Setup models**.
2. Um modelo ativado é selecionado em **Home** e uma mensagem de teste é enviada.
3. Um pequeno JSON de benchmark é criado.
4. O arquivo é visualizado previamente em **Run benchmark**.
5. Depois de o conteúdo ser verificado, o arquivo é executado em relação a um modelo ativado.

<a id="local-data"></a>
## Dados locais

| Local | Conteúdo |
| --- | --- |
| `instance/cairnmark.db` | Configuração de provedores, metadados de benchmark, categorias e configuração de chat |
| `instance/chathistory.db` | Histórico ativo, chats salvos e prompts de sistema salvos |
| `instance/parameters.db` | Parâmetros de geração local em cache |
| `instance/tools.db` | Chaves MCP, configurações, senhas criptografadas e definições em cache |
| `.secret/` | Chave de criptografia para credenciais de provedores e MCP |
| `Benchmark-prompts/` | Arquivos JSON de benchmark e logs opcionais |
| `System-prompts/` | Prompts de geração, execução, avaliação e compactação editáveis |
| `Exported-chat/` | Exportações de conversas prontas para importação |
| `services/mcp.json` | Declarações de MCP personalizado privadas |

Um backup completo copia `instance/`, `.secret/`, `Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` e `services/mcp.json` em conjunto, com o CairnMark interrompido. Esses itens podem conter credenciais, prompts privados, anexos e respostas de modelos, e não são adequados para publicação.

---

> Configuração universal local do llama.cpp: (https://github.com/CosmicLaca/local_llama) 

---

<a id="troubleshooting"></a>
## Solução de problemas

| Problema | Causa e correção |
| --- | --- |
| A porta 5000 está ocupada | Outro processo usa a porta. Interrompê-lo ou definir outra `PORT` antes de iniciar resolve o conflito. |
| Falta um arquivo de benchmark | O arquivo precisa ser um `.json` válido e estar localizado diretamente dentro de `Benchmark-prompts/`. |
| São necessários mais logs de diagnóstico | Iniciar com `CAIRNMARK_LOG_LEVEL=DEBUG` aumenta o detalhamento dos logs. Chaves de provedores e o conteúdo das requisições são excluídos dos logs da aplicação. |

<a id="development"></a>
## Desenvolvimento

`--dev` exibe páginas de marcador de posição exclusivas de desenvolvimento:

```powershell
.\venv\Scripts\python.exe app.py --dev
```

A suíte de testes automatizada:

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

Os testes usam bancos de dados temporários isolados e provedores simulados. Não é necessário nenhum serviço ativo de llama.cpp, vLLM, MCP ou API hospedada.