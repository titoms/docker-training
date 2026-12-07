import express from 'express';
import cors from 'cors';
import { createStorage } from './storage/index.js';

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:4200';

const storage = createStorage();
const app = express();

// Express 4 ne gère pas les erreurs async : on les transmet au gestionnaire d'erreur
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', storage: process.env.STORAGE || 'memory' });
});

app.get('/api/tasks', wrap(async (req, res) => {
  res.json(await storage.list());
}));

app.post('/api/tasks', wrap(async (req, res) => {
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  if (!title) return res.status(400).json({ error: 'title est requis' });
  res.status(201).json(await storage.create(title));
}));

app.patch('/api/tasks/:id', wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'id invalide' });

  const fields = {};
  if (req.body.done !== undefined) {
    if (typeof req.body.done !== 'boolean') return res.status(400).json({ error: 'done doit être un booléen' });
    fields.done = req.body.done;
  }
  if (req.body.title !== undefined) {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    if (!title) return res.status(400).json({ error: 'title invalide' });
    fields.title = title;
  }

  const task = await storage.update(id, fields);
  if (!task) return res.status(404).json({ error: 'tâche introuvable' });
  res.json(task);
}));

app.delete('/api/tasks/:id', wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'id invalide' });
  const removed = await storage.remove(id);
  if (!removed) return res.status(404).json({ error: 'tâche introuvable' });
  res.status(204).end();
}));

// Gestionnaire d'erreur central
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'erreur serveur' });
});

await storage.init();
app.listen(PORT, HOST, () => {
  console.log(`API prête sur http://${HOST}:${PORT} (storage=${process.env.STORAGE || 'memory'})`);
});
