import { Router, Request, Response } from 'express';
import { body, param } from 'express-validator';
import { getDb } from '../database/db';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { Category } from '../types';

const router = Router();
router.use(authenticate);

router.get('/', (req: Request, res: Response): void => {
  const db = getDb();
  const categories = db
    .prepare('SELECT * FROM categories WHERE user_id = ? ORDER BY name ASC')
    .all(req.user!.id);
  res.json(categories);
});

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 1, max: 50 }),
    body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/),
  ],
  validate,
  (req: Request, res: Response): void => {
    const db = getDb();
    const { name, color } = req.body;

    const result = db
      .prepare('INSERT INTO categories (user_id, name, color) VALUES (?, ?, ?)')
      .run(req.user!.id, name, color ?? '#6366f1');

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(category);
  }
);

router.patch(
  '/:id',
  [
    param('id').isInt(),
    body('name').optional().trim().isLength({ min: 1, max: 50 }),
    body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/),
  ],
  validate,
  (req: Request, res: Response): void => {
    const db = getDb();
    const userId = req.user!.id;

    const existing = db
      .prepare('SELECT id FROM categories WHERE id = ? AND user_id = ?')
      .get(req.params.id, userId) as Category | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    const updates: string[] = [];
    const values: unknown[] = [];

    if (req.body.name) { updates.push('name = ?'); values.push(req.body.name); }
    if (req.body.color) { updates.push('color = ?'); values.push(req.body.color); }

    if (updates.length === 0) {
      res.status(400).json({ error: 'No valid fields to update' });
      return;
    }

    values.push(req.params.id, userId);
    db.prepare(`UPDATE categories SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...values);

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
    res.json(category);
  }
);

router.delete(
  '/:id',
  [param('id').isInt()],
  validate,
  (req: Request, res: Response): void => {
    const db = getDb();
    const result = db
      .prepare('DELETE FROM categories WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.user!.id);

    if (result.changes === 0) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }
    res.status(204).send();
  }
);

export default router;
