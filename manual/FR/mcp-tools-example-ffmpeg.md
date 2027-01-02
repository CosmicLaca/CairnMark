# Exemple d'outil MCP personnalisé : ffmpeg-mcp

---

| <a href="../mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="./mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-example-ffmpeg.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

[ffmpeg-mcp](https://github.com/video-creator/ffmpeg-mcp) est installé et configuré en tant que service MCP **Custom** de CairnMark. Il expose des opérations FFmpeg locales sous forme d'outils MCP. Un modèle de chat capable peut alors rechercher, inspecter, découper, concaténer, redimensionner, superposer, lire et extraire des images de fichiers multimédias locaux.

Le service est ajouté uniquement à CairnMark, ni à OpenCode ni à llama.cpp. Le paquet installé, l'environnement virtuel local et la déclaration privée `services/mcp.json` constituent des données locales. Un clonage récent du dépôt nécessite leur recréation.

> **Sécurité et périmètre :** ffmpeg-mcp lit et écrit des fichiers multimédias locaux et appelle des binaires FFmpeg/FFplay locaux. Seuls les sous-outils nécessaires doivent être activés, avec des invites fiables. CairnMark et le serveur MCP ne doivent pas être exposés sur des interfaces non fiables.

> **Note de licence :** ffmpeg-mcp est sous licence MIT en amont, ce qui est compatible avec la politique de dépendances à licences permissives de CairnMark.

---

## 1. Prérequis

### FFmpeg / FFplay

ffmpeg-mcp nécessite `ffmpeg` et `ffplay` dans le `PATH`. Vérification sous PowerShell :

```powershell
ffmpeg -version
ffplay -version
```

Une installation manquante se résout en installant FFmpeg (la version complète inclut `ffplay`), puis en rouvrant PowerShell. Sous Windows, les options courantes sont winget, Chocolatey, ou une version statique manuelle placée dans le `PATH`.

### uv et Python

Le projet amont utilise `uv` et déclare `requires-python >=3.10`. Sous Windows, un interpréteur Python 3.13 stable est preferred pour la première installation. Les interpréteurs en version de développement (par exemple Python 3.15) peuvent échouer à compiler des dépendances telles que `pydantic-core`.

Vérification de uv :

```powershell
uv --version
$Uv = (Get-Command uv).Source
$Uv
```

Installation d'un `uv` manquant :

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell est fermé puis rouvert après l'installation.

---

## 2. Installer ffmpeg-mcp dans le dossier de l'application

PowerShell est ouvert à la racine du dépôt CairnMark :

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

La source est clonée dans le dossier MCP de l'application :

```powershell
$FfmpegMcpRoot = Join-Path $ProjectRoot "mcp_tools\ffmpeg-mcp"
if (-not (Test-Path $FfmpegMcpRoot)) {
  git clone --depth 1 https://github.com/video-creator/ffmpeg-mcp.git $FfmpegMcpRoot
}
```

Un préchauffage facultatif crée un `.venv` local, installe les dépendances et évite un délai d'expiration lors de la première sonde :

```powershell
& $Uv --directory $FfmpegMcpRoot run --python 3.13 ffmpeg-mcp
```

La commande démarre un serveur MCP stdio qui attend un client. `Ctrl+C` l'arrête après son démarrage, en l'absence d'erreurs de dépendances.

> Sans `--python 3.13`, uv peut choisir un interpréteur plus récent installé. Lorsque la compilation des dépendances échoue, `--python 3.13` ou un autre interpréteur Python 3.10–3.13 compatible y remédie.

---

## 3. Schéma de configuration

ffmpeg-mcp ne comporte aucun champ de formulaire de configuration CairnMark. Il utilise les binaires FFmpeg locaux présents dans le `PATH`.

---

## 4. Ajouter le service Custom

L'icône de l'outil sous le champ de saisie du chat, sur **Home**, ouvre les paramètres MCP, où le service MCP Custom est ajouté manuellement.

| Champ | Valeur |
| --- | --- |
| Name | `ffmpeg-mcp` |
| Timeout (ms) | `60000` (`120000` pour la première exécution sans préchauffage) |
| Command | Valeur affichée comme `$Uv` (par exemple `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | Tableau JSON : `["--directory","[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp","run","--python","3.13","ffmpeg-mcp"]` |

Le point d'extrémité, le nom d'utilisateur et le mot de passe restent vides.

Déclaration équivalente dans `services/mcp.json` :

```json
"ffmpeg-mcp": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\ffmpeg-mcp",
    "run",
    "--python",
    "3.13",
    "ffmpeg-mcp"
  ],
  "timeout_ms": 60000
}
```

La commande et le répertoire utilisent des chemins absolus locaux. Un Python compatible dédié peut remplacer `3.13` par le chemin absolu de son interpréteur.

Après l'enregistrement :

1. L'interrupteur parent `ffmpeg-mcp` Custom est activé.
2. Le service est développé et seuls les sous-outils nécessaires sont activés.
3. **Save** dans les paramètres MCP enregistre la configuration.
4. Un clic droit sur l'icône de l'outil active l'utilisation globale de l'outil, suivie d'un enregistrement.
5. **Refresh** ne s'applique qu'après une mise à niveau de ffmpeg-mcp modifiant des noms d'outils ou des schémas.

---

## 5. Outils disponibles

ffmpeg-mcp en amont expose actuellement les outils suivants :

| Outil | Fonction |
| --- | --- |
| `find_video_path` | Recherche récursivement un fichier vidéo dans un répertoire, par nom complet ou partiel |
| `get_video_info` | Renvoie les métadonnées vidéo telles que la durée, les fps, le codec, la largeur et la hauteur |
| `clip_video` | Découpe une vidéo par heure de début/fin ou par durée |
| `concat_videos` | Concatène des vidéos. Utilise le mode rapide lorsque les formats sont compatibles |
| `play_video` | Lit une vidéo/l'audio via `ffplay` |
| `overlay_video` | Superpose une vidéo sur une autre avec position/décalage |
| `scale_video` | Redimensionne une vidéo. `-2` préserve les proportions |
| `extract_frames_from_video` | Extrait des images au format PNG/JPG/WEBP à un intervalle choisi |

> Le README amont mentionne la prise en charge de macOS. Sous Windows, les outils peuvent fonctionner lorsque `ffmpeg`/`ffplay` sont installés et accessibles. Le comportement doit être vérifié dans l'environnement cible avant toute utilisation dans des flux de travail importants.

---

## 6. Exemples de test

Les tests s'appliquent une fois le service accessible et les sous-outils nécessaires activés. Chaque invite demande au modèle de nommer les outils exacts qu'il a appelés.

### A. Rechercher et inspecter une vidéo

> Find a video named `sample.mp4` under `D:\Media` (or my chosen folder), then
> inspect it and report duration, resolution, fps, and codec. List the exact MCP
> tools you called.
> 
> <img src="../tools/tool-ffmpeg.jpg" width="90%" alt="Os Doctor MCP">

**Résultat attendu :** `find_video_path` suivi de `get_video_info`, avec un chemin clair et un résumé des métadonnées. En présence de plusieurs fichiers correspondants, le modèle indique celui qu'il a sélectionné.

### B. Découper un segment

> Use ffmpeg-mcp to clip `D:\Media\input.mp4` from 00:00:10 to 00:00:25 and
> return the output file path. Tell me which tool you used and the parameters
> you passed.

**Résultat attendu :** un appel de `clip_video` avec début/fin ou durée. Le chemin de sortie est indiqué exactement.

### C. Extraire des images

> Extract one frame per second from `D:\Media\input.mp4` into
> `D:\Media\frames`, as JPG, maximum 10 frames. Report the output folder and the
> tool call details.

**Résultat attendu :** `extract_frames_from_video` avec `fps=1`, `format=1` (JPG), `total_frames=10`. Le dossier de sortie existe après l'exécution.

### D. Redimensionner et concaténer

> Scale `D:\Media\a.mp4` to width 1280 while preserving aspect ratio, then
> concatenate the scaled output with `D:\Media\b.mp4` into
> `D:\Media\joined.mp4`. List each tool call in order.

**Résultat attendu :** `scale_video` suivi de `concat_videos`. Lorsque les entrées sont incompatibles pour une concaténation rapide, le modèle signale le résultat ou l'erreur de l'outil sans faire de supposition.

### E. Test de cas limite en toute sécurité

> Try to play `D:\Media\missing-file.mp4` with ffmpeg-mcp. If it fails, report
> the error clearly and do not fabricate playback results.

**Résultat attendu :** une erreur d'outil claire ou un résultat « introuvable », sans sortie multimédia inventée.

---

## 7. Dépannage

| Problème | Cause et solution |
| --- | --- |
| `MCP service is not accessible` / délai d'expiration de la première sonde | Le préchauffage avec `uv --directory ... run --python 3.13 ffmpeg-mcp`, suivi de `Ctrl+C` après le démarrage, y remédie. Le délai d'expiration est porté à `120000` ms. |
| Échec de compilation des dépendances sous Python 3.15+ | Un interpréteur compatible, par exemple `--python 3.13`, est utilisé. Le `.venv` défectueux est supprimé avant une nouvelle tentative. |
| `ffmpeg` ou `ffplay` introuvable | Les deux binaires doivent se trouver dans le `PATH`. CairnMark est rouvert après une modification du PATH. |
| Fichier introuvable / sortie incorrecte | Les invites utilisent des chemins absolus. Le modèle doit avoir recherché dans le répertoire souhaité. |
| `play_video` n'ouvre aucune fenêtre ou échoue dans une session distante ou sans interface | FFplay nécessite une session locale prenant en charge une interface graphique. |
| La liste des outils a changé après une mise à niveau | **Refresh** dans les paramètres MCP met à jour la liste. |
| Invite du pare-feu | L'exécutable local `uv.exe`/Python est autorisé si nécessaire. Le serveur MCP lui-même fonctionne via stdio. uv a besoin d'un accès sortant uniquement pendant l'installation des dépendances. |

Pour le comportement global de MCP, voir **[Gestion des outils MCP](./mcp-tools.md)**.