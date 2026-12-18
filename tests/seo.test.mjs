import test from 'node:test';
import assert from 'node:assert/strict';
import { rawTranslations } from '../src/services/dataLoader.js';
import { allPaths, staticPaths, gamePath, hostedPath, resolveRoute, navigationTarget, SITE_ORIGIN, GITHUB_BASE, assertUniqueRoutes } from '../src/seo/routes.js';
import { pageMetadata, metadataEntries } from '../src/seo/metadata.js';

const bases = ['/', GITHUB_BASE];
const location = (pathname, hash = '', search = '') => ({ pathname, hash, search });
test('all catalog pages have unique stable routes, titles, descriptions and canonicals', () => {
  assertUniqueRoutes();
  assert.equal(allPaths.length, rawTranslations.length + 4);
  assert.equal(new Set(allPaths).size, allPaths.length);
  const metas = allPaths.map(pageMetadata);
  assert.equal(new Set(metas.map((meta) => meta.title)).size, allPaths.length);
  assert.ok(metas.every((meta) => meta.description && meta.canonical?.startsWith(SITE_ORIGIN) && meta.schema));
  assert.equal(new Set(metas.map((meta) => meta.canonical)).size, allPaths.length);
  for (const meta of metas) assert.equal(metadataEntries(meta).filter(([attr, key]) => attr === 'name' && key === 'description').length, 1);
});
for (const base of bases) {
  for (const game of rawTranslations) {
    test(`${base} legacy game ${game.folderName}`, () => {
      const path = gamePath(game.folderName);
      assert.equal(resolveRoute(path).game, game);
      const legacy = `#/translations/${encodeURIComponent(game.folderName)}`;
      assert.equal(navigationTarget(location(base, legacy), base), hostedPath(base, path));
      assert.equal(navigationTarget(location(base, `${legacy}?ref=old`, '?utm_source=discord'), base), `${hostedPath(base, path)}?utm_source=discord&ref=old`);
      assert.equal(navigationTarget(location(hostedPath(base, path)), base), null);
      assert.equal(navigationTarget(location(hostedPath(base, path.slice(0, -1))), base), hostedPath(base, path));
    });
  }
  for (const path of staticPaths) test(`${base} legacy static ${path}`, () => {
    const legacy = '#' + (path === '/' ? path : path.slice(0, -1));
    assert.equal(navigationTarget(location(base, legacy), base), hostedPath(base, path));
  });
  test(`${base} ignores unrelated fragments and malformed or unsafe targets`, () => {
    assert.equal(navigationTarget(location(base, '#section'), base), null);
    assert.equal(navigationTarget(location(base, '#//attacker.example/path'), base), null);
    assert.equal(navigationTarget(location(base, '#/translations/%ZZ'), base), null);
    assert.equal(navigationTarget(location(base, '#/translations/nonexistent'), base), null);
  });
}
test('unknown URLs are not indexable', () => {
  const meta = pageMetadata('/translations/not-found/');
  assert.equal(meta.canonical, null);
  assert.equal(meta.schema, null);
  assert.match(meta.robots, /noindex/);
});
