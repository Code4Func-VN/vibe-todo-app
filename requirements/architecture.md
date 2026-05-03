# Architecture — Sổ Tay Việc Cần Làm

> Generated từ `raw_requirement.md` bằng `system-design` skill.
> Update khi tech choice thay đổi hoặc thêm component lớn.

---

## Constraints (từ raw_requirement)

- **Local-only**: chạy được không cần internet, không lưu cloud
- **Web browser**: mở trên Chrome trên máy tính
- **Single user**: không auth
- **Simple**: "phiên bản đầu chỉ cần dùng được"
- **Có API cho lập trình viên**: REST-like, format response nhất quán

---

## Key decisions

### Decision 1: Backend approach

#### Option A: Single Node process (HTTP + serve HTML inline)
**Approach**: 1 server Node duy nhất phục vụ cả HTML lẫn API
**Pros**:
- 1 process, 1 port — đơn giản setup
- Không cần CORS
- Match "chạy local" rất tốt — `npm start` là xong
- Match teaching goal — full-stack trong 1 file
**Cons**: HTML + API trong 1 process khó scale riêng (không phải concern hiện tại)
**Effort**: low · **Risk**: low

#### Option B: Static HTML + separate API server
**Approach**: Serve HTML qua nginx/static server, API riêng
**Pros**: Tách concerns rõ
**Cons**: 
- 2 process khởi động → phức tạp deploy local
- Cần config CORS
- Over-engineered cho size project
**Effort**: medium · **Risk**: low

**Recommendation: Option A** — match constraint "local + simple", giảm setup friction.

---

### Decision 2: Data persistence

#### Option A: SQLite (embedded)
**Approach**: `node:sqlite` built-in (Node 22.5+)
**Pros**:
- ACID — không lo data corrupt khi crash
- Query language — filter kết hợp (FLOW-002) dễ
- File-based — match "lưu local"
- Zero install (built-in)
**Cons**: SQL syntax junior phải học
**Effort**: low · **Risk**: low

#### Option B: JSON file
**Approach**: read/write JSON khi mỗi request
**Pros**: Đơn giản nhất
**Cons**:
- Không atomic — concurrent writes corrupt
- Không query → filter phải code tay (FLOW-002)
- Scale kém khi nhiều việc
**Effort**: low · **Risk**: medium (data corruption)

**Recommendation: Option A** — SQLite vì filter requirements + ACID safety.

---

### Decision 3: Frontend approach

#### Option A: Vanilla TS + HTML inline
**Approach**: HTML + `<script>` inline, no build step. Hono trả `c.html(UI_HTML)` từ `src/ui.ts`
**Pros**:
- Không cần bundler/build → match "chạy local đơn giản"
- 1 file thấy hết frontend
- Đủ cho UI requirements (form + list + filter)
**Cons**: Không reuse component, code dài hơn React
**Effort**: low · **Risk**: low

#### Option B: React SPA
**Approach**: Vite + React, build → static, serve
**Pros**: Component reuse, ecosystem
**Cons**:
- Build tool phức tạp
- "Phiên bản đầu chỉ cần dùng được" → over-engineered
- Junior phải biết React + bundler
**Effort**: high · **Risk**: low

**Recommendation: Option A** — match "đơn giản", không build step.

---

### Decision 4: API style

**Recommendation: REST + JSON** — standard, "đồng nghiệp lập trình" hiểu ngay, format response wrap `{ success, data | error }` nhất quán.

GraphQL over-engineered cho size này.

---

## Stack

| Layer | Technology | Lý do |
|-------|-----------|-------|
| Runtime | Node.js 22.5+ | `node:sqlite` built-in |
| HTTP framework | Hono | Lightweight, modern, runs on Node |
| Database | node:sqlite (built-in) | Zero install, ACID, embedded |
| Frontend | Vanilla TypeScript + HTML inline | Match "đơn giản", no build step |
| Type system | TypeScript NodeNext | Strict mode, modern resolution |
| Test runner | node:test + tsx | Built-in, no Vitest (Vitest không resolve `node:sqlite`) |
| E2E | Playwright + Chromium | Real browser, page fixture cho UI flows |
| Linter/Formatter | Biome | Single tool cho lint + format |
| Deployment | Local Node process, port 4000 | Match "chạy local" |

## Components

```
┌──────────────────────────────────────────┐
│  Browser (Chrome)                        │
│  ├── HTML page (GET /)                   │
│  └── Inline JS calls /todos API          │
└──────────────────────────────────────────┘
              ↓ HTTP localhost:4000
┌──────────────────────────────────────────┐
│  Hono App (src/index.ts)                 │
│  ├── GET / → src/ui.ts (UI_HTML)         │
│  ├── /todos/* → src/routes/todos.ts      │
│  ├── /health → liveness check            │
│  └── /docs → OpenAPI Swagger UI          │
└──────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────┐
│  DB Layer (src/db/index.ts)              │
│  ├── getDb() singleton                   │
│  └── migrate() — idempotent schema       │
└──────────────────────────────────────────┘
              ↓
       SQLite file / :memory: (test mode)
```

### `src/index.ts` — Hono entry
- Route registration: `/todos`, `/`, `/health`, `/docs`
- Export `app` cho test (`app.request()`)
- Server start nếu chạy trực tiếp

### `src/routes/todos.ts` — CRUD handlers
- POST/GET/PUT/DELETE /todos
- Validate input → call DB → format response
- Theo pattern `.claude/rules/api-conventions.md`

### `src/db/index.ts` — DB singleton + migration
- `getDb()` — single connection (SQLite WAL constraint)
- `migrate()` — idempotent CREATE TABLE/TRIGGER
- `closeDb()` — cleanup cho tests

### `src/types.ts` — Shared TypeScript interfaces
- `Todo`, `CreateTodoInput`, `UpdateTodoInput`, `Priority`, `ApiResponse<T>`

### `src/ui.ts` — Frontend HTML + JS inline
- `UI_HTML` exported string
- `data-testid` attributes cho Playwright

### `src/openapi.ts` — OpenAPI 3.0 spec
- API documentation, served tại `/docs/spec` + Swagger UI tại `/docs`

## Data flow chính

### Tạo việc (FLOW-001 step 2-3)
```
User fills form → JS validate (title not empty) → fetch POST /todos
  → Hono router matches → validateInput() → 400 nếu sai
  → getDb().prepare('INSERT INTO todos...').run({...})
  → SELECT inserted row → rowToTodo() (normalize boolean + bigint)
  → return c.json<ApiResponse<Todo>>({ success: true, data })
  → 201 response → JS prepend to list DOM
```

### Filter việc (FLOW-002)
```
User changes filter dropdown → JS reads filter values → fetch GET /todos?completed=...&priority=...
  → router validates query → getDb().prepare('SELECT ... WHERE ... ORDER BY created_at DESC').all(...)
  → rows → rowToTodo() each → array
  → 200 + ApiResponse<Todo[]> → JS replace list DOM
```

## Schema overview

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

Mapping với "Dữ liệu khách quan tâm":
- "Tên việc" → `title`
- "Mô tả thêm" → `description` (nullable)
- "Trạng thái xong/chưa" → `completed` (0/1)
- "Mức ưu tiên" → `priority` (low/medium/high)
- "Ngày tạo" → `created_at`
- "Ngày sửa cuối" → `updated_at` (auto qua trigger)

## Cross-cutting concerns

| Concern | Approach |
|---------|----------|
| Validation | Route level, trước `getDb()`. Reject sai → 400 với message cụ thể |
| Error handling | try/catch chỉ ở route handler, return ApiResponse với `success: false` |
| Logging | Hono default logger (console) |
| Auth | KHÔNG có (out of scope per raw_requirement) |
| Caching | KHÔNG có (single user, dataset nhỏ) |
| Rate limiting | KHÔNG có (local only, single user) |
| CORS | KHÔNG cần (same origin, không có frontend riêng) |
| SQL injection | Prepared statements only — named params (`@field`) cho UPDATE, positional (`?`) cho SELECT/INSERT |

## Test strategy

| Layer | Tool | Scope |
|-------|------|-------|
| Integration | node:test + `app.request()` | All routes, real :memory: SQLite |
| E2E | Playwright + Chromium | Business flows tag `@FLOW-XXX`, page fixture cho UI |
| API smoke | Playwright `request` fixture | FLOW-004 (đồng nghiệp lập trình) |

## Trade-offs accepted

- **node:sqlite vs better-sqlite3**: chọn built-in để zero-install. Đổi lại không có FTS5 / custom functions. OK vì project đơn giản.
- **Inline UI HTML vs separate frontend**: chọn inline để demo full-stack trong 1 process, no build. Đổi lại không có HMR. OK cho size hiện tại.
- **node:test vs Vitest**: chọn node:test vì Vitest không resolve `node:sqlite`. Đổi lại mất snapshot/mocking DX. OK vì không cần.
- **Vanilla TS vs React**: tránh build complexity. Đổi lại code UI dài hơn. OK cho 1 trang.

## Future considerations (NOT implementing now)

- Multi-user + auth (cần `users` table, JWT/session) — raw_requirement nói "1-2 đồng nghiệp dùng cùng" sau này
- Pagination (cursor-based) khi nhiều việc
- Full-text search title/description
- Export CSV / import từ file
- Mobile-friendly responsive layout (raw_requirement hiện không cần)

## Related ADRs

→ `memory/decisions.md` chứa rationale chi tiết:
- Test runner: node:test (không Vitest)
- SQLite singleton qua getDb()
- Validate ở route level, không DB layer
- ApiResponse<T> wrapper trên tất cả endpoints
- Real SQLite trong tests, không mock
- Named SQL params cho UPDATE
