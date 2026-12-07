const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(path, options) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`Erreur API (${res.status})`);
  return res.status === 204 ? null : res.json();
}

export const getTasks = () => request('/api/tasks');
export const addTask = (title) => request('/api/tasks', { method: 'POST', body: JSON.stringify({ title }) });
export const setDone = (id, done) => request(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ done }) });
export const deleteTask = (id) => request(`/api/tasks/${id}`, { method: 'DELETE' });
