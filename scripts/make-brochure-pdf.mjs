import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const outputDirectory = path.resolve('public/brochure');
fs.mkdirSync(outputDirectory, { recursive: true });

const site = JSON.parse(fs.readFileSync('data/site.json', 'utf8'));
const villas = JSON.parse(fs.readFileSync('data/villas.json', 'utf8'));
const translations = Object.fromEntries(['fr', 'en', 'es'].map(lang => [
  lang,
  JSON.parse(fs.readFileSync(`data/i18n/${lang}.json`, 'utf8'))
]));
if (site.properties.length !== 6) {
  throw new Error(`Expected six brochure properties, received ${site.properties.length}`);
}
const labels = {
  fr: { title: 'Nos établissements', rooms: 'Chambres', type: 'Type', capacity: 'Capacité', price: 'Prix' },
  en: { title: 'Our properties', rooms: 'Bedrooms', type: 'Type', capacity: 'Capacity', price: 'Price' },
  es: { title: 'Nuestros establecimientos', rooms: 'Habitaciones', type: 'Tipo', capacity: 'Capacidad', price: 'Precio' }
};
const roomRanges = {
  "Jusqu'à 60 chambres": { en: 'Up to 60 bedrooms', es: 'Hasta 60 habitaciones' },
  'De 10 à 20 chambres': { en: '10 to 20 bedrooms', es: 'De 10 a 20 habitaciones' },
  'De 20 à 40 chambres': { en: '20 to 40 bedrooms', es: 'De 20 a 40 habitaciones' },
  'De 5 à 10 chambres': { en: '5 to 10 bedrooms', es: 'De 5 a 10 habitaciones' }
};

function embeddedImage(imagePath) {
  const resolvedPath = path.resolve('public', imagePath.replace(/^[/\\]+/, ''));
  if (!resolvedPath.startsWith(path.resolve('public') + path.sep) || !fs.existsSync(resolvedPath)) {
    throw new Error(`Missing brochure image: ${imagePath}`);
  }
  const mimeType = path.extname(resolvedPath).toLowerCase() === '.png' ? 'image/png' : 'image/webp';
  return `data:${mimeType};base64,${fs.readFileSync(resolvedPath).toString('base64')}`;
}

function safeText(value) {
  const text = String(value ?? '').trim();
  return !text || /TODO_CLIENT:|demo/i.test(text) ? '' : text;
}

const browser = await chromium.launch({ headless: true });
try {
  for (const lang of ['fr', 'en', 'es']) {
    const dict = translations[lang];
    const pageLabels = labels[lang];
    const cards = site.properties.map(property => {
      const villa = villas.find(item => item.slug === property.slug);
      const trustworthyVillaData = villa && villa.demo !== true;
      const fields = [];
      const rooms = safeText(lang === 'fr' ? property.capacity : roomRanges[property.capacity]?.[lang]);
      if (rooms) fields.push(`<p><strong>${pageLabels.rooms}:</strong> ${rooms}</p>`);
      const type = trustworthyVillaData ? safeText(villa.type?.[lang]) : '';
      if (type) fields.push(`<p><strong>${pageLabels.type}:</strong> ${type}</p>`);
      const capacity = trustworthyVillaData ? safeText(villa.capacity?.guests) : '';
      if (capacity) fields.push(`<p><strong>${pageLabels.capacity}:</strong> ${capacity}</p>`);
      const price = trustworthyVillaData && villa.priceFrom?.amount != null
        ? safeText(`${villa.priceFrom.amount} ${villa.priceFrom.currency || ''}`)
        : '';
      if (price) fields.push(`<p><strong>${pageLabels.price}:</strong> ${price}</p>`);
      return `<article class="property"><img src="${embeddedImage(property.image)}" alt=""><div><h2>${safeText(property.name)}</h2>${fields.join('')}</div></article>`;
    }).join('');

    const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${safeText(site.business.name)} — ${dict.supportPages.brochureTitle}</title><style>
      @page{size:A4;margin:14mm}*{box-sizing:border-box}body{margin:0;color:#26382d;font:14px/1.5 Arial,sans-serif}
      header{display:flex;align-items:center;gap:14px;border-bottom:2px solid #c9a96e;padding:0 0 16px;margin-bottom:20px}
      header img{width:64px;height:64px;object-fit:contain}header h1{font:28px/1.1 Georgia,serif;margin:0}header p{margin:4px 0 0;color:#647166}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .property{break-inside:avoid;border:1px solid #d5d9d3;border-radius:8px;overflow:hidden}
      .property>img{display:block;width:100%;height:145px;object-fit:cover}
      .property>div{padding:10px 12px}.property h2{font:19px/1.2 Georgia,serif;margin:0 0 6px}
      .property p{margin:3px 0;color:#44554a}.property strong{color:#26382d}
    </style></head><body><header><img src="${embeddedImage('/img/logo-marrakech-seminaire.png')}" alt=""><div><h1>${dict.supportPages.brochureTitle}</h1><p>${safeText(site.business.name)}</p></div></header><main><h2>${pageLabels.title}</h2><div class="grid">${cards}</div></main></body></html>`;
    const page = await browser.newPage({ locale: lang });
    await page.setContent(html, { waitUntil: 'load' });
    await page.pdf({
      path: path.join(outputDirectory, `${lang}.pdf`),
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true
    });
    await page.close();
    console.log(`Created public/brochure/${lang}.pdf`);
  }
} finally {
  await browser.close();
}
