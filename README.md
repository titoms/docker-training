# docker-workshop

Petite application de gestion de tâches, à conteneuriser pendant la formation Docker.

| Dossier | Contenu | Port |
|---|---|---|
| `frontend/` | Angular 21 (standalone, TypeScript) | 4200 |
| `backend/` | Node.js + Express (JavaScript) | 3000 |
| `examples/python/` | API Flask minimale | 8000 |

> Aucun Dockerfile, `.dockerignore` ni `docker-compose.yml` n'est fourni : c'est à vous de les écrire.

## Prérequis

Node.js ≥ 22 et npm. Python 3 pour l'exemple Flask.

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
| `CORS_ORIGIN` | `http://localhost:4200` | Origine autorisée |

Mode PostgreSQL (jour 2) : la table `tasks` est créée automatiquement au démarrage.

```bash
STORAGE=postgres DATABASE_URL=postgres://user:pass@localhost:5432/tasks npm start
```

## Démarrer le frontend

```bash
cd frontend
npm install
npm start        # ng serve, http://localhost:4200
```

- `npm run build` : génère `dist/frontend`
- Dans un conteneur : `npm start -- --host 0.0.0.0 --port 4200`

Le navigateur appelle l'API en dur sur `http://localhost:3000/api/tasks` (`src/app/app.ts`). Aucune variable d'environnement côté frontend.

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
