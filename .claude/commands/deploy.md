---
description: Local deploy — build production bundle, start server, smoke check.
when_to_use: deploy, run local, build production, start server, deploy local
allowed-tools: Bash
---

Local deploy workflow — build → start → verify.

## Phase 1 — Pre-flight check

!`git status --porcelain | head -10`

- Nếu có uncommitted changes → cảnh báo user (deploy bản chưa commit là pattern nguy hiểm)
- Nếu trên branch không phải main → confirm trước khi tiếp tục

## Phase 2 — CI gate

```bash
npm run ci
```

CI fail → **STOP**. Không deploy code chưa test.

## Phase 3 — Build production

```bash
npm run build
```

Output: `dist/` folder.

Fail → đọc TS error, báo user, không proceed.

## Phase 4 — Stop existing instance (nếu có)

Check port 4000 đang chiếm bởi process nào:
```bash
lsof -ti:4000 | head -5
```

Nếu có → hỏi user kill hay đổi port.

## Phase 5 — Start server

```bash
PORT=4000 NODE_ENV=production npm start
```

Run trong **background** với log capture:
```bash
PORT=4000 NODE_ENV=production npm start > /tmp/todo-app.log 2>&1 &
```

Wait 2 giây cho server ready.

## Phase 6 — Smoke check

```bash
curl -sf http://localhost:4000/health
```

- 200 OK → ✅ deployed
- Lỗi → đọc `/tmp/todo-app.log`, báo user

## Phase 7 — Report

```
✅ DEPLOYED LOCAL
URL: http://localhost:4000
Health: http://localhost:4000/health
Docs: http://localhost:4000/docs
Logs: tail -f /tmp/todo-app.log
PID: [process id]

Commands:
  npm run e2e           # Run E2E
  /e2e FLOW-001         # Run specific business flow
  kill <PID>            # Stop server
```

## Anti-patterns

- ❌ Deploy với CI fail (skip test gate)
- ❌ Deploy uncommitted changes mà không cảnh báo
- ❌ Hardcode port mà không check conflict
- ❌ Skip smoke check (deploy ≠ deployed)
- ❌ Run foreground block conversation (luôn background + log)
