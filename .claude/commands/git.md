---
description: Git workflow — conventional commits, security scan, PR creation. Auto-commit sau code changes.
when_to_use: commit, git, push, PR, conventional commits, branch
argument-hint: "[pr | scan | branch] — không arg = auto-commit"
allowed-tools: Bash(git:*), Bash(gh:*), Read
---

Git workflow theo Conventional Commits + security scan + test gate.

## Behavior

### Auto-commit (default — không có arg)

Khi user nói "commit thay đổi này", "save progress", hoặc sau khi hoàn thành task:

1. **Test gate**: nếu commit type là `feat` / `fix` / `refactor` → chạy `npm run ci` trước. CI fail = không commit.
2. **Scan secrets**: scan staged files cho API keys, .env, credentials. Nếu có → STOP, báo user, không commit.
3. **Stage selectively**: dùng `git add <file>` cụ thể, không bao giờ `git add .` hoặc `git add -A`.
4. **Split nếu mixed**: nếu changes có nhiều type/scope → commit riêng từng cái.
5. **Commit message** theo Conventional Commits (xem section dưới).
6. **Output structured result** — không hỏi permission.

### `/git pr` — Create PR

1. Verify branch không phải main/master
2. Verify all tests pass + integration tests pass (PR-level required)
3. Push branch lên remote (`git push -u origin HEAD`)
4. Tạo PR với template:
   ```
   ## Summary
   [1-3 bullets — what changed and why]
   
   ## Test plan
   - [ ] npm run ci pass
   - [ ] E2E covered (FLOW-XXX)
   - [ ] Manual smoke test
   ```
5. PR là **deliberate decision** — không bao giờ auto-create.

### `/git scan` — Security scan

Scan tất cả tracked files:
- Patterns: `API_KEY`, `SECRET`, `password`, `BEGIN PRIVATE KEY`, `.env`, `aws_access_key`, `ghp_`, `sk-`
- File patterns block: `.env`, `*.pem`, `id_rsa`, `credentials.json`, `*.p12`

Output: list file:line nếu match. Nếu sạch → ✅.

### `/git branch` — Branch ops

- List branches (local + remote)
- Identify stale (merged > 30 ngày)
- Đề xuất delete (KHÔNG tự delete — confirm với user)

## Conventional Commits

Format: `type(scope): description`

**Types** (priority order):
- `feat`: tính năng mới (user-facing)
- `fix`: bug fix
- `refactor`: code change không đổi behavior, không đổi tests
- `perf`: performance improvement
- `test`: thêm/sửa tests only
- `docs`: documentation only
- `chore`: build/deps/config
- `ci`: CI config

**Rules:**
- Subject ≤ 72 chars, lowercase, imperative present tense
- Body explains **why**, không what
- One logical change per commit (split nếu mixed)
- **Không AI attribution** trong commit message
- **Reference task code** nếu áp dụng: `feat(todos): add due_date field [TASK-005]`

## Test enforcement (auto-commit)

| Type | Unit test | Integration test |
|------|-----------|------------------|
| feat | **Required** — viết test CÙNG code | per PR |
| fix | **Required** — test reproduce bug | per PR |
| refactor | **Required** — existing tests pass, KHÔNG sửa tests | per PR |
| perf | **Required** | per PR |
| docs / chore / ci / style | Không bắt buộc | Không bắt buộc |
| `/git pr` | All pass | **Required** before PR |

**Anti-rationalizations** (TỪ CHỐI):
- "I'll add tests later" → No. `feat` không test = blocked.
- "Small change" → Small breaks things. Test it.
- "Refactor cần sửa tests" → Nếu sửa tests, không phải refactor — là behavior change.

## Output format

### Auto-commit success
```
✓ feat(todos): add due_date field [TASK-005]
  3 files (+47/-12)
  tests: 22 passed
```

### Blocked by secret
```
✗ BLOCKED: secret detected in src/config.ts:42
  Pattern: API_KEY = "sk-..."
  Action: unstaged. Add to .gitignore và rotate secret.
```

### Blocked by tests
```
✗ BLOCKED: npm run ci fails
  - 2 tests failing in tests/todos.test.ts
  Action: fix tests trước khi commit.
```

### PR created
```
✓ PR created: https://github.com/<owner>/<repo>/pull/<n>
  Branch: feat/todos-due-date → main
  Tests: integration ✅ + unit ✅
```

## Anti-patterns

| Don't | Do |
|-------|----|
| Hỏi user "có commit không?" | Auto-commit khi code xong |
| `git add .` blindly | `git add <file>` specific |
| `"fix stuff"` | `fix(auth): resolve token expiry redirect [TASK-012]` |
| Force push to main | Never |
| Giant commit (30+ files) | Split by type/scope |
| Commit secrets | Scan → STOP → .gitignore → rotate |
| `--no-verify` | Fix hook issue |
| Auto-create PR | PR là explicit `/git pr` |
| AI attribution in message | Never |
