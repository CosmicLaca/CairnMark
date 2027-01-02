# Configuration de l'outil MCP et de SearXNG local

---

| <a href="../tool-setup.md"><img src="../../static/icons/flags/gbr.svg" alt="English (US)" title="English (US)" height="30"></a> | <a href="../DE/tool-setup.md"><img src="../../static/icons/flags/deu.svg" alt="Deutsch" title="Deutsch" height="30"></a> | <a href="./tool-setup.md"><img src="../../static/icons/flags/fra.svg" alt="Français" title="Français" height="34"></a> | <a href="../IT/tool-setup.md"><img src="../../static/icons/flags/ita.svg" alt="Italiano" title="Italiano" height="30"></a> | <a href="../ES/tool-setup.md"><img src="../../static/icons/flags/esp.svg" alt="Español" title="Español" height="30"></a> | <a href="../PT/tool-setup.md"><img src="../../static/icons/flags/prt.svg" alt="Português" title="Português" height="30"></a> | <a href="../NL/tool-setup.md"><img src="../../static/icons/flags/nld.svg" alt="Nederlands" title="Nederlands" height="30"></a> | <a href="../FI/tool-setup.md"><img src="../../static/icons/flags/fin.svg" alt="Suomi" title="Suomi" height="30"></a> | <a href="../DA/tool-setup.md"><img src="../../static/icons/flags/dnk.svg" alt="Dansk" title="Dansk" height="30"></a> | <img src="../../static/icons/flags/nor.svg" alt="Norsk" title="Norsk" height="30"> | <img src="../../static/icons/flags/swe.svg" alt="Svenska" title="Svenska" height="30"> | <img src="../../static/icons/flags/ltu.svg" alt="Lietuvių" title="Lietuvių" height="30"> | <img src="../../static/icons/flags/grc.svg" alt="Ελληνικά" title="Ελληνικά" height="30"> | <a href="../HU/tool-setup.md"><img src="../../static/icons/flags/hun.svg" alt="Magyar" title="Magyar" height="30"></a> |
|:---------------------------------------------------------------------------------------------------------------------------------:|:-------------------------------------------------------------------------------------------------------------------:|:-----------------------------------------------------------------------------------------------------------------:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
|                                                          <sub>ENG</sub>                                                           |                                                   <sub>DEU</sub>                                                    |                                                <ins>**FRA**</ins>                                                 | <sub>ITA</sub> | <sub>SPA</sub> | <sub>POR</sub> | <sub>NLD</sub> | <sub>FIN</sub> | <sub>DAN</sub> | <sub>NOR</sub> | <sub>SWE</sub> | <sub>LIT</sub> | <sub>ELL</sub> | <sub>HUN</sub> |

---


Ce guide décrit la configuration d'une instance locale de SearXNG et sa connexion à CairnMark au moyen d'outils MCP gérés par llama.cpp ou d'outils MCP personnalisés. SearXNG détermine les moteurs de recherche utilisés. CairnMark détermine le service, les sous-outils et les valeurs par défaut des requêtes qu'un modèle peut utiliser. Les deux côtés requièrent une configuration.

Tous les services restent liés à localhost. Cette configuration cible l'environnement local à utilisateur unique de CairnMark et ne convient pas à un déploiement public de SearXNG.

## 1. Configurer SearXNG local

<a id="1-configure-local-searxng"></a>

Le `settings.yml` du processus SearXNG en cours d'exécution fait foi. Il peut différer du fichier présent dans l'archive source téléchargée ou dans le répertoire de l'installeur. Le lanceur ou la variable d'environnement `SEARXNG_SETTINGS_PATH` indique le fichier actif. SearXNG redémarre après chaque modification.

Point de départ local pratique :

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - mwmbl
      - wikipedia
      - github
      - stackoverflow

general:
  debug: false
  instance_name: "Local SearXNG"

server:
  bind_address: "127.0.0.1"
  port: 8888
  secret_key: "GENERATE_A_RANDOM_SECRET"
  limiter: false
  public_instance: false
  image_proxy: false

search:
  safe_search: 0
  default_lang: "all"
  formats:
    - html
    - json
    - csv
    - rss

outgoing:
  request_timeout: 10.0
  max_request_timeout: 20.0
  pool_connections: 100
  pool_maxsize: 20
  enable_http2: true

engines:
  - name: bing
    disabled: false
  - name: yahoo
    disabled: false
  - name: mwmbl
    disabled: false
  - name: wikipedia
    disabled: false
  - name: github
    disabled: false
  - name: stackoverflow
    disabled: false
```

La clé fictive est remplacée par une valeur unique, par exemple :

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

La liste de moteurs constitue un point de départ prudent. Les moteurs publics peuvent modifier leur comportement, rejeter le trafic automatisé, appliquer des restrictions régionales ou suspendre temporairement les requêtes. Un petit ensemble fonctionnel, ajusté après essais, est plus fiable que l'activation de tous les moteurs.

`safe_search: 0` correspond à non restreint/désactivé, `1` à modéré et `2` à strict. La désactivation du limiter ne convient qu'à une instance privée en localhost.

## 2. Vérifier SearXNG avant de configurer CairnMark

<a id="2-verify-searxng-before-configuring-cairnmark"></a>

Une vérification directe confirme que l'API JSON est accessible et renvoie des résultats, indépendamment de CairnMark :

```powershell
Invoke-RestMethod "http://127.0.0.1:8888/config"
$query = [uri]::EscapeDataString("who is the current singer of Axel Rudi Pell")
Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=general"
```

La réponse de recherche contient une liste `results` non vide. Un moteur figurant dans `unresponsive_engines` peut être bloqué, soumis à une limite de débit ou temporairement suspendu. Lorsque la requête directe ne renvoie aucun résultat non plus, la configuration de SearXNG est corrigée avant tout examen du chat ou du modèle.

## 3. Configurer et tester la recherche d'images

<a id="3-configure-and-test-image-search"></a>

La recherche d'images de SearXNG est une **recherche d'images à partir d'une requête textuelle**. L'outil MCP reçoit une requête telle que `Axel Rudi Pell concert` et renvoie les pages sources correspondantes, des URL de vignettes et des URL d'images directes. Il ne reçoit aucun octet d'image téléchargée et n'effectue aucune recherche par image inversée fondée sur les pixels.

Le `settings.yml` actif conserve le format de réponse JSON et au moins un moteur d'images fonctionnel. Avec `keep_only`, les moteurs d'images sont listés à côté des moteurs généraux requis. Exemple minimal :

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - yahoo
      - bing images
      - google images

search:
  safe_search: 0
  formats:
    - html
    - json
```

Les noms de moteurs et leur disponibilité dépendent de la version installée de SearXNG. D'autres versions peuvent proposer des moteurs tels que `duckduckgo images` ou `openverse`. Seuls les noms renvoyés par `http://127.0.0.1:8888/config` du serveur en cours d'exécution sont valides. Un moteur peut toujours être bloqué, soumis à une limite de débit ou suspendu ; des noms supplémentaires ne garantissent donc pas des résultats supplémentaires.

Après une modification du `settings.yml` et un redémarrage de SearXNG, test direct d'une recherche d'images :

```powershell
$query = [uri]::EscapeDataString("Axel Rudi Pell concert")
$result = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=images&safesearch=0"
$result.results | Select-Object -First 5 title, url, img_src, thumbnail_src
$result.unresponsive_engines
```

Une réponse fonctionnelle comporte une liste `results` non vide. Les réponses directes vides et les `unresponsive_engines` signalés sont corrigés dans SearXNG avant tout test de CairnMark.

Dans **MCP settings**, le service parent SearXNG et son sous-outil de recherche d'images sont activés. Une sélection de moteurs vide permet au serveur d'utiliser tous les moteurs d'images de sa configuration active, ce qui convient au premier test. Exemple de requête dans le chat :

> Use the SearXNG image-search tool to find ten Axel Rudi Pell concert photos.
> Return each source-page URL and direct-image URL.
> 
> <img src="../tools/tool-example-05.jpg" height="650px" alt="Exemple d'outil MCP">

Un statut d'appel d'outil SearXNG dans la bulle de l'assistant confirme que l'outil a été exécuté. Des formulations telles que « résultats simulés », ou des URL d'exemple sans appel d'outil, signifient que le modèle a choisi de ne pas faire appel à l'outil. De tels résultats ne constituent pas la preuve d'une recherche réussie.

La recherche par image inversée utilise l'icône de recherche sur la vignette de l'image téléchargée dans une bulle de chat de l'utilisateur. CairnMark enregistre une copie locale et ouvre Google Lens, TinEye ou Yandex Images dans un nouvel onglet. Le téléchargement de la copie enregistrée sur cette page est une action de l'utilisateur, qui partage l'image avec ce tiers. CairnMark ne transmet rien automatiquement. Ce flux dans le navigateur est indépendant de SearXNG et ne nécessite aucune modification du `settings.yml`.

## 4. Configurer et tester la recherche audio et vidéo

<a id="4-configure-and-test-audio-and-video-search"></a>

SearXNG répartit les recherches de médias par catégories. Les outils vidéo interrogent normalement la catégorie `videos`. Les outils de musique et de radio interrogent normalement `music`. Un moteur de recherche web général ne renvoie aucun résultat dans l'une ni dans l'autre catégorie de médias.

Avec `keep_only`, les moteurs de médias sont ajoutés au `settings.yml` actif. Point de départ pratique, à combiner avec les moteurs généraux et d'images déjà utilisés :

```yaml
use_default_settings:
  engines:
    keep_only:
      - bing
      - bing videos
      - youtube
      - dailymotion
      - vimeo
      - bandcamp
      - genius
      - mixcloud
      - soundcloud
      - radio browser

search:
  safe_search: 0
  formats:
    - html
    - json

engines:
  - name: bing videos
    disabled: false
  - name: youtube
    disabled: false
  - name: dailymotion
    disabled: false
  - name: vimeo
    disabled: false
  - name: bandcamp
    disabled: false
  - name: genius
    disabled: false
  - name: mixcloud
    disabled: false
  - name: soundcloud
    disabled: false
  - name: radio browser
    disabled: false
```

Les noms de moteurs, les catégories et la disponibilité varient selon la version de SearXNG. La réponse `/config` du serveur en cours d'exécution fait référence. Un moteur que la version active ne propose pas est retiré de `keep_only`. SearXNG redémarre après chaque modification du `settings.yml`.

Test direct d'une recherche vidéo :

```powershell
$query = [uri]::EscapeDataString('latest "Szabad sajtó klub" Kontroll YouTube')
$video = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=videos&safesearch=0"
$video.results | Select-Object -First 10 title, url, engine, publishedDate, duration
$video.unresponsive_engines
```

Test direct d'une recherche musicale et radio :

```powershell
$query = [uri]::EscapeDataString("hard rock radio 128 kbps mp3")
$music = Invoke-RestMethod "http://127.0.0.1:8888/search?q=$query&format=json&categories=music&safesearch=0"
$music.results | Select-Object -First 10 title, url, engine, content
$music.unresponsive_engines
```

Une réponse non vide confirme que SearXNG a renvoyé des résultats de médias. Une URL de résultat peut toujours être une page web, et non un flux ou un fichier multimédia lisible directement. Radio Browser sert à découvrir des stations. Une page de playlist renvoyée peut devoir être explorée, ou un autre sous-outil SearXNG utilisé, pour obtenir l'URL du flux direct d'une station.

Dans **MCP settings** :

1. Le service parent SearXNG est activé.
2. Les sous-outils de recherche vidéo et/ou de recherche musicale sont activés. Les noms d'outils proviennent du service MCP connecté et peuvent porter le préfixe `searxng_`.
3. **Search engine names** reste vide pour le premier test, afin que SearXNG utilise tous les moteurs activés pour la catégorie demandée.
4. Après un test réussi, plusieurs noms de moteurs exacts peuvent être sélectionnés. Le champ accepte plusieurs valeurs et les envoie sous forme de liste.
5. **Response Format** reste sur JSON pour l'utilisation des outils. Le niveau SafeSearch est choisi, la fenêtre modale est enregistrée et l'utilisation globale des outils est activée.

Exemple de requête vidéo :

> Use the SearXNG video-search tool to find the latest “Szabad sajtó klub”
> video published by Kontroll on its official YouTube channel. Return the exact
> title, publication date, channel name, and direct YouTube watch URL. Do not
> invent or simulate results.
> 
> <img src="../tools/tool-example-06.jpg" width="600px" alt="Exemple d'outil MCP">

Exemple de requête musicale :

> Use the SearXNG music-search tool to find latest official Axel Rudi Pell live track. 
> Return the track title, provider, source-page URL, and direct playable URL when the search result supplies one. 
> Do not replace missing URLs with examples.
> 
> <img src="../tools/tool-example-07.jpg" width="600px" alt="Exemple d'outil MCP">

Exemple de requête radio :

> Use SearXNG and Radio Browser to find five working hard-rock radio stations.
> Return station name, codec, bitrate, source page, and the direct stream URL in
> a table whose final column is named Stream URL.
> 
> <img src="../tools/tool-example-01.jpg" width="600px" alt="Exemple d'outil MCP">

Les liens directs de flux reconnus deviennent des commandes audio en chargement différé. Un lien direct est reconnu grâce à une extension audio courante ou à une étiquette explicite telle que **Stream URL**. Les pages de playlists et les liens de sites ordinaires restent des liens. Les URL de pages vidéo YouTube et Vimeo deviennent des lecteurs intégrés. Les autres fournisseurs vidéo restent des liens externes, sauf s'ils renvoient une URL de média direct prise en charge.

## 5. Les deux types de connexion CairnMark

<a id="5-the-two-cairnmark-connection-types"></a>

CairnMark peut afficher un même service MCP au moyen de deux fournisseurs indépendants :

- Les outils **llama.cpp** sont détectés depuis le fournisseur llama.cpp actif. Le serveur llama.cpp doit déjà être démarré avec sa configuration MCP, par exemple `--mcp-servers-config <path-to-mcp.json>`.
- Les outils **Custom** sont déclarés dans `services/mcp.json` puis démarrés ou contactés par CairnMark.

Les deux entrées peuvent coexister et disposent de réglages enregistrés distincts. L'infobulle de la page principale les identifie sous la forme `[provider]::[service]`, par exemple `llama.cpp::searxng` et `custom::searxng`. Les modifications s'appliquent à l'entrée du fournisseur en cours d'utilisation.

## 6. Réglages SearXNG recommandés dans CairnMark

<a id="6-recommended-cairnmark-searxng-settings"></a>

L'icône d'outil de la page de chat ouvre **MCP settings** pour le service SearXNG :

| Réglage | Valeur |
| --- | --- |
| **Endpoint address and port** | `http://127.0.0.1:8888`. **Test access** confirme que le point d'accès est en ligne. |
| Page | `1` pour les recherches ordinaires. |
| Time range | **Any time**, sauf si la question requiert une plage de dates. |
| SafeSearch | `0` correspond à non restreint/désactivé. |
| Engine selection | Vide au départ. Une sélection vide utilise les moteurs activés par la configuration SearXNG active. Les moteurs ne sont sélectionnés qu'après confirmation de leurs noms exacts et de leur disponibilité. |
| Interrupteurs de service et de sous-outils | L'interrupteur du service principal et uniquement les sous-outils dont le modèle a besoin, tels que `search`. La fenêtre modale est enregistrée. |
| Global tool use | Activé par un clic droit sur l'icône d'outil de la page principale. L'icône reste cliquable tant que l'exécution des outils est globalement désactivée. |

Lorsqu'un champ de configuration accepte plusieurs valeurs, CairnMark envoie la sélection sous forme de liste. Sélectionner plusieurs moteurs ne les installe ni ne les active sur SearXNG. Cela restreint une requête à des noms déjà disponibles sur le serveur.

**Status check** répète les vérifications du point d'accès sans redétecter tous les outils MCP. **Refresh** s'applique lorsque des services ou des sous-outils ont été ajoutées, supprimées ou renommées. Il actualise les métadonnées en cache des outils personnalisés.

## 7. Tester l'utilisation des outils dans le chat

<a id="7-test-tool-use-in-chat"></a>

Après l'enregistrement de la configuration, une requête de test :

> Use the SearXNG search tool to find the current lead singer of Axel Rudi Pell.
> Include the URLs of the results.

Pendant l'exécution, la bulle de l'assistant affiche le fournisseur, l'outil et l'appel d'outil. Les URL valides de la réponse finale s'affichent sous forme de liens.

## Dépannage

<a id="troubleshooting"></a>

| Problème | Cause et correction |
| --- | --- |
| Les requêtes directes vers SearXNG ne renvoient aucun résultat | Le problème se situe en dehors de CairnMark. `unresponsive_engines` liste les moteurs en échec. Les moteurs bloqués sont retirés, le `settings.yml` actif est vérifié et SearXNG est redémarré. Les moteurs de recherche peuvent renvoyer des réponses HTTP 403/429 ou être suspendus après une requête réussie antérieure. |
| La recherche générale fonctionne, mais la recherche d'images ne renvoie aucun résultat | La catégorie `images` est interrogée directement, comme à la section 3. Le `settings.yml` actif requiert au moins un moteur d'images, car un moteur de recherche général de nom similaire ne renvoie pas d'images. `unresponsive_engines` indique les échecs d'accès refusé, de suspension, de délai dépassé ou de limite de débit. La sélection de moteurs de CairnMark reste vide tant que la recherche d'images par défaut du serveur ne fonctionne pas, puis est restreinte aux noms exacts issus de `/config`. Plusieurs moteurs d'images fonctionnels sont utiles, car les moteurs publics rejettent les requêtes automatisées de manière indépendante. |
| Une image apparaît dans les données de recherche mais ne se charge pas dans la bulle du chat | Le site source restreint l'image au moyen d'un CAPTCHA, d'un jeton expiré, d'une restriction de hotlink ou d'une connexion requise. La connexion MCP fonctionne. |
| La recherche générale fonctionne, mais la recherche audio ou vidéo ne renvoie aucun résultat | La catégorie `music` ou `videos` est interrogée directement au moyen des exemples PowerShell de la section 4. Le `settings.yml` actif requiert des moteurs qui desservent cette catégorie. `unresponsive_engines` liste les moteurs bloqués, suspendus, soumis à une limite de débit ou non pris en charge, qui sont retirés ou remplacés. La sélection de moteurs de CairnMark reste vide tant que la recherche directe par catégorie ne fonctionne pas, puis est restreinte aux noms exacts issus de `/config`. Le sous-outil de recherche musicale ou vidéo, son service parent et l'utilisation globale des outils doivent tous être activés. |
| Des résultats apparaissent, mais aucun lecteur n'est affiché | Les pages de résultats, les pages d'index de playlists et les hébergeurs vidéo non pris en charge restent des liens ordinaires. Une requête demandant une URL de flux direct ou une URL YouTube/Vimeo directe de visionnage, avec la consigne de ne pas inventer de liens multimédias, renvoie des URL lisibles. |
| Les requêtes directes fonctionnent, mais CairnMark ne renvoie aucun résultat | `llama.cpp::searxng` et `custom::searxng` possèdent des réglages indépendants, de sorte que la bonne entrée de fournisseur doit être activée. La mise à vide de la sélection de moteurs puis son enregistrement rétablit les valeurs par défaut du serveur. Le sous-outil `search`, l'interrupteur de son service parent et l'utilisation globale des outils doivent être activés. **Status check** répète les vérifications du point d'accès, et **Refresh** s'applique après des modifications de la définition du service ou de ses outils. |
| Un moteur apparaît dans la liste de configuration mais ne fonctionne pas | Le schéma de configuration peut proposer un nom que l'instance SearXNG en cours d'exécution ne propose pas ou n'autorise pas. Le serveur en cours d'exécution fait foi. Sa réponse `/config` ou l'outil de liste des moteurs du service MCP affiche les noms valides. |

### Attentes de format

<a id="format-expectations"></a>

SearXNG propose couramment `json`, `csv` et `rss` comme formats de réponse lisibles par machine, en plus de son interface HTML. Un serveur MCP peut transformer un résultat en Markdown pour le modèle et n'accepte que les champs déclarés par son propre schéma d'outil. CairnMark transmet les valeurs par défaut enregistrées et prises en charge, et n'ajoute aucun argument de format non pris en charge à un appel d'outil.