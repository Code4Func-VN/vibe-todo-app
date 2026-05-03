# Quyết Định Kiến Trúc

> Ràng buộc thiết kế đã chốt — giữ nguyên cho đến khi có quyết định mới ghi đè.
> Khi Claude đề xuất hướng khác, kiểm tra đây trước.

---

## Test runner: node:test, không phải Vitest

Vitest/Vite không thể resolve `node:sqlite` (Node.js v22.5+ built-in, chưa có trong Vite's hardcoded builtin list). Dùng `node:test` + `tsx` — native, zero config, không cần transform.

Khi thêm test file mới: import từ `node:test` và `node:assert/strict`. Không cài Vitest.

## SQLite singleton qua getDb()

`getDb()` tạo connection một lần, các lần gọi sau trả về instance đó. SQLite's WAL mode không support multiple writer connections. Không gọi `new DatabaseSync()` trực tiếp ngoài `src/db/index.ts`.

## Validate ở route level, không ở DB layer

Mọi validation (required fields, enum values) xảy ra trong `src/routes/`, trước khi gọi getDb(). Route trả về 400 trước khi đụng đến DB. DB layer không throw validation errors.

## ApiResponse<T> wrapper trên tất cả endpoints

Tất cả responses: `{ success: boolean, data?: T, error?: string }`. Không return naked objects. Client luôn check `success` trước khi dùng `data`.

## Real SQLite trong tests, không mock

`DB_PATH=:memory:` (set bởi npm test command). Không mock `getDb()`. Real SQLite bắt được CHECK constraints, trigger behavior, migration bugs mà mock bỏ qua.

## Named SQL params cho UPDATE

UPDATE queries dùng `@fieldName` syntax và pass object `{ fieldName: value }`. Tránh spreading `unknown[]` vào `.run()` gây TypeScript errors.
