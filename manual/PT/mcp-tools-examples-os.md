# Exemplos de ferramentas MCP personalizadas: diagnóstico do sistema operacional Windows

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-os.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-os.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./mcp-tools-examples-os.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/mcp-tools-examples-os.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-os.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-os.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Dois servidores MCP de diagnóstico do Windows somente para leitura são instalados e configurados diretamente no CairnMark:

- **mcp-os-doctor:** logs de eventos do Windows, serviços, processos, histórico de inicialização, informações de GPU/DirectX e monitoramento opcional de sensores de hardware
- **windows-mcp-server:** informações de sistema, tempo de atividade, unidades, memória, CPU, GPU, rede e principais processos

Ambos são serviços **Custom** do CairnMark e não são adicionados ao OpenCode nem ao llama.cpp. Os arquivos instalados e as declarações privadas em `services/mcp.json` são dados locais. Um clone novo do repositório exige que eles sejam recriados.

> **Segurança e escopo:** As duas ferramentas destinam-se a diagnósticos locais e somente de leitura. O CairnMark e os servidores MCP não devem ser expostos em interfaces não confiáveis. A origem e a licença de cada ferramenta são analisadas antes de ela ser ativada.

> **Nota sobre a licença:** Ambos os projetos upstream fornecem atualmente um arquivo de licença GPL-3.0. O CairnMark prefere dependências permissivas, de modo que a licença GPL-3.0 precisa ser confirmada como aceitável para o uso pretendido antes de as ferramentas permanecerem em uma instalação local. O README de `windows-mcp-server` também contém um texto de rodapé MIT, mas seu `LICENSE.md` é GPL-3.0. O projeto é tratado como GPL-3.0, a menos que o autor upstream esclareça o contrário.

---

<a id="1-prepare-cairnmark"></a>
## 1. Preparar o CairnMark

Primeiro é feita a instalação normal do CairnMark. O PowerShell é aberto na raiz do repositório e o caminho absoluto do projeto é mantido:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Cada serviço é adicionado por meio de **Add new custom MCP service**, no ícone da ferramenta abaixo do campo de entrada do chat em **Home**, ou por meio da configuração manual equivalente. Depois que um serviço é aceito:

1. O interruptor pai Custom dele é ativado.
2. O serviço é expandido e as subferramentas necessárias são ativadas.
3. **Save** nas configurações de MCP armazena a configuração.
4. Um clique com o botão direito no ícone da ferramenta ativa o uso global da ferramenta, seguido de um save.
5. **Refresh** é aplicado somente após a instalação de uma versão que altera a lista de ferramentas.

Os caminhos do executável e dos scripts são absolutos, e **Args** é uma matriz JSON válida.

---

<a id="2-mcp-os-doctor"></a>
## 2. mcp-os-doctor

<a id="features-and-source"></a>
### Recursos e origem

[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) é um servidor MCP em .NET somente para leitura, destinado ao diagnóstico do Windows. Ele disponibiliza estas ferramentas:

| Ferramenta | Finalidade |
| --- | --- |
| `get_capabilities` | Informa as ferramentas disponíveis, a plataforma, o status de elevação e indicações de parâmetros |
| `query_system_log` | Pesquisa entradas do Windows Event Log por tempo, gravidade, origem e palavras-chave |
| `list_log_sources` | Lista as origens de log de eventos disponíveis |
| `get_service_status` | Consulta serviços do Windows por nome, padrão ou status |
| `list_top_processes` | Lista os principais processos por uso de CPU ou de memória |
| `get_system_info` | Retorna informações de instantâneo de hardware e do sistema operacional |
| `get_boot_history` | Informa eventos de inicialização, desligamento, falha e suspensão/reativação |
| `get_gpu_info` | Informa dados da GPU NVIDIA por meio de `nvidia-smi` quando disponível |
| `get_directx_info` | Informa dados de DirectX/tela/som por meio de `dxdiag` quando disponível |
| `start_sensor_monitoring` | Inicia a coleta em segundo plano dos sensores de hardware |
| `stop_sensor_monitoring` | Interrompe o monitoramento dos sensores. Os dados coletados permanecem disponíveis |
| `get_sensor_data` | Recupera as estatísticas dos sensores coletadas |

Dependências opcionais: `nvidia-smi` para detalhes da GPU, `dxdiag` para detalhes do DirectX e privilégios de Administrador para cobertura completa de sensores e do log de eventos. O servidor é exclusivo para Windows e funciona por stdio.

<a id="install-the-release-binary"></a>
### Instalar o binário da versão publicada

A versão oficial para Windows x64 é baixada e extraída na pasta MCP do aplicativo:

```powershell
$OsDoctorRoot = Join-Path $ProjectRoot "mcp_tools\mcp-os-doctor"
New-Item -ItemType Directory -Path $OsDoctorRoot -Force | Out-Null

$ZipPath = Join-Path $OsDoctorRoot "McpOsDoctor-v1.0.0-win-x64.zip"
Invoke-WebRequest `
  -Uri "https://github.com/brenordv/mcp-os-doctor/releases/download/v1.0.0/McpOsDoctor-v1.0.0-win-x64.zip" `
  -OutFile $ZipPath

Expand-Archive -Path $ZipPath -DestinationPath $OsDoctorRoot -Force
Remove-Item $ZipPath

$OsDoctorCommand = (Resolve-Path (Join-Path $OsDoctorRoot "McpOsDoctor.Server.exe")).Path
$OsDoctorCommand
Test-Path $OsDoctorCommand
```

A verificação final retorna `True`. A versão pré-compilada e autossuficiente não requer o .NET SDK. O servidor não possui campos de formulário de configuração.

<a id="add-the-custom-service"></a>
### Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Valor impresso como `$OsDoctorCommand` |
| Args | `[]` |

Endpoint, nome de usuário e senha permanecem vazios.

Declaração equivalente em `services/mcp.json`:

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "[path to ClairnMark]\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

<a id="mcp-os-doctor-test-prompts"></a>
### Prompts de teste do mcp-os-doctor

> What diagnostic capabilities does the OS doctor MCP have available right now?
> Call `get_capabilities` and summarize the platform, elevation status, and the
> tools I can use.
> 
> <img src="../tools/tool-osdoctor-01.jpg" width="90%" alt="Os Doctor MCP">

> Show me a quick system health snapshot: operating system, hostname, uptime,
> top 5 processes by memory, and any recent Critical or Error system log
> entries from the last 24 hours. List every tool you called.

> Check the Windows Update service and the Windows Time service. Report whether
> they are running, their startup type if available, and any recent related log
> entries.

> Has my computer had unexpected shutdowns, crashes, or recent boot problems?
> Inspect boot history and relevant system event logs, then summarize the
> findings with timestamps.

> If an NVIDIA GPU is present, report GPU model, driver, VRAM usage,
> temperature, and utilization. If not present, report that clearly. Also
> summarize DirectX/display adapter information if available.
> 
> <img src="../tools/tool-osdoctor-02.jpg" width="90%" alt="Os Doctor MCP">

<a id="mcp-os-doctor-troubleshooting"></a>
### Solução de problemas do mcp-os-doctor

| Problema | Causa e correção |
| --- | --- |
| O serviço está offline | **Command** deve ser o caminho absoluto de `McpOsDoctor.Server.exe`. |
| As origens do log de eventos ou os dados dos sensores estão incompletos | Algumas origens e todos os dados dos sensores exigem privilégios de Administrador. O servidor é executado com elevação (por exemplo, por meio de `gsudo`), e o comando Custom é atualizado de acordo. |
| `get_gpu_info` ou `get_directx_info` não retorna nada | `get_gpu_info` depende de `nvidia-smi` e `get_directx_info` de `dxdiag`. Sistemas sem esses componentes os informam como ausentes. |
| Os dados dos sensores persistem após uma reinicialização | O monitoramento dos sensores mantém estado durante a execução do servidor. O servidor armazena os dados coletados em `%TEMP%/mcp-os-doctor/`. |
| A lista de ferramentas mudou após uma atualização | **Refresh** nas configurações de MCP a recarrega. |

---

<a id="3-windows-mcp-server"></a>
## 3. windows-mcp-server

<a id="features-and-source-1"></a>
### Recursos e origem

[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) é um pequeno servidor MCP em Python que disponibiliza ferramentas de informações do sistema Windows:

| Ferramenta | Finalidade |
| --- | --- |
| `Windows-system-info` | Sistema operacional, edição, versão, arquitetura, nome do host |
| `Windows-last-boot-time` | Carimbo de data e hora da última inicialização |
| `Windows-uptime` | Tempo de atividade desde a última inicialização |
| `Windows-drives` | Letras de unidade disponíveis |
| `Windows-drive-status` | Espaço usado/livre de uma unidade |
| `Windows-drives-status-simple` | Espaço usado/livre de unidades separadas por vírgula |
| `Windows-memory-info` | RAM total, disponível e usada |
| `Windows-network-info` | Endereços IPv4 por interface |
| `Windows-cpu-info` | Modelo da CPU, número lógico, frequência |
| `Windows-gpu-info` | Nomes das GPUs e versões do driver |
| `Windows-top-processes-by-memory` | Principais processos por uso de memória |
| `Windows-top-processes-by-cpu` | Principais processos por uso de CPU |

O servidor é leve e fornece instantâneos rápidos da máquina. Ele não oferece logs de eventos, consultas de status de serviços, histórico de falhas de inicialização nem monitoramento de sensores. Esses recursos pertencem ao mcp-os-doctor.

<a id="install-the-source"></a>
### Instalar a origem

A origem é clonada ou copiada para a pasta MCP do aplicativo:

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

O projeto requer o Python 3.13 ou mais recente. O `uv` resolve suas dependências na primeira execução, o que é a forma mais simples de executá-lo a partir do CairnMark.

Verificação do uv:

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

Um `uv` ausente é instalado da seguinte forma, seguido de uma reinicialização do PowerShell:

```powershell
winget install --id=astral-sh.uv -e
```

> A primeira inicialização pode baixar pacotes Python. Um ambiente sem acesso à Internet requer que as dependências sejam pré-instaladas no ambiente do projeto antes de o serviço ser adicionado.

O servidor não possui campos de formulário de configuração.

<a id="add-the-custom-service-1"></a>
### Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Valor impresso como `$Uv` (por exemplo, `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | Matriz JSON: `["--directory","[path to ClairnMark]\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Endpoint, nome de usuário e senha permanecem vazios.

Declaração equivalente em `services/mcp.json`:

```json
"windows-mcp-server": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\windows-mcp-server",
    "run",
    "mcp",
    "run",
    "main.py"
  ],
  "timeout_ms": 60000
}
```

O comando e o diretório usam os caminhos absolutos locais.

<a id="windows-mcp-server-test-prompts"></a>
### Prompts de teste do windows-mcp-server

> Give me a compact Windows system snapshot: OS version, hostname, uptime, CPU, GPU,
> total/used RAM, and all drive letters. List the exact MCP tools you called.
> 
> <img src="../tools/tool-wmcp-01.jpg" width="90%" alt="Windows MCP">

> Check drive C: free space, memory usage, and the top 5 processes by memory.
> Present the result as a short Markdown report.

> Which interfaces have IPv4 addresses on this machine, and what are the top 3
> CPU-consuming processes right now? If a tool returns structured data, summarize
> it clearly.

> Show GPU information and drive status for all drives reported by the drives
> tool. If any drive cannot be queried, report it without guessing.
> 
> <img src="../tools/tool-wmcp-02.jpg" width="90%" alt="Windows MCP">

<a id="windows-mcp-server-troubleshooting"></a>
### Solução de problemas do windows-mcp-server

| Problema | Causa e correção |
| --- | --- |
| `ENOENT` ou status offline | **Command** não é o caminho absoluto de `uv.exe`, ou o caminho de `--directory` está incorreto. |
| Primeira inicialização lenta | O `uv` resolve as dependências na primeira execução. O tempo limite é aumentado para `120000` ms. |
| Falha no download de dependência | O comando é executado manualmente no PowerShell para mostrar o erro completo, com `Ctrl+C` depois de ele ser iniciado. Ver o comando abaixo. |
| Exposição de informações do sistema | O servidor informa informações do sistema local e não é exposto a clientes não confiáveis. |
| Os nomes das ferramentas mudaram após uma atualização | **Refresh** nas configurações de MCP os recarrega. Somente as subferramentas necessárias são ativadas novamente. |

```powershell
uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
```

---

<a id="4-choosing-between-the-two-tools"></a>
## 4. Escolher entre as duas ferramentas

| Necessidade | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Instantâneo rápido de sistema/unidade/memória/CPU | Sim | Sim |
| Consultas ao Windows Event Log | Sim | Não |
| Status dos serviços do Windows | Sim | Não |
| Histórico de inicialização/desligamento/falha | Sim | Não |
| Diagnóstico de GPU/DirectX | Sim (dependente de nvidia-smi/dxdiag) | Somente nomes de GPUs/drivers |
| Monitoramento de sensores de hardware | Sim | Não |
| Implementação simples com Python/uv | Não (binário .NET) | Sim |
| Melhor para solução aprofundada de problemas | Sim | Somente instantâneo básico |

Para o chat normal, apenas a ferramenta necessária é ativada. As duas são ativadas ao comparar a cobertura ou quando se deseja um instantâneo rápido e um diagnóstico aprofundado do Windows ao mesmo tempo.

---

<a id="5-test-examples-for-both-tools"></a>
## 5. Exemplos de teste para as duas ferramentas

Os testes se aplicam depois que os dois serviços Custom são ativados e suas subferramentas necessárias são selecionadas. Cada prompt solicita ao modelo que informe os nomes exatos das ferramentas que chamou.

<a id="a-capability-and-snapshot-comparison"></a>
### A. Comparação de recursos e de instantâneos

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Resultado esperado:** o modelo separa as chamadas `custom::mcp-os-doctor::*` e `custom::windows-mcp-server::*`, informa os fatos do sistema sobrepostos e observa diferenças de formato ou de detalhe.

<a id="b-process-and-resource-pressure-check"></a>
### B. Verificação de processos e de pressão sobre os recursos

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Resultado esperado:** dois instantâneos independentes de processos, com atribuição clara. Pequenas diferenças são normais, porque a amostragem da CPU é sensível ao tempo.

<a id="c-deep-windows-troubleshooting-mcp-os-doctor-focused"></a>
### C. Solução aprofundada de problemas do Windows (com foco no mcp-os-doctor)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Resultado esperado:** somente chamadas de ferramentas do mcp-os-doctor, com carimbos de data e hora, estados dos serviços e evidências derivadas dos logs. O modelo evita suposições quando uma origem de log ou uma permissão não está disponível.

<a id="d-quick-local-inventory-windows-mcp-server-focused"></a>
### D. Inventário local rápido (com foco no windows-mcp-server)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Resultado esperado:** somente chamadas de ferramentas do windows-mcp-server, com um relatório compacto dos detalhes de unidades, memória, rede e processos.

<a id="e-safe-negativeedge-case-test"></a>
### E. Teste seguro de caso negativo/de limite

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Resultado esperado:** o mcp-os-doctor informa com clareza as dependências indisponíveis (`nvidia-smi`, elevação, suporte a sensores). O windows-mcp-server não é usado para inventar leituras de sensores.

---

Para o comportamento global do MCP, ver **[MCP tool handling](./mcp-tools.md)**.