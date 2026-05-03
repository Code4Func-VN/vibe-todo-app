# Plan

> Project-wide task breakdown. Generated bởi planning skill từ `raw_requirement.md` + `architecture.md`.
> Tasks đánh số liên tục qua time, KHÔNG reset theo feature.
> Working state (task nào current) → đọc `memory/active.md`.

---

## Tasks

### TASK-001: [Tên ngắn]
**Feature**: [feature từ raw_requirement]
**Scope**: [1-2 câu]
**API Contract** (nếu API task):
| Method | Path | Request | Response |
|--------|------|---------|----------|

**DB Schema** (nếu DB task):
```sql
...
```

**TypeScript Types**:
```typescript
export interface ... {}
```

**UI Spec** (nếu UI task):
- Components + data-testid

**Acceptance criteria** (copy từ raw_requirement):
- [ ] ...

**Dependencies**: — / TASK-XXX

**Implement bằng**: tự code hoặc gọi `migration` skill / `system-design` skill nếu cần

---

### TASK-002: ...
...

---

## Business Flows (cho E2E)

### FLOW-001: [Tên flow]
**Tasks liên quan**: TASK-XXX, TASK-YYY
**Steps**:
1. User [action]
2. System [behavior]
3. ...
**Acceptance**: [end-to-end criteria]

### FLOW-002: ...
...

---

## Implementation order

1. TASK-001 — không phụ thuộc
2. TASK-002 — depends TASK-001
3. ...

## Cần lưu ý (project-wide)

- [Gotchas chung cả project]
- [Tech constraints cần nhớ khi implement]
