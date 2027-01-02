# Exemplos de instalação e teste do MinerU MCP

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Quatro opções do MinerU MCP estão disponíveis para o CairnMark:

1. `mineru-selfhosted-mcp`: uma bridge para uma API MinerU sob controle do usuário
2. `mineru-mcp`: o pacote comunitário mais antigo, com modos local e de nuvem
3. `mineru-open-mcp`: o serviço MCP de nuvem oficial do MinerU
4. `mineru-fastmcp-wrapper`: um pequeno wrapper local para um endpoint MinerU síncrono compatível

Os comandos a seguir são apenas instruções. O CairnMark não instala automaticamente nenhum desses pacotes, e o repositório não contém pacotes MCP baixados, declarações de serviço privado, tokens nem documentos gerados.

As descrições dos pacotes estão disponíveis no PyPI para [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) e [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/). A API self-hosted atual está documentada no [repositório oficial do MinerU](https://github.com/opendatalab/MinerU).

> **Privacidade dos documentos:** `mineru-open-mcp` envia documentos para a nuvem do MinerU. `mineru-selfhosted-mcp`, `mineru-mcp` no modo local e o wrapper enviam documentos exatamente para o endereço de API salvo nos campos de configuração do CairnMark. O endereço é verificado antes de o serviço ser ativado.

## Comparação

As opções MCP permitem que o MinerU seja chamado pelo assistente de chat, de modo que não é necessário um fluxo separado de upload e cópia manual.

| Opção | Local de processamento | Principal vantagem | API compatível | Uso mais indicado | Principal limitação |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Servidor self-hosted local ou remoto | Conjunto de ferramentas mais completo (health, parsing, uploads em etapas, bibliotecas, manutenção) e a melhor automação | APIs MinerU atuais baseadas em tarefas, como `/v1/tasks` | Fluxos repetidos com documentos privados controlados pelo chat | Mais ferramentas e mais configuração do que um upload simples exige |
| `mineru-mcp` | API local no modo local, nuvem no modo remoto | Interface com duas ferramentas e descoberta de idiomas de OCR | APIs locais legadas que expõem `/file_parse` | Testar uma implantação MinerU compatível mais antiga | A versão 1.0.0 exige soluções alternativas para dependências e stdio e não faz parsing por meio do MinerU 4.1.7 |
| `mineru-open-mcp` | Nuvem do MinerU | Serviço oficial sem servidor MinerU local a manter | API de nuvem do MinerU | Testes rápidos com arquivos públicos ou não confidenciais | Os documentos saem da máquina. O modo Flash tem limites de arquivo e de saída |
| `mineru-fastmcp-wrapper` | O servidor MinerU configurado | Código pequeno e auditável, com uma ferramenta focada | `/file_parse` ou `/v1/file_parse` síncronos | Uma API personalizada ou legada com formato de resposta conhecido | Exige adaptação para APIs baseadas em tarefas e outros formatos de resposta |
| MinerU local sem MCP | Servidor MinerU local | Menos componentes, dependências e camadas de protocolo | O que o cliente de upload local suportar diretamente | Uploads pontuais que exigem apenas o documento convertido | O assistente não pode iniciar o parsing, selecionar ferramentas, verificar o status nem automatizar etapas posteriores |

Para um único documento enviado, o MinerU local direto, sem MCP, costuma ser a melhor escolha. Ele inicia mais rápido, tem menos pontos de falha, evita a sobrecarga de seleção de ferramentas e de contexto e mostra os erros da API de forma mais direta. O MCP se aplica quando o assistente escolhe documentos repetidamente, inicia o parsing, inspeciona o health, processa vários arquivos ou continua automaticamente com o Markdown retornado. Para o MinerU 4.1.7, `mineru-selfhosted-mcp` oferece esses recursos automatizados.

---

## 1. Preparar o PowerShell e o uv

O PowerShell é aberto na raiz do repositório do CairnMark:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Verificação do Python e do uv:

```powershell
py --version
uv --version
uvx --version
```

Se o uv estiver ausente, ele é instalado da seguinte forma, seguido de uma reinicialização do PowerShell e de uma recriação de `$ProjectRoot`:

```powershell
winget install --id=astral-sh.uv -e
```

O campo **Command** do CairnMark sempre recebe um caminho absoluto:

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

**Home → MCP settings → Add new custom MCP service** adiciona cada serviço. O nome do serviço é inserido exatamente como mostrado neste guia, porque o nome seleciona o painel de configuração correspondente. Depois que um novo serviço é salvo, **Refresh** carrega suas ferramentas, as subferramentas necessárias são ativadas e as configurações do MCP são salvas.

---

## 2. Bridge self-hosted: `mineru-selfhosted-mcp`

Esta é a opção recomendada quando a API MinerU é executada na máquina local ou em um servidor sob controle do usuário. O pacote atual oferece ferramentas de health, documentos, diretórios, upload em etapas, idiomas de OCR e limpeza.

### Preparar o cache do uv

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

`Ctrl+C` interrompe o servidor depois que o pacote é baixado e o servidor stdio é iniciado. O valor de Args para o modo offline:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

### Valores do serviço no CairnMark

| Campo | Valor |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Caminho absoluto impresso como `$Uvx` |
| Args | JSON completo em uma linha, impresso acima |

O painel de configuração fornece esses valores ao processo iniciado:

| Campo de configuração | Valor de teste local | Valor de teste self-hosted remoto |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (current releases) | Vazio, salvo se exigido | Token do servidor, se exigido |
| MinerU API token (legacy releases) | Vazio | Somente para uma release que documente um token |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Off | Off, a menos que a bridge precise usar um proxy configurado |
| Log directory | Caminho absoluto local opcional | Caminho absoluto local opcional |
| Published download directory | Vazio para stdio local | Definido somente para o modo HTTP hospedado |
| Published download base URL | Vazio para stdio local | URL de download pública para o modo HTTP hospedado |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio` quando o CairnMark inicia a bridge |
| HTTP bind host / port | Padrões | Usado somente quando o servidor MCP é hospedado separadamente |
| Staged upload directory | Opcional | Diretório no lado do servidor no modo HTTP hospedado |

**A MinerU API base URL é sempre definida explicitamente.** Algumas releases publicadas usam como padrão um endereço IP externo, e um endereço omitido pode enviar documentos para um servidor fora do controle do usuário. As releases atuais usam uma API key e as releases mais antigas, um API token. Somente o campo compatível com a release instalada é definido.

Uma API remota é verificada primeiro, sem enviar um documento:

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

Uma VPN, um túnel SSH ou um proxy reverso HTTPS é preferível. Uma API MinerU sem autenticação não é exposta diretamente à internet pública.

### Prompts de teste

Teste somente de health:

> Call `mineru_health`. Report the configured API address, response status, and
> service version or capabilities. Do not upload or parse a document.

Teste de parsing local:

> Parse the local document at `C:/absolute/path/test.pdf`. Return Markdown,
> preserve headings and tables, and report the exact MinerU tool called,
> elapsed time, completed file count, and failed file count.

Teste da bridge remota:

> Use the configured self-hosted MinerU service to parse
> `C:/absolute/path/test.pdf`. Return only the first two headings and the first
> paragraph, then report whether a ZIP or download URL was created.

Teste de limpeza:

> List what the MinerU log cleanup tool would remove when keeping the last
> seven days. Do not delete anything unless the tool supports a dry run; if it
> does not, explain that and stop.

---

## 3. Pacote comunitário: `mineru-mcp`

O pacote oferece `parse_documents` e `get_ocr_languages`. Seu modo local é ativado pelo campo de configuração **Use local MinerU API**. O PyPI contém pacotes e forks com nomes semelhantes. Verifica-se que o pacote instalado é exatamente [`mineru-mcp`](https://pypi.org/project/mineru-mcp/), e seu mantenedor e suas rotas são revisados antes de arquivos privados serem processados.

### Instalar em um ambiente isolado local da aplicação

```powershell
$CommunityRoot = Join-Path $ProjectRoot "mcp_tools\mineru-mcp"
$CommunityVenv = Join-Path $CommunityRoot ".venv"
New-Item -ItemType Directory -Path $CommunityRoot -Force | Out-Null

py -m venv $CommunityVenv
$CommunityPython = Join-Path $CommunityVenv "Scripts\python.exe"
& $CommunityPython -m pip install --upgrade pip
& $CommunityPython -m pip install "mineru-mcp==1.0.0" "pydantic==2.13.5"
& $CommunityPython -m mineru.cli --help
```

A saída da ajuda confirma que o pacote é importado com sucesso, sem iniciar o servidor.

### Valores do serviço no CairnMark

| Campo | Valor |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Caminho absoluto armazenado em `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Valores de configuração para um serviço local:

| Campo de configuração | Valor |
| --- | --- |
| Use local MinerU API | On |
| Local MinerU API base URL | `http://127.0.0.1:8100` para o exemplo local do MinerU 4.1.7 |
| Remote MinerU API base URL | Padrão. Ignorado no modo local |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

A CLI do pacote grava banners de inicialização na saída padrão, o que corrompe o protocolo MCP stdio. O valor de Args alternativo acima inicia o servidor diretamente e mantém a saída padrão reservada para as mensagens MCP. A versão 1.0.0 também se recusa a iniciar sem uma API key, inclusive no modo local. O placeholder `local`, não vazio, satisfaz essa verificação de inicialização e não é enviado para a rota local `/file_parse`.

`mineru-mcp==1.0.0` instala um SDK MCP mais antigo, incompatível com o Pydantic 2.14. A fixação do Pydantic na versão 2.13.5 evita uma falha durante a importação. Um ambiente local da aplicação já existente é reparado com:

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

A fixação corrige apenas a inicialização do processo. O pacote comunitário envia documentos para `/file_parse`, enquanto o MinerU 4.1.7 expõe seu fluxo de processamento por meio de `/v1/tasks`. Portanto, o pacote comunitário não consegue fazer parsing de documentos com a API MinerU 4.1.7 `http://127.0.0.1:8100`, embora `/v1/health` informe que está saudável. `mineru-selfhosted-mcp` oferece suporte a essa API. Testar o pacote comunitário exige uma API MinerU legada que implemente `/file_parse`.

Prompts de teste:

> Call `get_ocr_languages` and show five language codes, including English if
> available. Do not parse a document.

> Using local API mode, parse `C:/absolute/path/test.pdf` with OCR disabled and
> language `en`. Return the Markdown title and first paragraph, and state the
> output directory.

---

## 4. Serviço oficial de nuvem: `mineru-open-mcp`

Este é o pacote MCP oficial do MinerU. Ele não é self-hosted e envia o documento selecionado para a nuvem do MinerU. Sem um token, ele usa o modo Flash: saída somente em Markdown, com no máximo 20 páginas e 10 MB. A [documentação da API do MinerU](https://mineru.net/apiManage/docs) descreve esses limites do Flash. O modo não é adequado para documentos confidenciais.

### Preparar o cache do uv

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

`Ctrl+C` interrompe o servidor. O valor de Args para o modo offline:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

### Valores do serviço no CairnMark

| Campo | Valor |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Caminho absoluto impresso como `$Uvx` |
| Args | JSON completo em uma linha, impresso acima |

| Campo de configuração | Valor |
| --- | --- |
| MinerU cloud API token | Vazio para o modo Flash; caso contrário, o token pessoal |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Ignorado no modo stdio |

Teste no modo Flash com um documento não confidencial:

> Parse pages 1-2 of `C:/absolute/path/public-test.pdf` using MinerU Flash mode.
> Return the Markdown headings, identify the called tool, and report any cloud
> URL or locally saved output path.

Teste com URL remota:

> Parse the first two pages of this public PDF URL into Markdown. Preserve
> tables and formulas and list the exact MinerU tool called: `PUBLIC_PDF_URL`.

---

## 5. Wrapper FastMCP mínimo: `mineru-fastmcp-wrapper`

O wrapper se aplica quando uma API self-hosted expõe uma rota multipart síncrona compatível com `/file_parse` ou `/v1/file_parse`. A API geral `/v1/tasks` do MinerU 4.x usa etapas de criação, upload, polling e download. `mineru-selfhosted-mcp` oferece suporte a essa API, e o wrapper leve permanece sem extensão.

Um ambiente isolado é criado:

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Um ambiente de wrapper criado com o Pydantic 2.14 é reparado antes de o servidor ser iniciado:

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

O FastMCP 2.11.2 instala o MCP SDK 1.10.1, que importa um helper interno do Pydantic removido no Pydantic 2.14. A fixação na versão 2.13.5 mantém o SDK importável.

O wrapper é salvo como `mcp_tools/mineru-fastmcp-wrapper/server.py`:

```python
import io
import os
import zipfile
from pathlib import Path

import httpx
from fastmcp import FastMCP


mcp = FastMCP("MinerU local wrapper")


@mcp.tool
def parse_document(file_path: str) -> str:
    """Parse one local document through the configured MinerU endpoint."""
    source = Path(file_path).resolve(strict=True)
    base_url = os.environ["MINERU_BASE_URL"].rstrip("/")
    parse_path = os.getenv("MINERU_PARSE_PATH", "/file_parse")
    timeout = float(os.getenv("MINERU_TIMEOUT", "1800"))
    token = os.getenv("MINERU_API_TOKEN", "").strip()
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    with source.open("rb") as document:
        response = httpx.post(
            f"{base_url}{parse_path}",
            headers=headers,
            files={"files": (source.name, document, "application/octet-stream")},
            timeout=timeout,
        )
    response.raise_for_status()
    if response.content.startswith(b"PK"):
        with zipfile.ZipFile(io.BytesIO(response.content)) as archive:
            markdown_name = next(
                name for name in archive.namelist() if name.endswith(".md")
            )
            markdown = archive.read(markdown_name).decode("utf-8", "replace")
    else:
        payload = response.json()
        results = payload.get("results") or []
        markdown = results[0].get("md_content", "") if results else ""
    if not markdown.strip():
        raise RuntimeError("MinerU response did not contain Markdown")
    output_dir = Path(os.getenv("OUTPUT_DIR", "./mineru-out"))
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"{source.stem}.md"
    output_path.write_text(markdown, encoding="utf-8")
    return f"{markdown}\n\nSaved to: {output_path.resolve()}"


if __name__ == "__main__":
    mcp.run()
```

Uma inicialização do wrapper, seguida de `Ctrl+C` quando ele atinge o estado de espera do stdio:

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

### Valores do serviço no CairnMark

| Campo | Valor |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Caminho absoluto armazenado em `$WrapperPython` |
| Args | Matriz JSON contendo o caminho absoluto de `server.py` |

O PowerShell gera o campo Args, o que evita digitar barras invertidas escapadas:

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Campo de configuração | Valor |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Vazio, salvo se o serviço o exigir |
| Synchronous parse route | Corresponde à API: `/file_parse` ou `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Teste do wrapper:

> Use `parse_document` on `C:/absolute/path/test.pdf`. Return the Markdown
> title, the first paragraph, and the absolute saved Markdown path.

---

## 6. Atualização, segredos e solução de problemas

Os valores de configuração são passados somente ao processo MCP iniciado. Os campos do tipo senha são armazenados criptografados e não aparecem nem em Args nem no formulário após a gravação.

O timeout do CairnMark é medido em milissegundos. `1800000` corresponde ao timeout de parsing comum de 1800 segundos dos pacotes.

| Problema | Causa e correção |
| --- | --- |
| `spawn ... ENOENT` | **Command** não é um caminho absoluto de executável. |
| **Args must be a JSON array of strings** | A matriz JSON em uma linha está malformada, ou o nome de uma variável do PowerShell foi colado em vez de sua saída. |
| Uma verificação de health é bem-sucedida, mas o parsing falha | Uma verificação de health bem-sucedida não comprova a compatibilidade da API. As rotas esperadas pelo pacote MCP instalado são comparadas com a versão do servidor MinerU. |
| Uma inicialização do uv offline falha | O comando de cache online é executado novamente e tem sua inicialização permitida, seguido de `Ctrl+C`. Em seguida, os Args `--offline` são restaurados. |
| As ferramentas mudaram após uma atualização do pacote | **Refresh** nas configurações do MCP recarrega a lista de ferramentas. Os nomes das ferramentas recém-descobertas são revisados antes de serem ativados. |

Para as chaves globais de ferramentas, o escopo automático rápido, os limites de execução e o comportamento de atualização dos serviços, consulte **[MCP tool handling](./mcp-tools.md)**.