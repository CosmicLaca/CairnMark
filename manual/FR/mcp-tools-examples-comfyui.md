# Paramètres et utilisation de ComfyUI MCP

---

| <a href="../mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="./mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-comfyui.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

CairnMark se connecte à une installation ComfyUI existante par l'intermédiaire du service `comfyui-mcp`. L'installation de ComfyUI, des modèles, des nœuds personnalisés et du paquet MCP sort de ce guide et est effectuée avant la configuration de CairnMark.

ComfyUI expose son API locale, normalement à l'adresse `http://127.0.0.1:8188`. CairnMark utilise ce point d'accès pour les vérifications d'état, le suivi des générations et la récupération des images.

> **Accès local :** un point d'accès ComfyUI local reste lié à localhost, sauf si une authentification et un accès distant sécurisé sont configurés volontairement. Un point d'accès distant reçoit les prompts, les workflows, les entrées téléversées et les médias générés.

<a id="application-level-service-settings"></a>
## Paramètres de service au niveau de l'application

**Home → MCP settings** répertorie le service `comfyui` avec les valeurs applicatives suivantes :

| Champ | Valeur |
| --- | --- |
| Name | `comfyui` |
| Type | Local MCP service |
| Command | La commande existante qui démarre `comfyui-mcp`, généralement `npx` |
| Args | Les arguments existants de `comfyui-mcp`, généralement `["-y","comfyui-mcp"]` |
| Timeout (ms) | `10000` suffit pour les appels MCP ordinaires |

Le panneau de configuration de ComfyUI contient les champs suivants :

| Champ de configuration | Exemple | Rôle |
| --- | --- | --- |
| ComfyUI API endpoint | `http://127.0.0.1:8188` | Adresse de l'API utilisée pour les requêtes d'état, de file d'attente, d'historique et de médias |
| API start command | `H:/Comfy_P313_CU130/start.bat` | Commande facultative qui démarre ComfyUI lorsque l'API est hors ligne au moment de l'appel d'outil |
| API stop command | Vide | Script d'arrêt facultatif. Un champ vide est valide |
| Test access | Bouton | Vérifie que le point d'accès est joignable, sans générer de média |

Les commandes de démarrage et d'arrêt utilisent des chemins absolus. Les barres obliques et les barres obliques inverses Windows sont tous deux acceptés.

Le délai d'expiration MCP et l'attente de génération de l'image sont distincts. `comfyui-mcp` renvoie normalement rapidement un identifiant de prompt, de sorte qu'un délai MCP de 10 secondes suffit. CairnMark attend ensuite jusqu'à 300 secondes le prompt ComfyUI soumis, lit sa sortie dans l'historique de ComfyUI et télécharge l'image.

<a id="automatic-start-and-stop"></a>
## Démarrage et arrêt automatiques

Les commandes de démarrage et d'arrêt sont facultatives. CairnMark vérifie le point d'accès lorsqu'un outil ComfyUI activé est appelé :

- **Point d'accès en ligne :** ComfyUI est considéré comme démarré extérieurement. CairnMark n'exécute pas la commande de démarrage, ne revendique pas le processus et ne l'arrête pas ultérieurement.
- **Point d'accès hors ligne, commande de démarrage enregistrée :** CairnMark démarre ComfyUI sans ouvrir d'autre fenêtre de terminal. L'étiquette d'activité de l'assistant affiche **Starting ComfyUI...**. L'appel d'outil MCP intervient après la réponse de l'API.
- **Durée de vie :** une dépendance démarrée pour une requête reste disponible pendant tous les cycles d'appels d'outils de cette requête. Elle s'arrête après la réponse de l'assistant ou après une erreur. Seul un processus lancé par CairnMark pour cette requête est arrêté. Un service déjà en ligne reste inchangé.
- **Arrêt :** une commande d'arrêt d'API enregistrée est exécutée avant que CairnMark ne termine son propre arbre de processus. Avec un champ d'arrêt vide, CairnMark envoie une interruption de type Ctrl+C au groupe de processus et ne recourt à l'arrêt forcé qu'en solution de repli.

Dans le menu rapide du périmètre d'outils automatique, un service hors ligne doté d'une commande de démarrage configurée reste sélectionnable et affiche l'état de démarrage automatique. Un service hors ligne sans commande de démarrage est indisponible tant que son point d'accès n'est pas joignable.

<a id="choosing-comfyui-subtools"></a>
## Choix des sous-outils ComfyUI

`comfyui-mcp` expose de nombreux outils. L'activation de tous pour une génération d'images ordinaire n'est pas recommandée, car chaque schéma activé consomme le contexte du modèle et ajoute des actions possibles que le modèle doit choisir.

Profils restreints recommandés :

| Objectif | Sous-outils à activer | Remarques |
| --- | --- | --- |
| Générer avec un checkpoint connu | `generate_image` | Profil le plus réduit et recommandé. CairnMark attend et joint automatiquement le résultat |
| Découvrir les checkpoints installés | `list_local_models` | Activé temporairement, puis désactivé après la copie du nom de fichier exact |
| Inspecter manuellement un travail ou une image plus ancienne | `queue`, `get_image` | Inutile pour une génération gérée normalement par CairnMark |
| Enregistrer les valeurs par défaut de génération | `get_defaults` | Activé temporairement pour lire ou conserver le checkpoint et les paramètres d'échantillonnage par défaut |
| Créer et exécuter un workflow API | `create_workflow`, `enqueue_workflow` | Contrôle avancé du graphe, au lieu du générateur de haut niveau |
| Utiliser un workflow existant | `get_workflow`, `enqueue_workflow` | Charge un workflow et soumet son graphe au format API |
| Stocker un workflow généré | `save_workflow` | Écrit dans la bibliothèque de workflows utilisateur de ComfyUI et peut écraser un nom de fichier identique |
| Image vers image ou entrée de référence | `upload_image`, `generate_image` | L'entrée est d'abord téléversée, puis référencée par son nom de fichier ComfyUI |
| Inspecter les fichiers de modèles installés | `list_local_models`, `model_metadata` | L'inspection des métadonnées est plus coûteuse. La liste des candidats reste restreinte |

Les outils destructeurs ou d'administration (suppression de modèle, vidage de la file d'attente, redémarrage, installation de nœuds personnalisés, application d'un manifeste) ne sont activés que pour la requête qui les nécessite. Les arguments exacts sont examinés avant que l'appel ne soit autorisé.

Lorsque **Automatic tool scope** est activé, l'accordéon rapide sous le champ de saisie du chat permet de sélectionner le profil en cours. Un voyant rouge signale un sous-outil inclus, un voyant gris un sous-outil exclu. La sélection est enregistrée lorsque le message est envoyé et restaurée après un rechargement de la page. Un simple clic sur un voyant ne l'enregistre pas.

<a id="basic-text-to-image-tests"></a>
## Tests de base texte-vers-image

Ces prompts ne nécessitent que `generate_image`.

Test SD 1.x avec un checkpoint exact :

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 12345. Prompt: “a small stone lighthouse on a moonlit
> coast, cinematic photograph.” Wait for completion and display the resulting image.
> 
> <img src="../tools/tool-comfy-01.jpg" width="90%" alt="Espace de travail du chat CairnMark">

Test avec une graine différente :

> Generate one 512×512 image using ComfyUI. Use checkpoint
> `BestAll\photoart_V30.safetensors`, 15 steps, CFG 6, Euler sampler, normal
> scheduler, and seed 54321. Prompt: “a small stone lighthouse on a stormy
> coast at sunset, cinematic photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-02.jpg" width="90%" alt="Espace de travail du chat CairnMark">

Test SDXL, avec l'espace réservé remplacé par un nom de fichier installé exact :

> Generate one 1024×1024 image using ComfyUI. Use SDXL checkpoint
> `[EXACT_SDXL_CHECKPOINT]`, 20 steps, CFG 6, Euler sampler, normal scheduler,
> and random seed. Prompt: “an observatory above a sea of clouds at sunrise,
> cinematic architectural photograph.” Wait for completion and display the
> resulting image.
> 
> <img src="../tools/tool-comfy-03.jpg" width="90%" alt="Espace de travail du chat CairnMark">

Une graine explicite rend une génération reproductible. Le même graphe, le même prompt, le même checkpoint et la même graine permettent à ComfyUI de réutiliser ses nœuds en cache. Un temps d'exécution au terminal proche de `0.01 seconds` correspond donc à un résultat en cache réussi et non à une erreur. Une graine modifiée produit une nouvelle exécution.

<a id="listing-models-without-flooding-the-response"></a>
## Répertorier les modèles sans saturer la réponse

Ces prompts ne nécessitent que `list_local_models`, activé temporairement.

Candidats SDXL :

> Use ComfyUI `list_local_models` to inspect checkpoints only. Find filenames
> that appear to be SDXL models. Return at most 10 exact checkpoint filenames,
> sorted alphabetically. Do not list LoRAs, VAEs, embeddings, or other model
> types. Do not generate an image.
> 
> <img src="../tools/tool-comfy-04.jpg" width="90%" alt="Espace de travail du chat CairnMark">

Candidats SD 1.x :

> List at most 5 installed ComfyUI checkpoints that appear to use the Stable Diffusion 1.5 architecture from the Photo folder. 
> Small ~2 GB files only. Return exact checkpoint filenames only. Do not generate anything.
> 
> <img src="../tools/tool-comfy-05.jpg" width="90%" alt="Espace de travail du chat CairnMark">

Candidats regroupés :

> Inspect my installed ComfyUI checkpoints and group likely models into SD 1.x,
> SD 2.x, SDXL, Pony/Illustrious, Flux, and Unknown. Return at most 5 exact
> filenames per group. Do not include LoRAs or other model types and do not
> generate anything.
> 
> <img src="../tools/tool-comfy-06.jpg" width="90%" alt="Espace de travail du chat CairnMark">

`list_local_models` renvoie principalement des noms de fichier et des catégories de modèles. Une architecture déduite d'un nom de fichier n'est qu'une classification probable. Pour un ensemble restreint de candidats, `model_metadata` est activé temporairement et l'assistant vérifie au plus cinq noms de fichier exacts.

<a id="defaults-and-reusable-workflows"></a>
## Valeurs par défaut et workflows réutilisables

`get_defaults` est activé temporairement afin d'enregistrer un checkpoint couramment utilisé :

> Set the persistent ComfyUI generation defaults to checkpoint BestAll\photoart_V30.safetensors, 
> width 768, height 512, 25 steps, CFG 6, Euler sampler, and normal scheduler. 
> Show the saved values and do not generate an image.
> 
> <img src="../tools/tool-comfy-07.jpg" width="90%" alt="Espace de travail du chat CairnMark">
>
> ---
> 
> <img src="../tools/tool-comfy-08.jpg" width="90%" alt="Espace de travail du chat CairnMark">


Des valeurs explicites dans un appel ultérieur à `generate_image` remplacent les valeurs par défaut enregistrées.

Un workflow API généré nécessite `create_workflow` et `enqueue_workflow` :

> Create a `txt2img` API workflow using checkpoint
> `BestAll\photoart_V30.safetensors`, 512×512, 15 steps, CFG 6, Euler sampler,
> normal scheduler, seed 12345, and prompt “a small stone lighthouse on a
> moonlit coast.” Validate the workflow, enqueue it once, and report its prompt
> ID. Do not submit it more than once.

Un workflow enregistré nécessite `get_workflow` et `enqueue_workflow` :

> Load the saved ComfyUI workflow `[WORKFLOW_FILENAME.json]` in API format,
> summarize its checkpoint and output nodes, then enqueue it once. Do not alter
> the workflow and do not submit it more than once.

Les outils de workflow offrent un contrôle au niveau des nœuds. Pour les requêtes texte-vers-image ordinaires, `generate_image` présente une séquence d'appel plus courte et plus fiable.

<a id="result-display-and-local-files"></a>
## Affichage du résultat et fichiers locaux

Après que `generate_image` a renvoyé son identifiant de prompt, CairnMark accomplit les étapes restantes sans que le modèle interroge l'état ni ne devine un nom de fichier :

1. Il attend l'enregistrement correspondant dans l'historique ComfyUI.
2. Il lit la première référence d'image générée.
3. Il récupère les octets de l'image d'origine depuis ComfyUI.
4. Il les stocke sans redimensionnement ni réencodage, sous forme de copie d'aperçu dans le dossier `instance/preview`.

La bulle de l'assistant affiche l'aperçu avec les commandes d'aperçu agrandi, de recherche par image inversée et de téléchargement. La sortie d'origine de ComfyUI reste dans son propre dossier de sortie. Le chat renvoie à la copie d'aperçu, de sorte que les conversations enregistrées et importées conservent leur association avec les médias locaux.

<a id="troubleshooting"></a>
## Dépannage

| Problème | Cause et solution |
| --- | --- |
| Le service est gris et indisponible | Aucune commande de démarrage n'est enregistrée et le point d'accès configuré est hors ligne. ComfyUI est démarré manuellement, ou un chemin absolu de commande de démarrage est enregistré. |
| **Starting ComfyUI...** reste affiché | ComfyUI n'a pas répondu dans le délai de démarrage. Son terminal indique des erreurs de démarrage ou de nœud personnalisé. Le point d'accès et le port sont vérifiés. |
| Le prompt s'est exécuté en 0,01 seconde | L'historique est inspecté avant d'être considéré comme un échec. Avec la même graine fixe et le même workflow, tous les nœuds peuvent être en cache et la sortie précédente est renvoyée immédiatement. |
| L'assistant soumet plusieurs fois la même génération | Seul `generate_image` est activé pour la génération de base, et CairnMark est redémarré. |
| Checkpoint introuvable | Le nom de fichier relatif exact renvoyé par `list_local_models` est utilisé, sous-dossiers et extension `.safetensors` compris. |
| Aucune image n'apparaît | L'historique de ComfyUI doit contenir une sortie image récupérable. La sortie doit être au format PNG, JPEG, WebP ou GIF. |
| Contexte d'outils volumineux | Les outils de découverte, de file d'attente, de workflow, de gestion des modèles et de diagnostic sont désactivés après usage. La sélection rapide du périmètre automatique ne contient que les outils requis par le prompt suivant. |
| Les instructions mentionnent un autre service | **Tool guidance template** utilise une formulation générique et conserve `{tools}`. Voir l'exemple ci-dessous. |

```text
MCP tool access is enabled. Use only the tools listed below:
{tools}
```

Pour les interrupteurs globaux d'outils, les limites d'exécution et le comportement du périmètre automatique, consulter **[Gestion des outils MCP](./mcp-tools.md)**.