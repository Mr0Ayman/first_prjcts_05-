import fs from 'fs';
import path from 'path';
import { createHash } from 'node:crypto';
import { build as buildIslands, transform as transformCss } from 'esbuild';
import { copyDirSync, safeWriteFileSync } from './lib/file-ops.mjs';
import { createPageRenderer } from './templates/page-layout.mjs';
import { generatePages } from './pages/generate-pages.mjs';

// Directories
const distDir = path.resolve('dist');
fs.mkdirSync(distDir, { recursive: true });
for (const optionSlug of ['option-1', 'option-2', 'option-3']) {
  fs.rmSync(path.join(distDir, optionSlug), { recursive: true, force: true });
}

// 1. Copy Public & Images Directory to Dist
copyDirSync('public', distDir);
if (fs.existsSync('images')) {
  copyDirSync('images', path.join(distDir, 'images'));
}

// 2. Prepare CSS & JS
fs.mkdirSync(path.join(distDir, 'css'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'js'), { recursive: true });

const islandOutDir = path.join(distDir, 'js', 'villa-islands-next');
await buildIslands({
  entryPoints: ['src/islands/circular-carousel.jsx', 'src/islands/chroma-grid.jsx'],
  bundle: true,
  minify: true,
  splitting: true,
  format: 'esm',
  jsx: 'automatic',
  target: ['es2020'],
  outdir: islandOutDir,
  entryNames: '[name]',
  chunkNames: 'shared-[hash]',
  assetNames: 'asset-[hash]',
  logLevel: 'warning'
});

const themeCss = fs.existsSync('src/css/theme.css') ? fs.readFileSync('src/css/theme.css', 'utf8') : '';
const mainCss = fs.existsSync('src/css/main.css') ? fs.readFileSync('src/css/main.css', 'utf8') : '';
const animationsCss = fs.existsSync('src/css/animations.css') ? fs.readFileSync('src/css/animations.css', 'utf8') : '';
const { code: combinedCss } = await transformCss(`${themeCss}\n${mainCss}\n${animationsCss}`, {
  loader: 'css',
  minify: true
});
const cssHash = createHash('sha256').update(combinedCss).digest('hex').slice(0, 8);
const stylesheetHref = `/css/styles.${cssHash}.css`;
safeWriteFileSync(path.join(distDir, 'css', path.basename(stylesheetHref)), combinedCss);

async function buildHashedScript(entryPoint, format, external = []) {
  const entryName = path.basename(entryPoint, path.extname(entryPoint));
  const { outputFiles } = await buildIslands({
    entryPoints: [entryPoint],
    bundle: true,
    minify: true,
    format,
    target: ['es2020'],
    external,
    write: false,
    outfile: path.join(distDir, 'js', `${entryName}.js`),
    logLevel: 'warning'
  });
  const contents = outputFiles[0].contents;
  const hash = createHash('sha256').update(contents).digest('hex').slice(0, 8);
  const fileName = `${entryName}.${hash}.js`;
  safeWriteFileSync(path.join(distDir, 'js', fileName), contents);
  return `/js/${fileName}`;
}

const mainScriptSrc = await buildHashedScript('src/js/main.js', 'iife');
const villasScriptSrc = await buildHashedScript('src/js/villas.js', 'esm');
const villaIslandsScriptSrc = await buildHashedScript(
  'src/js/villa-islands.js',
  'esm',
  ['./villa-islands-next/*']
);
const eventsIslandsScriptSrc = await buildHashedScript(
  'src/js/events-islands.js',
  'esm',
  ['./villa-islands-next/*']
);

if (fs.existsSync('src/js/home-intro.js')) {
  await buildIslands({ entryPoints: ['src/js/home-intro.js'], bundle: true, minify: true, format: 'iife', target: ['es2020'], outfile: path.join(distDir, 'js', 'home-intro.js'), logLevel: 'warning' });
}
if (fs.existsSync('src/js/title-garden.js')) {
  await buildIslands({ entryPoints: ['src/js/title-garden.js'], bundle: true, minify: true, format: 'iife', target: ['es2020'], outfile: path.join(distDir, 'js', 'title-garden.js'), logLevel: 'warning' });
}

// 3. Load Site Data & Translations
const site = JSON.parse(fs.readFileSync('data/site.json', 'utf8'));
const rawVillas = JSON.parse(fs.readFileSync('data/villas.json', 'utf8'));
const demo = JSON.parse(fs.readFileSync('data/demo.json', 'utf8'));
const legal = JSON.parse(fs.readFileSync('data/legal.json', 'utf8'));
const faq = JSON.parse(fs.readFileSync('data/faq.json', 'utf8'));
const rawServicesData = JSON.parse(fs.readFileSync('data/services.json', 'utf8'));
const testimonials = JSON.parse(fs.readFileSync('data/testimonials.json', 'utf8'));
const hubs = JSON.parse(fs.readFileSync('data/hubs.json', 'utf8'));
const realTestimonials = testimonials.filter(item =>
  item.consent === true &&
  typeof item.firstName === 'string' &&
  item.firstName.trim() !== '' &&
  !item.firstName.startsWith('[') &&
  Boolean(item.company || item.eventType) &&
  item.text && typeof item.text === 'object' &&
  ['fr', 'en', 'es'].every(language => typeof item.text[language] === 'string' && item.text[language].trim() !== '')
);
const legalStatus = Object.fromEntries(Object.entries(legal).map(([slug, page]) => {
  const requiredFieldsWithMarkers = page.requiredFields.filter(field => {
    const value = page.fields[field];
    return JSON.stringify(value).includes('TODO_CLIENT:');
  });
  const published = page.published && requiredFieldsWithMarkers.length === 0;
  if (!published) {
    console.warn(`WARN: Legal page /${slug}/ is unpublished; required fields with TODO_CLIENT: ${requiredFieldsWithMarkers.join(', ') || 'none'}${page.published ? ' (publication blocked)' : ''}`);
  }
  return [slug, { published, requiredFieldsWithMarkers }];
}));
function withoutDemoContent(value) {
  if (Array.isArray(value)) return value.map(withoutDemoContent).filter(item => item !== undefined);
  if (!value || typeof value !== 'object') return value;
  if (value.demo === true) return undefined;
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => key !== 'demo')
    .map(([key, item]) => [key, withoutDemoContent(item)])
    .filter(([, item]) => item !== undefined));
}
const villas = site.showDemoContent ? rawVillas : rawVillas.map(villa => ({ ...villa, demo: false, spaces: (villa.spaces || []).filter(space => space.demo !== true) }));
const servicesData = site.showDemoContent ? rawServicesData : withoutDemoContent(rawServicesData);
const manifest = fs.existsSync('public/img/images-manifest.json') 
  ? JSON.parse(fs.readFileSync('public/img/images-manifest.json', 'utf8')) 
  : [];

const i18n = {
  fr: JSON.parse(fs.readFileSync('data/i18n/fr.json', 'utf8')),
  en: JSON.parse(fs.readFileSync('data/i18n/en.json', 'utf8')),
  es: JSON.parse(fs.readFileSync('data/i18n/es.json', 'utf8'))
};

// Image Helper
function getImageInfo(keyOrPath) {
  if (!keyOrPath) return null;
  const cleanKey = path.basename(keyOrPath, path.extname(keyOrPath)).replace(/-[0-9]+w$/, '');
  const found = manifest.find(m => m.key === cleanKey);
  if (found) return found;
  return {
    src: keyOrPath.startsWith('/') ? keyOrPath : `/img/${keyOrPath}`,
    srcset: '',
    sizes: '100vw',
    width: 1200,
    height: 800
  };
}

function inlineIcon(name) {
  const paths = {
    'key-round': '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    'user-round': '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    plane: '<path d="m2 12 20-7-7 20-4-9-9-4Z"/><path d="M11 16 22 5"/>',
    utensils: '<path d="M3 2v7a4 4 0 0 0 4 4h1V2M6 13v9M17 2v20M17 2c-3 2-4 6-4 10h4"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15m6-12v15"/>',
    mountain: '<path d="m8 3 4 8 2-3 7 13H3L8 3Z"/><path d="m8 3 2 4"/>',
    'flower-2': '<path d="M12 12c-5-7 1-11 3-7 2-4 8 0 3 7 8-2 9 5 4 6 2 5-4 8-8 2-4 6-10 3-8-2-5-1-4-8 4-6Z"/><circle cx="12" cy="12" r="2"/>',
    lamp: '<path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 13v3h8v-3a7 7 0 0 0-4-13Z"/>',
    sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 11 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/>',
    'chef-hat': '<path d="M6 13a4 4 0 1 1 1-7.9 5 5 0 0 1 10 0A4 4 0 1 1 18 13v7H6v-7Z"/><path d="M6 17h12"/>',
    landmark: '<path d="M3 10h18M5 10V5l7-3 7 3v5m-14 0v9m4-9v9m4-9v9m4-9v9M3 22h18"/>',
    'moon-star': '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/><path d="m17 3 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z"/>',
    wifi: '<path d="M5 12.5a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0m-5 3a2 2 0 0 1 2 0"/>',
    presentation: '<rect x="3" y="3" width="18" height="14" rx="2"/><path d="M12 17v4m-4 0h8M7 13l3-3 2 2 4-5"/>',
    volume: '<path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>',
    clipboard: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6m-6 4h6m-6 4h4"/>',
    'door-open': '<path d="M13 4h7v16h-7M13 4 5 6v14l8-2V4Zm3 8h.01M3 20h18"/>'
  };
  return `<svg class="demo-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.sparkles}</svg>`;
}

function escapeAttribute(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function shortServiceIntro(value) {
  const text = String(value).trim();
  if (text.length <= 220) return text;
  return `${text.slice(0, 220).replace(/\s+\S*$/, '').trim()}…`;
}

// URL Helper
function urlFor(lang, slug = '') {
  let cleanSlug = slug.replace(/^\/+|\/+$/g, '');
  const legacyServices = ['seminaires', 'team-building', 'lancements-de-produit', 'stages-de-yoga'];
  const legacyPrivateEvents = ['mariages', 'anniversaires', 'fetes-de-famille', 'soirees-et-animations'];
  if (cleanSlug === 'about-us') cleanSlug = 'a-propos';
  else if (cleanSlug === 'events') cleanSlug = 'galerie';
  else if (cleanSlug.startsWith('product/')) cleanSlug = cleanSlug.replace(/^product\//, 'villas/');
  else if (cleanSlug.startsWith('nos-services/')) {
    const service = cleanSlug.slice('nos-services/'.length);
    if (legacyServices.includes(service)) cleanSlug = 'seminaires';
    else if (legacyPrivateEvents.includes(service)) cleanSlug = 'mariages-evenements';
  } else if (['de-5-a-10-chambres', 'de-10-a-20-chambres', 'de-20-a-40-chambres', 'de-40-a-60-chambres'].includes(cleanSlug)) cleanSlug = 'villas';
  if (lang === 'fr') {
    return cleanSlug ? `/${cleanSlug}/` : '/';
  }
  return cleanSlug ? `/${lang}/${cleanSlug}/` : `/${lang}/`;
}

// Generate Page Wrapper
const renderPage = createPageRenderer({
  fs,
  site,
  demo,
  legal,
  legalStatus,
  faq,
  i18n,
  getImageInfo,
  urlFor,
  servicesData,
  stylesheetHref,
  mainScriptSrc,
  villaIslandsScriptSrc,
  eventsIslandsScriptSrc
});

function localizedText(value, lang, fallback = '') {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  return value[lang] || value.fr || fallback;
}

function renderHubHeader(section, headingId, lang) {
  const label = localizedText(section.label, lang);
  const title = localizedText(section.title, lang);
  return `<div class="sec-header" data-label="${escapeAttribute(label)}"><h2 id="${headingId}" class="sec-title">${title}</h2><div class="sec-divider" aria-hidden="true"></div></div>`;
}

function renderHubExtraField(field, lang) {
  const fieldId = `hub-q-${field.name}`;
  const label = localizedText(field.label, lang);
  if (field.type === 'select' && Array.isArray(field.options)) {
    return `<div class="form-group"><label class="form-label" for="${fieldId}">${label}</label><select id="${fieldId}" name="${escapeAttribute(field.name)}" class="form-select">${field.options.map(opt => { const value = localizedText(opt.label, lang, opt.value); return `<option value="${escapeAttribute(value)}">${value}</option>`; }).join('')}</select></div>`;
  }
  const placeholder = localizedText(field.placeholder, lang);
  const minAttr = field.min != null ? ` min="${escapeAttribute(field.min)}"` : '';
  return `<div class="form-group"><label class="form-label" for="${fieldId}">${label}</label><input type="${escapeAttribute(field.type || 'text')}" id="${fieldId}" name="${escapeAttribute(field.name)}" class="form-input"${minAttr}${placeholder ? ` placeholder="${escapeAttribute(placeholder)}"` : ''}></div>`;
}

function renderHubSection(section, { hub, lang, dict, headingId, surfaceClass }) {
  const wrap = (inner) => `<section class="section ${surfaceClass} hub-section hub-section--${section.type}" aria-labelledby="${headingId}"><div class="container">${inner}</div></section>`;

  if (section.type === 'included') {
    const items = (section.items || []).filter(item => localizedText(item.title, lang) && localizedText(item.text, lang));
    if (!items.length) return '';
    const intro = localizedText(section.intro, lang);
    return wrap(`
      ${renderHubHeader(section, headingId, lang)}
      ${intro ? `<p class="hub-lead">${intro}</p>` : ''}
      <ul class="hub-included-grid">
        ${items.map(item => `<li class="hub-included-card"><span class="hub-card-icon">${inlineIcon(item.icon)}</span><h3 class="hub-card-title">${localizedText(item.title, lang)}</h3><p class="hub-card-text">${localizedText(item.text, lang)}</p></li>`).join('')}
      </ul>
    `);
  }

  if (section.type === 'programme') {
    const days = (section.days || []).map(day => ({ title: localizedText(day.title, lang), items: day.items || [] })).filter(day => day.items.length > 0);
    if (!days.length) return '';
    const note = localizedText(section.note, lang);
    return wrap(`
      ${renderHubHeader(section, headingId, lang)}
      ${note ? `<p class="hub-lead">${note}</p>` : ''}
      <div class="hub-programme-grid">
        ${days.map(day => `<article class="hub-programme-day"><h3 class="hub-card-title">${day.title}</h3><ol class="seminar-timeline">${day.items.map(item => `<li><time>${escapeAttribute(item.time)}</time><span>${localizedText(item.text, lang)}</span></li>`).join('')}</ol></article>`).join('')}
      </div>
    `);
  }

  if (section.type === 'concept') {
    const paragraphs = (section.paragraphs || []).map(p => localizedText(p, lang)).filter(Boolean);
    const album = site.albums.find(a => a.slug === section.albumSlug);
    const photos = album?.photos || [];
    if (!paragraphs.length && !photos.length) return '';
    const albumName = album ? localizedText(album.name, lang) : '';
    const galleryLinkLabel = localizedText(section.galleryLinkLabel, lang);
    return wrap(`
      ${renderHubHeader(section, headingId, lang)}
      ${paragraphs.length ? `<div class="hub-prose">${paragraphs.map(p => `<p>${p}</p>`).join('')}</div>` : ''}
      ${photos.length ? `<div class="hub-photo-strip" role="region" aria-label="${escapeAttribute(albumName)}">${photos.map(photo => {
        const info = getImageInfo(photo.src);
        const alt = localizedText(photo.alt, lang, albumName);
        return `<a class="hub-photo-strip-item" href="${urlFor(lang, 'galerie')}" aria-label="${escapeAttribute(alt)}"><img src="${info.src}"${info.srcset ? ` srcset="${info.srcset}" sizes="(max-width: 639px) 46vw, 24vw"` : ''} alt="${escapeAttribute(alt)}" width="${info.width}" height="${info.height}" loading="lazy" decoding="async"></a>`;
      }).join('')}</div>` : ''}
      ${galleryLinkLabel ? `<div class="hub-section-actions"><a class="btn-ghost" href="${urlFor(lang, 'galerie')}">${galleryLinkLabel}</a></div>` : ''}
    `);
  }

  if (section.type === 'organiser') {
    const text = localizedText(section.text, lang);
    if (!text) return '';
    const highlights = (section.highlights || []).map(item => localizedText(item, lang)).filter(Boolean);
    const contactCta = localizedText(section.contactCta, lang, dict.hero.cta);
    return wrap(`
      ${renderHubHeader(section, headingId, lang)}
      <article class="hub-organiser-card">
        <span class="hub-card-icon">${inlineIcon('user-round')}</span>
        <div class="hub-organiser-body">
          <p class="hub-organiser-text">${text}</p>
          ${highlights.length ? `<ul class="hub-organiser-list">${highlights.map(item => `<li>${item}</li>`).join('')}</ul>` : ''}
          <div class="hub-organiser-actions">
            <button type="button" class="btn-gold js-open-quote" data-service="${escapeAttribute(hub.quoteServiceSlug)}">${contactCta}</button>
            <a class="btn-ghost" href="https://wa.me/${site.business.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </div>
      </article>
    `);
  }

  if (section.type === 'venues') {
    const matchingVillas = site.properties
      .map(prop => ({ prop, details: villas.find(v => v.slug === prop.slug) }))
      .filter(({ details }) => details?.idealFor?.[lang]?.includes(section.filterEvent));
    if (!matchingVillas.length) return '';
    const intro = localizedText(section.intro, lang);
    const ctaLabel = localizedText(section.ctaLabel, lang);
    return wrap(`
      ${renderHubHeader(section, headingId, lang)}
      ${intro ? `<p class="hub-lead">${intro}</p>` : ''}
      <div class="hub-venues-grid">
        ${matchingVillas.map(({ prop, details }) => {
          const image = getImageInfo(prop.image);
          const range = details.roomsRange?.[lang] || prop.capacity;
          return `<article class="villa-directory-card hub-venue-card">
            <a class="villa-directory-photo" href="${urlFor(lang, `villas/${prop.slug}`)}"><img src="${image.src}"${image.srcset ? ` srcset="${image.srcset}" sizes="(max-width: 699px) 100vw, 48vw"` : ''} alt="${escapeAttribute(prop.name)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async"></a>
            <div class="villa-directory-body">
              <p class="villa-directory-type">${details.type[lang]}</p>
              <h3><a href="${urlFor(lang, `villas/${prop.slug}`)}">${prop.name}</a></h3>
              <p class="villa-directory-tagline">${details.tagline[lang]}</p>
              <p class="villa-directory-rooms">${range}</p>
              <div class="villa-directory-actions">
                <a class="btn-ghost" href="${urlFor(lang, `villas/${prop.slug}`)}">${dict.villaPage.viewVilla}</a>
                <button class="btn-gold js-open-quote" type="button" data-villa-slug="${prop.slug}" data-villa-name="${escapeAttribute(prop.name)}" data-service="${escapeAttribute(hub.quoteServiceSlug)}">${dict.villaPage.requestPlace}</button>
              </div>
            </div>
          </article>`;
        }).join('')}
      </div>
      ${ctaLabel ? `<div class="hub-section-actions"><a class="btn-gold" href="${urlFor(lang, 'villas')}?event=${encodeURIComponent(section.filterEvent)}">${ctaLabel}</a></div>` : ''}
    `);
  }

  if (section.type === 'addons') {
    const cards = (section.serviceSlugs || []).map(slug => servicesData[slug]).filter(Boolean);
    if (!cards.length) return '';
    const intro = localizedText(section.intro, lang);
    const cardCta = localizedText(section.cardCta, lang, dict.hero.cta);
    const allLabel = localizedText(section.allServicesLabel, lang);
    return wrap(`
      ${renderHubHeader(section, headingId, lang)}
      ${intro ? `<p class="hub-lead">${intro}</p>` : ''}
      <div class="hub-addons-grid" data-count="${cards.length}">
        ${cards.map(svc => {
          const title = localizedText(svc.title, lang);
          const summary = shortServiceIntro(localizedText(svc.intro, lang));
          const img = getImageInfo(svc.image);
          return `<article class="hub-addon-card">
            <div class="hub-addon-media"><img src="${img.src}"${img.srcset ? ` srcset="${img.srcset}" sizes="(max-width: 699px) 100vw, 25vw"` : ''} alt="${escapeAttribute(title)}" width="${img.width}" height="${img.height}" loading="lazy" decoding="async"></div>
            <div class="hub-addon-body">
              <h3 class="hub-card-title">${title}</h3>
              <p class="hub-card-text">${summary}</p>
              <button type="button" class="btn-ghost btn-sm js-open-quote hub-addon-btn" data-service="${escapeAttribute(svc.slug)}">${cardCta}</button>
            </div>
          </article>`;
        }).join('')}
      </div>
      ${allLabel && section.allServicesSlug ? `<div class="hub-section-actions"><a class="btn-ghost" href="${urlFor(lang, section.allServicesSlug)}">${allLabel}</a></div>` : ''}
    `);
  }

  if (section.type === 'proof') {
    const logos = (section.clientLogos || []).filter(logo => logo && logo.src && logo.name);
    if (!realTestimonials.length && !logos.length) return '';
    return wrap(`
      ${renderHubHeader(section, headingId, lang)}
      ${realTestimonials.length ? `<div class="demo-card-grid demo-card-grid--three">${realTestimonials.map(item => `<article class="qwen-line-card testimonial-card"><h3>${item.firstName}</h3><p class="testimonial-role">${item.company || item.eventType?.[lang] || item.eventType}</p><blockquote>${item.text[lang]}</blockquote></article>`).join('')}</div>` : ''}
      ${logos.length ? `<ul class="hub-logos-grid">${logos.map(logo => `<li><img src="${escapeAttribute(logo.src)}" alt="${escapeAttribute(logo.name)}" loading="lazy" decoding="async"></li>`).join('')}</ul>` : ''}
    `);
  }

  if (section.type === 'quote') {
    const intro = localizedText(section.intro, lang);
    const extraFields = section.extraFields || [];
    return wrap(`
      ${renderHubHeader(section, headingId, lang)}
      ${intro ? `<p class="hub-lead">${intro}</p>` : ''}
      <div class="hub-quote-card">
        <form class="hub-quote-form" data-hub-quote-form>
          <div class="hub-quote-grid">
            <div class="form-group">
              <label class="form-label" for="hub-q-name">${dict.quoteModal.fullName} *</label>
              <input type="text" id="hub-q-name" name="fullName" class="form-input" required autocomplete="name">
            </div>
            <div class="form-group">
              <label class="form-label" for="hub-q-phone">${dict.quoteModal.phone} *</label>
              <input type="tel" id="hub-q-phone" name="phone" class="form-input" required autocomplete="tel">
            </div>
            <div class="form-group">
              <label class="form-label" for="hub-q-event">${dict.quoteModal.eventType}</label>
              <select id="hub-q-event" name="eventType" class="form-select">
                ${site.services.map(s => {
                  const sName = s.title[lang] || s.title.fr;
                  const selected = s.slug === section.defaultEventSlug ? ' selected' : '';
                  return `<option value="${escapeAttribute(sName)}" data-slug="${s.slug}"${selected}>${sName}</option>`;
                }).join('\n                ')}
                <option value="${lang === 'fr' ? 'Autre événement' : (lang === 'es' ? 'Otro evento' : 'Other event')}" data-slug="autre">${lang === 'fr' ? 'Autre événement' : (lang === 'es' ? 'Otro evento' : 'Other event')}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="hub-q-guests">${dict.quoteModal.guests}</label>
              <input type="text" id="hub-q-guests" name="guests" class="form-input" placeholder="${escapeAttribute(dict.quoteModal.guestsPlaceholder)}">
            </div>
            <div class="form-group">
              <label class="form-label" for="hub-q-dates">${dict.quoteModal.dates}</label>
              <input type="text" id="hub-q-dates" name="dates" class="form-input" placeholder="${escapeAttribute(dict.quoteModal.datesPlaceholder || 'ex. Printemps')}">
            </div>
            ${extraFields.map(field => renderHubExtraField(field, lang)).join('')}
          </div>
          <div class="form-group">
            <label class="form-label" for="hub-q-notes">${dict.quoteModal.notes}</label>
            <textarea id="hub-q-notes" name="notes" class="form-textarea" placeholder="${escapeAttribute(dict.quoteModal.notes)}"></textarea>
          </div>
          <button type="submit" class="btn-clay hub-quote-submit">${dict.quoteModal.whatsappSubmit}</button>
          <p class="hub-quote-disclaimer">${dict.quoteModal.disclaimer}</p>
        </form>
      </div>
    `);
  }

  return '';
}

function renderHubPage(hubKey, lang) {
  const hub = hubs[hubKey];
  if (!hub) throw new Error(`Unknown hub key: ${hubKey}`);
  const dict = i18n[lang];
  let renderedIndex = 0;
  const content = (hub.sections || []).map(section => {
    const surfaceClass = renderedIndex % 2 === 0 ? 'section--sand' : 'section--forest';
    const html = renderHubSection(section, {
      hub,
      lang,
      dict,
      headingId: `hub-${hub.slug}-${section.type}-title`,
      surfaceClass
    });
    if (html) renderedIndex += 1;
    return html;
  }).filter(Boolean).join('\n');

  const quoteCta = localizedText(hub.hero.quoteCta, lang, dict.hero.cta);
  const waLabel = localizedText(hub.hero.whatsappLabel, lang, 'WhatsApp');
  const heroActionsHtml = `
    <button type="button" class="hero-btn-quote js-hero-quote-btn js-open-quote" data-service="${escapeAttribute(hub.quoteServiceSlug)}">${quoteCta}</button>
    <a href="https://wa.me/${site.business.whatsapp}" target="_blank" rel="noopener noreferrer" class="btn-ghost hero-btn-wa">${waLabel}</a>
  `;

  return renderPage({
    lang,
    slug: hub.slug,
    title: localizedText(hub.seo.title, lang),
    description: localizedText(hub.seo.description, lang),
    heroImage: hub.hero.image,
    heroAlt: localizedText(hub.hero.alt, lang),
    heroTitle: localizedText(hub.hero.title, lang),
    heroTagline: localizedText(hub.hero.promise, lang),
    heroClass: 'hero--hub',
    heroActionsHtml,
    activeNav: hub.activeNav,
    content
  });
}

generatePages({ fs, path, distDir, site, villas, demo, legal, legalStatus, faq, servicesData, testimonials, realTestimonials, hubs, renderHubPage, i18n, getImageInfo, inlineIcon, escapeAttribute, shortServiceIntro, urlFor, renderPage, safeWriteFileSync, villasScriptSrc });
