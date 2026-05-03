# Code Style

> Cách viết code TypeScript trong project: imports, function size, error handling, SQL/DB patterns, naming.

---

## Imports (NodeNext)

`.js` extension bắt buộc — module resolution NodeNext:
```typescript
import { getDb } from '../db/index.js';
import type { ApiResponse, Todo } from '../types.js';
```

## Function size & complexity

- Function ≤ **30 dòng** (single responsibility)
- Cyclomatic complexity ≤ **10**
- Không nested ternary → dùng if/else
- async/await over `.then()` chains

## Constants over magic

```typescript
// ❌ Bad
if (priority > 3) { ... }
return c.json({...}, 422);

// ✅ Good
const MAX_PRIORITY = 3;
const HTTP_UNPROCESSABLE = 422;
```

## Error handling

- try/catch chỉ ở **boundary** (route handlers, top-level async)
- Không scattered try/catch trong logic functions
- `throw new Error()` chỉ khi thực sự bất thường (KHÔNG dùng để control flow)
- Error message ngắn, user-facing — không leak stack/internals

## TypeScript

- Không `any` không cần thiết → dùng `unknown` rồi narrow
- Không `!` non-null assertion → check explicit
- Sorted imports (Biome auto-fix)
- Prefer `interface` over `type` cho object shape (extensible)
- `readonly` cho fields không mutate sau init

## Number / NaN

- `Number.parseInt(x, 10)` — không global `parseInt`
- `Number.isNaN(x)` — không global `isNaN`
- `Number.isFinite(x)` — check số hợp lệ trước khi tính toán

---

## SQL params

- **Named** (`@field`) cho UPDATE: 
  ```typescript
  db.prepare('UPDATE x SET title = @title WHERE id = @id').run({ title, id })
  ```
- **Positional** (`?`) cho SELECT/INSERT đơn giản
- **TUYỆT ĐỐI KHÔNG** string interpolation/concatenation vào SQL

## SQLite quirks

- `completed` lưu `0|1`, đọc qua `Boolean(row.completed)`
- `lastInsertRowid` là `bigint` → wrap `Number(...)`
- Helper `rowToResource(row)` normalize boolean + bigint trước khi return
- Không `!` non-null assert sau INSERT — check row tồn tại rồi throw

## DB singleton

- Dùng `getDb()` singleton, KHÔNG `new DatabaseSync()` trực tiếp ngoài `src/db/index.ts`
- Lý do: SQLite WAL không support multi-writer connections

## Migration

- Idempotent: `CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN ...`
- Add NOT NULL column → cần `DEFAULT` hoặc backfill
- Trigger `updated_at` pattern:
  ```sql
  CREATE TRIGGER IF NOT EXISTS x_updated_at
  AFTER UPDATE ON x
  BEGIN
    UPDATE x SET updated_at = datetime('now') WHERE id = NEW.id;
  END;
  ```

---

## Naming conventions

| Item | Convention | Ví dụ |
|------|-----------|-------|
| Files TS | kebab-case | `src/routes/todos.ts` |
| Tests | `<feature>.test.ts` | `tests/todos.test.ts` |
| E2E | `<feature>.spec.ts` | `e2e/todos.spec.ts` |
| Task code | `TASK-XXX` (3 digit) | `TASK-001`, `TASK-042` |
| Flow code | `FLOW-XXX` | `FLOW-001` |
| Branches | `type/description` | `feat/todos-due-date` |
| Commits | `type(scope): desc [TASK-XXX]` | `feat(todos): add due_date [TASK-005]` |
| Components TS | PascalCase | `TodoItem` |
| Functions | camelCase | `rowToTodo`, `getDb` |
| Constants | SCREAMING_SNAKE | `MAX_PRIORITY`, `DEFAULT_LIMIT` |
| DB tables/columns | snake_case | `todos`, `created_at`, `due_date` |
| TS interfaces | PascalCase, no `I` prefix | `Todo`, `CreateTodoInput` |
| Enum values | snake_case (DB), camelCase (TS) | `'high'`, `'mediumPriority'` |
