# Gotchas — Bẫy Đã Từng Gặp

> Bug patterns thực tế — đọc trước khi đụng vào vùng code liên quan.
> Khi gotcha đã được fix hoàn toàn: đánh dấu [ĐÃ FIX - ngày] hoặc xóa.

---

## node:sqlite trả về bigint cho lastInsertRowid

**Vấn đề:** `result.lastInsertRowid` có type `bigint`, không phải `number`. Truyền thẳng vào `.get()` hoặc JSON sẽ throw hoặc serialize sai.

**Fix:** Luôn wrap: `Number(result.lastInsertRowid)` trước khi dùng.

---

## SQLite lưu boolean là integer (0/1)

**Vấn đề:** SQLite không có boolean type. `completed = true` trong TypeScript được lưu là `1`. Khi đọc ra, `row.completed` là `1`, không phải `true`. JSON response sẽ là `"completed": 1` thay vì `"completed": true`.

**Fix:** Tất cả rows phải đi qua `toTodo()` helper trước khi return. Không return raw DB rows.

---

## Vitest/Vite không resolve node:sqlite

**Vấn đề:** `node:sqlite` là Node.js v22.5+ built-in, chưa có trong Vite's hardcoded builtin list. Vite throw "Failed to load url sqlite" khi transform test files.

**Fix:** Dùng `node:test` thay Vitest. Không cần Vite transform, Node.js load `node:sqlite` natively.

---

## tsconfig rootDir conflict với tests

**Vấn đề:** `tsconfig.json` có `rootDir: "src"`. Nếu add `tests` vào `include`, TypeScript throw error vì tests/ nằm ngoài rootDir.

**Fix:** Dùng `tsconfig.check.json` riêng (extends base, override `rootDir: "."`, `noEmit: true`) cho type checking. `npm run typecheck` dùng file này, không phải `tsconfig.json`.

---

## node:test dùng after() không phải afterAll()

**Vấn đề:** Vitest và Jest dùng `afterAll`. Node.js `node:test` dùng `after`. Import sai tên thì teardown không chạy, SQLite connection bị leak.

**Fix:** Import từ `node:test`: `import { describe, it, beforeEach, after } from 'node:test'`. Dùng `after`, không phải `afterAll`.
