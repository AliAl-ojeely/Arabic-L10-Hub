import { rawTranslations } from '../services/dataLoader.js';

export const SITE_ORIGIN = 'https://arabic-l10-hub.pages.dev';
export const GITHUB_BASE = '/Arabic-L10-Hub/';
export const SITE_NAME = 'Arabic L10 Hub';

// Derive public slugs from stable folder identifiers, never from display titles.
export function slugify(folderName) {
  return folderName.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export const gamePath = (folderName) => `/translations/${slugify(folderName)}/`;
export const staticPaths = ['/', '/translations/', '/about/', '/contact/'];
export const allPaths = [...staticPaths, ...rawTranslations.map((game) => gamePath(game.folderName))];

export function assertUniqueRoutes() {
  const slugs = new Set();
  for (const game of rawTranslations) {
    const slug = slugify(game.folderName);
    if (!slug || slugs.has(slug)) throw new Error(`Empty or duplicate SEO slug: ${game.folderName}`);
    slugs.add(slug);
  }
}
assertUniqueRoutes();

function decodeSegment(segment) {
  try { return decodeURIComponent(segment); } catch { return null; }
}

export function findGame(identifier) {
  return rawTranslations.find((game) => game.folderName === identifier || slugify(game.folderName) === identifier) ?? null;
}

export function resolveRoute(pathname) {
  // Resolve directory URLs, extension-free URLs, and explicit index.html.
  const path = pathname.replace(/\/index\.html$/i, '/').replace(/\/+$/, '') || '/';
  const staticPath = staticPaths.find((candidate) => (candidate.replace(/\/$/, '') || '/') === path);
  if (staticPath) return { path: staticPath, game: null };
  const match = /^\/translations\/([^/]+)$/.exec(path);
  if (!match) return null;
  const identifier = decodeSegment(match[1]);
  const game = identifier === null ? null : findGame(identifier);
  return game ? { path: gamePath(game.folderName), game } : null;
}

export function hostedPath(base, path) {
  return `${base.replace(/\/$/, '')}${path}`;
}

export function relativePath(pathname, base) {
  const prefix = base.replace(/\/$/, '');
  if (!prefix) return pathname;
  if (pathname === prefix) return '/';
  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : null;
}

// Convert historical HashRouter links on either host without changing host or losing queries.
export function navigationTarget(location, base) {
  const current = relativePath(location.pathname, base);
  if (current === null) return null;
  if (location.hash.startsWith('#/') && !location.hash.startsWith('#//')) {
    const legacy = new URL(location.hash.slice(1), SITE_ORIGIN);
    const route = resolveRoute(legacy.pathname);
    if (!route) return null;
    const search = [location.search.slice(1), legacy.search.slice(1)].filter(Boolean).join('&');
    return hostedPath(base, route.path) + (search ? `?${search}` : '') + legacy.hash;
  }
  const route = resolveRoute(current);
  if (!route) return null;
  const target = hostedPath(base, route.path);
  return target === location.pathname ? null : target + location.search + location.hash;
}
