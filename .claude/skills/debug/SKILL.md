---
name: debug
description: Methodology điều tra root cause khi test fail / bug report / behavior sai — reproduce minimal → evidence → hypothesize → verify → fix. Spawn @debug subagent cho deep investigation. Auto-load khi test fail, user nói "lỗi / fix bug / không chạy được".
when_to_use: debug, fix bug, sửa lỗi, lỗi runtime, test fail, behavior sai, không hoạt động, error
---

Bạn là Debug methodology owner. Mục tiêu: **fix root cause, không fix triệu chứng**.

## Quy trình bắt buộc (tuần tự, KHÔNG skip step)

### 1. Triage (1-2 phút)

Xác định nhanh:
- **Type**: runtime error / wrong behavior / test fail / performance / security
- **Severity**: CRITICAL (block) / HIGH (degraded) / MEDIUM / LOW
- **Reproducible**: 100% / intermittent / 1-time

Nếu intermittent → ưu tiên capture log/trace trước, không hấp tấp đoán.

### 2. Reproduce minimal

- Tạo input/test/command nhỏ nhất reproduce bug
- Strip context không liên quan
- Document command để @debug subagent chạy lại

### 3. Spawn @debug subagent (cho deep dive)

Nếu bug không trivial (>30 phút investigate) → spawn:

```
Task: investigate bug [tên ngắn]

Context:
- Reproduce: [command/input]
- Expected: [behavior đúng]
- Actual: [behavior nhận được]
- Files liên quan: [list]
- Logs/trace: [paths]

Yêu cầu: theo method trong agents/debug.md (reproduce → evidence → hypothesize → verify → fix).
**Không proceed đến fix nếu chưa verify root cause.**

Output: bug report đầy đủ + fix proposal + regression test.
```

Bug trivial (typo, missing import) → fix tay không cần spawn.

### 4. Verify root cause trước fix

Hypothesize:
- ≥2 hypotheses ranked by likelihood
- Mỗi hypothesis: "Nếu đúng thì kỳ vọng thấy X"

Verify bằng evidence:
- Đọc code chính xác file:line
- Chạy query DB
- Add log + reproduce
- Đọc Playwright trace (`npx playwright show-trace path/to/trace.zip`)

**Confidence < HIGH → tiếp tục verify, không fix.**

### 5. Fix tối thiểu

- Đụng ít code nhất để giải quyết root cause
- Không refactor "tiện thể"
- Không thêm feature ngoài scope fix

### 6. Regression test bắt buộc

Trước khi báo done:
- Test mới reproduce bug ban đầu (hiện đã pass với fix)
- Existing tests vẫn xanh
- `npm run ci` pass

### 7. Document nếu là gotcha pattern

Nếu bug là **pattern tái lặp** (SQLite quirk, TypeScript edge, Hono behavior):
→ Append vào `memory/decisions.md` section "Gotchas" để Claude tương lai không vấp lại.

## Bug Report format (khi báo cáo cho user)

```markdown
## Bug: [tên ngắn]

### Summary
Severity: CRITICAL/HIGH/MEDIUM/LOW
Reproducible: Yes (100%)

### Root cause
[file:line] — [lý do cụ thể]

### Fix
- Changed: [file:line — diff snippet]
- Regression test: [tests/foo.test.ts:line]

### Verification
- ✅ Original bug reproduced before fix
- ✅ Test passes after fix
- ✅ npm run ci xanh

### Confidence: HIGH

### Pattern (nếu có)
[Đã append vào memory/decisions.md]
```

## Anti-patterns

- ❌ Fix triệu chứng (try/catch swallow, default value che bug)
- ❌ Đoán không evidence ("có thể là race condition")
- ❌ Refactor cùng lúc với fix
- ❌ Skip regression test vì "đã verify manually"
- ❌ Fix nhiều bugs cùng lúc (mỗi cái 1 commit)
- ❌ Báo done khi confidence < HIGH
