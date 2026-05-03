import { Hono } from 'hono';
import { getDb } from '../db/index.js';
import {
  type ApiResponse,
  type CreateTodoInput,
  type ListFilter,
  PRIORITIES,
  type Priority,
  type Todo,
  type UpdateTodoInput,
} from '../types.js';

interface TodoRow {
  id: number;
  title: string;
  description: string | null;
  completed: number;
  priority: Priority;
  created_at: string;
  updated_at: string;
}

const router = new Hono();

function rowToTodo(row: TodoRow): Todo {
  return {
    id: Number(row.id),
    title: row.title,
    description: row.description,
    completed: Boolean(row.completed),
    priority: row.priority,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function isValidPriority(value: unknown): value is Priority {
  return typeof value === 'string' && (PRIORITIES as readonly string[]).includes(value);
}

function parseId(raw: string): number | null {
  const id = Number.parseInt(raw, 10);
  return Number.isNaN(id) || id <= 0 ? null : id;
}

function err(message: string): ApiResponse<never> {
  return { success: false, error: message };
}

// POST /todos
router.post('/', async (c) => {
  let body: Partial<CreateTodoInput>;
  try {
    body = await c.req.json();
  } catch {
    return c.json<ApiResponse<never>>(err('Invalid JSON body'), 400);
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    return c.json<ApiResponse<never>>(err('title is required'), 400);
  }

  const priority: Priority = body.priority ?? 'medium';
  if (!isValidPriority(priority)) {
    return c.json<ApiResponse<never>>(err('priority must be low|medium|high'), 400);
  }

  const description = typeof body.description === 'string' ? body.description : null;

  const db = getDb();
  const result = db
    .prepare('INSERT INTO todos (title, description, priority) VALUES (?, ?, ?)')
    .run(title, description, priority);

  const id = Number(result.lastInsertRowid);
  const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as TodoRow | undefined;
  if (!row) {
    return c.json<ApiResponse<never>>(err('Failed to load created todo'), 500);
  }

  return c.json<ApiResponse<Todo>>({ success: true, data: rowToTodo(row) }, 201);
});

// GET /todos
router.get('/', (c) => {
  const filter: ListFilter = {};

  const completedParam = c.req.query('completed');
  if (completedParam !== undefined) {
    if (completedParam !== 'true' && completedParam !== 'false') {
      return c.json<ApiResponse<never>>(err('completed must be true|false'), 400);
    }
    filter.completed = completedParam === 'true';
  }

  const priorityParam = c.req.query('priority');
  if (priorityParam !== undefined) {
    if (!isValidPriority(priorityParam)) {
      return c.json<ApiResponse<never>>(err('priority must be low|medium|high'), 400);
    }
    filter.priority = priorityParam;
  }

  const conditions: string[] = [];
  const params: (number | string)[] = [];
  if (filter.completed !== undefined) {
    conditions.push('completed = ?');
    params.push(filter.completed ? 1 : 0);
  }
  if (filter.priority !== undefined) {
    conditions.push('priority = ?');
    params.push(filter.priority);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM todos ${where} ORDER BY created_at DESC, id DESC`;
  const rows = getDb()
    .prepare(sql)
    .all(...params) as unknown as TodoRow[];

  return c.json<ApiResponse<Todo[]>>({ success: true, data: rows.map(rowToTodo) });
});

// GET /todos/:id
router.get('/:id', (c) => {
  const id = parseId(c.req.param('id'));
  if (id === null) {
    return c.json<ApiResponse<never>>(err('Invalid id'), 400);
  }

  const row = getDb().prepare('SELECT * FROM todos WHERE id = ?').get(id) as TodoRow | undefined;
  if (!row) {
    return c.json<ApiResponse<never>>(err('Todo not found'), 404);
  }

  return c.json<ApiResponse<Todo>>({ success: true, data: rowToTodo(row) });
});

// PUT /todos/:id
router.put('/:id', async (c) => {
  const id = parseId(c.req.param('id'));
  if (id === null) {
    return c.json<ApiResponse<never>>(err('Invalid id'), 400);
  }

  let body: Partial<UpdateTodoInput>;
  try {
    body = await c.req.json();
  } catch {
    return c.json<ApiResponse<never>>(err('Invalid JSON body'), 400);
  }

  const updates: Record<string, unknown> = {};

  if (body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim() === '') {
      return c.json<ApiResponse<never>>(err('title must be non-empty string'), 400);
    }
    updates.title = body.title.trim();
  }

  if (body.description !== undefined) {
    if (body.description !== null && typeof body.description !== 'string') {
      return c.json<ApiResponse<never>>(err('description must be string or null'), 400);
    }
    updates.description = body.description;
  }

  if (body.completed !== undefined) {
    if (typeof body.completed !== 'boolean') {
      return c.json<ApiResponse<never>>(err('completed must be boolean'), 400);
    }
    updates.completed = body.completed ? 1 : 0;
  }

  if (body.priority !== undefined) {
    if (!isValidPriority(body.priority)) {
      return c.json<ApiResponse<never>>(err('priority must be low|medium|high'), 400);
    }
    updates.priority = body.priority;
  }

  if (Object.keys(updates).length === 0) {
    return c.json<ApiResponse<never>>(err('At least one field is required'), 400);
  }

  const db = getDb();
  const exists = db.prepare('SELECT id FROM todos WHERE id = ?').get(id);
  if (!exists) {
    return c.json<ApiResponse<never>>(err('Todo not found'), 404);
  }

  const setClause = Object.keys(updates)
    .map((field) => `${field} = @${field}`)
    .join(', ');
  db.prepare(`UPDATE todos SET ${setClause} WHERE id = @id`).run({ ...updates, id });

  const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as TodoRow | undefined;
  if (!row) {
    return c.json<ApiResponse<never>>(err('Failed to load updated todo'), 500);
  }

  return c.json<ApiResponse<Todo>>({ success: true, data: rowToTodo(row) });
});

// DELETE /todos/:id
router.delete('/:id', (c) => {
  const id = parseId(c.req.param('id'));
  if (id === null) {
    return c.json<ApiResponse<never>>(err('Invalid id'), 400);
  }

  const result = getDb().prepare('DELETE FROM todos WHERE id = ?').run(id);
  if (result.changes === 0) {
    return c.json<ApiResponse<never>>(err('Todo not found'), 404);
  }

  return c.json<ApiResponse<null>>({ success: true, data: null });
});

export default router;
