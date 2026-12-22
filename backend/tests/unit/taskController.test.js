jest.mock('../../src/repositories/taskRepository');

const taskRepository = require('../../src/repositories/taskRepository');
const taskController = require('../../src/controllers/taskController');

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('taskController (Pruebas Unitarias)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getTasks', () => {
    it('debe responder 200 con la lista de tareas', async () => {
      const mockTasks = [{ id: 1, title: 'Tarea A' }];
      taskRepository.findAll.mockResolvedValue(mockTasks);
      const res = createMockRes();

      await taskController.getTasks({}, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockTasks);
    });

    it('debe responder 500 ante un error inesperado del repositorio', async () => {
      taskRepository.findAll.mockRejectedValue(new Error('DB down'));
      const res = createMockRes();

      await taskController.getTasks({}, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Error interno del servidor' });
    });
  });

  describe('getTaskById', () => {
    it('debe responder 200 con la tarea encontrada', async () => {
      const mockTask = { id: 1, title: 'Tarea 1' };
      taskRepository.findById.mockResolvedValue(mockTask);
      const res = createMockRes();

      await taskController.getTaskById({ params: { id: '1' } }, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockTask);
    });

    it('debe responder 404 cuando la tarea no existe', async () => {
      taskRepository.findById.mockResolvedValue(null);
      const res = createMockRes();

      await taskController.getTaskById({ params: { id: '99' } }, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Tarea no encontrada' });
    });
  });

  describe('createTask', () => {
    it('debe responder 201 con la tarea creada', async () => {
      const mockCreated = {
        id: 1,
        title: 'Nueva tarea',
        description: '',
        priority: 'medium',
        status: 'pending',
      };
      taskRepository.create.mockResolvedValue(mockCreated);
      const res = createMockRes();

      await taskController.createTask({ body: { title: 'Nueva tarea' } }, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockCreated);
    });

    it('debe responder 400 cuando falla la validación del título', async () => {
      const res = createMockRes();

      await taskController.createTask({ body: { title: '' } }, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'El título de la tarea es obligatorio',
      });
    });
  });

  describe('updateTask', () => {
    it('debe responder 200 con la tarea actualizada', async () => {
      const existing = {
        id: 1,
        title: 'Inicial',
        description: '',
        priority: 'medium',
        status: 'pending',
      };
      const updated = { ...existing, status: 'completed' };
      taskRepository.findById.mockResolvedValue(existing);
      taskRepository.update.mockResolvedValue(updated);
      const res = createMockRes();

      await taskController.updateTask(
        { params: { id: '1' }, body: { status: 'completed' } },
        res
      );

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(updated);
    });

    it('debe responder 400 cuando el ID es inválido', async () => {
      const res = createMockRes();

      await taskController.updateTask(
        { params: { id: 'invalido' }, body: { status: 'completed' } },
        res
      );

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('deleteTask', () => {
    it('debe responder 200 al eliminar una tarea existente', async () => {
      const deleted = { id: 1, title: 'Eliminada' };
      taskRepository.remove.mockResolvedValue(deleted);
      const res = createMockRes();

      await taskController.deleteTask({ params: { id: '1' } }, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Tarea eliminada correctamente',
        task: deleted,
      });
    });

    it('debe responder 404 cuando la tarea a eliminar no existe', async () => {
      taskRepository.remove.mockResolvedValue(null);
      const res = createMockRes();

      await taskController.deleteTask({ params: { id: '404' } }, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Tarea no encontrada' });
    });
  });
});
