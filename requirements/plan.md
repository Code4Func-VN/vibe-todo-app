# Plan — Sổ Tay Việc Cần Làm

> Generated từ `raw_requirement.md` + `architecture.md` bằng `planning` skill.
> Working state (TASK đang làm) → `memory/active.md`.

---

## Tasks

### TASK-001: DB schema + migration
**Feature**: Quản lý danh sách việc cần làm
**Scope**: Tạo bảng `todos` trong `src/db/index.ts` + `getDb()` singleton + `closeDb()` + migration idempotent.

**DB Schema**:
```sql
CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0, 1)),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS todos_updated_at
AFTER UPDATE ON todos
BEGIN
  UPDATE todos SET updated_at = datetime('now') WHERE id = NEW.id;
END;
```

**TypeScript Types** (`src/types.ts`):
```typescript
export type Priority = 'low' | 'medium' | 'high';

export interface Todo {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  priority: Priority;
  created_at: string;
  updated_at: string;
}

export interface CreateTodoInput {
  title: string;
  description?: string;
  priority?: Priority;
}

export interface UpdateTodoInput {
  title?: string;
  description?: string | null;
  completed?: boolean;
  priority?: Priority;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

**Acceptance criteria**:
- [ ] migrate() chạy 2 lần liền nhau không fail (idempotent)
- [ ] Schema có CHECK constraints cho `completed` (0/1) và `priority` (low/medium/high)
- [ ] Trigger `updated_at` tự cập nhật khi UPDATE row
- [ ] `getDb()` singleton — gọi nhiều lần trả về cùng instance
- [ ] `closeDb()` để cleanup cho tests
- [ ] `DB_PATH=:memory:` cho test mode

**Dependencies**: —

**Implement bằng**: tự code theo `.claude/rules/code-style.md` (SQL params + SQLite quirks + migration sections)

---

### TASK-002: Route handlers CRUD
**Feature**: Quản lý danh sách việc cần làm
**Scope**: Implement 5 endpoints trong `src/routes/todos.ts` + register vào `src/index.ts`.

**API Contract**:
| Method | Path | Request | Response | Status |
|--------|------|---------|----------|--------|
| POST | /todos | `{ title, description?, priority? }` | `ApiResponse<Todo>` | 201 / 400 |
| GET | /todos | query: `?completed`, `?priority` | `ApiResponse<Todo[]>` | 200 / 400 |
| GET | /todos/:id | — | `ApiResponse<Todo>` | 200 / 400 / 404 |
| PUT | /todos/:id | partial fields (≥1) | `ApiResponse<Todo>` | 200 / 400 / 404 |
| DELETE | /todos/:id | — | `ApiResponse<null>` | 200 / 400 / 404 |

**Helper bắt buộc**: `rowToTodo(row)` — normalize `completed: 0|1 → boolean`, wrap `bigint` thành `number`.

**Validation rules** (từ raw_requirement "Quy tắc nghiệp vụ"):
- Title trim() rồi check không rỗng
- Priority phải là `low | medium | high`
- ID phải `Number.parseInt` + `Number.isNaN` check
- PUT body phải có ≥1 field
- description cho phép null (xóa mô tả)
- completed phải boolean (không string "true")

**Acceptance criteria** (copy từ raw_requirement):
- [ ] POST title hợp lệ → 201 + todo đầy đủ fields
- [ ] POST title trống → 400 "title is required"
- [ ] POST title chỉ whitespace → 400
- [ ] POST priority sai → 400 "priority must be low|medium|high"
- [ ] POST body không JSON → 400
- [ ] GET /todos → 200 + array (empty OK)
- [ ] GET /todos?completed=false → chỉ chưa xong
- [ ] GET /todos?priority=high → chỉ high
- [ ] GET /todos?completed=false&priority=high → kết hợp
- [ ] GET /todos/:id → 200 / 400 (abc) / 404 (9999)
- [ ] PUT /todos/:id update 1 field → 200
- [ ] PUT /todos/:id description: null → 200 (cho phép reset)
- [ ] PUT /todos/:id `{}` → 400
- [ ] PUT /todos/:id 9999 → 404
- [ ] DELETE /todos/:id → 200 / 404
- [ ] List sắp xếp theo `created_at DESC` (mới nhất trên đầu)

**Dependencies**: TASK-001

**Implement bằng**: tự code theo `.claude/rules/api-conventions.md` (route handler pattern + validation flow)

---

### TASK-003: Integration tests
**Feature**: Quản lý danh sách việc cần làm
**Scope**: Tests trong `tests/todos.test.ts` cover toàn bộ acceptance criteria TASK-002 (~22 test cases).

**Pattern**: theo `.claude/rules/testing.md` (Unit/Integration section)
- Setup: `beforeEach(() => getDb().exec('DELETE FROM todos'))`, `after(() => closeDb())`
- Helper: `api(method, path, body?)`, `json<T>(res)`

**Test cases**:
- POST: 5 (valid, no title, whitespace title, bad priority, bad JSON)
- GET list: 6 (empty, with data, filter completed, filter priority, combined, invalid filter)
- GET by id: 4 (exists, 9999, abc, negative)
- PUT: 5 (update 1 field, set null, empty `{}`, 9999, completed as string)
- DELETE: 2 (exists, 9999)

**Acceptance**:
- [ ] Tất cả ~22 cases pass
- [ ] `npm test` xanh
- [ ] `npm run ci` xanh

**Dependencies**: TASK-002

**Implement bằng**: tự code theo `.claude/rules/testing.md`

---

### TASK-004: UI frontend
**Feature**: Quản lý danh sách việc cần làm
**Scope**: `src/ui.ts` exports `UI_HTML`. `src/index.ts` serve tại `GET /`.

**UI Spec** (theo raw_requirement section "Giao diện"):
- Header: tiêu đề "Sổ Tay Việc Cần Làm"
- Form thêm việc:
  - `input[data-testid="title-input"]` — tên việc (required)
  - `textarea[data-testid="desc-input"]` — mô tả (optional)
  - `select[data-testid="priority-select"]` — cao/vừa/thấp
  - `button[data-testid="add-btn"]` — Thêm
- Báo lỗi:
  - `div[data-testid="error-msg"]` — hide khi không có lỗi
- Filter bar:
  - `select[data-testid="filter-completed"]` — Tất cả/Chưa xong/Đã xong
  - `select[data-testid="filter-priority"]` — Tất cả/Cao/Vừa/Thấp
- Danh sách:
  - `div[data-testid="todo-list"]` (container)
  - `div[data-testid="todo-item"]` (per item)
  - `span[data-testid="todo-title"]` — gạch ngang khi completed
  - `input[type=checkbox][data-testid="todo-checkbox"]`
  - `button[data-testid="todo-delete"]`
- JS inline:
  - Validate title trim không rỗng trước POST
  - Enter trong title input = click Add
  - Fetch /todos load list khi DOMContentLoaded
  - Tick checkbox → PUT, update title style ngay
  - Click delete → DELETE, remove item
  - Filter change → fetch lại với query, re-render

**Acceptance criteria**:
- [ ] Mở trang → list todos hiện
- [ ] Form validation client-side trước khi gọi API (FLOW-003)
- [ ] CRUD operations cập nhật UI ngay (không reload)
- [ ] Filter combination hoạt động (FLOW-002)
- [ ] Enter key trong title = click Add
- [ ] Mới thêm hiện ở đầu list

**Dependencies**: TASK-002

**Implement bằng**: tự code (vanilla TS+HTML inline)

---

### TASK-005: E2E tests
**Feature**: Quản lý danh sách việc cần làm
**Scope**: `e2e/todos.spec.ts` cover FLOW-001 → FLOW-004 với tag `@FLOW-XXX`.

**Pattern**: theo `.claude/rules/testing.md` (E2E section)
- `page` fixture cho UI flows (FLOW-001, FLOW-002, FLOW-003)
- `request` fixture cho API smoke (FLOW-004)
- Tag `@FLOW-XXX` để run riêng

**Test cases**:
- `@FLOW-001 Lifecycle`: tạo → tick done → tick lại → delete (page)
- `@FLOW-002 Filter combo`: tạo 3 todos → filter completed → filter priority → reset (page)
- `@FLOW-003 Validation`: title trống → error visible → fill → submit OK (page)
- `@FLOW-004 API direct`: POST/GET/PUT/DELETE qua request fixture (request)

**Acceptance**:
- [ ] `npm run e2e` xanh trên Chromium
- [ ] `npm run e2e -- --grep @FLOW-001` chạy riêng được
- [ ] Bug nếu có → debug skill auto fix

**Dependencies**: TASK-004 (UI), TASK-002 (API)

**Implement bằng**: tự code, hoặc gọi `/e2e` để verify

---

### TASK-006: OpenAPI spec
**Feature**: Quản lý danh sách việc cần làm
**Scope**: `src/openapi.ts` đầy đủ paths + schemas; serve Swagger UI tại `/docs`.

**Acceptance**:
- [ ] OpenAPI 3.0 spec match endpoints thực tế
- [ ] Schemas: `Todo`, `CreateTodoInput`, `UpdateTodoInput`, `ApiResponse`, `ErrorResponse`
- [ ] Swagger UI tại `/docs` render được
- [ ] Spec JSON tại `/docs/spec`

**Dependencies**: TASK-002

**Implement bằng**: tự code

---

## Business Flows (E2E)

### FLOW-001: Tạo việc → đánh dấu xong → xóa
**Tasks liên quan**: TASK-001, TASK-002, TASK-004, TASK-005
**Steps** (từ raw_requirement):
1. Người dùng mở trang
2. Gõ tên việc, chọn mức ưu tiên, nhấn "Thêm"
3. Việc mới hiện trong danh sách
4. Người dùng tick vào ô → tên gạch ngang
5. Người dùng nhấn nút xóa → việc biến khỏi danh sách
**Acceptance**: end-to-end qua browser thật, không reload

### FLOW-002: Lọc kết hợp
**Tasks**: TASK-001, TASK-002, TASK-004, TASK-005
**Steps**:
1. Tạo 3 todos với mức ưu tiên + trạng thái khác nhau
2. Đổi lọc trạng thái = "Chưa xong" → danh sách rút gọn
3. Đổi tiếp lọc mức ưu tiên = "Cao" → danh sách rút gọn thêm
4. Reset cả 2 lọc → danh sách đầy đủ
**Acceptance**: filter chính xác, không reload

### FLOW-003: Validation
**Tasks**: TASK-002, TASK-004, TASK-005
**Steps**:
1. Form trống title → click "Thêm"
2. Hiện báo lỗi "Tên việc không được trống"
3. KHÔNG gọi API (verify không có request)
4. Fill title → submit → việc tạo OK
**Acceptance**: client-side validation chặn API call

### FLOW-004: API direct (lập trình viên)
**Tasks**: TASK-002, TASK-003, TASK-005
**Steps**:
1. POST /todos → 201 + ApiResponse với data
2. GET /todos → 200 + array
3. PUT /todos/:id → 200 + updated
4. DELETE /todos/:id → 200 + null data
**Acceptance**: response wrap ApiResponse<T>, status code đúng semantic

---

## Implementation order

```
TASK-001 (DB schema)
    ↓
TASK-002 (API handlers)
    ├── TASK-003 (Integration tests)  ┐
    ├── TASK-004 (UI)                  ├─ parallel
    └── TASK-006 (OpenAPI spec)       ┘
              ↓
       TASK-005 (E2E — FLOW-001..004)
```

1. **TASK-001** — không phụ thuộc gì
2. **TASK-002** — cần TASK-001 (DB ready)
3. **TASK-003 + TASK-004 + TASK-006** — parallel, đều cần TASK-002
4. **TASK-005** — cần TASK-004 (UI) + TASK-002 (API), chạy cuối

## Cần lưu ý (project-wide)

- Server port: **4000** (3000/3001 hay bị chiếm trên máy dev)
- `lastInsertRowid` là `bigint` → wrap `Number()`
- `completed` từ SQLite là `0|1` → luôn qua `rowToTodo()` trước return
- Tests dùng `after()` không phải `afterAll()` (node:test API)
- Imports phải có `.js` extension (NodeNext)
- Tag E2E với `@FLOW-XXX` để có thể run riêng (`npm run e2e -- --grep @FLOW-XXX`)
- Validate input TRƯỚC khi gọi `getDb()` (route level)
- DELETE thành công → 200 + `{ success: true, data: null }` (consistency)
