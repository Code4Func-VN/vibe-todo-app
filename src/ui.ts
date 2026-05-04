export const UI_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Sổ Tay Việc Cần Làm</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      max-width: 720px;
      margin: 32px auto;
      padding: 0 16px;
      background: #f5f5f7;
      color: #1d1d1f;
    }
    h1 { font-size: 28px; margin-bottom: 24px; }
    .card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .form-row { display: flex; flex-direction: column; gap: 12px; }
    label { font-weight: 500; font-size: 14px; display: flex; flex-direction: column; gap: 4px; }
    input, textarea, select, button {
      font: inherit;
      padding: 12px;
      border: 1px solid #d2d2d7;
      border-radius: 8px;
      background: white;
      width: 100%;
      min-height: 44px;
    }
    textarea { min-height: 80px; resize: vertical; }
    button {
      background: #0071e3; color: white; border: none;
      cursor: pointer; font-weight: 500;
    }
    button:hover { background: #0077ed; }
    button.delete { background: #ff3b30; padding: 12px 16px; font-size: 13px; min-height: 44px; width: auto; flex: none; }
    button.delete:hover { background: #ff453a; }
    .error {
      color: #ff3b30; background: #fff1f0; padding: 10px 12px;
      border-radius: 8px; margin-top: 8px; display: none;
    }
    .error.visible { display: block; }
    .filters { display: flex; gap: 12px; flex-wrap: wrap; }
    .filters > div { flex: 1; min-width: 160px; }
    .todo-item {
      display: flex; align-items: center; gap: 12px;
      padding: 12px; border-bottom: 1px solid #e5e5ea;
      min-height: 44px;
    }
    .todo-item:last-child { border-bottom: none; }
    .todo-item-toggle {
      display: flex; flex-direction: row; align-items: center; gap: 12px;
      flex: 1; min-height: 44px; cursor: pointer;
      font-weight: 400;
    }
    .todo-item input[type="checkbox"] {
      width: 18px; height: 18px; min-height: 0; cursor: pointer; flex: none;
    }
    .todo-title { flex: 1; }
    .todo-title.done { text-decoration: line-through; color: #6e6e73; }
    .badge {
      padding: 3px 8px; border-radius: 4px; font-size: 12px; font-weight: 500;
    }
    .badge.high { background: #ffe5e5; color: #c41e1e; }
    .badge.medium { background: #fff4e5; color: #c47919; }
    .badge.low { background: #e5f3ff; color: #1e7ec4; }
    .empty { text-align: center; color: #6e6e73; padding: 24px; }
    @media (max-width: 480px) {
      body { padding: 0 12px; margin: 16px auto; }
      .filters { flex-direction: column; }
      .filters > div { min-width: 0; }
    }
  </style>
</head>
<body>
  <h1>Sổ Tay Việc Cần Làm</h1>

  <div class="card">
    <div class="form-row">
      <label><span class="label-text">Tên việc <span aria-hidden="true">*</span></span>
        <input type="text" data-testid="title-input" placeholder="Việc cần làm..." required aria-required="true" />
      </label>
      <label><span class="label-text">Mô tả thêm (tùy chọn)</span>
        <textarea data-testid="desc-input" placeholder="Ghi chú thêm..."></textarea>
      </label>
      <label><span class="label-text">Mức ưu tiên</span>
        <select data-testid="priority-select">
          <option value="low">Thấp</option>
          <option value="medium" selected>Vừa</option>
          <option value="high">Cao</option>
        </select>
      </label>
      <button data-testid="add-btn">Thêm</button>
      <div class="error" data-testid="error-msg"></div>
    </div>
  </div>

  <div class="card">
    <div class="filters">
      <div>
        <label><span class="label-text">Trạng thái</span>
          <select data-testid="filter-completed">
            <option value="">Tất cả</option>
            <option value="false">Chưa xong</option>
            <option value="true">Đã xong</option>
          </select>
        </label>
      </div>
      <div>
        <label><span class="label-text">Mức ưu tiên</span>
          <select data-testid="filter-priority">
            <option value="">Tất cả</option>
            <option value="high">Cao</option>
            <option value="medium">Vừa</option>
            <option value="low">Thấp</option>
          </select>
        </label>
      </div>
    </div>
  </div>

  <div class="card">
    <div data-testid="todo-list"></div>
  </div>

<script>
const $ = (sel) => document.querySelector(\`[data-testid="\${sel}"]\`);
const titleInput = $('title-input');
const descInput = $('desc-input');
const prioritySelect = $('priority-select');
const addBtn = $('add-btn');
const errorMsg = $('error-msg');
const filterCompleted = $('filter-completed');
const filterPriority = $('filter-priority');
const todoList = $('todo-list');

const PRIORITY_LABEL = { low: 'Thấp', medium: 'Vừa', high: 'Cao' };

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.add('visible');
}

function clearError() {
  errorMsg.textContent = '';
  errorMsg.classList.remove('visible');
}

function renderTodos(todos) {
  todoList.innerHTML = '';
  if (todos.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'Chưa có việc nào';
    todoList.appendChild(empty);
    return;
  }
  for (const todo of todos) {
    const item = document.createElement('div');
    item.className = 'todo-item';
    item.dataset.testid = 'todo-item';
    item.dataset.id = String(todo.id);

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.dataset.testid = 'todo-checkbox';
    cb.checked = todo.completed;
    cb.addEventListener('change', () => toggleDone(todo.id, cb.checked));

    const title = document.createElement('span');
    title.className = 'todo-title' + (todo.completed ? ' done' : '');
    title.dataset.testid = 'todo-title';
    title.textContent = todo.title;

    const toggle = document.createElement('label');
    toggle.className = 'todo-item-toggle';
    toggle.append(cb, title);

    const badge = document.createElement('span');
    badge.className = 'badge ' + todo.priority;
    badge.dataset.testid = 'todo-priority';
    badge.textContent = PRIORITY_LABEL[todo.priority];

    const del = document.createElement('button');
    del.className = 'delete';
    del.dataset.testid = 'todo-delete';
    del.textContent = 'Xóa';
    del.addEventListener('click', () => deleteTodo(todo.id));

    item.append(toggle, badge, del);
    todoList.appendChild(item);
  }
}

async function loadTodos() {
  const params = new URLSearchParams();
  if (filterCompleted.value) params.set('completed', filterCompleted.value);
  if (filterPriority.value) params.set('priority', filterPriority.value);
  const qs = params.toString();
  const res = await fetch('/todos' + (qs ? '?' + qs : ''));
  const body = await res.json();
  if (body.success) renderTodos(body.data);
}

async function addTodo() {
  clearError();
  const title = titleInput.value.trim();
  if (!title) {
    showError('Tên việc không được trống');
    return;
  }
  const payload = {
    title,
    description: descInput.value.trim() || undefined,
    priority: prioritySelect.value,
  };
  const res = await fetch('/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await res.json();
  if (!body.success) {
    showError(body.error || 'Lỗi không xác định');
    return;
  }
  titleInput.value = '';
  descInput.value = '';
  prioritySelect.value = 'medium';
  await loadTodos();
}

async function toggleDone(id, completed) {
  await fetch('/todos/' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed }),
  });
  await loadTodos();
}

async function deleteTodo(id) {
  await fetch('/todos/' + id, { method: 'DELETE' });
  await loadTodos();
}

addBtn.addEventListener('click', addTodo);
titleInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTodo();
});
filterCompleted.addEventListener('change', loadTodos);
filterPriority.addEventListener('change', loadTodos);

loadTodos();
</script>
</body>
</html>`;
