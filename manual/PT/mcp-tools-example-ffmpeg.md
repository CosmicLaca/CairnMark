# Exemplo de ferramenta MCP personalizada: ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="../FR/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="30"></a> | <a href="../IT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="./mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="34"></a> | <a href="../NL/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <sub>FRA</sub> | <sub>ITA</sub> | <sub>SPA</sub> | <ins>**POR**</ins> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

O [ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) é instalado e configurado como um serviço MCP **Custom** do CairnMark. Ele expõe operações locais do FFmpeg como ferramentas MCP. Um modelo de chat capaz pode, então, pesquisar, inspecionar, cortar, concatenar, redimensionar, sobrepor, reproduzir e extrair quadros de arquivos de mídia locais.

O serviço é adicionado somente ao CairnMark, não ao OpenCode nem ao llama.cpp. O pacote instalado, o ambiente virtual local e a declaração privada em `services/mcp.json` são dados locais. Um clone novo do repositório exige que eles sejam recriados.

> **Segurança e escopo:** o ffmpeg-mcp lê e grava arquivos de mídia locais e invoca binários locais do FFmpeg/FFplay. Somente as subferramentas necessárias devem ser ativadas, com prompts confiáveis. O CairnMark e o servidor MCP não devem ser expostos em interfaces não confiáveis.

> **Nota sobre a licença:** o ffmpeg-mcp é licenciado sob MIT na origem, o que é compatível com a política de dependências com licenças permissivas do CairnMark.

---

## 1. Pré-requisitos

### FFmpeg / FFplay

O ffmpeg-mcp requer `ffmpeg` e `ffplay` no `PATH`. Verificação no PowerShell:

```powershell
ffmpeg -version
ffplay -version
```

Uma instalação ausente é resolvida instalando o FFmpeg (a compilação completa inclui o `ffplay`) e reabrindo o PowerShell. No Windows, as opções comuns são winget, Chocolatey ou uma compilação estática manual colocada no `PATH`.

### uv e Python

O projeto de origem usa `uv` e declara `requires-python >=3.10`. No Windows, um interpretador Python 3.13 estável é preferido para a primeira instalação. Interpretadores mais recentes (por exemplo, Python 3.15) podem não conseguir compilar dependências como `pydantic-core`.

Verificação do uv:

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Instalação de um `uv` ausente:

```powershell
winget install --id=astral-sh.uv -e
```

O PowerShell é fechado e reaberto após a instalação.

---

## 2. Instalar o ffmpeg-mcp na pasta do aplicativo

O PowerShell é aberto na raiz do repositório do CairnMark:

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

A origem é clonada na pasta MCP do aplicativo:

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Um pré-aquecimento opcional cria um `.venv` local, instala as dependências e evita um timeout na primeira sonda:

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

O comando inicia um servidor MCP stdio que aguarda um cliente. `Ctrl+C` o interrompe depois que ele iniciou sem erros de dependência.

> Sem `--python 3.13`, o uv pode escolher um interpretador instalado mais recente. Quando as compilações de dependências falham, `--python 3.13` ou outro interpretador Python 3.10–3.13 compatível resolve o problema.

---

## 3. Esquema de configuração

O ffmpeg-mcp não possui campos de formulário de configuração do CairnMark. Ele usa os binários locais do FFmpeg do `PATH`.

---

## 4. Adicionar o serviço Custom

O ícone da ferramenta abaixo do campo de entrada do chat em **Home** abre as configurações de MCP, onde o serviço MCP Custom é adicionado manualmente.

| Campo | Valor |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` para a primeira execução sem pré-aquecimento) |
| Command | Valor impresso como `$Uv` (por exemplo, `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | Matriz JSON: `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Endpoint, nome de usuário e senha permanecem vazios.

Declaração equivalente em `services/mcp.json`:

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp",
    "run",
    "--python",
    "3.13",
    "ffmpeg-mcp"
  ],
  "timeout_ms": 60000
}
```

O comando e o diretório usam os caminhos absolutos locais. Um Python compatível dedicado pode substituir `3.13` pelo caminho absoluto de seu interpretador.

Após salvar:

1. A chave principal do `ffmpeg-mcp` Custom é ativada.
2. O serviço é expandido e somente as subferramentas necessárias são ativadas.
3. **Save** nas configurações de MCP armazena a configuração.
4. Um clique com o botão direito no ícone da ferramenta ativa o uso global da ferramenta, seguido de um salvamento.
5. **Refresh** é aplicado somente após uma atualização do ffmpeg-mcp que altere nomes de ferramentas ou esquemas.

---

## 5. Ferramentas disponíveis

O ffmpeg-mcp de origem atualmente expõe estas ferramentas:

| Ferramenta | Finalidade |
| --- | --- |
| `find_video_path` | Pesquisa recursivamente um diretório em busca de um arquivo de vídeo por nome completo ou parcial |
| `get_video_info` | Retorna metadados do vídeo, como duração, fps, codec, largura e altura |
| `clip_video` | Corta um vídeo por tempo de início/fim ou duração |
| `concat_videos` | Concatena vídeos. Usa o modo rápido quando os formatos são compatíveis |
| `play_video` | Reproduz vídeo/áudio por meio do `ffplay` |
| `overlay_video` | Sobreposiciona um vídeo sobre outro com posição/deslocamento |
| `scale_video` | Redimensiona um vídeo. `-2` preserva a proporção de aspecto |
| `extract_frames_from_video` | Extrai quadros como PNG/JPG/WEBP em um intervalo escolhido |

> O README de origem menciona suporte a macOS. No Windows, as ferramentas podem funcionar quando `ffmpeg`/`ffplay` estão instalados e acessíveis. O comportamento precisa ser verificado no ambiente de destino antes do uso em fluxos de trabalho importantes.

---

## 6. Exemplos de teste

Os testes se aplicam depois que o serviço está acessível e as subferramentas necessárias estão ativadas. Cada prompt pede ao modelo que informe os nomes exatos das ferramentas que chamou.

### A. Encontrar e inspecionar um vídeo

> Encontre um vídeo chamado `sample.mp4` em `D:\Media` (ou na pasta escolhida por mim) e,
> em seguida, inspecione-o e informe duração, resolução, fps e codec. Liste as ferramentas MCP
> exatas que você chamou.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Resultado esperado:** `find_video_path` seguido de `get_video_info`, com um caminho claro e um resumo dos metadados. Com vários arquivos correspondentes, o modelo informa qual deles selecionou.

### B. Cortar um segmento

> Use o ffmpeg-mcp para cortar `D:\Media\input.mp4` de 00:00:10 a 00:00:25 e
> informe o caminho do arquivo de saída. Diga qual ferramenta você usou e os parâmetros
> que passou.

**Resultado esperado:** uma chamada de `clip_video` com início/fim ou duração. O caminho de saída é informado exatamente.

### C. Extrair quadros

> Extraia um quadro por segundo de `D:\Media\input.mp4` para
> `D:\Media\frames`, em JPG, no máximo 10 quadros. Informe a pasta de saída e os
> detalhes da chamada da ferramenta.

**Resultado esperado:** `extract_frames_from_video` com `fps=1`, `format=1` (JPG), `total_frames=10`. A pasta de saída existe após a execução.

### D. Redimensionar e concatenar

> Redimensione `D:\Media\a.mp4` para largura 1280 preservando a proporção de aspecto e,
> em seguida, concatene a saída redimensionada com `D:\Media\b.mp4` em
> `D:\Media\joined.mp4`. Liste cada chamada de ferramenta em ordem.

**Resultado esperado:** `scale_video` seguido de `concat_videos`. Quando as entradas são incompatíveis para concatenação rápida, o modelo informa o resultado ou o erro da ferramenta sem fazer suposições.

### E. Teste seguro de caso extremo

> Tente reproduzir `D:\Media\missing-file.mp4` com o ffmpeg-mcp. Se falhar, informe
> o erro claramente e não invente resultados de reprodução.

**Resultado esperado:** um erro claro da ferramenta ou um resultado de não encontrado, sem saída de mídia inventada.

---

## 7. Solução de problemas

| Problema | Causa e solução |
| --- | --- |
| `MCP service is not accessible` / timeout na primeira sonda | O pré-aquecimento com `uv --directory ... run --python 3.13 ffmpeg-mcp`, seguido de `Ctrl+C` após a inicialização, resolve o problema. O timeout é aumentado para `120000` ms. |
| A compilação da dependência falha no Python 3.15+ | É usado um interpretador compatível, por exemplo, `--python 3.13`. O `.venv` com defeito é removido antes de nova tentativa. |
| `ffmpeg` ou `ffplay` não encontrado | Ambos os binários devem estar no `PATH`. O CairnMark é reaberto após uma alteração do PATH. |
| Arquivo não encontrado / saída incorreta | Os prompts usam caminhos absolutos. O modelo deve ter pesquisado o diretório pretendido. |
| `play_video` não abre janela ou falha em uma sessão remota/headless | O FFplay requer uma sessão local com capacidade de GUI. |
| A lista de ferramentas mudou após uma atualização | **Refresh** nas configurações de MCP atualiza a lista. |
| Prompt do firewall | O executável local `uv.exe`/Python é permitido conforme necessário. O próprio servidor MCP é executado por stdio. O uv precisa de acesso de saída somente durante a instalação das dependências. |

Para o comportamento global do MCP, consulte **[MCP tool handling](./mcp-tools.md)**.