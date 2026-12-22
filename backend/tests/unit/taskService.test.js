jest.mock('../../src/repositories/taskRepository');

const taskRepository = require('../../src/repositories/taskRepository');
const taskService = require('../../src/services/taskService');

describe('taskService (Pruebas Unitarias)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllTasks', () => {
    it('debe retornar todas las tareas desde el repositorio', async () => {
      const mockTasks = [
        { id: 1, title: 'Estudiar Jest', priority: 'high', status: 'pending' },
        { id: 2, title: 'Configurar Docker', priority: 'medium', status: 'completed' },
      ];
      taskRepository.findAll.mockResolvedValue(mockTasks);

      const result = await taskService.getAllTasks();

      expect(taskRepository.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockTasks);
    });
  });

  describe('getTaskById', () => {
    it('debe retornar la tarea cuando el ID es válido y existe', async () => {
      const mockTask = { id: 1, title: 'Tarea 1', priority: 'low', status: 'pending' };
      taskRepository.findById.mockResolvedValue(mockTask);

      const result = await taskService.getTaskById('1');

      expect(taskRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockTask);
    });

    it('debe lanzar error 400 cuando el ID no es un entero positivo', async () => {
      await expect(taskService.getTaskById('abc')).rejects.toMatchObject({
        statusCode: 400,
      });
      await expect(taskService.getTaskById('0')).rejects.toMatchObject({
        statusCode: 400,
      });
      expect(taskRepository.findById).not.toHaveBeenCalled();
    });

    it('debe lanzar error 404 cuando la tarea no existe', async () => {
      taskRepository.findById.mockResolvedValue(null);

      await expect(taskService.getTaskById(99)).rejects.toMatchObject({
        statusCode: 404,
        message: 'Tarea no encontrada',
      });
    });
  });

  describe('createTask', () => {
    it('debe crear una tarea aplicando prioridad y estado por defecto', async () => {
      const createdTask = {
        id: 1,
        title: 'Preparar clase de QA',
        description: '',
        priority: 'medium',
        status: 'pending',
      };
      taskRepository.create.mockResolvedValue(createdTask);

      const result = await taskService.createTask({
        title: '  Preparar clase de QA  ',
      });

      expect(taskRepository.create).toHaveBeenCalledWith({
        title: 'Preparar clase de QA',
        description: '',
        priority: 'medium',
        status: 'pending',
      });
      expect(result).toEqual(createdTask);
    });

    it('debe crear una tarea con prioridad, estado y descripción explícitos', async () => {
      const input = {
        title: 'Desplegar en AWS',
        description: '  Usar EC2 t2.micro  ',
        priority: 'high',
        status: 'in_progress',
      };
      taskRepository.create.mockResolvedValue({ id: 2, ...input, description: 'Usar EC2 t2.micro' });

      await taskService.createTask(input);

      expect(taskRepository.create).toHaveBeenCalledWith({
        title: 'Desplegar en AWS',
        description: 'Usar EC2 t2.micro',
        priority: 'high',
        status: 'in_progress',
      });
    });

    it('debe lanzar error 400 cuando el título está vacío o falta', async () => {
      await expect(taskService.createTask()).rejects.toMatchObject({
        statusCode: 400,
        message: 'El título de la tarea es obligatorio',
      });
      await expect(taskService.createTask({ title: '   ' })).rejects.toMatchObject({
        statusCode: 400,
        message: 'El título de la tarea es obligatorio',
      });
      expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('debe lanzar error 400 cuando el título es demasiado corto', async () => {
      await expect(taskService.createTask({ title: 'ab' })).rejects.toMatchObject({
        statusCode: 400,
      });
      expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('debe lanzar error 400 cuando el título supera 150 caracteres', async () => {
      const longTitle = 'a'.repeat(151);
      await expect(taskService.createTask({ title: longTitle })).rejects.toMatchObject({
        statusCode: 400,
      });
      expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('debe lanzar error 400 cuando la prioridad no es válida', async () => {
      await expect(
        taskService.createTask({ title: 'Tarea válida', priority: 'urgent' })
      ).rejects.toMatchObject({
        statusCode: 400,
      });
    });

    it('debe lanzar error 400 cuando el estado no es válido', async () => {
      await expect(
        taskService.createTask({ title: 'Tarea válida', status: 'archived' })
      ).rejects.toMatchObject({
        statusCode: 400,
      });
    });
  });

  describe('updateTask', () => {
    const existingTask = {
      id: 1,
      title: 'Título original',
      description: 'Desc original',
      priority: 'low',
      status: 'pending',
    };

    it('debe actualizar parcialmente preservando los demás campos', async () => {
      taskRepository.findById.mockResolvedValue(existingTask);
      taskRepository.update.mockResolvedValue({
        ...existingTask,
        status: 'completed',
      });

      const result = await taskService.updateTask(1, { status: 'completed' });

      expect(taskRepository.update).toHaveBeenCalledWith(1, {
        title: 'Título original',
        description: 'Desc original',
        priority: 'low',
        status: 'completed',
      });
      expect(result.status).toBe('completed');
    });

    it('debe actualizar título, descripción y prioridad correctamente', async () => {
      taskRepository.findById.mockResolvedValue(existingTask);
      taskRepository.update.mockResolvedValue({
        id: 1,
        title: 'Nuevo título',
        description: 'Nueva desc',
        priority: 'high',
        status: 'pending',
      });

      await taskService.updateTask(1, {
        title: '  Nuevo título  ',
        description: '  Nueva desc  ',
        priority: 'high',
      });

      expect(taskRepository.update).toHaveBeenCalledWith(1, {
        title: 'Nuevo título',
        description: 'Nueva desc',
        priority: 'high',
        status: 'pending',
      });
    });

    it('debe convertir descripción no-string a cadena vacía al actualizar', async () => {
      taskRepository.findById.mockResolvedValue(existingTask);
      taskRepository.update.mockResolvedValue({ ...existingTask, description: '' });

      await taskService.updateTask(1, { description: null });

      expect(taskRepository.update).toHaveBeenCalledWith(1, {
        title: existingTask.title,
        description: '',
        priority: existingTask.priority,
        status: existingTask.status,
      });
    });

    it('debe lanzar error 404 cuando la tarea a actualizar no existe', async () => {
      taskRepository.findById.mockResolvedValue(null);

      await expect(
        taskService.updateTask(55, { status: 'completed' })
      ).rejects.toMatchObject({
        statusCode: 404,
      });
    });

    it('debe lanzar error 400 cuando no se envía ningún campo a actualizar', async () => {
      taskRepository.findById.mockResolvedValue(existingTask);

      await expect(taskService.updateTask(1, {})).rejects.toMatchObject({
        statusCode: 400,
      });
    });
  });

  describe('deleteTask', () => {
    it('debe eliminar la tarea existente y retornarla', async () => {
      const removed = { id: 1, title: 'Borrar' };
      taskRepository.remove.mockResolvedValue(removed);

      const result = await taskService.deleteTask('1');

      expect(taskRepository.remove).toHaveBeenCalledWith(1);
      expect(result).toEqual(removed);
    });

    it('debe lanzar error 404 si la tarea no existe', async () => {
      taskRepository.remove.mockResolvedValue(null);

      await expect(taskService.deleteTask(77)).rejects.toMatchObject({
        statusCode: 404,
      });
    });

    it('debe lanzar error 400 si el ID es inválido', async () => {
      await expect(taskService.deleteTask(-5)).rejects.toMatchObject({
        statusCode: 400,
      });
    });
  });
});
