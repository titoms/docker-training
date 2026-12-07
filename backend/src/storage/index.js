import { createMemoryStorage } from './memory.js';
import { createPostgresStorage } from './postgres.js';

export function createStorage() {
  const mode = process.env.STORAGE || 'memory';
  if (mode === 'postgres') return createPostgresStorage(process.env.DATABASE_URL);
  if (mode === 'memory') return createMemoryStorage();
  throw new Error(`STORAGE inconnu : "${mode}" (memory ou postgres)`);
}
