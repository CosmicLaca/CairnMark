# Exemple d'outil MCP personnalisé : Time

---

| <a href="../mcp-tools-examples-3.md"><img src="../../static/icons/flags/us.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/mcp-tools-examples-3.md"><img src="../../static/icons/flags/de.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <img src="../../static/icons/flags/ch.svg" alt="Schweiz" title="Schweiz" height="30"> | <img src="../../static/icons/flags/at.svg" alt="Österreich" title="Österreich" height="30"> | <a href="./mcp-tools-examples-3.md"><img src="../../static/icons/flags/fr.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/it.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/mcp-tools-examples-3.md"><img src="../../static/icons/flags/es.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/mcp-tools-examples-3.md"><img src="../../static/icons/flags/pt.svg" alt="Português" title="Português" height="30"></a> | <img src="../../static/icons/flags/nl.svg" alt="Nederlands" title="Nederlands" height="30"> | <img src="../../static/icons/flags/be.svg" alt="Belgium" title="Belgium" height="30"> | <img src="../../static/icons/flags/fi.svg" alt="Suomi" title="Suomi" height="30"> | <img src="../../static/icons/flags/dk.svg" alt="Dansk" title="Dansk" height="30"> | <img src="../../static/icons/flags/no.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/se.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/lt.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/gr.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/mcp-tools-examples-3.md"><img src="../../static/icons/flags/hu.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> | <sub>DEU</sub> | <sub>GSW</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Le serveur MCP officiel [Time](https://github.com/modelcontextprotocol/servers/tree/main/src/time) est installé et configuré directement dans CairnMark. Il renvoie l'heure actuelle dans un fuseau horaire IANA et convertit une heure entre deux fuseaux horaires IANA. Il ne nécessite aucune clé d'API ni aucun compte externe. Ses deux outils ajoutent un coût d'invite réduit.

Il s'agit d'un service CairnMark **Custom** (personnalisé) et il n'est pas ajouté à OpenCode ni à llama.cpp. Le cache uv et le fichier privé `services/mcp.json` sont des données locales. Un clonage récent du dépôt suppose qu'ils sont recréés.

---

<a id="1-prepare-cairnmark"></a>
## 1. Préparer CairnMark

L'installation normale de CairnMark vient d'abord. PowerShell est ouvert à la racine du dépôt, et le chemin absolu du projet est conservé pour les commandes suivantes :

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

Le service est ajouté au moyen de **Add new custom MCP service**, sous l'icône d'outil située sous le champ de saisie du chat, sur **Home**. Une fois le service accepté :

1. Son interrupteur parent Custom est activé.
2. Le service est déplié, puis `get_current_time` et `convert_time` sont activés.
3. **Save** dans les réglages MCP enregistre la configuration.
4. Un clic droit sur l'icône d'outil active l'utilisation globale des outils, suivie d'un enregistrement.

**Command** accepte un chemin absolu d'exécutable et **Args** un tableau JSON valide.

---

<a id="2-install-python-and-uv"></a>
## 2. Installer Python et uv

Le serveur Time utilise Python et l'exécuteur `uvx` fourni par uv. Vérification des installations actuelles :

```powershell
py --version
uv --version
uvx --version
```

uv ou uvx absent est installé avec le Windows Package Manager :

```powershell
winget install --id=astral-sh.uv -e
```

PowerShell est fermé puis rouvert après l'installation, la racine du dépôt est rouverte et `$ProjectRoot` est recréé. Chemin absolu de l'exécuteur :

```powershell
$Uvx = (Get-Command uvx).Source
$Uvx
```

---

<a id="3-prepare-the-application-local-time-server"></a>
## 3. Préparer le serveur Time local à l'application

Le cache local de paquets est créé sous `mcp_tools/time` et le serveur est pré-téléchargé :

```powershell
$TimeCache = Join-Path $ProjectRoot "mcp_tools\time\cache"
New-Item -ItemType Directory -Path $TimeCache -Force | Out-Null

& $Uvx --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

La dernière commande démarre le serveur MCP stdio et attend un client. `Ctrl+C` l'arrête une fois le téléchargement terminé et le serveur démarré. L'installation mise en cache est conservée.

Valeur JSON sur une seule ligne pour le champ **Args** de CairnMark :

```powershell
ConvertTo-Json -InputObject @(
    "--offline",
    "--isolated",
    "--cache-dir",
    $TimeCache,
    "mcp-server-time"
) -Compress
```

La ligne de sortie complète, crochets d'ouverture et de fermeture compris, est copiée. Le formulaire n'accepte qu'un tableau JSON de chaînes, de sorte que `$TimeArgs`, `$TimeCache` et d'autres noms de variables PowerShell ne constituent pas des entrées valides.

Pour une installation de CairnMark située dans `E:\!Works\AI\!Applications\ClairnMark`, **Args** contient :

```json
["--offline","--isolated","--cache-dir","E:/!Works/AI/!Applications/ClairnMark/mcp_tools/time/cache","mcp-server-time"]
```

L'exemple utilise des barres obliques, ce qui évite l'échappement JSON des barres obliques inverses Windows. La sortie PowerShell générée peut contenir des barres obliques inverses échappées, ce qui est également valide en JSON.

Le serveur n'est pas installé dans l'environnement virtuel principal de CairnMark. Le paquet et l'environnement restent dans `mcp_tools/time/cache`.

---

<a id="4-add-the-custom-service"></a>
## 4. Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `Time` |
| Timeout (ms) | `30000` |
| Command | Valeur affichée sous le nom `$Uvx` |
| Args | JSON sur une seule ligne, complet, affiché par la commande de la section 3 |

Endpoint, nom d'utilisateur et mot de passe restent vides. L'argument `--offline` fait utiliser le cache local à l'application lors des lancements normaux et évite la vérification sur PyPI.

`--local-timezone` ne fait pas partie de **Args**. Une fois le nom `Time` saisi, la liste déroulante **Local IANA timezone** apparaît sous les champs de connexion. Sa valeur par défaut est `Europe/Budapest`. CairnMark ajoute l'option et la valeur enregistrées au démarrage du serveur, de manière équivalente à `--local-timezone=Europe/Budapest`. La valeur est un nom de fuseau horaire IANA tel que `Europe/Budapest`, `America/New_York` ou `Asia/Tokyo`, et non une abréviation telle que `CET` ou `EST`.

Le fuseau horaire local définit la signification d'un « maintenant » non qualifié. `get_current_time` accepte toujours n'importe quel fuseau horaire IANA valide dans une requête.

---

<a id="5-test-prompts"></a>
## 5. Invites de test

Test de l'heure actuelle :

> Get the current time in `Europe/Budapest` and `America/New_York`. Show both ISO timestamps,
> their UTC offsets, whether daylight saving time is active, and list the exact
> tools you called.
> 
> <img src="../tools/tool-time-01.jpg" width="90%" alt="CairnMark chat workspace">

Test de conversion :

> Convert 09:30 from `Europe/Budapest` to `America/New_York`. Report the source time, converted time, and time
> difference. List the exact tool called.
> 
> <img src="../tools/tool-time-02.jpg" width="90%" alt="CairnMark chat workspace">

Test du fuseau horaire local :

> What time is it now in the configured local
> timezone? State the timezone name, ISO timestamp, UTC offset, and whether
> daylight saving time is active.
> 
> <img src="../tools/tool-time-03.jpg" width="90%" alt="CairnMark chat workspace">

Lorsque **Local IANA timezone** est modifié en `America/New_York` et que le service est enregistré, le test du fuseau horaire local renvoie le nouveau fuseau horaire. Le champ **Args** de base reste inchangé.

---

<a id="6-troubleshooting"></a>
## 6. Dépannage

| Problème | Cause et correction |
| --- | --- |
| `spawn ... ENOENT` | **Command** n'est pas le chemin absolu affiché sous le nom `$Uvx`. |
| **Args must be a JSON array of strings** | Le champ contient une variable PowerShell, une commande, un chemin brut ou un JSON malformé. Le tableau complet sur une seule ligne de la section 3 est collé, et chaque élément utilise des guillemets doubles. |
| Erreur uv hors ligne | Le cache est incomplet. `--offline` est temporairement retiré, le service est démarré une fois avec succès, puis l'argument est rétabli. La valeur **Args** en ligne temporaire commence par `"--isolated"`. |
| Erreur de fuseau horaire | La valeur de configuration n'est pas un nom de fuseau horaire IANA valide. Des noms tels que `Europe/Budapest` sont valides, les noms d'affichage et les abréviations ne le sont pas. |
| Différence horaire inattendue | Les décalages de fuseaux horaires varient selon les règles d'heure d'été. C'est le résultat de l'outil qui fait foi, et non un écart fixe entre deux lieux. |

---

<a id="7-updating-the-local-installation"></a>
## 7. Mise à jour de l'installation locale

Le cache est actualisé en relançant la commande en ligne avec `--refresh`, suivie de `Ctrl+C` après le démarrage :

```powershell
& $Uvx --refresh --isolated --cache-dir $TimeCache "mcp-server-time" --local-timezone=Europe/Budapest
```

Après une mise à jour, **Refresh** dans les réglages MCP recharge la liste des outils. Les outils nouvellement ajoutés ou renommés sont examinés avant d'être activés.

Pour les interrupteurs globaux, les limites d'exécution, l'état des services, le comportement d'actualisation et le dépannage général, consulter **[MCP tool handling](./mcp-tools.md)**. Les exemples Wikipedia et Yahoo Finance figurent dans **[Custom MCP tool examples 2](./mcp-tools-examples-2.md)**.