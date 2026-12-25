# Gestion des outils MCP

---

| <a href="../mcp-tools.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="./mcp-tools.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/mcp-tools.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Les outils MCP activés peuvent être exposés aux modèles de chat compatibles. L'accès aux outils est désactivé lors du premier lancement. Trois niveaux d'interrupteurs le contrôlent : l'interrupteur global, l'interrupteur du service principal et les interrupteurs individuels des sous-outils.

---

| Configuration de l'outil principal                                                                    | Configuration de l'outil                                                                         | Paramètre du point de terminaison                                                             |
|------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------|
| <img src="../tools/tool-setting-01.jpg" height="300px" alt="Configuration de l'outil MCP"> | <img src="../tools/tool-setting-02.jpg" height="300px" alt="Configuration de l'outil MCP"> | <img src="../tools/tool-setting-03.jpg" height="300px" alt="Configuration de l'outil MCP"> |
 
---

## Sources de connexion

| Source | Propriétaire | Découverte |
| --- | --- | --- |
| llama.cpp | Le serveur llama.cpp actif | Le serveur démarre avec sa propre configuration MCP |
| Custom | CairnMark | Les déclarations sont stockées dans `services/mcp.json` (stdio ou HTTP streamable) |

Un même service peut exister dans les deux sources. Les noms qualifiés tels que `llama::searxng` et `custom::searxng` conservent des paramètres enregistrés séparément.

---

## Première configuration

Le bouton d'outil sur la page d'accueil ouvre **MCP settings**. La première configuration s'effectue comme suit :

1. En l'absence d'une configuration Custom, une nouvelle est créée, ou des déclarations MCP exploitables sont importées depuis OpenCode.
2. Un service accessible est développé.
3. Son interrupteur principal et les seuls sous-outils requis sont activés.
4. Les champs de configuration propres au service sont remplis.
5. **Save** enregistre la configuration.
6. Un clic droit sur le bouton d'outil active l'utilisation globale des outils, suivie d'un nouvel enregistrement.

<img src="../tools/first-mcp.jpg" height="400px" alt="Configuration de l'outil MCP">

L'importation depuis OpenCode n'est proposée que lors de la première configuration et n'est jamais exécutée automatiquement. Les déclarations de connexion privées restent dans `services/mcp.json`.

---

## Formulaires de configuration propres au service

Certains services fournissent un formulaire de configuration. Types de champs pris en charge : texte, mot de passe, entier, liste, interrupteur booléen et point de terminaison. Des formulaires existent pour SearXNG, PostgreSQL, ComfyUI, Wikipedia, `yfmcp` et `yahoo-finance-mcp-server`.

Les champs de mot de passe sont stockés de manière chiffrée. Les valeurs ne servent qu'aux appels de service et ne sont pas renvoyées au navigateur.

---

## Enregistrement, vérification d'état et actualisation

- **Save** enregistre les paramètres et les états des interrupteurs des services qui étaient accessibles pendant la session modale en cours.
- **Status check** répète les vérifications d'accessibilité. Les définitions d'outils en cache et les interrupteurs enregistrés restent inchangés.
- **Refresh** redécouvre les sous-outils Custom et remplace les définitions en cache de ce service.
- **Cancel** ferme la fenêtre modale sans enregistrer les champs modifiés.

<img src="../tools/tool-setup.jpg" height="400px" alt="Configuration globale de l'outil MCP">

**Status check** sert aux problèmes de disponibilité. **Refresh** s'applique lorsqu'un service ajoute, supprime ou renomme des outils.

---

## État global des outils et politique d'exécution

Un clic droit sur l'icône d'outil sous le champ de saisie du chat ouvre **Tool status**. Les paramètres s'appliquent à toutes les sources MCP et sont enregistrés avec **Save** :

| Paramètre | Valeur par défaut | Objectif |
| --- | ---: | --- |
| Enable/Disable tools | Off | Suspend ou autorise tous les services d'outils enregistrés sans modifier leurs interrupteurs individuels |
| Automatic tool scope | Off | Active la portée rapide de la page d'accueil pour choisir les outils exacts exposés au modèle |
| Maximum tool-call rounds | 15 | Limite les cycles de continuation modèle-outils par réponse ; plage 1 à 20 |
| Maximum total tool calls | 30 | Limite l'ensemble des appels dans une réponse, y compris les appels parallèles ; plage 1 à 100 |
| Stop after consecutive failures | 2 | Met fin à l'exécution des outils après des échecs consécutifs répétés ; plage 1 à 10 |
| Maximum result characters | 20 000 | Tronque chaque résultat d'outil avant son renvoi au modèle ; plage 1 000 à 500 000 |
| Tool-use policy | Automatic | Détermine le moment où les définitions activées sont envoyées au modèle |
| Add tool guidance to system prompt | On | Ajoute des instructions valables uniquement lors de l'exécution ainsi que les noms des outils activés |
| Tool guidance template | Built in | Personnalise l'orientation d'exécution ; `{tools}` reçoit la liste de la portée rapide ou la liste complète des outils qualifiés |
| Capture webpage preview | On | Crée des captures d'écran en survol pour les liens ordinaires vers des pages publiques dans les réponses de l'assistant |
| Webpage preview timeout | 2 secondes | Limite la capture de chaque page ; plage de 1 à 30 secondes |

<img src="../tools/tool-global.jpg" height="550px" alt="Configuration globale de l'outil MCP">

L'interrupteur global laisse inchangés les choix de services et de sous-outils. Off les suspend. On rétablit l'ensemble précédemment sélectionné.

### Portée rapide des outils

Les définitions d'outils consomment le contexte d'entrée et sont renvoyées à chaque cycle de continuation du modèle. Avec de nombreux services activés, les schémas peuvent utiliser nettement plus de jetons d'entrée que la requête de l'utilisateur.

**Automatic tool scope** ajoute une flèche de configuration rapide à côté de l'icône d'outil sur la page d'accueil. L'accordéon horizontal répertorie tous les services principaux activés. Un voyant rouge signale un service comportant au moins un sous-outil sélectionné, un voyant gris un service n'en comportant aucun. Un clic sur le nom d'un service ouvre son menu de sous-outils. Un clic sur un sous-outil le fait basculer entre le rouge et le gris.

Un service comportant plus de quatre sous-outils affiche un interrupteur **All sub-tools** dans la première ligne du menu déroulant. On sélectionne tous les sous-outils répertoriés, off les désélectionne. Les services comportant quatre sous-outils ou moins omettent cet interrupteur.

La portée rapide constitue une liste d'autorisation de demandes placée au-dessus de **MCP settings** :

<img src="../tools/tool-autoscope.jpg" width="95%" alt="Configuration globale de l'outil MCP">

- Elle n'active jamais un service ou un sous-outil désactivé dans MCP settings.
- Un service principal devient gris automatiquement lorsque tous ses sous-outils sont désactivés.
- Lorsque tous les sous-outils de la portée rapide sont désactivés, l'icône d'outil principal devient inactive et aucune définition d'outil n'est envoyée.
- La modification d'un voyant ne modifie que l'état actuel du navigateur.
- **Send** enregistre la portée rapide actuelle. Le rechargement de la page d'accueil rétablit la même sélection.

Lorsque Automatic tool scope est activé, `{tools}` dans le modèle d'orientation ne reçoit que les noms sélectionnés, sans le fournisseur :

```text
Available tools:
- Time: convert_time
- Time: get_current_time
- Time: get_time_ago
```

Cette orientation est ajoutée à la requête système sortante, et seuls les outils dont les noms `Service: tool` figurent dans la liste générée sont exposés. La formulation de la requête de l'utilisateur n'intervient aucunement dans la sélection des outils. Les schémas visibles par le modèle et l'orientation système correspondent donc à l'accordéon.

<img src="../tools/auto-scope.jpg" width="95%" alt="Configuration globale de l'outil MCP">

Lorsque **Automatic tool scope** est désactivé, l'accordéon est masqué et l'ensemble complet des outils activés reste actif. `{tools}` conserve alors les identités qualifiées, telles que `custom::Time::get_current_time`.

Politiques d'utilisation des outils :

- **Automatic :** le modèle choisit les outils activés lorsqu'il le juge utile.
- **Ask before each response :** une invite demande l'autorisation avant que les outils activés ne soient envoyés avec la requête.
- **Manual only :** les outils ne sont exposés que lorsque le message de l'utilisateur commence par `/tool` ou `/tools`.

L'orientation relative aux outils n'est ajoutée qu'au moment de la requête. La requête système visible et enregistrée reste inchangée. Un modèle personnalisé dépourvu de `{tools}` reçoit automatiquement la liste des outils visible par la requête, ajoutée en fin de contenu.

---

## Exécution des outils

Lorsque les trois niveaux d'interrupteurs sont activés, les définitions activées sont envoyées au modèle, réduites par **Automatic tool scope** si celui-ci est actif. Le modèle sélectionne un outil visible, CairnMark le valide et l'exécute, ajoute le résultat à la transcription du modèle, puis demande au modèle de continuer. Les outils portant le même nom provenant de sources différentes restent distincts.

L'exécution s'arrête au nombre de cycles, au nombre total d'appels ou au nombre d'échecs consécutifs configuré. CairnMark supprime alors les définitions d'outils et demande une réponse finale. Pendant l'exécution, la bulle de chargement affiche `provider::tool call... [n]`. Une fois le travail de l'outil terminé, elle revient à l'état de réflexion normal.

Une bulle d'assistant achevée affiche une icône d'outil à côté de **Show API request body** lorsqu'au moins un outil a été appelé. L'infobulle répertorie chaque identité `provider::tool` distincte utilisée par la réponse. Le marqueur est conservé avec l'historique actif, les conversations enregistrées et les conversations exportées.

Les services Custom stdio restent connectés pendant toute la boucle d'outils de l'assistant. Des serveurs dotés d'un état tels que LibreOffice peuvent donc créer un document, réutiliser son identifiant de document d'un appel de modification à l'autre, l'enregistrer, puis le fermer avant la fin du processus MCP.

Un enregistrement réussi dans LibreOffice dans `Generated-documents` génère une carte de document avec une action de téléchargement. La carte est restaurée lors du chargement de l'historique actif, de la reprise d'une conversation enregistrée ou de l'importation d'une conversation, à condition que le fichier existe localement. Une cible d'enregistrement sous le nom déjà existante reçoit un nom de fichier comportant un horodatage et n'est pas écrasée.

---

## SearXNG

L'installation locale de SearXNG, la configuration des moteurs, les vérifications d'API directes, les exemples de recherche d'images, d'audio et de vidéos, ainsi que le dépannage sont décrits dans le **[Guide de configuration de l'outil MCP et de SearXNG local](./tool-setup.md)**.

## Exemples d'outils personnalisés

- **[Exemples d'outils MCP personnalisés](./mcp-tools-examples.md)** : installation, valeurs de formulaire, requêtes de test, traitement des sorties et dépannage des exemples Weather et Stock inclus, d'AntV Chart et de LibreOffice.
- **[Exemples MCP Wikipedia et Yahoo Finance](./mcp-tools-examples-2.md)** : Wikipedia local à l'application et deux alternatives Yahoo Finance sans clé, avec installation PowerShell, valeurs par défaut contrôlées par le schéma, requêtes de test et instructions de mise à niveau.
- **[Installation et configuration de LanguageTool MCP](./mcp-tools-examples-languagetool.md)** : vérifications locales de l'orthographe, de la grammaire, de la ponctuation et du style au moyen d'un serveur LanguageTool existant.

---

| Recherche d'une station de radio (lecteur sur le résultat)               | Recherche d'informations actualisées                                            |
|--------------------------------------------------------------------------|----------------------------------------------------------------------------------|
| <img src="../tools/tool-example-01.jpg" height="400px" alt="Exemple d'outil MCP"> | <img src="../tools/tool-example-02.jpg" height="400px" alt="Exemple d'outil MCP"> |


| Lecture de contenu local et du web                                       | Synthèse d'informations par recherche web                                        |
|--------------------------------------------------------------------------|-----------------------------------------------------------------------------------|
| <img src="../tools/tool-example-03.jpg" height="400px" alt="Exemple d'outil MCP"> | <img src="../tools/tool-example-04.jpg" height="400px" alt="Exemple d'outil MCP"> |

## Dépannage

| Problème | Cause et solution |
| --- | --- |
| Le bouton d'outil est absent | Le modèle actif n'indique pas de capacité d'appel d'outils dans les paramètres de modèle enregistrés. La réouverture de la fenêtre modale locale des paramètres actualise les capacités. Autrement dit, un modèle doté de cette capacité est sélectionné. |
| Un service est hors ligne | La commande, les arguments, l'URL et le délai d'attente sont vérifiés dans `services/mcp.json`. Pour un schéma de point de terminaison, **Test access** vérifie les valeurs non enregistrées. Pour les outils llama.cpp, le serveur doit avoir démarré avec la configuration MCP souhaitée. **Status check** est effectué après la correction du point de terminaison. |
| Un outil est visible mais jamais appelé | Les interrupteurs global, de service et de sous-outil doivent tous être activés. Une demande explicite d'utilisation de l'outil, associée à l'exigence de renvoyer les URL des sources ou des faits issus des outils plutôt que des exemples simulés, rend l'appel plus probable. |