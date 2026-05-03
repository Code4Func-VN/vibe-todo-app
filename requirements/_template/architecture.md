# Architecture

> System-wide design. Generated bởi system-design skill từ `raw_requirement.md`.
> Update khi tech choice thay đổi hoặc thêm component lớn.

---

## Stack

| Layer | Technology | Lý do |
|-------|-----------|-------|
| Backend framework | [vd: Hono] | [lý do chọn] |
| Database | [vd: node:sqlite] | ... |
| Frontend | [vd: vanilla TS + HTML] | ... |
| Testing | [vd: node:test + Playwright] | ... |
| Deployment | [vd: local Node server] | ... |

## Components

```
[ASCII diagram hoặc mô tả]
User → API (Hono routes) → Service layer → DB (SQLite singleton)
                ↓
              UI (HTML/JS frontend)
```

### [Component 1]
**Responsibility**: [làm gì]
**Files**: `src/...`
**Interface**: [API/contract với components khác]

### [Component 2]
...

## Data flow

[Mô tả flow chính: request → response, ví dụ user action]

## Schema overview

```sql
-- High-level overview, chi tiết trong src/db/index.ts
CREATE TABLE foo (...);
CREATE TABLE bar (...);
```

## Cross-cutting concerns

| Concern | Approach |
|---------|----------|
| Validation | Route level, trước khi đụng DB |
| Error handling | try/catch ở boundary, ApiResponse wrapper |
| Logging | [console / structured logger] |
| Auth | [none / JWT / session] |
| Caching | [none / in-memory / Redis] |
| Rate limiting | [none / per-IP / per-key] |

## Trade-offs accepted

- [Cái gì compromise và tại sao chấp nhận]

## Future considerations (NOT implementing now)

- [Thứ có thể cần sau, ghi chú để biết, không build vội]

## Related ADRs

→ Đọc `memory/decisions.md` cho decision rationale chi tiết.
