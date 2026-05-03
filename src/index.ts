import { serve } from '@hono/node-server';
import { swaggerUI } from '@hono/swagger-ui';
import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { openApiSpec } from './openapi.js';
import todosRouter from './routes/todos.js';
import { UI_HTML } from './ui.js';

const app = new Hono();

if (process.env.NODE_ENV !== 'test') {
  app.use('*', logger());
}

app.get('/', (c) => c.html(UI_HTML));
app.get('/health', (c) => c.json({ success: true, data: { status: 'ok' } }));
app.get('/docs/spec', (c) => c.json(openApiSpec));
app.get('/docs', swaggerUI({ url: '/docs/spec' }));

app.route('/todos', todosRouter);

if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT ?? 4000);
  serve({ fetch: app.fetch, port }, () => {
    console.log(`✓ Todo App running at http://localhost:${port}`);
    console.log(`  UI:    http://localhost:${port}/`);
    console.log(`  API:   http://localhost:${port}/todos`);
    console.log(`  Docs:  http://localhost:${port}/docs`);
  });
}

export default app;
