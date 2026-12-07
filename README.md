# docker-workshop

Petite application de gestion de tâches, à conteneuriser pendant la formation Docker.

| Dossier | Contenu | Port |
|---|---|---|
| `frontend/` | React + Vite (JavaScript) | 5173 |
| `backend/` | Node.js + Express (JavaScript) | 3000 |
| `examples/python/` | API Flask minimale | 8000 |

> Aucun Dockerfile, `.dockerignore` ni `docker-compose.yml` n'est fourni : c'est à vous de les écrire.

## Prérequis

Node.js ≥ 22.12 (ou 20.19+) et npm. Python 3 pour l'exemple Flask.

## Démarrer le backend

```bash
cd backend
npm install
npm run dev      # hot reload (node --watch)
# ou : npm start
```

Test : <http://localhost:3000/health>

### Variables d'environnement (backend)

| Variable | Défaut | Rôle |
|---|---|---|
| `PORT` | `3000` | Port d'écoute (sur `0.0.0.0`) |
| `STORAGE` | `memory` | `memory` ou `postgres` |
| `DATABASE_URL` | - | Requis si `STORAGE=postgres` |
| `CORS_ORIGIN` | `*` | Origine autorisée |

Mode PostgreSQL (jour 2) : la table `tasks` est créée automatiquement au démarrage.

```bash
STORAGE=postgres DATABASE_URL=postgres://user:pass@localhost:5432/tasks npm start
```

## Démarrer le frontend

```bash
cd frontend
npm install
npm run dev      # hot reload, http://localhost:5173
```

- `npm run build` : génère `dist/`
- `npm start` : sert le build (`vite preview`, port 5173)

L'URL de l'API est lue au **build/démarrage** via `VITE_API_URL` (défaut `http://localhost:3000`). Elle est utilisée par le navigateur, pas par le conteneur frontend.

```bash
VITE_API_URL=http://localhost:3000 npm run dev
```

Hot reload avec volume monté sous Windows/macOS : `CHOKIDAR_USEPOLLING=true`.

## API

| Méthode | Route | Corps | Réponse |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/api/tasks` | - | liste des tâches |
| POST | `/api/tasks` | `{ "title": "..." }` | 201 + tâche |
| PATCH | `/api/tasks/:id` | `{ "done": true }` (et/ou `title`) | tâche mise à jour |
| DELETE | `/api/tasks/:id` | - | 204 |

Tâche : `{ id, title, done, created_at }`.

## Exemple Python

```bash
cd examples/python
python -m venv .venv
# Linux/macOS : source .venv/bin/activate   |   Windows : .venv\Scripts\activate
pip install -r requirements.txt
python app.py    # http://localhost:8000/health
```
