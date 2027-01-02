# Espace de travail du chat

---

| <a href="../chat.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/chat.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="./chat.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/chat.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/chat.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/chat.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/chat.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/chat.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/chat.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/chat.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---------------------------------------------------------------------------------------------------------------------------------:|:-------------------------------------------------------------------------------------------------------------------:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                          <sub>ENG</sub>                                                           |                                                   <sub>DEU</sub>                                                    |                                                <ins>**FRA**</ins>                                                 | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

La page Home constitue l'espace de travail du chat. Elle contient le sélecteur de modèle, le prompt système, les commandes de génération, les pièces jointes, les onglets de chat, les conversations enregistrées, la recherche et les outils MCP.

<img src="../chat/chat-main.jpg" width="82%" alt="Page Home de CairnMark avec l'espace de travail du chat, le sélecteur de modèle et le compositeur">

## Sommaire

1. [Premiers pas](#1-getting-started)
2. [Commandes de génération](#2-generation-controls)
3. [Conversations](#3-conversations)
4. [Réponses](#4-replies)
5. [Pièces jointes](#5-attachments)
6. [Outils MCP](#6-mcp-tools)
7. [Recherche et balises](#7-search-and-tags)
8. [Dépannage](#8-troubleshooting)

**Recherche rapide**

| Sujet | Section |
| --- | --- |
| Sélection du modèle par capacité, vitesse ou qualité | [1.2](#12-model-list-filters) |
| Adaptateurs LoRA | [1.4](#14-lora-adapters-llamacpp) |
| Décodage spéculatif | [1.5](#15-speculative-decoding-llamacpp) |
| Limitation de la taille du contexte | [2.3](#23-context-and-compaction), [3.5](#35-history-feedback) |
| Réglages distincts par onglet | [3.2](#32-per-tab-setup) |
| Comparaison de modèles sur un même prompt | [3.4](#34-response-tabs), [4.5](#45-speed), [4.6](#46-model-quality) |
| Détection des menaces dans les réponses | [2.1](#21-streaming-cache-threat-detection-and-abort) |
| Recherche d'anciens messages | [7](#7-search-and-tags) |
| Sauvegarde et transfert de chats | [3.6](#36-save-load-import-and-export) |
| Vérification grammaticale des pièces jointes texte/Markdown | [5.2](#52-grammar-check-languagetool) |
| Limitation des outils proposés à un modèle | [6](#6-mcp-tools) |

---

## 1. Premiers pas

### 1.1 Premier message

Un message requiert un modèle activé. Les fournisseurs et les modèles s'activent sur **[Setup models](model-setup.md)**. Le modèle se choisit sous **Active model for the chat**. Le prompt système et les réglages de génération sont facultatifs. **Send** envoie le message.

Chaque bulle d'assistant affiche le fournisseur, le modèle, le temps de réponse, le nombre de tokens et le corps de la requête (**Show API request body**). **Use this model** resélectionne le modèle de la bulle s'il est toujours disponible.

<img src="../chat/dialog-01.jpg" width="82%" alt="Conversation de chat avec les détails de la réponse de l'assistant">

### 1.2 Filtres de la liste des modèles

Les boutons de fournisseur situés au-dessus du sélecteur limitent la liste à un seul fournisseur. La rangée d'icônes en dessous filtre par capacité, vitesse et qualité. Une icône devient verte lorsque son filtre est activé et grise lorsqu'il est désactivé.

| Filtre | Niveaux | Logique |
| --- | --- | --- |
| Capacité | image, vidéo, audio, outils, raisonnement, décodage spéculatif | **AND** : image + décodage spéculatif ne liste que les modèles possédant les deux |
| Vitesse | cinq niveaux (4.5) | **OR** : aucune sélection ou les cinq sélectionnées désactive le filtre |
| Qualité | visage souriant au-dessus de 4, visage neutre de 3 à 4, visage triste en dessous de 3 (4.6) | **OR** : les modèles sans valeur de qualité sont masqués tant qu'une icône est activée. Les trois icônes affichent tous les modèles possédant une valeur de qualité. Aucune sélection ne désactive le filtre |

<img src="../chat/model-filter-01.jpg" width="50%" alt="Liste des modèles filtrée par les icônes de fournisseur, de capacité, de vitesse et de qualité">

Le fournisseur, la capacité, la vitesse, la qualité et la recherche par nom se combinent avec **AND**. Le résultat peut être vide.

### 1.3 Réglages enregistrés

**Save setup** stocke le modèle sélectionné, le prompt système, la température, le top p, le top k, le min p, la graine (seed) et la limite de messages récents. La fenêtre modale des paramètres supplémentaires est exclue.

<img src="../chat/chat-setup.jpg" width="30%" alt="Bouton Save setup et valeurs de formulaire enregistrées">

### 1.4 Adaptateurs LoRA (llama.cpp)

**LoRA setup**, sous le sélecteur de modèle, gère les adaptateurs LoRA du modèle llama.cpp sélectionné.

<img src="../chat/chat-lora.jpg" width="40%" alt="Commandes du chat : options de streaming, de raisonnement, de contexte et de compaction">

| Action | Comportement |
| --- | --- |
| Open | Vérifie si le modèle fournit des données LoRA. Sans données LoRA, la fenêtre modale affiche un message. |
| Load | Applique les réglages LoRA enregistrés du modèle. Sans réglages enregistrés, les adaptateurs actuellement chargés dans llama.cpp sont listés. |
| Reload LoRA list | Relit la liste des adaptateurs depuis llama.cpp et remplace la liste dans la fenêtre modale. |
| Ligne d'adaptateur | Interrupteur On/Off et `scale` (pas de `0.1`). Off règle le scale à `0` et désactive le champ. On active le champ avec un scale de `1` par défaut. |
| Save LoRA setting | Stocke les interrupteurs et les scales par modèle. |

Une requête de chat inclut les réglages LoRA lorsque le modèle a LoRA activé et que des réglages enregistrés existent. Les adaptateurs activés utilisent leur scale enregistré, les adaptateurs désactivés utilisent `0`.

Une réponse affiche une icône LoRA à côté de l'icône du corps de la requête lorsqu'un scale utilisé est supérieur à `0`. L'infobulle liste les noms et les scales. Le cadre LoRA setup affiche la même icône lorsque des réglages enregistrés existent.

### 1.5 Décodage spéculatif (llama.cpp)

Le décodage spéculatif accélère la génération. Un mécanisme de brouillon (draft) propose plusieurs tokens, et le modèle principal conserve ceux qui sont acceptés. CairnMark reconnaît les spéculations **MTP** configurées (y compris le MTP intégré), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** et **n-gram**. Tous les mécanismes partagent une seule icône de capacité. Son infobulle indique le mécanisme détecté.

L'ouverture de **Set more parameters** pour un modèle llama.cpp local détecte et enregistre sa prise en charge du décodage spéculatif. Le résultat enregistré, y compris « non pris en charge », est réutilisé lors des ouvertures ultérieures. Après une modification de la configuration de lancement de llama.cpp, **Delete from local DB** suivi d'une nouvelle ouverture de la fenêtre modale répète la détection.

<img src="../chat/model-params.jpg" width="80%" alt="Commandes du chat : options de streaming, de raisonnement, de contexte et de compaction">

L'icône apparaît à côté des modèles pris en charge, dans l'en-tête **Additional model parameters**, et comme filtre sous le sélecteur de modèle du chat. Le filtre ne liste que les modèles dont la prise en charge a été détectée. L'icône indique que le modèle chargé est configuré pour la spéculation. Elle n'indique pas qu'une réponse particulière a accepté des tokens de brouillon.

Une bulle d'assistant affiche l'icône lorsque sa réponse a utilisé la spéculation. L'infobulle donne le nom du mécanisme et les détails signalés par llama.cpp : nombre de tokens brouillés, nombre de tokens acceptés et pourcentage d'acceptation.

Certains modèles de brouillon ne fonctionnent qu'avec un modèle de base ou un LoRA particulier. Seules les combinaisons documentées sont compatibles. Un LoRA associé et le MTP se chargent dans le même préréglage llama.cpp, avec le scale de LoRA recommandé. Le modèle de brouillon est figé au démarrage de l'instance du modèle. Les scales de LoRA peuvent varier selon les requêtes.

llama.cpp peut automatically pick up un fichier annexe `mtp-*.gguf` stocké à côté du modèle principal, même lorsque le préréglage actif ne le nomme pas. Des configurations spéculatives et non spéculatives distinctes exigent que les annexes soient stockées hors du répertoire du modèle principal et référencées uniquement depuis le préréglage spéculatif. La spéculation ne peut pas être désactivée de manière fiable pour une seule requête. Une exécution non spéculative garantie exige une configuration llama.cpp démarrée sans le mécanisme de brouillon.

### 1.6 Contexte et paramètres par préréglage llama.cpp

La taille du contexte d'un modèle llama.cpp dépend du préréglage de démarrage actif (mémoire, GPU, cache ou réglages spéculatifs). CairnMark enregistre le contexte et les paramètres du modèle séparément pour chaque préréglage.

**Set more parameters** lit et enregistre la taille du contexte et les paramètres actuels du modèle local sélectionné. Le libellé du modèle affiche le contexte enregistré pour le préréglage actif. L'icône d'information à côté de l'identifiant du préréglage affiche les détails du préréglage.

Un préréglage différent compte comme une configuration différente. Le compteur de contexte affiche alors un contexte inconnu, et l'indicateur de **Set more parameters** devient rouge jusqu'à ce que les paramètres soient relus pour ce préréglage.

Dans la liste des modèles du chat, un point rouge et un fond chaud signalent les modèles dont les paramètres ne sont pas lus pour le préréglage actuel. Le signal disparaît après la lecture.

Un modèle que llama.cpp ne peut pas charger avec le préréglage actuel est signalé comme indisponible dans la liste des modèles. Le petit bouton de déverrouillage à côté du modèle efface le signal. Les paramètres sont alors lus à nouveau.

---

## 2. Commandes de génération

<img src="../chat/chat-controls.jpg" width="80%" alt="Commandes du chat : options de streaming, de raisonnement, de contexte et de compaction">

### 2.1 Streaming, cache, pondération, détection des menaces et interruption

| Commande | Effet |
| --- | --- |
| **Stream responses** | Affiche la réponse au format Markdown pendant sa génération. Off : une bulle de chargement indique la progression en caractères. Enregistré à l'envoi. |
| **Cache** | Mise en cache du prompt. On : le début inchangé de la conversation est réutilisé, de sorte que les relances démarrent généralement plus vite. Off : chaque requête est traitée depuis le début, ce qui donne des temps comparables. |
| **Weights** | Priorise la requête actuelle et le contexte plus récent par rapport aux tours plus anciens. Pertinent pour les chats comportant plusieurs requêtes utilisateur. Off (par défaut) : l'historique est envoyé sans pondération. Le réglage global est enregistré à l'envoi. |
| **Thr. Det.** | Détection des menaces et des logiciels malveillants cachés dans les réponses du modèle. Activée par défaut. Off renvoie des réponses non filtrées, par exemple pour la recherche en sécurité. |
| **Abort** | Interrompt la requête active et supprime le dernier message resté sans réponse. Les messages d'assistant terminés sont conservés. |

L'interrupteur rouge **Thr. Det.** se trouve à côté de **Cache**, séparé des autres commandes par un trait vertical. Son réglage est enregistré par modèle lors de **Send**. Modifier l'interrupteur sans envoyer ne l'enregistre pas. La sélection d'un autre modèle charge le réglage enregistré de ce modèle, ou **On** s'il n'en existe aucun.

Le réglage enregistré s'applique au modèle dans tout CairnMark : chat, création de benchmark, exécutions de benchmark et autres flux de travail impliquant des réponses de modèle. Les pages dépourvues de l'interrupteur affichent un badge en forme de bouclier près du sélecteur de modèle. Un bouclier coché signifie que la détection est activée, un bouclier barré qu'elle est désactivée. La détection réduit le risque lié au contenu suspect des réponses. Elle n'identifie pas toutes les réponses malveillantes.

### 2.2 Raisonnement

Pour les modèles llama.cpp prenant en charge l'effort de raisonnement, un interrupteur **Reasoning** apparaît à côté de **Stream responses**. On : un niveau proposé par le modèle (par exemple **low**, **medium**, **xhigh**) peut être sélectionné. Off : la réflexion est désactivée pour la requête. L'interrupteur est désactivé après chaque rechargement de page.

L'effort de raisonnement pilote la réflexion cachée. La longueur de la réponse est limitée par un paramètre de nombre maximal de tokens.

### 2.3 Contexte et compaction

Le compteur de contexte estime les tokens d'entrée et de sortie par rapport à la taille du contexte du modèle. Pour un modèle llama.cpp local, la taille est enregistrée par préréglage de démarrage (1.6).

- **Prev. messages** conserve le nombre indiqué de paires utilisateur/assistant récentes. **Send all previous** supprime la limite.
- **Compact** résume la conversation avec le modèle. Le résumé devient le nouveau point de départ. La compaction automatique s'exécute à un pourcentage choisi lorsque la taille du contexte est connue. Les prompts se modifient dans `System-prompts/compress_system.md` et `compress_user.md`.
- L'icône en forme de corbeille sur une bulle de résumé supprime le résumé. Les messages antérieurs redeviennent un contexte actif, et les deux compteurs sont recalculés avec la valeur actuelle de **Prev. messages**.

---

## 3. Conversations

### 3.1 Onglets de chat

Chaque onglet constitue une conversation indépendante, avec ses propres messages, son compteur de contexte et sa liste de pièces jointes.

<img src="../chat/chat-tabs.jpg" width="90%" alt="Onglets de chat au-dessus de la conversation, avec le bouton d'ajout d'onglet">

- **+** crée un onglet vide (`Chat 1`, `Chat 2`, …). Jusqu'à 10 onglets peuvent être ouverts.
- Un double-clic sur un titre renomme l'onglet. `Enter` ou un clic ailleurs enregistre.
- Les onglets et leurs conversations survivent à un rechargement. Un onglet sans messages est supprimé. Un onglet vide est affiché lorsqu'aucun onglet ne contient de messages.
- Le premier onglet ne peut pas être fermé. **×** sur les autres onglets supprime l'onglet et ses messages. **Clear chat** fait de même pour l'onglet actif.

La recherche (7), l'accordéon des pièces jointes (5.3), les valeurs de contexte et les actions de chat enregistré (3.6) s'appliquent à l'onglet actif.

### 3.2 Réglages par onglet

L'icône en forme d'engrenage à gauche de l'en-tête d'un onglet ouvre **[tab name] tab related settings**.

<img src="../chat/per-tab-setup.jpg" width="40%" alt="Message utilisateur avec les icônes Copy, Re-use et Answer again">

- **Enable tab setup :** on, l'onglet utilise ses propres réglages. Off, l'onglet utilise le **Chat setup** global de la barre latérale droite.
- Les réglages de l'onglet comprennent le modèle, LoRA (on/off et scale, issus des réglages LoRA enregistrés du modèle), le prompt système, les paramètres de génération et les paramètres supplémentaires du modèle.
- **Prev. messages** / **Send all previous messages** remplacent le réglage global d'historique pour l'onglet. Les commandes globales d'historique sont verrouillées tant que les réglages de l'onglet sont activés. Le compteur de contexte utilise la valeur de l'onglet.
- **Weights** sous **Generation parameters** remplace l'interrupteur global **Weights** tant que les réglages de l'onglet sont activés.
- **Set more parameters** part des paramètres globaux enregistrés du modèle. **Set** enregistre les valeurs propres à l'onglet, **Unset** les efface. Les paramètres globaux restent inchangés.
- **Save setup** stocke les réglages avec l'onglet. La suppression de l'onglet supprime ses réglages.

### 3.3 Actions sur les messages

Les messages utilisateur comportent cinq icônes :

- **Copy** place le texte dans le presse-papiers.
- **Re-use** renvoie le message dans la zone de saisie pour édition et renvoi.
- **Answer again** renvoie le message avec le modèle et les réglages actuels et ajoute la réponse sous forme d'onglet de réponse (3.4).
- **Edit** ouvre le texte de la requête dans un éditeur en ligne. **Resend** envoie le texte modifié avec le modèle et les réglages actuels et remplace la réponse active pour cette requête. **Cancel** ferme l'éditeur sans modifier la requête ni la réponse. Si la requête modifiée ne peut pas recevoir de réponse, la requête d'origine reste inchangée.
- **Delete** supprime la requête et toutes les réponses d'assistant associées du chat. Si la requête comporte plusieurs onglets de réponse, tous sont supprimés ensemble. La suppression d'une requête réinitialise également la sélection de **Saved conversations** sur la valeur par défaut.

<img src="../chat/chat-icons.jpg" width="90%" alt="Message utilisateur avec les icônes Copy, Re-use et Answer again">

Le survol de **Answer again** affiche un aperçu du contexte. Les deux compteurs indiquent les valeurs de la requête qui serait envoyée : l'historique antérieur à ce message, le dernier résumé de compaction, **Prev. messages** (2.3), aucune paire avec 👎 (3.5), aucun onglet de réponse désélectionné. Le retrait du pointeur rétablit les valeurs actuelles.

Lorsqu'une requête modifiée est renvoyée, la réponse est mise à jour dans la réponse active et la sélection de **Saved conversations** revient à sa valeur par défaut.

Les bulles d'assistant comportent **Raw** (réponse non formatée) et **Copy**.

Raccourcis, listés au-dessus de la zone de saisie : `Enter` envoie, `Shift+Enter` ajoute une nouvelle ligne, `↑` édite le dernier message.

### 3.4 Onglets de réponse

Chaque **Answer again** ajoute un onglet **Response n** sous le message, jusqu'à 10 par requête.

<img src="../chat/chat-responses.jpg" width="90%" alt="Onglets de réponse sous un message utilisateur">

- Un clic sur un onglet fait passer à la réponse correspondante. L'infobulle indique le modèle.
- Le dernier onglet cliqué constitue la réponse par défaut de la requête et reste actif après un rechargement.
- Une requête ultérieure n'envoie que la réponse par défaut de chaque message antérieur (la première si aucune n'a été choisie), dans la limite de **Prev. messages** (2.3).
- Lorsqu'il existe plus d'une réponse, chaque bulle de réponse affiche une petite icône en forme de corbeille dans son coin supérieur droit. Elle ne supprime que cette réponse. Si la suppression ne laisse qu'une réponse, cette réponse restante est conservée et son icône de suppression est masquée ; la dernière réponse restante ne peut être supprimée qu'avec l'icône de suppression de la requête utilisateur.
- **Answer again** réutilise les pièces jointes d'origine et écarte les types que le modèle sélectionné ne peut pas traiter (image, audio, vidéo).

### 3.5 Retour sur l'historique

Chaque réponse d'assistant comporte deux pouces au bout droit de la rangée inférieure, à côté de l'icône de balise **#** (7.3) :

- **👍 Use in history** (par défaut) conserve la réponse dans l'historique et dans le calcul du contexte.
- **👎 Exclude from history** retire la réponse et son message utilisateur de l'historique envoyé au modèle et des compteurs de contexte.

<img src="../chat/chat-history.jpg" width="90%" alt="Rangée sous une réponse avec Raw, Copy, les étoiles de notation et les pouces d'historique">

Un pouce peut être modifié à tout moment. Le pouce actif est bleu, l'autre gris. Les compteurs se mettent à jour immédiatement.

### 3.6 Enregistrer, charger, importer et exporter

Toutes les actions s'appliquent à l'onglet actif.

| Action | Effet |
| --- | --- |
| **Save chat** | Stocke une copie nommée. Le titre de l'onglet constitue le nom par défaut. |
| **Load** | Place le chat enregistré sélectionné dans l'onglet et renomme l'onglet. |
| **Replace** | Écrase le chat enregistré sélectionné avec la conversation de l'onglet. |
| **Delete** | Supprime le chat enregistré sélectionné et vide l'onglet. |
| **Export** | Écrit un fichier JSON prêt à l'import dans `Exported-chat/`. |
| **Import** | Valide un fichier exporté, puis remplace l'historique de l'onglet. |

Les bulles d'erreur, les captures d'écran de liens (4.8) et les cartes de documents (4.9) persistent à travers le rechargement, le chargement, l'export et l'import.

Le fichier `Exported-chat/Exported-Alpha_moonbase-2026-11-26_20-48-35.json` constitue un exemple pour **Import**.

<img src="../chat/chat-controls.jpg" width="70%" alt="Boutons Save chat, Load, Replace, Delete, Export et Import">
<img src="../chat/chat-controls-02.jpg" width="70%" alt="Sélection d'un chat enregistré et boîte de dialogue d'import ou d'export">

---

## 4. Réponses

### 4.1 Code, HTML et SVG

Les réponses affichent le Markdown avec des blocs de code colorés syntaxiquement.

<img src="../chat/codeblock-header.jpg" width="90%" alt="En-tête de bloc de code avec libellé de langue, Copy, Save et la flèche de l'accordéon">

| Bloc | Commande | Effet |
| --- | --- | --- |
| Tout code | **Copy** | Copie le code. |
| Tout code | **Save** | Ouvre la boîte de dialogue d'enregistrement du système et ne stocke que le code, avec une extension correspondant à la langue. |
| Tout code | Flèche de l'accordéon | Réduit ou développe la source. Les blocs démarrent réduits à 400 px avec une barre de défilement verticale. |
| HTML | **Show** / **Code** | Bascule entre un aperçu assaini dans un cadre isolé (sandbox) et la source. |
| HTML | Icône en forme de globe | Ouvre le HTML brut dans un nouvel onglet du navigateur. |
| HTML | Icône d'image (**Preview HTML**) | Affiche la page entière sous forme d'aperçu flottant au survol. Un clic ouvre la boîte de dialogue d'enregistrement d'un JPEG de la page. |
| SVG (` ```svg `) | **Show** / **Code** | Bascule entre l'image vectorielle affichée et la source. |

Un aperçu HTML ou SVG affiché conserve toute sa hauteur. La flèche de l'accordéon reste désactivée tant que **Code** n'est pas affiché de nouveau.

<img src="../chat/html-preview.jpg" width="90%" alt="Bloc de code HTML avec les commandes Show, Save, Copy, open-in-new-tab et Preview HTML, et un aperçu de page flottant">

<img src="../chat/chat-code02.jpg" width="90%" alt="Réponse HTML affichée sous forme d'aperçu rendu dans la bulle de chat">

<img src="../chat/chat-code01.jpg" width="90%" alt="Réponse HTML affichée sous forme de code source coloré dans la bulle de chat">

### 4.2 Export de tableau

Les tableaux Markdown affichés comportent un pied de page d'export. Chaque icône n'exporte que ce tableau :

| Icône | Sortie |
| --- | --- |
| **PDF** | PDF A4 portrait |
| **DOC** | RTF compatible Word (`.rtf`) |
| **XLS** | SpreadsheetML Excel (`.xls`) |
| **MD** | Tableau Markdown (`.md`) |

Chaque icône ouvre la boîte de dialogue d'enregistrement standard, ou déclenche un téléchargement du navigateur lorsque la boîte de dialogue n'est pas disponible. L'export PDF requiert le paquet Python `fpdf2`.

### 4.3 Export de la réponse

Le pied de page de la réponse d'assistant comporte quatre icônes d'export, à gauche de **Use history** / **Exclude history** :

| Icône | Sortie |
| --- | --- |
| **TXT** | Texte lisible brut (`.txt`, balisage supprimé) |
| **MD** | Markdown d'origine (`.md`) |
| **PDF** | PDF A4 portrait (`.pdf`) |
| **RTF** | RTF compatible Word (`.rtf`) |

Chaque icône ouvre la boîte de dialogue d'enregistrement standard, ou déclenche un téléchargement du navigateur lorsque la boîte de dialogue n'est pas disponible. Le nom du fichier est celui de l'onglet de chat actif. Les exports PDF et RTF conservent les titres, les listes, les citations et les blocs de code sans balises Markdown/HTML. L'export PDF requiert le paquet Python `fpdf2`.

### 4.4 Détails de la réponse

- Une requête en échec ajoute une bulle d'erreur rouge comportant les mêmes détails qu'une réponse réussie : fournisseur, modèle, prompt système, corps de la requête, temps.
- Une icône d'outil à côté de **Show API request body** signale les réponses ayant utilisé des outils MCP. L'infobulle liste les outils appelés sous la forme `provider::tool`.
- Une icône de décodage spéculatif signale les réponses ayant utilisé un mécanisme de brouillon pris en charge. L'infobulle indique son type et les détails disponibles sur les tokens brouillés, les tokens acceptés et le taux d'acceptation.

Deux fines lignes dans l'en-tête de la bulle indiquent :

- **Ligne supérieure :** tokens d'entrée + tokens de sortie de l'échange par rapport à la taille maximale du contexte du modèle. La couleur évolue du vert, au bleu et à l'orange, puis au rouge à mesure que la ligne se remplit.
- **Ligne inférieure :** vitesse de la réponse comparée à la vitesse habituelle de son modèle (4.5).

<img src="../chat/assistant-icons.jpg" width="85%" alt="En-tête de bulle d'assistant avec les lignes de compteurs de contexte et de vitesse et l'icône d'outil">

Une infobulle sur chaque ligne donne des valeurs exactes. La ligne de contexte est grise lorsque la taille du contexte est inconnue. **Set more parameters** lit cette taille depuis un modèle local.

### 4.5 Vitesse

La vitesse correspond aux tokens de sortie par seconde. Les réponses en échec, les réponses de moins de 30 tokens de sortie et les réponses ayant utilisé des outils MCP sont exclues.

**Tachymètre du modèle.** Un tachymètre apparaît à côté du nom du modèle dans les bulles d'assistant et les listes déroulantes de modèles.

- Vitesse du modèle = nombre total de tokens de sortie / temps de réponse total.
- Un modèle est éligible à partir de 1 000 tokens de sortie au total. Les niveaux apparaissent lorsque au moins trois modèles sont éligibles. Avant cela, l'infobulle n'affiche que les tokens/s.
- Le niveau compare le modèle à la vitesse médiane des modèles éligibles :

| Niveau | Vitesse comparée à la médiane |
| --- | --- |
| Très rapide | 2,0× ou plus |
| Rapide | de 1,3× à moins de 2,0× |
| Moyenne | de 0,77× à moins de 1,3× |
| Lente | de 0,5× à moins de 0,77× |
| Très lente | moins de 0,5× |

L'infobulle affiche les tokens/s, le ratio par rapport à la médiane et le nombre de réponses. Les niveaux évoluent tant que davantage de réponses ne sont mesurées. Le filtre de vitesse de la liste des modèles (1.2) utilise ces niveaux.

<img src="../chat/speedomaters.jpg" width="50%" alt="Icônes de tachymètre indiquant les niveaux de vitesse relative des modèles">

**Ligne de vitesse de la réponse.** La ligne inférieure de l'en-tête compare une réponse à la vitesse habituelle de son modèle (les totaux du modèle sans cette réponse) :

| Vitesse de la réponse par rapport à l'habituel | Remplissage de la ligne |
| --- | --- |
| 0,25× | vide |
| 0,5× | 25 % |
| 1× | 50 % |
| 2× | 75 % |
| 4× ou plus | 100 % |

Si le modèle compte moins de 1 000 tokens de sortie sans la réponse, la médiane des modèles éligibles sert de référence. L'infobulle affiche les tokens/s, le ratio, la référence, ainsi que les tokens et le temps de la réponse. Après un changement de modèle, elle peut ajouter « Includes model load. ».

### 4.6 Qualité du modèle

Chaque réponse d'assistant, à l'exception de celles en échec, comporte une notation à cinq étoiles dans la rangée inférieure. **Raw** et **Copy** se trouvent à gauche, les pouces d'historique et l'icône de balise **#** à droite.

- Les étoiles sont grises et deviennent bleues au survol. Les valeurs vont de 0,5 à 5 par pas de 0,5.
- Un clic enregistre la notation. Un clic sur la même notation l'efface.

<img src="../chat/qualitymeters.jpg" width="50%" alt="Icônes de tachymètre indiquant les niveaux de vitesse relative des modèles">

Un anneau de qualité apparaît à côté du tachymètre dès qu'un modèle compte au moins 3 notations. Il se remplit proportionnellement à la note et affiche la note arrondie au centre.

- **Note :** moyenne pondérée. Chaque modèle compte comme s'il avait trois notations supplémentaires de 3,5, de sorte qu'une seule notation ne décide pas entre le meilleur et le pire. Les notes réelles l'emportent sur les supplémentaires à mesure qu'elles s'accumulent.
- **Filtre :** la liste des modèles utilise trois visages souriants : au-dessus de 4, de 3 à 4, en dessous de 3 (1.2).
- **Totaux :** les notations restent dans les totaux du modèle après la suppression d'un chat. L'import d'un chat n'ajoute pas de nouveau ses notations.

### 4.7 Images, audio et vidéo dans les réponses

- **Images :** les URL d'images publiques directes s'affichent sous forme d'aperçus et conservent leur lien (limite de téléchargement de 25 Mo). Les cibles de réseau privé et les sites exigeant une connexion, un CAPTCHA, une autorisation de hotlink ou un jeton à durée limitée restent de simples liens.
- **Audio et vidéo :** les URL audio directes deviennent des lecteurs compacts. Les URL de visionnage YouTube et Vimeo prises en charge deviennent des lecteurs vidéo. Les pages de recherche et les hébergeurs non pris en charge restent des liens.
- **Recherche inversée :** les aperçus d'images téléversées proposent **Google Lens**, **TinEye** et **Yandex**. Pour les images téléversées, CairnMark ouvre la page de téléversement du fournisseur et l'image y est envoyée. Pour les images externes publiques, CairnMark transmet l'URL de l'image au fournisseur.

<img src="../chat/embedd-images.jpg" width="80%" alt="Aperçu d'image dans une réponse, avec les boutons de téléchargement et de recherche inversée">

### 4.8 Captures d'écran des liens de pages web

Le survol d'un lien HTTP/HTTPS public peut afficher une capture d'écran, haute de 320 pixels. CairnMark capture jusqu'à cinq pages distinctes par réponse. Les pages qui ne renvoient pas HTTP 200, qui ne constituent pas des destinations publiques sûres ou qui se chargent trop lentement sont ignorées.

<img src="../chat/link-screenshot.jpg" width="80%" alt="Aperçu de capture d'écran affiché lors du survol d'un lien de page web">

Un clic droit sur l'icône de l'outil de chat active ou désactive **Capture webpage preview** et règle son délai d'attente (1 à 30 secondes, activé et 2 secondes par défaut). Les autres options de cette boîte de dialogue sont décrites dans **[Global tool status and execution policy](mcp-tools.md#global-tool-status-and-execution-policy)**.

### 4.9 Documents générés

Un document créé par un outil MCP dans `Generated-documents/` apparaît dans la réponse sous forme de carte comportant le nom du fichier et une action de téléchargement. Le contenu et les cartes sont affichés au-dessus d'un séparateur, **Raw** et **Copy** en dessous.

Le survol d'une carte, ou d'un document dans l'accordéon des pièces jointes (5.3), ouvre un aperçu flottant de 480 × 600 pixels maximum. Le pointeur se déplace dans le panneau pour faire défiler. L'aperçu se ferme lorsque le pointeur quitte à la fois le nom et le panneau.

- **PDF** s'affiche directement.
- **DOCX, ODT, texte, Markdown, JSON et CSV** s'affichent sous forme de vue HTML simple avec titres, mise en forme du texte, listes et tableaux.

Les aperçus fonctionnent sans LibreOffice. Le fichier d'origine téléchargé fournit la pagination exacte, les médias intégrés, les styles avancés et les formats hérités tels que `.doc`.

---

## 5. Pièces jointes

### 5.1 Joindre des fichiers

<img src="../chat/chat-attachments-01.jpg" width="70%" alt="Bouton de pièce jointe dans le compositeur du chat">

Les fichiers pris en charge sont vérifiés avant d'être envoyés à un fournisseur.

| Type | Traitement |
| --- | --- |
| Images | Redimensionnées pour la requête. Un aperçu local peut être conservé. |
| Vidéo | Convertie au FPS sélectionné. L'analyse audio facultative est envoyée sous forme de seconde requête. |
| Audio | Converti dans un format compatible avec le fournisseur. |
| Documents | Envoyés sous forme de texte extrait. Si aucun point de terminaison MinerU n'est configuré, seuls les fichiers `.txt`, `.md` et `.json` sont disponibles. Lorsqu'un point de terminaison MinerU est configuré, une vérification de disponibilité active les types de documents binaires pris en charge ; si le point de terminaison n'est pas disponible, la sélection revient par défaut aux formats `.txt`, `.md` et `.json`. Cliquez avec le bouton droit sur l'icône du document ou du dossier pour ouvrir les paramètres de MinerU. |

La conversion audio et vidéo requiert `ffmpeg` dans le `PATH`.

Les interrupteurs de préférence des médias sont enregistrés séparément. L'annulation de la fenêtre modale de paramètres annule ses champs temporaires. L'enregistrement les conserve jusqu'au rechargement de la page.

**Image**

<img src="../chat/media-01.jpg" width="70%" alt="Image jointe à un message de chat">
<img src="../chat/media-01a.jpg" width="70%" alt="Analyse de l'image jointe par le modèle">

**Vidéo**

<img src="../chat/media-02.jpg" width="70%" alt="Vidéo jointe avec le réglage FPS">
<img src="../chat/media-02a.jpg" width="70%" alt="Analyse de la vidéo jointe par le modèle">

**Audio**

<img src="../chat/media-03.jpg" width="70%" alt="Fichier audio joint à un message de chat">
<img src="../chat/media-03a.jpg" width="70%" alt="Analyse de l'audio joint par le modèle">

### 5.2 Vérification grammaticale (LanguageTool)

Un sélecteur **Grammar check** apparaît près des commandes de pièces jointes lorsqu'un fichier `.txt` ou `.md` est joint et que le point d'entrée LanguageTool configuré est accessible.

- **None** (par défaut) : aucune vérification grammaticale.
- **Auto** : détecte la langue automatiquement.
- **Code de langue** : vérifie dans la langue sélectionnée.

<img src="../chat/language-tool01.jpg" width="40%" alt="LanguageTool">

L'interrupteur **Level** active une vérification plus stricte (`picky`). La vérification normale, qui constitue le réglage par défaut, convient généralement aux textes techniques.

Le bouton en forme d'engrenage ouvre **LanguageTool settings** :

- **API access** : **Endpoint URL** (requis). **Username** et **Access token** sont facultatifs et s'appliquent à un compte d'API LanguageTool officiel. Les réglages enregistrés sont utilisés pour les vérifications grammaticales ultérieures.
- **Request parameters** : vérifications facultatives telles que **Mother tongue**, **Preferred variants**, **Disabled/Enabled categories**, **Disabled/Enabled rules**, **Enabled only** et **Dictionary**. Pour les manuels techniques, la désactivation de `TYPOS` réduit les faux positifs sur les noms de produits et les termes de type code.

<img src="../chat/language-tool02.jpg" width="50%" alt="LanguageTool">

Lorsqu'une langue autre que **None** est sélectionnée, le fichier texte/Markdown joint est vérifié avant l'envoi. Le texte corrigé est utilisé pour la requête. Le fichier corrigé est enregistré et proposé comme document téléchargeable dans la réponse.

### 5.3 Accordéon des pièces jointes du chat

Une rangée **Chat attachments** réduite apparaît au-dessus de la conversation lorsque l'onglet actif contient des fichiers ou des liens. Elle liste **Images**, **Audios**, **Videos**, **Documents** et **External links**.

- Les éléments locaux affichent le nom du fichier et une action de téléchargement.
- Le survol d'un nom de fichier image affiche un aperçu flottant.
- Un fichier déplacé ou supprimé conserve son nom avec un avis **Missing**.

<img src="../chat/chat-attachments.jpg" width="70%" alt="Accordéon des pièces jointes du chat listant les images, les documents et les liens">

La suppression ou le vidage d'un onglet ne retire que les copies d'aperçu qu'aucun autre onglet ni aucun chat enregistré n'utilise. Les fichiers de `Generated-documents/` ne sont jamais supprimés avec un chat. Le dossier se gère manuellement.

### 5.4 Traitement par lots d’un dossier

L'icône de dossier située à côté de **Uplad document** permet de sélectionner un dossier pour un traitement par lots. Un clic gauche lance la sélection du dossier. Lorsqu'un point de terminaison MinerU est configuré, le même contrôle de disponibilité que pour le téléchargement de documents est utilisé : si MinerU est en ligne, les types de documents pris en charge sont pris en compte ; s'il n'est pas disponible, seuls les fichiers `.txt`, `.md` et `.json` sont pris en compte. En l'absence de point de terminaison MinerU configuré, seuls les fichiers `.txt`, `.md` et `.json` sont pris en compte. Seuls les fichiers du dossier sélectionné sont inclus ; les sous-dossiers sont ignorés.

Lorsque des fichiers pris en charge sont détectés, une fenêtre s’affiche indiquant le nom du dossier et « X fichiers / N sélectionnés ». La flèche vers le haut ouvre la liste des fichiers pris en charge. Les fichiers peuvent être sélectionnés ou désélectionnés individuellement ; lorsque plus de 3 fichiers sont répertoriés, un bouton **Tous les fichiers** permet de tous les sélectionner ou de tous les désélectionner.

En cliquant sur **Envoyer**, les fichiers sélectionnés sont traités un par un avec la même invite et la même configuration. La progression s’affiche au-dessus du champ de saisie sous la forme « Traitement : nom de fichier taille 1/N », avec un bouton **Annuler** pour interrompre le traitement par lots. Les fichiers texte sont envoyés sous forme de texte extrait. Les fichiers binaires compatibles sont traités par MinerU avant la requête lorsque MinerU est disponible, de la même manière que pour le téléchargement d’un document unique. La fenêtre du dossier disparaît une fois le traitement par lots terminé.

---

## 6. Outils MCP

Le bouton d'outil apparaît pour les modèles prenant en charge les appels d'outils. Lorsque **Automatic tool scope** est activé, une barre rapide à côté du bouton liste chaque service activé. Un service ouvre sa liste d'outils. Les outils individuels s'activent (DEL rouge) ou se désactivent (DEL grise) pour la requête suivante. Seuls les outils sélectionnés sont envoyés au modèle, ce qui maintient les définitions d'outils réduites.

<img src="../tools/tool-connect.jpg" width="35%" alt="Bouton d'outil de chat pour la connexion d'outils MCP">

<img src="../chat/mcp-quick.jpg" width="70%" alt="Barre d'outils rapide sous la zone de saisie, avec les DEL de services et une liste déroulante d'outils">

- **[MCP tool handling](mcp-tools.md)** : interrupteurs, statut et politique globale
- **[Automatic tool scope](mcp-tools.md#automatic-tool-scope)** : la barre rapide en détail
- **[Local SearXNG setup](tool-setup.md)**
- **[Weather, Stock, AntV Chart, and LibreOffice examples](mcp-tools-examples.md)**

---

## 7. Recherche et balises

La barre de recherche au-dessus des onglets de chat recherche dans l'onglet actif. **Word search** correspond au texte saisi. **Semantic search** correspond au sens des balises de réponse.

<img src="../chat/searchbar.jpg" width="90%" alt="Barre de recherche avec l'interrupteur de recherche sémantique, les interrupteurs Body, tags, utilisateur, casse et correspondance, et le compteur de résultats">

### 7.1 Rechercher dans un chat

1. **Search** ou `Enter` exécute la requête. La recherche ne s'exécute pas pendant la saisie.
2. **▲** et **▼** (indiquant la position, par exemple 3/5), ou `Enter` et `Shift+Enter`, permettent de passer d'une correspondance à l'autre.
3. `Escape` ou l'effacement du champ rétablit le chat complet. Tant qu'une recherche est active, les paires utilisateur/assistant sans correspondance sont masquées.

Syntaxe de la recherche par mots : les termes simples doivent tous correspondre (AND), `-terme` exclut, `"phrase"` correspond exactement. Les correspondances sont surlignées. La recherche est indisponible lorsque la requête est vide ou lorsque **Body**, **#Tags** et **User** sont tous désactivés.

| Commande | Effet |
| --- | --- |
| Interrupteur **Semantic search** | On : trouve les réponses d'après le sens de leurs balises. Off : recherche par mots. Désactivé lorsque le chat actif ne comporte aucun embedding de balises. Lorsque des embeddings existent, le dernier état est rétabli. |
| **Body** | Recherche dans le texte des réponses d'assistant. |
| **#Tags** | Recherche dans les balises de réponse enregistrées. Désactivé lorsque le chat actif ne comporte aucune balise enregistrée. Lorsque des balises existent, le dernier état est rétabli. |
| **User** | Inclut les messages de l'utilisateur lui-même (mots et phrases uniquement). |
| **C. Sens.** | Correspondance sensible à la casse. |
| **Match** | Correspondance au mot entier. |
| **▲ ▼** et compteur | Correspondance précédente ou suivante, et position parmi toutes les correspondances. |
| Bouton en forme d'engrenage | Ouvre **Tag and search settings** (7.2). |

La recherche sémantique compare la requête aux balises de chaque réponse d'assistant, de sorte qu'une réponse peut correspondre avec des mots différents. Elle ne recherche que dans les balises. Les réponses dépourvues d'un embedding exploitable déclenchent un avis (par exemple « Semantic partial: 1 assistant responses missing/stale embeddings; body word fallback used ») et sont recherchées par mots du corps. La génération de balises ou la régénération de l'embedding (7.3) les inclut.

<img src="../chat/search-results.jpg" width="90%" alt="Résultats de recherche avec les paires de messages non correspondantes masquées et un compteur de correspondances">

### 7.2 Réglages des balises et de la recherche

Le bouton en forme d'engrenage à droite de la barre de recherche ouvre **Tag and search settings**. **Save settings** enregistre et ferme la boîte de dialogue.

<img src="../chat/search-global-setup.jpg" width="70%" alt="Boîte de dialogue Tag and search settings avec les options de génération de balises et d'embeddings">

La recherche sémantique requiert trois étapes :

1. Activer **Auto-generate tags** et sélectionner un **Tag model**.
2. Activer **Enable embeddings** et sélectionner un **Embedding model**.
3. Sélectionner **Save settings**.

Les nouvelles réponses reçoivent alors automatiquement des balises et des embeddings. Les réponses existantes les reçoivent par l'intermédiaire de l'icône de balise (7.3).

**Génération de balises**

| Réglage | Effet |
| --- | --- |
| **Auto-generate tags** | Crée des balises après chaque nouvelle réponse d'assistant. Requiert un modèle de balises. Off : les balises ne sont créées que à la demande (7.3). |
| **Tag model** | Le modèle qui rédige les balises. Tous les modèles de chat de la liste sont utilisables. Un petit modèle rapide suffit. |
| **Set tag generation parameters** | Paramètres destinés uniquement à la génération de balises. llama.cpp liste tous les paramètres signalés par le serveur. Les autres fournisseurs affichent la température, le top p, le top k, le min p et le nombre maximal de tokens. La génération de balises s'exécute sans raisonnement, sans streaming ni outils MCP, et avec la mise en cache du prompt activée. |
| **Tag generation prompt** | Instructions envoyées au modèle de balises. Le texte par défaut demande 3 à 30 mots-clés concis et normalisés au format `keyword1; keyword2; keyword3;`. |

**Embeddings et recherche sémantique**

| Réglage | Effet |
| --- | --- |
| **Enable embeddings** | Génère et stocke les embeddings des balises de réponse. Reste désactivé tant qu'un modèle d'embedding n'est pas sélectionné. |
| **Embedding model** | Liste les modèles du dossier `embedding/`. Le dossier se gère manuellement. Un petit modèle tel que Qwen3-Embedding-0.6B suffit. |
| **Similarity threshold** | Score minimal (de 0 à 1) pour une correspondance sémantique. Des valeurs plus élevées renvoient moins de correspondances, mais plus proches. |
| **Max semantic results** | Limite des correspondances sémantiques (de 1 à 100). |
| **Normalize embeddings** | Normalise les vecteurs avant la comparaison. |

### 7.3 Balises de réponse

Les réponses d'assistant affichent une icône de balise **#** à côté des pouces d'historique. L'icône change selon l'état des balises et de l'embedding de la réponse.

- **Clic gauche** génère des balises pour la réponse. Un indicateur de chargement montre la progression.
- **Clic droit** ouvre **Response tags** :

| Action | Effet |
| --- | --- |
| Liste des balises | Édition manuelle des balises. |
| **Generate tags** | Affiche de nouvelles balises sous forme d'aperçu uniquement. |
| **Save tags** | Les enregistre, ferme la boîte de dialogue et crée l'embedding lorsque les embeddings sont activés. |
| **Regenerate embedding** | Reconstruit l'embedding à partir des balises enregistrées avec les réglages d'embedding actuels. Requiert des balises enregistrées. |
| **Delete tags** | Supprime les balises et l'embedding. |

<img src="../chat/search-assistant-tags.jpg" width="90%" alt="Boîte de dialogue Response tags avec la liste des balises et les boutons Generate tags, Regenerate embedding, Save tags et Delete tags">

Les balises sont des mots-clés normalisés séparés par un point-virgule et une espace, par exemple `python; async-io; error-handling;`. Les balises enregistrées servent aux deux recherches : leurs embeddings alimentent la recherche sémantique, et le texte des balises est recherché par mot-clé lorsque **#Tags** est activé (7.1).

---

## 8. Dépannage

| Problème | Cause et solution |
| --- | --- |
| Le compteur de contexte n'a pas de valeur maximale | La taille du contexte est inconnue. **Set more parameters** du modèle local la lit. Pour llama.cpp, les paramètres sont lus à nouveau après une modification du préréglage de démarrage. Les modèles hébergés peuvent ne signaler aucune taille. |
| Le MTP apparaît après le démarrage d'un préréglage llama.cpp sans MTP | Le routeur llama.cpp peut découvrir automatiquement un fichier annexe `mtp-*.gguf` à côté du modèle principal. Déplacer l'annexe dans un répertoire distinct, ne la référencer que depuis le préréglage MTP et redémarrer llama.cpp empêche ce phénomène. Dans CairnMark, la suppression des données locales de paramètres enregistrées du modèle et la nouvelle ouverture de **Set more parameters** actualisent la détection. |
| La prise en charge spéculative est absente ou affiche un ancien type | La détection est mise en cache après le premier contrôle, y compris un résultat de non-prise en charge. **Delete from local DB** dans **Set more parameters**, suivi d'une nouvelle ouverture pendant que le préréglage llama.cpp souhaité est actif, répète la détection. |
| La conversion des médias échoue | `ffmpeg` doit être disponible dans le terminal ayant démarré CairnMark. Un fichier plus petit ou un FPS vidéo plus faible peut aider. |
| Le chat importé est rejeté | Seuls les fichiers JSON exportés par CairnMark sont acceptés. Un contenu invalide ou trop volumineux est rejeté et la conversation actuelle reste inchangée. |
| L'interrupteur **Semantic search** est désactivé | Le chat actif ne comporte aucun embedding de balises. Activer les embeddings (7.2) et générer des balises (7.3). |
| L'interrupteur **#Tags** est désactivé | Le chat actif ne comporte aucune balise enregistrée. Générer et enregistrer des balises (7.3). |
| La recherche sémantique ignore certaines réponses | Ces réponses ne disposent d'aucun embedding exploitable et sont recherchées par mots du corps. Générer des balises ou régénérer l'embedding (7.3). |