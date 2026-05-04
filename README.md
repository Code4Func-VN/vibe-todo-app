# Vibe Todo App

App quản lý việc cần làm — đồng thời là **reference implementation** cho quy trình **vibe coding** với Claude Code: skills + commands + sub-agents + memory bank + hooks + design baseline.

Ưu tiên dùng project này để học **quy trình** (yêu cầu khách → thiết kế → kế hoạch → code → verify), không chỉ học code.

---

## Tech stack

| Layer | Công nghệ |
|-------|-----------|
| Backend framework | [Hono](https://hono.dev) |
| Database | `node:sqlite` (Node.js built-in, v22.5+) |
| Frontend | Vanilla TypeScript + HTML inline (`src/ui.ts`) |
| Type system | TypeScript NodeNext |
| Test runner | `node:test` (built-in) |
| E2E | [Playwright](https://playwright.dev) + Chromium |
| Linter | [Biome](https://biomejs.dev) |

## Yêu cầu

- Node.js >= 22.5 (cần `node:sqlite`)
- npm >= 10
- Claude Code (CLI hoặc IDE extension) — để dùng skills/commands

## Cài đặt lần đầu

```bash
npm install
npx playwright install chromium
```

---

# Quy trình sử dụng (Workflow)

Đây là **trọng tâm của project**. Quy trình 6 bước, mỗi bước có skill/command tương ứng.

## Bước 0 — Mở Claude Code từ folder project

```bash
cd /path/to/vibe-todo-app
claude
```

> ⚠️ Slash commands (`/git`, `/e2e`, `/deploy`, `/memory`) chỉ load nếu Claude Code chạy với cwd là folder project này. Nếu mở từ folder cha → commands không hoạt động.

## Bước 1 — Viết yêu cầu khách hàng

File **`requirements/raw_requirement.md`** — viết bằng **ngôn ngữ khách**, không kỹ thuật.

Có 2 cách:

### Cách A — User tự viết
Mở `requirements/raw_requirement.md` (đã có template + ví dụ todo app). Viết các section:
- Giới thiệu chung (tên app, ai dùng, làm gì)
- Ràng buộc vận hành (KHÔNG ghi tech stack, chỉ ghi "phải chạy local", "không cloud", v.v.)
- Out of Scope
- Mỗi feature: Mô tả · Actors · User Stories · Việc cần có · Giao diện · Business Flows (`FLOW-XXX`) · Dữ liệu · Quy tắc nghiệp vụ · Tiêu chí nghiệm thu

### Cách B — Để Claude phỏng vấn
Nói với Claude: *"Tôi muốn xây feature X"* → **`specs-writer` skill** auto-load → phỏng vấn từng câu để fill template.

Skill đảm bảo có đủ section "Giao diện" + ≥1 Business Flow (`FLOW-XXX`) — tránh sót UI tasks.

## Bước 2 — Thiết kế kiến trúc (chỉ khi cần)

Nói: *"Thiết kế hệ thống cho project"* → **`system-design` skill** auto-load.

- **Input**: `requirements/raw_requirement.md`
- **Output**: `requirements/architecture.md` — stack + components + data flow + ≥2 options cho mỗi quyết định lớn + recommendation
- **ADR** quan trọng → append vào `memory/decisions.md`

✅ Cần khi: project mới, feature lớn (≥3 components mới), tech choice mới, refactor architectural
❌ Không cần khi: CRUD đơn giản trên schema có sẵn, bug fix, UI tweak

## Bước 3 — Lên kế hoạch triển khai

Nói: *"Lên kế hoạch"* → **`planning` skill** auto-load.

- **Input**: `requirements/raw_requirement.md` + `requirements/architecture.md`
- **Output**:
  - `requirements/plan.md` — tasks chi tiết với mã `TASK-XXX` (3 digit, liên tục qua time), business flows `FLOW-XXX`, dependencies, implementation order
  - `memory/active.md` — execution state (TASK nào pending/done/current)

Confirm plan trước khi code → tránh sai hướng từ đầu.

## Bước 4 — Implement từng task

Nói: *"Implement TASK-001"* → Claude đọc `plan.md`, áp dụng rules từ `.claude/rules/`, code theo spec.

- Skill **`migration`** auto-load nếu task đụng `src/db/`
- Memory bank track tiến độ

Sau mỗi task → tick `[x]` trong `memory/active.md`.

## Bước 5 — Code review

Nói: *"Review code"* hoặc trước commit → **`code-review` skill** auto-load.

Spawn song song:
- `@sec-review` — security (SQL injection, validation, sensitive data)
- `@code-review` — quality + API design (TypeScript safety, REST naming, HTTP semantics)

Verdict APPROVE / REQUEST CHANGES.

## Bước 6 — Verify trên browser thật

Gõ slash command:

```
/e2e
```

→ Tự động:
1. Detect server đang chạy chưa, start nếu thiếu
2. Mở Chromium thật, SLOWMO=2000ms (xem được từng thao tác)
3. Chạy 6 tests (FLOW-001 → FLOW-004)
4. Cleanup server (nếu mình start)
5. Báo PASS / FAIL

**Modes:**

| Lệnh | Mô tả |
|------|-------|
| `/e2e` | DEFAULT — browser hiện, human pace 2000ms (xem được) |
| `/e2e --headless` | CI mode — ẩn browser, fast |
| `/e2e --slow` | Demo speed (800ms) |
| `/e2e --fast` | Browser hiện, no slowmo |
| `/e2e FLOW-001` | Chỉ chạy 1 flow |
| `/e2e FLOW-001 --slow` | Combine: 1 flow + demo speed |

Fail → `debug` skill auto-trigger → spawn `@debug` agent investigate → fix → re-run.

## Bước 6.5 — Design review (khi UI thay đổi)

Khi `src/ui.ts` (hoặc bất kỳ file UI nào) thay đổi nhiều, hoặc thấy "trông sai sai" trên browser, nói:

> *"review design"* hoặc *"audit UI"*

→ **`design-reviewer` skill** auto-load.

Pipeline 5 phase:
1. **Preflight** — check [DESIGN.md](DESIGN.md), `gh` auth, server health
2. **Crawl** — Playwright screenshot tất cả routes × 3 viewports (375/768/1440) × 3 states (empty/with-data/error). Output `.design-review/shots/`
3. **Analyze** — đối chiếu mỗi screenshot với DESIGN.md tokens + rubric 7-category (`tokens / hierarchy / spacing / contrast / touch-target / state / responsive`)
4. **Report findings** — mỗi finding kèm severity + file:line + suggested fix
5. **Tạo GitHub issues** — 1 finding = 1 issue, label `design` + `severity-{critical|major|minor|nit}`

Sau khi có issues, fix qua **`@design-fixer`** sub-agent:

> *"fix design issue #5"* — agent đọc issue, reproduce trên local, fix theo DESIGN.md, chạy e2e + re-screenshot verify, push branch + PR linked.

⚠️ **Quy tắc cứng**: `@design-fixer` KHÔNG đụng `DESIGN.md`. Nếu issue yêu cầu đổi token (eg contrast fail), user phải sửa DESIGN.md trước rồi mới spawn fixer.

## Bước 7 — Commit

Gõ:

```
/git
```

→ Conventional Commits + scan secret + test gate. Auto-commit (không hỏi).

```
/git pr      # Push + tạo PR
/git scan    # Scan secret trong tracked files
/git branch  # Branch ops
```

Commit message format: `type(scope): desc [TASK-XXX]` — tham chiếu task code.

## Bước 8 — Cuối session

```
/memory
```

→ Update `memory/active.md` (tick task done, next step) + `memory/decisions.md` (nếu có ADR mới).

---

# npm scripts

```bash
# Development
npm run dev           # Hot-reload tại http://localhost:4000 (PORT có thể đổi)
npm run build         # Compile TypeScript → dist/
npm start             # Chạy bundle production

# Testing
npm test              # Integration tests (node:test, SQLite :memory:)
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
npm run e2e           # Playwright headless (CI mode)
npm run e2e:headed    # Browser hiện, no slowmo
npm run e2e:slow      # SLOWMO=800 + headed (demo)
npm run e2e:human     # SLOWMO=2000 + headed (DEFAULT cho /e2e)
npm run e2e:ui        # Playwright UI mode (interactive)
npm run e2e:report    # Xem HTML report

# Code quality
npm run lint          # Biome check
npm run lint:fix      # Auto-fix
npm run typecheck     # TypeScript check (no emit)

# CI gate
npm run ci            # typecheck + lint + test (chạy hết)
```

---

# API Endpoints

| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/` | Trang web UI (HTML) |
| GET | `/health` | Health check |
| GET | `/docs` | Swagger UI (interactive) |
| GET | `/docs/spec` | OpenAPI 3.0 JSON |
| GET | `/todos` | List (filter: `?completed=true\|false`, `?priority=low\|medium\|high`) |
| POST | `/todos` | Tạo mới — body `{ title, description?, priority? }` |
| GET | `/todos/:id` | Lấy 1 todo |
| PUT | `/todos/:id` | Update partial — body có ≥1 field |
| DELETE | `/todos/:id` | Xóa |

## Response format (ApiResponse<T>)

```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": "title is required" }
```

## Ví dụ curl

```bash
# Tạo todo
curl -X POST http://localhost:4000/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Mua sữa", "priority": "high"}'

# List, filter combination
curl "http://localhost:4000/todos?completed=false&priority=high"

# Đánh dấu xong
curl -X PUT http://localhost:4000/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Xóa
curl -X DELETE http://localhost:4000/todos/1
```

---

# Cấu trúc project

```
vibe-todo-app/
├── DESIGN.md                 # Design baseline — Google Labs design.md format
│                             # (tokens + rules cho colors/typography/spacing/...)
├── requirements/             # Yêu cầu + thiết kế + plan (3 file derived từ raw)
│   ├── _template/            # Skeletons để reset
│   ├── raw_requirement.md    # Yêu cầu khách (ngôn ngữ khách)
│   ├── architecture.md       # System design (system-design skill output)
│   └── plan.md               # TASK-XXX + FLOW-XXX (planning skill output)
├── src/
│   ├── index.ts              # Hono entry: routes + UI + docs
│   ├── ui.ts                 # HTML/JS frontend inline
│   ├── openapi.ts            # OpenAPI spec
│   ├── types.ts              # Shared interfaces
│   ├── db/index.ts           # SQLite singleton + migrate()
│   └── routes/todos.ts       # CRUD handlers
├── tests/todos.test.ts       # 22 integration tests (node:test)
├── e2e/todos.spec.ts         # 6 E2E tests (Playwright, tag @FLOW-XXX)
├── memory/                   # Living memory bank
│   ├── active.md             # Execution state (đọc đầu session)
│   ├── decisions.md          # ADRs
│   └── ...
├── .claude/
│   ├── settings.json         # Permissions + hooks
│   ├── rules/                # Single source of truth
│   │   ├── code-style.md     # TS, functions, errors, SQL/DB, naming
│   │   ├── api-conventions.md # REST, HTTP, ApiResponse, validation
│   │   └── testing.md        # node:test + Playwright
│   ├── skills/               # 7 capability skills (auto-route)
│   │   ├── specs-writer/
│   │   ├── system-design/
│   │   ├── planning/
│   │   ├── migration/
│   │   ├── debug/
│   │   ├── code-review/
│   │   └── design-reviewer/  # Pixel-level UI audit → gh issues
│   ├── commands/             # 4 user-triggered slash commands
│   │   ├── git.md
│   │   ├── deploy.md
│   │   ├── e2e.md
│   │   └── memory.md
│   ├── agents/               # 4 sub-agents
│   │   ├── sec-review.md
│   │   ├── code-review.md
│   │   ├── debug.md
│   │   └── design-fixer.md   # Fix 1 design issue → branch + PR linked
│   └── hooks/                # PreToolUse, PostToolUse, Stop
└── CLAUDE.md                 # Hướng dẫn cho Claude (đọc đầu mỗi session)
```

---

# 4 Slash Commands

| Command | Args | Mô tả |
|---------|------|-------|
| `/git` | `[pr\|scan\|branch]` | Conventional commit + secret scan + PR |
| `/deploy` | — | Local build + start server + smoke check |
| `/e2e` | `[FLOW-XXX][--headless\|--slow\|--fast]` | Playwright Chromium — DEFAULT = browser hiện + human pace |
| `/memory` | — | Update memory bank cuối session |

# 7 Skills (auto-load khi context match)

| Skill | Trigger | Output |
|-------|---------|--------|
| `specs-writer` | "viết spec", mở `raw_requirement.md` | Enrich `raw_requirement.md` |
| `system-design` | "thiết kế hệ thống/kiến trúc" | `architecture.md` |
| `planning` | "lên kế hoạch / break task" | `plan.md` + `memory/active.md` |
| `migration` | "thêm column / đổi schema" | Update `src/db/` + types + tests |
| `debug` | Test fail, "fix bug" | Spawn `@debug` agent investigate |
| `code-review` | "review", trước commit | Spawn `@sec-review` + `@code-review` |
| `design-reviewer` | "review design / audit UI", `src/ui.ts` đổi nhiều | Screenshots × 3 viewports → `gh issue` label `design` |

# 4 Sub-agents (spawned by skills/user)

| Agent | Vai trò |
|-------|---------|
| `sec-review` | Security audit |
| `code-review` | Quality + API design review |
| `debug` | Root cause investigation methodology |
| `design-fixer` | Fix 1 design issue (đọc gh issue → reproduce → fix theo DESIGN.md → e2e → PR linked) |

---

# Coding Rules

→ Đọc `.claude/rules/` (3 file: `code-style.md`, `api-conventions.md`, `testing.md`).

Single source of truth — sửa rule chỉ ở đây, agents/skills tự reference.

# Task & Flow codes

- **`TASK-XXX`** — implementation task. Mã 3 digit, **liên tục qua time** (không reset theo feature). Track trong `requirements/plan.md` (canonical) + `memory/active.md` (state).
- **`FLOW-XXX`** — business flow cho E2E. Định nghĩa trong `requirements/raw_requirement.md`. Tag trong test files: `test.describe('@FLOW-001 ...', ...)`. Run riêng: `/e2e FLOW-001`.

---

# Database

SQLite file mặc định `todo-app.db` ở cwd (override qua `DB_PATH=`). Test mode dùng `:memory:` (auto-set qua npm scripts).

Schema:

```sql
CREATE TABLE todos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  description TEXT,
  completed   INTEGER NOT NULL DEFAULT 0
              CHECK(completed IN (0, 1)),
  priority    TEXT    NOT NULL DEFAULT 'medium'
              CHECK(priority IN ('low', 'medium', 'high')),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER todos_updated_at
AFTER UPDATE ON todos
BEGIN
  UPDATE todos SET updated_at = datetime('now') WHERE id = NEW.id;
END;
```

---

# Reset project (làm lại từ đầu)

Khi muốn dùng project này làm template cho yêu cầu khác:

1. **Reset code**:
   ```bash
   rm src/index.ts src/ui.ts src/openapi.ts src/types.ts \
      src/db/index.ts src/routes/todos.ts \
      tests/todos.test.ts e2e/todos.spec.ts
   rm todo-app.db 2>/dev/null
   ```

2. **Reset requirements** (giữ template):
   ```bash
   cp requirements/_template/raw_requirement.md requirements/raw_requirement.md
   cp requirements/_template/architecture.md requirements/architecture.md
   cp requirements/_template/plan.md requirements/plan.md
   ```

3. **Reset memory**: edit `memory/active.md` về trạng thái trống.

4. **Bắt đầu workflow**: viết yêu cầu vào `raw_requirement.md` → "thiết kế hệ thống" → "lên kế hoạch" → implement.

---

# Troubleshooting

**`/e2e` báo "Unknown command"**
→ Claude Code không chạy từ folder project. `cd vibe-todo-app && claude`.

**E2E fail random với error "Internal Server Error"**
→ Dev server cũ (PID khác) chiếm port 4000 từ session trước. Kill: `kill $(lsof -ti:4000)` rồi `npm run dev` lại.

**Tests pass headless nhưng fail với SLOWMO**
→ Database file lock từ run trước. Xóa `todo-app.db` rồi run lại, hoặc dùng `:memory:` cho dev (`DB_PATH=:memory: npm run dev`).

**Skills không auto-load khi nói trigger word**
→ Verify `.claude/skills/<name>/SKILL.md` tồn tại + frontmatter `description` có keywords match. Restart Claude Code session để re-index.

**Port 4000 busy nhưng `/e2e` báo not running**
→ Process cũ chiếm port. `kill $(lsof -ti:4000)` để cleanup.
