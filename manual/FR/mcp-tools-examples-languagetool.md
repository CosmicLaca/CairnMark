# Installation et configuration de LanguageTool MCP

---

| <a href="../mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="./mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-languagetool.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark se connecte à un serveur LanguageTool local déjà en cours d'exécution au moyen du wrapper non officiel [`languagetool-mcp-server`](https://github.com/BaconDroid/languagetool-mcp-server). Le wrapper utilise MCP sur stdio et transmet les vérifications à l'API HTTP locale de LanguageTool.

On suppose que LanguageTool est accessible à l'adresse `http://127.0.0.1:8081`. Son installation et sa configuration propres relèvent d'un autre guide.

> **Exigence de traitement local :** l'URL de base de l'API LanguageTool dans le formulaire de configuration est définie explicitement sur `http://127.0.0.1:8081/v2`. Le point d'accès par défaut du wrapper est un serveur LanguageTool externe. Avec l'URL locale, le texte vérifié reste sur la machine et aucune clé d'API n'est requise.

LanguageTool vérifie l'orthographe, la grammaire, la ponctuation et le style. Il ne traduit pas le texte.

---

<a id="1-requirements"></a>

## 1. Prérequis

- Un serveur LanguageTool local fonctionnant sur le port `8081`
- Git
- Node.js 18 ou plus récent et npm
- CairnMark capable de démarrer des services MCP personnalisés locaux

Vérification de Node.js et de l'API LanguageTool locale dans PowerShell :

```powershell
node --version
npm --version

$Body = @{
    language = "en-US"
    text = "This are a local test."
}
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8081/v2/check" -Body $Body
```

Le test de l'API renvoie une réponse JSON contenant une collection `matches`. Une requête navigateur vers `http://127.0.0.1:8081/` qui renvoie « Missing arguments » est normale, car l'adresse racine ne correspond à aucune opération de l'API.

---

<a id="2-install-the-mcp-wrapper"></a>

## 2. Installer le wrapper MCP

PowerShell est ouvert à la racine du dépôt CairnMark :

```powershell
$ProjectRoot = (Get-Location).Path
$McpRoot = Join-Path $ProjectRoot "mcp_tools\languagetool-mcp-server"

git clone https://github.com/BaconDroid/languagetool-mcp-server $McpRoot
Set-Location $McpRoot
npm install
npm audit fix
npm run build
```

`npm audit fix` applique les mises à jour de sécurité compatibles des dépendances. `npm audit fix --force` exige au préalable un examen et des tests des modifications de dépendances qu'il introduit.

Vérification du serveur stdio compilé et de Node.js :

```powershell
$Node = (Get-Command node).Source
$Server = Join-Path $McpRoot "dist\index.js"

$Node
$Server
Test-Path -LiteralPath $Server
```

`Test-Path` renvoie `True`. Les chemins absolus affichés sont utilisés dans la configuration de CairnMark.

---

<a id="3-add-the-custom-mcp-service-to-cairnmark"></a>

## 3. Ajouter le service MCP personnalisé à CairnMark

**Home → MCP settings → Add new custom MCP service** prend les valeurs suivantes :

| Champ | Valeur |
| --- | --- |
| Name | `languagetool-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Chemin absolu affiché comme `$Node` |
| Args | Tableau JSON contenant le chemin absolu `dist\index.js` |

Le nom est saisi exactement tel qu'indiqué, car CairnMark l'utilise pour charger le formulaire de configuration correspondant.

PowerShell génère la valeur Args, ce qui évite de saisir des barres obliques inversées Windows échappées :

```powershell
ConvertTo-Json -InputObject @($Server) -Compress
```

Exemple uniquement :

```json
["D:\\path\\to\\CairnMark\\mcp_tools\\languagetool-mcp-server\\dist\\index.js"]
```

Endpoint, username et password restent vides. Le service communique avec CairnMark au moyen de stdio.

**Add tool** ajoute le service. La découverte des outils ne soumet aucun texte à LanguageTool.

---

<a id="4-save-the-local-languagetool-setup"></a>

## 4. Enregistrer la configuration locale de LanguageTool

Une fois le service personnalisé apparu, son formulaire de configuration prend les valeurs suivantes :

| Champ de configuration | Valeur locale | Rôle |
| --- | --- | --- |
| LanguageTool API base URL | `http://127.0.0.1:8081/v2` | Aiguille les vérifications vers l'API LanguageTool locale |
| Maximum text length | `40000` | Limite la taille d'une requête de vérification |

**Save** dans le formulaire de configuration enregistre les valeurs pour ce service MCP. CairnMark les transmet au wrapper lorsqu'il démarre le processus. Aucune variable d'environnement utilisateur ou système Windows n'est requise.

L'URL locale inclut `/v2`. Sans l'URL locale enregistrée, le wrapper utilise un point d'accès LanguageTool externe.

Une fois la configuration du service enregistrée :

1. Le service parent personnalisé est activé.
2. `languagetool-mcp-server` est déplié et les sous-outils LanguageTool requis sont activés.
3. **Save** enregistre la configuration.
4. Un clic droit sur le bouton de l'outil de discussion active l'utilisation globale des outils, suivie d'un nouvel enregistrement.

**Status check** s'applique après le démarrage ou l'arrêt du serveur LanguageTool local. **Refresh** ne s'applique que lorsque le wrapper ajoute, supprime ou renomme des outils.

Le wrapper expose actuellement les outils suivants :

| Outil | Rôle |
| --- | --- |
| `lt_check_text` | Correspondances complètes d'orthographe, de grammaire, de ponctuation et de style |
| `lt_check_text_summary` | Résumé compact des problèmes pour les textes longs |
| `lt_list_languages` | Langues prises en charge par le serveur connecté |

---

<a id="5-test-from-chat"></a>

## 5. Test depuis la discussion

La découverte est d'abord vérifiée, sans envoyer de document :

> Call `lt_list_languages`. Confirm whether `en-US`, `de-DE`, and `hu-HU` are
> available from my local LanguageTool server.
> 
> <img src="../tools/langtool01.jpg" width="90%" alt="Espace de discussion CairnMark">

Test de correction court :

> Use `lt_check_text` with language `en-US` to check: “This are a local test.”
> Explain each issue and provide the corrected sentence.
> 
> <img src="../tools/langtool02.jpg" width="90%" alt="Espace de discussion CairnMark">

Exemple en allemand :

> Use `lt_check_text` with language `de-DE` to check: “Das ist ein Tesst.”
> Return the original sentence, the suggested changes, and a corrected version.
> 
> <img src="../tools/langtool03.jpg" width="90%" alt="Espace de discussion CairnMark">

Extrait de document plus long :

> Use `lt_check_text_summary` with the document text below and language
> `en-US`. Group the findings by spelling, grammar, punctuation, and style.

Un code de langue explicite est préférable. L'avertissement fastText au démarrage de LanguageTool signifie que la détection automatique de la langue est moins fiable. Les vérifications avec une langue spécifiée n'en sont pas affectées.

Un document téléversé complet exige d'abord une extraction du texte, puis des sections maniables sont envoyées à LanguageTool. Les corrections sont examinées avant que la source ne soit remplacée, car les suggestions de LanguageTool relèvent du diagnostic et ne constituent pas des modifications garanties.

Le wrapper exclut des vérifications de la prose les blocs de code délimités, les tableaux GFM, les blocs HTML et la syntaxe Markdown. La prose des cellules de tableau nécessitant une correction est vérifiée séparément.

---

<a id="6-updating-and-troubleshooting"></a>

## 6. Mise à jour et dépannage

Le wrapper est mis à jour depuis son répertoire d'installation :

```powershell
Set-Location $McpRoot
git pull --ff-only
npm install
npm run build
```

**Refresh** dans MCP settings recharge alors la liste des outils. Les noms des outils découverts sont examinés avant que de nouveaux outils soient activés.

| Problème | Cause et solution |
| --- | --- |
| `node` n'est pas reconnu | Node.js 18 ou plus récent est installé, PowerShell a été rouvert et le chemin absolu fourni par `(Get-Command node).Source` est utilisé. |
| `dist\index.js` est manquant | `npm install` et `npm run build` ont été exécutés dans le répertoire MCP cloné. |
| Le service MCP est hors ligne | Command est le chemin absolu de Node.js et Args un tableau JSON valide sur une seule ligne contenant le chemin absolu du serveur. |
| LanguageTool refuse la connexion | Le serveur LanguageTool local est démarré et `http://127.0.0.1:8081/v2/check` est vérifié avec le test PowerShell de la section 1. |
| Les vérifications utilisent le mauvais serveur | La **LanguageTool API base URL** enregistrée inclut `/v2`. La configuration du service est enregistrée et **Status check** est relancé. |
| La détection automatique de la langue est médiocre | Un code explicite tel que `en-US`, `de-DE` ou `hu-HU` est transmis. |
| Une langue n'est pas disponible | `lt_list_languages` répertorie les langues de l'installation LanguageTool connectée. Le wrapper n'utilise que celles-ci. |
| Une saisie volumineuse échoue | Le texte est découpé en sections inférieures à la **Maximum text length** enregistrée. |

Pour les interrupteurs globaux, la portée automatique des outils, les limites d'exécution et le comportement de rafraîchissement, consulter **[Gestion des outils MCP](./mcp-tools.md)**.