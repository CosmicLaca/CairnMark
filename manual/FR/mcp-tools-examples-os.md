# Exemples d’outils MCP personnalisés : diagnostics du système d’exploitation Windows

---

| <a href="../mcp-tools-examples-os.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-os.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="./mcp-tools-examples-os.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-os.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-os.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/mcp-tools-examples-os.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/mcp-tools-examples-os.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/mcp-tools-examples-os.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-os.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Deux serveurs MCP de diagnostics Windows en lecture seule sont installés et configurés directement dans CairnMark :

- **mcp-os-doctor :** journaux d’événements Windows, services, processus, historique de démarrage, informations GPU/DirectX et surveillance facultative des capteurs matériels
- **windows-mcp-server :** informations sur le système, le temps de fonctionnement, les lecteurs, la mémoire, le CPU, le GPU, le réseau et les principaux processus

Les deux sont des services **Custom** de CairnMark et ne sont pas ajoutés à OpenCode ni à llama.cpp. Les fichiers installés et les déclarations privées de `services/mcp.json` sont des données locales. Un clone récent du dépôt nécessite leur recréation.

> **Sécurité et périmètre :** Les deux outils sont destinés à des diagnostics locaux en lecture seule. CairnMark et les serveurs MCP ne doivent pas être exposés sur des interfaces non fiables. La source et la licence de chaque outil sont examinées avant son activation.

> **Note de licence :** Les deux projets amont fournissent actuellement un fichier de licence GPL-3.0. CairnMark privilégie les dépendances permissives ; la licence GPL-3.0 doit donc être confirmée comme acceptable pour l’usage prévu avant que les outils restent dans une installation locale. Le README de `windows-mcp-server` contient aussi un texte de mention MIT, mais son `LICENSE.md` est GPL-3.0. Le projet est traité comme GPL-3.0, sauf clarification contraire de l’auteur amont.

---

## 1. Préparer CairnMark

L’installation normale de CairnMark est effectuée en premier. PowerShell est ouvert à la racine du dépôt, et le chemin absolu du projet est conservé :

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Chaque service est ajouté via **Add new custom MCP service**, sous l’icône de l’outil située sous le champ de saisie du chat dans **Home**, ou via la configuration manuelle équivalente. Une fois le service accepté :

1. Son commutateur parent Custom est activé.
2. Le service est développé et les sous-outils requis sont activés.
3. **Save** dans les paramètres MCP enregistre la configuration.
4. Un clic droit sur l’icône de l’outil active l’utilisation globale de l’outil, puis un enregistrement est effectué.
5. **Refresh** ne s’applique qu’après l’installation d’une version qui modifie la liste des outils.

Les chemins de l’exécutable et du script sont absolus, et **Args** est un tableau JSON valide.

---

## 2. mcp-os-doctor

### Fonctionnalités et source

<a id="features-and-source"></a>
[mcp-os-doctor](https://github.com/brenordv/mcp-os-doctor) est un serveur MCP .NET en lecture seule pour les diagnostics Windows. Il expose ces outils :

| Outil | Objectif |
| --- | --- |
| `get_capabilities` | Indique les outils disponibles, la plateforme, l’état d’élévation et les indications de paramètres |
| `query_system_log` | Recherche des entrées du journal d’événements Windows par heure, gravité, source et mots-clés |
| `list_log_sources` | Liste les sources de journal d’événements disponibles |
| `get_service_status` | Interroge les services Windows par nom, modèle ou état |
| `list_top_processes` | Liste les principaux processus par utilisation du CPU ou de la mémoire |
| `get_system_info` | Renvoie des informations d’instantané du matériel et du système d’exploitation |
| `get_boot_history` | Indique les événements de démarrage, d’arrêt, de plantage et de veille/réveil |
| `get_gpu_info` | Indique les informations GPU NVIDIA via `nvidia-smi` lorsqu’elles sont disponibles |
| `get_directx_info` | Indique les informations DirectX/affichage/son via `dxdiag` lorsqu’elles sont disponibles |
| `start_sensor_monitoring` | Démarre l’interrogation en arrière-plan des capteurs matériels |
| `stop_sensor_monitoring` | Arrête la surveillance des capteurs. Les données collectées restent disponibles |
| `get_sensor_data` | Récupère les statistiques de capteurs collectées |

Dépendances facultatives : `nvidia-smi` pour les détails GPU, `dxdiag` pour les détails DirectX et des privilèges d’administrateur pour une couverture complète des capteurs et des journaux d’événements. Le serveur est réservé à Windows et fonctionne via stdio.

### Installer le binaire de version publiée

La version officielle Windows x64 est téléchargée puis extraite dans le dossier MCP de l’application :

```powershell
$OsDoctorRoot = Join-Path $ProjectRoot "mcp_tools\mcp-os-doctor"
New-Item -ItemType Directory -Path $OsDoctorRoot -Force | Out-Null

$ZipPath = Join-Path $OsDoctorRoot "McpOsDoctor-v1.0.0-win-x64.zip"
Invoke-WebRequest `
  -Uri "https://github.com/brenordv/mcp-os-doctor/releases/download/v1.0.0/McpOsDoctor-v1.0.0-win-x64.zip" `
  -OutFile $ZipPath

Expand-Archive -Path $ZipPath -DestinationPath $OsDoctorRoot -Force
Remove-Item $ZipPath

$OsDoctorCommand = (Resolve-Path (Join-Path $OsDoctorRoot "McpOsDoctor.Server.exe")).Path
$OsDoctorCommand
Test-Path $OsDoctorCommand
```

Le contrôle final renvoie `True`. La version autonome précompilée ne nécessite aucun SDK .NET. Le serveur ne comporte aucun champ de formulaire de configuration.

### Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `mcp-os-doctor` |
| Timeout (ms) | `30000` |
| Command | Valeur affichée sous `$OsDoctorCommand` |
| Args | `[]` |

Endpoint, username et password restent vides.

Déclaration équivalente dans `services/mcp.json` :

```json
"mcp-os-doctor": {
  "type": "local",
  "command": "[path to ClairnMark]\\mcp_tools\\mcp-os-doctor\\McpOsDoctor.Server.exe",
  "args": [],
  "timeout_ms": 30000
}
```

### Invite de test de mcp-os-doctor

> What diagnostic capabilities does the OS doctor MCP have available right now?
> Call `get_capabilities` and summarize the platform, elevation status, and the
> tools I can use.
> 
> <img src="../tools/tool-osdoctor-01.jpg" width="90%" alt="Os Doctor MCP">

> Show me a quick system health snapshot: operating system, hostname, uptime,
> top 5 processes by memory, and any recent Critical or Error system log
> entries from the last 24 hours. List every tool you called.

> Check the Windows Update service and the Windows Time service. Report whether
> they are running, their startup type if available, and any recent related log
> entries.

> Has my computer had unexpected shutdowns, crashes, or recent boot problems?
> Inspect boot history and relevant system event logs, then summarize the
> findings with timestamps.

> If an NVIDIA GPU is present, report GPU model, driver, VRAM usage,
> temperature, and utilization. If not present, report that clearly. Also
> summarize DirectX/display adapter information if available.
> 
> <img src="../tools/tool-osdoctor-02.jpg" width="90%" alt="Os Doctor MCP">

### Dépannage de mcp-os-doctor

| Problème | Cause et correction |
| --- | --- |
| Le service est hors ligne | **Command** doit être le chemin absolu de `McpOsDoctor.Server.exe`. |
| Les sources du journal d’événements ou les données de capteur sont incomplètes | Certaines sources et l’ensemble des données de capteur nécessitent des privilèges d’administrateur. Le serveur est exécuté avec élévation, par exemple via `gsudo`, et la commande Custom est mise à jour en conséquence. |
| `get_gpu_info` ou `get_directx_info` ne renvoie rien | `get_gpu_info` dépend de `nvidia-smi` et `get_directx_info` de `dxdiag`. Les systèmes dépourvus de ces composants les signalent comme absents. |
| Les données de capteur persistent après un redémarrage | La surveillance des capteurs conserve un état pendant l’exécution du serveur. Le serveur stocke les données collectées sous `%TEMP%/mcp-os-doctor/`. |
| La liste des outils a changé après une mise à niveau | **Refresh** dans les paramètres MCP la recharge. |

---

## 3. windows-mcp-server

### Fonctionnalités et source

<a id="features-and-source-1"></a>
[windows-mcp-server](https://github.com/carlosedp/windows-mcp-server) est un petit serveur MCP Python qui expose des outils d’information système Windows :

| Outil | Objectif |
| --- | --- |
| `Windows-system-info` | Système d’exploitation, version, édition, architecture, nom d’hôte |
| `Windows-last-boot-time` | Horodatage du dernier démarrage |
| `Windows-uptime` | Temps de fonctionnement depuis le dernier démarrage |
| `Windows-drives` | Lettres de lecteur disponibles |
| `Windows-drive-status` | Espace utilisé/libre pour un lecteur |
| `Windows-drives-status-simple` | Espace utilisé/libre pour des lecteurs séparés par des virgules |
| `Windows-memory-info` | RAM totale, disponible et utilisée |
| `Windows-network-info` | Adresses IPv4 par interface |
| `Windows-cpu-info` | Modèle de CPU, nombre logique, fréquence |
| `Windows-gpu-info` | Noms de GPU et versions de pilote |
| `Windows-top-processes-by-memory` | Principaux processus par utilisation de la mémoire |
| `Windows-top-processes-by-cpu` | Principaux processus par utilisation du CPU |

Le serveur est léger et fournit des instantanés rapides de la machine. Il ne fournit ni journaux d’événements, ni interrogations de l’état des services, ni historique des démarrages/plantages, ni surveillance des capteurs. Ces fonctions relèvent de mcp-os-doctor.

### Installer la source

La source est clonée ou copiée dans le dossier MCP de l’application :

```powershell
$WindowsMcpRoot = Join-Path $ProjectRoot "mcp_tools\windows-mcp-server"
if (-not (Test-Path $WindowsMcpRoot)) {
  git clone --depth 1 https://github.com/carlosedp/windows-mcp-server.git $WindowsMcpRoot
}
```

Le projet nécessite Python 3.13 ou une version plus récente. `uv` résout ses dépendances lors de la première exécution, ce qui constitue le moyen le plus simple de l’exécuter depuis CairnMark.

Vérification de uv :

```powershell
$Uv = (Get-Command uv).Source
$Uv
```

Si `uv` est absent, il est installé comme suit, puis PowerShell est redémarré :

```powershell
winget install --id=astral-sh.uv -e
```

> Le premier démarrage peut télécharger des packages Python. Un environnement sans accès à Internet nécessite que les dépendances soient préinstallées dans l’environnement du projet avant l’ajout du service.

Le serveur ne comporte aucun champ de formulaire de configuration.

### Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `windows-mcp-server` |
| Timeout (ms) | `60000` |
| Command | Valeur affichée sous `$Uv` (par exemple `C:\Users\<you>\.local\bin\uv.exe`) |
| Args | Tableau JSON : `["--directory","[path to ClairnMark]\\mcp_tools\\windows-mcp-server","run","mcp","run","main.py"]` |

Endpoint, username et password restent vides.

Déclaration équivalente dans `services/mcp.json` :

```json
"windows-mcp-server": {
  "type": "local",
  "command": "C:\\Users\\Primere\\.local\\bin\\uv.exe",
  "args": [
    "--directory",
    "[path to ClairnMark]\\mcp_tools\\windows-mcp-server",
    "run",
    "mcp",
    "run",
    "main.py"
  ],
  "timeout_ms": 60000
}
```

Command et directory utilisent les chemins absolus locaux.

### Invite de test de windows-mcp-server

> Give me a compact Windows system snapshot: OS version, hostname, uptime, CPU, GPU,
> total/used RAM, and all drive letters. List the exact MCP tools you called.
> 
> <img src="../tools/tool-wmcp-01.jpg" width="90%" alt="Windows MCP">

> Check drive C: free space, memory usage, and the top 5 processes by memory.
> Present the result as a short Markdown report.

> Which interfaces have IPv4 addresses on this machine, and what are the top 3
> CPU-consuming processes right now? If a tool returns structured data, summarize
> it clearly.

> Show GPU information and drive status for all drives reported by the drives
> tool. If any drive cannot be queried, report it without guessing.
> 
> <img src="../tools/tool-wmcp-02.jpg" width="90%" alt="Windows MCP">

### Dépannage de windows-mcp-server

| Problème | Cause et correction |
| --- | --- |
| État `ENOENT` ou hors ligne | **Command** n’est pas le chemin absolu de `uv.exe`, ou le chemin `--directory` est incorrect. |
| Premier démarrage lent | `uv` résout les dépendances lors de la première exécution. Le timeout est augmenté à `120000` ms. |
| Échec du téléchargement d’une dépendance | La commande est exécutée manuellement dans PowerShell pour afficher l’erreur complète, avec `Ctrl+C` après son démarrage. Voir la commande ci-dessous. |
| Exposition d’informations système | Le serveur signale des informations système locales et n’est pas exposé à des clients non fiables. |
| Les noms des outils ont changé après une mise à jour | **Refresh** dans les paramètres MCP les recharge. Seuls les sous-outils nécessaires sont de nouveau activés. |

```powershell
uv --directory "$ProjectRoot\mcp_tools\windows-mcp-server" run mcp run main.py
```

---

## 4. Choisir entre les deux outils

| Besoin | mcp-os-doctor | windows-mcp-server |
| --- | --- | --- |
| Instantané rapide du système/lecteur/mémoire/CPU | Oui | Oui |
| Interrogations du journal d’événements Windows | Oui | Non |
| État des services Windows | Oui | Non |
| Historique de démarrage/arrêt/plantage | Oui | Non |
| Diagnostics GPU/DirectX | Oui (dépend de nvidia-smi/dxdiag) | Noms de GPU/pilotes uniquement |
| Surveillance des capteurs matériels | Oui | Non |
| Déploiement Python/uv simple | Non (binaire .NET) | Oui |
| Le plus adapté au dépannage approfondi | Oui | Instantané de base uniquement |

Pour un chat normal, seul l’outil nécessaire est activé. Les deux sont activés lors d’une comparaison de couverture ou lorsqu’un instantané rapide et des diagnostics Windows approfondis sont souhaités ensemble.

---

## 5. Exemples de test pour les deux outils

Les tests s’appliquent après l’activation des deux services Custom et la sélection de leurs sous-outils requis. Chaque invite demande au modèle d’indiquer les outils exacts qu’il a appelés.

### A. Comparaison des capacités et de l’instantané

> Use both `mcp-os-doctor` and `windows-mcp-server` to produce a Windows
> diagnostics snapshot. From mcp-os-doctor, call `get_capabilities` and
> `get_system_info`. From windows-mcp-server, call `Windows-system-info`,
> `Windows-uptime`, `Windows-memory-info`, and `Windows-cpu-info`. Compare the
> overlapping fields, label which service provided each value, and list every
> tool called.

**Résultat attendu :** le modèle sépare les appels `custom::mcp-os-doctor::*` et `custom::windows-mcp-server::*`, signale les faits système communs et note les différences de format ou de détail.

### B. Vérification des processus et de la pression sur les ressources

> I want to know what is using system resources right now. Use mcp-os-doctor to
> list top processes by memory and CPU. Use windows-mcp-server to get memory
> info and top processes by CPU. Summarize the top offenders, include PIDs where
> available, and state which tool produced each list.

**Résultat attendu :** deux instantanés de processus indépendants avec une attribution claire. De petites différences sont normales, car l’échantillonnage du CPU dépend du moment.

### C. Dépannage Windows approfondi (axé sur mcp-os-doctor)

> Diagnose possible recent Windows instability. Use mcp-os-doctor to inspect
> boot history, query recent Critical/Error system events, check the status of
> Windows Update and Event Log services, and summarize anything that looks
> abnormal. Do not make destructive recommendations.

**Résultat attendu :** appels d’outils mcp-os-doctor uniquement, avec horodatages, états de service et preuves issues des journaux. Le modèle évite de faire des suppressions lorsqu’une source de journal ou une autorisation n’est pas disponible.

### D. Inventaire local rapide (axé sur windows-mcp-server)

> Create a short local machine inventory. Use windows-mcp-server to report OS,
> hostname, uptime, drives and C: free space, network IPv4 addresses, GPU info,
> and top 5 memory-consuming processes. Format it as Markdown.

**Résultat attendu :** appels d’outils windows-mcp-server uniquement, avec un rapport compact des détails de lecteur, de mémoire, de réseau et de processus.

### E. Test négatif/cas limite sûr

> Check GPU temperature and sensor readings. If the required tools or
> privileges are unavailable, explain what is missing and do not fabricate
> values.

**Résultat attendu :** mcp-os-doctor signale clairement les dépendances indisponibles (`nvidia-smi`, élévation, prise en charge des capteurs). windows-mcp-server n’est pas utilisé pour inventer des relevés de capteur.

---

Pour le comportement MCP global, voir **[Gestion des outils MCP](./mcp-tools.md)**.