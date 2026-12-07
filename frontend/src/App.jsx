import { useEffect, useState } from 'react';
import { getTasks, addTask, setDone, deleteTask } from './api.js';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  // Exécute une action API puis recharge la liste
  async function run(action) {
    try {
      await action();
      setTasks(await getTasks());
      setError('');
    } catch (err) {
      setError(`${err.message} : l'API est-elle démarrée ?`);
    }
  }

  useEffect(() => {
    run(async () => {});
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    run(() => addTask(title));
    setTitle('');
  }

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <main className="app">
      <h1>Mes tâches</h1>
      <p className="subtitle">
        {tasks.length === 0 ? 'Rien à faire pour le moment.' : `${remaining} à faire sur ${tasks.length}`}
      </p>

      <form onSubmit={handleSubmit} className="form">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nouvelle tâche..."
          aria-label="Nouvelle tâche"
        />
        <button type="submit">Ajouter</button>
      </form>

      {error && <p className="error">{error}</p>}

      <ul className="list">
        {tasks.map((task) => (
          <li key={task.id} className={task.done ? 'done' : ''}>
            <label>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => run(() => setDone(task.id, !task.done))}
              />
              <span>{task.title}</span>
            </label>
            <button className="delete" onClick={() => run(() => deleteTask(task.id))} aria-label="Supprimer">
              ✕
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
