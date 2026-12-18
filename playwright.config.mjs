import { defineConfig, devices } from '@playwright/test';
import { GITHUB_BASE } from './src/seo/routes.js';
const base = process.env.CF_PAGES === '1' ? '/' : GITHUB_BASE;
const port = Number(process.env.SEO_TEST_PORT || 4175);
const origin = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: './tests/browser',
  timeout: 30_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  reporter: 'list',
  use: { ...devices['Desktop Chrome'], baseURL: origin, launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {} },
  webServer: { command: 'node scripts/serve-seo.mjs', url: `${origin}${base}`, reuseExistingServer: false, timeout: 15_000 },
});
