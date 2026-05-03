# Tiến Độ

> Cập nhật cuối mỗi tính năng hoàn thành. Theo milestone, không theo ngày.

---

## Đã xong

### Claude Code setup (2026-05-03)
- [x] settings.json — permissions, hooks (JSON deny pattern)
- [x] settings.local.json — personal overrides (gitignored)
- [x] Hooks: pre-bash (block destructive commands), post-write (auto-format), on-stop (notification)
- [x] Skills (9): /plan, /scaffold, /doc, /e2e, /review, /analyze, /migrate, /add-tests, /fix
- [x] Agents (9): planner, implementer, test-writer, doc-writer, e2e-tester, schema-designer, security-reviewer, quality-reviewer, api-designer
- [x] Commands (3): /test, /lint, /memory
- [x] Memory: active, decisions, gotchas, tech, progress

---

## Đang làm

*(trống — chạy /plan để bắt đầu)*

---

## Backlog

- [ ] Todos CRUD — /plan todos CRUD để bắt đầu
- [ ] Tags feature (many-to-many)
- [ ] Due date + overdue filter
- [ ] Pagination (cursor-based)
- [ ] Bulk operations

---

## Đã bỏ / Không làm

| Feature | Lý do |
|---|---|
| Auth/JWT | Out of scope cho reference project |
| WebSocket real-time | Phức tạp không cần thiết |
