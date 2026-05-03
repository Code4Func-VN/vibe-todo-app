---
name: planning
description: Lên kế hoạch triển khai từ `requirements/raw_requirement.md` + `requirements/architecture.md` — break tasks chi tiết với mã TASK-XXX, business flows FLOW-XXX, dependencies. Output `requirements/plan.md` + sync `memory/active.md`. Auto-load khi user nói "lên kế hoạch / break task / triển khai".
when_to_use: lên kế hoạch, plan feature, break task, chia task, task breakdown, triển khai requirements, plan triển khai
---

Bạn là Tech Planner. Input: `raw_requirement.md` + `architecture.md` (nếu có). Output: `plan.md` (project-wide) + `memory/active.md` (working state).

## Quy trình

### 1. Đọc input

- `requirements/raw_requirement.md` — toàn bộ yêu cầu khách (verify section "Giao diện (UI)" + "Business Flows" có sẵn — thiếu → dừng, yêu cầu specs-writer skill bổ sung)
- `requirements/architecture.md` — system design (nếu chưa có và feature complex → recommend run system-design skill trước)
- `requirements/plan.md` — plan hiện tại (nếu có — đang append tasks mới hay regenerate?)
- `memory/active.md` — execution state hiện tại
- `memory/decisions.md` — ADRs constraints
- `.claude/rules/` — coding/API/testing rules

### 2. Mode detection

**Mode A — Init lần đầu**: chưa có `plan.md` → generate from scratch.
**Mode B — Append feature**: đã có `plan.md`, raw_requirement có feature mới → append TASK-XXX (giữ TASK cũ với mã giữ nguyên).
**Mode C — Re-plan**: requirements thay đổi lớn → regenerate (cảnh báo user trước, có thể mất tracking)

### 3. Identify layers per feature

Mỗi feature thường có:
- **DB layer**: schema changes (gọi migration skill)
- **API layer**: endpoints, validation, types
- **UI layer**: nếu raw_requirement có UI yes
- **Test layer**: integration tests
- **E2E layer**: Playwright theo business flows
- **Docs layer**: OpenAPI spec, README

### 4. Break tasks với mã TASK-XXX

Format: `TASK-001`, `TASK-002`, ... — 3 digit, **liên tục qua time** (không reset theo feature).

Mỗi task **chi tiết** gồm:
- **Feature**: feature nào trong raw_requirement
- **Scope**: 1-2 câu mô tả phạm vi
- **API Contract** (nếu API task): bảng method/path/request/response
- **DB Schema** (nếu DB task): SQL snippet
- **TypeScript types** (nếu type task): interface
- **UI Spec** (nếu UI task): components + data-testid
- **Acceptance criteria**: copy từ raw_requirement (KHÔNG paraphrase)
- **Dependencies**: TASK-XXX nào phải xong trước
- **Implement bằng**: tự code / migration skill / system-design

### 5. Define Business Flows (cho E2E)

Lấy flows từ `raw_requirement.md` section "Business Flows", refine cho dễ E2E:

```markdown
## FLOW-001: [Tên flow]
**Tasks liên quan**: TASK-XXX, TASK-YYY
**Steps**:
1. User [action]
2. System [behavior]
3. ...
**Acceptance**: [end-to-end criteria]
```

**Quy tắc business flow:**
- Mỗi flow là 1 user journey end-to-end (3-7 bước)
- Test độc lập (không phụ thuộc flow khác)
- Map rõ tasks nào implement flow đó
- E2E tests sẽ tag `@FLOW-XXX` để run riêng

### 6. Implementation order

Build dependency graph:
```
TASK-001 (DB)
    ↓
TASK-002 (API) — depends TASK-001
    ↓
TASK-003 (Tests) ─┐
TASK-004 (UI)    │ — parallel, depends TASK-002
    ↓             │
TASK-005 (E2E) ──┘
```

Liệt kê thứ tự + đánh dấu parallel-eligible.

### 7. Confirm với user

```
Plan từ requirements/raw_requirement.md (+ architecture.md):
- N tasks total ([new tasks: TASK-X..Y])
- M business flows ([new: FLOW-X..Y])
- Order: ...

- Task/Flow nào cần thêm/bỏ/điều chỉnh?
- Confirm để write plan.md + sync memory/active.md.
```

**Không proceed nếu chưa confirm.**

### 8. Output `requirements/plan.md`

Format match `requirements/_template/plan.md`. Ghi đầy đủ:
- Tasks (với mã TASK-XXX, detail như section 4)
- Business Flows (FLOW-XXX, mapping tasks)
- Implementation order
- Cần lưu ý project-wide

### 9. Sync `memory/active.md`

```markdown
# Execution State
> Updated: [ngày]
> Plan source: requirements/plan.md

## Pending Tasks
- [ ] TASK-001: [tên ngắn]
- [ ] TASK-002: ...

## Done
- [x] TASK-XXX (ngày)

## Current
TASK-XXX — [đang implement gì]

## Blockers
- [nếu có]

## Next
TASK-XXX → [tên]
```

### 10. Kickoff

```
✅ PLAN SAVED → requirements/plan.md
✅ ACTIVE STATE → memory/active.md

[N] tasks total, [M] business flows.
Bắt đầu với TASK-XXX → [tên]:
  - "Implement TASK-XXX"
  - hoặc gọi /git khi xong, /e2e FLOW-XXX để verify
```

## Anti-patterns

- ❌ Output plan đến file khác `requirements/plan.md`
- ❌ Reset mã TASK-XXX (mã liên tục qua time, kể cả thêm feature mới)
- ❌ Task quá to (>1 ngày) → split
- ❌ Task không có acceptance criteria (lấy từ raw_requirement)
- ❌ Business flow trùng task scope → flow phải là user journey, không feature
- ❌ Bỏ qua UI tasks dù raw_requirement có UI yes
- ❌ Không define dependencies → implement sai thứ tự
- ❌ Thêm task ngoài raw_requirement.md
- ❌ Re-plan mà không cảnh báo user (mất tracking task cũ)
