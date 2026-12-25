# Maintenance

---

| <a href="../maintenance.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/maintenance.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="./maintenance.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/maintenance.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/maintenance.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/maintenance.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/maintenance.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---------------------------------------------------------------------------------------------------------------------------------:|:-------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                          <sub>ENG</sub>                                                           |                                                   <sub>DEU</sub>                                                    | <sub>GSW</sub> | <sub>DEU</sub> |                                                <ins>**FRA**</ins>                                                 | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

La page Maintenance inspecte et corrige les données locales : profils de modèles, fichiers JSON de benchmark et conversations de chat enregistrées ou exportées. Elle sert au dépannage.

---

## Sommaire

1. [Vue d'ensemble](#1-overview)
2. [Informations système](#2-system-info)
3. [Données de modèle](#3-model-data)
4. [Benchmarks](#4-benchmarks)
5. [Éditeur de valeurs JSON](#5-json-value-editor)
6. [Conversations](#6-conversations)
7. [Remarques et sécurité](#7-notes-and-safety)

**Recherche rapide**

| Sujet | Section |
| --- | --- |
| Bandeau OS/CPU/RAM/GPU/VRAM | [2](#2-system-info) |
| Détails du preset/du profil et actualisation | [3.2](#32-preset-actions) |
| Badge LoRA et configuration LoRA | [3.3](#33-lora) |
| Lignes de presets en échec/incompatibles | [3.4](#34-failed-presets) |
| Nom lisible du preset (au lieu du hash) | [3.5](#35-friendly-preset-name) |
| Supprimer / supprimer les réponses / supprimer les scores | [4.2](#42-file-actions) |
| Modifier uniquement les valeurs JSON | [5](#5-json-value-editor) |
| Chats enregistrés (base de données) | [6.1](#61-saved) |
| Fichiers JSON de chats exportés | [6.2](#62-exported) |

---

## 1. Vue d'ensemble

Le sélecteur **Features** permet de basculer entre trois vues. La page s'ouvre sur **Model data**.

| Zone | Rôle |
| --- | --- |
| **Model data** | Répertorie les familles de modèles llama.cpp détectées et leurs données de preset/profil enregistrées. Les presets peuvent être actualisés ou supprimés. |
| **Benchmarks** | Répertorie les fichiers JSON de benchmark par état d'avancement. Maintenance au niveau du fichier : suppression, réinitialisation des réponses ou des scores, modification des valeurs JSON. |
| **Conversations** | Répertorie les conversations de chat enregistrées et exportées et modifie leur contenu JSON. |

---

## 2. Informations système

Le bandeau **System** en haut affiche un instantané statique de la machine locale :

`OS | CPU | RAM | GPU | VRAM`

Les valeurs sont en lecture seule. Le bandeau documente l'environnement d'exécution afin de comparer le comportement des modèles et des profils.

---

## 3. Données de modèle

Les données de modèle sont regroupées par famille de modèles. Le déploiement d'une famille affiche ses lignes de preset/profil enregistrées.

| Colonne | Signification |
| --- | --- |
| **Preset** | Hash du preset/profil enregistré, ou nom lisible du preset lorsqu'il en est défini un. L'icône d'information ouvre une infobulle contenant les détails du profil. Le survol d'un nom lisible affiche le hash d'origine. |
| **Size** | Taille du fichier du modèle, lorsqu'elle est disponible. |
| **VRAM (MiB)** | Valeur de VRAM estimée ou enregistrée, lorsqu'elle est disponible. |
| **Ctx.** | Taille du contexte. |
| **Inp.** | Réglage lié à l'entrée. |
| **Flash Att.** | État du flash attention. |
| **MMap** | État du memory-map. |
| **Kv. off.** | État du KV offload. |
| **LoRA** | Indicateur de configuration LoRA enregistrée. |
| **Spec. dec.** | Prise en charge et état du speculative decoding. |
| **Refresh** | Relit les données du preset actif depuis le point de terminaison local du modèle. |
| **Delete** | Supprime la ligne de preset/profil enregistrée. |

### 3.1 Infobulle du preset

L'icône d'information située à côté d'un preset affiche les détails du profil enregistré : nom du modèle, VRAM, contexte, drapeaux, speculative decoding et autres valeurs. L'infobulle défile lorsque le contenu est long.

### 3.2 Actions sur les presets

| Action | Disponibilité | Effet |
| --- | --- | --- |
| **Refresh active preset** | Ligne de preset llama.cpp actif uniquement | Lit les propriétés actuelles du modèle et met à jour les données de preset/profil enregistrées. |
| **Delete preset** | Lignes où la suppression est autorisée | Supprime définitivement le fichier JSON de preset/profil enregistré, après confirmation. |

### 3.3 LoRA

- `-` signifie que la ligne ne contient aucune donnée LoRA enregistrée.
- Un badge LoRA signifie qu'une configuration LoRA enregistrée existe. Le survol du badge affiche la configuration LoRA enregistrée.
- Sur la ligne de preset **actif**, le badge ouvre la modale de configuration LoRA, qui suit le même déroulement que dans Chat. Les autres lignes sont en consultation seule.

### 3.4 Presets en échec

Une ligne de preset en échec apparaît lorsqu'un preset/profil llama.cpp enregistré n'a pas pu être chargé pour le modèle ou la configuration actuelle. La cause est une situation de compatibilité modèle/preset et non une erreur de l'application.

| Apparence | Signification |
| --- | --- |
| **Ligne grisée** | Le preset/profil enregistré est marqué comme en échec ou incompatible. |
| **`-` dans les colonnes service et n_ctx** | Aucune donnée de capacité ou de contexte exploitable n'existe pour ce preset. |
| **Delete** | Supprime les données de preset/profil en échec enregistrées. |
| **Refresh** | Disponible uniquement lorsque le preset en échec est le preset llama.cpp actif actuel. Relit les données du preset et du modèle depuis le modèle en cours d'exécution. |

### 3.5 Nom lisible du preset

Les hashes de preset restent en place pour assurer une correspondance exacte des presets. Un nom lisible peut être ajouté à côté :

- Un double clic sur le hash ou le nom du preset dans la colonne **Preset** lance la modification.
- **Entrée** ou un clic ailleurs enregistre le nom. **Esc** annule.
- Une valeur vide, une fois enregistrée, supprime le nom lisible.

Lorsqu'un nom lisible est défini :

- Maintenance affiche le nom lisible au lieu du hash.
- Chat l'affiche dans le libellé du preset de modèle, par exemple `fit_on::<preset_name>`.
- Une infobulle sur le nom affiche le hash d'origine.

---

## 4. Benchmarks

La vue Benchmarks regroupe les fichiers JSON de `Benchmark-prompts/` par état d'avancement :

| Groupe | Signification |
| --- | --- |
| **Created** | Le fichier de benchmark ne contient pas encore d'`answers`. |
| **Answered** | Les éléments du benchmark contiennent des réponses mais aucun score. |
| **Scored** | Les réponses du benchmark contiennent des données de score. |

Les groupes sont repliés par défaut et s'ouvrent pour afficher leurs fichiers.

Une ligne de fichier affiche le nom du fichier, le libellé du modèle créateur (« Creator model not recorded » lorsqu'il est absent) et des icônes d'action. Le survol d'une ligne affiche les métadonnées enregistrées : catégorie, difficulté, nombre de sujets, nombre total d'éléments et remarques.

### 4.1 Ouvrir l'éditeur JSON

L'icône **Edit JSON values** d'une ligne de fichier ouvre le panneau d'édition sur la droite. La liste des fichiers reste sur la gauche.

### 4.2 Actions sur les fichiers

| Action | Où elle est affichée | Effet |
| --- | --- | --- |
| **Edit JSON values** | Tous les groupes | Ouvre l'éditeur de valeurs JSON pour le fichier. |
| **Remove scores** | Scored | Supprime `score`, `evaluation_status` et `scoring_method` de toutes les réponses, après confirmation. Le fichier passe dans **Answered**. |
| **Remove answers** | Answered, Scored | Supprime toutes les `answers` des éléments du benchmark, après confirmation. Le fichier passe dans **Created**. |
| **Delete** | Tous les groupes | Supprime définitivement le fichier JSON de benchmark, après confirmation. |

Les actions destructives requièrent une confirmation.

---

## 5. Éditeur de valeurs JSON

L'éditeur modifie **uniquement les valeurs**. Les clés et la structure sont en lecture seule.

### 5.1 Déroulement de la modification

1. **Edit JSON values** ouvre le fichier.
2. L'arborescence JSON se déplie et se replie.
3. L'icône **crayon** située à côté d'une valeur l'ouvre en modification sous forme de texte brut dans un champ multiline.
4. **Save (disquette)** applique la valeur dans l'éditeur. **Revert (flèche)** annule cette modification de valeur.
5. **Save JSON** dans le pied de l'éditeur écrit les modifications dans le fichier.

### 5.2 Comportement

- **Save** et **Revert** par modification de valeur ne changent que l'état de l'éditeur. Le fichier reste inchangé jusqu'à **Save JSON**.
- **Reset** dans le pied de page restaure dans l'éditeur le contenu du fichier tel qu'il a été chargé ou enregistré pour la dernière fois.
- **Close** dans le pied de page ferme le panneau d'éditeur.
- Les valeurs de chaîne contenant des sauts de ligne affichent leurs retours à la ligne en mode affichage.
- Les chaînes de code encadrées et les valeurs de réponse `answer_type: "code"` sont rendues sous forme de blocs de code en mode affichage. La modification bascule en texte brut.

---

## 6. Conversations

La vue Conversations donne accès aux données JSON de chat en deux groupes :

| Groupe | Source |
| --- | --- |
| **Saved** | Chats enregistrés dans la base de données locale |
| **Exported** | Fichiers JSON du dossier `Exported-chat` |

Les groupes sont repliés par défaut et s'ouvrent pour afficher leurs éléments. Les en-têtes d'onglets sont triés par ordre alphabétique, sans tenir compte de la casse.

### 6.1 Saved

Chaque onglet de chat enregistré affiche un récapitulatif :

| Champ | Signification |
| --- | --- |
| **Request-response pairs** | Nombre de paires requête-réponse dans le chat enregistré |
| **Requests** | Nombre de messages de l'utilisateur |
| **Responses** | Nombre de messages de l'assistant |
| **Last saved** | Horodatage de la dernière sauvegarde dans la base de données locale |
| **First request** | Horodatage de la première requête utilisateur |
| **Last request** | Horodatage de la dernière requête utilisateur |

Sous le récapitulatif, l'éditeur **JSON file editing** affiche le JSON du chat enregistré sélectionné. Il fonctionne comme l'éditeur JSON de benchmark (section 5) : vue en arborescence, modification en ligne des valeurs uniquement, **Save JSON** et **Reset**. **Save JSON** met à jour l'enregistrement du chat enregistré dans la base de données locale.

### 6.2 Exported

Un onglet de chat exporté affiche les mêmes champs de récapitulatif. **Last exported** prend sa valeur de l'horodatage du fichier JSON exporté.

Sous le récapitulatif, l'éditeur **JSON file editing** affiche le contenu du fichier JSON exporté sélectionné. **Save JSON** met à jour le fichier correspondant dans `Exported-chat/`.

---

## 7. Remarques et sécurité

- Les actions de Maintenance modifient ou suppriment des fichiers et des données locales. Les actions Delete et Remove sont irréversibles.
- L'éditeur JSON corrige des valeurs. Il ne renomme aucune clé et ne restructure aucun JSON.
- Les modifications de conversation altèrent les enregistrements de base de données des chats enregistrés ou les fichiers JSON exportés.
- Une action destructive commise par erreur ne peut être annulée qu'à partir d'une sauvegarde ou d'une copie des fichiers de benchmark ou de profil.