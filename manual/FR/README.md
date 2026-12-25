# CairnMark

---

| <a href="../../README.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/README.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="./README.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/README.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/README.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/README.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/README.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:-------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> |                                                   <sub>DEU</sub>                                                    | <sub>GSW</sub> | <sub>DEU</sub> |                                                <ins>**FRA**</ins>                                                 | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](./mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Espace de discussion privé en localhost pour les modèles IA locaux et hébergés, avec prise en charge des outils MCP.

**Version preview · utilisateur unique · données locales**

Créé par **Primere Development** · [dépôt GitHub](https://github.com/CosmicLaca/CairnMark) · [licence MIT](LICENSE)

CairnMark fournit une interface unique dans le navigateur pour les fournisseurs de modèles locaux et hébergés. Les corps de requête, le contexte de discussion, les paramètres et l'historique des discussions sont stockés sur l'ordinateur local et peuvent y être consultés. Les requêtes adressées aux modèles hébergés suivent les conditions d'utilisation et la politique de confidentialité du fournisseur.

---

<img src="../homepage.jpg" width="98%" alt="Dashboard">

---

## Fonctionnalités principales

### Configuration des modèles

<img src="../setup/setup-models.jpg" width="50%" alt="Espace de configuration des modèles">

Fournisseurs pris en charge : llama.cpp, vLLM, les principales API hébergées et les points de terminaison personnalisés compatibles OpenAI. La page détecte les catalogues de modèles, active et désactive les modèles individuellement et vérifie leur accessibilité en direct. Les clés d'API hébergées sont stockées de manière chiffrée.

**[Configuration des fournisseurs de modèles et dépannage →](./model-setup.md)**

---

### Espace de discussion

<img src="../chat/chat-main.jpg" width="50%" alt="Espace de discussion">

L'espace de discussion fonctionne avec n'importe quel modèle activé. Il fournit des prompts système enregistrés, des commandes de génération, des réponses Markdown en streaming, des pièces jointes et une mesure du contexte. Les conversations peuvent être enregistrées, importées et exportées. Une requête en échec reste visible sous forme de réponse de diagnostic avec le corps complet de la requête.

- **Onglets :** conversations parallèles avec des paramètres de génération individuels par onglet. Les **onglets de réponse** contiennent des réponses répétées à un même prompt provenant d'autres modèles ou d'autres paramètres.
- **Contexte :** limite d'historique manuelle ou historique complet, compaction manuelle et automatique (annulable), mesure du contexte et contrôle de l'historique 👍/👎 par réponse. Les **Weights** facultatifs donnent la priorité à la requête actuelle et au contexte récent par rapport aux tours plus anciens.
- **Réponses :** code avec coloration syntaxique et boutons d'enregistrement, aperçu HTML et SVG, cartes de téléchargement de documents, aperçu d'images, d'audio et de vidéo en ligne, et captures d'écran des liens de pages web. Les réponses s'exportent au format `.txt`, `.md`, `.rtf` et `.pdf`.
- **Liste des modèles :** indicateurs de capacités (médias, outils, raisonnement) et vitesses relatives, tous deux utilisables comme filtres.
- **Pièces jointes :** images, documents, audio et vidéo, avec contrôle des FPS et analyse audio distincte pour la vidéo. Les documents sont traités localement ou par une instance MinerU distante. Un accordéon des pièces jointes de la discussion répertorie les fichiers d'un onglet.
- **Processeur de documents en boucle** : traite les documents par dossier. Sélectionnez des noms de fichiers individuels dans le chemin d'accès sélectionné.
- **Recherche :** `#tags` de réponse automatiques ou manuels, recherche par mots-clés et recherche sémantique facultative avec un modèle d'embedding local ou distant.
- **LoRA :** les adaptateurs LoRA configurés via llama.cpp peuvent être activés ou désactivés dans l'application.
- **Decoding spéculatif :** **MTP** (y compris le MTP intégré), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** et **n-gram**.
- **Garde-fou de sécurité des réponses :** détecte les motifs de commandes et de balises suspects dans les réponses du modèle et bloque les réponses signalées. Les outils MCP enregistrés dans l'application et le flux de mise à jour restent autorisés. L'interrupteur rouge **Thr. Det.** de la page Home est activé par défaut. Il est enregistré par modèle lorsqu'une requête est envoyée et s'applique à tous les flux de réponse de ce modèle, y compris le chat et les benchmarks. Les pages dépourvues de l'interrupteur affichent son état sous forme de badge en bouclier. Détails : [manuel du chat](./chat.md#21-streaming-cache-threat-detection-and-abort).
- **Maintenance en profondeur au niveau des données** pour les propriétés des modèles, les benchmarks et les discussions.

**[Chat, pièces jointes, contexte et conversations enregistrées →](./chat.md)**

---

### Modèles d'interface

Le sélecteur **Template** situé en bas de la barre latérale gauche modifie immédiatement l'interface. La sélection est conservée pour les pages et les sessions du navigateur suivantes.

- **Default :** le design original de CairnMark.
- **Minimalist :** un espace de travail sobre et à contraste élevé.
- **Modern :** un espace de travail sombre avec des panneaux et des commandes distincts.

Tous les modèles d'interface offrent les mêmes pages et les mêmes commandes.

---

### Outils MCP

<img src="../tools/tool-setting.jpg" width="50%" alt="Paramètre d'outil MCP">

Les serveurs MCP gérés par llama.cpp et par CairnMark sont disponibles côte à côte. Les serveurs peuvent être importés depuis OpenCode. Les points de terminaison locaux démarrent et s'arrêtent automatiquement. Les interrupteurs globaux, de service et de sous-outil limitent ce qu'un modèle peut appeler, et la portée des outils peut être définie par requête. Les limites d'exécution, la politique d'utilisation des outils et les paramètres d'aperçu de page web sont enregistrés localement. Chaque réponse indique les outils qu'elle a utilisés.

**[Gestion des outils MCP →](./mcp-tools.md)**

Les guides de configuration et les exemples sont répertoriés dans la section [Manuel](#manual).

---

### Création et exécution de benchmarks

<img src="../benchmark/create-benchmark.jpg" width="50%" alt="Créateur de benchmark">

Le flux de travail des benchmarks génère des fichiers JSON de benchmark à partir de sujets et de prompts personnalisés, et les organise par catégorie et par difficulté. Les métadonnées sont modifiables. Chaque élément est exécuté sur un modèle activé. Les réponses enregistrées sont notées et comparées dans des graphiques et des tableaux.

**[Création, consultation, exécution, évaluation et résultats des benchmarks →](./benchmarks.md)**

---

## Démarrage rapide

Prérequis : Python 3.14, un serveur de modèle local ou une clé d'API d'un fournisseur hébergé, et FFmpeg dans le `PATH` pour la conversion audio et vidéo.

**Windows 11**

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

**Linux**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

**macOS**

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

L'application est accessible à l'adresse [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark se lie uniquement à `127.0.0.1`.

**[Installation, sauvegardes, dépannage et développement →](./getting-started.md)**

---

### Premier flux de travail

1. Un fournisseur est configuré et activé dans **Setup models**.
2. Un modèle est sélectionné sur **Home** et un message de test est envoyé.
3. Facultatif : un jeu de prompts est généré dans **Create benchmark JSON**, puis exécuté depuis **Run benchmark**.

Les paramètres, l'historique des discussions et les fichiers de benchmark restent sur l'ordinateur local.

---

## Version et mises à jour

La barre supérieure affiche le label de version et le numéro de version à côté de **Local workspace**. L'icône Git ouvre le dépôt. Les versions utilisent le format `Major.Minor.Patch`. Le numéro de patch suit les commits Git.

Pour les installations réalisées avec `git clone`, CairnMark compare la branche locale `main` au dépôt public une fois par jour. Un bouton **Update** apparaît lorsqu'un commit plus récent existe. La mise à jour effectue un fast-forward du dépôt et redémarre le serveur au moyen de `run.bat` ou `run.sh`. Un serveur démarré avec `--dev` redémarre en mode développement.

Les mises à jour sont bloquées lorsque l'installation ne se trouve pas sur `main`, lorsque des fichiers suivis comportent des modifications locales, ou lorsque l'installation n'est pas un clone Git. La sortie de la mise à jour et les erreurs de redémarrage sont écrites dans `instance/application-update.log`.

---

### Maintenance

Inspecte et corrige les données locales : profils de préréglages llama.cpp enregistrés (actualisation, suppression, noms conviviaux), fichiers JSON de benchmark (réinitialisation des réponses ou des notes, suppression) et discussions enregistrées ou exportées. Un éditeur JSON limité aux valeurs modifie les fichiers de benchmark et de discussion sans altérer leur structure.

**[Page Maintenance →](./maintenance.md)**

---

## Manuel

- [Installation, données locales, sauvegardes et développement](./getting-started.md)
- [Configuration des fournisseurs de modèles](./model-setup.md)
- [Espace de discussion](./chat.md)
- [Gestion des outils MCP](./mcp-tools.md)
- [Configuration des outils MCP et de SearXNG local](./tool-setup.md)
- [Exemples Weather, Stock, AntV Chart, LibreOffice](./mcp-tools-examples.md)
- [Exemples MCP Wikipedia et Yahoo Finance](./mcp-tools-examples-2.md)
- [Exemple MCP Official Time](./mcp-tools-examples-3.md)
- [Installation et tests de MinerU MCP](./mcp-tools-examples-mineru.md)
- [Paramètres et utilisation de ComfyUI MCP](./mcp-tools-examples-comfyui.md)
- [Paramètres et utilisation d'OS info MCP](./mcp-tools-examples-os.md)
- [Paramètres et utilisation de ffmpeg MCP](./mcp-tools-example-ffmpeg.md)
- [Installation et configuration de LanguageTool MCP](./mcp-tools-examples-languagetool.md)
- [Flux de travail des benchmarks](./benchmarks.md)
- [Maintenance](./maintenance.md)

---

## Licence

CairnMark est publié sous la [licence MIT](LICENSE). Copyright (c) 2026 Primere Development.