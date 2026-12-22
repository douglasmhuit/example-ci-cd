const taskService = require('../services/taskService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  const message =
    statusCode >= 500 ? 'Error interno del servidor' : error.message;
  return res.status(statusCode).json({ error: message });
};

const getTasks = async (req, res) => {
  try {
    const tasks = await taskService.getAllTasks();
    return res.status(200).json(tasks);
  } catch (error) {
    return handleError(res, error);
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.params.id);
    return res.status(200).json(task);
  } catch (error) {
    return handleError(res, error);
  }
};

const createTask = async (req, res) => {
  try {
    const task = await taskService.createTask(req.body);
    return res.status(201).json(task);
  } catch (error) {
    return handleError(res, error);
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.body);
    return res.status(200).json(task);
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await taskService.deleteTask(req.params.id);
    return res.status(200).json({
      message: 'Tarea eliminada correctamente',
      task,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
