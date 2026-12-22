const db = require('../config/db');

const findAll = async () => {
  const result = await db.query(
    `SELECT id, title, description, priority, status, created_at, updated_at
     FROM tasks
     ORDER BY id DESC`
  );
  return result.rows;
};

const findById = async (id) => {
  const result = await db.query(
    `SELECT id, title, description, priority, status, created_at, updated_at
     FROM tasks
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

const create = async ({ title, description, priority, status }) => {
  const result = await db.query(
    `INSERT INTO tasks (title, description, priority, status)
     VALUES ($1, $2, $3, $4)
     RETURNING id, title, description, priority, status, created_at, updated_at`,
    [title, description, priority, status]
  );
  return result.rows[0];
};

const update = async (id, { title, description, priority, status }) => {
  const result = await db.query(
    `UPDATE tasks
     SET title = $1,
         description = $2,
         priority = $3,
         status = $4,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $5
     RETURNING id, title, description, priority, status, created_at, updated_at`,
    [title, description, priority, status, id]
  );
  return result.rows[0] || null;
};

const remove = async (id) => {
  const result = await db.query(
    `DELETE FROM tasks
     WHERE id = $1
     RETURNING id, title, description, priority, status, created_at, updated_at`,
    [id]
  );
  return result.rows[0] || null;
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
