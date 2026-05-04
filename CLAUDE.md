# Todo App — Claude Code Guide

## Đọc đầu mỗi session

1. [memory/active.md](memory/active.md) — đang ở đâu, next step
2. [memory/decisions.md](memory/decisions.md) — ADRs bắt buộc, không override
3. [.claude/rules/](.claude/rules/) — code-style.md, api-conventions.md, testing.md
4. [DESIGN.md](DESIGN.md) — design baseline (tokens + rules), single source of truth cho UI

Khi memory mâu thuẫn với code → **tin code**, sau đó update memory.

---

## Project overview

REST API + UI todo app: **Hono + node:sqlite + TypeScript + Playwright**.
Mục đích: reference implementation Claude Code best practices (skills, agents, commands, hooks, memory).

## Workflow chuẩn

```
Yêu cầu khách hàng
       ↓
specs-writer skill        → requirements/raw_requirement.md (in-place enrich)
       ↓
[system-design skill]     → requirements/architecture.md (chỉ khi feature phức tạp)
                          → memory/decisions.md (ADR)
       ↓
planning skill            → requirements/plan.md (TASK-XXX + FLOW-XXX)
                          → memory/active.md (execution state)
       ↓
[migration skill]         → src/db/index.ts + src/types.ts (nếu DB change)
       ↓
implementation            → src/routes/, src/types.ts, src/ui.ts (theo TASK)
       ↓
tests                     → tests/<feature>.test.ts
       ↓
code-review skill         → spawn @sec-review + @code-review
       ↓
/git                      → conventional commit + scan
       ↓
/deploy                   → local build + run
       ↓
/e2e [FLOW-XXX]           → Chromium thật, theo flow code hoặc full
       ↓ (nếu fail)
debug skill               → spawn @debug → fix → re-run
       ↓
/git pr                   → create PR
       ↓
[design-reviewer skill]   → screenshots → gh issues label "design" (khi UI có change)
       ↓
[@design-fixer agent]     → fix từng issue → branch + PR linked
       ↓
/memory                   → cập nhật memory bank
```

## Architecture

```
DESIGN.md                 # Design baseline (Google Labs design.md format)
requirements/
├── _template/            # Skeletons (raw_requirement, architecture, plan)
├── raw_requirement.md    # INPUT — yêu cầu khách (specs-writer enrich in-place)
├── architecture.md       # OUTPUT — system design (system-design skill)
└── plan.md               # OUTPUT — TASK-XXX + FLOW-XXX (planning skill)
src/
├── index.ts              # Hono app + UI route
├── ui.ts                 # HTML/JS frontend
├── openapi.ts            # OpenAPI spec
├── types.ts              # Shared interfaces
├── db/index.ts           # SQLite singleton + migrate()
└── routes/<resource>.ts  # CRUD handlers
tests/<feature>.test.ts   # Integration (real :memory: SQLite)
e2e/<feature>.spec.ts     # Playwright + Chromium, tag @FLOW-XXX
memory/                   # Living project memory
.claude/
├── settings.json         # Permissions + hooks
├── rules/                # Single source of truth (3 files)
│   ├── code-style.md     # TS, functions, errors, SQL/DB, naming
│   ├── api-conventions.md # REST, HTTP, ApiResponse, validation, headers
│   └── testing.md        # node:test + Playwright
├── skills/               # 7 capability skills (auto-route by description)
│   ├── specs-writer/
│   ├── planning/
│   ├── system-design/
│   ├── migration/
│   ├── debug/
│   ├── code-review/
│   └── design-reviewer/  # Pixel-level UI audit → GitHub issues
├── commands/             # 4 user-triggered slash commands
│   ├── git.md
│   ├── deploy.md
│   ├── e2e.md
│   └── memory.md
├── agents/               # 4 sub-agents (spawned by skills/user)
│   ├── sec-review.md
│   ├── code-review.md
│   ├── debug.md
│   └── design-fixer.md   # Fix design issue → PR
└── hooks/                # PreToolUse, PostToolUse, Stop
```

## Key npm commands

```bash
npm run dev           # Hot-reload (tsx watch)
npm test              # node:test (real :memory: SQLite)
npm run typecheck     # tsc --project tsconfig.check.json
npm run lint          # Biome check
npm run ci            # typecheck + lint + test
npm run build         # tsc → dist/
npm start             # Run dist/
npm run e2e           # Playwright headless (CI mode)
npm run e2e:headed    # Browser visible, no slowmo
npm run e2e:slow      # SLOWMO=800 + headed (demo)
npm run e2e:human     # SLOWMO=2000 + headed (default cho /e2e)
```

## 7 Skills (auto-route khi context match)

| Skill | Khi nào auto-load | Input → Output |
|-------|-------------------|----------------|
| `specs-writer` | Mở `requirements/raw_requirement.md`, "viết spec/tài liệu" | enrich `raw_requirement.md` in-place |
| `system-design` | "thiết kế hệ thống / kiến trúc", feature phức tạp | `raw_requirement.md` → `architecture.md` |
| `planning` | "lên kế hoạch / break task" | `raw_requirement.md` + `architecture.md` → `plan.md` + `memory/active.md` |
| `migration` | Edit `src/db/`, "thêm column / đổi schema" | spawns `@schema-designer` mentally — tự code |
| `debug` | Test fail, "fix bug / lỗi" | spawns `@debug` |
| `code-review` | Trước commit, "review code" | spawns `@sec-review` + `@code-review` parallel |
| `design-reviewer` | "review design / audit UI", `src/ui.ts` thay đổi nhiều | screenshots × 3 viewports → `gh issue` label `design` (per finding) |

## 4 Commands (explicit user trigger)

| Command | Mục đích |
|---------|----------|
| `/git [pr\|scan\|branch]` | Conventional commit + scan secret + PR |
| `/deploy` | Local build + start + smoke check |
| `/e2e [FLOW-XXX]` | Playwright Chromium — DEFAULT mở browser thật + SLOWMO 2000ms (xem được). `--headless` cho CI |
| `/memory` | Cập nhật memory bank cuối session |

## 4 Sub-agents (spawned by skills/user)

| Agent | Spawned by | Role |
|-------|-----------|------|
| `sec-review` | code-review skill | Security audit (SQL injection, validation, secrets) |
| `code-review` | code-review skill | Quality + API design review |
| `debug` | debug skill, /e2e | Root cause investigation methodology |
| `design-fixer` | user (per design issue) | Fix 1 design issue theo `DESIGN.md` → branch + PR linked issue |

## Coding rules

→ Đọc `.claude/rules/` (single source of truth, split 3 file theo theme).

Không duplicate rules ở đâu khác — sửa rule chỉ trong `.claude/rules/`.

## Task & Flow codes

- **TASK-XXX** (3 digit, liên tục qua time): implementation tasks trong `requirements/plan.md` (canonical) + `memory/active.md` (state)
- **FLOW-XXX**: business flows cho E2E, định nghĩa trong `requirements/raw_requirement.md`, tag trong test files (`test.describe('@FLOW-001 ...', ...)`)

→ Implement task: nói "implement TASK-001" → Claude đọc plan.md, áp dụng skills relevant
→ E2E theo flow: `/e2e FLOW-001` (filter `--grep @FLOW-001`)

## Cuối session

Chạy `/memory` — luôn update `memory/active.md`.
