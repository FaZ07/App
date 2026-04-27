import { Router, Request, Response } from 'express';
import { body, param, query } from 'express-validator';
import { getDb } from '../database/db';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { Task } from '../types';

const router = Router();
router.use(authenticate);

// GET /api/tasks  – list with optional filters
router.get(
  '/',
  [
    query('status').optional().isIn(['todo', 'in_progress', 'done']),
    query('priority').optional().isIn(['low', 'medium', 'high']),
    query('category_id').optional().isInt(),
  ],
  validate,
  (req: Request, res: Response): void => {
    const db = getDb();
    const userId = req.user!.id;

    let sql = `
      SELECT t.*, c.name as category_name, c.color as category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
    `;
    const params: (string | number)[] = [userId];

    if (req.query.status) {
      sql += ' AND t.status = ?';
      params.push(req.query.status as string);
    }
    if (req.query.priority) {
      sql += ' AND t.priority = ?';
      params.push(req.query.priority as string);
    }
    if (req.query.category_id) {
      sql += ' AND t.category_id = ?';
      params.push(Number(req.query.category_id));
    }

    sql += ' ORDER BY t.created_at DESC';

    const tasks = db.prepare(sql).all(...params);
    res.json(tasks);
  }
);

// GET /api/tasks/stats – summary counts
router.get('/stats', (req: Request, res: Response): void => {
  const db = getDb();
  const userId = req.user!.id;

  const stats = db
    .prepare(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END) as todo,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as done,
        SUM(CASE WHEN priority = 'high' AND status != 'done' THEN 1 ELSE 0 END) as high_priority,
        SUM(CASE WHEN due_date < DATE('now') AND status != 'done' THEN 1 ELSE 0 END) as overdue
      FROM tasks WHERE user_id = ?`
    )
    .get(userId);

  res.json(stats);
});

// GET /api/tasks/:id
router.get(
  '/:id',
  [param('id').isInt()],
  validate,
  (req: Request, res: Response): void => {
    const db = getDb();
    const task = db
      .prepare(
        `SELECT t.*, c.name as category_name, c.color as category_color
         FROM tasks t LEFT JOIN categories c ON t.category_id = c.id
         WHERE t.id = ? AND t.user_id = ?`
      )
      .get(req.params.id, req.user!.id) as Task | undefined;

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.json(task);
  }
);

// POST /api/tasks
router.post(
  '/',
  [
    body('title').trim().isLength({ min: 1, max: 200 }),
    body('description').optional().trim().isLength({ max: 2000 }),
    body('status').optional().isIn(['todo', 'in_progress', 'done']),
    body('priority').optional().isIn(['low', 'medium', 'high']),
    body('due_date').optional({ nullable: true }).isISO8601(),
    body('category_id').optional({ nullable: true }).isInt(),
  ],
  validate,
  (req: Request, res: Response): void => {
    const db = getDb();
    const { title, description, status, priority, due_date, category_id } = req.body;

    const result = db
      .prepare(
        `INSERT INTO tasks (user_id, category_id, title, description, status, priority, due_date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user!.id,
        category_id ?? null,
        title,
        description ?? null,
        status ?? 'todo',
        priority ?? 'medium',
        due_date ?? null
      );

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(task);
  }
);

// PATCH /api/tasks/:id
router.patch(
  '/:id',
  [
    param('id').isInt(),
    body('title').optional().trim().isLength({ min: 1, max: 200 }),
    body('description').optional({ nullable: true }).trim().isLength({ max: 2000 }),
    body('status').optional().isIn(['todo', 'in_progress', 'done']),
    body('priority').optional().isIn(['low', 'medium', 'high']),
    body('due_date').optional({ nullable: true }).isISO8601(),
    body('category_id').optional({ nullable: true }).isInt(),
  ],
  validate,
  (req: Request, res: Response): void => {
    const db = getDb();
    const userId = req.user!.id;

    const existing = db
      .prepare('SELECT id FROM tasks WHERE id = ? AND user_id = ?')
      .get(req.params.id, userId);

    if (!existing) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    const allowed = ['title', 'description', 'status', 'priority', 'due_date', 'category_id'];
    const updates: string[] = [];
    const values: unknown[] = [];

    for (const field of allowed) {
      if (field in req.body) {
        updates.push(`${field} = ?`);
        values.push(req.body[field] ?? null);
      }
    }

    if (updates.length === 0) {
      res.status(400).json({ error: 'No valid fields to update' });
      return;
    }

    values.push(req.params.id, userId);
    db.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...values);

    const task = db
      .prepare(
        `SELECT t.*, c.name as category_name, c.color as category_color
         FROM tasks t LEFT JOIN categories c ON t.category_id = c.id
         WHERE t.id = ?`
      )
      .get(req.params.id);

    res.json(task);
  }
);

// DELETE /api/tasks/:id
router.delete(
  '/:id',
  [param('id').isInt()],
  validate,
  (req: Request, res: Response): void => {
    const db = getDb();
    const result = db
      .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.user!.id);

    if (result.changes === 0) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.status(204).send();
  }
);

export default router;
