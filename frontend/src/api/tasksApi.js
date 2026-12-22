const rawApiUrl = import.meta.env.VITE_API_URL;
const API_BASE =
  rawApiUrl !== undefined ? rawApiUrl.replace(/\/$/, '') : 'http://localhost:3000';
const TASKS_URL = `${API_BASE}/api/tasks`;

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Ocurrió un error al comunicarse con la API');
  }
  return data;
};

export const fetchTasks = async () => {
  const response = await fetch(TASKS_URL);
  return handleResponse(response);
};

export const createTask = async (taskData) => {
  const response = await fetch(TASKS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData),
  });
  return handleResponse(response);
};

export const updateTask = async (id, taskData) => {
  const response = await fetch(`${TASKS_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData),
  });
  return handleResponse(response);
};

export const deleteTask = async (id) => {
  const response = await fetch(`${TASKS_URL}/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
};
