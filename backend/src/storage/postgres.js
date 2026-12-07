import pg from 'pg';

// Stockage PostgreSQL : la table est créée automatiquement au démarrage.
export function createPostgresStorage(databaseUrl) {
  if (!databaseUrl) throw new Error('DATABASE_URL est requis quand STORAGE=postgres');
  const pool = new pg.Pool({ connectionString: databaseUrl });

  async function waitForDb(retries = 15) {
    for (let i = 1; i <= retries; i++) {
      try {
        await pool.query('SELECT 1');
        return;
      } catch (err) {
        if (i === retries) throw err;
        console.log(`PostgreSQL pas prêt (${i}/${retries}), nouvel essai dans 2s...`);
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }

  return {
    async init() {
      await waitForDb();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS tasks (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          done BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
    },
    async list() {
      const { rows } = await pool.query('SELECT * FROM tasks ORDER BY id');
      return rows;
    },
    async create(title) {
      const { rows } = await pool.query('INSERT INTO tasks (title) VALUES ($1) RETURNING *', [title]);
      return rows[0];
    },
    async update(id, fields) {
      const { rows } = await pool.query(
        `UPDATE tasks
         SET title = COALESCE($2, title), done = COALESCE($3, done)
         WHERE id = $1 RETURNING *`,
        [id, fields.title ?? null, fields.done ?? null]
      );
      return rows[0] ?? null;
    },
    async remove(id) {
      const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
      return rowCount > 0;
    },
  };
}
