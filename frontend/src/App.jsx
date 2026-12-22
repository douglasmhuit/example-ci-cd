import { useEffect, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
} from './api/tasksApi';
import './App.css';

const PRIORITY_LABELS = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
};

const STATUS_LABELS = {
  pending: 'Pendiente',
  in_progress: 'En progreso',
  completed: 'Completada',
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState('medium');
  const [editStatus, setEditStatus] = useState('pending');

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las tareas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('El título de la tarea es obligatorio');
      return;
    }

    if (trimmedTitle.length < 3) {
      setError('El título debe tener al menos 3 caracteres');
      return;
    }

    try {
      setSubmitting(true);
      const newTask = await createTask({
        title: trimmedTitle,
        description: description.trim(),
        priority,
      });
      setTasks((prev) => [newTask, ...prev]);
      setTitle('');
      setDescription('');
      setPriority('medium');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleComplete = async (task) => {
    setError('');
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const updated = await updateTask(task.id, { status: nextStatus });
      setTasks((prev) =>
        prev.map((item) => (item.id === task.id ? updated : item))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditing = (task) => {
    setError('');
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditPriority(task.priority);
    setEditStatus(task.status);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
    setEditPriority('medium');
    setEditStatus('pending');
  };

  const handleSaveEdit = async (taskId) => {
    setError('');
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setError('El título de la tarea es obligatorio');
      return;
    }
    if (trimmedTitle.length < 3) {
      setError('El título debe tener al menos 3 caracteres');
      return;
    }

    try {
      const updated = await updateTask(taskId, {
        title: trimmedTitle,
        description: editDescription.trim(),
        priority: editPriority,
        status: editStatus,
      });
      setTasks((prev) =>
        prev.map((item) => (item.id === taskId ? updated : item))
      );
      cancelEditing();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    setError('');
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((item) => item.id !== taskId));
      if (editingId === taskId) {
        cancelEditing();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  return (
    <main className="app-container">
      <header className="app-header">
        <span className="badge-eyebrow">Fullstack · QA · Docker · AWS EC2 Nuevo Cambio</span>
        <h1>Gestor de Tareas</h1>
      </header>

      <section className="card">
        <h2>Crear nueva tarea</h2>
        <form
          className="task-form"
          onSubmit={handleCreateTask}
          noValidate
          data-cy="task-form"
        >
          <div className="form-row">
            <div className="field-group">
              <label htmlFor="task-title">Título</label>
              <input
                id="task-title"
                type="text"
                className="input-control"
                placeholder="Ej. Configurar pipeline en GitHub Actions"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                data-cy="task-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="task-priority">Prioridad</label>
              <select
                id="task-priority"
                className="input-control"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                data-cy="priority-select"
              >
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              data-cy="add-task-btn"
            >
              {submitting ? 'Guardando...' : 'Agregar tarea'}
            </button>
          </div>

          <div className="field-group">
            <label htmlFor="task-description">Descripción (opcional)</label>
            <input
              id="task-description"
              type="text"
              className="input-control"
              placeholder="Detalles adicionales de la tarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              data-cy="task-description-input"
            />
          </div>
        </form>

        {error && (
          <div className="alert-error" role="alert" data-cy="error-message">
            {error}
          </div>
        )}
      </section>

      <section className="card">
        <div className="list-header">
          <h2>Lista de tareas</h2>
          <span className="tasks-counter" data-cy="tasks-count">
            {completedCount}/{tasks.length} completadas
          </span>
        </div>

        {loading ? (
          <div className="empty-state">Cargando tareas...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state" data-cy="empty-state">
            No hay tareas registradas todavía. ¡Crea la primera arriba!
          </div>
        ) : (
          <ul className="task-list" data-cy="task-list">
            {tasks.map((task) => {
              const isCompleted = task.status === 'completed';
              const isEditing = editingId === task.id;

              return (
                <li
                  key={task.id}
                  className={`task-item ${isCompleted ? 'completed' : ''}`}
                  data-cy="task-item"
                >
                  {isEditing ? (
                    <div className="edit-form">
                      <div className="edit-row">
                        <input
                          type="text"
                          className="input-control"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Título de la tarea"
                          data-cy="edit-title-input"
                        />
                        <select
                          className="input-control"
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                          data-cy="edit-priority-select"
                        >
                          <option value="low">Baja</option>
                          <option value="medium">Media</option>
                          <option value="high">Alta</option>
                        </select>
                        <select
                          className="input-control"
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          data-cy="edit-status-select"
                        >
                          <option value="pending">Pendiente</option>
                          <option value="in_progress">En progreso</option>
                          <option value="completed">Completada</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        className="input-control"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Descripción (opcional)"
                        data-cy="edit-description-input"
                      />
                      <div className="edit-actions">
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => handleSaveEdit(task.id)}
                          data-cy="save-edit-btn"
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={cancelEditing}
                          data-cy="cancel-edit-btn"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="task-content">
                        <h3
                          className={`task-title ${
                            isCompleted ? 'is-completed' : ''
                          }`}
                          data-cy="task-title"
                        >
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="task-description">{task.description}</p>
                        )}
                        <div className="task-badges">
                          <span
                            className={`badge badge-priority-${task.priority}`}
                            data-cy="task-priority"
                          >
                            Prioridad: {PRIORITY_LABELS[task.priority] || task.priority}
                          </span>
                          <span
                            className={`badge badge-status-${task.status}`}
                            data-cy="task-status"
                          >
                            {STATUS_LABELS[task.status] || task.status}
                          </span>
                        </div>
                      </div>

                      <div className="task-actions">
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => handleToggleComplete(task)}
                          data-cy="toggle-complete-btn"
                        >
                          {isCompleted ? 'Reabrir' : 'Completar'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEditing(task)}
                          data-cy="edit-btn"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteTask(task.id)}
                          data-cy="delete-btn"
                        >
                          Eliminar
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;
