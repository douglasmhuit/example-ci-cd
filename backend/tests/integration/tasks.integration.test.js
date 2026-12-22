const request = require('supertest');
const app = require('../../src/app');
const { pool } = require('../../src/config/db');

describe('Tasks API (Pruebas de Integración con PostgreSQL)', () => {
  beforeEach(async () => {
    await pool.query('TRUNCATE TABLE tasks RESTART IDENTITY CASCADE');
  });

  afterEach(async () => {
    await pool.query('TRUNCATE TABLE tasks RESTART IDENTITY CASCADE');
  });

  afterAll(async () => {
    await pool.end();
  });

  it('GET /api/health debe responder 200 con estado ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('tasks-backend');
  });

  it('GET /api/tasks debe retornar un arreglo vacío inicialmente', async () => {
    const res = await request(app).get('/api/tasks');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('POST /api/tasks debe crear una tarea con valores por defecto en PostgreSQL', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Escribir pruebas de integración' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toMatchObject({
      id: 1,
      title: 'Escribir pruebas de integración',
      description: '',
      priority: 'medium',
      status: 'pending',
    });

    const listRes = await request(app).get('/api/tasks');
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0].title).toBe('Escribir pruebas de integración');
  });

  it('POST /api/tasks debe rechazar un título vacío con 400', async () => {
    const res = await request(app).post('/api/tasks').send({ title: '   ' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('El título de la tarea es obligatorio');
  });

  it('GET /api/tasks/:id debe retornar la tarea creada o 404 si no existe', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Consultar por ID', priority: 'high' });

    const found = await request(app).get(`/api/tasks/${created.body.id}`);
    expect(found.statusCode).toBe(200);
    expect(found.body.priority).toBe('high');

    const notFound = await request(app).get('/api/tasks/999');
    expect(notFound.statusCode).toBe(404);
  });

  it('PUT /api/tasks/:id debe actualizar una tarea existente', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Tarea inicial' });

    const updated = await request(app)
      .put(`/api/tasks/${created.body.id}`)
      .send({
        title: 'Tarea actualizada',
        priority: 'high',
        status: 'completed',
      });

    expect(updated.statusCode).toBe(200);
    expect(updated.body).toMatchObject({
      id: created.body.id,
      title: 'Tarea actualizada',
      priority: 'high',
      status: 'completed',
    });
  });

  it('PUT /api/tasks/:id debe responder 404 si el ID no existe y 400 si es inválido', async () => {
    const notFound = await request(app)
      .put('/api/tasks/999')
      .send({ status: 'completed' });
    expect(notFound.statusCode).toBe(404);

    const badRequest = await request(app)
      .put('/api/tasks/no-valido')
      .send({ status: 'completed' });
    expect(badRequest.statusCode).toBe(400);
  });

  it('DELETE /api/tasks/:id debe eliminar la tarea y confirmar que ya no existe', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Tarea a eliminar' });

    const deleted = await request(app).delete(`/api/tasks/${created.body.id}`);
    expect(deleted.statusCode).toBe(200);
    expect(deleted.body.message).toBe('Tarea eliminada correctamente');

    const afterDelete = await request(app).get(`/api/tasks/${created.body.id}`);
    expect(afterDelete.statusCode).toBe(404);
  });

  it('Debe responder 404 JSON para rutas desconocidas', async () => {
    const res = await request(app).get('/api/ruta-inexistente');

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ error: 'Ruta no encontrada' });
  });
});
