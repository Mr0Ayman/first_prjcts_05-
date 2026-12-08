import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');
const kibibyte = 1024;
const homeBudgets = {
  html: 256 * kibibyte,
  css: 256 * kibibyte,
  js: 256 * kibibyte,
};
const errors = [];
const redirectsFile = path.join(distDir, '_redirects');
const redirectSources = new Set(statSyncSafe(redirectsFile)
  ? readFileSync(redirectsFile, 'utf8').split(/\r?\n/).map(line => line.trim().split(/\s+/)[0]).filter(source => source && !source.startsWith('#'))
  : []);

function walkFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walkFiles(entryPath) : [entryPath];
  });
}

function attributes(tag) {
  const result = {};
  const attributePattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const match of tag.matchAll(attributePattern)) {
    result[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return result;
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)));
}

function localFileForUrl(url) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }

  const segments = decodedPath.split('/').filter(Boolean);
  if (segments.some((segment) => segment === '.' || segment === '..' || segment.includes('\\'))) {
    return null;
  }

  let target = path.resolve(distDir, ...segments);
  if (target !== distDir && !target.startsWith(`${distDir}${path.sep}`)) return null;
  if (statSyncSafe(target)?.isDirectory()) target = path.join(target, 'index.html');
  else if (!statSyncSafe(target) && path.extname(target) === '') target = path.join(target, 'index.html');
  return target;
}

function statSyncSafe(filePath) {
  try {
    return statSync(filePath);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  }
}

function canonicalUrlFor(html) {
  for (const tag of html.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = attributes(tag[0]);
    if (attrs.rel?.toLowerCase().split(/\s+/).includes('canonical') && attrs.href) {
      try {
        return new URL(decodeEntities(attrs.href));
      } catch {
        return null;
      }
    }
  }
  return null;
}

function resolveInternalUrl(href, pageUrl) {
  const decodedHref = decodeEntities(href.trim());
  if (!decodedHref) return null;
  if (/^(?:mailto:|tel:|javascript:|data:)/i.test(decodedHref)) return null;

  let url;
  try {
    url = new URL(decodedHref, pageUrl);
  } catch {
    return undefined;
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.origin !== pageUrl.origin) return null;
  return url;
}

function addError(message) {
  errors.push(message);
}

if (!statSyncSafe(distDir)?.isDirectory()) {
  console.error('dist/ is missing. Run npm run build before checking the generated site.');
  process.exit(1);
}

const htmlFiles = walkFiles(distDir).filter((filePath) => filePath.endsWith('.html'));
if (htmlFiles.length === 0) addError('dist/ contains no HTML pages.');

const htmlByPath = new Map();
for (const filePath of htmlFiles) {
  const html = readFileSync(filePath, 'utf8');
  htmlByPath.set(filePath, html);
  const relativePath = path.relative(distDir, filePath).split(path.sep).join('/');
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]*>/g, '').trim();
  const descriptionTag = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .map((match) => attributes(match[0]))
    .find((attrs) => attrs.name?.toLowerCase() === 'description');
  const description = descriptionTag?.content?.trim();
  const canonicals = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((match) => attributes(match[0]))
    .filter((attrs) => attrs.rel?.toLowerCase().split(/\s+/).includes('canonical') && attrs.href?.trim());

  if (!title) addError(`${relativePath}: missing a non-empty <title>.`);
  if (!description) addError(`${relativePath}: missing a non-empty meta description.`);
  if (canonicals.length !== 1) addError(`${relativePath}: expected exactly one canonical link, found ${canonicals.length}.`);

  const pageUrl = canonicalUrlFor(html);
  if (!pageUrl) {
    addError(`${relativePath}: canonical URL is missing or invalid; internal links cannot be resolved.`);
    continue;
  }

  for (const match of html.matchAll(/<a\b[^>]*>/gi)) {
    const attrs = attributes(match[0]);
    if (!attrs.href) continue;
    const targetUrl = resolveInternalUrl(attrs.href, pageUrl);
    if (targetUrl === undefined) {
      addError(`${relativePath}: invalid internal link "${attrs.href}".`);
      continue;
    }
    if (!targetUrl) continue;

    const normalizedTargetPath = targetUrl.pathname.endsWith('/') ? targetUrl.pathname : `${targetUrl.pathname}/`;
    if (redirectSources.has(normalizedTargetPath)) addError(`${relativePath}: internal link "${attrs.href}" points to a redirected address.`);

    const targetPath = localFileForUrl(targetUrl);
    if (!targetPath || !statSyncSafe(targetPath)?.isFile()) {
      addError(`${relativePath}: broken internal link "${attrs.href}".`);
      continue;
    }

    if (targetUrl.hash) {
      const targetHtml = htmlByPath.get(targetPath) ?? readFileSync(targetPath, 'utf8');
      let fragment;
      try {
        fragment = decodeURIComponent(targetUrl.hash.slice(1));
      } catch {
        addError(`${relativePath}: malformed fragment in internal link "${attrs.href}".`);
        continue;
      }
      const hasFragment = [...targetHtml.matchAll(/\b(?:id|name)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)]
        .some((idMatch) => (idMatch[1] ?? idMatch[2] ?? idMatch[3]) === fragment);
      if (!hasFragment) addError(`${relativePath}: internal link "${attrs.href}" targets a missing fragment.`);
    }
  }

  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const attrs = attributes(match[0]);
    if (!attrs.src) continue;
    const imageUrl = resolveInternalUrl(attrs.src, pageUrl);
    if (imageUrl === undefined) addError(`${relativePath}: invalid internal image "${attrs.src}".`);
    if (!imageUrl) continue;
    const imagePath = localFileForUrl(imageUrl);
    if (!imagePath || !statSyncSafe(imagePath)?.isFile()) addError(`${relativePath}: broken internal image "${attrs.src}".`);
  }
}

const homePath = path.join(distDir, 'index.html');
const homeHtml = htmlByPath.get(homePath);
if (homeHtml) {
  let cssBytes = 0;
  let jsBytes = 0;
  const cssFiles = new Set();
  const jsFiles = new Set();

  for (const match of homeHtml.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    cssBytes += Buffer.byteLength(match[1]);
  }
  for (const match of homeHtml.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = attributes(match[0]);
    const rel = attrs.rel?.toLowerCase().split(/\s+/) ?? [];
    if (!attrs.href || (!rel.includes('stylesheet') && attrs.as?.toLowerCase() !== 'style')) continue;
    const url = resolveInternalUrl(attrs.href, canonicalUrlFor(homeHtml));
    if (url === undefined) addError(`Home page has an invalid CSS link "${attrs.href}".`);
    if (url) cssFiles.add(localFileForUrl(url));
  }
  for (const match of homeHtml.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = attributes(match[0]);
    const rel = attrs.rel?.toLowerCase().split(/\s+/) ?? [];
    if (!attrs.href || !rel.includes('modulepreload')) continue;
    const url = resolveInternalUrl(attrs.href, canonicalUrlFor(homeHtml));
    if (url === undefined) addError(`Home page has an invalid JavaScript preload "${attrs.href}".`);
    if (url && /\.m?js$/i.test(url.pathname)) jsFiles.add(localFileForUrl(url));
  }
  for (const filePath of cssFiles) {
    if (!filePath || !statSyncSafe(filePath)?.isFile()) addError(`Home page references missing CSS asset "${filePath}".`);
    else cssBytes += statSync(filePath).size;
  }

  for (const match of homeHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = attributes(`<script ${match[1]}>`);
    if (attrs.src) {
      const url = resolveInternalUrl(attrs.src, canonicalUrlFor(homeHtml));
      if (url === undefined) addError(`Home page has an invalid JavaScript link "${attrs.src}".`);
      if (url) jsFiles.add(localFileForUrl(url));
    } else if (!/^(?:application\/(?:ld\+)?json|importmap)$/i.test(attrs.type ?? '')) {
      jsBytes += Buffer.byteLength(match[2]);
    }
  }
  for (const filePath of jsFiles) {
    if (!filePath || !statSyncSafe(filePath)?.isFile()) addError(`Home page references missing JavaScript asset "${filePath}".`);
    else jsBytes += statSync(filePath).size;
  }

  const htmlBytes = Buffer.byteLength(homeHtml);
  for (const [asset, size] of Object.entries({ html: htmlBytes, css: cssBytes, js: jsBytes })) {
    if (size > homeBudgets[asset]) {
      addError(`Home ${asset.toUpperCase()} is ${size} bytes, above the ${homeBudgets[asset]}-byte budget.`);
    }
  }
  console.log(
    `Home budgets: HTML ${(htmlBytes / kibibyte).toFixed(1)}/${homeBudgets.html / kibibyte} KiB, ` +
    `CSS ${(cssBytes / kibibyte).toFixed(1)}/${homeBudgets.css / kibibyte} KiB, ` +
    `JS ${(jsBytes / kibibyte).toFixed(1)}/${homeBudgets.js / kibibyte} KiB.`,
  );
}

if (errors.length > 0) {
  console.error(`Site checks failed with ${errors.length} issue${errors.length === 1 ? '' : 's'}:`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Site checks passed: ${htmlFiles.length} pages have SEO metadata and valid internal links.`);
