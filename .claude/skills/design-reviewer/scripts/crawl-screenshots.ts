#!/usr/bin/env -S npx tsx
/**
 * Crawl screenshots cho design-reviewer skill.
 *
 * Output: .design-review/shots/{route-slug}-{viewport}-{state}.png
 *       + .design-review/shots/{route-slug}-{viewport}-{state}.meta.json
 *
 * Usage:
 *   npx tsx .claude/skills/design-reviewer/scripts/crawl-screenshots.ts
 *
 * Yêu cầu: app đang chạy ở http://localhost:4000.
 */

import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from '@playwright/test';

const BASE_URL = process.env.DESIGN_REVIEW_URL ?? 'http://localhost:4000';
const OUT_DIR = '.design-review/shots';

const VIEWPORTS = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
] as const;

type Route = {
  path: string;
  slug: string;
  states: ReadonlyArray<{
    name: string;
    setup: (page: Page) => Promise<void>;
  }>;
};

const ROUTES: ReadonlyArray<Route> = [
  {
    path: '/',
    slug: 'home',
    states: [
      {
        name: 'empty',
        setup: async (page) => {
          await page.evaluate(async () => {
            const res = await fetch('/todos');
            const body = await res.json();
            if (body.success && Array.isArray(body.data)) {
              await Promise.all(
                body.data.map((t: { id: number }) =>
                  fetch(`/todos/${t.id}`, { method: 'DELETE' }),
                ),
              );
            }
          });
          await page.reload({ waitUntil: 'networkidle' });
        },
      },
      {
        name: 'with-data',
        setup: async (page) => {
          await page.evaluate(async () => {
            const seed = [
              { title: 'Mua sữa', description: 'Vinamilk 1L', priority: 'high' },
              { title: 'Đi tập gym', priority: 'medium' },
              { title: 'Đọc sách 20 phút', priority: 'low' },
              {
                title: 'Họp team review thiết kế giao diện app — tiêu đề rất dài để test wrap',
                priority: 'medium',
              },
            ];
            for (const t of seed) {
              await fetch('/todos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(t),
              });
            }
          });
          await page.reload({ waitUntil: 'networkidle' });
        },
      },
      {
        name: 'error',
        setup: async (page) => {
          await page.locator('[data-testid="add-btn"]').click();
        },
      },
    ],
  },
];

async function snap(page: Page, file: string): Promise<void> {
  await page.screenshot({ path: file, fullPage: true });
}

async function main() {
  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });

  // Health check
  const probe = await fetch(`${BASE_URL}/health`).catch(() => null);
  if (!probe || !probe.ok) {
    console.error(`FATAL: ${BASE_URL}/health không phản hồi. Start server trước khi crawl.`);
    process.exit(1);
  }

  let browser: Browser | null = null;
  try {
    browser = await chromium.launch();
    const ctx = await browser.newContext();

    let count = 0;
    for (const vp of VIEWPORTS) {
      for (const route of ROUTES) {
        for (const state of route.states) {
          const page = await ctx.newPage();
          await page.setViewportSize({ width: vp.width, height: vp.height });
          await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'networkidle' });
          await state.setup(page);
          // Đợi DOM ổn định sau setup (animation, fetch).
          await page.waitForTimeout(300);

          const stem = `${route.slug}-${vp.name}-${state.name}`;
          const png = join(OUT_DIR, `${stem}.png`);
          const meta = join(OUT_DIR, `${stem}.meta.json`);

          await snap(page, png);
          await writeFile(
            meta,
            JSON.stringify(
              {
                route: route.path,
                viewport: { name: vp.name, width: vp.width, height: vp.height },
                state: state.name,
                url: `${BASE_URL}${route.path}`,
                capturedAt: new Date().toISOString(),
              },
              null,
              2,
            ),
          );

          await page.close();
          count++;
          console.log(`✓ ${stem}`);
        }
      }
    }

    console.log(`\nDone. ${count} screenshots → ${OUT_DIR}/`);
  } finally {
    await browser?.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
