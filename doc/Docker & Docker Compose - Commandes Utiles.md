# Docker - Aide-mémoire des deux journées

Formation Docker | 7-8 décembre 2026

Les blocs sont des exemples indépendants : vérifier les noms, ports et ressources existants avant exécution. Les identifiants PostgreSQL sont exclusivement pédagogiques.

# Jour 1 - Images et conteneurs

## 1. Vérifier Docker

```bash
docker --version
docker version
docker info
docker compose version
docker run --rm hello-world
```

## 2. Images

| Commande | Utilité |
|---|---|
| `docker pull nginx:alpine` | Télécharger une image |
| `docker images` | Lister les images locales |
| `docker image inspect nginx:alpine` | Inspecter une image |
| `docker history nginx:alpine` | Examiner son historique de construction |
| `docker rmi IMAGE` | Supprimer une référence d'image |
| `docker tag IMAGE NOUVEAU_TAG` | Ajouter un tag |

Une image contient un système de fichiers et des métadonnées. Ses couches sont immuables. Un tag est une référence modifiable ; `latest` ne garantit pas la version la plus récente.

## 3. Créer et gérer des conteneurs

```bash
docker run -d --name web -p 127.0.0.1:8080:80 nginx:alpine
docker ps
docker ps -a
docker stop web
docker start web
docker restart web
docker rm -f web
```

| Option | Rôle |
|---|---|
| `-d` | Arrière-plan |
| `-it` | Terminal interactif |
| `--name` | Nom du conteneur |
| `-p 8080:80` | Port hôte 8080 vers port interne 80 |
| `-p 127.0.0.1:8080:80` | Publication limitée à la boucle locale |
| `-e CLE=valeur` | Variable d'environnement |
| `--rm` | Suppression automatique après arrêt |
| `--network NOM` | Connexion à un réseau Docker |
| `--restart unless-stopped` | Politique de redémarrage |
| `--memory=128m --cpus=0.5` | Limites de ressources |

`run` crée et démarre un nouveau conteneur ; `start` redémarre un conteneur existant. Un conteneur s'arrête lorsque son processus principal se termine, sous réserve de sa politique de redémarrage. `stop` conserve sa couche inscriptible ; `rm` la supprime, mais ne supprime pas automatiquement les données montées dans un volume.

## 4. Inspection et dépannage

```bash
docker logs web
docker logs -f web
docker logs --tail 20 web
docker inspect web
docker inspect --format "{{.State.Status}}" web
docker stats --no-stream
docker top web
docker port web
docker diff web
docker exec -it web sh
docker cp index.html web:/usr/share/nginx/html/index.html
```

Dans le shell du conteneur : `pwd`, `ls`, `cd`, `cat`, `whoami`, `ps` (si disponible), `exit`. Les images minimales ne contiennent pas forcément Bash ou les outils habituels.

Méthode : vérifier `ps -a`, lire les logs, inspecter les ports et la configuration, puis vérifier le processus et le réseau. `Ctrl+C` quitte le suivi des logs sans arrêter le conteneur.

## 5. Réseaux et configuration

```bash
docker network ls
docker network create demo-network
docker run -d --name web --network demo-network nginx:alpine
docker run --rm --network demo-network alpine wget -qO- http://web
docker network inspect demo-network
docker network connect demo-network CONTENEUR
docker network disconnect demo-network CONTENEUR
docker rm -f web
docker network rm demo-network
```

Sur un bridge personnalisé, les conteneurs peuvent se joindre par leur nom. `localhost` désigne l'environnement depuis lequel la requête est effectuée. Il n'est pas nécessaire de publier un port pour une communication entre conteneurs du même réseau.

```bash
docker run --rm -e MESSAGE="Bonjour Docker" alpine printenv MESSAGE
```

## 6. Dockerfile : de la recette à l'image

Un Dockerfile décrit la construction et la configuration d'une image. `docker build` construit l'image ; `docker run` crée et démarre un conteneur à partir de celle-ci. Une image peut servir à plusieurs conteneurs indépendants.

### Exemple minimal Nginx

```dockerfile
FROM nginx:alpine
COPY index.html /usr/share/nginx/html/index.html
```

### Exemple Node.js (avec package-lock.json et script start)

```dockerfile
FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

| Instruction | Rôle |
|---|---|
| FROM | Image de base |
| WORKDIR | Répertoire de travail |
| COPY | Copie depuis le contexte de build |
| RUN | Commande exécutée pendant le build |
| CMD | Commande ou arguments par défaut au démarrage |
| ENTRYPOINT | Exécutable principal configurable |
| EXPOSE | Métadonnée du port, sans publication automatique |
| ENV | Variable intégrée à la configuration de l'image |
| ARG | Paramètre de build, pas une variable runtime automatique |
| USER | Utilisateur utilisé pour les instructions suivantes et l'exécution |

### Build et exécution

```bash
docker build -t mon-api:1.0 .
docker run -d --name api -p 127.0.0.1:3000:3000 mon-api:1.0
docker logs api
```

Le point final est le contexte de construction. Un Dockerfile ne peut normalement copier que les fichiers accessibles dans ce contexte. Le serveur doit écouter sur `0.0.0.0` dans le conteneur pour être accessible via un port publié.

### Cache et .dockerignore

Copier les fichiers de dépendances avant le code permet de réutiliser le cache de `npm ci` lorsque seul le code change. Les dépendances doivent être verrouillées avec un lockfile pour utiliser `npm ci`.

Exemple de `.dockerignore` à placer dans le contexte :

```text
node_modules
.git
.angular
dist
coverage
.env
.env.*
```

Ne jamais intégrer de véritables secrets dans une image, y compris via ARG ou ENV.

### Modifier et reconstruire

```bash
docker build -t mon-api:1.1 .
docker rm -f api
docker run -d --name api -p 127.0.0.1:3000:3000 mon-api:1.1
```

Reconstruire une image ne modifie pas les conteneurs existants : il faut les recréer.

## 7. Distribution (complément au jour 1)

```bash
docker save -o mon-api.tar mon-api:1.1
docker load -i mon-api.tar
```

Registry local de démonstration, sans compte Docker Hub :

```bash
docker run -d --name registry -p 127.0.0.1:5000:5000 registry:2
docker tag mon-api:1.1 localhost:5000/mon-api:1.1
docker push localhost:5000/mon-api:1.1
docker pull localhost:5000/mon-api:1.1
docker rm -f -v registry
```

Un registry professionnel nécessite notamment authentification, TLS et stockage persistant. Les images publiques sont accessibles sans compte sous réserve des limites du registre.

## 8. Points de vigilance

- Un port hôte ne peut pas être utilisé deux fois sur la même adresse.
- Un conteneur actif n'est pas forcément un service fonctionnel.
- Les variables et ports d'un conteneur se configurent à sa création ; recréer le conteneur pour les modifier.
- Ne pas utiliser `docker system prune -a` sans comprendre ce qui sera supprimé.
- Pour le TP Angular/Node/PostgreSQL : le navigateur utilise `localhost:3000`, le backend utilise `db:5432` sur le réseau Docker.

Projet de formation : https://github.com/titoms/docker-training
Documentation : https://docs.docker.com/reference/cli/docker/ et https://docs.docker.com/reference/dockerfile/

## 9. Manipulations supplémentaires du jour 1

### Deux serveurs Apache indépendants

```bash
docker run -d --name apache1 -p 127.0.0.1:8081:80 httpd:2.4
docker run -d --name apache2 -p 127.0.0.1:8082:80 httpd:2.4
docker exec -it apache1 sh
```

Dans le conteneur :

```sh
echo '<h1>Serveur 1</h1>' > /usr/local/apache2/htdocs/index.html
exit
```

```bash
docker stop apache1
docker start apache1
docker diff apache1
docker rm -f apache1 apache2
```

### API Flask minimale

`app.py` :

```python
import os
from flask import Flask
app = Flask(__name__)

@app.get('/')
def home():
    return {'message': os.getenv('MESSAGE', 'Bonjour Docker')}

@app.get('/health')
def health():
    return {'status': 'ok'}
```

`requirements.txt` : `Flask==3.1.0` (version de l'exemple de cours, à actualiser pour un vrai projet).

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
EXPOSE 8000
CMD ["flask", "--app", "app", "run", "--host=0.0.0.0", "--port=8000"]
```

```bash
docker build -t demo-python:1.0 .
docker run --rm -d --name python-api -p 127.0.0.1:8000:8000 -e MESSAGE=Bonjour demo-python:1.0
docker logs python-api
docker rm -f python-api
```

Flask intégré et `ng serve` sont des serveurs de développement.

### TP 2 : Angular, Node.js, PostgreSQL sans Compose

Dépôt : https://github.com/titoms/docker-training. Les Dockerfiles sont à créer dans les dossiers correspondants. Backend : Dockerfile Node de la section 6. Frontend : même structure, mais `EXPOSE 4200` et `CMD ["npm", "start", "--", "--host", "0.0.0.0", "--port", "4200"]`.

```bash
git clone https://github.com/titoms/docker-training
cd docker-training
docker build -t workshop-api:1.0 ./backend
docker build -t workshop-front:1.0 ./frontend
docker network create workshop-network
docker run -d --name db --network workshop-network -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=workshop postgres:17
docker exec db pg_isready -U postgres -d workshop
```

Attendre que PostgreSQL accepte les connexions :

```bash
docker run -d --name api --network workshop-network -p 127.0.0.1:3000:3000 -e STORAGE=postgres -e DATABASE_URL=postgres://postgres:postgres@db:5432/workshop workshop-api:1.0
docker run -d --name frontend --network workshop-network -p 127.0.0.1:4200:4200 workshop-front:1.0
docker exec db psql -U postgres -d workshop -c "SELECT * FROM tasks;"
```

Navigateur : http://localhost:4200 ; API : http://localhost:3000/health et /api/tasks. Sans `STORAGE=postgres`, le backend utilise la mémoire. Angular appelle l'API depuis le navigateur, pas depuis son conteneur.

### Adminer (facultatif)

```bash
docker run -d --name adminer --network workshop-network -p 127.0.0.1:8085:8080 adminer
```

Sur http://localhost:8085 : système PostgreSQL, serveur `db`, utilisateur/mot de passe `postgres`, base `workshop`.

# Jour 2 - Volumes, Compose et production

## 10. Volumes et bind mounts

```bash
docker volume ls
docker volume create demo-data
docker volume inspect demo-data
docker run --rm -v demo-data:/data alpine sh -c 'echo Bonjour > /data/message.txt'
docker run --rm -v demo-data:/data alpine cat /data/message.txt
docker volume rm demo-data
```

Le volume survit à la suppression du conteneur. Un bind mount utilise un dossier de l'hôte. Créer `site/index.html` puis lancer depuis le parent (Bash ou PowerShell) :

```bash
docker run -d --name bind-demo -p 127.0.0.1:8080:80 -v "${PWD}/site:/usr/share/nginx/html:ro" nginx:alpine
docker exec bind-demo id
docker exec bind-demo ls -l /usr/share/nginx/html
docker rm -f bind-demo
```

Modifier le HTML local et actualiser la page. `:ro` interdit l'écriture via ce montage. Les UID/GID et permissions restent importants ; éviter `chmod 777` comme solution générale. Un montage masque les fichiers déjà présents au chemin cible. Pour PostgreSQL 17 : `/var/lib/postgresql/data`. L'image peut créer un volume anonyme si aucun volume n'est fourni.

## 11. Sauvegarde/restauration

Avec le conteneur `db` du TP :

```bash
docker exec db pg_dump -U postgres -d workshop -f /tmp/backup.sql
docker cp db:/tmp/backup.sql ./backup.sql
docker exec db createdb -U postgres workshop_restore
docker exec db psql -v ON_ERROR_STOP=1 -U postgres -d workshop_restore -f /tmp/backup.sql
docker exec db psql -U postgres -d workshop_restore -c 'SELECT * FROM tasks;'
```

Choisir une base de restauration neuve. Pour une base active, préférer une sauvegarde logique à une copie brute des fichiers. Pour un volume générique, exemple après création et remplissage de `demo-data` :

```bash
docker run --rm -v demo-data:/data:ro -v "${PWD}:/backup" alpine tar -czf /backup/data.tar.gz -C /data .
docker volume create restored-data
docker run --rm -v restored-data:/data -v "${PWD}:/backup:ro" alpine tar -xzf /backup/data.tar.gz -C /data .
```

## 12. Docker Compose V2 : commandes quotidiennes

| Commande | Fonction |
|---|---|
| `docker compose config` | Valider et afficher la configuration résolue (peut afficher des secrets) |
| `docker compose up -d --build` | Construire et démarrer |
| `docker compose up -d api` | Appliquer les changements au service API |
| `docker compose ps -a` | État des conteneurs |
| `docker compose logs -f api` | Suivre les logs |
| `docker compose exec api sh` | Ouvrir un shell |
| `docker compose run --rm api npm ci` | Exécuter une commande ponctuelle |
| `docker compose stop` / `start` | Arrêter / redémarrer les conteneurs existants |
| `docker compose restart api` | Redémarrer sans appliquer une nouvelle configuration |
| `docker compose build api` | Reconstruire l'image |
| `docker compose pull` | Récupérer les images |
| `docker compose down` | Supprimer conteneurs et réseaux du projet |
| `docker compose down -v` | Supprimer aussi les volumes gérés par le projet : DESTRUCTIF |
| `docker compose -f compose.prod.yaml up -d --build` | Démarrer avec un fichier spécifique |

## 13. Stack Compose de référence (TP 3)

Avant la migration : sauvegarder la base manuelle, arrêter/supprimer les conteneurs manuels `frontend`, `api`, `db` uniquement après vérification. Le nouveau volume Compose est distinct de l'ancien volume anonyme. Restaurer les données si nécessaire avant de démarrer l'API (éviter les conflits de tables déjà créées).

`.env` et `.env.example` (exemple local ; ignorer `.env` dans Git) :

```dotenv
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=workshop
CORS_ORIGIN=http://localhost:4200
```

`compose.yaml` :

```yaml
services:
  frontend:
    build: ./frontend
    ports:
      - "127.0.0.1:4200:4200"
    volumes:
      - ./frontend:/app
      - frontend-modules:/app/node_modules
    command: ["npm", "start", "--", "--host", "0.0.0.0", "--poll", "1000"]
    networks: [front-network]
  api:
    build: ./backend
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      STORAGE: postgres
      DATABASE_URL: postgres://${DB_USER}:${DB_PASSWORD}@db:5432/${DB_NAME}
      CORS_ORIGIN: ${CORS_ORIGIN:-http://localhost:4200}
    volumes:
      - ./backend:/app
      - backend-modules:/app/node_modules
    command: ["npm", "run", "dev"]
    networks: [front-network, back-network]
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 10s
      timeout: 5s
      retries: 5
    mem_limit: 512m
    cpus: 0.5
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    volumes:
      - db-data:/var/lib/postgresql/data
    networks: [back-network]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $$POSTGRES_USER -d $$POSTGRES_DB"]
      interval: 5s
      timeout: 3s
      retries: 10
volumes:
  db-data:
  frontend-modules:
  backend-modules:
networks:
  front-network:
  back-network:
```

`.env` sert à l'interpolation Compose ; `environment` injecte les variables ; `env_file` charge des variables dans le conteneur. `$$` laisse le shell du conteneur interpréter la variable. Encoder les caractères spéciaux dans une URL de connexion. Modifier les variables POSTGRES_* ne reconfigure pas automatiquement une base déjà initialisée.

```bash
docker compose config
docker compose up -d --build
docker compose ps
docker compose exec db psql -U postgres -d workshop -c 'SELECT * FROM tasks;'
docker compose exec api node -e "require('dns').lookup('db', console.log)"
docker compose exec frontend node -e "require('dns').lookup('db', console.log)"
```

Le dernier test DNS doit échouer. Modifier `frontend/src/app/app.html` et `backend/src/index.js` pour tester le hot reload. Si le watch Node ne réagit pas sur Docker Desktop, vérifier la propagation des fichiers ou utiliser un watcher avec polling. Après modification des dépendances, réinstaller dans les volumes dédiés (`docker compose run --rm api npm ci`, idem frontend, puis redémarrer le service). Ne pas supprimer le volume de la BDD pour résoudre un problème de dépendances.

Créer des tâches, exécuter `docker compose down` puis `docker compose up -d` et vérifier la persistance.

## 14. Production : Angular multi-stage

`frontend/Dockerfile.prod` :

```dockerfile
FROM node:22-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM nginx:alpine
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80
```

```bash
docker build --target builder -f frontend/Dockerfile.prod -t angular-builder ./frontend
docker run --rm angular-builder ls -R /app/dist
docker build -f frontend/Dockerfile.prod -t workshop-front:prod ./frontend
docker run --rm -d --name frontend-prod -p 127.0.0.1:8080:80 workshop-front:prod
docker images
```

Vérifier le chemin `dist/frontend/browser` selon le projet. Avec l'URL API absolue du dépôt initial, définir `CORS_ORIGIN=http://localhost:8080` dans `.env` et recréer l'API (`docker compose up -d api`). Le frontend de dev n'est alors plus autorisé ; restaurer la valeur 4200 ensuite. Ce test local n'est pas un déploiement public sécurisé. Arrêter `frontend-prod` avant de réutiliser le port.

### Variante reverse proxy (pour aller plus loin)

Modifier `frontend/src/app/app.ts` : `const API_URL = '/api/tasks';`. Dans `frontend/nginx.conf` :

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    location / { try_files $uri $uri/ /index.html; }
    location /api/ { proxy_pass http://api:3000; }
}
```

Ajouter `COPY nginx.conf /etc/nginx/conf.d/default.conf` au stage Nginx. Pour le développement Angular, ajouter `frontend/proxy.conf.json` :

```json
{"/api/**": {"target": "http://api:3000", "secure": false, "changeOrigin": true}}
```

Ajouter `--proxy-config proxy.conf.json` à la commande Angular. Créer un `compose.prod.yaml` autonome en reprenant le Compose précédent : supprimer les montages de sources et node_modules, supprimer les commandes dev, remplacer le build frontend par `context: ./frontend` et `dockerfile: Dockerfile.prod`, publier `127.0.0.1:8080:80`, retirer `ports` de l'API. Garder les réseaux et le volume db-data. Arrêter le Compose de dev avant de lancer celui de prod dans le même projet. Pour des environnements indépendants, utiliser des noms de projet distincts (`-p`) et des ports différents.

## 15. Santé, ressources et dépannage

```bash
docker compose ps
docker compose logs --tail 30 api
docker stats --no-stream
docker inspect api
docker update --memory=256m --memory-swap=256m --cpus=0.5 api
```

La dernière commande concerne le conteneur manuel nommé `api`. Pour Compose, préférer déclarer `mem_limit` et `cpus` dans le YAML. Un healthcheck `unhealthy` ne provoque pas à lui seul un redémarrage. `/health` du projet vérifie la réponse HTTP, pas la connexion DB. `depends_on: service_healthy` gère la disponibilité initiale, pas les pannes ultérieures.

Rotation de logs dans un service :

```yaml
logging:
  driver: json-file
  options:
    max-size: "10m"
    max-file: "3"
```

## 16. CI et distribution (complément)

`docker login REGISTRY` pour un registre authentifié ; ne pas inscrire les tokens dans les Dockerfiles. Exemple local en section 7. Le tag peut changer, le digest identifie le contenu.

Exemple de smoke test Bash, depuis le dépôt avec le Dockerfile backend :

```bash
#!/usr/bin/env bash
set -euo pipefail
docker build -t ci-api ./backend
docker run -d --name ci-api ci-api
trap 'docker rm -f ci-api' EXIT
for i in {1..20}; do
  if docker exec ci-api node -e "fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"; then break; fi
  sleep 1
done
docker exec ci-api node -e "fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
```

Enregistrer comme `scripts/ci.sh`. Exemple `.gitlab-ci.yml` (runner Linux disposant de Docker et Bash) :

```yaml
stages: [test]
build-and-test:
  stage: test
  script:
    - bash scripts/ci.sh
```

Équivalent GitHub Actions dans `.github/workflows/ci.yml` :

```yaml
name: Docker CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: bash scripts/ci.sh
```

Exemples pédagogiques à valider sur le runner ; ne constituent pas une CD ni un test PostgreSQL complet.

## 17. Bonus et nettoyage ciblé

- Tester deux instances du frontend : utiliser des ports distincts et configurer CORS en conséquence.
- Exécuter Node sans root : ajouter `USER node` avant CMD et vérifier les droits des fichiers nécessaires.
- Tester le réseau : `docker network inspect NOM`, `docker network connect NOM CONTENEUR`, `docker network disconnect NOM CONTENEUR`.
- Réplication : `docker compose up -d --scale api=3` seulement si aucun `container_name` fixe ni port hôte fixe ne bloque les répliques ; prévoir un proxy/load balancer.
- Vérifier l'espace : `docker system df` ; nettoyer uniquement les ressources identifiées (`docker rm`, `docker image rm`, `docker volume rm`).

## 18. Pour aller plus loin

- Docker : https://docs.docker.com/
- Compose : https://docs.docker.com/compose/
- Dockerfile : https://docs.docker.com/reference/dockerfile/
- Images officielles : https://hub.docker.com/search?image_filter=official
- GitLab CI : https://docs.gitlab.com/ci/
- GitHub Actions : https://docs.github.com/actions
- Kubernetes : https://kubernetes.io/docs/concepts/
- Nginx : https://nginx.org/en/docs/

Les commandes des supports sont des exemples à adapter aux versions, aux ports et aux fichiers locaux. Les configurations complémentaires n'ont pas été exécutées dans ce document.
