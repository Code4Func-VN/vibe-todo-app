# Testing Rules

> Unit tests (node:test) + E2E tests (Playwright). Pattern, coverage, assertions, config.

---

# Unit / Integration tests (node:test)

## Pattern bắt buộc

```typescript
import { after, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/index.js';
import { closeDb, getDb } from '../src/db/index.js';

async function api(method: string, path: string, body?: unknown): Promise<Response> {
  return app.request(path, {
    method,
    ...(body !== undefined && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });
}

async function json<T = Record<string, unknown>>(res: Response): Promise<T> {
  return res.json() as Promise<T>;
}

describe('<Feature>', () => {
  beforeEach(() => {
    getDb().exec('DELETE FROM <table>');  // theo FK order
  });

  after(() => closeDb());

  // it() blocks ...
});
```

## Coverage checklist (mỗi resource)

**Happy paths**:
- POST → 201
- GET list → 200
- GET /:id → 200
- PUT → 200
- DELETE → 200/204

**Error paths**:
- POST missing required → 400
- POST invalid enum → 400
- POST body không phải JSON → 400
- GET /9999 → 404
- GET /abc → 400 (invalid id)
- PUT /9999 → 404
- PUT `{}` (empty) → 400
- DELETE /9999 → 404

**Filters** (nếu có):
- Từng param riêng → trả đúng
- Kết hợp nhiều params → AND
- Không match → empty array
- Param invalid → 400

**Edge cases**:
- Whitespace-only string → 400
- Boundary numbers (0, negative, MAX_INT)
- Nullable field set null vs undefined
- Trigger `updated_at` update đúng

## Assertions

```typescript
// Primitives
assert.equal(res.status, 201);
assert.equal(data.title, 'Buy milk');
assert.equal(typeof data.id, 'number');

// Objects/arrays
assert.deepStrictEqual((await json(res)).data, []);

// Boolean
assert.ok(data.every(t => t.completed));
assert.ok(data.find(t => t.id === created.id));

// Throw / reject
await assert.rejects(() => api('POST', '/todos'), { message: /required/ });
```

**Quy tắc:**
- KHÔNG `expect()`, KHÔNG import `vitest` / `jest` / `chai`
- Dùng `after`, **KHÔNG** `afterAll` (`afterAll` không tồn tại trong node:test)
- File extension import: `'../src/index.js'`, không `'../src/index'`

## Test config

- `DB_PATH=:memory:` + `NODE_ENV=test` inject qua npm test command
- KHÔNG mock `getDb()` — real SQLite bắt được CHECK constraints, trigger, migration bugs
- File: `tests/<feature>.test.ts`
- Run: `npm test`
- Watch: `npm run test:watch`
- Coverage: `npm run test:coverage`

## Anti-patterns

- ❌ Mock DB → mất khả năng catch real bugs
- ❌ Skip `after()` → connection leak qua test files
- ❌ Skip `beforeEach` clear → tests phụ thuộc thứ tự
- ❌ Test 1 hàm helper riêng (test integration qua HTTP, không unit-test handler)
- ❌ Test cùng lúc nhiều behaviors trong 1 `it()` (1 test = 1 assertion logic)

---

# E2E tests (Playwright)

## Flow tagging bắt buộc

Tag mỗi test theo business flow code (định nghĩa trong `memory/active.md`):

```typescript
import { test, expect } from '@playwright/test';

test.describe('@FLOW-001 Tạo todo + done + delete', () => {
  test('happy path full lifecycle', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('title-input').fill('Buy milk');
    await page.getByTestId('add-btn').click();
    await expect(page.getByTestId('todo-item')).toHaveCount(1);
    // ...
  });
});

test.describe('@FLOW-002 Filter combination', () => {
  test('priority + completed', async ({ page }) => { ... });
});
```

Run riêng: `npm run e2e -- --grep @FLOW-001`

## Page vs request fixture

| Fixture | Use case |
|---------|----------|
| `page` (default) | UI flow tests — real browser, click/fill/screenshot |
| `request` | API smoke tests — chỉ HTTP calls, no UI |

UI tests **bắt buộc** dùng `page` (test thật người dùng, không bypass UI).

## Selectors (priority order)

1. **`data-testid`** (preferred): `page.getByTestId('add-btn')`
2. **Role + name**: `page.getByRole('button', { name: 'Add' })`
3. **Text** (chỉ static UI label): `page.getByText('Submit')`
4. **CSS** (last resort): `page.locator('.todo-item')`

Tránh: id-based, class-based selectors (fragile, đổi style là gãy).

## Wait & assertion patterns

```typescript
// Wait for element
await page.waitForSelector('[data-testid="todo-list"]');

// Auto-retry assertion (preferred)
await expect(page.getByTestId('todo-item')).toHaveCount(3);
await expect(page.getByTestId('error-msg')).toBeVisible();

// Network wait
await page.waitForResponse(resp => resp.url().includes('/todos') && resp.status() === 201);
```

KHÔNG dùng `page.waitForTimeout(N)` (flaky).

## Slow mode

```bash
SLOWMO=800 npm run e2e:headed -- --grep @FLOW-001
```

Cho user xem browser thao tác chậm khi debug.

## Debug failed test

1. Đọc `test-results/.../trace.zip`:
   ```bash
   npx playwright show-trace test-results/.../trace.zip
   ```
2. Đọc screenshot tại `test-results/.../screenshot.png`
3. Re-run UI mode: `npm run e2e:ui -- --grep @FLOW-001`
4. Re-run debug mode: `npm run e2e -- --debug --grep @FLOW-001`

## Setup / teardown

- `beforeEach`: reset DB qua API call (POST /admin/reset hoặc tương tự), KHÔNG truy cập DB trực tiếp từ test
- `afterAll`: cleanup test data nếu có
- Server phải chạy trước khi run E2E (Playwright config KHÔNG auto-start)

## Anti-patterns

- ❌ `page.waitForTimeout()` — flaky
- ❌ Hard-coded sleep
- ❌ Test không có `@FLOW-XXX` tag
- ❌ Bypass UI gọi DB trực tiếp (mất ý nghĩa E2E)
- ❌ Test phụ thuộc thứ tự (mỗi test phải độc lập)
- ❌ Selector dùng class CSS (đổi UI là gãy)
- ❌ Re-run E2E với `--repeat-each=N` để "pass cuối cùng" (che flaky)
