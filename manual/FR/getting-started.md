<a id="installation-local-data-and-development"></a>
# Installation, données locales et développement

---

| <a href="../getting-started.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/getting-started.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="./getting-started.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/getting-started.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/getting-started.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/getting-started.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/getting-started.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---------------------------------------------------------------------------------------------------------------------------------:|:-------------------------------------------------------------------------------------------------------------------:|:---:|:---:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                          <sub>ENG</sub>                                                           |                                                   <sub>DEU</sub>                                                    | <sub>GSW</sub> | <sub>DEU</sub> |                                                <ins>**FRA**</ins>                                                 | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

<a id="requirements"></a>
## Prérequis

- Python 3.14
- Git, pour cloner le dépôt
- Un serveur de modèle local en fonctionnement ou une clé d'API d'un fournisseur hébergé
- FFmpeg dans le `PATH`, pour la conversion vidéo et audio

<a id="windows-11"></a>
## Windows 11

```powershell
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python -m venv venv
.\venv\Scripts\activate
python -m pip install -r requirements.txt
.\run.bat
```

<a id="linux"></a>
## Linux

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

<a id="macos"></a>
## macOS

```bash
git clone https://github.com/CosmicLaca/CairnMark.git
cd CairnMark
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
./run.sh
```

En l'absence de `python3`, Python 3.14 est disponible depuis python.org ou via Homebrew (`brew install python@3.14`).

<a id="running"></a>
## Exécution

L'application est accessible à l'adresse [http://127.0.0.1:5000](http://127.0.0.1:5000). Le terminal du lanceur reste ouvert tant que CairnMark fonctionne. **Ctrl+C** l'arrête.

La variable d'environnement `PORT` permet de définir un autre port :

```powershell
$env:PORT = "5050"
.\run.bat
```

```bash
PORT=5050 ./run.sh
```

CairnMark n'écoute que sur `127.0.0.1`. Il s'agit d'une application locale à utilisateur unique, et non d'un service hébergé ou multi-utilisateurs.

<a id="first-session"></a>
## Première session

1. Un fournisseur est configuré et activé sur **Setup models**.
2. Un modèle activé est sélectionné sur **Home** et un message de test est envoyé.
3. Un petit fichier JSON de benchmark est créé.
4. Le fichier est prévisualisé sur **Run benchmark**.
5. Après vérification du contenu, le fichier est exécuté sur un modèle activé.

<a id="local-data"></a>
## Données locales

| Emplacement | Contenu |
| --- | --- |
| `instance/cairnmark.db` | Configuration des fournisseurs, métadonnées des benchmarks, catégories et configuration du chat |
| `instance/chathistory.db` | Historique actif, conversations enregistrées et prompts système enregistrés |
| `instance/parameters.db` | Paramètres de génération locale mis en cache |
| `instance/tools.db` | Interrupteurs MCP, réglages, mots de passe chiffrés et définitions mises en cache |
| `.secret/` | Clé de chiffrement des identifiants des fournisseurs et des MCP |
| `Benchmark-prompts/` | Fichiers JSON de benchmark et journaux facultatifs |
| `System-prompts/` | Prompts modifiables de génération, d'exécution, d'évaluation et de compaction |
| `Exported-chat/` | Exports de conversations prêts à être importés |
| `services/mcp.json` | Déclarations MCP personnalisées privées |

Une sauvegarde complète copie `instance/`, `.secret/`, `Benchmark-prompts/`, `System-prompts/`, `Exported-chat/` et `services/mcp.json` ensemble, CairnMark à l'arrêt. Ces éléments peuvent contenir des identifiants, des prompts privés, des pièces jointes et des réponses de modèles, et ne sont pas adaptés à une publication.

---

> Configuration universelle locale de llama.cpp : (https://github.com/CosmicLaca/local_llama) 

---

<a id="troubleshooting"></a>
## Dépannage

| Problème | Cause et solution |
| --- | --- |
| Le port 5000 est occupé | Un autre processus utilise le port. L'arrêter, ou définir un autre `PORT` avant le lancement, résout le conflit. |
| Un fichier de benchmark est introuvable | Le fichier doit être un `.json` valide et se trouver directement dans `Benchmark-prompts/`. |
| Des journaux de diagnostic supplémentaires sont nécessaires | Le démarrage avec `CAIRNMARK_LOG_LEVEL=DEBUG` augmente le niveau de détail des journaux. Les clés des fournisseurs et le contenu des requêtes sont exclus des journaux de l'application. |

<a id="development"></a>
## Développement

`--dev` affiche des pages d'espace réservé réservées au développement :

```powershell
.\venv\Scripts\python.exe app.py --dev
```

La suite de tests automatisée :

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

```bash
venv/bin/python -m pytest -q
```

Les tests utilisent des bases de données temporaires isolées et des fournisseurs simulés. Aucun service llama.cpp, vLLM, MCP ou d'API hébergée en production n'est requis.