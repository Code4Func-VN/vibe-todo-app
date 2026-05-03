# API Conventions

> REST design, HTTP semantics, response shape, validation flow, route handler pattern.

---

## Resource naming

- Plural lowercase: `/todos` ✅ · `/todo` ❌ · `/getTodos` ❌
- Path không chứa verb — dùng HTTP method
- Nested: `/users/:id/todos` thay `/usertodos`
- Kebab-case nếu có nhiều từ: `/auth-tokens` không `/authTokens`

## HTTP semantics

| Code | Khi nào dùng |
|------|---------------|
| 200 | Read thành công, có body |
| 201 | Create thành công, return resource mới |
| 204 | Thành công, không body (DELETE thường) |
| 400 | Validation error (sai format, missing required, parse fail) |
| 401 | Authentication missing/invalid |
| 403 | Authenticated nhưng không có permission |
| 404 | Resource không tồn tại |
| 409 | Conflict (duplicate, version mismatch) |
| 415 | Unsupported Content-Type |
| 422 | Semantic invalid (đúng format nhưng business rule fail) |
| 429 | Rate limit exceeded (kèm `Retry-After` header) |
| 500 | Server error (unexpected) |
| 502/503 | Upstream/downstream lỗi |

## Method semantics

| Method | Idempotent | Body | Use case |
|--------|-----------|------|----------|
| GET | Yes | No | Read |
| POST | No | Yes | Create / non-idempotent action |
| PUT | Yes | Yes | Replace toàn bộ resource |
| PATCH | No (thường) | Yes | Update một phần |
| DELETE | Yes | No | Delete |

DELETE thành công → 200 (có body) HOẶC 204 (no body), nhất quán toàn API.

## ApiResponse wrapper

Mọi endpoint return `ApiResponse<T>`:
```typescript
{ success: true, data: T }       // success
{ success: false, error: string } // error
```
KHÔNG return naked object. Client luôn check `success` trước khi đọc `data`.

Cho lỗi phức tạp (multiple fields):
```json
{
  "success": false,
  "error": "validation failed",
  "details": [
    { "field": "title", "message": "required" },
    { "field": "priority", "message": "must be low|medium|high" }
  ]
}
```

## Validation flow

```
Request → validate (route level) → 400 nếu sai → getDb() → logic → response
```

- Validate TRƯỚC khi đụng DB
- Required fields, enum whitelist, numeric IDs, length/range
- Trả 400 với message ngắn user-facing: `"title is required"`
- Không leak stack/internals

## Route handler pattern

```typescript
import { Hono } from 'hono';
import { getDb } from '../db/index.js';
import type { ApiResponse, Todo } from '../types.js';

const router = new Hono();

router.get('/:id', (c) => {
  // 1. Parse + validate
  const id = Number.parseInt(c.req.param('id'), 10);
  if (Number.isNaN(id)) {
    return c.json<ApiResponse<never>>(
      { success: false, error: 'Invalid ID' }, 400
    );
  }

  // 2. Logic
  const row = getDb().prepare('SELECT * FROM todos WHERE id = ?').get(id);
  if (!row) {
    return c.json<ApiResponse<never>>(
      { success: false, error: 'Not found' }, 404
    );
  }

  // 3. Normalize + return
  return c.json<ApiResponse<Todo>>({
    success: true,
    data: rowToTodo(row)
  });
});

export default router;
```

## Pagination

- **Cursor** cho large/mutable dataset: `?cursor=X&limit=N`
  - Response include `next_cursor` (null nếu hết)
- **Offset** (`?page=N&size=N`) chỉ cho list nhỏ, immutable
- Default limit: 20-50, max hard cap: 100-500

## Filter & Bulk

- Filter trong **query string**: `?completed=false&priority=high`
- KHÔNG filter trong body (GET không có body)
- Filter combinable: AND mặc định, OR cần explicit (`?priority=high,medium`)
- Bulk: endpoint riêng `/todos/bulk` (POST), KHÔNG `?ids=1,2,3` (URL length limit)

## Date format

ISO 8601 UTC: `2026-05-03T14:30:00Z`.
Server lưu UTC, client convert hiển thị theo timezone user.

## Versioning

- Defer cho đến khi có breaking change cần
- URL versioning preferred: `/v1/todos`
- KHÔNG header versioning cho public API (khó cache)

## Headers

### Request
- `Content-Type: application/json` — body JSON
- `Authorization: Bearer <token>` — JWT/OAuth
- `X-API-Key: <key>` — API key auth (KHÔNG để token trong query string)

### Response
- `Content-Type: application/json; charset=utf-8`
- `Cache-Control: no-store` cho dữ liệu sensitive
- `X-Request-Id: <uuid>` — trace ID cho debugging
- `Retry-After: <seconds>` cho 429/503

## CORS

- Whitelist origins cụ thể, KHÔNG `*` cho API có cookie/auth
- `Access-Control-Allow-Credentials: true` chỉ khi cần
- Preflight cache: `Access-Control-Max-Age: 86400`

## Rate limiting

- Trả `429` với `Retry-After: <seconds>`
- Identify by API key (preferred) hoặc IP
- Tier khác nhau cho authenticated vs anonymous
- Header tracking: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## Breaking changes

Những thay đổi sau là **breaking** — cần version bump:
- Bỏ field response
- Đổi type field
- Đổi status code 2xx ↔ 4xx
- Đổi required ↔ optional input
- Đổi enum values
- Đổi URL structure

Non-breaking: thêm field optional, thêm endpoint, thêm enum value (nếu client default-handle).
