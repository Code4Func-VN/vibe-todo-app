---
description: Cập nhật memory bank cuối session — active.md (luôn), decisions.md (nếu có ADR mới), progress.md (nếu chốt task).
when_to_use: cập nhật memory, cuối session, lưu progress, update memory bank
disable-model-invocation: true
allowed-tools: Read, Edit
---

Cập nhật memory bank dựa trên session vừa rồi.

**Quy tắc:** đọc file hiện tại trước, edit tại chỗ — không rewrite toàn bộ.

## 1. `memory/active.md` (luôn cập nhật)

- **Pending Tasks**: tick `[ ]` → `[x]` cho task đã xong
- **Đã làm trong session này**: liệt kê concrete, có TASK-XXX nếu áp dụng
- **Next step**: 1-2 task tiếp theo cụ thể
- **Cần lưu ý**: gotchas mới phát hiện, context bất thường

## 2. `memory/decisions.md` (chỉ khi có ADR mới)

Append nếu session này chốt quyết định kiến trúc mới (vd: "chọn cursor pagination", "drop tech X").

Format:
```markdown
## [Decision title]
> [Ngày]
**Context**: [tại sao cần quyết định]
**Options considered**: [briefly]
**Decision**: [chọn cái gì]
**Rationale**: [tại sao]
```

## 3. `memory/progress.md` (chỉ khi feature chốt)

- Move feature từ "Đang làm" → "Đã xong" với ngày
- Thêm feature mới vào "Đang làm" nếu bắt đầu

## Output

```
✅ Memory updated
- active.md: tick TASK-XXX, next = TASK-YYY
- decisions.md: + 1 ADR ([title])
- progress.md: [feature] → done

Session summary: [1 câu]
```

## Anti-patterns

- ❌ Rewrite toàn bộ file (mất context cũ)
- ❌ Update file mà không có gì mới (noise commit)
- ❌ Quên active.md (file quan trọng nhất)
- ❌ Append decisions.md cho mọi tweak (chỉ ADR thật sự)
