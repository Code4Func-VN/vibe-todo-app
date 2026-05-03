import { type APIRequestContext, expect, test } from '@playwright/test';

// =====================================================================
// FLOW-001: Tạo việc → đánh dấu xong → xóa
// =====================================================================
test.describe('@FLOW-001 Lifecycle', () => {
  test.beforeEach(async ({ request }) => {
    await clearAllTodos(request);
  });

  test('tạo → tick done → tick lại → delete (qua UI thật)', async ({ page }) => {
    await page.goto('/');

    // Bước 1: thêm việc qua form
    await page.getByTestId('title-input').fill('Mua sữa');
    await page.getByTestId('priority-select').selectOption('high');
    await page.getByTestId('add-btn').click();

    // Bước 2: việc xuất hiện trong danh sách
    const item = page.getByTestId('todo-item').first();
    await expect(item).toBeVisible();
    await expect(item.getByTestId('todo-title')).toHaveText('Mua sữa');
    await expect(item.getByTestId('todo-title')).not.toHaveClass(/done/);

    // Bước 3: tick checkbox → title gạch ngang
    await item.getByTestId('todo-checkbox').click();
    await expect(item.getByTestId('todo-title')).toHaveClass(/done/);

    // Bước 4: tick lại → bỏ gạch
    await item.getByTestId('todo-checkbox').click();
    await expect(item.getByTestId('todo-title')).not.toHaveClass(/done/);

    // Bước 5: xóa → biến khỏi danh sách
    await item.getByTestId('todo-delete').click();
    await expect(page.getByTestId('todo-item')).toHaveCount(0);
  });
});

// =====================================================================
// FLOW-002: Lọc kết hợp
// =====================================================================
test.describe('@FLOW-002 Filter combination', () => {
  test.beforeEach(async ({ request }) => {
    await clearAllTodos(request);
  });

  test('filter completed + priority kết hợp', async ({ page, request }) => {
    // Setup: tạo 3 todos với mức + trạng thái khác nhau
    await request.post('/todos', { data: { title: 'A', priority: 'low' } });
    const b = await request.post('/todos', { data: { title: 'B', priority: 'high' } });
    const bData = (await b.json()).data;
    await request.post('/todos', { data: { title: 'C', priority: 'high' } });
    // mark A as done qua API
    const list = await (await request.get('/todos')).json();
    const aId = list.data.find((t: { title: string }) => t.title === 'A').id;
    await request.put(`/todos/${aId}`, { data: { completed: true } });

    await page.goto('/');

    // Initial: thấy đủ 3
    await expect(page.getByTestId('todo-item')).toHaveCount(3);

    // Filter: chưa xong → còn 2 (B, C)
    await page.getByTestId('filter-completed').selectOption('false');
    await expect(page.getByTestId('todo-item')).toHaveCount(2);

    // Combined: chưa xong + high → còn 2 (B, C đều high)
    await page.getByTestId('filter-priority').selectOption('high');
    await expect(page.getByTestId('todo-item')).toHaveCount(2);

    // Reset filter completed → vẫn còn 2 (high)
    await page.getByTestId('filter-completed').selectOption('');
    await expect(page.getByTestId('todo-item')).toHaveCount(2);

    // Reset cả 2 → đủ 3
    await page.getByTestId('filter-priority').selectOption('');
    await expect(page.getByTestId('todo-item')).toHaveCount(3);

    // Verify B vẫn ở đó (sanity)
    await expect(page.getByText(bData.title)).toBeVisible();
  });
});

// =====================================================================
// FLOW-003: Validation client-side
// =====================================================================
test.describe('@FLOW-003 Validation', () => {
  test.beforeEach(async ({ request }) => {
    await clearAllTodos(request);
  });

  test('title trống → error visible, KHÔNG gọi API', async ({ page }) => {
    await page.goto('/');

    // Watch network — không có POST /todos được gọi khi title trống
    let postCalled = false;
    page.on('request', (req) => {
      if (req.url().endsWith('/todos') && req.method() === 'POST') {
        postCalled = true;
      }
    });

    // Bước 1: click Add khi title trống
    await page.getByTestId('add-btn').click();

    // Bước 2: error visible
    const error = page.getByTestId('error-msg');
    await expect(error).toBeVisible();
    await expect(error).toHaveText(/trống/);

    // Bước 3: không có POST nào
    await page.waitForTimeout(200); // small grace để chắc chắn
    expect(postCalled).toBe(false);
    await expect(page.getByTestId('todo-item')).toHaveCount(0);

    // Bước 4: fill title → submit OK
    await page.getByTestId('title-input').fill('Việc hợp lệ');
    await page.getByTestId('add-btn').click();
    await expect(page.getByTestId('todo-item')).toHaveCount(1);
  });

  test('title chỉ whitespace → error visible', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('title-input').fill('   ');
    await page.getByTestId('add-btn').click();
    await expect(page.getByTestId('error-msg')).toBeVisible();
    await expect(page.getByTestId('todo-item')).toHaveCount(0);
  });
});

// =====================================================================
// FLOW-004: API direct (lập trình viên)
// =====================================================================
test.describe('@FLOW-004 API direct', () => {
  test.beforeEach(async ({ request }) => {
    await clearAllTodos(request);
  });

  test('CRUD lifecycle qua API trực tiếp (không qua UI)', async ({ request }) => {
    // POST → 201 + ApiResponse + todo data
    const createRes = await request.post('/todos', {
      data: { title: 'API test', priority: 'medium' },
    });
    expect(createRes.status()).toBe(201);
    const createBody = await createRes.json();
    expect(createBody.success).toBe(true);
    expect(createBody.data.title).toBe('API test');
    expect(createBody.data.completed).toBe(false);
    const id = createBody.data.id;

    // GET list → 200 + array có todo vừa tạo
    const listRes = await request.get('/todos');
    expect(listRes.status()).toBe(200);
    const listBody = await listRes.json();
    expect(listBody.data.length).toBe(1);
    expect(listBody.data[0].id).toBe(id);

    // GET by id → 200 + same todo
    const getRes = await request.get(`/todos/${id}`);
    expect(getRes.status()).toBe(200);
    expect((await getRes.json()).data.id).toBe(id);

    // PUT → 200 + updated
    const updateRes = await request.put(`/todos/${id}`, {
      data: { completed: true, title: 'API test updated' },
    });
    expect(updateRes.status()).toBe(200);
    const updateBody = await updateRes.json();
    expect(updateBody.data.completed).toBe(true);
    expect(updateBody.data.title).toBe('API test updated');

    // DELETE → 200 + null data
    const deleteRes = await request.delete(`/todos/${id}`);
    expect(deleteRes.status()).toBe(200);
    const deleteBody = await deleteRes.json();
    expect(deleteBody.success).toBe(true);
    expect(deleteBody.data).toBeNull();

    // GET after delete → 404
    const after = await request.get(`/todos/${id}`);
    expect(after.status()).toBe(404);
  });

  test('error responses có format nhất quán (success: false + error)', async ({ request }) => {
    // Missing title
    const r1 = await request.post('/todos', { data: { priority: 'low' } });
    expect(r1.status()).toBe(400);
    const b1 = await r1.json();
    expect(b1.success).toBe(false);
    expect(b1.error).toMatch(/title/);

    // Invalid id
    const r2 = await request.get('/todos/abc');
    expect(r2.status()).toBe(400);
    expect((await r2.json()).success).toBe(false);

    // Not found
    const r3 = await request.get('/todos/9999');
    expect(r3.status()).toBe(404);
    expect((await r3.json()).success).toBe(false);
  });
});

// =====================================================================
// Helpers
// =====================================================================
async function clearAllTodos(request: APIRequestContext): Promise<void> {
  const res = await request.get('/todos');
  const body = await res.json();
  if (body.success && Array.isArray(body.data)) {
    for (const todo of body.data) {
      await request.delete(`/todos/${todo.id}`);
    }
  }
}
