# Instalação e configuração do LanguageTool MCP

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

O CairnMark conecta-se a um servidor LanguageTool local já em execução por meio do wrapper não oficial [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server). O wrapper usa MCP sobre stdio e encaminha as verificações para a API HTTP local do LanguageTool.

Pressupõe-se que o LanguageTool esteja disponível em `http://127.0.0.1:8081`. A própria instalação e configuração ficam fora deste guia.

> **Requisito de processamento local:** A URL base da API do LanguageTool no formulário de configuração é definida explicitamente como `http://127.0.0.1:8081/v2`. O endpoint padrão do wrapper é um servidor LanguageTool externo. Com a URL local, o texto verificado permanece na máquina e nenhuma chave de API é necessária.

O LanguageTool verifica ortografia, gramática, pontuação e estilo. Ele não traduz texto.

---

## 1. Requisitos

- Um servidor LanguageTool local em execução na porta `8081`
- Git
- Node.js 18 ou mais recente e npm
- CairnMark capaz de iniciar serviços Custom MCP locais

Verificação do Node.js e da API local do LanguageTool no PowerShell:

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

O teste da API retorna uma resposta JSON com uma coleção `matches`. Uma solicitação do navegador a `http://127.0.0.1:8081/` que retorna "Missing arguments" é normal, porque o endereço raiz não é uma operação de API.

---

## 2. Instalar o wrapper MCP

O PowerShell é aberto na raiz do repositório do CairnMark:

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` aplica atualizações de segurança compatíveis de dependências. `npm audit fix --force` exige antes uma revisão e um teste das alterações de dependências que quebram compatibilidade.

Verificação do servidor stdio compilado e do Node.js:

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` retorna `True`. Os caminhos absolutos impressos são usados na configuração do CairnMark.

---

## 3. Adicionar o serviço Custom MCP ao CairnMark

**Home → MCP settings → Add new custom MCP service** recebe estes valores:

| Campo | Valor |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Caminho absoluto impresso como `$Node` |
| Args | Matriz JSON contendo o caminho absoluto de `dist\index.js` |

O nome é inserido exatamente como mostrado, porque o CairnMark o usa para carregar o formulário de configuração correspondente.

O PowerShell gera o valor de Args, o que evita digitar barras invertidas Windows escapadas:

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Apenas como exemplo:

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Endpoint, nome de usuário e senha permanecem vazios. O serviço comunica-se com o CairnMark por meio de stdio.

**Add tool** adiciona o serviço. A descoberta de ferramentas não envia texto ao LanguageTool.

---

## 4. Salvar a configuração local do LanguageTool

Depois que o serviço Custom aparece, seu formulário de configuração recebe estes valores:

| Campo de configuração | Valor local | Finalidade |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Encaminha as verificações para a API local do LanguageTool |
| Maximum text length | `40000` | Limita o tamanho de uma solicitação de verificação |

**Save** no formulário de configuração armazena os valores para este serviço MCP. O CairnMark os transmite ao wrapper quando inicia o processo. Não são necessárias variáveis de ambiente de usuário ou do sistema Windows.

A URL local inclui `/v2`. Sem a URL local salva, o wrapper usa um endpoint externo do LanguageTool.

Depois que a configuração do serviço é salva:

1. O serviço pai Custom é ativado.
2. `languagetool-mcp-server` é expandido e as subtools do LanguageTool necessárias são ativadas.
3. **Save** armazena a configuração.
4. Um clique com o botão direito no botão da ferramenta de chat ativa o uso global de ferramentas, seguido de mais um salvamento.

**Status check** aplica-se após o servidor LanguageTool local ser iniciado ou parado. **Refresh** aplica-se somente quando o wrapper adiciona, remove ou renomeia ferramentas.

O wrapper atualmente disponibiliza estas ferramentas:

| Ferramenta | Finalidade |
| --- | --- |
| `lt_check_text` | Correspondências completas de ortografia, gramática, pontuação e estilo |
| `lt_check_text_summary` | Resumo compacto de problemas para textos mais longos |
| `lt_list_languages` | Idiomas compatíveis com o servidor conectado |

---

## 5. Testar pelo chat

A descoberta é verificada primeiro, sem enviar um documento:

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="CairnMark chat workspace">

Teste curto de correção:

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="CairnMark chat workspace">

Exemplo em alemão:

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="CairnMark chat workspace">

Trecho de documento mais longo:

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

Um código de idioma explícito é preferível. O aviso do fastText na inicialização do LanguageTool significa que a detecção automática de idioma é menos confiável. As verificações com um idioma especificado não são afetadas.

Um documento carregado completo exige primeiro a extração de texto, e seções gerenciáveis são enviadas ao LanguageTool. As correções são revisadas antes de o original ser substituído, porque as sugestões do LanguageTool são diagnósticos e não edições garantidas.

O wrapper exclui blocos de código delimitados, tabelas GFM, blocos HTML e sintaxe Markdown das verificações de texto corrido. O texto corrido de células de tabela que precisa de correção é verificado separadamente.

---

## 6. Atualização e solução de problemas

O wrapper é atualizado a partir de seu diretório de instalação:

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

**Refresh** nas configurações de MCP recarrega então a lista de ferramentas. Os nomes das ferramentas descobertas são revisados antes de qualquer nova ferramenta ser ativada.

| Problema | Causa e solução |
| --- | --- |
| `node` is not recognized | O Node.js 18 ou mais recente está instalado, o PowerShell foi reaberto e o caminho absoluto de `(Get-Command node).Source` foi usado. |
| `dist\index.js` está ausente | `npm install` e `npm run build` foram executados no diretório MCP clonado. |
| O serviço MCP está offline | Command é o caminho absoluto do Node.js e Args é uma matriz JSON válida em uma linha contendo o caminho absoluto do servidor. |
| LanguageTool connection refused | O servidor LanguageTool local está iniciado e `http://127.0.0.1:8081/v2/check` foi verificado com o teste do PowerShell na seção 1. |
| As verificações usam o servidor errado | A **LanguageTool API base URL** salva inclui `/v2`. A configuração do serviço é salva e **Status check** é repetido. |
| A detecção automática de idioma é ruim | Um código explícito, como `en-US`, `de-DE` ou `hu-HU`, é informado. |
| Um idioma não está disponível | `lt_list_languages` lista os idiomas da instalação do LanguageTool conectada. O wrapper usa apenas esses. |
| Uma entrada grande falha | O texto é dividido em seções inferiores ao **Maximum text length** salvo. |

Quanto aos interruptores globais, ao escopo automático de ferramentas, aos limites de execução e ao comportamento de atualização, consulte **[MCP tool handling](./mcp-tools.md)**.