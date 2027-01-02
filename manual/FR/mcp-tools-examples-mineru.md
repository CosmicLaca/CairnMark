<a id="mineru-mcp-installation-and-test-examples"></a>
# Exemples d'installation et de test de MinerU MCP

---

| <a href="../mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="./mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-mineru.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Quatre options MinerU MCP sont disponibles pour CairnMark :

1. `mineru-selfhosted-mcp` : un pont vers une API MinerU sous le contrôle de l'utilisateur
2. `mineru-mcp` : l'ancien paquet communautaire avec des modes local et cloud
3. `mineru-open-mcp` : le service MCP cloud officiel de MinerU
4. `mineru-fastmcp-wrapper` : un petit wrapper local pour un point d'entrée MinerU synchrone compatible

Les commandes ci-dessous sont de simples instructions. CairnMark n'installe aucun de ces paquets automatiquement, et le dépôt ne contient aucun paquet MCP téléchargé, aucune déclaration de service privée, aucun jeton ni aucun document généré.

Des descriptions des paquets sont disponibles sur PyPI pour [`mineru-selfhosted-mcp`](https://pypi.org/project/mineru-selfhosted-mcp/), [`mineru-mcp`](https://pypi.org/project/mineru-mcp/) et [`mineru-open-mcp`](https://pypi.org/project/mineru-open-mcp/). L'API auto-hébergée actuelle est documentée dans le [dépôt officiel MinerU](https://github.com/opendatalab/MinerU).

> **Confidentialité des documents :** `mineru-open-mcp` envoie les documents au cloud MinerU. `mineru-selfhosted-mcp`, `mineru-mcp` en mode local et le wrapper envoient les documents à l'adresse d'API exacte enregistrée dans leurs champs de configuration de CairnMark. L'adresse est vérifiée avant qu'un service soit activé.

<a id="comparison"></a>
## Comparaison

Les options MCP permettent à l'assistant de chat d'appeler MinerU, de sorte qu'aucun flux de travail distinct de téléversement et de copie manuels n'est nécessaire.

| Option | Emplacement de traitement | Avantage principal | API compatible | Usage optimal | Limite principale |
| --- | --- | --- | --- | --- | --- |
| `mineru-selfhosted-mcp` | Serveur auto-hébergé local ou distant | Jeu d'outils le plus complet (santé, analyse, téléversements par étapes, bibliothèques, maintenance) et meilleure automatisation | API MinerU actuelles basées sur des tâches, telles que `/v1/tasks` | Flux de travail répétés sur des documents privés pilotés depuis le chat | Plus d'outils et de configuration que ce que requiert un simple téléversement |
| `mineru-mcp` | API locale en mode local, cloud en mode distant | Interface à deux outils avec découverte des langues OCR | API locales héritées exposant `/file_parse` | Test d'un déploiement MinerU compatible plus ancien | La version 1.0.0 exige des contournements pour les dépendances et stdio et n'analyse pas avec MinerU 4.1.7 |
| `mineru-open-mcp` | Cloud MinerU | Service officiel sans serveur MinerU local à maintenir | API cloud MinerU | Tests rapides avec des fichiers publics ou non confidentiels | Les documents quittent la machine. Le mode Flash comporte des limites de fichiers et de sortie |
| `mineru-fastmcp-wrapper` | Le serveur MinerU configuré | Code restreint et auditable avec un seul outil ciblé | `/file_parse` synchrone ou `/v1/file_parse` | Une API personnalisée ou héritée avec un format de réponse connu | Nécessite une adaptation pour les API basées sur des tâches et d'autres formats de réponse |
| MinerU local sans MCP | Serveur MinerU local | Le moins grand nombre de composants, de dépendances et de couches de protocole | Ce que le client de téléversement local prend en charge directement | Téléversements ponctuels pour lesquels seul le document converti est nécessaire | L'assistant ne peut pas lancer l'analyse, sélectionner des outils, vérifier l'état ni automatiser les étapes suivantes |

Pour un document téléversé unique, MinerU local direct sans MCP constitue généralement le meilleur choix. Il démarre plus rapidement, comporte moins de points de défaillance, évite la sélection d'outils et la surcharge de contexte, et affiche les erreurs d'API plus directement. MCP s'applique lorsque l'assistant choisit des documents de manière répétée, lance l'analyse, inspecte l'état de santé, traite plusieurs fichiers ou poursuit automatiquement avec le Markdown renvoyé. Pour MinerU 4.1.7, `mineru-selfhosted-mcp` assure ces capacités automatisées.

---

<a id="1-prepare-powershell-and-uv"></a>
## 1. Préparer PowerShell et uv

PowerShell s'ouvre à la racine du dépôt CairnMark :

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Vérification de Python et de uv :

```powershell
py --version
uv --version
uvx --version
```

Un uv absent est installé de la manière suivante, puis PowerShell est redémarré et `$ProjectRoot` recréé :

```powershell
winget install --id=astral-sh.uv -e
```

Le champ **Command** de CairnMark prend toujours un chemin absolu :

```powershell
$Uvx = (Get-Command uvx).Source
$Python = (Get-Command py).Source
$Uvx
$Python
```

**Home → MCP settings → Add new custom MCP service** ajoute chaque service. Le nom du service est saisi exactement tel qu'il est indiqué dans ce guide, car le nom sélectionne le panneau de configuration correspondant. Une fois le nouveau service enregistré, **Refresh** charge ses outils, les sous-outils requis sont activés et les paramètres MCP sont enregistrés.

---

<a id="2-self-hosted-bridge-mineru-selfhosted-mcp"></a>
## 2. Pont auto-hébergé : `mineru-selfhosted-mcp`

Il s'agit de l'option recommandée lorsque l'API MinerU fonctionne sur la machine locale ou sur un serveur sous le contrôle de l'utilisateur. Le paquet actuel expose des outils de santé, de documents, de répertoires, de téléversement par étapes, de langues OCR et de nettoyage.

<a id="prepare-the-uv-cache"></a>
### Préparer le cache uv

```powershell
$SelfHostedCache = Join-Path $ProjectRoot "mcp_tools\mineru-selfhosted-mcp\cache"
New-Item -ItemType Directory -Path $SelfHostedCache -Force | Out-Null

& $Uvx --isolated --cache-dir $SelfHostedCache "mineru-selfhosted-mcp"
```

`Ctrl+C` arrête le serveur une fois le paquet téléchargé et le serveur stdio démarré. La valeur Args hors ligne :

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $SelfHostedCache,
    "mineru-selfhosted-mcp"
) -Compress
```

<a id="cairnmark-service-values"></a>
### Valeurs du service CairnMark

| Champ | Valeur |
| --- | --- |
| Name | `mineru-selfhosted-mcp` |
| Timeout (ms) | `1800000` |
| Command | Chemin absolu affiché sous `$Uvx` |
| Args | JSON complet sur une ligne affiché ci-dessus |

Le panneau de configuration fournit ces valeurs au processus lancé :

| Champ de configuration | Valeur de test local | Valeur de test auto-hébergée distante |
| --- | --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` | `http://YOUR-SERVER:8000` |
| MinerU API key (current releases) | Vide, sauf si requis | Jeton du serveur si requis |
| MinerU API token (legacy releases) | Vide | Uniquement pour une version qui documente un jeton |
| API timeout (seconds) | `1800` | `1800` |
| Inherit proxy environment | Désactivé | Désactivé, sauf si le pont doit utiliser un proxy configuré |
| Log directory | Chemin absolu local facultatif | Chemin absolu local facultatif |
| Published download directory | Vide pour stdio local | À définir uniquement pour le mode HTTP hébergé |
| Published download base URL | Vide pour stdio local | URL de téléchargement publique pour le mode HTTP hébergé |
| Temporary ZIP lifetime | `10800` | `10800` |
| MCP transport | `stdio` | `stdio` lorsque CairnMark lance le pont |
| HTTP bind host / port | Valeurs par défaut | Utilisé uniquement lorsque le serveur MCP est hébergé séparément |
| Staged upload directory | Facultatif | Répertoire côté serveur en mode HTTP hébergé |

**L'adresse MinerU API base URL est toujours définie explicitement.** Certaines versions publiées utilisent par défaut une adresse IP externe, et une adresse omise peut envoyer des documents à un serveur situé hors du contrôle de l'utilisateur. Les versions actuelles utilisent une clé d'API et les versions plus anciennes un jeton d'API. Seul le champ pris en charge par la version installée est défini.

Une API distante est d'abord vérifiée, sans téléverser de document :

```powershell
Invoke-RestMethod "http://YOUR-SERVER:8000/v1/health"
```

Un VPN, un tunnel SSH ou un proxy inverse HTTPS est préféré. Une API MinerU non authentifiée n'est pas exposée directement à Internet public.

<a id="test-prompts"></a>
### Invites de test

Test limité à l'état de santé :

> Call `mineru_health`. Report the configured API address, response status, and
> service version or capabilities. Do not upload or parse a document.

Test d'analyse locale :

> Parse the local document at `C:/absolute/path/test.pdf`. Return Markdown,
> preserve headings and tables, and report the exact MinerU tool called,
> elapsed time, completed file count, and failed file count.

Test du pont distant :

> Use the configured self-hosted MinerU service to parse
> `C:/absolute/path/test.pdf`. Return only the first two headings and the first
> paragraph, then report whether a ZIP or download URL was created.

Test de nettoyage :

> List what the MinerU log cleanup tool would remove when keeping the last
> seven days. Do not delete anything unless the tool supports a dry run; if it
> does not, explain that and stop.

---

<a id="3-community-package-mineru-mcp"></a>
## 3. Paquet communautaire : `mineru-mcp`

Le paquet fournit `parse_documents` et `get_ocr_languages`. Son mode local est activé par le champ de configuration **Use local MinerU API**. PyPI contient des paquets et des forks de noms similaires. Le paquet installé est vérifié comme étant exactement [`mineru-mcp`](https://pypi.org/project/mineru-mcp/), et son mainteneur ainsi que ses routes sont examinés avant le traitement de fichiers privés.

<a id="install-into-an-isolated-application-local-environment"></a>
### Installer dans un environnement isolé propre à l'application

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

La sortie de l'aide confirme que le paquet s'importe correctement, sans démarrer le serveur.

<a id="cairnmark-service-values-1"></a>
### Valeurs du service CairnMark

| Champ | Valeur |
| --- | --- |
| Name | `mineru-mcp` |
| Timeout (ms) | `1800000` |
| Command | Chemin absolu stocké dans `$CommunityPython` |
| Args | `["-c","from mineru.server import run_server; run_server('stdio')"]` |

Valeurs de configuration pour un service local :

| Champ de configuration | Valeur |
| --- | --- |
| Use local MinerU API | Activé |
| Local MinerU API base URL | `http://127.0.0.1:8100` pour l'exemple local MinerU 4.1.7 |
| Remote MinerU API base URL | Valeur par défaut. Ignorée en mode local |
| MinerU API key or local placeholder | `local` |
| Output directory | `mcp_tools/mineru-mcp/output` |

La CLI du paquet écrit des bannières de démarrage sur l'entrée standard, ce qui corrompt le protocole MCP stdio. La valeur Args alternative ci-dessus démarre le serveur directement et réserve l'entrée standard aux messages MCP. La version 1.0.0 refuse également de démarrer sans clé d'API, y compris en mode local. Le substitut non vide `local` satisfait ce contrôle de démarrage et n'est pas envoyé à la route locale `/file_parse`.

`mineru-mcp==1.0.0` installe un SDK MCP plus ancien, incompatible avec Pydantic 2.14. Le verrouillage de Pydantic à la version 2.13.5 empêche une défaillance lors de l'importation. Un environnement existant propre à l'application est réparé avec :

```powershell
& $CommunityPython -m pip install --upgrade "pydantic==2.13.5"
```

Le verrouillage ne corrige que le démarrage du processus. Le paquet communautaire envoie les documents à `/file_parse`, alors que MinerU 4.1.7 expose son flux de traitement par `/v1/tasks`. Le paquet communautaire ne peut donc pas analyser de documents avec l'API MinerU 4.1.7 `http://127.0.0.1:8100`, même si `/v1/health` signale un état sain. `mineru-selfhosted-mcp` assure cette API. Tester le paquet communautaire requiert une API MinerU héritée qui implémente `/file_parse`.

Invites de test :

> Call `get_ocr_languages` and show five language codes, including English if
> available. Do not parse a document.

> Using local API mode, parse `C:/absolute/path/test.pdf` with OCR disabled and
> language `en`. Return the Markdown title and first paragraph, and state the
> output directory.

---

<a id="4-official-cloud-service-mineru-open-mcp"></a>
## 4. Service cloud officiel : `mineru-open-mcp`

Il s'agit du paquet MCP officiel de MinerU. Il n'est pas auto-hébergé et envoie le document sélectionné au cloud MinerU. Sans jeton, il utilise le mode Flash : une sortie en Markdown uniquement, avec un maximum de 20 pages et 10 Mo. La [documentation de l'API MinerU](https://mineru.net/apiManage/docs) décrit ces limites du mode Flash. Ce mode ne convient pas aux documents confidentiels.

<a id="prepare-the-uv-cache-1"></a>
### Préparer le cache uv

```powershell
$OpenCache = Join-Path $ProjectRoot "mcp_tools\mineru-open-mcp\cache"
New-Item -ItemType Directory -Path $OpenCache -Force | Out-Null

& $Uvx --isolated --cache-dir $OpenCache "mineru-open-mcp"
```

`Ctrl+C` arrête le serveur. La valeur Args hors ligne :

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $OpenCache,
    "mineru-open-mcp"
) -Compress
```

<a id="cairnmark-service-values-2"></a>
### Valeurs du service CairnMark

| Champ | Valeur |
| --- | --- |
| Name | `mineru-open-mcp` |
| Timeout (ms) | `1800000` |
| Command | Chemin absolu affiché sous `$Uvx` |
| Args | JSON complet sur une ligne affiché ci-dessus |

| Champ de configuration | Valeur |
| --- | --- |
| MinerU cloud API token | Vide pour le mode Flash, sinon le jeton personnel |
| Output directory | `C:/mineru-out` |
| MCP transport | `stdio` |
| HTTP transport port | Ignoré en mode stdio |

Test en mode Flash avec un document non confidentiel :

> Parse pages 1-2 of `C:/absolute/path/public-test.pdf` using MinerU Flash mode.
> Return the Markdown headings, identify the called tool, and report any cloud
> URL or locally saved output path.

Test avec URL distante :

> Parse the first two pages of this public PDF URL into Markdown. Preserve
> tables and formulas and list the exact MinerU tool called: `PUBLIC_PDF_URL`.

---

<a id="5-minimal-fastmcp-wrapper-mineru-fastmcp-wrapper"></a>
## 5. Wrapper FastMCP minimal : `mineru-fastmcp-wrapper`

Le wrapper s'applique lorsqu'une API auto-hébergée expose une route multipart synchrone compatible avec `/file_parse` ou `/v1/file_parse`. L'API générale `/v1/tasks` de MinerU 4.x utilise des étapes de création, de téléversement, d'interrogation et de téléchargement. `mineru-selfhosted-mcp` assure cette API, et le wrapper léger reste sans extension.

Un environnement isolé est créé :

```powershell
$WrapperRoot = Join-Path $ProjectRoot "mcp_tools\mineru-fastmcp-wrapper"
$WrapperVenv = Join-Path $WrapperRoot ".venv"
New-Item -ItemType Directory -Path $WrapperRoot -Force | Out-Null

py -m venv $WrapperVenv
$WrapperPython = Join-Path $WrapperVenv "Scripts\python.exe"
& $WrapperPython -m pip install --upgrade pip
& $WrapperPython -m pip install fastmcp httpx "pydantic==2.13.5"
```

Un environnement de wrapper créé avec Pydantic 2.14 est réparé avant le démarrage du serveur :

```powershell
& $WrapperPython -m pip install --upgrade "pydantic==2.13.5"
```

FastMCP 2.11.2 installe MCP SDK 1.10.1, qui importe un utilitaire interne de Pydantic que Pydantic 2.14 a supprimé. Le verrouillage sur la version 2.13.5 permet au SDK de rester importable.

Le wrapper est enregistré sous `mcp_tools/mineru-fastmcp-wrapper/server.py` :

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

Un démarrage du wrapper, suivi de `Ctrl+C` une fois qu'il atteint l'état d'attente stdio :

```powershell
$WrapperServer = Join-Path $WrapperRoot "server.py"
& $WrapperPython $WrapperServer
```

<a id="cairnmark-service-values-3"></a>
### Valeurs du service CairnMark

| Champ | Valeur |
| --- | --- |
| Name | `mineru-fastmcp-wrapper` |
| Timeout (ms) | `1800000` |
| Command | Chemin absolu stocké dans `$WrapperPython` |
| Args | Tableau JSON contenant le chemin absolu de `server.py` |

PowerShell génère le champ Args, ce qui évite de saisir des barres obliques inversées échappées :

```powershell
ConvertTo-Json -InputObject @((Join-Path $WrapperRoot "server.py")) -Compress
```

| Champ de configuration | Valeur |
| --- | --- |
| MinerU API base URL | `http://127.0.0.1:8000` |
| MinerU API token | Vide, sauf si le service l'exige |
| Synchronous parse route | Correspond à l'API : `/file_parse` ou `/v1/file_parse` |
| Output directory | `C:/mineru-out` |
| API timeout | `1800` |

Test du wrapper :

> Use `parse_document` on `C:/absolute/path/test.pdf`. Return the Markdown
> title, the first paragraph, and the absolute saved Markdown path.

---

<a id="6-updating-secrets-and-troubleshooting"></a>
## 6. Mises à jour, secrets et dépannage

Les valeurs de configuration ne sont transmises qu'au processus MCP lancé. Les champs de type mot de passe sont stockés chiffrés et n'apparaissent ni dans Args ni dans le formulaire après l'enregistrement.

Le délai d'attente de CairnMark est mesuré en millisecondes. `1800000` correspond au délai d'attente d'analyse courant de 1800 secondes des paquets.

| Problème | Cause et solution |
| --- | --- |
| `spawn ... ENOENT` | **Command** n'est pas un chemin absolu d'exécutable. |
| **Args must be a JSON array of strings** | Le tableau JSON sur une ligne est malformé, ou un nom de variable PowerShell a été collé à la place de sa sortie. |
| Un contrôle d'état de santé réussit, mais l'analyse échoue | Un contrôle d'état de santé réussi ne prouve pas la compatibilité de l'API. Les routes attendues par le paquet MCP installé sont comparées à la version du serveur MinerU. |
| Un lancement uv hors ligne échoue | La commande de cache en ligne est exécutée à nouveau et son démarrage est autorisé, puis `Ctrl+C` est pressé. Les Args `--offline` sont ensuite restaurés. |
| Des outils ont changé après une mise à jour du paquet | **Refresh** dans les paramètres MCP recharge la liste des outils. Les noms des nouveaux outils découverts sont examinés avant leur activation. |

Pour les interrupteurs d'outils globaux, la portée automatique rapide, les limites d'exécution et le comportement de rafraîchissement des services, voir **[Gestion des outils MCP](./mcp-tools.md)**.