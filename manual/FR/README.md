# CairnMark

---

<a href="README.md"><img src="static/icons/flags/us.svg" alt="English (US)" title="English (US)" width="32"></a> 
<a href="manual/DE/README.md"><img src="static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" width="32"></a> 
<img src="static/icons/flags/fr.svg" alt="Français" title="Français" width="32"> 
<img src="static/icons/flags/it.svg" alt="Italiano" title="Italiano" width="32">
<img src="static/icons/flags/es.svg" alt="Español" title="Español" width="32"> 
<img src="static/icons/flags/pt.svg" alt="Português" title="Português" width="32">

---

[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Python 3.14](https://img.shields.io/badge/python-3.14-blue)](https://www.python.org/)
[![Status: preview](https://img.shields.io/badge/status-preview-orange)](#version-and-updates)
[![Platform: Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)](#quick-start)
[![Local first](https://img.shields.io/badge/data-local%20only-informational)](#main-features)
[![MCP tools](https://img.shields.io/badge/MCP-supported-8A2BE2)](manual/mcp-tools.md)
[![Last commit](https://img.shields.io/github/last-commit/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/CosmicLaca/CairnMark?style=flat)](https://github.com/CosmicLaca/CairnMark/stargazers)
[![Repository size](https://img.shields.io/github/repo-size/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark)
[![Top language](https://img.shields.io/github/languages/top/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/search?l=python)
[![Open issues](https://img.shields.io/github/issues/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/issues)
[![Commit activity](https://img.shields.io/github/commit-activity/m/CosmicLaca/CairnMark)](https://github.com/CosmicLaca/CairnMark/graphs/commit-activity)

Un espace de discussion privé, en localhost, pour les modèles IA locaux et hébergés, avec prise en charge des outils MCP.

**Version d'aperçu · utilisateur unique · données locales**

Créé par **Primere Development** · [Dépôt GitHub](https://github.com/CosmicLaca/CairnMark) · [Licence MIT](LICENSE)

CairnMark regroupe les fournisseurs de modèles locaux et hébergés dans une seule interface de navigateur. Les corps de requête, le contexte de discussion, les paramètres et l'historique des conversations restent sur votre ordinateur et demeurent inspectables.

---

<img src="./manual/homepage.jpg" width="98%" alt="Tableau de bord">

---

## Points forts

- **Discussions à onglets** et **onglets de réponse** : menez des conversations parallèles et rejouez une invite avec un autre modèle ou d'autres paramètres. Paramètres individuels par onglet pour les paramètres de génération.
- **Contrôle du contexte :** limite manuelle de l'historique pour les modèles à petit contexte (ou envoi de tout), compaction manuelle et automatique, compaction réversible, mesure du contexte et contrôle de l'historique 👍/👎 par réponse.
- **Outils MCP :** serveurs gérés par llama.cpp et serveurs gérés par CairnMark côte à côte, import facultatif depuis OpenCode, périmètre d'outils par requête, et démarrage/arrêt automatiques des points d'accès locaux.
- **Réponses riches :** code avec coloration syntaxique et boutons d'enregistrement, aperçu HTML et SVG dans la bulle, cartes de téléchargement de documents, aperçus d'images, d'audio et de vidéo en ligne, et captures d'écran des liens de pages web.
- **Liste des modèles :** indicateurs de capacités (médias, outils, raisonnement) et vitesses relatives, tous deux utilisables comme filtres.
- **Pièces jointes :** images, documents, audio et vidéo avec contrôle des FPS et analyse audio séparée, traitement de documents MinerU local ou distant, et un accordéon de pièces jointes de la discussion.
- **Pondérations facultatives :** aide le modèle à prioriser la requête actuelle et le contexte de discussion plus récent par rapport aux tours plus anciens.
- **Recherche dans la discussion :** #tags de réponse automatiques ou manuels, recherche par mots-clés et recherche sémantique facultative à l'aide d'un modèle d'embedding local ou distant.
- **Prise en charge des LoRA** Configuration d'adaptateurs LoRA via llama.cpp, puis utilisation ou désactivation dans l'application.
- **Prise en charge du décodage spéculatif :** **MTP** (y compris le MTP intégré), **DFlash/DFlash2**, **EAGLE-3**, **DSpark**, **LiLiCorr** et **n-gram**
- **Gabarits d'interface :** passez instantanément entre les designs Default, Minimalist et Modern sans modifier la fonctionnalité des pages.
- **Garde-fou de sécurité des réponses :** détecte les motifs de commandes/de tags suspects dans les réponses du modèle, bloque les réponses signalées et autorise les outils MCP enregistrés dans l'application ainsi que le flux de mise à jour. L'interrupteur rouge **Thr. Det.** de la page d'accueil est activé par défaut et enregistré par modèle lorsqu'une requête est envoyée. Son état s'applique globalement à tous les flux de réponse utilisant ce modèle, y compris la discussion, la création de benchmark, l'exécution de benchmarks et d'autres fonctions ; les pages dépourvues de l'interrupteur affichent son état au moyen d'un badge en forme de bouclier. Voir le [manuel de discussion](manual/chat.md#21-streaming-cache-threat-detection-and-abort).
- **Enregistrement/export :** texte brut **.txt**, formaté en markdown **.md**, et export **.rtf** et **.pdf** de l'ensemble de la réponse

---

## Fonctionnalités principales

### Configuration des modèles

<img src="manual/setup/setup-models.jpg" width="50%" alt="Espace de configuration des modèles">

Connectez llama.cpp, vLLM, les principales API hébergées ou un point d'accès personnalisé compatible OpenAI. Découvrez les catalogues de modèles, activez et désactivez les modèles individuellement, vérifiez l'accessibilité en direct et conservez les clés d'API hébergées chiffrées au repos.

**[Configuration des fournisseurs de modèles et dépannage →](manual/model-setup.md)**

### Espace de discussion

<img src="./manual/chat/chat-main.jpg" width="50%" alt="Espace de discussion">

Discutez avec n'importe quel modèle activé à l'aide d'invites système enregistrées, de commandes de génération, de Markdown en streaming, de pièces jointes et de la mesure du contexte. Enregistrez, importez et exportez les conversations. Les requêtes échouées restent visibles sous forme de réponses de diagnostic comportant le corps complet de la requête.

**[Discussion, pièces jointes, contexte et conversations enregistrées →](manual/chat.md)**

### Gabarits d'interface

Utilisez le sélecteur **Template** situé en bas de la barre latérale gauche pour modifier l'interface immédiatement. Le gabarit sélectionné est mémorisé pour les pages suivantes et les sessions du navigateur.

- **Default** conserve le design original de CairnMark.
- **Minimalist** fournit un espace de travail sobre et à contraste élevé.
- **Modern** fournit un espace de travail sombre et futuriste avec des panneaux et des commandes distincts.

Les gabarits utilisent les mêmes pages, commandes, HTML et JavaScript. Seuls les fichiers CSS correspondants au gabarit sélectionné sont chargés depuis son répertoire, de sorte que toutes les fonctions de l'application et les identifiants d'éléments restent cohérents entre les designs.

### Outils MCP

<img src="manual/tools/tool-setting.jpg" width="50%" alt="Paramètre d'outil MCP">

Les interrupteurs globaux, de service et de sous-outil limitent ce que le modèle peut appeler. Les limites d'exécution, la politique d'utilisation des outils et les paramètres d'aperçu de page web sont enregistrés localement. Chaque réponse indique quels outils elle a utilisés.

- **[Gestion des outils MCP](manual/mcp-tools.md)**
- **[Configuration de SearXNG local et tests directs](manual/tool-setup.md)**
- **[Météo, Bourse, AntV Chart, LibreOffice](manual/mcp-tools-examples.md)**
- **[Exemples Wikipedia et Yahoo Finance](manual/mcp-tools-examples-2.md)**
- **[Exemple MCP Official Time](manual/mcp-tools-examples-3.md)**
- **[Installation et tests de MinerU MCP](manual/mcp-tools-examples-mineru.md)**
- **[Paramètres et utilisation de ComfyUI MCP](manual/mcp-tools-examples-comfyui.md)**
- **[Paramètres et utilisation d'OS info MCP](manual/mcp-tools-examples-os.md)**
- **[Paramètres et utilisation de ffmpeg MCP](manual/mcp-tools-example-ffmpeg.md)**
- **[Installation et configuration de LanguageTool MCP](manual/mcp-tools-examples-languagetool.md)**

### Création et vérification de benchmarks

<img src="manual/benchmark/create-benchmark.jpg" width="50%" alt="Créateur de benchmark">

Générez un JSON de benchmark à partir de sujets et d'invites personnalisées, organisez les fichiers par catégorie et par difficulté, modifiez les métadonnées et exécutez chaque requête sur un modèle activé.

**[Création, consultation et exécution de benchmarks →](manual/benchmarks.md)**

L'évaluation, l'historique des résultats de benchmark et leur export, les comptes et l'hébergement multi-utilisateurs ne sont pas implémentés dans cet aperçu.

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

Ouvrez [http://127.0.0.1:5000](http://127.0.0.1:5000). CairnMark se lie uniquement à `127.0.0.1`.

**[Installation, sauvegardes, dépannage et développement →](manual/getting-started.md)**

### Premier flux de travail

1. Configurez et activez un fournisseur sur **Setup models**.
2. Sélectionnez un modèle sur **Home** et envoyez un message de test.
3. Facultatif : générez un jeu d'invites sur **Create benchmark JSON** et exécutez-le depuis **Run benchmark**.

Les paramètres, l'historique des discussions et les fichiers de benchmark restent sur votre ordinateur. Les requêtes adressées aux modèles hébergés suivent les conditions et la politique de confidentialité de ce fournisseur.

---

## Version et mises à jour

La barre supérieure affiche l'étiquette de version et le numéro de version à côté de **Local workspace**. L'icône Git ouvre le dépôt. Les versions suivent le format `Majeur.Mineur.Correctif` ; le numéro de correctif suit les commits Git.

Pour les installations réalisées avec `git clone`, CairnMark compare la branche locale `main` au dépôt public une fois par jour. Un bouton **Update** apparaît lorsqu'un commit plus récent existe. Il effectue un fast-forward du dépôt et redémarre le serveur au moyen de `run.bat` ou `run.sh` ; un serveur démarré avec `--dev` redémarre en mode développement.

Les mises à jour sont bloquées lorsque l'installation ne se trouve pas sur `main`, que des fichiers suivis comportent des modifications locales, ou que l'installation n'est pas un clone Git. La sortie des mises à jour et les erreurs de redémarrage sont écrites dans `instance/application-update.log`.

---

## Manuel

- [Installation, données locales, sauvegardes et développement](manual/getting-started.md)
- [Configuration des fournisseurs de modèles](manual/model-setup.md)
- [Espace de discussion](manual/chat.md)
- [Gestion des outils MCP](manual/mcp-tools.md)
- [Configuration des outils MCP et de SearXNG local](manual/tool-setup.md)
- [Exemples Météo, Bourse, AntV Chart, LibreOffice](manual/mcp-tools-examples.md)
- [Exemples MCP Wikipedia et Yahoo Finance](manual/mcp-tools-examples-2.md)
- [Exemple MCP Official Time](manual/mcp-tools-examples-3.md)
- [Installation et tests de MinerU MCP](manual/mcp-tools-examples-mineru.md)
- [Paramètres et utilisation de ComfyUI MCP](manual/mcp-tools-examples-comfyui.md)
- [Flux de travail des benchmarks](manual/benchmarks.md)

---

## Licence

CairnMark est publié sous la [Licence MIT](LICENSE). Copyright (c) 2026 Primere Development.