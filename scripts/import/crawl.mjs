import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import sharp from 'sharp';
import { chromium } from 'playwright';

const OUT = fileURLToPath(new URL('../../import/', import.meta.url));
const SOURCE_DIR = path.join(OUT, 'source');
const IMAGE_DIR = path.join(OUT, 'images');
const RAW_DIR = path.join(OUT, 'raw');
const BASE = 'https://marrakechseminairesmaisondhotes.com';
const BASE_ORIGIN = new URL(BASE).origin;
const USER_AGENT = 'MarrakechSeminaireContentAudit/1.0 (polite public-site content audit)';
const REQUEST_GAP_MS = 1000;
const PAGE_TIMEOUT_MS = 120000;
const FILE_TIMEOUT_MS = 300000;
const RETRY_WAITS_MS = [10000, 30000, 60000, 60000];
const RETRY_LIMIT = 4;
const PDF_SOURCES = [
  'https://marrakechseminairesmaisondhotes.com/wp-content/uploads/2026/07/grille-tarifaires-en-francais-2026-1.pdf',
  'https://marrakechseminairesmaisondhotes.com/wp-content/uploads/2026/07/GRILLE-TARIFAIRE-2026-MARRAKECH-CITY-1.pdf',
  'https://marrakechseminairesmaisondhotes.com/wp-content/uploads/2026/07/ANNEXE-PHOTOS-GRILLE-TARIFAIRE-2026.pdf',
];
const failures = [];
const pages = [];
const images = new Map();
const pdfResults = [];
const pdfUrlByFilename = new Map();
const downloadedPdfUrls = new Set();
let robotsText = '';
let robotsKnown = false;
let lastRequestAt = 0;
let previousImages = [];
let previousPageRecords = [];
const discoveredPdfUrls = new Set();
const attemptedImageKeys = new Set();
const retryOnly = process.argv.includes('--retry-failures');
const sleep = ms => new Promise(resolve => setTimeout(resolve, Math.max(0, ms)));
const safeStem = url => `${crypto.createHash('sha1').update(url).digest('hex').slice(0, 12)}-${(new URL(url).pathname.split('/').filter(Boolean).at(-1) || 'home').replace(/[^a-z0-9._-]/gi, '-')}`;
const addFailure = (kind, url, error) => {
  const existing = failures.findIndex(item => item.kind === kind && item.url === String(url));
  const failure = { kind, url: String(url), error: String(error) };
  if (existing >= 0) failures[existing] = failure;
  else failures.push(failure);
};
const clearFailure = (kind, url) => {
  const index = failures.findIndex(item => item.kind === kind && item.url === String(url));
  if (index >= 0) failures.splice(index, 1);
};
const imageFilename = url => {
  const ext = path.extname(new URL(url).pathname).toLowerCase();
  return `${crypto.createHash('sha1').update(url).digest('hex').slice(0, 14)}${ext || '.img'}`;
};

const requestedPaths = [
  '/',
  '/de-5-a-10-chambres/', '/de-10-a-20-chambres/', '/de-20-a-40-chambres/', '/de-40-a-60-chambres/',
  '/about-us/', '/events/', '/contact/',
  '/product/les-lys-magiques/', '/product/villa-anouar-marrakech/', '/product/palais-paradis-hotel/',
  '/product/villa-dhorizon-marrakech/', '/product/riad-le-bleu-de-la-medina/', '/product/jardin-les-deux-soeurs-marrakech/',
  '/product/le-brain-de-lorient/', '/product/oiseau-bleu-jaune/', '/product/villa-palm-beach-marrakech/', '/product/villa-napoli-marrakech/',
];

await Promise.all([
  fs.mkdir(RAW_DIR, { recursive: true }),
  fs.mkdir(IMAGE_DIR, { recursive: true }),
  fs.mkdir(SOURCE_DIR, { recursive: true }),
]);

let browser;
let browserChannel;
for (const channel of ['msedge', 'chrome']) {
  try {
    browser = await chromium.launch({ channel, headless: true });
    browserChannel = channel;
    break;
  } catch (error) {
    addFailure('browser', `browser:${channel}`, `Launch failed: ${error.message.split('\n')[0]}`);
  }
}

let context;
if (browser) {
  try {
    context = await browser.newContext({
      userAgent: USER_AGENT,
      viewport: { width: 1440, height: 1000 },
      ignoreHTTPSErrors: false,
    });
  } catch (error) {
    addFailure('browser', 'browser:context', `Context creation failed: ${error.message}`);
  }
}

async function requestWithRetries(url, timeout) {
  if (!context) return { error: 'Playwright request context is unavailable.' };
  let lastError = 'Request failed.';
  for (let attempt = 0; attempt <= RETRY_LIMIT; attempt++) {
    const elapsed = Date.now() - lastRequestAt;
    await sleep(Math.max(0, REQUEST_GAP_MS - elapsed));
    try {
      const response = await context.request.get(url, { timeout, headers: { 'user-agent': USER_AGENT } });
      lastRequestAt = Date.now();
      if (!response.ok()) {
        lastError = `HTTP ${response.status()} ${response.statusText()}`;
        const retryableStatus = response.status() === 408 || response.status() === 429 || response.status() >= 500;
        if (!retryableStatus || attempt === RETRY_LIMIT) return { error: lastError, status: response.status() };
      } else {
        const body = await response.body();
        lastRequestAt = Date.now();
        return { body, status: response.status(), headers: response.headers() };
      }
    } catch (error) {
      lastRequestAt = Date.now();
      lastError = error.message;
      const retryable = /ERR_NETWORK_IO_SUSPENDED|ERR_NAME_NOT_RESOLVED|ETIMEDOUT|ECONNRESET|timeout|timed out/i.test(lastError);
      if (!retryable || attempt === RETRY_LIMIT) return { error: lastError };
    }
    await sleep(Math.max(0, RETRY_WAITS_MS[Math.min(attempt, RETRY_WAITS_MS.length - 1)]));
  }
  return { error: lastError };
}

function normalizeAssetUrl(raw, pageUrl) {
  try {
    const value = new URL(raw, pageUrl);
    return ['http:', 'https:'].includes(value.protocol) ? value.href : null;
  } catch { return null; }
}

function allowedByRobots(url) {
  if (!robotsKnown) return true;
  if (!robotsText) return true;
  const groups = [];
  let current = null;
  for (const rawLine of robotsText.split(/\r?\n/)) {
    const line = rawLine.split('#')[0].trim();
    const split = line.match(/^([^:]+):\s*(.*)$/);
    if (!split) continue;
    const key = split[1].toLowerCase();
    const value = split[2].trim();
    if (key === 'user-agent') {
      if (!current || current.hasRules) { current = { agents: [], rules: [], hasRules: false }; groups.push(current); }
      current.agents.push(value.toLowerCase());
    } else if ((key === 'allow' || key === 'disallow') && current) {
      current.hasRules = true;
      if (value) current.rules.push({ allow: key === 'allow', path: value });
    }
  }
  const pathname = new URL(url).pathname;
  const rules = groups.filter(group => group.agents.some(agent => agent === '*' || USER_AGENT.toLowerCase().includes(agent))).flatMap(group => group.rules);
  const matches = rules.filter(rule => pathname.startsWith(rule.path)).sort((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow));
  return !matches.length || matches[0].allow;
}

async function loadRobots() {
  const url = `${BASE}/robots.txt`;
  const result = await requestWithRetries(url, PAGE_TIMEOUT_MS);
  if (result.error) {
    if (result.status === 404 || result.status === 410) { robotsText = ''; robotsKnown = true; return; }
    addFailure('robots', url, `robots.txt could not be read; proceeding without robots rules: ${result.error}`);
    return;
  }
  robotsText = result.body.toString('utf8');
  robotsKnown = true;
  clearFailure('robots', url);
}

function guessTextLanguage(text) {
  const lower = text.toLowerCase();
  const scores = {
    fr: (lower.match(/\b(le|les|des|avec|pour|une|dans|nous|votre|tarif|chambre|hébergement|séjour)\b/g) || []).length,
    en: (lower.match(/\b(the|and|with|for|from|your|we|our|price|room|accommodation|stay|guests)\b/g) || []).length,
    es: (lower.match(/\b(los|las|con|para|una|desde|nuestro|su|precio|habitación|alojamiento)\b/g) || []).length,
  };
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

function languageGuess($, url, text) {
  const explicit = $('html').attr('lang') || $('meta[property="og:locale"]').attr('content') || '';
  if (/^(en|es|fr)/i.test(explicit)) return explicit.slice(0, 2).toLowerCase();
  const prefix = new URL(url).pathname.split('/').filter(Boolean)[0];
  if (['en', 'es', 'fr'].includes(prefix)) return prefix;
  return guessTextLanguage(text);
}

function chooseLargest(urls) {
  return urls.sort((a, b) => (b.width || 0) - (a.width || 0))[0];
}

function originalImageUrl(url) {
  return url.replace(/-\d{2,5}x\d{2,5}(?=\.[a-z0-9]+(?:[?#]|$))/i, '');
}

function collectImages($, pageUrl) {
  $('img').each((_, element) => {
    const img = $(element);
    const candidates = [];
    for (const key of ['src', 'data-src', 'data-lazy-src', 'data-original', 'data-full-url', 'data-large_image']) {
      const raw = img.attr(key);
      if (raw && !raw.startsWith('data:')) candidates.push({ url: normalizeAssetUrl(raw, pageUrl), width: Number(img.attr('width')) || 0 });
    }
    for (const source of [img.attr('srcset'), img.attr('data-srcset'), img.attr('data-lazy-srcset'), img.parent('picture').find('source').attr('srcset')]) {
      for (const candidate of (source || '').split(',')) {
        const [raw, descriptor] = candidate.trim().split(/\s+/);
        const parsedWidth = Number.parseInt(descriptor, 10) || 0;
        if (raw && !raw.startsWith('data:')) candidates.push({ url: normalizeAssetUrl(raw, pageUrl), width: parsedWidth });
      }
    }
    const valid = candidates.filter(item => item.url);
    if (!valid.length) return;
    const best = chooseLargest(valid);
    const fullUrl = originalImageUrl(best.url);
    const record = images.get(fullUrl) || { originalUrl: fullUrl, fullSizeUrl: fullUrl, altText: img.attr('alt') || '', widthHint: best.width || 0, pages: [], candidates: [] };
    if (!record.altText && img.attr('alt')) record.altText = img.attr('alt');
    record.widthHint = Math.max(record.widthHint, best.width || 0);
    if (!record.pages.includes(pageUrl)) record.pages.push(pageUrl);
    if (!record.candidates.includes(fullUrl)) record.candidates.unshift(fullUrl);
    for (const item of valid.sort((a, b) => b.width - a.width)) if (!record.candidates.includes(item.url)) record.candidates.push(item.url);
    images.set(fullUrl, record);
  });
}

async function loadResumeData() {
  try { previousPageRecords = JSON.parse(await fs.readFile(path.join(OUT, 'pages.json'), 'utf8')); } catch { previousPageRecords = []; }
  try { previousImages = JSON.parse(await fs.readFile(path.join(OUT, 'images.json'), 'utf8')); } catch { previousImages = []; }
  try {
    const oldPdfData = JSON.parse(await fs.readFile(path.join(OUT, 'pricing-raw.json'), 'utf8'));
    for (const pdf of oldPdfData.pdfs || []) if (pdf.sourceUrl && pdf.sourceFile) pdfUrlByFilename.set(pdf.sourceFile, pdf.sourceUrl);
    pdfResults.push(...(oldPdfData.pdfs || []));
  } catch {}
  try {
    const savedFailures = JSON.parse(await fs.readFile(path.join(OUT, 'failures.json'), 'utf8'));
    for (const failure of savedFailures) addFailure(failure.kind, failure.url, failure.error);
  } catch {
    try {
      const report = await fs.readFile(path.join(OUT, 'REPORT.md'), 'utf8');
      for (const match of report.matchAll(/^- \[(page|image|pdf|robots)\] (.+?): (.+)$/gm)) addFailure(match[1], match[2], match[3]);
      for (const match of report.matchAll(/^- (https?:\/\/\S+?): (.+)$/gm)) {
        const url = match[1];
        const kind = /\.pdf(?:[?#]|$)/i.test(url) ? 'pdf' : /\.(?:jpe?g|png|webp|avif|gif)(?:[?#]|$)/i.test(url) ? 'image' : requestedPaths.some(route => new URL(route, BASE).href === url) ? 'page' : 'other';
        addFailure(kind, url, match[2]);
      }
    } catch {}
  }
  for (const record of previousImages) if (record.originalUrl) images.set(record.fullSizeUrl || record.originalUrl, record);
  pages.push(...previousPageRecords);
  for (const record of previousPageRecords) {
    const rawPath = record.rawFile ? path.join(OUT, record.rawFile.replace(/^raw[\\/]/, 'raw')) : '';
    if (!rawPath) continue;
    try {
      const html = await fs.readFile(rawPath, 'utf8');
      const $ = cheerio.load(html);
      collectImages($, record.finalUrl || record.url);
      $('a[href]').each((_, element) => {
        const href = normalizeAssetUrl($(element).attr('href'), record.finalUrl || record.url);
        if (href && /\.pdf(?:[?#]|$)/i.test(href)) discoveredPdfUrls.add(href);
      });
    } catch {}
  for (const url of PDF_SOURCES) {
    const filename = path.basename(new URL(url).pathname);
    pdfUrlByFilename.set(filename, url);
    try { await fs.access(path.join(SOURCE_DIR, filename)); downloadedPdfUrls.add(url); }
    catch {}
  }
  for (const [filename, url] of pdfUrlByFilename) {
    try { await fs.access(path.join(SOURCE_DIR, filename)); downloadedPdfUrls.add(url); }
    catch {}
  }
  }
}

async function persistState() {
  const pricingRows = pdfResults.flatMap(pdf => (pdf.rows || []).map(row => ({ ...row, pdfHeading: pdf.heading || null })));
  const comparison = comparePricingGrids();
  await Promise.all([
    fs.writeFile(path.join(OUT, 'pages.json'), JSON.stringify(pages, null, 2)),
    fs.writeFile(path.join(OUT, 'images.json'), JSON.stringify([...images.values()], null, 2)),
    fs.writeFile(path.join(OUT, 'pricing-raw.json'), JSON.stringify({ pdfs: pdfResults, rows: pricingRows, frenchEnglishComparison: comparison }, null, 2)),
    fs.writeFile(path.join(OUT, 'failures.json'), JSON.stringify(failures, null, 2)),
  ]).catch(error => addFailure('local-write', OUT, error.message));
  await writeReport();
}

async function writeReport() {
  const perLanguage = pages.reduce((counts, page) => (counts[page.language] = (counts[page.language] || 0) + 1, counts), {});
  const productPages = pages.filter(page => new URL(page.url).pathname.startsWith('/product/'));
  const pdfRows = pdfResults.flatMap(pdf => pdf.rows || []);
  const comparison = comparePricingGrids();
  const pageFails = failures.filter(item => item.kind === 'page').length;
  const imageFails = [...images.values()].filter(item => !item.localFile).length;
  const pdfFails = failures.filter(item => item.kind === 'pdf').length;
  const report = [
    '# Original site crawl report', '',
    `Source: ${BASE}/`, `Run: ${new Date().toISOString()}`, `Browser channel: ${browserChannel || 'unavailable'}`, '',
    '## Pages per language', '',
    ...['fr', 'en', 'es'].map(lang => `- ${lang.toUpperCase()}: ${perLanguage[lang] || 0}`),
    `- Requested: ${requestedPaths.length}; saved: ${pages.length}; failed: ${pageFails}`, `- Product pages saved: ${productPages.length}`, '',
    '## Images', '',
    `- Unique found: ${images.size}; saved: ${[...images.values()].filter(image => image.localFile).length}; failed: ${imageFails}`, '',
    '## PDFs and pricing grids', '',
    `- PDFs saved: ${downloadedPdfUrls.size}; failed: ${pdfFails}; parsed: ${pdfResults.length}`, `- Pricing rows extracted: ${pdfRows.length}`,
    `- French/English comparison: ${comparison.differences.length} difference(s)${comparison.note ? ` — ${comparison.note}` : ''}`,
    ...(comparison.differences.length ? comparison.differences.map(difference => `  - Item ${difference.itemNumber}: ${difference.field ? `${difference.field}: FR “${difference.fr}” / EN “${difference.en}”` : difference.difference}`) : []), '',
    '## Failures', '',
    `- Total: ${failures.length}`,
    ...(failures.length ? failures.map(failure => `- [${failure.kind || 'other'}] ${failure.url}: ${failure.error}`) : ['- None.']), '',
    'Only explicitly listed pages were requested. Saved files are reused on the next run.', '',
  ].join('\n');
  await fs.writeFile(path.join(OUT, 'REPORT.md'), report, 'utf8').catch(error => console.error(`Could not write REPORT.md: ${error.message}`));
}

async function crawlPage(pathname, index, selectedFailures = null) {
  const url = new URL(pathname, BASE).href;
  const rawFile = `${safeStem(url)}.html`;
  const rawPath = path.join(RAW_DIR, rawFile);
  if (selectedFailures && !selectedFailures.has(url)) return;
  console.log(`[Page ${index}/${requestedPaths.length}] ${url}`);
  if (!allowedByRobots(url)) {
    addFailure('page', url, 'Skipped because robots.txt was read successfully and disallows this path.');
    await persistState();
    return;
  }
  try {
    let html;
    let status = 200;
    try {
      html = await fs.readFile(rawPath, 'utf8');
      status = previousPageRecords.find(item => item.url === url)?.status || 200;
      console.log(`[Page ${index}/${requestedPaths.length}] cached HTML`);
    } catch {
      const result = await requestWithRetries(url, PAGE_TIMEOUT_MS);
      if (result.error) {
        addFailure('page', url, result.error);
        await persistState();
        return;
      }
      html = result.body.toString('utf8');
      status = result.status;
      await fs.writeFile(rawPath, html, 'utf8');
    }
    const $ = cheerio.load(html);
    const title = $('title').first().text().replace(/\s+/g, ' ').trim() || $('meta[property="og:title"]').attr('content') || '';
    const h1 = $('h1').first().text().replace(/\s+/g, ' ').trim();
    const main = $('main').first().length ? $('main').first() : $('#content').first().length ? $('#content').first() : $('.elementor').first().length ? $('.elementor').first() : $('body');
    main.find('script,style,noscript,svg,nav,footer,header,form').remove();
    main.find('.related.products,.up-sells,.cross-sells,.woocommerce-related-products,[class*="related-product"]').remove();
    const text = main.text().replace(/\s+/g, ' ').trim();
    const textFile = `${safeStem(url)}.txt`;
    await fs.writeFile(path.join(RAW_DIR, textFile), text, 'utf8');
    const language = languageGuess($, url, text);
    const headings = $('h1,h2,h3,h4,h5,h6').map((_, element) => ({ level: element.tagName.toLowerCase(), text: $(element).text().replace(/\s+/g, ' ').trim() })).get().filter(item => item.text);
    const pageRecord = { url, finalUrl: url, status, title, h1, headings, language, text, rawFile: `raw/${rawFile}`, textFile: `raw/${textFile}` };
    const existingIndex = pages.findIndex(item => item.url === url);
    if (existingIndex >= 0) pages[existingIndex] = pageRecord;
    else pages.push(pageRecord);
    $('a[href]').each((_, element) => {
      const href = normalizeAssetUrl($(element).attr('href'), url);
      if (href && /\.pdf(?:[?#]|$)/i.test(href)) discoveredPdfUrls.add(href);
    });
    collectImages($, url);
    clearFailure('page', url);
    await saveImages();
  } catch (error) {
    addFailure('page', url, error.message);
  }
  await persistState();
}

async function saveImages(selectedFailures = null) {
  if (!context) return;
  const imageItems = [...images.values()];
  for (let index = 0; index < imageItems.length; index++) {
    const item = imageItems[index];
    if (selectedFailures && !item.candidates.some(candidate => selectedFailures.has(candidate))) continue;
    const imageKey = item.fullSizeUrl || item.originalUrl;
    if (attemptedImageKeys.has(imageKey)) continue;
    if (item.localFile) {
      try {
        await fs.access(path.join(OUT, item.localFile.replace(/^images[\\/]/, 'images')));
        for (const candidate of item.candidates || []) clearFailure('image', candidate);
        continue;
      }
      catch { delete item.localFile; }
    }
    console.log(`[Image ${index + 1}/${imageItems.length}] ${item.originalUrl}`);
    attemptedImageKeys.add(imageKey);
    let response;
    let downloadedUrl;
    for (const candidate of item.candidates) {
      const cachedImage = path.join(IMAGE_DIR, imageFilename(candidate));
      try {
        const bytes = await fs.readFile(cachedImage);
        const dimensions = await sharp(bytes).metadata().catch(() => ({}));
        item.downloadedUrl = candidate;
        item.localFile = `images/${path.basename(cachedImage)}`;
        item.width = dimensions.width || item.widthHint || null;
        item.height = dimensions.height || null;
        item.bytes = bytes.length;
        for (const candidateUrl of item.candidates) clearFailure('image', candidateUrl);
        downloadedUrl = candidate;
        break;
      } catch {}
      if (new URL(candidate).origin === BASE_ORIGIN && !allowedByRobots(candidate)) {
        addFailure('image', candidate, 'Skipped because robots.txt was read successfully and disallows this path.');
        continue;
      }
      const result = await requestWithRetries(candidate, FILE_TIMEOUT_MS);
      if (result.body) { response = result; downloadedUrl = candidate; break; }
      addFailure('image', candidate, result.error);
    }
    if (item.localFile && downloadedUrl && !response?.body) { await persistState(); continue; }
    if (!response?.body || !downloadedUrl) { await persistState(); continue; }
    try {
      const bytes = response.body;
      const extensionFromUrl = path.extname(new URL(downloadedUrl).pathname).toLowerCase();
      const extensionFromType = ({ 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/avif': '.avif', 'image/gif': '.gif' })[response.headers?.['content-type']?.split(';')[0]];
      const ext = extensionFromUrl || extensionFromType || '.img';
      const localFile = imageFilename(downloadedUrl);
      await fs.writeFile(path.join(IMAGE_DIR, localFile), bytes);
      let dimensions = {};
      try { dimensions = await sharp(bytes).metadata(); } catch {}
      item.downloadedUrl = downloadedUrl;
      item.localFile = `images/${localFile}`;
      item.width = dimensions.width || item.widthHint || null;
      item.height = dimensions.height || null;
      item.bytes = bytes.length;
      for (const candidate of item.candidates) clearFailure('image', candidate);
    } catch (error) {
      addFailure('image', downloadedUrl, `Could not save image: ${error.message}`);
    }
    await persistState();
  }
}

async function downloadPricingPdfs(selectedFailures = null) {
  if (!context) {
    for (const url of PDF_SOURCES) addFailure('pdf', url, 'PDF download skipped because Playwright request context is unavailable.');
    return;
  }
  const annexUrl = PDF_SOURCES.at(-1);
  const otherUrls = [...new Set([...PDF_SOURCES.slice(0, -1), ...discoveredPdfUrls])].filter(url => url !== annexUrl);
  const orderedUrls = [...otherUrls, annexUrl];
  for (let index = 0; index < orderedUrls.length; index++) {
    const url = orderedUrls[index];
    if (selectedFailures && !selectedFailures.has(url)) continue;
    const filename = path.basename(new URL(url).pathname);
    const destination = path.join(SOURCE_DIR, filename);
    pdfUrlByFilename.set(filename, url);
    if (downloadedPdfUrls.has(url)) {
      try { await fs.access(destination); continue; }
      catch { downloadedPdfUrls.delete(url); }
    }
    console.log(`[PDF ${index + 1}/${orderedUrls.length}] ${filename}`);
    try {
      const result = await requestWithRetries(url, FILE_TIMEOUT_MS);
      if (result.error) addFailure('pdf', url, result.error);
      else if (result.body.subarray(0, 4).toString() !== '%PDF') addFailure('pdf', url, 'Response did not contain a PDF file.');
      else {
        await fs.writeFile(destination, result.body);
        downloadedPdfUrls.add(url);
        clearFailure('pdf', url);
      }
    } catch (error) {
      addFailure('pdf', url, `PDF download failed: ${error.message}`);
    }
    await persistState();
  }
}

function currencyFor(text) {
  const match = text.match(/(EUR|MAD|DHS?|USD|€|\$)/i);
  return match ? match[1].toUpperCase() : null;
}

function parsePricingRows(text, sourceFile) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const currencies = [...new Set((text.match(/\b(?:EUR|MAD|DHS?|USD)\b|€|\$/gi) || []).map(value => value.toUpperCase()))];
  const documentCurrency = currencies.length === 1 ? currencies[0] : null;
  const rows = [];
  for (let index = 0; index < lines.length; index++) {
    const rawLine = lines[index];
    const line = rawLine.replace(/\s+/g, ' ').trim();
    const match = line.match(/^([0-9]+(?:[.)/-][0-9]+)?)\s+(.+?)\s+(\d+(?:[.,]\d+)?)\s+((?:(?:EUR|MAD|DHS?|USD|€|\$)\s*)?[\d\s.,]+(?:\s*(?:EUR|MAD|DHS?|USD|€|\$))?)$/i);
    if (match) {
      const priceText = match[4].trim();
      const currency = currencyFor(priceText) || documentCurrency;
      const amount = priceText.replace(/^(?:EUR|MAD|DHS?|USD|€|\$)\s*/i, '').replace(/\s*(?:EUR|MAD|DHS?|USD|€|\$)$/i, '').replace(/[\s\u00a0]/g, '').trim();
      rows.push({ itemNumber: match[1], description: match[2], quantity: match[3].replace(',', '.'), price: amount, currency, sourceFile, sourceUrl: null, todo: 'TODO_CLIENT: provide the public source URL for this supplied PDF', numberingIssue: currency ? null : 'unclear', rawLine });
    } else if (/^\d+\b/.test(line) && /\d/.test(line.slice(line.search(/\s/)))) {
      const itemNumber = line.match(/^\d+(?:[.)/-]\d+)?/)[0];
      rows.push({ itemNumber, description: null, quantity: null, price: null, currency: currencyFor(line) || documentCurrency, sourceFile, sourceUrl: null, todo: 'TODO_CLIENT: provide the public source URL for this supplied PDF', numberingIssue: 'unclear', rawLine });
    }
  }
  const counts = new Map();
  for (const row of rows) if (row.itemNumber) counts.set(row.itemNumber, (counts.get(row.itemNumber) || 0) + 1);
  for (const row of rows) if (row.itemNumber && counts.get(row.itemNumber) > 1) row.numberingIssue = 'repeated';
  return rows;
}

function storePdfResult(result) {
  const index = pdfResults.findIndex(item => item.sourceFile === result.sourceFile);
  if (index >= 0) pdfResults[index] = result;
  else pdfResults.push(result);
}

async function extractPdfs() {
  let files = [];
  try { files = (await fs.readdir(SOURCE_DIR, { withFileTypes: true })).filter(entry => entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')).map(entry => entry.name); }
  catch (error) { addFailure('pdf', 'import/source/', `Could not list PDF source folder: ${error.message}`); }
  if (!files.length) addFailure('pdf', 'import/source/', 'No PDFs found; expected the three client-provided pricing grids in import/source/.');
  let PDFParse;
  try { ({ PDFParse } = await import('pdf-parse')); }
  catch (error) { addFailure('pdf', 'pdf-parse', `PDF parser could not be loaded: ${error.message}`); }
  for (const filename of files) {
    const fullPath = path.join(SOURCE_DIR, filename);
    const sourceUrl = pdfUrlByFilename.get(filename) || PDF_SOURCES.find(url => url.endsWith(filename)) || null;
    let parser;
    let text;
    try {
      if (!PDFParse) throw new Error('pdf-parse is unavailable');
      parser = new PDFParse({ data: await fs.readFile(fullPath) });
      text = (await parser.getText()).text;
    } catch (error) {
      addFailure('pdf-parse', `import/source/${filename}`, `PDF extraction failed: ${error.message}`);
      storePdfResult({ sourceFile: filename, sourceUrl, todo: sourceUrl ? undefined : 'TODO_CLIENT: provide the public source URL for this supplied PDF', extractedText: null, rows: [] });
      continue;
    } finally {
      await parser?.destroy().catch(() => {});
    }
    const textFile = `${safeStem(`https://local.invalid/${filename}`)}.txt`;
    await fs.writeFile(path.join(RAW_DIR, textFile), text, 'utf8');
    const rows = parsePricingRows(text, filename).map(row => ({
      ...row,
      sourceUrl,
      todo: sourceUrl ? undefined : 'TODO_CLIENT: provide the public source URL for this supplied PDF',
    }));
    const heading = /Marrakech\s+Terre\s+d.?[ÉE]vasion\s+Events/i.test(text) ? 'Marrakech Terre d’Évasion Events' : null;
    storePdfResult({ sourceFile: filename, sourceUrl, language: guessTextLanguage(text), todo: sourceUrl ? undefined : 'TODO_CLIENT: provide the public source URL for this supplied PDF', heading, rows, extractedTextFile: `raw/${textFile}` });
    if (sourceUrl) clearFailure('pdf-parse', `import/source/${filename}`);
  }
}

function comparePricingGrids() {
  const french = pdfResults.find(pdf => pdf.heading === 'Marrakech Terre d’Évasion Events') || pdfResults.find(pdf => pdf.language === 'fr');
  const english = pdfResults.find(pdf => pdf !== french && pdf.language === 'en');
  if (!french || !english) return { frenchFile: french?.sourceFile || null, englishFile: english?.sourceFile || null, differences: [], note: 'Could not identify both French and English grids from the supplied PDFs.' };
  const keys = ['description', 'quantity', 'price', 'currency'];
  const group = rows => rows.reduce((map, row) => map.set(row.itemNumber, [...(map.get(row.itemNumber) || []), row]), new Map());
  const frMap = group(french.rows);
  const enMap = group(english.rows);
  const ids = [...new Set([...frMap.keys(), ...enMap.keys()])];
  const differences = [];
  for (const id of ids) {
    const frRows = frMap.get(id) || [];
    const enRows = enMap.get(id) || [];
    if (frRows.length > 1 || enRows.length > 1) differences.push({ itemNumber: id, difference: 'repeated item number', frCount: frRows.length, enCount: enRows.length });
    for (let rowIndex = 0; rowIndex < Math.max(frRows.length, enRows.length); rowIndex++) {
      const fr = frRows[rowIndex];
      const en = enRows[rowIndex];
      if (!fr || !en) { differences.push({ itemNumber: id, row: rowIndex + 1, difference: !fr ? 'missing from French grid' : 'missing from English grid', fr: fr || null, en: en || null }); continue; }
      for (const key of keys) if ((fr[key] || '') !== (en[key] || '')) differences.push({ itemNumber: id, row: rowIndex + 1, field: key, fr: fr[key], en: en[key] });
    }
  }
  return { frenchFile: french.sourceFile, englishFile: english.sourceFile, differences };
}

try {
  await loadResumeData();
  if (!browser) addFailure('browser', 'browser', 'Could not launch installed Edge or Chrome. No browser was downloaded.');
  await loadRobots();
  const failedPageUrls = retryOnly ? new Set(failures.filter(item => item.kind === 'page').map(item => item.url)) : null;
  const pageTargets = requestedPaths.filter(route => !failedPageUrls || failedPageUrls.has(new URL(route, BASE).href));
  for (const route of pageTargets) {
    await crawlPage(route, requestedPaths.indexOf(route) + 1, failedPageUrls);
  }
  const failedImageUrls = retryOnly ? new Set(failures.filter(item => item.kind === 'image').map(item => item.url)) : null;
  await saveImages(failedImageUrls);
  const failedPdfUrls = retryOnly ? new Set(failures.filter(item => item.kind === 'pdf').map(item => item.url)) : null;
  await downloadPricingPdfs(failedPdfUrls);
  await extractPdfs();
  for (const pdf of pdfResults) if (pdf.sourceUrl && pdf.rows) clearFailure('pdf', pdf.sourceUrl);
  await persistState();
} catch (error) {
  addFailure('fatal', 'crawler', error.stack || error.message);
  await persistState();
} finally {
  await writeReport();
  const savedPages = new Set(pages.map(page => page.url));
  const failedPages = new Set(failures.filter(item => item.kind === 'page').map(item => item.url));
  const pageOk = requestedPaths.filter(route => savedPages.has(new URL(route, BASE).href)).length;
  const pageFailed = requestedPaths.filter(route => failedPages.has(new URL(route, BASE).href)).length;
  const imageOk = [...images.values()].filter(item => item.localFile).length;
  const imageFailed = [...images.values()].filter(item => !item.localFile).length;
  const pdfOk = downloadedPdfUrls.size;
  const pdfFailed = new Set(failures.filter(item => item.kind === 'pdf').map(item => item.url)).size;
  console.log('\nCrawl summary');
  console.log(`Pages: ${pageOk} ok / ${pageFailed} failed`);
  console.log(`Images: ${imageOk} ok / ${imageFailed} failed`);
  console.log(`PDFs: ${pdfOk} ok / ${pdfFailed} failed`);
  console.log('Retry only failures: node scripts/import/crawl.mjs --retry-failures');
  await context?.close().catch(() => {});
  await browser?.close().catch(() => {});
}
