# Exemples d'outils MCP personnalisés : Wikipedia et Yahoo Finance

---

| <a href="../mcp-tools-examples-2.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-2.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="./mcp-tools-examples-2.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-2.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-2.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-2.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-2.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-2.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-2.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Ce guide installe et configure trois services MCP sans clé directement dans CairnMark :

- Wikipedia MCP : recherche d'articles, résumés, sections, liens, faits clés et sujets connexes
- `yfmcp` : le serveur Yahoo Finance riche en fonctionnalités
- `yahoo-finance-mcp-server` : un serveur Yahoo Finance alternatif plus restreint

Les trois sont des services CairnMark **Custom** (personnalisés) et ne sont pas ajoutés à OpenCode ni à llama.cpp. Les paquets installés, les caches uv et le fichier privé `services/mcp.json` constituent des données locales. Un clonage récent du dépôt impose de les recréer.

Wikipedia ne nécessite aucune clé d'API. Les deux serveurs financiers utilisent des points d'accès Yahoo Finance non officiels au moyen de `yfinance`. Les conditions d'utilisation de Yahoo, la disponibilité, le délai des données et les limites de requêtes s'appliquent. Le résultat est fourni à titre d'information et ne constitue pas un conseil financier.

---

## 1. Préparer CairnMark

L'installation normale de CairnMark vient d'abord. PowerShell est ouvert à la racine du dépôt, et le chemin absolu du projet est conservé pour les commandes suivantes :

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Chaque serveur est ajouté au moyen de **Add new custom MCP service**, sous l'icône d'outil située sous la zone de saisie du chat, sur **Home**. Une fois le service validé :

1. Son interrupteur parent Custom est activé.
2. Le service est développé et les sous-outils requis sont activés.
3. **Save** dans les paramètres MCP enregistre la configuration.
4. Un clic droit sur l'icône d'outil active l'utilisation globale de l'outil, suivie d'un enregistrement.
5. **Refresh** ne s'applique qu'après l'installation d'une version modifiant la liste des outils.

La première découverte peut durer plus longtemps, car pipx ou uv crée un environnement Python isolé. **Command** accepte un chemin absolu d'exécutable et **Args** un tableau JSON valide.

---

## 2. Wikipedia MCP

### Fonctionnalités et source

[Wikipedia MCP](https://github.com/Rudra-ravi/wikipedia-mcp) expose la recherche Wikipedia, les articles complets, les résumés, les sections, les liens, les coordonnées, les faits clés et les sujets connexes. Il prend en charge plusieurs langues Wikipedia et une mise en cache facultative des réponses.

### Installer Python et pipx

Wikipedia MCP est installé dans `mcp_tools/wikipedia-mcp`, séparément de l'environnement virtuel principal de CairnMark. Il requiert Python 3.11 ou ultérieur et pipx. Installation de `pipx` s'il est absent :

```powershell
py -m pip --version
py -m pip install --user pipx
py -m pipx ensurepath
```

`ensurepath` peut demander un redémarrage de PowerShell. Les commandes ci-dessous utilisent `py -m pipx` et fonctionnent avant que le shell redémarré ne trouve `pipx.exe`.

Un répertoire pipx local à l'application est créé et le serveur est installé :

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"

py -m pipx install wikipedia-mcp

$WikipediaCommand = (
    Resolve-Path (Join-Path $env:PIPX_BIN_DIR "wikipedia-mcp.exe")
).Path
$WikipediaCommand
Test-Path $WikipediaCommand
```

Le dernier contrôle renvoie `True`. Les quatre variables `PIPX_*` restent définies pour `py -m pipx upgrade wikipedia-mcp` et pour la désinstallation de la copie locale.

### Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `Wikipedia` |
| Timeout (ms) | `30000` |
| Command | Valeur affichée sous `$WikipediaCommand` |
| Args | `[]` |

Le point d'accès, le nom d'utilisateur et le mot de passe restent vides. `--language` et `--enable-cache` ne sont pas codés en dur dans **Args**. Le formulaire de configuration fournit :

- un sélecteur de langue avec l'anglais par défaut
- un interrupteur **Enable response cache**, activé par défaut

CairnMark convertit ces deux champs enregistrés en arguments `--language` et `--enable-cache` du serveur. Un changement de langue exige seulement **Set up**, la sélection de la langue et **Save**.

Le serveur amont publie chaque opération sous un nom court et un second alias précédé de `wikipedia_`. Les deux sont des outils MCP publics équivalents. Un seul ensemble est activé. Les noms courts sont plus faciles à sélectionner pour un modèle, de sorte que les alias préfixés restent désactivés.

### Invite de test de Wikipedia

> Search for “Budapest”, retrieve its summary, extract five key facts, and
> suggest three related Wikipedia topics. Answer in English and list the exact
> tools you called.
> 
> <img src="../tools/tool-wiki.jpg" width="90%" alt="Espace de travail du chat CairnMark">

Avec la langue de configuration changée en hongrois et enregistrée :

> Search for “Béla Bartók,” summarize the article in Hungarian, list five important facts, 
> and then list three related topics. At the end, list the tools you used.
> 
> <img src="../tools/tool-wiki-02.jpg" width="90%" alt="Espace de travail du chat CairnMark">

### Dépannage de Wikipedia

| Problème | Cause et correction |
| --- | --- |
| `spawn ... ENOENT` ou un service hors ligne | **Command** n'est pas le chemin absolu de `mcp_tools/wikipedia-mcp/bin/wikipedia-mcp.exe`. |
| **Args** vide ou invalide | La valeur est corrigée en le tableau JSON `[]`. |
| Réponse provenant d'une édition Wikipedia erronée | **Set up** est rouvert, la langue confirmée et les paramètres du service enregistrés. |
| Titre d'article ambigu | Une recherche est effectuée d'abord. Un titre exact renvoyé est ensuite transmis aux outils de résumé ou d'article. |
| Outils en double | Un seul élément de chaque paire d'alias court/préfixé reste activé. |

---

## 3. Installer uv pour les serveurs Yahoo Finance

Les deux serveurs Yahoo Finance utilisent `uvx`. Vérification de l'installation existante :

```powershell
uv --version
uvx --version
```

Une commande absente est installée avec le Windows Package Manager :

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell est fermé puis rouvert après l'installation, la racine du dépôt est rouverte et `$ProjectRoot` est recréé. Le chemin absolu du lanceur :

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

Les sections suivantes placent chaque cache de paquet dans son propre sous-dossier de `mcp_tools`.

---

## 4. yfmcp

### Fonctionnalités et installation locale

[`yfmcp`](https://github.com/narumiruna/yfinance-mcp) expose la recherche de tickers, les informations sur les entreprises, l'historique des cours, l'actualité, les états financiers, les données de fonds, les détenteurs, les options, les données d'analystes, les leaders sectoriels et les screener.

Le cache local est créé et la version courante est préchargée :

```powershell
$YfmcpCache = Join-Path $ProjectRoot "mcp_tools\yfmcp\cache"
New-Item -ItemType Directory -Path $YfmcpCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YfmcpCache "yfmcp@latest"
```

La dernière commande démarre le serveur MCP stdio et attend un client. `Ctrl+C` l'arrête une fois le téléchargement terminé et le serveur démarré. L'installation en cache est conservée.

Le tableau d'arguments JSON pour CairnMark :

```powershell
$YfmcpArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YfmcpCache,
    "yfmcp@latest"
)
ConvertTo-Json -InputObject $YfmcpArgs -Compress
```

### Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `yfmcp` |
| Timeout (ms) | `120000` |
| Command | Valeur affichée sous `$Uvx` |
| Args | JSON affiché à partir de `$YfmcpArgs` |

Le point d'accès, le nom d'utilisateur et le mot de passe restent vides. L'argument `--offline` amorce les démarrages normaux à partir du cache local et évite la vérification PyPI.

Le formulaire de configuration fournit des valeurs par défaut pour :

- la période d'historique et l'intervalle de prix
- l'inclusion des données de pré-marché et d'après-marché
- les états financiers annuels, trimestriels ou sur douze mois glissants
- les options calls, puts ou les deux types
- le type de recherche cotation/actualité
- le nombre de meilleurs résultats sectoriels
- la région du screener

Il s'agit de valeurs par défaut d'appel d'outils, et non d'arguments de lancement de uvx. Une valeur enregistrée n'est transmise qu'aux outils dont le schéma d'entrée MCP prend en charge ce champ. Un argument choisi par le modèle pour la requête en cours a la priorité.

### Invites de test de yfmcp

> Find Toyota's US ticker, retrieve its company
> information, latest news, and five-day daily price history. Present the
> prices in a Markdown table and list every tool called.
> 
> <img src="../tools/tool-yfmcp-01.jpg" width="90%" alt="Espace de travail du chat CairnMark">

> Retrieve AAPL option expiration dates, select the nearest
> available date, and summarize both calls and puts for that date. Clearly show
> the expiration date and identify the tools used.
> 
> <img src="../tools/tool-yfmcp-02.jpg" width="90%" alt="Espace de travail du chat CairnMark">

> Show the ten largest Technology-sector companies and then
> retrieve detailed ticker information for the first company. State that the
> Yahoo Finance source is unofficial.
> 
> <img src="../tools/tool-yfmcp-03.jpg" width="90%" alt="Espace de travail du chat CairnMark">

### Dépannage de yfmcp

| Problème | Cause et correction |
| --- | --- |
| **Add tool** expire au premier démarrage | Le préchargement a dû s'terminer. Le délai d'expiration reste à `120000`. |
| Erreur uv hors ligne | Le cache est incomplet. `--offline` est temporairement retiré, le serveur est démarré une fois avec succès, puis l'argument est restauré. |
| Échec de l'historique intrajournalière | Les intervalles intrajournaliers requièrent des périodes courtes compatibles. Un intervalle d'une minute ne peut pas récupérer plusieurs mois d'historique. |
| Cotation régionale inattendue | La recherche de ticker peut renvoyer des cotations régionales différentes. Le marché ou le pays est précisé lorsque l'entreprise possède plusieurs symboles. |
| Le modèle a du mal à choisir un outil | Seuls les outils nécessaires au flux de travail sont activés. |

---

## 5. yahoo-finance-mcp-server

### Fonctionnalités et installation locale

[`yahoo-finance-mcp-server`](https://github.com/laxmimerit/yahoo-finance-mcp-server) est une alternative plus restreinte. Il expose les informations sur les actions, les prix historiques, l'actualité, les opérations sur le capital, les états financiers, les détenteurs, les dates et chaînes d'options, ainsi que les recommandations d'analystes.

Son cache distinct est créé et réchauffé :

```powershell
$YahooServerCache = Join-Path $ProjectRoot "mcp_tools\yahoo-finance-mcp-server\cache"
New-Item -ItemType Directory -Path $YahooServerCache -Force | Out-Null

& $Uvx --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

`Ctrl+C` arrête le serveur après qu'il a annoncé son démarrage. Les arguments du formulaire :

```powershell
$YahooServerArgs = @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $YahooServerCache,
    "yahoo-finance-mcp-server"
)
ConvertTo-Json -InputObject $YahooServerArgs -Compress
```

### Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `yahoo-finance-mcp-server` |
| Timeout (ms) | `120000` |
| Command | Valeur affichée sous `$Uvx` |
| Args | JSON affiché à partir de `$YahooServerArgs` |

Le point d'accès, le nom d'utilisateur et le mot de passe restent vides. Le formulaire de configuration fournit des valeurs par défaut pour :

- la période et l'intervalle de l'historique
- les comptes de résultat, bilans et flux de trésorerie annuels ou trimestriels
- le type d'information sur les détenteurs
- les options calls ou puts
- les recommandations ou les relèvements/rabaissements
- l'historique des recommandations en mois

Comme pour `yfmcp`, une valeur par défaut n'est ajoutée que lorsque l'outil appelé prend en charge le champ et que le modèle n'a fourni aucune valeur.

### Invites de test du serveur alternatif

> For MSFT, retrieve stock information,
> one-month daily history, recent news, corporate actions, and analyst
> recommendations from the last six months. List every tool called.
> 
> <img src="../tools/tool-jfmcp-01.jpg" width="90%" alt="Espace de travail du chat CairnMark">

> Retrieve NVIDIA's quarterly income
> statement and institutional holders. Summarize the important values without
> presenting them as investment advice.
> 
> <img src="../tools/tool-jfmcp-02.jpg" width="90%" alt="Espace de travail du chat CairnMark">

> Find the available SPY option expiration
> dates, select the nearest date, and retrieve its call option chain. State the
> selected expiration date and the exact tools used.
> 
> <img src="../tools/tool-jfmcp-03.jpg" width="90%" alt="Espace de travail du chat CairnMark">

### Dépannage du serveur alternatif

| Problème | Cause et correction |
| --- | --- |
| Les valeurs par défaut de la configuration ne s'appliquent pas | Le nom exact du service charge le formulaire de configuration correspondant. |
| Échec de la requête de chaîne d'options | Les dates d'expiration valides sont d'abord récupérées. |
| États financiers, détenteurs, recommandations ou options manquants | Ils ne sont pas disponibles pour tous les tickers. |
| L'historique intrajournalier est incomplet | L'historique intrajournalier de Yahoo est limité et peut être retardé ou soumis à limitation de débit. |

---

## 6. Comparer les deux serveurs Yahoo Finance

Les deux serveurs utilisent `yfinance`, de sorte que les services se recouvrent. Leurs interfaces MCP diffèrent. `yfmcp` est plus complet et inclut la recherche de tickers, les fonds, les screener et des opérations d'analyste plus détaillées. `yahoo-finance-mcp-server` est plus restreint et plus facile à parcourir pour un modèle.

Le chat normal utilise un seul service financier, ce qui réduit l'ambiguïté entre les outils. Les deux restent activés lors de la comparaison des schémas, de la vérification qu'un serveur traite mieux un ticker ou de la démonstration de sources équivalentes.

Invite de comparaison :

> Query both Custom Yahoo Finance MCP services for AAPL company information
> and one-month daily price history. Compare their returned values, clearly
> label which service supplied each result, report any differences, and list
> every tool called. Do not provide investment advice.
> 
> <img src="../tools/tool-yfcomp.jpg" width="90%" alt="Espace de travail du chat CairnMark">

Les deux réponses peuvent différer, car les serveurs peuvent sélectionner des champs `yfinance` différents, un formatage différent, des versions de dépendances différentes ou des moments de requête différents. La concordance des deux couches d'abstraction ne constitue pas une confirmation indépendante, car les deux utilisent Yahoo Finance.

---

## 7. Mettre à jour les installations locales

Wikipedia est mis à niveau avec les variables pipx locales à l'application utilisées lors de l'installation :

```powershell
$WikipediaRoot = Join-Path $ProjectRoot "mcp_tools\wikipedia-mcp"
$env:PIPX_HOME = $WikipediaRoot
$env:PIPX_BIN_DIR = Join-Path $WikipediaRoot "bin"
$env:PIPX_MAN_DIR = Join-Path $WikipediaRoot "man"
$env:PIPX_SHARED_LIBS = Join-Path $WikipediaRoot "shared"
py -m pipx upgrade wikipedia-mcp
```

Chaque cache uv est actualisé en relançant sa commande de réchauffement en ligne avec `--refresh`, puis `Ctrl+C` après le démarrage :

```powershell
& $Uvx --refresh --isolated --cache-dir $YfmcpCache "yfmcp@latest"
& $Uvx --refresh --isolated --cache-dir $YahooServerCache "yahoo-finance-mcp-server"
```

Après toute mise à niveau, **Refresh** dans les paramètres MCP recharge la liste des outils. Les outils nouvellement ajoutés ou renommés sont examinés avant d'être activés. Le formulaire de configuration peut devoir être mis à jour lorsqu'un serveur amont modifie les valeurs d'arguments acceptées.

Pour les interrupteurs globaux, les limites d'exécution, l'état des services, le comportement de rafraîchissement et le dépannage général, consulter **[MCP tool handling](./mcp-tools.md)**. Le premier groupe d'exemples locaux figure dans **[Custom MCP tool examples](./mcp-tools-examples.md)**.