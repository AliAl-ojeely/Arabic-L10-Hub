import { test, expect } from '@playwright/test';
import { rawTranslations } from '../../src/services/dataLoader.js';
import { allPaths, staticPaths, gamePath, hostedPath, GITHUB_BASE, SITE_ORIGIN } from '../../src/seo/routes.js';
import { pageMetadata, encodeAssetPath } from '../../src/seo/metadata.js';
const base = process.env.CF_PAGES === '1' ? '/' : GITHUB_BASE;
const origin = `http://127.0.0.1:${Number(process.env.SEO_TEST_PORT || 4175)}`;
const target = (path) => hostedPath(base, path);

// Block third-party video/analytics requests only; exercise every first-party asset normally.
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
});
async function assertPage(page, path, expectedHeading) {
  await expect(page.locator('[data-seo-static]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1, name: expectedHeading, exact: true })).toBeVisible();
  await expect(page).toHaveTitle(pageMetadata(path).title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE_ORIGIN + path);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', pageMetadata(path).description);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  await expect(page).toHaveURL(origin + target(path));
}
for (const game of rawTranslations) {
  const path = gamePath(game.folderName);
  test(`${game.folderName}: direct, refresh and legacy`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const response = await page.goto(target(path), { waitUntil: 'domcontentloaded' });
    expect(response.status()).toBe(200);
    await assertPage(page, path, game.title);
    const poster = page.getByAltText(`غلاف لعبة ${game.title}`, { exact: true }).first();
    await expect(poster).toBeVisible();
    await expect.poll(() => poster.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
    const download = page.getByRole('link', { name: 'تحميل التعريب', exact: true });
    const expected = game.downloadUrl || target(`/games/${encodeAssetPath(game.folderName, game.downloadFile)}`);
    // Browser URL encoding may normalize the existing literal spaces; compare resolved URLs.
    await expect(download).toBeVisible();
    const href = await download.getAttribute('href');
    expect(new URL(href, origin).href).toBe(new URL(expected, origin).href);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await assertPage(page, path, game.title);
    await page.goto(`${base}#/translations/${encodeURIComponent(game.folderName)}`, { waitUntil: 'domcontentloaded' });
    await assertPage(page, path, game.title);
    expect(errors).toEqual([]);
  });
}
for (const path of staticPaths) {
  test(`static ${path}: direct and legacy`, async ({ page }) => {
    const heading = pageMetadata(path).heading;
    const response = await page.goto(target(path), { waitUntil: 'domcontentloaded' });
    expect(response.status()).toBe(200);
    await assertPage(page, path, heading);
    await page.goto(base + '#' + (path === '/' ? path : path.slice(0, -1)), { waitUntil: 'domcontentloaded' });
    await assertPage(page, path, heading);
  });
}
test('library exposes every clean route; navigation, history and metadata update', async ({ page }) => {
  await page.goto(target('/translations/'), { waitUntil: 'domcontentloaded' });
  await assertPage(page, '/translations/', 'مكتبة التعريبات');
  for (const game of rawTranslations) await expect(page.locator(`a[href="${target(gamePath(game.folderName))}"]`).first()).toBeVisible();
  const game = rawTranslations[0];
  const path = gamePath(game.folderName);
  await page.locator(`a[href="${target(path)}"]`).first().click();
  await assertPage(page, path, game.title);
  await page.goBack();
  await assertPage(page, '/translations/', 'مكتبة التعريبات');
  await page.goForward();
  await assertPage(page, path, game.title);
});
test('unknown route has real 404, noindex, and no misleading canonical', async ({ page }) => {
  const response = await page.goto(target('/unknown-seo-test/'), { waitUntil: 'domcontentloaded' });
  expect(response.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'الصفحة غير موجودة' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});
test('all 37+ routes retain useful static content without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of allPaths) {
    const response = await page.goto(origin + target(path), { waitUntil: 'domcontentloaded' });
    expect(response.status()).toBe(200);
    await expect(page.locator('[data-seo-static] h1')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE_ORIGIN + path);
  }
  await context.close();
});
