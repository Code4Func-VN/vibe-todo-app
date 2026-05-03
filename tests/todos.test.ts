import assert from 'node:assert/strict';
import { after, beforeEach, describe, it } from 'node:test';
import { closeDb, getDb } from '../src/db/index.js';
import app from '../src/index.js';
import type { ApiResponse, Todo } from '../src/types.js';

async function api(method: string, path: string, body?: unknown): Promise<Response> {
  return app.request(path, {
    method,
    ...(body !== undefined && {
      headers: { 'Content-Type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  });
}

async function json<T = ApiResponse<Todo>>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

async function createTodo(overrides: Record<string, unknown> = {}): Promise<Todo> {
  const res = await api('POST', '/todos', { title: 'Sample', ...overrides });
  const body = await json(res);
  if (!body.success || !body.data) throw new Error(`createTodo failed: ${body.error}`);
  return body.data;
}

describe('Todos API', () => {
  beforeEach(() => {
    getDb().exec('DELETE FROM todos');
  });

  after(() => closeDb());

  describe('POST /todos', () => {
    it('valid input → 201 + todo with all fields', async () => {
      const res = await api('POST', '/todos', {
        title: 'Mua sữa',
        description: 'Sữa tươi không đường',
        priority: 'high',
      });
      assert.equal(res.status, 201);
      const body = await json(res);
      assert.equal(body.success, true);
      assert.equal(body.data?.title, 'Mua sữa');
      assert.equal(body.data?.description, 'Sữa tươi không đường');
      assert.equal(body.data?.priority, 'high');
      assert.equal(body.data?.completed, false);
      assert.equal(typeof body.data?.id, 'number');
      assert.ok(body.data?.created_at);
      assert.ok(body.data?.updated_at);
    });

    it('missing title → 400', async () => {
      const res = await api('POST', '/todos', { priority: 'low' });
      assert.equal(res.status, 400);
      const body = await json(res);
      assert.equal(body.success, false);
      assert.match(body.error ?? '', /title/i);
    });

    it('whitespace-only title → 400', async () => {
      const res = await api('POST', '/todos', { title: '   ' });
      assert.equal(res.status, 400);
    });

    it('invalid priority → 400', async () => {
      const res = await api('POST', '/todos', { title: 'X', priority: 'urgent' });
      assert.equal(res.status, 400);
      const body = await json(res);
      assert.match(body.error ?? '', /priority/i);
    });

    it('non-JSON body → 400', async () => {
      const res = await api('POST', '/todos', 'not-json{');
      assert.equal(res.status, 400);
    });
  });

  describe('GET /todos', () => {
    it('empty list → 200 + []', async () => {
      const res = await api('GET', '/todos');
      assert.equal(res.status, 200);
      const body = await json<ApiResponse<Todo[]>>(res);
      assert.deepStrictEqual(body.data, []);
    });

    it('with data → returns todos newest first', async () => {
      await createTodo({ title: 'first' });
      // small delay to ensure different created_at
      await new Promise((r) => setTimeout(r, 10));
      await createTodo({ title: 'second' });
      const res = await api('GET', '/todos');
      const body = await json<ApiResponse<Todo[]>>(res);
      assert.equal(body.data?.length, 2);
      assert.equal(body.data?.[0].title, 'second');
    });

    it('?completed=false filters pending', async () => {
      const a = await createTodo({ title: 'pending' });
      const b = await createTodo({ title: 'done' });
      await api('PUT', `/todos/${b.id}`, { completed: true });
      const res = await api('GET', '/todos?completed=false');
      const body = await json<ApiResponse<Todo[]>>(res);
      assert.equal(body.data?.length, 1);
      assert.equal(body.data?.[0].id, a.id);
    });

    it('?priority=high filters by priority', async () => {
      await createTodo({ title: 'a', priority: 'low' });
      const high = await createTodo({ title: 'b', priority: 'high' });
      const res = await api('GET', '/todos?priority=high');
      const body = await json<ApiResponse<Todo[]>>(res);
      assert.equal(body.data?.length, 1);
      assert.equal(body.data?.[0].id, high.id);
    });

    it('combined filter: completed=false&priority=high', async () => {
      await createTodo({ title: 'low pending', priority: 'low' });
      const target = await createTodo({ title: 'high pending', priority: 'high' });
      const high2 = await createTodo({ title: 'high done', priority: 'high' });
      await api('PUT', `/todos/${high2.id}`, { completed: true });
      const res = await api('GET', '/todos?completed=false&priority=high');
      const body = await json<ApiResponse<Todo[]>>(res);
      assert.equal(body.data?.length, 1);
      assert.equal(body.data?.[0].id, target.id);
    });

    it('invalid completed param → 400', async () => {
      const res = await api('GET', '/todos?completed=maybe');
      assert.equal(res.status, 400);
    });
  });

  describe('GET /todos/:id', () => {
    it('existing id → 200 + todo', async () => {
      const created = await createTodo({ title: 'X' });
      const res = await api('GET', `/todos/${created.id}`);
      assert.equal(res.status, 200);
      const body = await json(res);
      assert.equal(body.data?.id, created.id);
    });

    it('not found → 404', async () => {
      const res = await api('GET', '/todos/9999');
      assert.equal(res.status, 404);
    });

    it('non-numeric id → 400', async () => {
      const res = await api('GET', '/todos/abc');
      assert.equal(res.status, 400);
    });

    it('negative id → 400', async () => {
      const res = await api('GET', '/todos/-1');
      assert.equal(res.status, 400);
    });
  });

  describe('PUT /todos/:id', () => {
    it('update one field → 200 + updated todo', async () => {
      const created = await createTodo({ title: 'original' });
      const res = await api('PUT', `/todos/${created.id}`, { title: 'updated' });
      assert.equal(res.status, 200);
      const body = await json(res);
      assert.equal(body.data?.title, 'updated');
    });

    it('description: null clears it', async () => {
      const created = await createTodo({ title: 'X', description: 'note' });
      const res = await api('PUT', `/todos/${created.id}`, { description: null });
      assert.equal(res.status, 200);
      const body = await json(res);
      assert.equal(body.data?.description, null);
    });

    it('empty body {} → 400', async () => {
      const created = await createTodo({ title: 'X' });
      const res = await api('PUT', `/todos/${created.id}`, {});
      assert.equal(res.status, 400);
    });

    it('non-existent id → 404', async () => {
      const res = await api('PUT', '/todos/9999', { title: 'X' });
      assert.equal(res.status, 404);
    });

    it('completed as string "true" → 400', async () => {
      const created = await createTodo({ title: 'X' });
      const res = await api('PUT', `/todos/${created.id}`, { completed: 'true' });
      assert.equal(res.status, 400);
    });
  });

  describe('DELETE /todos/:id', () => {
    it('existing id → 200 + null data', async () => {
      const created = await createTodo({ title: 'X' });
      const res = await api('DELETE', `/todos/${created.id}`);
      assert.equal(res.status, 200);
      const body = await json<ApiResponse<null>>(res);
      assert.equal(body.success, true);
      assert.equal(body.data, null);
    });

    it('non-existent id → 404', async () => {
      const res = await api('DELETE', '/todos/9999');
      assert.equal(res.status, 404);
    });
  });
});
