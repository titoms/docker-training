// Stockage en mémoire : les tâches disparaissent au redémarrage.
export function createMemoryStorage() {
  let tasks = [];
  let nextId = 1;

  return {
    async init() {},
    async list() {
      return tasks;
    },
    async create(title) {
      const task = { id: nextId++, title, done: false, created_at: new Date().toISOString() };
      tasks.push(task);
      return task;
    },
    async update(id, fields) {
      const task = tasks.find((t) => t.id === id);
      if (!task) return null;
      if (fields.title !== undefined) task.title = fields.title;
      if (fields.done !== undefined) task.done = fields.done;
      return task;
    },
    async remove(id) {
      const before = tasks.length;
      tasks = tasks.filter((t) => t.id !== id);
      return tasks.length < before;
    },
  };
}
