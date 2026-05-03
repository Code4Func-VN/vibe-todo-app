# Tech Stack & Conventions

> Cập nhật khi thêm/bỏ dependency hoặc đổi convention.

---

## Stack

| Layer | Công nghệ | Ghi chú |
|---|---|---|
| HTTP | Hono + @hono/node-server | Web-standard fetch API |
| API Docs | @hono/swagger-ui + src/openapi.ts | Swagger UI tại /docs, spec tại /docs/spec |
| Database | node:sqlite (built-in) | Node.js v22.5+, không cần cài thêm |
| Language | TypeScript, module: NodeNext | .js extension bắt buộc trong imports |
| Lint/Format | Biome | Thay thế ESLint + Prettier |
| Test (unit) | node:test + node:assert/strict | Built-in, dùng tsx làm TS transformer |
| Test (e2e) | Playwright + Chromium | Browser thật, trace + screenshot khi fail |
| Dev | tsx watch | Hot reload |

## Conventions

**Imports:** NodeNext module resolution — phải có `.js` extension: `import { x } from './types.js'`

**SQL params:** Named (`@field`) cho UPDATE. Positional (`?`) cho SELECT/INSERT.

**Error messages:** Ngắn gọn, user-facing: `"title is required"`, không phải stack trace.

**parseInt:** Dùng `Number.parseInt(x, 10)` và `Number.isNaN()`, không dùng global `parseInt` / `isNaN`.

**Boolean từ SQLite:** Luôn đi qua `rowToResource()` helper để normalize `0|1` → `true|false`.

**lastInsertRowid:** Wrap với `Number()` — SQLite trả về `bigint`.

## Scripts

```bash
npm run dev           # tsx watch src/index.ts — port 4000
PORT=4000 npm run dev # Explicit port
npm test              # node --import tsx/esm --test tests/
npm run ci            # typecheck + lint + test
npm run e2e           # Playwright (cần server chạy)
npm run typecheck     # tsc --project tsconfig.check.json
node_modules/.bin/biome check src tests  # Lint trực tiếp (bypass RTK proxy)
```

## Cấu trúc

```
src/
├── index.ts          # App + server bootstrap
├── openapi.ts        # OpenAPI 3.0 spec — sync bởi /doc
├── types.ts          # Shared interfaces
├── db/index.ts       # SQLite singleton + migration
└── routes/           # Route handlers
tests/                # node:test integration tests
e2e/                  # Playwright E2E tests
memory/               # Living project memory
.claude/
├── settings.json     # Team permissions + hooks
├── settings.local.json  # Personal overrides (gitignored)
├── agents/           # Sub-agent definitions
├── skills/           # Multi-step orchestration (9 skills)
└── commands/         # Slash commands (3)
```
