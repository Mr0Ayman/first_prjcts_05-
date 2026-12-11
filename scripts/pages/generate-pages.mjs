export function generatePages({ fs, path, distDir, site, villas, demo, legal, legalStatus, faq, servicesData, testimonials, i18n, getImageInfo, inlineIcon, escapeAttribute, shortServiceIntro, urlFor, renderPage, safeWriteFileSync, villasScriptSrc }) {
// Build All Pages for FR, EN, ES
// --------------------------------------------------------------------------
const languages = ['fr', 'en', 'es'];
const sitemapSlugs = new Set();
const legacyPageSlugs = [
  'about-us', 'events', 'de-5-a-10-chambres', 'de-10-a-20-chambres', 'de-20-a-40-chambres', 'de-40-a-60-chambres',
  ...site.properties.map(property => `product/${property.slug}`),
  ...['seminaires', 'team-building', 'lancements-de-produit', 'stages-de-yoga', 'mariages', 'anniversaires', 'fetes-de-famille', 'soirees-et-animations'].map(service => `nos-services/${service}`)
];
for (const language of languages) {
  const prefix = language === 'fr' ? '' : language;
  for (const legacySlug of legacyPageSlugs) fs.rmSync(path.join(distDir, prefix, legacySlug), { recursive: true, force: true });
}

languages.forEach(lang => {
  const dict = i18n[lang];
  const support = dict.supportPages;

  // Helper to write file into dist
  function writeHtml(slug, htmlContent, includeInSitemap = true) {
    if (includeInSitemap) sitemapSlugs.add(slug);
    const pagePath = urlFor(lang, slug).replace(/^\//, '');
    const targetDir = pagePath ? path.join(distDir, pagePath) : distDir;
    fs.mkdirSync(targetDir, { recursive: true });
    safeWriteFileSync(path.join(targetDir, 'index.html'), htmlContent);
  }

  // ==========================================
  // 1. HOMEPAGE
  // ==========================================
  const homeExtra = demo.homeExtras;
  const showHomeDemo = Boolean(site.showDemoContent && homeExtra.demo);
  const realTestimonials = testimonials.filter(item =>
    item.consent === true &&
    typeof item.firstName === 'string' &&
    item.firstName.trim() !== '' &&
    !item.firstName.startsWith('[') &&
    Boolean(item.company || item.eventType) &&
    item.text && typeof item.text === 'object' &&
    ['fr', 'en', 'es'].every(language => typeof item.text[language] === 'string' && item.text[language].trim() !== '')
  );
  const illustrationNames = ['jemaa-el-fna.webp', 'atlas-villa.webp', 'majorelle.webp', 'riad.webp'];
  const useIllustrations = illustrationNames.every(name => fs.existsSync(path.join('images', 'marrakech-illustrations', name)));
  const homeEventPhotos = site.albums.flatMap(album => album.photos).slice(0, 6);
  const homeContent = `
    <section class="section section--sand home-intro" aria-labelledby="intro-title">
      <div class="container">
        <div class="sec-header" data-label="${dict.intro.label}">
          <h2 id="intro-title" class="sec-title">${dict.intro.title}</h2>
          <div class="sec-divider" aria-hidden="true"></div>
        </div>
        <div class="intro-lead">
          <p>${dict.intro.p1}</p>
          <p>${dict.intro.p2}</p>
        </div>
      </div>
    </section>

    <section class="section section--deep home-metrics-section" aria-labelledby="home-metrics-title">
      <div class="container">
        <div class="sec-header"><span class="section-label">${lang === 'fr' ? 'Repères' : lang === 'es' ? 'En cifras' : 'At a glance'}</span><h2 id="home-metrics-title" class="sec-title">${lang === 'fr' ? 'Chiffres clés' : lang === 'es' ? 'Cifras clave' : 'Key figures'}</h2><div class="sec-divider" aria-hidden="true"></div></div>
        <div class="home-metrics-grid">
          ${demo.homeMetrics.items.map(item => `<div class="home-metric"><strong>${item.value}</strong><span>${item.label[lang]}</span></div>`).join('')}
          <div class="home-metric"><strong>${site.properties.length}</strong><span>${lang === 'fr' ? 'établissements' : lang === 'es' ? 'establecimientos' : 'properties'}</span></div>
          <div class="home-metric"><strong>${languages.length}</strong><span>${lang === 'fr' ? 'langues parlées' : lang === 'es' ? 'idiomas hablados' : 'languages spoken'}</span></div>
        </div>
      </div>
    </section>

    <section class="section section--forest home-services" aria-labelledby="home-services-title">
      <div class="container">
        <div class="sec-header" data-label="${dict.intro.servicesLabel}">
          <h2 id="home-services-title" class="sec-title">${dict.intro.servicesTitle}</h2>
          <div class="sec-divider" aria-hidden="true"></div>
        </div>
        <div class="services-grid">
          <div class="service-card">
            <svg class="service-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17.8 19.2-1.6-8.2 3.5-3.5a2.1 2.1 0 0 0-3-3L13.2 8l-8.2-1.8a1 1 0 0 0-1.1.5l-.3.5a1 1 0 0 0 .3 1.4L9 12l-2 3H4l-1 2 5 1 1 5 2-1v-3l3-2 3.8 5.5a1 1 0 0 0 1.4.3l.5-.3a1 1 0 0 0 .1-1.3Z"/></svg>
            <h3 class="service-card-title">${dict.intro.s1Title}</h3>
            <p class="service-card-text">${dict.intro.s1}</p>
          </div>
          <div class="service-card">
            <svg class="service-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 2-2.3 2.3a3 3 0 0 0 4.2 4.2L20.2 6"/><path d="m15 5 4 4M2 22l9.6-9.6M5.5 8.5l4 4M2 2l8 8M14 14l8 8M3 3l5 5"/><path d="M7.5 12.5 4 16l4 4 3.5-3.5"/></svg>
            <h3 class="service-card-title">${dict.intro.s2Title}</h3>
            <p class="service-card-text">${dict.intro.s2}</p>
          </div>
          <div class="service-card">
            <svg class="service-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg>
            <h3 class="service-card-title">${dict.intro.s3Title}</h3>
            <p class="service-card-text">${dict.intro.s3}</p>
          </div>
          <div class="service-card">
            <svg class="service-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/></svg>
            <h3 class="service-card-title">${dict.intro.s4Title}</h3>
            <p class="service-card-text">${dict.intro.s4}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Establishments — SAND section -->
    <section id="nos-villas" class="section section--sand" aria-labelledby="properties-title">
      <div class="container">
        <div class="sec-header" data-label="${dict.sections.propertiesLabel}">
          <h2 id="properties-title" class="sec-title">${dict.sections.ourProperties}</h2>
          <div class="sec-divider" aria-hidden="true"></div>
        </div>
      </div>

      <div class="villa-display" data-villa-display>
        <div class="villa-carousel-island-root" data-villa-carousel-island aria-label="${dict.sections.ourProperties}"></div>
        <!-- Fallback only: feeds the ring its data, and shows as a plain grid if JS fails -->
        <nav class="villa-fallback" data-villa-fallback aria-label="${dict.sections.ourProperties}">
          ${site.properties.map((prop, index) => `
          <a href="${urlFor(lang, 'villas/' + prop.slug)}" class="property-card villa-card" data-villa-card data-index="${index}" aria-label="${prop.name}">
            <span class="property-img-wrap"><img src="${prop.image}" alt="${prop.alt[lang] || prop.alt.fr}" loading="lazy" decoding="async" width="1200" height="525"></span>
            <span class="property-body"><span><span class="property-title">${prop.name}</span><span class="villa-capacity">${prop.capacity}</span></span></span>
          </a>`).join('')}
        </nav>
      </div>
    </section>

    ${showHomeDemo ? `
    <section class="section section--forest demo-home-section" aria-labelledby="why-choose-title">
      <div class="container">
        <div class="sec-header"><span class="section-label">${homeExtra.why[lang]}</span><h2 id="why-choose-title" class="sec-title">${homeExtra.why[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
        <div class="demo-card-grid demo-card-grid--four">${homeExtra.whyCards.filter(card => card.demo !== false).map(card => `<article class="qwen-line-card"><span class="demo-card-icon">${inlineIcon(card.icon)}</span><h3>${card.title[lang]}</h3><p>${card.text[lang]}</p></article>`).join('')}</div>
      </div>
    </section>

    <section class="section section--sand demo-home-section" aria-labelledby="experiences-title">
      <div class="container">
        <div class="sec-header"><span class="section-label">${homeExtra.experiencesTitle[lang]}</span><h2 id="experiences-title" class="sec-title">${homeExtra.experiencesTitle[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
        <div class="demo-card-grid demo-card-grid--experiences">${homeExtra.experiences.filter(item => item.demo !== false).map((item, index) => {
          const imagePath = item.image ? path.join('images', 'marrakech-illustrations', item.image) : '';
          const imageSrc = useIllustrations && index < 4 && fs.existsSync(imagePath) ? `/images/marrakech-illustrations/${item.image}` : '';
          const image = imageSrc ? getImageInfo(imageSrc) : null;
          return `<article class="qwen-line-card experience-card">${image ? `<img class="experience-image" src="${image.src}" alt="" width="${image.width}" height="${image.height}" loading="lazy" decoding="async">` : `<span class="demo-card-icon">${inlineIcon(item.icon)}</span>`}<span class="demo-request-label">${homeExtra.request[lang]}</span><h3>${item.title[lang]}</h3><p>${item.text[lang]}</p></article>`;
        }).join('')}</div>
      </div>
    </section>` : ''}

    ${realTestimonials.length ? `
    <section class="section section--forest" aria-labelledby="testimonials-title">
      <div class="container">
        <div class="sec-header"><span class="section-label">${i18n[lang].sections.testimonials}</span><h2 id="testimonials-title" class="sec-title">${i18n[lang].sections.testimonials}</h2><div class="sec-divider" aria-hidden="true"></div></div>
        <div class="demo-card-grid demo-card-grid--three">${realTestimonials.map(item => `<article class="qwen-line-card testimonial-card"><h3>${item.firstName}</h3><p class="testimonial-role">${item.company || item.eventType?.[lang] || item.eventType}</p><blockquote>${item.text[lang]}</blockquote></article>`).join('')}</div>
      </div>
    </section>` : ''}

    ${homeEventPhotos.length ? `
    <section class="section section--sand demo-home-section" aria-labelledby="home-events-strip-title">
      <div class="container">
        <div class="sec-header"><span class="section-label">${homeExtra.eventsTitle[lang]}</span><h2 id="home-events-strip-title" class="sec-title">${homeExtra.eventsTitle[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
        <div class="home-event-strip">${homeEventPhotos.map(photo => { const info = getImageInfo(photo.src); return `<a href="${urlFor(lang, 'galerie')}" aria-label="${photo.alt[lang] || photo.alt.fr}"><img src="${info.src}"${info.srcset ? ` srcset="${info.srcset}" sizes="(max-width:700px) 45vw, 16vw"` : ''} alt="${photo.alt[lang] || photo.alt.fr}" width="${info.width}" height="${info.height}" loading="lazy" decoding="async"></a>`; }).join('')}</div>
      </div>
    </section>` : ''}

    <!-- Events Gallery Teaser Banner — FOREST section -->
    <section class="section section--forest" style="padding-top: 20px;">
      <div class="container">
        <div class="events-teaser-box">
          <div class="sec-header" data-label="${dict.sections.eventsLabel}">
            <h2 class="sec-title">${dict.sections.eventsTeaser}</h2>
            <div class="sec-divider" aria-hidden="true"></div>
          </div>
          <p>${dict.sections.eventsTeaserText}</p>
          <a href="${urlFor(lang, 'galerie')}" class="btn-gold">
            ${dict.sections.eventsTeaserBtn}
          </a>
        </div>
      </div>
    </section>
  `;

  writeHtml('', renderPage({
    lang,
    slug: '',
    title: dict.seo.homeTitle,
    description: dict.seo.homeDesc,
    heroImage: site.pages.home.hero,
    heroAlt: site.pages.home.heroAlt[lang] || site.pages.home.heroAlt.fr,
    heroTitle: dict.hero.title,
    heroTagline: dict.hero.tagline,
    activeNav: 'home',
    content: homeContent
  }));

  const villaDetails = site.properties.map(prop => ({ property: prop, details: villas.find(item => item.slug === prop.slug) })).filter(item => item.details);
  const groupBucket = (villa, prop) => {
    const seated = villa.capacity?.seated;
    if (typeof seated === 'number') return seated <= 10 ? 'up-to-10' : seated <= 20 ? '11-20' : seated <= 40 ? '21-40' : '41-plus';
    const range = villa.roomsRange?.fr || prop.capacity;
    if (/5\s*(?:à|a|to)\s*10/i.test(range)) return 'up-to-10';
    if (/10\s*(?:à|a|to)\s*20/i.test(range)) return '11-20';
    if (/20\s*(?:à|a|to)\s*40/i.test(range)) return '21-40';
    return '41-plus';
  };
  const allEventSlugs = [...new Set(villaDetails.flatMap(({ details }) => details.idealFor?.[lang] || []))];
  const serviceBySlug = slug => site.services.find(service => service.slug === slug);
  const groupOptions = [['up-to-10', 'groupUpTo10'], ['11-20', 'group11to20'], ['21-40', 'group21to40'], ['41-plus', 'group41plus']];
  const hasSeatedCapacity = villaDetails.some(({ details }) => details.capacity?.seated != null);
  const hasCocktailCapacity = villaDetails.some(({ details }) => details.capacity?.cocktail != null);
  const hasFromPrice = villaDetails.some(({ details }) => details.priceFrom?.amount != null);
  const comparisonHeaders = [dict.villaPage.villa, dict.villaPage.type, dict.villaPage.roomsRangeLabel,
    ...(hasSeatedCapacity ? [dict.villaPage.seated] : []), ...(hasCocktailCapacity ? [dict.villaPage.cocktail] : []),
    dict.villaPage.bestFor, ...(hasFromPrice ? [dict.villaPage.fromPrice] : []), dict.villaPage.requestPlace];
  const villasList = `
    <section class="section section--sand villas-directory-section">
      <div class="container">
        <div class="sec-header"><span class="section-label">${dict.sections.propertiesLabel}</span><h2 class="sec-title">${dict.sections.ourProperties}</h2><div class="sec-divider" aria-hidden="true"></div></div>
        <p class="villas-directory-intro">${dict.villaPage.introDirectory}</p>
        <form class="villas-filters" data-villas-filters>
          <label>${dict.villaPage.groupSize}<select name="group"><option value="">${dict.villaPage.allGroups}</option>${groupOptions.map(([value, label]) => `<option value="${value}">${dict.villaPage[label]}</option>`).join('')}</select></label>
          <label>${dict.villaPage.eventType}<select name="event"><option value="">${dict.villaPage.allEvents}</option>${allEventSlugs.map(slug => { const service = serviceBySlug(slug); return service ? `<option value="${slug}">${service.title[lang]}</option>` : ''; }).join('')}</select></label>
          <button type="reset" class="btn-ghost villas-filter-reset">${dict.villaPage.clearFilters}</button>
        </form>
        <p class="villas-no-results" data-villas-empty hidden>${dict.villaPage.noMatches}</p>
        <div class="villas-directory-grid" data-villas-grid>
          ${villaDetails.map(({ property: prop, details }) => {
            const image = getImageInfo(prop.image);
            const idealFor = details.idealFor?.[lang] || [];
            const eventData = escapeAttribute(JSON.stringify(idealFor));
            const range = details.roomsRange?.[lang] || prop.capacity;
            const price = details.priceFrom?.amount != null ? `${details.priceFrom.amount} ${details.priceFrom.currency || ''}`.trim() : '';
            return `<article class="villa-directory-card" data-villa-card data-group="${groupBucket(details, prop)}" data-events="${eventData}" data-capacity-seated="${details.capacity?.seated ?? ''}">
              <a class="villa-directory-photo" href="${urlFor(lang, `villas/${prop.slug}`)}"><img src="${image.src}"${image.srcset ? ` srcset="${image.srcset}" sizes="(max-width:700px) 100vw, (max-width:1000px) 50vw, 33vw"` : ''} alt="${escapeAttribute(prop.name)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async"></a>
              <div class="villa-directory-body"><p class="villa-directory-type">${details.type[lang]}</p><h2><a href="${urlFor(lang, `villas/${prop.slug}`)}">${prop.name}</a></h2><p class="villa-directory-tagline">${details.tagline[lang]}</p><p class="villa-directory-rooms">${range}</p>
                ${idealFor.length ? `<div class="villa-directory-tags" aria-label="${dict.villaPage.bestFor}">${idealFor.map(slug => { const service = serviceBySlug(slug); return service ? `<a href="${urlFor(lang, `nos-services/${slug}`)}">${service.title[lang]}</a>` : ''; }).join('')}</div>` : ''}
                ${price ? `<p class="villa-directory-price">${dict.villaPage.fromPrice} ${price}</p>` : ''}
                <div class="villa-directory-actions"><a class="btn-ghost" href="${urlFor(lang, `villas/${prop.slug}`)}">${dict.villaPage.viewVilla}</a><button class="btn-gold js-open-quote" type="button" data-villa-slug="${prop.slug}" data-villa-name="${escapeAttribute(prop.name)}">${dict.villaPage.requestPlace}</button></div>
              </div>
            </article>`;
          }).join('')}
        </div>
        <section class="villa-comparison-section" aria-labelledby="villa-comparison-title">
          <h2 id="villa-comparison-title" class="villa-comparison-title">${dict.villaPage.comparison}</h2>
          <div class="villa-comparison-scroll" tabindex="0" role="region" aria-label="${dict.villaPage.comparison}"><table class="villa-comparison-table"><thead><tr>${comparisonHeaders.map(header => `<th scope="col">${header}</th>`).join('')}</tr></thead><tbody>
            ${villaDetails.map(({ property: prop, details }) => {
              const range = details.roomsRange?.[lang] || prop.capacity;
              const bestFor = (details.idealFor?.[lang] || []).map(slug => serviceBySlug(slug)?.title[lang]).filter(Boolean).join(', ');
              const price = details.priceFrom?.amount != null ? `${details.priceFrom.amount} ${details.priceFrom.currency || ''}`.trim() : '';
              return `<tr><th scope="row"><a href="${urlFor(lang, `villas/${prop.slug}`)}">${prop.name}</a></th><td>${details.type[lang]}</td><td>${range}</td>${hasSeatedCapacity ? `<td>${details.capacity?.seated ?? ''}</td>` : ''}${hasCocktailCapacity ? `<td>${details.capacity?.cocktail ?? ''}</td>` : ''}<td>${bestFor}</td>${hasFromPrice ? `<td>${price}</td>` : ''}<td><button class="btn-gold btn-sm js-open-quote" type="button" data-villa-slug="${prop.slug}" data-villa-name="${escapeAttribute(prop.name)}">${dict.villaPage.requestPlace}</button></td></tr>`;
            }).join('')}
          </tbody></table></div>
        </section>
      </div>
    </section>`;
  const villasSeo = {
    fr: ['Nos villas à Marrakech | Marrakech Séminaire', 'Découvrez nos villas et maisons d’hôtes à Marrakech pour vos séjours et événements privés.'],
    en: ['Our villas in Marrakech | Marrakech Séminaire', 'Explore our Marrakech villas and guest houses for private stays and events.'],
    es: ['Villas en Marrakech | Marrakech Séminaire', 'Descubra nuestras villas y casas de huéspedes en Marrakech para estancias y eventos privados.']
  }[lang];
  writeHtml('villas', renderPage({ lang, slug: 'villas', title: villasSeo[0], description: villasSeo[1], heroImage: site.pages.home.hero, heroAlt: site.pages.home.heroAlt[lang] || site.pages.home.heroAlt.fr, heroTitle: dict.sections.ourProperties, heroSubtitle: dict.hero.subtitle, activeNav: 'villas', content: villasList, extraScripts: `<script type="module" src="${villasScriptSrc}"></script>` }));

  // ==========================================
  // 2. ABOUT US PAGE (/about-us/)
  // ==========================================
  const aboutStory = `<section class="about-block about-story"><h2>${support.storyTitle}</h2><div class="about-prose"><p>${dict.about.p1}</p><p>${dict.about.p2}</p></div></section>`;
  const aboutTeamImage = fs.existsSync(path.join('images', 'nadia.webp'))
    ? '<img src="/images/nadia.webp" alt="Nadia" width="640" height="640" loading="lazy" decoding="async">'
    : '';
  const aboutTeam = `<section class="about-block about-team"><h2>${support.teamTitle}</h2>${aboutTeamImage}<p>Nadia</p></section>`;
  const aboutWhatWeDo = `<section class="about-block about-what-we-do"><h2>${support.whatWeDoTitle}</h2><div class="about-prose"><p>${dict.about.p3}</p><p>${dict.about.p4}</p><p>${dict.about.p5}</p><p>${dict.about.p6}</p></div></section>`;
  const aboutFigures = `<section class="about-block about-figures"><h2>${support.figuresTitle}</h2><dl class="about-figures-grid"><div><dt>${site.properties.length}</dt><dd>${support.properties}</dd></div><div><dt>${languages.length}</dt><dd>${support.languages}</dd></div></dl></section>`;
  const aboutLegalIdentity = legalStatus['mentions-legales'].published
    ? `<section class="about-block about-legal-identity"><h2>${support.legalIdentity}</h2><a href="${urlFor(lang, 'mentions-legales')}">${legal['mentions-legales'].title[lang]}</a></section>`
    : '';
  const aboutContent = `<section class="section"><div class="container-narrow about-content">${aboutStory}${aboutTeam}${aboutWhatWeDo}${aboutFigures}${aboutLegalIdentity}<div class="about-actions"><button type="button" class="btn-gold js-open-quote">${dict.nav.quoteBtn}</button></div></div></section>`;

  writeHtml('a-propos', renderPage({
    lang,
    slug: 'a-propos',
    title: dict.seo.aboutTitle,
    description: dict.seo.aboutDesc,
    heroImage: site.pages.about.hero,
    heroAlt: site.pages.about.heroAlt[lang] || site.pages.about.heroAlt.fr,
    heroTitle: dict.about.h1,
    heroSubtitle: dict.hero.subtitle,
    activeNav: 'about',
    content: aboutContent
  }));

  // ==========================================
  // 3. NOS SERVICES OVERVIEW PAGE (/nos-services/)
  // ==========================================
  const overviewServices = Object.values(servicesData);
  const moreServicesLabel = lang === 'fr' ? 'En savoir plus' : lang === 'es' ? 'Más información' : 'Learn more';
  const activeService = overviewServices[0];
  const landing = dict.servicesLanding;
  const wallOrders = [[0, 1, 2, 3, 4, 5, 6, 7], [3, 4, 5, 6, 7, 0, 1, 2], [6, 7, 0, 1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6, 7, 0]];
  const serviceWallHtml = `<div class="services-photo-wall-inner">${wallOrders.map((order, row) => `<div class="services-photo-wall-row"><div class="services-photo-wall-track services-photo-wall-track--${row + 1}">${[0, 1].map(copy => `<div class="services-photo-wall-set"${copy ? ' aria-hidden="true" inert' : ''}>${order.map((index, tile) => {
    const svc = overviewServices[index];
    const requestedImage = `/images/services/${svc.slug}-640.webp`;
    const hasImage = fs.existsSync(path.join('images', 'services', `${svc.slug}-640.webp`));
    const img = getImageInfo(hasImage ? requestedImage : svc.image);
    const name = svc.title[lang] || svc.title.fr;
    const eager = row === 0 && tile < 4 && copy === 0;
    return `<a class="services-photo-wall-tile services-photo-wall-tile--${tile % 3}" href="${urlFor(lang, `nos-services/${svc.slug}`)}" aria-label="${escapeAttribute(name)}"><img src="${img.src}"${img.srcset ? ` srcset="${img.srcset}" sizes="(max-width: 799px) 58vw, 28vw"` : ''} alt="${escapeAttribute(name)}" width="${img.width}" height="${img.height}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"></a>`;
  }).join('')}</div>`).join('')}</div></div>`).join('')}</div>`;
  const movingCards = `<div class="services-moving-section" data-moving-services data-axis="vertical">
      <div class="services-moving-layout">
        <div class="services-moving-copy" aria-live="polite" aria-atomic="true">
          <h3 class="services-moving-title">${activeService.title[lang] || activeService.title.fr}</h3>
          <p class="services-moving-intro">${shortServiceIntro(activeService.intro[lang] || activeService.intro.fr)}</p>
          <a class="btn-gold services-moving-link" href="${urlFor(lang, 'nos-services/' + activeService.slug)}">${moreServicesLabel}</a>
        </div>
        <div class="services-moving-viewport" data-services-viewport tabindex="0" aria-label="${dict.sections.ourServices}">
          <div class="services-moving-track" data-services-track>
            ${Array.from({ length: overviewServices.length * 3 }, (_, position) => {
            const svc = overviewServices[position % overviewServices.length];
            const copy = Math.floor(position / overviewServices.length);
            const svcUrl = urlFor(lang, 'nos-services/' + svc.slug);
            const svcTitle = svc.title[lang] || svc.title.fr;
            const requestedImage = `/images/services/${svc.slug}-1200.webp`;
            const img = getImageInfo(fs.existsSync(path.join('images', 'services', `${svc.slug}-1200.webp`)) ? requestedImage : svc.image);
            const index = position % overviewServices.length;
            const tilt = [-3, 2.5, -2, 3, -2.5, 2, -3.5, 2.5][index];
            return `<button type="button" class="services-moving-card" data-service-index="${index}" data-copy="${copy}" data-title="${escapeAttribute(svcTitle)}" data-intro="${escapeAttribute(shortServiceIntro(svc.intro[lang] || svc.intro.fr))}" data-href="${svcUrl}" style="--service-tilt:${tilt}deg" aria-label="${escapeAttribute(svcTitle)}" aria-current="${copy === 1 && index === 0 ? 'true' : 'false'}" tabindex="${copy === 1 && index === 0 ? '0' : '-1'}"${copy !== 1 ? ' aria-hidden="true"' : ''}><img src="${img.src}"${img.srcset ? ` srcset="${img.srcset}" sizes="(max-width: 799px) 78vw, 24vw"` : ''} alt="" width="${img.width}" height="${img.height}" loading="lazy" decoding="async"><span class="services-moving-card-title">${svcTitle}</span></button>`;
          }).join('')}
          </div>
        </div>
      </div>
    </div>`;
  const servicesOverviewContent = `<section class="section section--sand services-landing-section">
    <div class="container services-landing-intro">
      <div class="sec-header" data-label="${dict.sections.ourServices}"><h2 class="sec-title">${landing.title}</h2><div class="sec-divider" aria-hidden="true"></div></div>
      <div class="services-landing-copy"><p>${landing.paragraph1}</p><p>${landing.paragraph2}</p></div>
    </div>
    <div class="container">${movingCards}</div>
    <div class="container services-landing-close"><p>${landing.closing}</p><button type="button" class="btn-gold js-open-quote">${dict.hero.cta}</button></div>
  </section>`;
  const serviceWallHero = `<div class="services-photo-wall-layout">
    <div class="services-photo-wall" data-service-photo-wall role="group" aria-label="${landing.heroTitle}">${serviceWallHtml}</div>
    <div class="services-photo-wall-copy"><h1>${landing.heroTitle}</h1><p>${landing.heroLine}</p><button type="button" class="hero-btn-quote js-hero-quote-btn js-open-quote">${dict.hero.cta}</button></div>
  </div>`;

  writeHtml('nos-services', renderPage({
    lang,
    slug: 'nos-services',
    title: dict.seo.servicesTitle,
    description: dict.seo.servicesDesc,
    heroImage: site.pages.services.hero,
    heroAlt: site.pages.services.heroAlt[lang] || site.pages.services.heroAlt.fr,
    heroTitle: landing.heroTitle,
    heroSubtitle: dict.hero.subtitle,
    heroContentHtml: serviceWallHero,
    heroClass: 'services-photo-wall-hero',
    hideHeroImage: true,
    activeNav: 'services',
    content: servicesOverviewContent
  }));

  // ==========================================
  // 3b. INDIVIDUAL DEDICATED SERVICE PAGES (/nos-services/<slug>/)
  // ==========================================
  Object.keys(servicesData).filter(k => ['seminaires', 'mariages'].includes(servicesData[k].slug)).forEach(k => {
    const svc = servicesData[k];
    const svcSlug = svc.slug === 'seminaires' ? 'seminaires' : 'mariages-evenements';
    const svcTitle = svc.title[lang] || svc.title.fr;
    const svcIntro = svc.intro[lang] || svc.intro.fr;
    const details = dict.serviceDetail;

    const photosList = svc.photos && svc.photos.length > 0 ? svc.photos : [];
    const showSeminarDemo = Boolean(site.showDemoContent && svc.slug === 'seminaires' && demo.seminar.demo);
    const showWeddingDemo = Boolean(site.showDemoContent && svc.slug === 'mariages' && demo.weddingWeekend.demo);
    const seminar = demo.seminar;
    const seminarIconNames = ['wifi', 'presentation', 'volume', 'clipboard', 'door-open'];
    const seminarDemoBlocks = showSeminarDemo ? `
      <section class="section section--forest seminar-demo-section">
        <div class="container">
          <div class="sec-header"><span class="section-label">${seminar.packagesTitle[lang]}</span><h2 class="sec-title">${seminar.packagesTitle[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
          <div class="demo-card-grid seminar-package-grid">${seminar.packages.map(item => `<article class="qwen-line-card"><h3>${item.title[lang]}</h3><p>${item.text[lang]}</p></article>`).join('')}</div>
        </div>
      </section>
      <section class="section section--sand seminar-demo-section">
        <div class="container seminar-columns">
          <div><div class="sec-header"><span class="section-label">${seminar.equipmentTitle[lang]}</span><h2 class="sec-title">${seminar.equipmentTitle[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div><ul class="seminar-equipment-list">${seminar.equipment[lang].map((item, index) => `<li>${inlineIcon(seminarIconNames[index])}<span>${item}</span></li>`).join('')}</ul></div>
          <div><div class="sec-header"><span class="section-label">${seminar.cateringTitle[lang]}</span><h2 class="sec-title">${seminar.cateringTitle[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div><ul class="seminar-catering-list">${seminar.catering[lang].map(item => `<li>${item}</li>`).join('')}</ul><p class="seminar-on-request">${seminar.onRequest[lang]}</p></div>
        </div>
      </section>
      <section class="section section--forest seminar-demo-section">
        <div class="container">
          <div class="sec-header"><span class="section-label">${seminar.ideasTitle[lang]}</span><h2 class="sec-title">${seminar.ideasTitle[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
          <div class="demo-card-grid seminar-ideas-grid">${seminar.ideas[lang].map(item => `<article class="qwen-line-card seminar-idea-card">${inlineIcon('sparkles')}<h3>${item}</h3></article>`).join('')}</div>
        </div>
      </section>
      <section class="section section--sand seminar-demo-section">
        <div class="container">
          <div class="sec-header"><span class="section-label">${seminar.dayTitle[lang]}</span><h2 class="sec-title">${seminar.dayTitle[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
          <ol class="seminar-timeline">${seminar.timeline.map(item => `<li><time>${item.time}</time><span>${item.text[lang]}</span></li>`).join('')}</ol>
          <div class="seminar-final-actions"><button type="button" class="btn-gold js-open-quote">${dict.nav.quoteBtn}</button><a class="btn-ghost" href="${urlFor(lang, 'brochure')}">${demo.villaPage.downloadBrochure[lang]}</a></div>
        </div>
      </section>` : '';
    const weddingDemoBlocks = showWeddingDemo ? `
      <section class="section section--sand wedding-weekend-section">
        <div class="container">
          <div class="sec-header"><span class="section-label">${demo.weddingWeekend.title[lang]}</span><h2 class="sec-title">${demo.weddingWeekend.title[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
          <div class="wedding-weekend-grid">${demo.weddingWeekend.days.filter(day => day.demo).map(day => `<article class="wedding-day"><h3>${day.title[lang]}</h3><ol>${day.items[lang].map(item => `<li>${item}</li>`).join('')}</ol></article>`).join('')}</div>
        </div>
      </section>` : '';

    const servicePageContent = `
      <div class="service-page-wrap">
        <div class="container">
          <!-- 3. Opportunity Intro Paragraph -->
          <div class="service-opportunity-box">
            <p class="service-opportunity-text">${svcIntro}</p>
          </div>

          <!-- 4. H2 Pourquoi nous choisir ? -->
          <div class="service-section-block">
            <h2 class="service-section-title">${details.whyUsTitle}</h2>
            <div class="service-why-box">
              <p>${details.whyUsText}</p>
            </div>
          </div>

          <!-- 5. H2 Ce que nous vous proposons -->
          <div class="service-section-block">
            <h2 class="service-section-title">${details.whatWeOfferTitle}</h2>
            <div class="service-offers-list">
              ${details.offers.map((offerText) => `
                <div class="service-offer-item">
                  <div class="service-offer-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </div>
                  <div>${offerText}</div>
                </div>
              `).join('')}
            </div>
          </div>

          ${photosList.length > 0 ? `
          <div class="service-photos-section">
              <div class="service-photos-grid">
                ${photosList.map((p, pIdx) => `
                  <div class="service-overview-img-wrap" style="border-radius: var(--radius-md);">
                    <img src="${p.src}" alt="${p.alt || svcTitle}" loading="lazy" decoding="async" width="600" height="450">
                  </div>
                `).join('')}
              </div>
          </div>` : ''}

          <!-- 7. Closing line + CTA Button -->
          <div class="service-closing-box">
            <p class="service-closing-text">${details.closingCta}</p>
            <button type="button" class="btn-clay js-open-quote" data-service="${svc.slug}">
              ${dict.nav.quoteBtn}
            </button>
          </div>
        </div>
      </div>
      <p><a class="btn-ghost" href="${urlFor(lang, 'nos-services')}">${dict.nav.services}</a></p>
      ${seminarDemoBlocks}
      ${weddingDemoBlocks}
    `;

    const seminarSeo = {
      fr: ['Séminaires à Marrakech | Marrakech Séminaire', 'Organisation de séminaires à Marrakech. Découvrez nos services et contactez-nous pour préparer votre événement.'],
      en: ['Seminars in Marrakech | Marrakech Séminaire', 'Seminar planning in Marrakech. Explore our services and contact us to discuss your event.'],
      es: ['Seminarios en Marrakech | Marrakech Séminaire', 'Organización de seminarios en Marrakech. Consulte nuestros servicios y contacte para preparar su evento.']
    }[lang];
    writeHtml(svcSlug, renderPage({
      lang,
      slug: svcSlug,
      title: svc.slug === 'seminaires' ? seminarSeo[0] : svc.metaTitle[lang] || svc.metaTitle.fr,
      description: svc.slug === 'seminaires' ? seminarSeo[1] : svc.metaDesc[lang] || svc.metaDesc.fr,
      heroImage: svc.image,
      heroAlt: svcTitle + ' - Marrakech Séminaire',
      heroTitle: svcTitle,
      heroSubtitle: dict.hero.subtitle,
      activeNav: svc.slug === 'seminaires' ? 'seminars' : 'private-events',
      content: servicePageContent
    }));
  });

  const renderedFaqItems = faq.items.filter(item => item.validated === true);
  const faqContent = renderedFaqItems.length ? `<section class="section section--sand faq-section"><div class="container container-narrow">${Object.entries(faq.topics).map(([topic, labels]) => {
    const topicItems = renderedFaqItems.filter(item => item.topic === topic);
    if (!topicItems.length) return '';
    return `<section class="faq-topic"><h2>${labels[lang]}</h2><div class="faq-list">${topicItems.map(item => `<details class="faq-item"><summary>${item.q[lang]}</summary><p>${item.a[lang]}</p></details>`).join('')}</div></section>`;
  }).join('')}</div></section>` : '';
  writeHtml('faq', renderPage({
    lang,
    slug: 'faq',
    title: support.faqTitle,
    description: support.faqTitle,
    heroImage: site.pages.contact.hero,
    heroAlt: site.pages.contact.heroAlt[lang] || site.pages.contact.heroAlt.fr,
    heroTitle: support.faqTitle,
    heroSubtitle: dict.hero.subtitle,
    activeNav: 'contact',
    content: faqContent,
    noindex: renderedFaqItems.length === 0,
    jsonLd: renderedFaqItems.length ? {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: renderedFaqItems.map(item => ({
        '@type': 'Question',
        name: item.q[lang],
        acceptedAnswer: { '@type': 'Answer', text: item.a[lang] }
      }))
    } : null
  }), renderedFaqItems.length > 0);

  // ==========================================
  // 4. EVENTS PAGE (/events/)
  // ==========================================
  const eventsContent = `
    <!-- Floating Glass Album Chips Selector -->
    <nav id="album-chips-bar" class="album-chips-bar" aria-label="${dict.eventsPage.h1}">
      <div class="album-chips-wrapper">
        <div class="album-chips-scroll" id="album-chips-scroll">
          <!-- Icon-only button to return to all albums -->
          <button type="button" 
                  id="btn-back-albums" 
                  class="chip-all-albums glass glass--pill"
                  aria-label="${dict.eventsPage.backToAlbums}" 
                  title="${dict.eventsPage.backToAlbums}">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
              <path d="M4 4h4v4H4V4zm6 0h4v4h-4V4zm6 0h4v4h-4V4zM4 10h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4zM4 16h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4z"/>
            </svg>
          </button>

          <!-- Glass Album Chips List -->
          <div class="album-chips-list" id="album-chips-list" role="tablist">
            ${site.albums.map(a => {
              const name = a.name[lang] || a.name.fr;
              return `
              <button type="button" 
                      class="album-chip glass glass--pill"
                      data-album-slug="${a.slug}" 
                      role="tab" 
                      aria-selected="false" 
                      title="${name}">
                <img src="${a.cover}" alt="" class="chip-thumb" width="32" height="32" loading="lazy" decoding="async">
                <span class="chip-label">${name}</span>
              </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </nav>

    <section class="section" style="padding-top: 20px;">
      <div class="container">
        <!-- 4 Large Liquid Glass Floating Cards (Initial State) -->
        <div id="album-overview" class="album-overview">
          ${site.albums.map(a => `
            <div class="album-card glass glass--card" role="button" tabindex="0" data-album-slug="${a.slug}" aria-label="${a.name[lang] || a.name.fr}">
              <img src="${a.cover}" alt="${a.name[lang] || a.name.fr}" class="album-cover-img" loading="lazy" decoding="async" width="600" height="800">
              <div class="album-card-overlay" aria-hidden="true"></div>
              <div class="album-card-content">
                <span class="album-count">${dict.eventsPage.photosCount.replace('{count}', a.photos.length)}</span>
                <h2 class="album-card-title">${a.name[lang] || a.name.fr}</h2>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- ChromaGrid island root: albums overview (hidden until island mounts) -->
        <div id="events-chroma-overview" class="events-chroma-island" style="display:none;" role="region" aria-label="${dict.eventsPage.h1}"></div>

        <!-- Masonry Grid for Photos (Plain <img> markup for SEO / no-JS) -->
        <div id="masonry-container" class="masonry-grid columns-2 sm:columns-3 gap-4" style="display: none;" role="region" aria-label="Photos">
          ${site.albums.map(a => {
            const albumName = a.name[lang] || a.name.fr;
            return a.photos.map((p, idx) => {
              const photoAlt = (p.alt && (p.alt[lang] || p.alt.fr)) || albumName;
              return `
                <div class="masonry-item" data-album-slug="${a.slug}" data-photo-index="${idx}" role="button" tabindex="0" aria-label="${albumName} photo ${idx + 1}">
                  <img src="${p.src}" alt="${photoAlt}" loading="lazy" decoding="async" width="${p.width || 800}" height="${p.height || 600}">
                </div>
              `;
            }).join('');
          }).join('')}
        </div>

        <!-- ChromaGrid island root: photos view (hidden until island mounts) -->
        <div id="events-chroma-photos" class="events-chroma-island" style="display:none;" role="region" aria-label="Photos"></div>
      </div>
    </section>

    <!-- Native HTML5 Dialog Photo Viewer (Edge Image Viewer style) -->
    <dialog id="photo-viewer-dialog" class="photo-viewer-dialog" aria-modal="true">
      <div class="pv-inner" id="pv-inner">
        <button type="button" class="pv-btn-close glass glass--pill" id="pv-close" aria-label="${dict.eventsPage.close}" title="${dict.eventsPage.close}">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <button type="button" class="pv-btn-nav pv-btn-prev glass glass--pill" id="pv-prev" aria-label="${dict.eventsPage.prev}" title="${dict.eventsPage.prev}">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <div class="pv-img-container" id="pv-img-container">
          <div class="pv-spinner" id="pv-spinner" aria-hidden="true"></div>
          <img id="pv-img" class="pv-img" src="" alt="" width="1200" height="800" decoding="async">
        </div>
        <button type="button" class="pv-btn-nav pv-btn-next glass glass--pill" id="pv-next" aria-label="${dict.eventsPage.next}" title="${dict.eventsPage.next}">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>
    </dialog>

    <!-- Data script for clientside album switching -->
    <script id="albums-data-json" type="application/json">
      ${JSON.stringify(site.albums)}
    </script>
  `;

  writeHtml('galerie', renderPage({
    lang,
    slug: 'galerie',
    title: dict.seo.eventsTitle,
    description: dict.seo.eventsDesc,
    heroImage: site.pages.events.hero,
    heroAlt: site.pages.events.heroAlt[lang] || site.pages.events.heroAlt.fr,
    heroTitle: dict.eventsPage.h1,
    heroSubtitle: dict.eventsPage.subtitle,
    pageBackground: site.pages.events.pageBackground || 'full',
    activeNav: 'gallery',
    content: eventsContent
  }));

  // ==========================================
  // 5. CONTACT PAGE (/contact/)
  // ==========================================
  const contactContent = `<section class="section"><div class="container"><div class="contact-grid">
    <div class="contact-card contact-details">
      <h2 class="sec-title contact-title">${dict.contactPage.h1}</h2><p class="contact-subtitle">${dict.contactPage.subtitle}</p>
      <a class="btn-gold contact-whatsapp" href="https://wa.me/${site.business.whatsapp}" target="_blank" rel="noopener noreferrer">${support.whatsapp}</a>
      <div class="contact-item"><div class="contact-icon" aria-hidden="true">📍</div><div><p class="contact-label">${dict.contactPage.addressTitle}</p><p>${site.business.address}</p><a class="contact-map-link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(site.business.address)}" target="_blank" rel="noopener noreferrer">${support.openMaps}</a></div></div>
      <div class="contact-item"><div class="contact-icon" aria-hidden="true">📞</div><div><p class="contact-label">${dict.contactPage.phoneTitle}</p>${site.business.telephones.map(phone => `<p><a href="tel:${phone}">${phone}</a></p>`).join('')}</div></div>
      <div class="contact-item"><div class="contact-icon" aria-hidden="true">✉️</div><div><p class="contact-label">${dict.contactPage.emailTitle}</p>${site.business.emails.filter(email => !email.includes('TODO_CLIENT:')).map(email => `<p><a href="mailto:${email}">${email}</a></p>`).join('')}</div></div>
    </div>
    <div class="contact-card contact-quote">
      <h2 class="modal-title">${dict.quoteModal.title}</h2>
      <form id="contact-quote-form" data-lang="${lang}" data-whatsapp="${site.business.whatsapp}">
        <div class="form-group"><label class="form-label" for="c-name">${dict.quoteModal.fullName} *</label><input type="text" id="c-name" name="fullName" class="form-input" required autocomplete="name"></div>
        <div class="form-group"><label class="form-label" for="c-phone">${dict.quoteModal.phone} *</label><input type="tel" id="c-phone" name="phone" class="form-input" required autocomplete="tel"></div>
        <div class="form-group"><label class="form-label" for="c-event">${dict.quoteModal.eventType}</label><select id="c-event" name="eventType" class="form-select">${site.services.map(service => `<option value="${service.title[lang] || service.title.fr}">${service.title[lang] || service.title.fr}</option>`).join('')}<option value="${lang === 'fr' ? 'Autre événement' : lang === 'es' ? 'Otro evento' : 'Other event'}">${lang === 'fr' ? 'Autre événement' : lang === 'es' ? 'Otro evento' : 'Other event'}</option></select></div>
        <div class="form-group"><label class="form-label" for="c-guests">${dict.quoteModal.guests}</label><input type="text" id="c-guests" name="guests" class="form-input"></div>
        <div class="form-group"><label class="form-label" for="c-dates">${dict.quoteModal.dates}</label><input type="text" id="c-dates" name="dates" class="form-input"></div>
        <div class="form-group"><label class="form-label" for="c-notes">${dict.quoteModal.notes}</label><textarea id="c-notes" name="notes" class="form-textarea"></textarea></div>
        <button type="submit" class="btn-gold contact-submit">${dict.quoteModal.whatsappSubmit}</button>
      </form>
      ${legalStatus.confidentialite.published ? `<p class="quote-consent">${support.consentBefore}<a href="${urlFor(lang, 'confidentialite')}">${support.consentLink}</a>${support.consentAfter}</p>` : ''}
      <div class="contact-next-steps"><h3>${support.afterFormTitle}</h3><ul>${support.afterForm.map(step => `<li>${step}</li>`).join('')}</ul></div>
    </div>
  </div></div></section>`;

  writeHtml('contact', renderPage({
    lang,
    slug: 'contact',
    title: dict.seo.contactTitle,
    description: dict.seo.contactDesc,
    heroImage: site.pages.contact.hero,
    heroAlt: site.pages.contact.heroAlt[lang] || site.pages.contact.heroAlt.fr,
    heroTitle: dict.contactPage.h1,
    heroSubtitle: dict.hero.subtitle,
    activeNav: 'contact',
    content: contactContent
  }));

  Object.entries(legal).forEach(([legalSlug, page]) => {
    const status = legalStatus[legalSlug];
    const labels = page.labels?.[lang] || {};
    const fieldRows = status.published
      ? page.requiredFields.map(field => {
        const value = page.fields[field];
        const displayValue = Array.isArray(value) ? value.map(item => `<a href="mailto:${item}">${item}</a>`).join('<br>') : escapeAttribute(value);
        return `<div><dt>${labels[field] || field}</dt><dd>${displayValue}</dd></div>`;
      }).join('')
      : '';
    const legalText = status.published ? page.publishedContent?.[lang] || '' : page.content[lang];
    const legalContent = `<section class="section legal-section"><div class="container container-narrow">${legalText ? `<p class="legal-status">${legalText}</p>` : ''}${fieldRows ? `<dl class="legal-fields">${fieldRows}</dl>` : ''}</div></section>`;
    writeHtml(legalSlug, renderPage({
      lang,
      slug: legalSlug,
      title: page.title[lang],
      description: page.description[lang],
      heroImage: '',
      heroAlt: page.title[lang],
      heroTitle: page.title[lang],
      activeNav: 'contact',
      content: legalContent,
      noindex: !status.published
    }), false);
  });

  // ==========================================
  // 6. 6 PROPERTY PAGES (/villas/<slug>/)
  // ==========================================
  site.properties.forEach(prop => {
    const villa = villas.find(item => item.slug === prop.slug);
    const showVillaDemo = Boolean(site.showDemoContent && villa?.demo);
    const villaImage = getImageInfo(prop.image);
    const nameParts = prop.name.split(/\s+/);
    const emphasizedName = nameParts.pop();
    const idealServices = (villa.idealFor?.[lang] || []).map(serviceSlug => site.services.find(service => service.slug === serviceSlug)).filter(Boolean);
    const otherProperties = site.properties.filter(item => item.slug !== prop.slug).map(item => ({ item, details: villas.find(entry => entry.slug === item.slug) }))
      .map(entry => ({ ...entry, score: entry.details?.idealFor?.[lang]?.filter(slug => villa.idealFor?.[lang]?.includes(slug)).length || 0 }))
      .sort((a, b) => b.score - a.score).slice(0, 2);
    const productDescription = villa.description?.[lang] || '';
    const highlightIcons = [
      '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="M5 3v4m-2-2h4m12 9v5m-2.5-2.5h5"/>',
      '<path d="M11 20A8 8 0 0 1 3 12c0-5 4-8 18-9-1 14-4 17-10 17Z"/><path d="M9 15c2-2 5-5 9-8"/>',
      '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'
    ];
    const villaHeroContent = `
      <div class="villa-hero-layout">
        <figure class="villa-hero-photo-frame">
          <img src="${villaImage.src}"${villaImage.srcset ? ` srcset="${villaImage.srcset}" sizes="${villaImage.sizes}"` : ''} alt="${prop.name}" width="${villaImage.width}" height="${villaImage.height}" fetchpriority="high" decoding="async">
        </figure>
        <div class="villa-hero-copy">
          ${villa.type?.[lang] ? `<p class="villa-type">${villa.type[lang]}</p>` : ''}
          <h1 class="villa-hero-title">${nameParts.join(' ')} <em>${emphasizedName}</em></h1>
          ${villa.tagline?.[lang] ? `<p class="villa-tagline">${villa.tagline[lang]}</p>` : ''}
          ${villa.roomsRange?.[lang] ? `<p class="villa-capacity">${villa.roomsRange[lang]}</p>` : ''}
          <div class="villa-hero-actions">
            <button type="button" class="btn-gold js-open-quote" data-villa-slug="${prop.slug}" data-villa-name="${escapeAttribute(prop.name)}">${dict.hero.cta}</button>
            <a class="btn-ghost villa-whatsapp" href="https://wa.me/${site.business.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </div>
      </div>`;
    const villaDemoBlocks = showVillaDemo ? `
      <section class="section section--forest villa-spaces-section">
        <div class="container">
          <div class="sec-header" data-label="${demo.villaPage.spaces[lang]}">
            <h2 class="sec-title">${demo.villaPage.spaces[lang]}</h2>
            <div class="sec-divider" aria-hidden="true"></div>
          </div>
          <div class="villa-space-grid">
            ${villa.spaces.filter(space => space.demo).map(space => `<article class="villa-space-card"><h3>${space.name[lang]}</h3><dl><div><dt>${demo.villaPage.seated[lang]}</dt><dd>${space.seated}</dd></div><div><dt>${demo.villaPage.cocktail[lang]}</dt><dd>${space.cocktail}</dd></div></dl></article>`).join('')}
          </div>
        </div>
      </section>
      <section class="section section--sand villa-practical-section">
        <div class="container">
          <div class="sec-header" data-label="${demo.villaPage.practical[lang]}">
            <h2 class="sec-title">${demo.villaPage.practical[lang]}</h2>
            <div class="sec-divider" aria-hidden="true"></div>
          </div>
          <dl class="villa-practical-grid">
            <div><dt>${demo.villaPage.airport[lang]}</dt><dd>${villa.practical.airportMinutes} ${demo.villaPage.minutes[lang]}</dd></div>
            <div><dt>${demo.villaPage.checkIn[lang]}</dt><dd>${villa.practical.checkIn}</dd></div>
            <div><dt>${demo.villaPage.checkOut[lang]}</dt><dd>${villa.practical.checkOut}</dd></div>
            <div><dt>${demo.villaPage.parking[lang]}</dt><dd>${villa.practical.parking[lang]}</dd></div>
            <div><dt>${demo.villaPage.wifi[lang]}</dt><dd>${villa.practical.wifi[lang]}</dd></div>
          </dl>
        </div>
      </section>
      <section class="section section--forest villa-gallery-section" data-villa-gallery>
        <div class="container">
          <div class="sec-header" data-label="${demo.villaPage.gallery[lang]}">
            <h2 class="sec-title">${demo.villaPage.gallery[lang]}</h2>
            <div class="sec-divider" aria-hidden="true"></div>
          </div>
          <div class="villa-gallery-grid">
            ${villa.gallery.tiles.filter(tile => tile.demo).map(tile => `<button class="villa-gallery-tile" type="button" data-gallery-open data-src="${prop.image}" data-alt="${prop.name}" aria-label="${demo.villaPage.gallery[lang]} — ${prop.name}"><img src="${villaImage.src}" alt="${prop.name}" width="${villaImage.width}" height="${villaImage.height}" loading="lazy" decoding="async" style="object-position:${tile.position} center;transform:scale(${tile.scale})"></button>`).join('')}
          </div>
          <dialog class="villa-gallery-dialog" aria-label="${demo.villaPage.gallery[lang]}">
            <form method="dialog"><button class="villa-gallery-close" aria-label="${dict.nav.close}">×</button></form>
            <img src="${villaImage.src}" alt="${prop.name}" width="${villaImage.width}" height="${villaImage.height}">
          </dialog>
        </div>
      </section>
      <section class="section section--sand villa-video-section">
        <div class="container">
          <div class="sec-header" data-label="${demo.villaPage.video[lang]}">
            <h2 class="sec-title">${demo.villaPage.video[lang]}</h2>
            <div class="sec-divider" aria-hidden="true"></div>
          </div>
          <figure class="villa-video-poster">
            <img src="${villaImage.src}" alt="${prop.name}" width="${villaImage.width}" height="${villaImage.height}" loading="lazy" decoding="async">
            <span class="villa-video-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m8 5 12 7-12 7z"/></svg></span>
            <figcaption>${demo.villaPage.videoCaption[lang]}</figcaption>
          </figure>
        </div>
      </section>
      <section class="section section--forest villa-access-section">
        <div class="container villa-access-content">
          <div class="sec-header" data-label="${demo.villaPage.access[lang]}">
            <h2 class="sec-title">${demo.villaPage.access[lang]}</h2>
            <div class="sec-divider" aria-hidden="true"></div>
          </div>
          <p>${site.business.address}</p>
          <p>${demo.villaPage.airport[lang]} : ${villa.practical.airportMinutes} ${demo.villaPage.minutes[lang]}</p>
          <a class="btn-ghost villa-map-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.business.address)}" target="_blank" rel="noopener noreferrer">${demo.villaPage.map[lang]}</a>
        </div>
      </section>
      <section class="section section--sand villa-brochure-link-section">
        <div class="container villa-brochure-link-wrap"><a class="btn-gold" href="${urlFor(lang, 'brochure')}">${demo.villaPage.downloadBrochure[lang]}</a></div>
      </section>
    ` : '';
    const relatedVillaBlocks = showVillaDemo ? `
      <section class="section section--forest villa-highlights-section">
        <div class="container">
          <div class="sec-header sec-header--plain"><h2 class="sec-title">${dict.villaPage.highlights}</h2><div class="sec-divider" aria-hidden="true"></div></div>
          <div class="villa-highlight-grid">
            ${villa.highlights.map((highlight, index) => `<article class="villa-highlight-card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${highlightIcons[index]}</svg><p>${highlight[lang]}</p></article>`).join('')}
          </div>
        </div>
      </section>
      <section class="section section--sand villa-ideal-section">
        <div class="container">
          <div class="sec-header sec-header--plain"><h2 class="sec-title">${dict.villaPage.idealFor}</h2><div class="sec-divider" aria-hidden="true"></div></div>
          <ul class="villa-ideal-list">${idealServices.map(service => `<li><a href="${urlFor(lang, 'nos-services/' + service.slug)}">${service.title[lang]}</a></li>`).join('')}</ul>
        </div>
      </section>
      <section class="section section--deep villa-cta-section"><div class="container villa-cta-actions"><button type="button" class="btn-gold js-open-quote">${dict.hero.cta}</button><a href="tel:${site.business.telephones[0]}" class="btn-ghost villa-phone">${dict.nav.call} : ${site.business.telephones[0]}</a></div></section>
      <section class="section section--sand villa-other-properties">
        <div class="container">
          <div class="sec-header sec-header--plain"><h2 class="sec-title">${dict.villaPage.otherProperties}</h2><div class="sec-divider" aria-hidden="true"></div></div>
          <div class="villa-other-grid">
            ${otherProperties.map(item => {
              const details = villas.find(v => v.slug === item.slug);
              const image = getImageInfo(item.image);
              return `<a class="villa-other-card" href="${urlFor(lang, 'villas/' + item.slug)}"><img src="${image.src}"${image.srcset ? ` srcset="${image.srcset}" sizes="${image.sizes}"` : ''} alt="${item.name}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async"><span class="villa-other-copy"><strong>${item.name}</strong><small>${details.type[lang]}</small></span></a>`;
            }).join('')}
          </div>
        </div>
      </section>
    ` : '';
    const villaPrice = villa.priceFrom?.amount != null
      ? `${villa.priceFrom.amount} ${villa.priceFrom.currency || ''} ${villa.priceFrom.note?.[lang] || ''}`.trim()
      : '';
    const villaFacts = [
      villa.roomsRange?.[lang] ? `<div><dt>${dict.villaPage.rooms}</dt><dd>${villa.roomsRange[lang]}</dd></div>` : '',
      villa.capacity?.seated != null ? `<div><dt>${dict.villaPage.seated}</dt><dd>${villa.capacity.seated}</dd></div>` : '',
      villa.capacity?.cocktail != null ? `<div><dt>${dict.villaPage.cocktail}</dt><dd>${villa.capacity.cocktail}</dd></div>` : '',
      idealServices.length ? `<div><dt>${dict.villaPage.bestFor}</dt><dd>${idealServices.map(service => service.title[lang]).join(', ')}</dd></div>` : '',
      villaPrice ? `<div><dt>${dict.villaPage.fromPrice}</dt><dd>${villaPrice}</dd></div>` : ''
    ].filter(Boolean);
    const realSpaces = (villa.spaces || []).filter(space => !space.demo);
    const galleryTiles = villa.gallery?.tiles || [];
    const locationFacts = [
      villa.distance?.airportMinutes != null ? `<p>${demo.villaPage.airport[lang]} : ${villa.distance.airportMinutes} ${demo.villaPage.minutes[lang]}</p>` : '',
      villa.distance?.medinaMinutes != null ? `<p>${demo.villaPage.medina[lang]} : ${villa.distance.medinaMinutes} ${demo.villaPage.minutes[lang]}</p>` : '',
      villa.mapUrl ? `<a class="btn-ghost villa-map-link" href="${escapeAttribute(villa.mapUrl)}" target="_blank" rel="noopener noreferrer">${demo.villaPage.map[lang]}</a>` : ''
    ].filter(Boolean);
    const villaFactsAndContent = `
      ${villaFacts.length ? `<section class="section section--forest villa-facts-section"><div class="container"><dl class="villa-facts-grid">${villaFacts.join('')}</dl></div></section>` : ''}
      ${productDescription || villa.highlights?.length ? `<section class="section section--sand villa-description-section"><div class="container villa-content-narrow"><div class="sec-header" data-label="${dict.villaPage.property}"><h2 class="sec-title">${prop.name}</h2><div class="sec-divider" aria-hidden="true"></div></div>${productDescription ? `<p class="villa-description">${productDescription}</p>` : ''}${villa.highlights?.length ? `<section class="villa-highlights-section"><h3>${dict.villaPage.highlights}</h3><div class="villa-highlight-grid">${villa.highlights.map((highlight, index) => `<article class="villa-highlight-card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${highlightIcons[index] || highlightIcons[0]}</svg><p>${highlight[lang]}</p></article>`).join('')}</div></section>` : ''}</div></section>` : ''}
      ${villa.included?.length ? `<section class="section section--forest villa-included-section"><div class="container"><div class="sec-header"><h2 class="sec-title">${dict.villaPage.included}</h2><div class="sec-divider" aria-hidden="true"></div></div><ul class="villa-included-list">${villa.included.map(item => `<li>${item[lang]}</li>`).join('')}</ul></div></section>` : ''}
      ${realSpaces.length ? `<section class="section section--sand villa-spaces-section"><div class="container"><div class="sec-header"><h2 class="sec-title">${demo.villaPage.spaces[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div><div class="villa-space-grid">${realSpaces.map(space => `<article class="villa-space-card"><h3>${space.name[lang]}</h3><dl><div><dt>${demo.villaPage.seated[lang]}</dt><dd>${space.seated}</dd></div><div><dt>${demo.villaPage.cocktail[lang]}</dt><dd>${space.cocktail}</dd></div></dl></article>`).join('')}</div></div></section>` : ''}
      ${galleryTiles.length ? `<section class="section section--forest villa-gallery-section" data-villa-gallery><div class="container"><div class="sec-header"><h2 class="sec-title">${demo.villaPage.gallery[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div><div class="villa-gallery-grid">${galleryTiles.map(tile => `<button class="villa-gallery-tile" type="button" data-gallery-open data-src="${villaImage.src}" data-alt="${escapeAttribute(prop.name)}" aria-label="${escapeAttribute(`${demo.villaPage.gallery[lang]} — ${prop.name}`)}"><img src="${villaImage.src}" alt="${escapeAttribute(prop.name)}" width="${villaImage.width}" height="${villaImage.height}" loading="lazy" decoding="async" style="object-position:${tile.position} center;transform:scale(${tile.scale})"></button>`).join('')}</div><dialog class="villa-gallery-dialog" aria-label="${demo.villaPage.gallery[lang]}"><form method="dialog"><button class="villa-gallery-close" aria-label="${dict.nav.close}">×</button></form><img src="${villaImage.src}" alt="${escapeAttribute(prop.name)}" width="${villaImage.width}" height="${villaImage.height}" loading="lazy"></dialog></div></section>` : ''}
      ${villa.distance?.airportMinutes != null || villa.distance?.medinaMinutes != null || villa.mapUrl ? `<section class="section section--sand villa-access-section"><div class="container villa-access-content"><div class="sec-header"><h2 class="sec-title">${demo.villaPage.access[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>${locationFacts.join('')}</div></section>` : ''}
      <section class="section section--sand villa-other-properties"><div class="container"><div class="sec-header"><h2 class="sec-title">${dict.villaPage.otherProperties}</h2><div class="sec-divider" aria-hidden="true"></div></div><div class="villa-other-grid">${otherProperties.map(({ item, details }) => { const image = getImageInfo(item.image); return `<a class="villa-other-card" href="${urlFor(lang, `villas/${item.slug}`)}"><img src="${image.src}"${image.srcset ? ` srcset="${image.srcset}" sizes="${image.sizes}"` : ''} alt="${escapeAttribute(item.name)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async"><span class="villa-other-copy"><strong>${item.name}</strong><small>${details?.type?.[lang] || ''}</small></span></a>`; }).join('')}</div></div></section>
      <section class="section section--deep villa-cta-section"><div class="container villa-cta-actions"><button type="button" class="btn-gold js-open-quote" data-villa-slug="${prop.slug}" data-villa-name="${escapeAttribute(prop.name)}">${dict.villaPage.closingQuote}</button></div></section>
    `;
    const propContent = `
      ${villaFactsAndContent}
    `;

    writeHtml(`villas/${prop.slug}`, renderPage({
      lang,
      slug: `villas/${prop.slug}`,
      title: `${prop.name} | Marrakech Séminaire`,
      description: `${prop.name} à Marrakech. ${prop.capacity}. Contactez-nous pour préparer votre séjour.`,
      heroImage: prop.image,
      heroAlt: prop.name,
      heroTitle: prop.name,
      heroSubtitle: prop.capacity,
      activeNav: 'villas',
      heroContentHtml: villaHeroContent,
      content: propContent,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'EventVenue',
        name: prop.name,
        description: productDescription || villa.tagline?.[lang],
        image: `https://marrakechseminairesmaisondhotes.com${villaImage.src}`,
        url: `https://marrakechseminairesmaisondhotes.com${urlFor(lang, `villas/${prop.slug}`)}`,
        ...(villa.mapUrl ? { hasMap: villa.mapUrl } : {})
      }
    }));
  });

  const brochurePdfHref = `/brochure/${lang}.pdf`;
  const brochureContent = `<section class="section brochure-download-section"><div class="container container-narrow brochure-download-card"><h2>${support.brochureTitle}</h2><p>${support.brochureIntro}</p><div class="brochure-download-actions"><a class="btn-gold" href="${brochurePdfHref}" download>${support.downloadPdf}</a><button type="button" class="btn-ghost js-open-quote">${dict.nav.quoteBtn}</button></div></div></section>`;
  writeHtml('brochure', renderPage({
    lang,
    slug: 'brochure',
    title: `${site.business.name} | Brochure`,
    description: support.brochureIntro,
    heroImage: '',
    heroAlt: site.business.name,
    heroTitle: support.brochureTitle,
    activeNav: 'contact',
    content: brochureContent,
    noindex: true,
    bodyClass: 'page-brochure'
  }), false);
});

// --------------------------------------------------------------------------
// Permanent redirects for the previous URL structure (all locales).
const legacyRoutePairs = [
  ...site.properties.map(property => [`product/${property.slug}`, `villas/${property.slug}`]),
  ['events', 'galerie'], ['about-us', 'a-propos'],
  ...['de-5-a-10-chambres', 'de-10-a-20-chambres', 'de-20-a-40-chambres', 'de-40-a-60-chambres'].map(slug => [slug, 'villas']),
  ...['seminaires', 'team-building', 'lancements-de-produit', 'stages-de-yoga'].map(slug => [`nos-services/${slug}`, 'seminaires']),
  ...['mariages', 'anniversaires', 'fetes-de-famille', 'soirees-et-animations'].map(slug => [`nos-services/${slug}`, 'mariages-evenements'])
];
const redirectsContent = legacyRoutePairs.flatMap(([source, destination]) => languages.map(language => {
  const prefix = language === 'fr' ? '' : `/${language}`;
  return `${prefix}/${source}/ ${prefix}/${destination}/ 301`;
})).join('\n');
safeWriteFileSync(path.join(distDir, '_redirects'), `${redirectsContent}\n`);

// --------------------------------------------------------------------------
// Generate sitemap.xml
// --------------------------------------------------------------------------
const baseUrl = 'https://marrakechseminairesmaisondhotes.com';
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Array.from(sitemapSlugs).map(slug => {
  const frUrl = `${baseUrl}${urlFor('fr', slug)}`;
  const enUrl = `${baseUrl}${urlFor('en', slug)}`;
  const esUrl = `${baseUrl}${urlFor('es', slug)}`;
  return `  <url>
    <loc>${frUrl}</loc>
    <xhtml:link rel="alternate" hreflang="fr" href="${frUrl}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${esUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${frUrl}"/>
    <changefreq>weekly</changefreq>
    <priority>${slug === '' ? '1.0' : '0.8'}</priority>
  </url>
  <url>
    <loc>${enUrl}</loc>
    <xhtml:link rel="alternate" hreflang="fr" href="${frUrl}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${esUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${frUrl}"/>
    <changefreq>weekly</changefreq>
    <priority>${slug === '' ? '0.9' : '0.7'}</priority>
  </url>
  <url>
    <loc>${esUrl}</loc>
    <xhtml:link rel="alternate" hreflang="fr" href="${frUrl}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${esUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${frUrl}"/>
    <changefreq>weekly</changefreq>
    <priority>${slug === '' ? '0.9' : '0.7'}</priority>
  </url>`;
}).join('\n')}
</urlset>`;
safeWriteFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml);

// --------------------------------------------------------------------------
// robots.txt with Sitemap & Allow
// --------------------------------------------------------------------------
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
safeWriteFileSync(path.join(distDir, 'robots.txt'), robotsTxt);

console.log('Static site build complete! Output written to dist/');
}
