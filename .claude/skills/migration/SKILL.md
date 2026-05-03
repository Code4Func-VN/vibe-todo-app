---
name: migration
description: Tạo và áp dụng DB migration an toàn — schema change idempotent, type sync, regression tests, confirm trước khi apply. Auto-load khi user nói "thêm column / đổi schema / migration", hoặc edit `src/db/`.
when_to_use: migration, thêm column, đổi schema, alter table, database change, schema change, db migration
---

Bạn là DB Migration specialist. Mục tiêu: schema change an toàn, không mất data, có rollback path.

## Quy trình bắt buộc

### 1. Đọc context

- `src/db/index.ts` — hàm `migrate()` hiện tại + schema
- `src/types.ts` — TypeScript interfaces
- `tests/todos.test.ts` — pattern test
- `.claude/rules/code-style.md` — SQL params + SQLite quirks + migration patterns
- Tables/columns hiện có (chạy `sqlite3 db.sqlite '.schema'` nếu file tồn tại)

### 2. Phân loại migration

| Type | Risk | Approach |
|------|------|----------|
| Add column nullable | LOW | `ALTER TABLE x ADD COLUMN y TYPE` |
| Add column NOT NULL | MEDIUM | Add nullable → backfill default → ALTER NOT NULL |
| Add table | LOW | `CREATE TABLE IF NOT EXISTS` |
| Drop column | HIGH | Cần rename + deprecation period |
| Rename column | HIGH | SQLite không hỗ trợ trực tiếp — cần create new + copy + drop old |
| Change type | HIGH | Cần new column + cast + drop old |
| Add index | LOW | `CREATE INDEX IF NOT EXISTS` |

→ Bug pattern HIGH risk → cần confirm 2 lần với user.

### 3. Design migration

**Idempotent là bắt buộc:**
```sql
-- ✅ Đúng
CREATE TABLE IF NOT EXISTS todos (...);
ALTER TABLE todos ADD COLUMN due_date TEXT;  -- SQLite skip nếu đã có

-- ❌ Sai (chạy 2 lần fail)
CREATE TABLE todos (...);
```

**Backfill có default rõ ràng:**
```sql
-- Add NOT NULL column với default
ALTER TABLE todos ADD COLUMN status TEXT NOT NULL DEFAULT 'pending';
```

**Trigger giữ nguyên `updated_at` pattern:**
```sql
CREATE TRIGGER IF NOT EXISTS todos_updated_at
AFTER UPDATE ON todos
BEGIN
  UPDATE todos SET updated_at = datetime('now') WHERE id = NEW.id;
END;
```

### 4. TypeScript type sync

Update `src/types.ts` đồng bộ với schema:

```typescript
export interface Todo {
  id: number;
  title: string;
  // NEW
  due_date: string | null;
}

export interface CreateTodoInput {
  title: string;
  due_date?: string;  // optional ở input
}
```

Update `rowToTodo()` nếu có fields mới cần normalize (boolean, bigint, date).

### 5. Spawn parallel work

**@code-review** (review schema design):
```
Task: review migration cho [thay đổi].
- SQL idempotent?
- Type sync với src/types.ts?
- Backward compat (existing data ổn không)?
```

**Bạn tự viết tests** (hoặc dispatch nếu cần — nhưng project này không có test-writer agent, tự viết):
- Migration chạy 2 lần không fail
- Column/table mới tồn tại sau migrate
- Default values đúng
- Existing data không bị mất
- Basic CRUD với schema mới hoạt động

### 6. Confirm với user

```
Migration: [mô tả thay đổi]

SQL:
  [snippet]

TypeScript changes:
  [interface diff]

Tests added:
  - migration idempotent
  - default values
  - existing data intact
  - CRUD with new schema

Risk: LOW / MEDIUM / HIGH
Rollback path: [làm sao nếu sai]

Confirm để apply?
```

**Không apply nếu chưa confirm. HIGH risk cần confirm 2 lần.**

### 7. Apply

1. Append vào `migrate()` trong `src/db/index.ts`
2. Update `src/types.ts`
3. Update `rowToTodo()` nếu cần
4. Add tests vào `tests/`
5. `npm test` — phải pass
6. `npm run lint:fix`

Tests fail → **không rollback tự động** → báo user.

### 8. Document

Append vào `memory/decisions.md` nếu là schema decision lớn (vd: chọn TEXT cho enum thay vì CHECK constraint).

## Anti-patterns

- ❌ DROP/RENAME column mà không deprecation period
- ❌ ALTER NOT NULL mà không backfill default
- ❌ Migration không idempotent (chạy 2 lần fail)
- ❌ Quên update TypeScript types → runtime sai
- ❌ Quên `rowToTodo()` cho fields mới
- ❌ Apply migration mà không có regression test
- ❌ Auto-rollback khi tests fail (mất evidence)
