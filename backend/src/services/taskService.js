const taskRepository = require('../repositories/taskRepository');

const VALID_PRIORITIES = ['low', 'medium', 'high'];
const VALID_STATUSES = ['pending', 'in_progress', 'completed'];
const MIN_TITLE_LENGTH = 3;
const MAX_TITLE_LENGTH = 150;

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const parseTaskId = (rawId) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw createHttpError('El ID de la tarea debe ser un número entero positivo', 400);
  }
  return id;
};

const validateTitle = (title) => {
  if (typeof title !== 'string' || title.trim().length === 0) {
    throw createHttpError('El título de la tarea es obligatorio', 400);
  }

  const trimmedTitle = title.trim();
  if (trimmedTitle.length < MIN_TITLE_LENGTH) {
    throw createHttpError(
      `El título debe tener al menos ${MIN_TITLE_LENGTH} caracteres`,
      400
    );
  }

  if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    throw createHttpError(
      `El título no puede superar los ${MAX_TITLE_LENGTH} caracteres`,
      400
    );
  }

  return trimmedTitle;
};

const validatePriority = (priority) => {
  if (!VALID_PRIORITIES.includes(priority)) {
    throw createHttpError(
      `La prioridad debe ser una de: ${VALID_PRIORITIES.join(', ')}`,
      400
    );
  }
  return priority;
};

const validateStatus = (status) => {
  if (!VALID_STATUSES.includes(status)) {
    throw createHttpError(
      `El estado debe ser uno de: ${VALID_STATUSES.join(', ')}`,
      400
    );
  }
  return status;
};

const getAllTasks = async () => taskRepository.findAll();

const getTaskById = async (rawId) => {
  const id = parseTaskId(rawId);
  const task = await taskRepository.findById(id);
  if (!task) {
    throw createHttpError('Tarea no encontrada', 404);
  }
  return task;
};

const createTask = async (payload = {}) => {
  const title = validateTitle(payload.title);
  const description =
    typeof payload.description === 'string' ? payload.description.trim() : '';

  // Regla de negocio: asignar prioridad y estado por defecto cuando no se envían
  const priority = payload.priority
    ? validatePriority(payload.priority)
    : 'medium';
  const status = payload.status ? validateStatus(payload.status) : 'pending';

  return taskRepository.create({
    title,
    description,
    priority,
    status,
  });
};

const updateTask = async (rawId, payload = {}) => {
  const id = parseTaskId(rawId);
  const existingTask = await taskRepository.findById(id);

  if (!existingTask) {
    throw createHttpError('Tarea no encontrada', 404);
  }

  const hasTitle = payload.title !== undefined;
  const hasDescription = payload.description !== undefined;
  const hasPriority = payload.priority !== undefined;
  const hasStatus = payload.status !== undefined;

  if (!hasTitle && !hasDescription && !hasPriority && !hasStatus) {
    throw createHttpError('Debe proporcionar al menos un campo para actualizar', 400);
  }

  const updatedData = {
    title: hasTitle ? validateTitle(payload.title) : existingTask.title,
    description: hasDescription
      ? typeof payload.description === 'string'
        ? payload.description.trim()
        : ''
      : existingTask.description,
    priority: hasPriority
      ? validatePriority(payload.priority)
      : existingTask.priority,
    status: hasStatus ? validateStatus(payload.status) : existingTask.status,
  };

  return taskRepository.update(id, updatedData);
};

const deleteTask = async (rawId) => {
  const id = parseTaskId(rawId);
  const deletedTask = await taskRepository.remove(id);

  if (!deletedTask) {
    throw createHttpError('Tarea no encontrada', 404);
  }

  return deletedTask;
};

module.exports = {
  VALID_PRIORITIES,
  VALID_STATUSES,
  MIN_TITLE_LENGTH,
  MAX_TITLE_LENGTH,
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
