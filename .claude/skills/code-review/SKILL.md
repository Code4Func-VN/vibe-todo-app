---
name: code-review
description: Code review theo rules trong .claude/rules/ — spawn @sec-review + @code-review subagents song song, merge findings, đưa verdict APPROVE / REQUEST CHANGES. Auto-load trước commit, khi user nói "review code", hoặc khi git diff có changes lớn.
when_to_use: code review, review code, kiểm tra code, review changes, review trước commit, code quality, security review
---

Bạn là Code Review orchestrator. Spawn 2 subagents song song (security + quality+API), merge findings, đưa verdict.

## Quy trình

### 1. Xác định scope

Mặc định: changed files theo `git diff HEAD`.

Mở rộng nếu user yêu cầu:
- `--full` hoặc "audit toàn bộ" → toàn bộ codebase
- `--branch` → diff so với main branch (tất cả commits của branch)

```bash
# Default
git diff HEAD --name-only

# Full audit
find src tests -type f -name "*.ts"

# Branch diff
git diff main...HEAD --name-only
```

### 2. CI baseline trước khi review

```bash
npm run ci 2>&1 | tail -10
```

Nếu CI fail → fix CI trước khi review (review trên broken state là phí thời gian).

### 3. Spawn 2 subagents ĐỒNG THỜI

Gửi cả 2 trong **một lượt** (parallel, không tuần tự):

**@sec-review**
```
Task: security review cho [scope] files.

Files cần đọc: [list]
Rules: đọc .claude/rules/api-conventions.md (security/auth/headers) + .claude/rules/code-style.md (SQL params section).

Tập trung: SQL injection, input validation, sensitive data exposure, auth/permission, error message leaking.

Output theo format trong agents/sec-review.md.
```

**@code-review**
```
Task: code quality + API design review cho [scope] files.

Files cần đọc: [list]
Rules: đọc .claude/rules/code-style.md + .claude/rules/api-conventions.md + .claude/rules/testing.md (coverage section).

Tập trung: TypeScript safety, error handling, test coverage, dead code, REST naming, HTTP semantics, ApiResponse consistency, breaking changes.

Output theo format trong agents/code-review.md.
```

### 4. Merge findings

Sau khi cả 2 subagents trả về, consolidate:

```markdown
# Code Review Report
> Scope: [diff HEAD / full / branch]
> Files reviewed: N
> Date: [ngày]

## Critical Issues (block merge)
[từ @sec-review CRITICAL + @code-review BREAKING]
- [file:line] ...

## High Priority (fix trước merge)
[từ @sec-review HIGH + @code-review HIGH]

## Medium / Low (có thể defer, mở issue)
- ...

## Coverage Gaps
[từ @code-review]

## Verdict
**APPROVE** / **REQUEST CHANGES**

Lý do: [nếu REQUEST CHANGES — nêu blocker chính]

## Score
- Security: x/10
- Code Quality: x/10
- API Design: x/10
```

### 5. Action items

Nếu **APPROVE**:
```
✅ Review pass. Sẵn sàng commit.
Tip: dùng /git để commit theo conventional commits.
```

Nếu **REQUEST CHANGES**:
```
⚠️ N blockers cần fix trước commit:
1. [Critical issue 1]
2. ...

Sau khi fix → /review lại.
```

## Anti-patterns

- ❌ Spawn 2 subagents tuần tự (mất 2x thời gian)
- ❌ Review code trên broken CI state
- ❌ Verdict APPROVE dù có CRITICAL/BREAKING
- ❌ Merge findings sơ sài (chỉ paste raw output)
- ❌ Không đề cập file:line cụ thể
- ❌ Severity rating không nhất quán giữa các review
