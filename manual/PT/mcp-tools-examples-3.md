# Exemplo de ferramenta MCP personalizada: Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-3.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="../FR/mcp-tools-examples-3.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-3.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="./mcp-tools-examples-3.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="34"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-3.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

O [Time MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/time) oficial é instalado e configurado diretamente no CairnMark. Ele retorna a hora atual em um fuso horário IANA e converte uma hora entre dois fusos horários IANA. Não requer chave de API nem conta externa. Suas duas ferramentas acrescentam um pequeno custo de prompt.

Trata-se de um serviço **Custom** do CairnMark e não é adicionado ao OpenCode nem ao llama.cpp. O cache do uv e o arquivo privado `services/mcp.json` são dados locais. Um clone novo do repositório exige que eles sejam recriados.

---

## 1. Preparar o CairnMark

Primeiro é feita a instalação normal do CairnMark. O PowerShell é aberto na raiz do repositório e o caminho absoluto do projeto é mantido para os comandos seguintes:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

O serviço é adicionado por meio de **Add new custom MCP service**, no ícone de ferramenta abaixo do campo de entrada do chat, em **Home**. Depois de o serviço ser aceito:

1. O switch pai Custom dele é ativado.
2. O serviço é expandido e `get_current_time` e `convert_time` são ativadas.
3. **Save** nas configurações de MCP armazena a configuração.
4. Um clique com o botão direito no ícone da ferramenta ativa o uso global da ferramenta, seguido de um save.

**Command** recebe um caminho absoluto de executável e **Args** um array JSON válido.

---

## 2. Instalar Python e uv

O servidor Time usa o Python e o executável `uvx` fornecido pelo uv. Verificação das instalações atuais:

```powershell
py --version
uv --version
uvx --version
```

O uv ou o uvx ausente é instalado com o Windows Package Manager:

```powershell
winget install --id=astral-sh.uv -e
```

O PowerShell é fechado e reaberto após a instalação, a raiz do repositório é aberta novamente e `$ProjectRoot` é recriado. O caminho absoluto do executável:

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

## 3. Preparar o servidor Time local da aplicação

O cache local de pacotes é criado em `mcp_tools/time` e o servidor é pré-carregado:

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

O último comando inicia o servidor MCP stdio e aguarda um cliente. `Ctrl+C` o interrompe após a conclusão do download e a inicialização do servidor. A instalação em cache permanece.

O valor JSON em uma linha para o campo **Args** do CairnMark:

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

A linha completa da saída, incluindo os colchetes de abertura e fechamento, é copiada. O formulário aceita apenas um array JSON de strings, portanto `$TimeArgs`, `$TimeCache` e outros nomes de variáveis do PowerShell não são entradas válidas.

Para uma instalação do CairnMark em `E:\!Works\AI\!Applications\ClairnMark`, **Args** contém:

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

O exemplo usa barras normais, que evitam o escape JSON das barras invertidas do Windows. A saída gerada pelo PowerShell pode conter barras invertidas escapadas, o que também é JSON válido.

O servidor não é instalado no ambiente virtual principal do CairnMark. O pacote e o ambiente permanecem em `mcp_tools/time/cache`.

---

## 4. Adicionar o serviço Custom

| Campo | Valor |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Valor impresso como `$Uvx` |
| Args | JSON completo em uma linha impresso pelo comando da seção 3 |

Endpoint, nome de usuário e senha permanecem vazios. O argumento `--offline` faz com que as execuções normais usem o cache local da aplicação e ignore a verificação no PyPI.

`--local-timezone` não faz parte de **Args**. Depois de o nome `Time` ser inserido, a lista suspensa **Local IANA timezone** aparece abaixo dos campos de conexão. Seu padrão é `Europe/Budapest`. O CairnMark acrescenta a opção e o valor salvos ao iniciar o servidor, equivalente a `--local-timezone=Europe/Budapest`. O valor é um nome de fuso horário IANA, como `Europe/Budapest`, `America/New_York` ou `Asia/Tokyo`, e não uma abreviatura como `CET` ou `EST`.

O fuso horário local define o que um "agora" não qualificado significa. `get_current_time` ainda aceita qualquer fuso horário IANA válido em uma solicitação.

---

## 5. Prompts de teste

Teste da hora atual:

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Teste de conversão:

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

Teste do fuso horário local:

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

Com **Local IANA timezone** alterado para `America/New_York` e o serviço salvo, o teste do fuso horário local retorna o novo fuso horário. O campo **Args** permanece inalterado.

---

## 6. Solução de problemas

| Problema | Causa e correção |
| --- | --- |
| `spawn ... ENOENT` | **Command** não é o caminho absoluto impresso como `$Uvx`. |
| **Args must be a JSON array of strings** | O campo contém uma variável do PowerShell, um comando, um caminho simples ou um JSON malformado. O array completo em uma linha da seção 3 é colado, e cada item usa aspas duplas. |
| Erro do uv offline | O cache está incompleto. `--offline` é removido temporariamente, o serviço é iniciado uma vez com êxito e o argumento é restaurado. O valor **Args** online temporário começa com `"--isolated"`. |
| Erro de fuso horário | O valor da configuração não é um nome de fuso horário IANA válido. Nomes como `Europe/Budapest` são válidos; nomes de exibição e abreviaturas não são. |
| Diferença de hora inesperada | Os deslocamentos de fuso horário mudam conforme as regras de horário de verão. Aplica-se o resultado da ferramenta, e não uma diferença fixa entre dois locais. |

---

## 7. Atualizar a instalação local

O cache é atualizado executando novamente o comando online com `--refresh`, seguido de `Ctrl+C` após a inicialização:

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Após uma atualização, **Refresh** nas configurações de MCP recarrega a lista de ferramentas. As ferramentas recém-adicionadas ou renomeadas são analisadas antes de serem ativadas.

Quanto aos switches globais, limites de execução, status do serviço, comportamento de atualização e solução geral de problemas, consulte **[MCP tool handling](./mcp-tools.md)**. Os exemplos de Wikipedia e Yahoo Finance estão em **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.