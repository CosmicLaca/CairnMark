# Exemples d’outils MCP personnalisés

---

| <a href="../mcp-tools-examples.md"><img src="../../static/icons/flags/gbr.svg" alt="Anglais (États-Unis)" title="Anglais (États-Unis)" height="34"></a> | <a href="../DE/mcp-tools-examples.md"><img src="../../static/icons/flags/deu.svg" alt="Allemand" title="Allemand" height="30"></a> | <a href="./mcp-tools-examples.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/mcp-tools-examples.md"><img src="../../static/icons/flags/ita.svg" alt="Italien" title="Italien" height="30"></a> | <a href="../ES/mcp-tools-examples.md"><img src="../../static/icons/flags/esp.svg" alt="Espagnol" title="Espagnol" height="30"></a> | <a href="../PT/mcp-tools-examples.md"><img src="../../static/icons/flags/prt.svg" alt="Portugais" title="Portugais" height="30"></a> | <a href="../NL/mcp-tools-examples.md"><img src="../../static/icons/flags/nld.svg" alt="Néerlandais" title="Néerlandais" height="30"></a> | <a href="../FI/mcp-tools-examples.md"><img src="../../static/icons/flags/fin.svg" alt="Finnois" title="Finnois" height="30"></a> | <a href="../DA/mcp-tools-examples.md"><img src="../../static/icons/flags/dnk.svg" alt="Danois" title="Danois" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norvégien" title="Norvégien" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Suédois" title="Suédois" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lituanien" title="Lituanien" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Grec" title="Grec" height="30"> | <a href="../HU/mcp-tools-examples.md"><img src="../../static/icons/flags/hun.svg" alt="Hongrois" title="Hongrois" height="30"></a> |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <sub>ENG</sub> | <sub>DEU</sub> | <ins>**FRA**</ins> | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---

Ce guide configure quatre services MCP directement dans CairnMark :

- l’exemple Python de météo inclus
- l’exemple Python d’informations boursières inclus
- un serveur AntV Chart MCP installé localement
- un serveur LibreOffice MCP installé localement

Les quatre sont des services CairnMark **Custom**. Ils ne nécessitent aucune configuration MCP de llama.cpp, et aucun outil n’est configuré dans llama.cpp.

La base de données MCP, les interrupteurs enregistrés, les identifiants, les packages Node installés et le fichier privé `services/mcp.json` sont des données locales. Chaque installation ajoute les services via l’application et enregistre ses propres paramètres.

---

## 1. Préparer CairnMark

L’installation normale de CairnMark vient d’abord. Les commandes supposent un terminal PowerShell ouvert à la racine du dépôt :

```powershell
Set-Location "C:\path\to\CairnMark"
$ProjectRoot = (Get-Location).Path
```

L’environnement Python principal fournit déjà le package Python MCP utilisé par `weather_server.py` et `stock_server.py`. Ces deux exemples ne nécessitent pas d’environnements virtuels distincts.

**Add new custom MCP service** se trouve sous l’icône d’outil située sous la zone de saisie du chat, sur **Home**. Un service stdio local prend ces champs :

| Champ | Rôle |
| --- | --- |
| Name | Nom de service unique affiché dans CairnMark |
| Timeout (ms) | Durée maximale de démarrage, de découverte et d’appel |
| Command | Chemin absolu vers Python, Node.js ou un autre exécutable |
| Args (JSON array) | Tableau JSON contenant le script du serveur et les arguments |

Les champs endpoint, username et password sont présents par défaut. Les quatre serveurs stdio n’utilisent ni endpoint ni username, donc endpoint reste vide. L’exemple boursier utilise le champ password pour sa clé d’API.

**Add tool** lance la commande, effectue la découverte MCP et ajoute le service uniquement s’il est accessible. Ensuite :

1. Le service parent Custom est activé.
2. Le service est développé et seuls les sous-outils requis sont activés.
3. **Save** dans les paramètres MCP enregistre la configuration.
4. Un clic droit sur l’icône d’outil active l’utilisation globale des outils, suivie d’un enregistrement des paramètres globaux.

Pour les flux de travail documentaire, une configuration de départ utile est de 15 cycles d’appel d’outils, 30 appels au total et deux échecs consécutifs. Les demandes météo et boursières courtes nécessitent normalement un ou deux appels.

---

## 2. Exemple de météo

### Ce qu’il utilise

`mcp_tools/weather_server.py` est un serveur MCP stdio Python local. Il contacte les API publiques de géocodage et de prévisions Open-Meteo via HTTPS. Il nécessite un accès à Internet et aucune clé d’API.

| Outil | Rôle |
| --- | --- |
| `get_current_weather` | Conditions actuelles pour un lieu nommé |
| `get_weather_forecast` | Prévisions quotidiennes sur un à sept jours |

La météo actuelle prend en charge Celsius ou Fahrenheit ainsi que les unités de vitesse du vent `kmh`, `mph`, `ms` et `kn`. Les demandes de prévisions prennent en charge de un à sept jours.

### Vérifier les fichiers

```powershell
Test-Path .\mcp_tools\weather_server.py
Test-Path .\mcp_tools\http_client.py
```

Les deux commandes renvoient `True`. Aucune installation de package supplémentaire n’est nécessaire après les exigences normales de CairnMark.

### Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `Weather` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/weather_server.py"]` |

PowerShell génère les valeurs locales exactes :

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Weather = (Resolve-Path .\mcp_tools\weather_server.py).Path.Replace('\', '/')
$Python
"[`"$Weather`"]"
```

La première sortie va dans **Command**, le tableau JSON dans **Args**. Endpoint, username et password restent vides. **Add tool** ajoute le service. Les deux sous-outils de météo sont activés et la configuration est enregistrée.

### Prompts de test

> Use the Weather tool to report the current weather in Budapest, Hungary.
> Include observation time, temperature, apparent temperature, humidity,
> precipitation, wind speed, and source.
> 
> <img src="../tools/mcp-weather.jpg" width="80%" alt="Espace de travail du chat CairnMark">

> Use the Weather forecast tool for a five-day forecast for London, United
> Kingdom. Return a Markdown table with date, conditions, minimum and maximum
> temperature, and maximum precipitation probability.
> 
> <img src="../tools/mcp-weather-1.jpg" width="80%" alt="Espace de travail du chat CairnMark">

---

### Dépannage de la météo

| Problème | Cause et correction |
| --- | --- |
| Nom de lieu ambigu | Le pays ou la région est ajouté au prompt. |
| `No location was found` | Le géocodage Open-Meteo n’a renvoyé aucune correspondance. |
| Erreur d’accessibilité | Il s’agit généralement d’un problème Internet, DNS, proxy ou pare-feu, et non d’un problème de configuration MCP. |
| Erreur de prévision | La valeur `days` doit être comprise entre 1 et 7. |

---

## 3. Exemple d’informations boursières

### Ce qu’il utilise

`mcp_tools/stock_server.py` est un serveur MCP stdio Python local basé sur Alpha Vantage. Il nécessite un accès à Internet et une clé d’API Alpha Vantage. Les données financières renvoyées sont fournies à titre d’information et ne constituent pas un conseil d’investissement.

| Outil | Rôle |
| --- | --- |
| `search_stock_symbols` | Trouve les symboles tickers d’actions, d’ETF ou de fonds communs de placement |
| `get_stock_quote` | Récupère la dernière cotation de fin de journée disponible |
| `get_daily_stock_prices` | Récupère de une à 100 lignes OHLCV quotidiennes récentes |

Le niveau d’API gratuit peut renvoyer des données retardées ou de fin de journée et peut appliquer des limites de requêtes. CairnMark signale les erreurs du fournisseur et n’invente aucune valeur.

### Vérifier les fichiers

```powershell
Test-Path .\mcp_tools\stock_server.py
Test-Path .\mcp_tools\http_client.py
```

### Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `Stock` |
| Timeout (ms) | `15000` |
| Command | `<project>/venv/Scripts/python.exe` |
| Args | `["<project>/mcp_tools/stock_server.py"]` |
| Password | La clé d’API Alpha Vantage |

PowerShell génère les valeurs de commande et d’argument :

```powershell
$Python = (Resolve-Path .\venv\Scripts\python.exe).Path
$Stock = (Resolve-Path .\mcp_tools\stock_server.py).Path.Replace('\', '/')
$Python
"[`"$Stock`"]"
```

Endpoint et username restent vides. La clé d’API va uniquement dans **Password**. CairnMark stocke les champs password chiffrés et fournit la valeur au processus du serveur. La clé n’est pas placée dans la commande, les arguments, l’URL ou la réponse du chat.

**Add tool** ajoute le service. Le service parent et les sous-outils boursiers requis sont activés, et la configuration est enregistrée.

### Prompts de test

> Use the Stock tool to search for the ticker symbol of International Business
> Machines. Return symbol, company name, region, currency, and match score.

> Use the Stock tool to retrieve the latest available IBM quote. Include the
> trading date, open, high, low, price, previous close, change, change percent,
> volume, data freshness, and source.
> 
> <img src="../tools/mcp-stock.jpg" width="80%" alt="Espace de travail du chat CairnMark">

> Use the Stock tool to retrieve the ten most recent daily prices for MSFT and
> present date, open, high, low, close, and volume in a table.

### Dépannage boursier

| Problème | Cause et correction |
| --- | --- |
| `An Alpha Vantage API key is required` | Le champ password est vide ou n’a pas été enregistré. |
| Réponses `Information` ou `Note` du fournisseur | Il s’agit généralement d’une limite d’API. |
| Ticker incertain | Une recherche de symbole avant la demande de cotation permet de le résoudre. |
| Clé d’API dans l’endpoint ou le prompt | La clé appartient uniquement à **Password**. |

---

## 4. AntV Chart MCP

### Installer localement

Un manifeste de package épinglé est stocké dans `mcp_tools/antv-chart`. Le dossier `node_modules` est une donnée d’installation locale. Node.js 18 ou une version plus récente est requis.

```powershell
node --version
npm --version
npm install --prefix .\mcp_tools\antv-chart --ignore-scripts
Test-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js
```

La dernière commande renvoie `True`. Le manifeste épingle `@antv/mcp-server-chart` en version `0.9.10`.

### Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `AntV_Chart` |
| Timeout (ms) | `60000` |
| Command | Chemin absolu renvoyé par `(Get-Command node).Source` |
| Args | Chemin du serveur Chart, suivi de `--transport`, `stdio` |

PowerShell génère les valeurs pour le formulaire :

```powershell
$Node = (Get-Command node).Source
$AntV = (Resolve-Path .\mcp_tools\antv-chart\node_modules\@antv\mcp-server-chart\build\index.js).Path.Replace('\', '/')
$Node
"[`"$AntV`",`"--transport`",`"stdio`"]"
```

Endpoint, username et password restent vides. **Add tool** ajoute le service. Le service parent et seuls les générateurs de graphiques prévus sont activés.

### Prompts de test

> Use AntV Chart to create a line chart of monthly revenue: January 12000,
> February 14500, March 13200, April 17800, May 19300, June 22100. Title it
> “First Half Revenue”, label the Y axis “USD”, and return the generated chart.
> 
> <img src="../tools/mcp-antv.jpg" width="82%" alt="Espace de travail du chat CairnMark">

> Use AntV Chart to create a dual-axis chart. Months: Jan, Feb, Mar, Apr, May.
> Sales: 120, 150, 135, 180, 210. Profit-margin percentages: 12, 15, 14, 18, 21. 
> Use columns for sales and a line for profit margin.
> 
> <img src="../tools/mcp-antv-1.jpg" width="82%" alt="Espace de travail du chat CairnMark">

### Réponses de graphiques et téléchargements

Le processus MCP s’exécute localement, et un résultat de graphique peut être hébergé à une URL d’image externe. CairnMark vérifie le type MIME de la réponse. Lorsque l’URL renvoie une image, avec ou sans extension de nom de fichier, la bulle de l’assistant affiche un aperçu de l’image, une action de recherche d’image inversée et un bouton de téléchargement.

Lorsque l’hôte distant expire ou bloque l’URL ultérieurement, un chat enregistré conserve le lien alors que l’image a disparu. Les images de graphiques importantes sont téléchargées tant qu’elles sont accessibles.

### Dépannage d’AntV

| Problème | Cause et correction |
| --- | --- |
| **Add tool** échoue | Le chemin absolu de Node et le chemin `build/index.js` doivent être vérifiés. |
| `node_modules` manquant | `npm install --prefix .\mcp_tools\antv-chart --ignore-scripts` est exécuté à nouveau après un clonage propre ou une suppression du dossier `node_modules`. |
| Un hyperlien apparaît au lieu d’une image | L’URL n’a pas renvoyé de type MIME d’image ou n’a pas pu être atteinte. |
| Le modèle choisit le mauvais type de graphique | Seuls les sous-outils de graphiques nécessaires au prompt sont activés. |

---

## 5. LibreOffice MCP

### Exigences et fichiers locaux

LibreOffice est d’abord installé localement. L’intégration utilise le Python intégré à LibreOffice, car cet interpréteur inclut le pont UNO requis.

L’intégration locale se compose de :

- `mcp_tools/libreoffice_server.py`, le lanceur CairnMark
- `mcp_tools/libreoffice-mcp/lo_mcp_server.py`, le serveur MCP
- `mcp_tools/lo-profile-custom/`, les données de profil local générées
- `Generated-documents/`, la sortie des documents générés

Le profil et les documents générés sont des données locales. Le serveur LibreOffice MCP inclus est sous licence Apache-2.0. Aucun conteneur Docker et aucune installation de package Python distinct ne sont requis.

Les commandes suivantes vérifient l’installation et localisent le Python intégré à LibreOffice. Le chemin correspond à un emplacement Windows courant et change si LibreOffice est installé ailleurs :

```powershell
$LibreOfficePython = "C:\Program Files\LibreOffice\program\python.exe"
Test-Path $LibreOfficePython
Test-Path .\mcp_tools\libreoffice_server.py
Test-Path .\mcp_tools\libreoffice-mcp\lo_mcp_server.py
```

Les trois vérifications renvoient `True`.

### Ajouter le service Custom

| Champ | Valeur |
| --- | --- |
| Name | `LibreOffice` |
| Timeout (ms) | `120000` |
| Command | Chemin absolu vers `program/python.exe` de LibreOffice |
| Args | `["<project>/mcp_tools/libreoffice_server.py"]` |

PowerShell génère la valeur d’argument :

```powershell
$Launcher = (Resolve-Path .\mcp_tools\libreoffice_server.py).Path.Replace('\', '/')
"[`"$Launcher`"]"
```

Endpoint, username et password restent vides. **Add tool** ajoute le service. La génération de documents Writer nécessite au moins ces sous-outils :

- `lo_new`
- `writer_append`
- `writer_insert_table`, pour les tableaux
- `writer_list_styles` et `writer_set_paragraph`, pour les styles de paragraphe
- `lo_save`
- `lo_close`

Les outils Calc, Impress, Draw, de conversion, d’image et de lecture de documents ne sont activés que lorsqu’un prompt en a besoin.

### Flux de travail documentaire avec état

`lo_new` ou `lo_open` renvoie un ID de document. CairnMark maintient le processus MCP stdio Custom actif pendant toute la boucle d’outils de l’assistant, afin que le même ID reste valide pour les appels d’ajout, de tableau, d’enregistrement et de fermeture. La session se ferme après la réponse de l’assistant. Un prompt crée donc, modifie, enregistre et ferme le document au sein d’une seule réponse.

Les 15 cycles et 30 appels au total recommandés permettent un flux de travail Writer plus long. Lorsque l’exécution s’arrête avant `lo_save`, les limites globales, le paramètre d’échec consécutif et la transcription des appels d’outils de l’assistant indiquent la cause.

### Sortie, noms sans collision et téléchargements

Les noms d’enregistrement relatifs sont écrits dans `Generated-documents`. Le lanceur restreint l’accès aux fichiers de LibreOffice à ce répertoire de sortie.

L’enregistrement sous LibreOffice n’écrase jamais une cible existante. Le premier enregistrement conserve le nom demandé. Lorsque le nom existe, le serveur ajoute la date et l’heure locales jusqu’à la seconde :

```text
renewable-energy-outlook-2035-01.docx
renewable-energy-outlook-2035-01-2026-11-23_16-37-53.docx
```

Une seconde collision dans la même seconde reçoit un suffixe numérique supplémentaire. Le résultat de l’outil renvoie le chemin réel. CairnMark affiche ce nom de fichier dans la bulle de l’assistant sous forme de carte de document avec une flèche de téléchargement.

Les cartes de documents sont restaurées lorsqu’un chat actif est rechargé, qu’une conversation enregistrée est reprise ou qu’un export de chat CairnMark est importé, tant que le fichier référencé existe dans `Generated-documents`. Le JSON du chat n’intègre pas les octets du document. Le déplacement d’une conversation vers une autre installation nécessite la copie séparée de `Generated-documents`.

### Prompt de test Writer

> Use LibreOffice tools to create a professionally formatted Writer document
> about renewable energy. Add the title “Renewable Energy Outlook 2035” using a
> title or heading style. Write substantial sections about solar power, wind
> energy, and energy storage. Insert a table with columns Technology, Typical
> Efficiency, Main Advantage, Main Challenge, and Outlook. Add a conclusion.
> Save the document as `renewable-energy-outlook-2035.docx`, then close it.
> 
> <img src="../tools/mcp-libre.jpg" width="80%" alt="Espace de travail du chat CairnMark">

Le serveur prend en charge les styles de paragraphe et les tableaux structurés. Son outil `writer_insert_table` ne propose aucune couleur d’arrière-plan granulaire pour les cellules et aucune mise en forme en gras de cellules individuelles. Le modèle signale la mise en forme non prise en charge et ne prétend pas l’avoir appliquée.

### Dépannage de LibreOffice

| Problème | Cause et correction |
| --- | --- |
| `unknown doc_id` | Un ancien processus CairnMark n’a pas conservé la session MCP Custom. CairnMark est redémarré après la mise à jour et le prompt complet est répété. |
| Aucune carte de document | `lo_save` ne s’est pas terminé, le chemin renvoyé est hors de `Generated-documents`, ou le fichier a été déplacé ou supprimé. |
| Nom de fichier avec horodatage | Attendu lorsque la cible demandée existe déjà. |
| Conflit de port ou de profil | Une autre intégration utilise le même profil LibreOffice. Le lanceur CairnMark utilise son propre canal nommé et le répertoire `lo-profile-custom`. |
| LibreOffice installé hors de `C:\Program Files\LibreOffice` | Le `program/python.exe` réel est la commande du service Custom, et la valeur par défaut `LO_MCP_SOFFICE` dans `mcp_tools/libreoffice_server.py` est mise à jour si nécessaire. |

---

## 6. Dépannage général

| Problème | Cause et correction |
| --- | --- |
| Le service est rejeté par **Add tool** | Le chemin de commande doit être absolu. **Args** doit être un tableau JSON valide de chaînes, et non un tableau PowerShell ou une ligne de commande simple. Les chemins JSON utilisent des barres obliques ou des barres obliques inversées échappées. Les commandes `Test-Path` vérifient l’exécutable et le point d’entrée du serveur. Un démarrage lent de LibreOffice nécessite un timeout plus long. |
| Le service est en ligne mais le modèle ne l’utilise pas | L’utilisation globale des outils, l’interrupteur parent Custom et l’interrupteur de chaque sous-outil doivent tous être activés. **Refresh** s’applique après l’installation d’une autre version de package ou la modification des outils exposés. Le prompt de test nomme explicitement l’outil. |
| Un texte brut d’appel d’outil apparaît dans la réponse de l’assistant | Le modèle nécessite une prise en charge fiable des appels d’outils. CairnMark récupère les modèles d’appel brut llama.cpp pris en charge, y compris le texte Writer multiligne. L’exécution s’arrête toujours à la limite de cycle, d’appels au total ou d’échec configurée. |
| Un chat enregistré ou importé n’a aucun téléchargement | Les cartes de documents sont reconstruites à partir de résultats d’enregistrement LibreOffice vérifiés. Le fichier référencé doit exister dans `Generated-documents`. L’enregistrement de conversation n’est pas une sauvegarde du document. |

Pour l’interrupteur global, la stratégie d’exécution, les états des services et le comportement de rafraîchissement, voir **[Gestion des outils MCP](./mcp-tools.md)**. SearXNG dispose de son propre **[guide de configuration locale de SearXNG](./tool-setup.md)**.