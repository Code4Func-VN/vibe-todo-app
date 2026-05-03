---
description: E2E test trên Chromium thật — auto-start dev server nếu chưa chạy, run tests, cleanup. Toàn bộ HOẶC theo flow code (FLOW-001).
when_to_use: e2e test, playwright, test browser, verify flow, smoke test
argument-hint: "[FLOW-XXX | --headless | --slow | --fast | --port N | --keep-server] — không arg = full app + browser hiện + tốc độ người"
allowed-tools: Bash, Read, Write, Edit
---

## Server status

!`curl -sf http://localhost:4000/health 2>/dev/null && echo "ALREADY-RUNNING" || echo "NOT-RUNNING"`

## Test flow tags hiện có

!`grep -rn "test.describe" e2e/ 2>/dev/null | grep -oE "@FLOW-[0-9]+" | sort -u`

---

## Phase 1 — Parse arguments

Argument có thể:
- **Trống** (DEFAULT): full app, **browser hiện**, tốc độ người thật (SLOWMO=2000ms) → user xem được từng thao tác
- **`FLOW-XXX`**: chỉ tests gắn tag `@FLOW-XXX` (vẫn dùng default mode trừ khi đè bằng flag)
- **`--headless`**: ẩn browser, fast — dùng cho CI / smoke check
- **`--slow`**: hiện browser, SLOWMO=800ms (demo speed)
- **`--fast`**: hiện browser, không slowmo (verify visual nhanh)
- **`--port N`**: dùng port khác mặc định 4000
- **`--keep-server`**: KHÔNG cleanup server sau khi xong (default: cleanup nếu mình start)

Combine được: `FLOW-001 --slow` = chạy 1 flow demo speed. `FLOW-001 --headless` = chỉ verify, không xem.

Verify flow code tồn tại trong "flow tags" ở trên. Nếu user nhập flow code không có → list flows available, dừng.

## Phase 2 — Server lifecycle (TỰ HANDLE)

Đọc "Server status":

### Nếu ALREADY-RUNNING
- Note: dùng server hiện tại
- Set `WE_STARTED_SERVER=false` (không cleanup sau)

### Nếu NOT-RUNNING
1. Start server background:
   ```bash
   cd $(pwd) && PORT=[PORT] npm run dev > /tmp/todo-app-e2e.log 2>&1 &
   ```
2. Wait healthy (max 15s):
   ```bash
   for i in {1..15}; do
     if curl -sf http://localhost:[PORT]/health > /dev/null 2>&1; then
       echo "ready after ${i}s"
       break
     fi
     sleep 1
   done
   ```
3. Nếu vẫn không healthy sau 15s → đọc `/tmp/todo-app-e2e.log`, báo user, dừng.
4. Set `WE_STARTED_SERVER=true` (cleanup sau).

## Phase 3 — Run E2E

Pick npm script theo mode:

| Mode flag | Script | Use case |
|-----------|--------|----------|
| **(none / DEFAULT)** | **`npm run e2e:human`** | **Browser hiện + SLOWMO=2000ms — user xem được** |
| `--headless` | `npm run e2e` | Headless, fast — CI / smoke check |
| `--slow` | `npm run e2e:slow` | SLOWMO=800ms — demo, presentation |
| `--fast` | `npm run e2e:headed` | Browser hiện, no slowmo — verify visual nhanh |

### Toàn bộ
```bash
BASE_URL=http://localhost:[PORT] npm run [script] 2>&1
```

### Theo flow code
```bash
BASE_URL=http://localhost:[PORT] npm run [script] -- --grep @FLOW-XXX 2>&1
```

Capture exit code để biết pass/fail.

## Phase 4 — Cleanup

```bash
if [[ "$WE_STARTED_SERVER" == "true" && -z "$KEEP_SERVER" ]]; then
  PID=$(lsof -ti:[PORT] 2>/dev/null)
  if [[ -n "$PID" ]]; then
    kill "$PID" 2>/dev/null
    echo "Server stopped (PID $PID)"
  fi
fi
```

**Không cleanup nếu:**
- User pass `--keep-server`
- Server đã chạy từ trước (không phải mình start)

## Phase 5 — Phân tích kết quả

### Tất cả PASS
```
✅ E2E PASSED — X/X tests (Chromium)
Scope: [toàn bộ / @FLOW-XXX]
Server: [đã có / mình start + cleanup]
Time: Xs
HTML report: npm run e2e:report
```

### Có FAIL
Build Bug Report cho mỗi failing test:
```
## Bug #N: [tên ngắn]
- Test: [file:line — tên test, flow tag]
- Expected: [...]
- Actual: [...]
- Trace: test-results/.../trace.zip
- Screenshot: test-results/.../screenshot.png
- Severity: CRITICAL / HIGH / MEDIUM
```

## Phase 6 — Auto-fix với debug skill (nếu có FAIL)

Trigger **debug skill**:
```
Bug từ E2E:
- Reproduce: BASE_URL=http://localhost:[PORT] npm run e2e -- --grep @FLOW-XXX
- Failing test: [file:line]
- Trace + screenshot paths
- Expected vs Actual

Yêu cầu:
1. Spawn @debug subagent investigate root cause
2. Verify root cause TRƯỚC khi fix (KHÔNG fix triệu chứng)
3. Fix tối thiểu + regression test
```

Apply fix → `npm run ci` → re-run E2E (tối đa 2 vòng).

## Phase 7 — Confirm

Sau khi pass:
- Cross-check `memory/active.md` → flow code có trong plan không?
- Flow code mới (chưa trong plan) → cảnh báo (test ngoài kế hoạch)
- Bug pattern lặp lại → debug skill auto-append vào `memory/decisions.md`

## Convention: Tag flow code trong test

```typescript
// e2e/todos.spec.ts
test.describe('@FLOW-001 Tạo todo + mark done + delete', () => {
  test('happy path full lifecycle', async ({ page }) => { ... });
});
```

→ Run riêng: `npm run e2e -- --grep @FLOW-001`

## Anti-patterns

- ❌ Bắt user manual start server (auto-handle lifecycle)
- ❌ Skip Bug Report khi fail
- ❌ Auto-fix mà không verify root cause (vi phạm debug skill)
- ❌ Re-run > 2 vòng (sai approach, escalate)
- ❌ Test ngoài flow code đã plan (untracked)
- ❌ Quên cleanup server mình start (leak process)
- ❌ Cleanup server user đã có sẵn (phá flow user)
