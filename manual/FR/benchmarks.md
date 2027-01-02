# Flux de travail de benchmark

---

| <a href="../benchmarks.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/benchmarks.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="./benchmarks.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/benchmarks.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/benchmarks.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/benchmarks.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/benchmarks.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/benchmarks.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/benchmarks.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/benchmarks.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---------------------------------------------------------------------------------------------------------------------------------:|:-------------------------------------------------------------------------------------------------------------------:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                          <sub>ENG</sub>                                                           |                                                   <sub>DEU</sub>                                                    |                                                <ins>**FRA**</ins>                                                 | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Les jeux de questions de benchmark sont stockés sous forme de fichiers JSON en texte brut appartenant à l'utilisateur. Le flux de travail couvre la création d'un jeu, la consultation et la modification de celui-ci, son exécution sur des modèles, l'attribution de scores aux réponses enregistrées et la comparaison des résultats.

<img src="../benchmark/benchmark-chart.jpg" width="98%" alt="Navigateur de benchmark et aperçu">

<hr>

## Contenu

1. [Aperçu](#1-overview)
2. [Créer un benchmark](#2-create-a-benchmark)
3. [Parcourir et modifier des fichiers](#3-browse-and-edit-files)
4. [Exécuter un benchmark](#4-run-a-benchmark)
5. [Auto review (facultatif)](#5-auto-review-optional)
6. [Évaluer un benchmark](#6-evaluate-a-benchmark)
7. [Afficher les résultats](#7-show-results)
8. [Format de fichier](#8-file-format)
9. [Limites actuelles](#9-current-limits)
10. [Dépannage](#10-troubleshooting)

**Recherche rapide**

| Sujet | Section |
| --- | --- |
| Termes et types de réponse | [1.3](#13-key-terms) |
| Génération d'un jeu de questions | [2.1](#21-steps) |
| Modification d'une réponse attendue ou d'un réglage d'élément | [3.3](#33-edit-an-item) |
| Exécution d'un fichier sur un modèle | [4.1](#41-steps) |
| Vérification d'un élément par modèle | [5](#5-auto-review-optional) |
| Attribution de scores aux réponses enregistrées | [6.1](#61-steps) |
| Méthode de notation par réponse | [6.2](#62-how-each-answer-is-scored) |
| Marquages « Needs review » | [6.3](#63-scores-and-review-marks) |
| Comparaison de modèles dans des graphiques ou des tableaux | [7](#7-show-results) |
| Effet des exécutions et évaluations répétées | [1.5](#15-reruns-and-locks) |
| Fichiers manquants | [10](#10-troubleshooting) |

---

## 1. Aperçu

### 1.1 Le processus en un coup d'œil

| Étape | Page | Résultat |
| --- | --- | --- |
| 1. Créer | **Create benchmark JSON** | Un nouveau fichier `.json` |
| 2. Parcourir et modifier | **Run benchmark** | Aperçu, détails du fichier, réglages d'éléments modifiés |
| 3. Exécuter | **Run benchmark** | Réponses du modèle et temps de réponse enregistrés dans le fichier |
| 4. Review (facultatif) | **Run benchmark**, en-tête d'élément | Corrections proposées pour un élément |
| 5. Évaluer | **Evaluate benchmark** | Scores ajoutés aux réponses enregistrées |
| 6. Afficher | **Show benchmarks** | Graphiques, tableaux et exports |

### 1.2 Prérequis

- Un provider est configuré et au moins un modèle est activé dans **Setup models**. La création, l'exécution, le review et l'évaluation requièrent chacun un modèle activé.
- L'attribution de scores aux réponses `open` détaillées à l'aide de key points nécessite le modèle d'embedding local `Qwen3-Embedding-0.6B` ([6.2](#62-how-each-answer-is-scored)).

### 1.3 Termes clés

| Terme | Signification |
| --- | --- |
| **Item** | Une question avec sa réponse de référence et ses réglages, à l'intérieur d'un topic. |
| **Référence answer** | La réponse correcte validée (le champ `response`). Elle n'est jamais envoyée au modèle soumis au benchmark. |
| **Accepted answers** | Autres formulations correctes de la même réponse, par exemple `x = 10` pour `10`. |
| **Answer type** | `exact` : une valeur ou un nom correct unique. `numeric` : un nombre pouvant être arrondi dans une tolérance. `open` : une explication admettant de nombreuses formulations valides. `code` : une implémentation en code source dont la syntaxe et le comportement sont vérifiés. |
| **Numeric tolerance** | L'écart autorisé pour une réponse numérique, exprimé en fraction (`0.01` correspond à 1 %). Vide signifie aucune tolérance. |
| **Key points** | Courtes affirmations devant figurer dans une bonne réponse `open`. Ils mesurent la part du contenu attendu couverte par une réponse. |
| **Score** | Un entier de `0` à `100` ajouté à une réponse de modèle par l'évaluation. |
| **Needs review** | Un score incertain. Il reste exploitable et porte un marquage pour un examen manuel ([6.3](#63-scores-and-review-marks)). |

### 1.4 Emplacement des fichiers

| Emplacement | Contenu |
| --- | --- |
| `Benchmark-prompts/` | Fichiers `.json` de benchmark. Seul ce dossier est lu, pas ses sous-dossiers. |
| `Benchmark-prompts/logs/` | Journaux facultatifs de création, d'exécutions et d'évaluations. |
| `System-prompts/` | Modèles de prompt modifiables : `create_benchmark-SYSTEM.md` et `create_benchmark-USER.md`, `review_system.md` et `review_user.md`, `evaluate_benchmark-SYSTEM.md` et `evaluate_benchmark-USER.md`. |

### 1.5 Nouvelles exécutions et verrous

| Action | Ce qui se passe |
| --- | --- |
| Exécuter à nouveau un fichier | De nouvelles réponses sont ajoutées. Les réponses précédentes sont conservées. |
| Évaluer à nouveau | Seules les réponses sans `score` sont notées. Les scores existants sont conservés, y compris un score vide. |
| Interrompre une évaluation | Les scores déjà écrits restent. Une évaluation ultérieure reprend avec les réponses restantes. |
| Auto review d'un élément | Indisponible dès qu'une réponse de l'élément possède un score ou que l'élément a passé le review. |
| Appliquer un review | Enregistre le statut de review. Les modifications de champ proposées ne restent dans l'affichage que jusqu'à ce que le bouton **Save** de l'élément les écrive. |
| Évaluer à nouveau le même fichier | Le journal d'évaluation précédent de ce fichier est remplacé. |

---

## 2. Créer un benchmark

<img src="../benchmark/create-benchmark.jpg" width="82%" alt="Page Create benchmark">

### 2.1 Étapes

La page de création prend en entrée les éléments suivants, dans cet ordre :

1. Une catégorie existante ou une nouvelle.
2. La difficulté : Easy, Normal ou Hard.
3. Un modèle activé.
4. Les types de réponse autorisés, et si les réponses `open` détaillées peuvent utiliser des key points.
5. Un ou plusieurs topics, chacun avec le nombre de paires question-réponse.
6. Les prompts système et utilisateur. Les modifications s'appliquent uniquement à la création en cours.
7. La barre latérale **Benchmark setup** ([2.2](#22-settings)).
8. La génération du fichier.

<img src="../benchmark/benchmark-setup01.jpg" width="82%" alt="Page Create benchmark">

La progression suit les topics pendant que le modèle écrit. **Abort** dans l'avis de progression arrête la création. Le nouveau fichier est enregistré dans `Benchmark-prompts/` avec sa catégorie, sa difficulté, son prompt de génération et son modèle.

### 2.2 Réglages

La barre latérale **Benchmark setup** à droite s'applique uniquement à la création de benchmark, ni à Chat ni à Run benchmark.

<img src="../benchmark/benchmark-setup02.jpg" width="40%" alt="Page Create benchmark">

| Réglage | Effet |
| --- | --- |
| **Desired answer type** | Toute combinaison de `open`, `exact`, `numeric` et `code`, avec au moins une sélection. Les types choisis sont répartis uniformément dans le fichier. Une référence constituée de code source est toujours enregistrée en `code`. Les quatre sont activés au début de chaque visite. |
| **Allow detailed, long answers** | Disponible avec `open`. Activé : les éléments ouverts peuvent inclure des key points. Désactivé : les éléments ouverts n'ont pas de key points. Activé par défaut. |
| **Generation parameters** | Temperature, Top P, Top K et Min P. Chaque tentative utilise une graine aléatoire nouvelle. |
| **More variants** | Activé : chaque tentative tire Temperature, Top P, Top K et Min P au hasard dans des plages ([ci-dessous](#random-parameter-ranges)). Désactivé : les valeurs saisies sont utilisées telles quelles. |
| **Similarity cutoff** | De `0.1` à `1.0`, valeur par défaut `0.8`. Un nouvel élément trop similaire à un élément antérieur du même topic est regénéré. Des valeurs plus basses sont plus strictes. Si trois tentatives restent au-dessus du seuil, le candidat le moins similaire est conservé et la génération continue. |
| **Set more parameters** | Ouvre la boîte de dialogue *Additional model parameters*. **Set** ajoute ses valeurs aux requêtes de création. **Unset** les retire. |
| **Use LoRA** (llama.cpp) | Apparaît lorsque le modèle sélectionné possède des réglages LoRA enregistrés. Activé : les échelles enregistrées sont utilisées. Désactivé : les adaptateurs restent chargés à l'échelle `0`. |
| **Quick tool setting** | Sélectionne les outils que le modèle peut utiliser pendant la génération. Seuls les outils activés au niveau système sont listés. Un service peut être sélectionné dans son ensemble ou outil par outil. Désactivé par défaut. |
| **Create log** | Écrit chaque tentative de requête, chaque réponse et chaque candidat rejeté dans `Benchmark-prompts/logs/`, groupés par topic principal. Une création interrompue laisse son journal. |
| **Save setup** | Conserve les paramètres de génération, More variants et ses plages, Similarity cutoff et le choix Create log pour la visite suivante. |

Le modèle, les outils et le choix LoRA sélectionnés sont mémorisés lors de la création.

#### Plages de paramètres aléatoires

La roue dentée à côté de **More variants** ouvre l'éditeur de plages.

<img src="../benchmark/benchmark-setup03.jpg" width="40%" alt="Page Create benchmark">

- Valeurs par défaut : Temperature `0.55–1.30`, Top P `0.75–1.00`, Top K `20–90`, Min P `0.00–0.12`.
- Limites : Temperature `0–2`, Top P et Min P `0–1`, Top K `0–200`. Chaque minimum ne doit pas dépasser son maximum.
- **Save** dans l'éditeur applique les plages uniquement à la page actuelle. **Save setup** les conserve pour la visite suivante. **Cancel** annule les modifications.

### 2.3 Fonctionnement de la génération

- Chaque élément constitue une requête modèle indépendante. Seuls les prompts sont envoyés, sans historique de conversation.
- Chaque élément généré est vérifié avant l'enregistrement. Il requiert une question et une réponse de référence. Les champs de type liste doivent contenir du texte. Les éléments numériques requièrent une tolérance de `0.001` à `0.05`, les autres aucune. Les éléments invalides sont regénérés (jusqu'à quatre tentatives) puis remplacés, afin de respecter le nombre de paires demandé.
- Les accepted answers en double et vides sont supprimées. Les références de code sont enregistrées en code brut sans balises Markdown. Les tâches de code numériques doivent contenir une véritable valeur d'entrée.
- Les outils ne sont utilisés que s'ils sont sélectionnés dans **Quick tool setting** et autorisés par la politique globale d'outils.

---

## 3. Parcourir et modifier des fichiers

<img src="../benchmark/view-benchmark.jpg" width="82%" alt="Navigateur de benchmark et aperçu">

### 3.1 Parcourir et prévisualiser

La page **Run benchmark** liste les fichiers `.json` présents dans `Benchmark-prompts/`. Ses filtres de catégorie et de difficulté utilisent les détails enregistrés dans chaque fichier.

- Une carte de fichier affiche le provider et le modèle ayant créé le fichier (`provider::model`).
- L'infobulle au survol affiche la catégorie, la difficulté, les notes (lorsqu'elles existent), chaque topic principal avec son nombre d'éléments, et le nombre total d'éléments.
- **View benchmark** ouvre un aperçu des topics, des questions, des réponses de référence et des réponses enregistrées. Aucun modèle n'est exécuté.

### 3.2 Modifier les détails d'un fichier

La sélection d'un fichier permet de modifier sa catégorie, sa difficulté, ses notes, son prompt de génération et son nom de modèle. Les noms de catégorie ne sont pas sensibles à la casse. Une catégorie créée avant qu'aucun fichier ne l'utilise est conservée.

### 3.3 Modifier un élément

Dans l'aperçu, chaque élément affiche des champs modifiables sous sa question et sa réponse de référence. Seules les valeurs sont modifiables. La question reste inchangée.

| Champ | Éditeur |
| --- | --- |
| `answer_type` | Sélection entre `open`, `exact`, `numeric` et `code` |
| `numeric_tolerance` | Un nombre, ou vide |
| `accepted_answers` | Liste de lignes (ajout et suppression de lignes) |
| `key_points` | Liste de lignes (ajout et suppression de lignes) |

- **Save** écrit les modifications de l'élément actuel dans le fichier.
- **Reset** restaure les valeurs que l'élément avait lors du chargement.
- Les modifications non enregistrées sont perdues lorsque l'aperçu se ferme ou se recharge.
- L'éditeur de texte de la réponse de référence enregistre immédiatement.

---

## 4. Exécuter un benchmark

<img src="../benchmark/run-benchmark.jpg" width="82%" alt="Page Run benchmark">

### 4.1 Étapes

L'exécution suit cet ordre :

1. Un fichier est sélectionné et **Create benchmark** est cliqué. Malgré son libellé, le bouton ouvre la configuration d'exécution du fichier.
2. Un modèle est choisi dans le panneau **Create benchmark setup** à gauche. Seuls les modèles activés sont listés.
3. Le prompt système est examiné.
4. La barre latérale **Benchmark setup** à droite est ajustée.
5. La journalisation est facultative.
6. **Run benchmark** lance l'exécution.

L'avis de progression au-dessus de la configuration affiche l'élément en cours. **Abort** arrête l'exécution.

**Create benchmark setup** (à gauche) contient le modèle et le prompt. **Benchmark setup** (à droite) contient les paramètres de génération et les options qui s'appliquent uniquement aux exécutions.

### 4.2 Réglages d'exécution

- La barre latérale comporte Temperature, Top P, Top K, Seed et Min P, avec un interrupteur pour randomiser la graine.
- **Save setup** conserve ces valeurs et le choix **Create log** pour la visite suivante. Elles sont distinctes des réglages de Chat et de Create benchmark.
- **Set more parameters** fournit des paramètres supplémentaires pris en charge pour les modèles qui en ont besoin. **Set** ajoute les valeurs de la boîte de dialogue aux requêtes d'exécution. **Unset** les retire.
- **Use LoRA** (llama.cpp) apparaît lorsque le modèle sélectionné possède des réglages LoRA enregistrés. Activé : les échelles d'adaptateur enregistrées sont utilisées pour l'exécution. Désactivé : les adaptateurs restent inactifs. Le réglage est enregistré avec la configuration de la page.
- **Quick tool setting** sélectionne les outils MCP activés globalement que le modèle peut utiliser pendant l'exécution. Un service entier ou des outils individuels peuvent être sélectionnés. La sélection est enregistrée avec la configuration de la page.
- **Create log**, activé, écrit les journaux dans `Benchmark-prompts/logs/`.

### 4.3 Ce qui est envoyé et enregistré

- Chaque requête n'envoie que la question de l'élément. La réponse de référence et tous les autres champs restent locaux.
- La réponse du modèle, son nom et le temps de réponse sont ajoutés aux réponses de l'élément. Une exécution ultérieure ajoute d'autres réponses et n'écrase jamais les précédentes.
- Tout le reste du contenu du fichier est conservé.

---

## 5. Auto review (facultatif)

<img src="../benchmark/auto-review.jpg" width="82%" alt="Page Run benchmark">

Auto review vérifie les questions de benchmark et les données de référence avant l'évaluation. Il est disponible dans **View benchmark**, à l'intérieur d'un topic développé :

- **Auto review** dans l'en-tête d'un élément vérifie une paire question-réponse.
- **Auto review topic** dans l'en-tête du topic vérifie chaque élément admissible du topic.

Les éléments dont une réponse de modèle possède un `score` sont verrouillés. Les éléments ayant passé le review sont ignorés. Un review de topic ultérieur ne vérifie donc que les éléments non vérifiés et les éléments présentant une modification recommandée en attente.

### 5.1 Réglages

Le bouton en forme de roue dentée ouvre **Auto review settings**.

<img src="../benchmark/auto-review-set.jpg" width="50%" alt="Page Run benchmark">

| Réglage | Effet |
| --- | --- |
| **Review model** | Le modèle qui effectue le review. |
| **Auto review system prompt** | Modifiable. **Reset to default** restaure le prompt d'origine. |
| **Auto review user prompt** | Un aperçu modifiable, rempli avec l'élément (question, autres champs, catégorie, topic, difficulté). Il n'est pas enregistré. |
| **Set review generation parameters** | Paramètres destinés uniquement aux reviews. |
| **Use LoRA** | Apparaît uniquement lorsque le modèle de review possède des réglages LoRA enregistrés (voir [chat.md, section 1.4](chat.md#14-lora-adapters-llamacpp)). Désactivé par défaut. L'infobulle de l'icône liste les noms et échelles enregistrés. LoRA ne s'applique que si le modèle llama.cpp en cours d'exécution le prend en charge. |

**Save settings** conserve le modèle de review, le prompt système, les paramètres et le choix LoRA. Le review d'élément et le review de topic partagent ces réglages. La roue dentée de l'un ou l'autre en-tête ouvre la même configuration.

### 5.2 Le résultat du review

Auto review ouvre **Check the review**.

1. **Abort** arrête le review pendant que le modèle répond.
2. Un review terminé affiche une brève explication et la modification proposée sous forme de diff avec numéros de ligne.
3. L'icône de requête affiche la requête qui a été envoyée. Elle n'est pas enregistrée.
4. **Edit**, **Save** et **Cancel** modifient la proposition uniquement à l'intérieur de la boîte de dialogue.
5. **Apply** met à jour l'élément dans l'affichage, y compris la réponse de référence. Elle n'écrit pas le fichier.
6. **Cancel** ferme la boîte de dialogue sans modifications.

L'enregistrement se fait en deux étapes. Après **Apply**, le bouton **Save** de l'élément écrit les modifications dans le fichier ([3.3](#33-edit-an-item)).

- **Save** écrit la proposition affichée et marque l'élément comme ayant passé le review.
- **Reset** annule la proposition affichée et restaure les valeurs lues en dernier dans le fichier. La recommandation du review est conservée.
- Fermer ou recharger l'aperçu annule une proposition qui a été appliquée mais non enregistrée.

Un review en échec affiche l'erreur et désactive **Apply**. Le bouton de débogage (œil) affiche la réponse brute.

### 5.3 Vérifier un topic complet

1. L'accordéon du topic s'ouvre, et sa roue dentée modifie, si nécessaire, la configuration de review partagée.
2. **Auto review topic** lance le review.
3. Chaque résultat apparaît dans la boîte de dialogue de review existante. La proposition est appliquée aux champs visibles de cet élément, suivie d'une brève pause avant l'élément suivant.
4. Un topic terminé ferme automatiquement la boîte de dialogue. Les éléments rouges restent sur la page pour un **Save** ou un **Reset** individuel.

Pendant l'exécution, la page et la barre latérale sont verrouillées. **Abort** arrête les éléments restants et laisse la boîte de dialogue ouverte pour examiner le dernier résultat.

Le review de topic n'enregistre jamais les champs de référence proposés. Il consigne uniquement le statut de review dans le JSON. Toute modification de contenu proposée reste une modification non enregistrée jusqu'au **Save** de l'élément.

### 5.4 Voyants d'état

| Voyant | Signification | Action requise |
| --- | --- | --- |
| Gris | L'élément n'a aucun statut de review. | Review de l'élément ou du topic. |
| Rouge | Le relecteur recommande une modification. | Examiner la proposition visible, puis **Save** ou **Reset** l'élément. |
| Vert | Le review a réussi, ou la correction recommandée a été enregistrée. | Aucune. |

---

## 6. Évaluer un benchmark

La page **Evaluate benchmark** ajoute des scores aux réponses enregistrées.

<img src="../benchmark/evaluate.jpg" width="96%" alt="Page Run benchmark">

### 6.1 Étapes

L'évaluation suit cet ordre :

1. Un fichier est sélectionné. L'infobulle liste sa catégorie, sa difficulté, ses notes et son nombre d'éléments.
2. **Evaluate benchmark** ouvre la configuration.
3. Un modèle de langage est choisi pour les comparaisons par modèle de langage.
4. Un modèle d'embedding local est choisi lorsque le fichier contient des éléments `open` en prose courte avec key points. Le modèle requiert une calibration intégrée. Le modèle calibré initial est `Qwen3-Embedding-0.6B`.
5. Les prompts système et utilisateur sont examinés sous **Prompt customization**. Les modifications s'appliquent aux requêtes d'évaluation.
6. **Evaluation setup** à droite (paramètres de génération et **Create log**) est ajusté et enregistré de manière facultative.
7. L'évaluation démarre.

Les réglages d'évaluation sont distincts des réglages de Chat, de Create benchmark et de Run benchmark. L'avis de progression affiche le topic, l'élément et la réponse en cours, et propose **Abort**.

La configuration du modèle d'évaluation comprend les mêmes commandes **Use LoRA** et **Quick tool setting** que Create benchmark : les échelles d'adaptateur LoRA enregistrées (llama.cpp, lorsqu'elles sont disponibles) et une sélection d'outils MCP activés globalement. Ces choix sont enregistrés avec Evaluation setup et s'appliquent uniquement à cette page.

### 6.2 Comment chaque réponse est notée

Chaque réponse est notée selon une seule méthode. La méthode dépend du type d'élément, de ses key points et de sa tolérance, de son contenu et de la longueur de la réponse. Les réponses d'un même élément peuvent utiliser des méthodes différentes.

| Élément | Méthode de notation |
| --- | --- |
| `exact`, sans tolérance | **Comparaison de texte :** correspondance normalisée et structurée, détection de réponses courtes au sein d'un texte plus long, et similarité de texte |
| `exact` avec une tolérance, ou `numeric` | **Notation numérique** avec unités et tolérance (une tolérance `numeric` vide compte comme nulle) |
| `open`, résultat structuré court | **Comparaison ordonnée :** chaque sortie requise reçoit un crédit proportionnel, par exemple `50` pour une des deux sorties |
| `open`, prose courte avec key points | **Comparaison par embedding :** le modèle local mesure dans quelle mesure les key points et les références acceptables sont couverts |
| `open`, prose longue | **Comparaison par modèle de langage :** le modèle juge le sens par rapport à toutes les sources de référence |
| `open`, tâche de code | **Évaluation de code par modèle de langage :** syntaxe et comportement demandé |
| `code`, Python | **Vérification de syntaxe, puis modèle de langage :** un Python invalide obtient `0`. Le code valide est ensuite jugé sur le comportement demandé |
| `code`, autres langages | **Évaluation de code par modèle de langage** sans la vérification de syntaxe |
| Toute autre combinaison | Laissée sans score |

- Un signe de division à l'intérieur d'une formule fait partie de la formule.
- La similarité de texte aide pour les variantes de formulation et de formule. Elle ne décide pas de la justesse numérique, car une réponse numériquement erronée peut ressembler à un texte correct.
- Une syntaxe Python valide ne prouve pas que le code fonctionne ; une vérification de syntaxe seule ne peut donc pas attribuer `100`.
- Le code placé dans des balises Markdown est lu à l'intérieur des balises. Un élément `exact` dont la demande et la référence exigent clairement du code Python reçoit la même vérification de syntaxe. Aucun autre élément n'est traité comme du code.

**Comparaison par embedding en détail**

- Le modèle s'exécute sur l'ordinateur local. L'évaluation ne télécharge rien et n'exécute rien à distance.
- Chaque key point et chaque référence acceptable est comparé à la réponse. La catégorie et la question servent de contexte commun des deux côtés.
- La couverture des key points, la similarité avec la meilleure référence acceptable et le chevauchement de mots sont combinés. Des nombres, acronymes ou noms manquants par rapport aux key points plafonnent le score.
- Une inversion par négation directe entre des affirmations qui se recouvrent obtient `0`. Les emplois non liés d'un mot de négation n'invalident pas la réponse.
- Sans support réel d'aucun key point, le score est `0` lorsqu'aucun mot ne se recoupe, et au plus `40` (needs review) dans le cas contraire. Une couverture faible ou contradictoire conserve son score et est marquée needs review.
- Chaque modèle pris en charge possède sa propre calibration intégrée. Les modèles inconnus sont rejetés.
- Si le modèle ne peut pas être chargé ou exécuté, la notation se limite au chevauchement de mots. Les scores de `25` à `75` nécessitent alors un review.

### 6.3 Scores et marquages de review

**Scores**

- Les scores sont des entiers de `0` à `100`. Une correspondance exacte donne normalement `100`, une divergence nette `0`, et la similarité de texte peut donner une valeur intermédiaire.
- Code : un code entièrement fonctionnel donne `100`, un code inutilisable ou un défaut central donne `0`, et un code partiellement fonctionnel peut recevoir un score intermédiaire. Le style et les éléments supplémentaires non demandés ne pénalisent pas une solution fonctionnelle.
- Les réponses qui ne diffèrent que par les espaces environnants, des espaces répétés, les fins de ligne ou la casse (en prose) reçoivent le même score au sein d'un élément.
- Une longue explication contenant la réponse exacte courte conserve son score de correspondance et est marquée needs review, car les affirmations supplémentaires ne peuvent pas être vérifiées automatiquement.
- Si toutes les réponses d'un élément obtiennent `0` lors des vérifications automatiques, le modèle de langage revérifie l'ensemble de l'élément. Les résultats positifs remplacent les zéros.
- La réponse de référence, les accepted answers et les key points sont utilisés ensemble. Les réponses de référence et les accepted answers sont des variantes valides. Les key points décrivent le contenu d'une bonne réponse.

**Needs review**

Une réponse needs review conserve son score numérique. Le marquage permet un examen manuel et un filtrage dans les résultats ([7](#7-show-results)). Raisons possibles :

| Raison de review | Signification |
| --- | --- |
| `reference_conflict` | La réponse de référence, les accepted answers ou les key points semblent se contredire, ou contredire les faits. La réponse est tout de même notée. Une référence défectueuse à elle seule ne peut pas transformer une réponse correcte en zéro. |
| `invalid_evidence_quote` | Une citation fournie par le modèle de langage pour appuyer son score n'a pas été trouvée dans la réponse. Le score est conservé. |
| `expanded_exact_answer` | Une longue explication contient la réponse exacte courte. |
| `unmatched_key_point_coverage` | La notation par embedding a relevé une couverture des key points faible ou peu claire. |
| `semantic_lexical_disagreement` | Dans la notation par embedding, la similarité de sens et le chevauchement de mots indiquent des directions différentes. |

**Ce qui est envoyé**

- Une requête au modèle de langage contient un élément et une réponse. Les éléments ne sont jamais combinés.
- Chaque élément avec key points reçoit également une vérification de référence distincte, sans réponses de modèle.
- Les données de référence ne servent qu'à la comparaison et ne sont jamais envoyées au modèle soumis au benchmark. Lorsqu'un modèle de langage distant est utilisé pour l'évaluation, les données de référence et la réponse sont envoyées à ce service.
- Les prompts affichés dans la configuration sont ceux qui sont utilisés. Les modifications enregistrées font partie de la configuration d'évaluation.

**Ce qui est enregistré**

- `score`, `evaluation_status` et `scoring_method` sont ajoutés à chaque réponse dans le fichier. Les réponses de review reçoivent également `review_reason`.
- Les détails supplémentaires (version de la méthode, identité de l'évaluateur, confiance, vérifications) sont conservés dans le journal d'évaluation. Évaluer à nouveau un fichier remplace son journal précédent.
- Les échecs temporaires du modèle sont relancés automatiquement, jusqu'à trois fois.

**Protection contre les doublons**

Une réponse possédant un `score` est ignorée, y compris un score vide. Cela empêche une double notation. Noter à nouveau une telle réponse exige de retirer son score du fichier manuellement.

---

## 7. Afficher les résultats

<img src="../benchmark/benchmark-chart01.jpg" width="96%" alt="Page Run benchmark">

**Show benchmarks** liste les fichiers contenant des réponses évaluées. Un fichier sélectionné est comparé par modèle sur le score et le temps de réponse.

### 7.1 Commandes

<img src="../benchmark/benchmark-chart-header.jpg" width="96%" alt="Page Run benchmark">

| Commande | Fonction |
| --- | --- |
| **Chart type** | Colonnes, barres horizontales, courbes, nuage de points, bulles, radar, anneau, mixte, empilé, tableau standard ou Fancy table. |
| **Table** | Un résumé compact par modèle, avec le même périmètre actif, les mêmes métriques, la même agrégation et les mêmes filtres que les graphiques. |
| **Fancy table** | Une matrice de comparaison tâche par modèle. Les cellules utilisent les couleurs de score et affichent le score, un aperçu de la réponse, le temps de réponse ou la vitesse, le statut d'évaluation et la méthode de notation. Les résultats en moyenne ou en médiane apparaissent au-dessus et au-dessous des lignes de tâches. |
| **Results scope** | Résumé par catégorie, un ou plusieurs topics, ou les deux. Les valeurs de résumé restent visuellement distinctes des valeurs de topic. |
| **Answer types** | N'inclut que les éléments `exact`, `numeric`, `open` ou `code`. Les types absents du fichier sont grisés. |
| **Method** | Filtre selon la méthode de notation enregistrée. Les méthodes fondées sur un modèle utilisent des libellés compacts tels que **LLM**, **Embedding** et **AST + LLM** (la vérification de syntaxe Python plus le modèle de langage). L'infobulle affiche le nom du modèle. Seules les méthodes présentes dans le fichier sont affichées. |
| **Evaluation status** | Affiche les réponses présentant un ou plusieurs états d'évaluation, tels que **Scored** ou **Needs review**. Seuls les statuts présents dans le fichier sélectionné sont affichés. |
| **Score banding** | Arrondit les pourcentages affichés à des bandes : **None** (valeurs exactes), **Tens**, **15-point** (0, 15, 30, 45, 60, 75, 90, 100), **Fifths**, **Quarters**, **Thirds** ou **Halves**. Un seul mode est actif. Le banding modifie uniquement l'affichage. Les scores du fichier restent inchangés. |
| **Merge** | Lorsque les résultats d'un benchmark sont ouverts, les autres fichiers de la même collection affichent un interrupteur **Merge**. Activé : les résultats de ce fichier rejoignent la vue graphique et tabulaire actuelle. Plusieurs fichiers d'une même collection peuvent être fusionnés. La vue se met à jour immédiatement lorsqu'une fusion est activée. Les résultats fusionnés ne sont pas enregistrés comme nouveau fichier. Lorsque les fichiers fusionnés utilisent des niveaux de difficulté différents, un filtre **Difficulty** apparaît pour les résultats combinés. |
| **Quality / Speed** | Quality affiche les scores. Speed s'affiche en pourcentage relatif (`%`, résultat le plus rapide = `100%`) ou en tokens par seconde (`t/sec`), au choix avec le petit bouton à bascule à côté de **Speed**. L'un ou les deux peuvent être affichés. Le mode `%` / `t/sec` sélectionné est mémorisé pour la prochaine vue de résultats ouverte. |
| **Speed weight** | Le petit nombre sous **Speed** définit le poids de la vitesse dans le résultat combiné Quality + Speed. `100` correspond à l'équilibre normal. Des valeurs plus basses réduisent l'influence de la vitesse. `0` retire la vitesse du classement combiné, afin qu'un modèle rapide mais de qualité inférieure ne passe pas devant de meilleures réponses. La valeur est mémorisée pour la prochaine vue de benchmark ouverte. |
| **Average / Median** | Sélectionne l'agrégation. Le tableau utilise le même périmètre, les mêmes métriques et la même agrégation que les graphiques. |

---

| Vue en tableau normal                                                        | Vue en Fancy table                                                        | Vue en graphique                                                         |
|----------------------------------------------------------------------------|--------------------------------------------------------------------------|--------------------------------------------------------------------|
| <img src="../benchmark/table-normal.jpg" height="200px" alt="Tableau normal"> | <img src="../benchmark/table-fancy.jpg" height="200px" alt="Tableau fancy"> | <img src="../benchmark/table-chart.jpg" height="200px" alt="Graphique"> |

---

**Clics sur les filtres.** Un clic normal bascule les valeurs dans **Results scope**, **Answer types**, **Method** et **Evaluation status**. **Ctrl+clic** fait de la valeur cliquée la seule valeur active de son groupe. Chaque groupe conserve au moins une valeur sélectionnée. Les filtres s'appliquent aux graphiques, aux tableaux, aux exports, ainsi qu'aux données de qualité et de vitesse.

**Lecture des tableaux.** Dans le tableau standard, les gagnants en qualité sont en gras rouge foncé et les gagnants en vitesse en gras bleu foncé. Les meilleures valeurs de la colonne de résumé sont soulignées. Dans la **Fancy table**, chaque ligne correspond à une tâche de benchmark et chaque modèle possède sa propre colonne. Le survol d'une tâche ou d'un aperçu de réponse affiche son contenu complet. L'aperçu est raccourci uniquement à l'écran. Les exports contiennent la question d'origine et la réponse du modèle complètes.

### 7.2 Export

Les exports utilisent les topics, le résumé, les métriques et l'agrégation actuels.

| Format | Résultat |
| --- | --- |
| **SVG** | Le graphique en vectoriel avec du texte modifiable, à la taille et à la mise en page affichées |
| **JPG** | Une image de 2048 pixels de large au ratio d'aspect du graphique |
| **PDF**, **DOC**, **XLS**, **MD** | Les données du graphique sous forme de tableau, sans passer d'abord par une vue tabulaire. Les exports PDF et DOC de Fancy table conservent ses couleurs de score et sa hiérarchie visuelle sur des pages A4 en paysage. DOC utilise le format RTF, largement compatible. |

<img src="../benchmark/benchmark-chart-export.jpg" width="96%" alt="Page Run benchmark">

Les exports de graphique portent le nom du fichier sélectionné. Les exports provenant du tableau visible conservent leur nom propre aux tableaux. Les exports de tableau contiennent le texte complet de la question et de la réponse, même lorsque la vue du navigateur affiche un aperçu plus court.

---

## 8. Format de fichier

Un fichier de benchmark est un fichier `.json` placé directement dans `Benchmark-prompts/`. Il liste les topics. Chaque topic contient ses éléments. Chaque élément utilise les champs suivants :

| Champ | Obligatoire | Signification |
| --- | --- | --- |
| `request` | oui | La question présentée au modèle soumis au benchmark |
| `response` | oui | La réponse de référence validée |
| `accepted_answers` | non | Réponses correctes équivalentes |
| `answer_type` | recommandé | `open`, `exact`, `numeric` ou `code` |
| `numeric_tolerance` | éléments numériques | Écart autorisé, ou vide |
| `key_points` | éléments `open` détaillés | Affirmations que la réponse doit couvrir, ou vide |
| `answers` | ajouté par Run | Les réponses enregistrées (voir ci-dessous) |

Les champs qui ne s'appliquent pas à un élément restent dans le fichier avec une valeur vide.

Chaque réponse enregistrée contient `model_name`, `model_answer` et `response_time`. L'évaluation ajoute `score`, `evaluation_status` et `scoring_method`, ainsi que `review_reason` pour les réponses needs review.

Le contenu provenant des fichiers et des modèles est affiché en texte brut et ne peut rien exécuter dans le navigateur.

---

## 9. Limites actuelles

- La notation par key points avec le modèle d'embedding requiert un modèle local calibré. Les contradictions ne sont détectées que sous forme d'inversions par négation directe.
- Les modèles d'embedding inconnus sont rejetés.
- Non disponibles : la résolution manuelle des scores needs review, un historique des résultats de benchmark antérieurs et les comptes.

---

## 10. Dépannage

| Problème | Cause et solution |
| --- | --- |
| Un fichier est absent de la liste | Vérifier l'extension `.json`, la présence du fichier directement dans `Benchmark-prompts/` et la syntaxe JSON. Puis recharger la page. |
| Les modifications de review ont disparu après la réouverture du fichier | **Apply** n'écrit pas le fichier. Le **Save** de l'élément le fait ([5.2](#52-the-review-result)). |
| Les champs d'élément modifiés ont disparu | Les modifications non enregistrées sont perdues lorsque l'aperçu se ferme ou se recharge. **Save** doit être effectué en premier ([3.3](#33-edit-an-item)). |
| **Apply** est désactivé | Le review a échoué. Le bouton de débogage (œil) affiche la réponse brute. |
| **Auto review** est désactivé pour un élément | L'élément possède un score ou un statut vert **Review passed**. Les réponses de référence évaluées ou ayant passé le review sont verrouillées contre un nouveau review automatique. |
| **Use LoRA** est absent | Le modèle sélectionné ne possède aucun réglage LoRA enregistré. Ils se configurent dans le chat (voir chat.md, section 1.4). |
| L'évaluation ignore une réponse | Tout `score` existant est considéré comme traité, y compris un score vide. |
| Un élément reste sans score | La combinaison de son type de réponse, de ses key points et de sa tolérance n'est pas prise en charge ([6.2](#62-how-each-answer-is-scored)). Les valeurs se modifient dans [3.3](#33-edit-an-item). |
| La notation par key points signale un modèle non calibré | `Qwen3-Embedding-0.6B` est le modèle calibré. La calibration ne peut pas être partagée entre les modèles d'embedding. |
| L'évaluation s'arrête après **Abort** | Comportement attendu. Les scores déjà écrits restent dans le fichier, et une évaluation ultérieure reprend avec le reste. |
| Un fichier est absent de **Show benchmarks** | Seuls les fichiers contenant des réponses évaluées sont listés. Une évaluation doit d'abord être effectuée. |
| Un bouton de filtre est grisé | Le type de réponse n'apparaît pas dans le fichier sélectionné. Les boutons de statut et de méthode n'apparaissent que lorsque leurs valeurs sont présentes dans le fichier. |