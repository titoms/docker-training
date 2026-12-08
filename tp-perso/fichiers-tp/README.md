# TP Docker – Fonds de formation (parcours Cycle)

Conteneurisation d'une application existante composée de :

| Service | Technologie | Rôle | Port hôte |
|---|---|---|---|
| `front_cycle` | Angular 21 (`ng serve`) | Formulaire de dépôt de dossier | `4200` |
| `api_fond_formation` | API ASP.NET Core (.NET 10) | Lecture des organismes / qualifications, enregistrement des dossiers | `8000` |
| `db_fond_formation` | SQL Server 2022 + dacpac | Base `db_fond_de_formation` | `14330` |
| `mock_services` | Node.js (sans dépendance) | Simule les microservices GED et Online appelés par l'API | aucun |

```
Navigateur ──► front_cycle (4200)
    │
    └────────► api_fond_formation (8000) ──► db_fond_formation (1433)
                        │                         réseau back
                        └──────────────────────► mock_services (3000)
```

- Réseau `front` : front + API. Réseau `back` : API + base + mock. La base n'est pas joignable depuis le front.
- Le front s'exécute dans le navigateur : il appelle l'API via le port publié `localhost:8000`.

> Le code source des applications n'est pas fourni dans ce dépôt, uniquement les fichiers Docker.

---

## 1. Organisation des fichiers

Les fichiers de ce dépôt se placent à côté des trois projets, selon l'arborescence suivante :

```
tp-docker/
├── docker-compose.yml
├── .env.example
├── docker/
│   └── front-configs.json            # configs.json du front pointant vers l'API locale
├── mock-services/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── server.js                     # faux GED + Online
├── api_fonds_formation/              # (projet API)
│   ├── Dockerfile
│   ├── .dockerignore
│   └── <solution .NET>/
├── db_fond_de_formation/             # (projet base SSDT)
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── db_ff3e/                      # projet .sqlproj d'origine
│   └── docker/
│       ├── db_fond_de_formation.sqlproj   # version Linux (Microsoft.Build.Sql) du projet SSDT
│       ├── entrypoint.sh                  # démarrage SQL Server + publication du dacpac
│       ├── logins.sql                     # logins serveur (non fourni)
│       ├── conn_ff3e.sql                  # utilisateur et droits de l'API
│       └── seed-dev.sql                   # données de test fictives (non fourni)
└── ff_cycle_front/ff_cycle_front/    # (projet Angular)
    ├── dockerfile                    # image de développement
    ├── dockerfile.prod               # image de production (nginx)
    └── .dockerignore
```

---

## 2. Prérequis

- Docker Desktop (Compose v2.23 minimum, pour les secrets de build lus depuis une variable d'environnement).
- Un **PAT Azure DevOps** avec le scope **Packaging → Read** : l'API dépend de paquets NuGet hébergés sur un feed privé, dont l'URL est fournie par `NUGET_FEED_URL` dans `.env`.
- Une adaptation du code de l'API (voir ci-dessous).

### Adaptation de l'API

Au démarrage, l'API envoie ses logs vers un serveur de logs interne et **s'arrête** s'il est injoignable, ce qui est le cas depuis Docker. Un interrupteur de configuration `Elasticsearch:Enabled` (actif par défaut, comportement inchangé hors Docker) a été ajouté au code ; le compose le désactive et les logs s'affichent alors dans la console du conteneur.

---

## 3. Configuration

1. Copier le fichier d'exemple :
   ```powershell
   Copy-Item .env.example .env
   ```
2. Renseigner `NUGET_FEED_URL` et adapter si besoin les mots de passe et ports dans `.env`.
   - Mots de passe : 8 caractères minimum, majuscule + minuscule + chiffre + symbole (politique SQL Server).
   - Éviter `$` (interprété par compose) et `'` (casse le script de création des logins).
   - Si `API_PORT` change, modifier aussi `apiUrl` dans `docker/front-configs.json`.
3. Définir le PAT dans une variable d'environnement **`nuget_pat`** :
   ```powershell
   # Pour la session courante
   $env:nuget_pat = "<PAT>"
   ```
   Ou en variable utilisateur Windows, puis **ouvrir un nouveau terminal** (ou redémarrer VS Code) pour qu'elle soit prise en compte. Vérification : `$env:nuget_pat.Length` doit renvoyer une valeur non nulle.

Le PAT est transmis au build comme **secret BuildKit** : il est utilisé pendant le `dotnet restore` et n'est écrit dans aucune couche d'image.

---

## 4. Environnement de développement

### Démarrage

```powershell
docker compose up --build
```

Ordre de démarrage, piloté par les `depends_on` et healthchecks :
1. `db_fond_formation` : SQL Server démarre, les logins sont créés, le dacpac est publié, puis les données de test sont chargées. Le conteneur passe `healthy` uniquement à la fin (≈ 1 min au premier lancement).
2. `mock_services` : `healthy` dès que le serveur répond.
3. `api_fond_formation` : démarre quand la base et le mock sont prêts.
4. `front_cycle` : `ng serve`.

| URL | Contenu |
|---|---|
| http://localhost:4200 | Front (**http**, pas https) |
| http://localhost:8000/scalar/v1 | Documentation de l'API (Scalar) |
| `localhost,14330` (SSMS) | Base, login `sa` / `MSSQL_SA_PASSWORD` |

Arrêt : `docker compose down`. **Ne pas utiliser `down -v`**, qui supprime le volume et donc la base.

### Données de test

Les tables de référence (organismes, qualifications) sont normalement alimentées par réplication : une base neuve ne permet donc pas de dérouler le parcours. Quand `SEED_DEV_DATA=true`, l'entrypoint exécute à chaque démarrage un script (`seed-dev.sql`, non fourni) qui insère, sans doublons, deux organismes et leurs qualifications **fictifs** avec des SIRET valides (clé de Luhn contrôlée par le front). Tout autre SIRET renvoie « organisme introuvable » (404).

### Services externes simulés

L'API appelle en temps normal la GED (dépôt et association de documents) et l'API Online (mail de confirmation). Dans Docker, ces appels sont redirigés vers `mock_services` (variables `GedConfiguration__Url` et `ApiOnline__Url`) :

| Route simulée | Réponse |
|---|---|
| `POST /ged/drive/upload` | GUID généré |
| `POST /ged/drive/association/create` | `OK` |
| `POST /ged/drive/information/update` | `OK` |
| `POST /online/mail/send` | succès, **aucun mail envoyé** |

Pour suivre les appels : `docker compose logs -f mock_services`. Une ligne `route non simulée` signale un appel à ajouter dans `server.js`.

### Hot reload (front)

Le dossier `src/` du front est monté dans le conteneur ; `ng serve` recompile à chaque enregistrement et le navigateur se recharge, **sans reconstruire l'image**.

- `--poll=2000` est indispensable sous Windows : Docker Desktop ne propage pas les événements de modification de fichiers vers le conteneur Linux.
- Seul `src/` est monté pour conserver les `node_modules` installés dans l'image.
- `docker/front-configs.json` est monté par-dessus `src/assets/configs.json` pour que le front appelle l'API locale au lieu de l'API de recette.

Vérification : modifier un texte de `src/app/components/accueil/accueil.component.html`, enregistrer, la page se met à jour ; `docker compose logs front_cycle` affiche `Compiled successfully`.

> Le backend n'a pas de hot reload : l'image API ne contient que le runtime. Une modification du code API nécessite `docker compose up -d --build api_fond_formation`.

---

## 5. Environnement de production (front)

Le `dockerfile.prod` est un build multi-stage : une étape Node compile l'application (`npm run build`, configuration `production`), puis seul le résultat (`dist/production`) est copié dans une image `nginx:alpine`.

```powershell
cd ff_cycle_front\ff_cycle_front
docker build -f dockerfile.prod -t front_cycle:prod .
docker run -d --name front_cycle_prod -p 8080:80 front_cycle:prod
```

Application disponible sur http://localhost:8080. Arrêt : `docker rm -f front_cycle_prod`.

Limites connues de l'image de production :
- Le `configs.json` embarqué est celui du projet et pointe vers l'API de **recette**. Pour viser l'API locale :
  `docker run -d -p 8080:80 -v ${PWD}\..\..\docker\front-configs.json:/usr/share/nginx/html/assets/configs.json:ro front_cycle:prod`
- nginx n'a pas de règle de repli vers `index.html` : la navigation dans l'application fonctionne, mais un rechargement (F5) sur une autre page que l'accueil renvoie une 404.

---

## 6. Validation

### Communication entre services

```powershell
docker compose ps                                     # db et mock "healthy", api et front "Up"

# Front -> API -> DB : lecture d'un organisme de test
curl.exe http://localhost:8000/v1/cycle/etablissement/organisme/<SIRET de test>

# API -> mock GED : dépôt d'un document
curl.exe -F "document=@C:\chemin\fichier.pdf;type=application/pdf" http://localhost:8000/v1/cycle/document
docker compose logs mock_services                     # affiche POST /ged/drive/upload
```

### Persistance de la base

1. Insérer une donnée (via le front ou SSMS sur `localhost,14330`).
2. `docker compose down` (sans `-v`).
3. `docker compose up -d`.
4. La donnée est toujours présente : la base est stockée dans le volume nommé `db_data`.

Au redémarrage, `sqlpackage` compare le dacpac à la base existante et n'applique que les différences de schéma : les données ne sont pas réinitialisées.

---

## 7. Détail des images

### API (`api_fonds_formation/Dockerfile`)
- Étape `build` (`dotnet/sdk:10.0`) : ajout du feed privé, restore authentifié par le secret `nuget_pat`, puis `dotnet publish`. `DOTNET_ROLL_FORWARD=Major` permet au générateur NSwag (clients des microservices) de s'exécuter sur .NET 10.
- Étape finale (`dotnet/aspnet:10.0`, ~280 Mo) : uniquement le résultat publié, exécuté avec un utilisateur non-root, sur le port 8080.

### Base (`db_fond_de_formation/Dockerfile`)
- Étape `build` (`dotnet/sdk:8.0`) : téléchargement de `sqlpackage`, puis compilation du dacpac. Le `.sqlproj` SSDT ne compile qu'avec MSBuild Windows ; il est remplacé dans l'image par `docker/db_fond_de_formation.sqlproj` (format `Microsoft.Build.Sql`, même contenu). Les fins de ligne CRLF des scripts sont converties.
- Étape finale (`mssql/server:2022`, édition Developer) : `sqlpackage`, scripts et dacpac. `entrypoint.sh` démarre SQL Server, crée les logins, publie le dacpac, crée l'utilisateur `conn_ff3e`, charge les données de test puis pose `/tmp/db-ready`, attendu par le healthcheck du compose.

### Front développement (`dockerfile`)
- `node:22-slim`, `npm install`, puis `ng serve`. La commande est surchargée dans le compose (`--host 0.0.0.0` pour être joignable hors du conteneur, `--ssl=false` pour éviter le blocage des appels http vers l'API).

### Mock (`mock-services/Dockerfile`)
- `node:22-alpine`, un seul fichier `server.js` sans dépendance npm, utilisateur non-root, healthcheck sur `/health`.

---

## 8. Dépannage

| Symptôme | Cause / solution |
|---|---|
| `secret nuget_pat: not found` | La variable `nuget_pat` n'est pas visible dans le terminal : la définir (`$env:nuget_pat = "..."`) ou rouvrir le terminal après l'avoir créée dans Windows. |
| `NU1301 ... 401 (Unauthorized)` | PAT invalide, expiré ou sans scope Packaging Read. Test : `curl.exe -s -o NUL -w "%{http_code}" -u "docker:$env:nuget_pat" <URL du feed>` doit renvoyer `200`. |
| `http: server gave HTTP response to HTTPS client` au téléchargement d'une image | Erreur passagère du proxy de Docker Desktop : relancer la commande. |
| L'API s'arrête au démarrage (`Failure to create component template`) | L'adaptation `Elasticsearch:Enabled` du code n'est pas appliquée (voir §2). |
| La base reste `unhealthy` | `docker compose logs db_fond_formation` : vérifier les lignes `>>` de l'entrypoint (mot de passe ne respectant pas la politique SQL Server, échec de publication du dacpac…). |
| Le front ne voit pas les modifications | Vérifier que le fichier modifié est sous `src/` et que la commande contient `--poll`. |
