export function generatePages({ fs, path, distDir, site, villas, demo, servicesData, i18n, getImageInfo, inlineIcon, escapeAttribute, shortServiceIntro, urlFor, renderPage, safeWriteFileSync }) {
// Build All Pages for FR, EN, ES
// --------------------------------------------------------------------------
const languages = ['fr', 'en', 'es'];
const sitemapSlugs = new Set();

languages.forEach(lang => {
  const dict = i18n[lang];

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
          ${site.showDemoContent && demo.homeMetrics.demo ? demo.homeMetrics.items.filter(item => item.demo).map(item => `<div class="home-metric"><strong>${item.value}</strong><span>${item.label[lang]}</span></div>`).join('') : ''}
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
          ${[1, 2, 3, 4].map(index => `<div class="service-card is-placeholder"><h3 class="service-placeholder-title">${dict.intro[`pPlaceholder${index}Title`]}</h3><p class="service-card-text">${dict.intro.pPlaceholderText}</p></div>`).join('')}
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
          <a href="${urlFor(lang, 'product/' + prop.slug)}" class="property-card villa-card" data-villa-card data-index="${index}" aria-label="${prop.name}">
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
    </section>

    <section class="section section--forest demo-home-section" aria-labelledby="testimonials-title">
      <div class="container">
        <div class="sec-header"><span class="section-label">${homeExtra.testimonialsTitle[lang]}</span><h2 id="testimonials-title" class="sec-title">${homeExtra.testimonialsTitle[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
        <div class="demo-card-grid demo-card-grid--three">${homeExtra.testimonials.filter(item => item.demo !== false).map(item => `<article class="qwen-line-card testimonial-card"><h3>${item.name}</h3><p class="testimonial-role">${item.role[lang]}</p><blockquote>${item.quote[lang]}</blockquote>${site.showDemoNotice ? `<small>${lang === 'fr' ? 'Témoignage de démonstration' : lang === 'es' ? 'Testimonio de demostración' : 'Demonstration testimonial'}</small>` : ''}</article>`).join('')}</div>
      </div>
    </section>

    <section class="section section--sand demo-home-section" aria-labelledby="home-events-strip-title">
      <div class="container">
        <div class="sec-header"><span class="section-label">${homeExtra.eventsTitle[lang]}</span><h2 id="home-events-strip-title" class="sec-title">${homeExtra.eventsTitle[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
        <div class="home-event-strip">${homeEventPhotos.map(photo => { const info = getImageInfo(photo.src); return `<a href="${urlFor(lang, 'events')}" aria-label="${photo.alt[lang] || photo.alt.fr}"><img src="${info.src}"${info.srcset ? ` srcset="${info.srcset}" sizes="(max-width:700px) 45vw, 16vw"` : ''} alt="${photo.alt[lang] || photo.alt.fr}" width="${info.width}" height="${info.height}" loading="lazy" decoding="async"></a>`; }).join('')}</div>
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
          <a href="${urlFor(lang, 'events')}" class="btn-gold">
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

  // ==========================================
  // 2. ABOUT US PAGE (/about-us/)
  // ==========================================
  const aboutContent = `
    <section class="section">
      <div class="container-narrow">
        <div class="about-prose">
          <p>${dict.about.p1}</p>
          <p>${dict.about.p2}</p>
          <p>${dict.about.p3}</p>
          <p>${dict.about.p4}</p>
          <p>${dict.about.p5}</p>
          <p style="color: var(--gold); font-weight: 600;">${dict.about.p6}</p>

          <div style="margin-top: 40px; display: flex; gap: 16px; flex-wrap: wrap;">
            <button type="button" class="btn-gold js-open-quote">${dict.nav.quoteBtn}</button>
            <a href="tel:+212619918223" class="btn-ghost glass glass--pill">${dict.nav.call} : +212 619 918 223</a>
          </div>
        </div>
      </div>
    </section>
  `;

  writeHtml('about-us', renderPage({
    lang,
    slug: 'about-us',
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
  Object.keys(servicesData).forEach(k => {
    const svc = servicesData[k];
    const svcSlug = 'nos-services/' + svc.slug;
    const svcTitle = svc.title[lang] || svc.title.fr;
    const svcIntro = svc.intro[lang] || svc.intro.fr;
    const details = dict.serviceDetail;

    const photosList = svc.photos && svc.photos.length > 0 ? svc.photos : [];
    const showPlaceholders = site.showPhotoPlaceholders !== false && photosList.length === 0;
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

          <!-- 6. Row of Photo Placeholders or Real Photos -->
          <div class="service-photos-section">
            ${photosList.length > 0 ? `
              <div class="service-photos-grid">
                ${photosList.map((p, pIdx) => `
                  <div class="service-overview-img-wrap" style="border-radius: var(--radius-md);">
                    <img src="${p.src}" alt="${p.alt || svcTitle}" loading="lazy" decoding="async" width="600" height="450">
                  </div>
                `).join('')}
              </div>
            ` : (showPlaceholders ? `
              <div class="service-photos-grid">
                ${[1, 2, 3, 4].map(idx => `
                  <div class="service-photo-placeholder" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                    <span class="service-photo-placeholder-label">${details.photoPlaceholderLabel}</span>
                  </div>
                `).join('')}
              </div>
              <p class="service-photo-notice">${details.photoPlaceholderNotice}</p>
            ` : '')}
          </div>

          <!-- 7. Closing line + CTA Button -->
          <div class="service-closing-box">
            <p class="service-closing-text">${details.closingCta}</p>
            <button type="button" class="btn-clay js-open-quote" data-service="${svc.slug}">
              ${dict.nav.quoteBtn}
            </button>
          </div>
        </div>
      </div>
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
      activeNav: 'services',
      content: servicePageContent
    }));
  });

  const faqSeo = {
    fr: ['Questions fréquentes | Marrakech Séminaire', 'Informations pratiques sur l’organisation d’événements et l’accès à Marrakech Séminaire.'],
    en: ['Frequently asked questions | Marrakech Séminaire', 'Practical information about events and getting to Marrakech Séminaire in Marrakech.'],
    es: ['Preguntas frecuentes | Marrakech Séminaire', 'Información práctica sobre eventos y cómo llegar a Marrakech Séminaire en Marrakech.']
  }[lang];
  const faqContent = `
    <section class="section section--sand faq-section">
      <div class="container container-narrow">
        <div class="sec-header"><span class="section-label">${demo.faq.title[lang]}</span><h2 class="sec-title">${demo.faq.title[lang]}</h2><div class="sec-divider" aria-hidden="true"></div></div>
        ${site.showDemoContent && demo.faq.demo ? `<div class="faq-list">${demo.faq.items.map(item => `<details class="faq-item"><summary>${item.q[lang]}</summary><p>${item.a[lang]}</p></details>`).join('')}</div>` : `<p>${lang === 'fr' ? 'Contactez-nous pour toute question sur votre événement à Marrakech.' : lang === 'es' ? 'Contáctenos si tiene preguntas sobre su evento en Marrakech.' : 'Contact us with any questions about your event in Marrakech.'}</p>`}
      </div>
    </section>`;
  writeHtml('faq', renderPage({
    lang,
    slug: 'faq',
    title: faqSeo[0],
    description: faqSeo[1],
    heroImage: site.pages.contact.hero,
    heroAlt: site.pages.contact.heroAlt[lang] || site.pages.contact.heroAlt.fr,
    heroTitle: demo.faq.title[lang],
    heroSubtitle: dict.hero.subtitle,
    activeNav: 'contact',
    content: faqContent
  }));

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

  writeHtml('events', renderPage({
    lang,
    slug: 'events',
    title: dict.seo.eventsTitle,
    description: dict.seo.eventsDesc,
    heroImage: site.pages.events.hero,
    heroAlt: site.pages.events.heroAlt[lang] || site.pages.events.heroAlt.fr,
    heroTitle: dict.eventsPage.h1,
    heroSubtitle: dict.eventsPage.subtitle,
    pageBackground: site.pages.events.pageBackground || 'full',
    activeNav: 'events',
    content: eventsContent
  }));

  // ==========================================
  // 5. CONTACT PAGE (/contact/)
  // ==========================================
  const contactContent = `
    <section class="section">
      <div class="container">
        <div class="contact-grid">
          <!-- Contact Info -->
          <div class="contact-card">
            <h2 class="sec-title" style="text-align: left; font-size: 2rem; margin-bottom: 24px;">
              ${dict.contactPage.h1}
            </h2>
            <p style="color: var(--text-secondary); margin-bottom: 32px;">${dict.contactPage.subtitle}</p>

            <div class="contact-item">
              <div class="contact-icon" aria-hidden="true">📍</div>
              <div>
                <p class="contact-label">${dict.contactPage.addressTitle}</p>
                <p style="color: var(--text-white);">${site.business.address}</p>
              </div>
            </div>

            <div class="contact-item">
              <div class="contact-icon" aria-hidden="true">📞</div>
              <div>
                <p class="contact-label">${dict.contactPage.phoneTitle}</p>
                <p><a href="tel:+212619918223" style="color: var(--gold); font-weight: 600;">+(212) 619 918 223</a></p>
                <p><a href="tel:+212669719938" style="color: var(--text-secondary);">+(212) 669 719 938</a></p>
              </div>
            </div>

            <div class="contact-item">
              <div class="contact-icon" aria-hidden="true">✉️</div>
              <div>
                <p class="contact-label">${dict.contactPage.emailTitle}</p>
                <p><a href="mailto:${site.business.emails[0]}" style="color: var(--text-secondary);">${site.business.emails[0]}</a></p>
                <p><a href="mailto:${site.business.emails[1]}" style="color: var(--text-secondary);">${site.business.emails[1]}</a></p>
              </div>
            </div>

            <div class="contact-item">
              <div class="contact-icon" aria-hidden="true">⏱️</div>
              <div>
                <p class="contact-label">${dict.contactPage.hoursTitle}</p>
                <p style="color: var(--text-secondary);">${dict.contactPage.hoursText}</p>
              </div>
            </div>
          </div>

          <!-- Direct Form -->
          <div class="contact-card">
            <h3 class="modal-title" style="margin-bottom: 20px;">${dict.quoteModal.title}</h3>
            <form action="https://wa.me/212619918223" method="get" target="_blank" rel="noopener noreferrer">
              <div class="form-group">
                <label class="form-label" for="c-name">${dict.quoteModal.fullName} *</label>
                <input type="text" id="c-name" name="name" class="form-input" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="c-phone">${dict.quoteModal.phone} *</label>
                <input type="tel" id="c-phone" name="phone" class="form-input" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="c-notes">${dict.quoteModal.notes}</label>
                <textarea id="c-notes" name="notes" class="form-textarea"></textarea>
              </div>
              <button type="submit" class="btn-gold" style="width: 100%;">
                ${dict.quoteModal.whatsappSubmit}
              </button>
              ${site.showDemoNotice && demo.responseNotice.demo ? `<p class="demo-response-notice">${demo.responseNotice.text[lang]}</p>` : ''}
            </form>
          </div>
        </div>
      </div>
    </section>
  `;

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

  // ==========================================
  // 6. ROOM-SIZE CATEGORIES (4 Pages)
  // ==========================================
  site.categories.forEach(cat => {
    const matchingProps = site.properties.filter(p => p.categorySlug === cat.slug);
    const catSeoKey = cat.slug === 'de-5-a-10-chambres' ? 'cat5_10'
      : cat.slug === 'de-10-a-20-chambres' ? 'cat10_20'
      : cat.slug === 'de-20-a-40-chambres' ? 'cat20_40'
      : 'cat40_60';

    const catContent = `
      <section class="section">
        <div class="container">
          <div class="sec-header">
            <h2 class="sec-title">${cat.title}</h2>
            <div class="sec-divider" aria-hidden="true"></div>
            <p class="sec-intro">${dict.intro.p1}</p>
          </div>

          <div class="properties-grid">
            ${matchingProps.map(prop => `
              <article class="property-card">
                <div class="property-img-wrap">
                  <img src="${prop.image}" alt="${prop.alt[lang] || prop.alt.fr}" loading="lazy" decoding="async" width="1200" height="525">
                </div>
                <div class="property-body">
                  <div>
                    <h3 class="property-title">${prop.name}</h3>
                    <p style="color: var(--text-secondary); font-size: 13.5px; margin-top: 4px;">${prop.capacity}</p>
                  </div>
                  <div class="property-actions">
                    <a href="${urlFor(lang, 'product/' + prop.slug)}" class="btn-ghost glass glass--pill btn-sm">${prop.name}</a>
                    <button type="button" class="btn-gold btn-sm js-open-quote">${dict.nav.quoteBtn}</button>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      </section>
    `;

    writeHtml(cat.slug, renderPage({
      lang,
      slug: cat.slug,
      title: dict.seo[`${catSeoKey}Title`],
      description: dict.seo[`${catSeoKey}Desc`],
      heroImage: cat.image,
      heroAlt: `${cat.title} - Marrakech Séminaire`,
      heroTitle: cat.title,
      heroSubtitle: dict.hero.subtitle,
      activeNav: 'home',
      content: catContent
    }));
  });

  // ==========================================
  // 7. 6 PROPERTY PAGES (/product/<slug>/)
  // ==========================================
  site.properties.forEach(prop => {
    const villa = villas.find(item => item.slug === prop.slug);
    const showVillaDemo = Boolean(site.showDemoContent && villa.demo);
    const villaImage = getImageInfo(prop.image);
    const nameParts = prop.name.split(/\s+/);
    const emphasizedName = nameParts.pop();
    const idealServices = villa.idealFor[lang].map(serviceSlug => site.services.find(service => service.slug === serviceSlug)).filter(Boolean);
    const otherProperties = site.properties.filter(item => item.slug !== prop.slug);
    const productDescription = showVillaDemo ? villa.description[lang] : `${prop.capacity} — ${dict.intro.p1}`;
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
          ${showVillaDemo ? `<p class="villa-type">${villa.type[lang]}</p>` : ''}
          <h1 class="villa-hero-title">${nameParts.join(' ')} <em>${emphasizedName}</em></h1>
          ${showVillaDemo ? `<p class="villa-tagline">${villa.tagline[lang]}</p>` : ''}
          <p class="villa-capacity">${prop.capacity}</p>
          <div class="villa-hero-actions">
            <button type="button" class="btn-gold js-open-quote">${dict.hero.cta}</button>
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
              return `<a class="villa-other-card" href="${urlFor(lang, 'product/' + item.slug)}"><img src="${image.src}"${image.srcset ? ` srcset="${image.srcset}" sizes="${image.sizes}"` : ''} alt="${item.name}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async"><span class="villa-other-copy"><strong>${item.name}</strong><small>${details.type[lang]}</small></span></a>`;
            }).join('')}
          </div>
        </div>
      </section>
    ` : '';
    const propContent = `
      <section class="section section--sand villa-description-section">
        <div class="container villa-content-narrow">
          <div class="sec-header" data-label="${dict.villaPage.property}">
            <h2 class="sec-title">${prop.name}</h2>
            <div class="sec-divider" aria-hidden="true"></div>
          </div>
          <p class="villa-description">${productDescription}</p>
        </div>
      </section>
      ${villaDemoBlocks}
      ${relatedVillaBlocks}
    `;

    writeHtml(`product/${prop.slug}`, renderPage({
      lang,
      slug: `product/${prop.slug}`,
      title: `${prop.name} | Marrakech Séminaire`,
      description: `${prop.name} à Marrakech. ${prop.capacity}. Contactez-nous pour préparer votre séjour.`,
      heroImage: prop.image,
      heroAlt: prop.name,
      heroTitle: prop.name,
      heroSubtitle: prop.capacity,
      activeNav: 'home',
      heroContentHtml: villaHeroContent,
      content: propContent
    }));
  });

  const brochureContent = `
    <section class="brochure-page">
      <header class="brochure-heading">
        <img src="/img/logo-marrakech-seminaire.png" alt="${site.business.name}" width="160" height="160">
        <div><p>${site.business.name}</p><h2>${demo.brochure.title[lang]}</h2></div>
        <button type="button" class="btn-gold brochure-print-button" onclick="window.print()">${demo.brochure.print[lang]}</button>
      </header>
      <div class="brochure-villas">
        ${site.properties.map(item => {
          const details = villas.find(v => v.slug === item.slug);
          const image = getImageInfo(item.image);
          return `<article class="brochure-villa"><img src="${image.src}" alt="${item.name}" width="${image.width}" height="${image.height}" decoding="async"><div><h2>${item.name}</h2>${site.showDemoContent && details.demo ? `<p class="brochure-type">${details.type[lang]}</p>` : ''}<p>${item.capacity}</p>${site.showDemoContent && details.demo ? `<p class="brochure-space-summary"><strong>${demo.brochure.spacesSummary[lang]} :</strong> ${details.spaceSummary[lang]}</p>` : ''}</div></article>`;
        }).join('')}
      </div>
      <section class="brochure-section">
        <h2>${demo.brochure.services[lang]}</h2>
        <ul>${site.services.map(service => `<li><strong>${service.title[lang]}</strong><span>${service.text[lang]}</span></li>`).join('')}</ul>
      </section>
      <section class="brochure-section brochure-contact">
        <h2>${demo.brochure.contact[lang]}</h2>
        <p>${site.business.address}</p>
        <p>${site.business.telephones.join(' · ')}</p>
        <p>${site.business.emails.join(' · ')}</p>
      </section>
    </section>`;
  writeHtml('brochure', renderPage({
    lang,
    slug: 'brochure',
    title: `${site.business.name} | Brochure`,
    description: `${site.business.name} : propriétés, services et coordonnées à Marrakech.`,
    heroImage: '',
    heroAlt: site.business.name,
    heroTitle: demo.brochure.title[lang],
    activeNav: 'contact',
    content: brochureContent,
    noindex: true,
    bodyClass: 'page-brochure'
  }), false);
});

// --------------------------------------------------------------------------
// Legacy Option 1, 2, 3 Pages (Preserved & Untouched)
// --------------------------------------------------------------------------
['option-1', 'option-2', 'option-3'].forEach(opt => {
  const optDir = path.join(distDir, opt);
  fs.mkdirSync(optDir, { recursive: true });
  fs.writeFileSync(path.join(optDir, 'index.html'), renderPage({
    lang: 'fr',
    slug: opt,
    title: `Direction de Design : ${opt.toUpperCase()} | Marrakech Séminaire`,
    description: "Démonstration client 2026 : choix de direction de style pour la refonte de Marrakech Séminaire Maisons d'Hôtes.",
    heroImage: site.pages.home.hero,
    heroAlt: "Marrakech Séminaire",
    heroTitle: i18n.fr.hero.title,
    heroSubtitle: i18n.fr.hero.subtitle,
    activeNav: 'home',
    content: `<div class="container section"><p style="text-align:center; color: var(--text-secondary);">Page legacy archivée pour démonstration.</p></div>`,
    singleLocale: true
  }));
});

// --------------------------------------------------------------------------
// Duplicate _redirects rules for each language
// --------------------------------------------------------------------------
const redirectsContent = `
# Redirects for Marrakech Séminaires Maisons d'Hôtes
/de-40-a-60-chambre /de-40-a-60-chambres 301
/en/de-40-a-60-chambre /en/de-40-a-60-chambres 301
/es/de-40-a-60-chambre /es/de-40-a-60-chambres 301
`;
fs.writeFileSync(path.join(distDir, '_redirects'), redirectsContent.trim() + '\n');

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
