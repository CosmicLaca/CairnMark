<a id="model-provider-setup"></a>
# Configuration du fournisseur de modèles

---

| <a href="../model-setup.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/model-setup.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="./model-setup.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/model-setup.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/model-setup.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/model-setup.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/model-setup.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---------------------------------------------------------------------------------------------------------------------------------:|:-------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                          <sub>ENG</sub>                                                           |                                                   <sub>DEU</sub>                                                    | <sub>GSW</sub> | <sub>DEU</sub> |                                                <ins>**FRA**</ins>                                                 | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---


Un espace de travail fournisseur couvre les serveurs locaux, les API hébergées et les points d'accès personnalisés compatibles OpenAI. Un modèle est disponible sur les pages de chat et de benchmark lorsque son fournisseur est accessible et que le fournisseur comme le modèle sont activés.

<img src="../setup/setup-models.jpg" width="82%" alt="Page de configuration des fournisseurs de modèles">

---

<a id="supported-provider-types"></a>
## Types de fournisseurs pris en charge

| Type | Fournisseurs | Comportement de découverte |
| --- | --- | --- |
| Local multi-modèles | llama.cpp | Lit le catalogue en direct et enregistre les interrupteurs individuels de modèles |
| Local mono-modèle | vLLM | Enregistre le point d'accès et lit en direct le modèle actuellement chargé |
| API hébergées | OpenRouter, OpenAI, Google Gemini, Anthropic, Mistral, DeepSeek, OpenCode, OpenCode-ZEN, Z.ai, Grok | Lit le catalogue du fournisseur au moyen d'une clé d'API et enregistre les interrupteurs de modèles. Certains fournisseurs sélectionnés peuvent utiliser un CLI installé à la place |
| Personnalisé | Tout point d'accès local compatible | Lit un catalogue de modèles compatible OpenAI |

Le sélecteur **Model providers** filtre les cartes de configuration. Le filtre sélectionné est enregistré immédiatement et restauré lors de la visite suivante. **Show all providers** efface le filtre. **Add custom provider** ouvre la boîte de dialogue de fournisseur personnalisé et laisse le filtre inchangé.

<a id="provider-state-marker"></a>
### Indicateur d'état du fournisseur

Le cercle numéroté de chaque filtre de fournisseur résume l'état du fournisseur. Le bouton de filtre lui-même reste inchangé.

<img src="../setup/setup-models-top.jpg" width="95%" alt="Page de configuration des fournisseurs de modèles">

| État du fournisseur | Cercle numéroté |
| --- | --- |
| Hors ligne | Apparence inactive |
| En ligne, fournisseur désactivé | Centre inactif avec une fine bordure jaune |
| En ligne, fournisseur activé | Apparence active remplie de jaune |

L'indicateur montre l'accessibilité du fournisseur et l'interrupteur au niveau du fournisseur. Les interrupteurs de modèles sont indépendants et gérés dans la configuration du fournisseur.

---

| Configuration d'un fournisseur connu                                                         | Configuration personnalisée                                                                 | Fournisseur personnalisé                                                                                       |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| <img src="../setup/setup-models-01.jpg" height="300px" alt="Espace de travail de configuration des modèles"> | <img src="../setup/setup-models-02.jpg" height="300px" alt="Espace de travail de configuration des modèles"> | <img src="../setup/setup-models-03.jpg" height="300px" alt="Espace de travail de configuration des modèles"> |

---

<a id="connect-a-provider"></a>
## Connecter un fournisseur

Séquence de configuration sur **Setup models** :

1. Un fournisseur est choisi et **Open setup** ouvre sa boîte de dialogue.
2. L'adresse et le port locaux, ou la clé d'API du fournisseur hébergé, sont saisis.
3. **Read Models** charge le catalogue.
4. Les entrées du catalogue à conserver sont activées.
5. **Save Configuration** enregistre la configuration.
6. Le fournisseur est activé une fois que son état indique en ligne.

Les nouvelles configurations de fournisseur démarrent désactivées. Un fournisseur activé qui devient inaccessible est désactivé automatiquement, afin qu'un modèle indisponible ne puisse pas rester actif.

<img src="../setup/setup-models-04.jpg" width="600px" alt="Espace de travail de configuration des modèles">

<a id="use-an-installed-provider-cli"></a>
### Utiliser un CLI de fournisseur installé

OpenAI, Anthropic, Google Gemini, OpenCode et Grok peuvent fonctionner via leurs clients en ligne de commande installés localement. CairnMark n'envoie alors aucune requête d'API directe. Les commandes sont `codex`, `claude`, `gemini`, `opencode` et `grok`, respectivement.

Le CLI est installé, authentifié et configuré en dehors de CairnMark. Dans la boîte de dialogue **Configure provider**, l'interrupteur **Via CLI** de la zone **Read Models** active le transport CLI. **Read Models** liste les entrées de modèle fournies par le CLI, **Save Configuration** les enregistre, et le fournisseur est activé comme d'habitude.

L'interrupteur affiche **CLI installed** lorsque l'exécutable est trouvé. Sinon, il reste désactivé et affiche **CLI not installed**. La disponibilité du CLI détermine également si un fournisseur CLI enregistré peut indiquer l'état en ligne et être activé.

<img src="../setup/provider-cli.jpg" width="600px" alt="Espace de travail de configuration des modèles">

Lorsque **Via CLI** est activé :

- Le champ de saisie de la clé d'API est ignoré. Le CLI utilise sa propre authentification et sa propre configuration. Une clé d'API CairnMark enregistrée précédemment est conservée pour un usage ultérieur en API directe et n'est pas transmise au processus CLI.
- **Read Models** lit depuis le client installé. Codex, Claude et Gemini utilisent le modèle trouvé dans leur configuration locale, ou affichent **Client-configured default** lorsqu'aucun modèle explicite n'est trouvé. OpenCode et Grok peuvent renvoyer leurs listes de modèles CLI disponibles.
- Les entrées renvoyées utilisent les interrupteurs de modèle habituels. **Client-configured default** correspond à un choix de modèle géré entièrement par le client du fournisseur.
- Les sélecteurs de modèles nomment le transport, par exemple `OpenCode.CLI::model-name` ou `OpenAI.CLI::Client-configured default`.
- Le chat, la création de benchmark, l'exécution de benchmark et l'évaluation fondée sur les modèles utilisent le transport CLI chaque fois que le fournisseur sélectionné est enregistré en mode CLI.

Le mode clé d'API directe revient lorsque **Via CLI** est désactivé, avec une nouvelle lecture du catalogue et un enregistrement. Les deux transports partagent un seul état marche/arrêt au niveau du fournisseur. Le transport enregistré détermine le catalogue et le chemin d'exécution utilisés.

Le mode CLI ne prend en charge que les requêtes textuelles. Les pièces jointes de CairnMark et les appels d'outils CairnMark MCP ne sont pas disponibles via les adaptateurs CLI.

<a id="local-endpoint-examples"></a>
### Exemples de points d'accès locaux

Valeurs locales typiques :

- llama.cpp : `http://127.0.0.1` et port `8080`
- vLLM : `http://127.0.0.1` et port `8001`
- un serveur de bureau compatible OpenAI : l'hôte et le port affichés, souvent `http://127.0.0.1:1234`

Ce sont les valeurs annoncées par le serveur en cours d'exécution qui s'appliquent. CairnMark lui-même reste lié à localhost tout en contactant un autre point d'accès local.

---

<a id="add-a-custom-provider"></a>
## Ajouter un fournisseur personnalisé

**Add custom provider** s'adresse aux applications locales qui exposent un catalogue de modèles compatible OpenAI et une API de chat-completions. La boîte de dialogue demande :

1. Un nom d'affichage unique.
2. L'adresse et le port du serveur.
3. Une clé d'API, uniquement si le serveur local en exige une.

La lecture du catalogue, la sélection des modèles et l'enregistrement achèvent la configuration.

---

<a id="api-key-handling"></a>
## Gestion des clés d'API

Les clés des fournisseurs hébergés sont chiffrées avant d'être stockées localement. La clé de chiffrement est stockée séparément dans `.secret/encryption.key`. Les clés enregistrées ne sont pas renvoyées au navigateur.

`instance/` et `.secret/` sont sauvegardés ensemble. Une restauration limitée aux bases de données rend les identifiants chiffrés illisibles.

---

<a id="model-parameters"></a>
## Paramètres de modèle

Les modèles locaux llama.cpp et vLLM peuvent exposer des paramètres d'échantillonnage par défaut. CairnMark les met en cache par `provider::model`. L'ouverture ultérieure de la modale de paramètres lit le cache.

La suppression de la ligne en cache d'un modèle local fait que la prochaine ouverture de la modale récupère les valeurs par défaut à jour. Les paramètres supplémentaires de la modale ne durent que pour la session. **Save setup** n'enregistre que les principaux champs de chat décrits dans le **[guide du chat](chat.md)**.

---

<a id="model-setup-and-capabilities"></a>
## Configuration des modèles et capacités

Chaque ligne de modèle d'une configuration de fournisseur comporte un bouton **Model setup**. Il ouvre la modale **Model settings**, dans laquelle la taille de contexte et les indicateurs de capacités sont définis lorsque le fournisseur ne les annonce pas via une API (fournisseurs hébergés).

<img src="../setup/model-setup.jpg" width="400px" alt="Espace de travail de configuration des modèles">

- **n_ctx** : taille du contexte en tokens. Pour llama.cpp, elle suit le mode de démarrage détecté (`n_ctx`, `fit_off` ou `fit_on`). Pour les fournisseurs hébergés, elle est stockée sous le niveau d'API sélectionné (par défaut `Free`).
- **Modalities** : prise en charge des entrées vision, vidéo et audio. Les valeurs enregistrées commandent les boutons de téléversement de médias dans le chat.
- **Chat template capabilities** : indicateurs de prise en charge des appels d'outils et des outils. Les valeurs enregistrées commandent l'indicateur de capacité d'outils et l'icône d'outil dans les sélecteurs de modèles.
- **API tier** : fournisseurs hébergés uniquement. Le niveau correspond à la clé d'accès, et la taille de contexte est enregistrée par niveau. La ligne d'état du chat affiche `API::<tier>` (par exemple `API::Plus`).

Valeurs par défaut : `4096` tokens pour `n_ctx`, tous les interrupteurs de modalités et d'outils désactivés, niveau `Free`. Les données de capacité enregistrées apparaissent également sous forme d'icônes à côté des noms de modèles dans la liste de configuration et dans les listes déroulantes des sélecteurs de modèles, partout dans l'application.

---

<a id="model-selector-provider-filter"></a>
## Filtre de fournisseur du sélecteur de modèles

Les listes déroulantes des sélecteurs de modèles des pages de chat, de création de benchmark et d'exécution de benchmark comportent un filtre de fournisseur compact au-dessus de la liste.

<img src="../chat/model-filter.jpg" width="400px" alt="Espace de travail de configuration des modèles">

- **All** est toujours disponible et affiche tous les modèles actifs.
- Les autres boutons n'apparaissent que pour les fournisseurs en ligne et activés.
- Un bouton de fournisseur limite la liste déroulante aux modèles de ce fournisseur.
- Chaque page mémorise son propre filtre et le restaure à la réouverture.

<a id="troubleshooting"></a>
## Dépannage

| Problème | Cause et solution |
| --- | --- |
| Un fournisseur ne peut pas être activé | Vérifier que la configuration est enregistrée, ainsi que l'adresse, le port, le type de clé d'API, les autorisations du compte et la disponibilité du fournisseur. Relire le catalogue après avoir modifié les identifiants. Pour vLLM, le serveur doit avoir un modèle chargé. |
| Un modèle est absent des pages de chat ou de benchmark | Le fournisseur doit être en ligne et activé, et l'interrupteur du modèle activé. La configuration doit être enregistrée après avoir modifié les interrupteurs de modèles. Pour un fournisseur mono-modèle en direct, la page doit être rechargée après que le serveur a changé de modèle. |
| Une requête de catalogue hébergée échoue | Les erreurs du fournisseur sont résumées sans exposer de secrets. La clé doit appartenir au fournisseur sélectionné. Une clé Groq, par exemple, ne fonctionne pas comme une clé xAI Grok. Lorsque la clé est acceptée mais que l'accès au catalogue est refusé, la facturation et les autorisations d'utilisation dans le tableau de bord du fournisseur s'appliquent. |
| Un fournisseur CLI ne peut pas lire les modèles ou exécuter une requête | Vérifier que le CLI figure dans le `PATH` et que la boîte de dialogue de configuration affiche **CLI installed**. Exécuter le client du fournisseur directement pour confirmer qu'il est authentifié et qu'il termine une requête avec sa configuration actuelle. Rouvrir la configuration du fournisseur, exécuter **Read Models** et enregistrer le catalogue CLI actualisé. **Client-configured default** se modifie dans la configuration du CLI du fournisseur. Désactiver **Via CLI** avec une configuration de clé d'API enregistrée rétablit l'accès direct à l'API. |