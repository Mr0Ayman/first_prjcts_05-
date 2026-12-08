const INTRO_SAFETY_TIMEOUT_MS = 10_000;

export function createPageRenderer({ fs, site, demo, i18n, getImageInfo, urlFor, servicesData, stylesheetHref, mainScriptSrc, villaIslandsScriptSrc, eventsIslandsScriptSrc }) {
return function renderPage({
  lang = 'fr',
  slug = '',
  title,
  description,
  heroImage,
  heroAlt,
  heroTagline,
  heroTitle,
  heroSubtitle,
  pageBackground = '',
  activeNav = 'home',
  heroClass = '',
  hideHeroImage = false,
  content,
  heroContentHtml = '',
  noindex = false,
  bodyClass = '',
  extraScripts = '',
  singleLocale = false
}) {
  const dict = i18n[lang];
  const canonicalUrl = `https://marrakechseminairesmaisondhotes.com${urlFor(lang, slug)}`;
  const localeSlug = (targetLang) => singleLocale && targetLang !== lang ? '' : slug;
  const hreflangAlternates = singleLocale
    ? `<link rel="alternate" hreflang="${lang}" href="${canonicalUrl}">
  <link rel="alternate" hreflang="x-default" href="${canonicalUrl}">`
    : `<link rel="alternate" hreflang="fr" href="https://marrakechseminairesmaisondhotes.com${urlFor('fr', slug)}">
  <link rel="alternate" hreflang="en" href="https://marrakechseminairesmaisondhotes.com${urlFor('en', slug)}">
  <link rel="alternate" hreflang="es" href="https://marrakechseminairesmaisondhotes.com${urlFor('es', slug)}">
  <link rel="alternate" hreflang="x-default" href="https://marrakechseminairesmaisondhotes.com${urlFor('fr', slug)}">`;
  const ogImgUrl = heroImage.startsWith('http') ? heroImage : `https://marrakechseminairesmaisondhotes.com${heroImage}`;

  const safeTitle = (title && title.length <= 60) ? title : (title ? title.slice(0, 57).replace(/\s+\S*$/, '') + '...' : "Marrakech Séminaire Maison d'Hôtes");
  const safeDesc = (description && description.length <= 155) ? description : (description ? description.slice(0, 152).replace(/\s+\S*$/, '') + '...' : "");

  // Critical hero image handling
  const isHomePage = slug === '';
  const homeLogoPath = fs.existsSync('images/logo-mark.png') ? '/images/logo-mark.png' : '/img/logo-marrakech-seminaire.png';
  const isMarrakechHero = isHomePage && fs.existsSync('images/marrakech/hero-960.webp') && fs.existsSync('images/marrakech/hero-1920.webp');
  const villaHeroImage = heroContentHtml ? getImageInfo(heroImage) : null;
  const heroBase = heroImage.replace(/\.webp$/, '').replace(/-\d+w$/, '');
  const heroSizes = [480, 800, 1200, 1920, 2560, 3840];
  const heroSrcset = isMarrakechHero
    ? '/images/marrakech/hero-960.webp 960w, /images/marrakech/hero-1920.webp 1920w'
    : villaHeroImage?.srcset || heroSizes.map(w => `${heroBase}-${w}w.webp ${w}w`).join(', ');
  const heroPreloadHref = isMarrakechHero ? '/images/marrakech/hero-1920.webp' : villaHeroImage?.src || `${heroBase}-1920w.webp`;
  const heroPreload = heroImage && !hideHeroImage
    ? `<link rel="preload" as="image" imagesrcset="${heroSrcset}" imagesizes="100vw" fetchpriority="high" href="${heroPreloadHref}">`
    : '';
  const resolvedHeroAlt = isHomePage
    ? ({ fr: 'La Koutoubia et les montagnes enneigées de l\'Atlas, à Marrakech', en: 'The Koutoubia and the snow-capped Atlas Mountains in Marrakech', es: 'La Koutoubia y las montañas nevadas del Atlas, en Marrakech' })[lang]
    : heroAlt;

  // JSON-LD LodgingBusiness Schema
  const schemaData = {
    "@context": "https://schema.org",
    "@type": ["LodgingBusiness", "LocalBusiness"],
    "name": "Marrakech Séminaire Maisons d'Hôtes",
    "description": dict.seo.homeDesc,
    "url": "https://marrakechseminairesmaisondhotes.com/",
    "telephone": site.business.telephones,
    "email": site.business.emails,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": site.business.address,
      "addressLocality": site.business.locality,
      "postalCode": site.business.postalCode,
      "addressCountry": site.business.country
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": site.business.coordinates.latitude,
      "longitude": site.business.coordinates.longitude
    },
    "sameAs": [
      site.business.social.facebook,
      site.business.social.instagram
    ]
  };

  return `<!DOCTYPE html>
<html lang="${lang}" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  ${isHomePage ? `<script>try{if(!sessionStorage.getItem('intro_seen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!location.hash&&!new URLSearchParams(location.search).has('nointro')){document.documentElement.classList.add('intro-active');setTimeout(()=>{document.documentElement.classList.remove('intro-active');const h=document.querySelector('.hero');h?.getAnimations({subtree:true}).forEach(a=>a.cancel());h?.querySelectorAll('.home-hero-intro,.home-hero-reveal-frame,.home-intro-skip').forEach(e=>e.remove());h?.querySelectorAll('[class*="home-intro-"]').forEach(e=>e.className=e.className.replace(/(?:^|\\s)home-intro-[\\w-]+/g,'').trim());h?.classList.remove('hero--home-reveal');try{sessionStorage.setItem('intro_seen','1')}catch{}},${INTRO_SAFETY_TIMEOUT_MS})}}catch{}</script>` : ''}
  <meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}">
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}">
  <link rel="canonical" href="${canonicalUrl}">

  <!-- Hreflang Alternates -->
  ${hreflangAlternates}

  <!-- Open Graph / Social -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDesc}">
  <meta property="og:image" content="${ogImgUrl}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDesc}">
  <meta name="twitter:image" content="${ogImgUrl}">

  <!-- Preloads -->
  ${heroPreload}
  ${isHomePage ? '<link rel="modulepreload" href="/js/villa-islands-next/circular-carousel.js"><link rel="preload" as="style" href="/js/villa-islands-next/circular-carousel.css">' : ''}
  <link rel="preload" href="/fonts/playfair-display-600-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/cormorant-garamond-400-normal-latin.woff2" as="font" type="font/woff2" crossorigin>

  <!-- Self-Hosted Critical Fonts & Styles -->
  <link rel="stylesheet" href="/fonts/fonts.css">
  <link rel="stylesheet" href="${stylesheetHref}">
  <noscript><style>
    html .section, html .service-page-wrap, html .reveal-on-scroll,
    html .services-grid > *, html .services-overview-grid > *, html .properties-grid > *, html .album-overview > *,
    html .in-view-item, html .masonry-item,
    html .text-effect-words .word-inner, html .text-effect-word > span {
      opacity: 1 !important; transform: none !important; visibility: visible !important; filter: none !important; animation: none !important;
    }
    html .villa-display { min-height: 0; }
    html .villa-carousel-island-root { display: none; }
    html .villa-fallback { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; padding: 0 clamp(16px, 4vw, 48px); }
  </style></noscript>

  <!-- JSON-LD -->
  <script type="application/ld+json">
  ${JSON.stringify(schemaData, null, 2)}
  </script>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
  <svg class="glass-filter-defs" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <filter id="glass-refract" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.018 0.035" numOctaves="2" seed="7" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="30" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
  <!-- Accessibility Skip Link -->
  <a href="#main-content" class="skip-link">Passer au contenu principal</a>

  <!-- Top Announcement Bar (Only One Instance) -->
  <!-- Sticky glass header -->
  <header class="site-header" role="banner">
    <div class="header-inner">
      <a href="${urlFor(lang, '')}" class="brand" aria-label="Marrakech Séminaire Maison d'Hôtes">
        <img class="brand-logo" src="/img/logo-marrakech-seminaire.png" alt="Marrakech Séminaire" width="40" height="40" loading="lazy" decoding="async">
        <span class="brand-text">
          Marrakech Séminaire
          <small>Maison d'Hôtes</small>
        </span>
      </a>

      <!-- Desktop Navigation — centered translucent pill -->
      <nav class="desktop-nav" aria-label="${dict.nav.menu}">
        <div class="nav-pill">
          <ul class="nav-list">
            <li>
              <a href="${urlFor(lang, '')}" class="nav-link ${activeNav === 'home' ? 'active' : ''}" ${activeNav === 'home' ? 'aria-current="page"' : ''}>${dict.nav.home}</a>
            </li>
            <li>
              <a href="${urlFor(lang, 'about-us')}" class="nav-link ${activeNav === 'about' ? 'active' : ''}" ${activeNav === 'about' ? 'aria-current="page"' : ''}>${dict.nav.about}</a>
            </li>
            <li class="dropdown-container mega-menu-wrapper">
              <button type="button" class="dropdown-trigger ${activeNav === 'services' ? 'active' : ''}" aria-expanded="false" aria-haspopup="true" ${activeNav === 'services' ? 'aria-current="true"' : ''}>
                ${dict.nav.services}
                <svg class="dropdown-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
              </button>
              <!-- Morphing Mega Menu Panel -->
              <div class="mega-menu-panel" role="menu">
                <div class="mega-menu-grid">
                  ${Object.keys(servicesData).map(k => {
                    const s = servicesData[k];
                    const svcUrl = urlFor(lang, 'nos-services/' + s.slug);
                    const isCurrentSvc = slug === 'nos-services/' + s.slug;
                    const icons = {
                      'seminaires': '<path d="M2 3h20M3 3v11m18-11v11M3 14h18M12 17v4m-4 0 4-4 4 4"/>',
                      'mariages': '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
                      'anniversaires': '<path d="M20 11H4a2 2 0 0 0-2 2v7h20v-7a2 2 0 0 0-2-2ZM2 16c2 0 2 2 5 2s3-2 5-2 3 2 5 2 3-2 5-2M7 11V7m5 4V5m5 6V7M7 3v1m5-1v1m5-1v1"/>',
                      'team-building': '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
                      'fetes-de-famille': '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
                      'lancements-de-produit': '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c1.1-.9 1.3-2.5.4-3.4s-2.6-.7-3.4.4Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.8C14.4 3.4 21 2 21 2s-1.4 6.6-6.2 10a22 22 0 0 1-3.8 2Z"/><path d="M9 12H4s.6-3 3-4h4m1 7v5s3-.6 4-3v-4"/>',
                      'stages-de-yoga': '<path d="M12 12c-1.6-2.7-1.4-5.3.7-7.5a1 1 0 0 1 1.5 0c2.1 2.2 2.3 4.8.7 7.5 2.7-1.6 5.3-1.4 7.5.7a1 1 0 0 1 0 1.5c-2.2 2.1-4.8 2.3-7.5.7 1.6 2.7 1.4 5.3-.7 7.5a1 1 0 0 1-1.5 0c-2.1-2.2-2.3-4.8-.7-7.5-2.7 1.6-5.3 1.4-7.5-.7a1 1 0 0 1 0-1.5c2.2-2.1 4.8-2.3 7.5-.7Z"/><circle cx="12" cy="13" r="2"/>',
                      'soirees-et-animations': '<path d="M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>',
                    };
                    const icon = icons[s.slug] || '<circle cx="12" cy="12" r="10"/>';
                    return `
                    <a href="${svcUrl}" class="mega-menu-item" role="menuitem" ${isCurrentSvc ? 'aria-current="page"' : ''}>
                      <span class="mega-menu-item__icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>
                      </span>
                      <span class="mega-menu-item__text">
                        <strong>${s.title[lang] || s.title.fr}</strong>
                      </span>
                    </a>
                    `;
                  }).join('')}
                </div>
                <div class="mega-menu-footer">
                  <a href="${urlFor(lang, 'nos-services')}" class="mega-menu-footer-link">
                    ${lang === 'fr' ? 'Voir tous les services' : lang === 'es' ? 'Ver todos los servicios' : 'View all services'}
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </a>
                </div>
              </div>
            </li>
            <li>
              <a href="${urlFor(lang, 'events')}" class="nav-link ${activeNav === 'events' ? 'active' : ''}" ${activeNav === 'events' ? 'aria-current="page"' : ''}>${dict.nav.events}</a>
            </li>
            <li>
              <a href="${urlFor(lang, 'contact')}" class="nav-link ${activeNav === 'contact' ? 'active' : ''}" ${activeNav === 'contact' ? 'aria-current="page"' : ''}>${dict.nav.contact}</a>
            </li>
          </ul>
        </div>
      </nav>

      <!-- Header Actions Right: lang switcher + CTA + hamburger -->
      <div class="header-actions">
        <!-- EasyUI Pill Navigation: Language Switcher FR | EN | ES -->
        <div class="lang-switcher" aria-label="${dict.nav.language}" style="--language-index:${lang === 'fr' ? 0 : lang === 'en' ? 1 : 2}">
          <span class="lang-pill-indicator" aria-hidden="true"></span>
          <a href="${urlFor('fr', localeSlug('fr'))}" class="lang-link ${lang === 'fr' ? 'is-active' : ''}" hreflang="fr" ${lang === 'fr' ? 'aria-current="page"' : ''}>FR</a>
          <a href="${urlFor('en', localeSlug('en'))}" class="lang-link ${lang === 'en' ? 'is-active' : ''}" hreflang="en" ${lang === 'en' ? 'aria-current="page"' : ''}>EN</a>
          <a href="${urlFor('es', localeSlug('es'))}" class="lang-link ${lang === 'es' ? 'is-active' : ''}" hreflang="es" ${lang === 'es' ? 'aria-current="page"' : ''}>ES</a>
        </div>

        <!-- Mobile Hamburger -->
        <button type="button" class="mobile-toggle" aria-label="${dict.nav.menu}" aria-expanded="false" aria-controls="mobile-drawer">
          <span></span>
        </button>
      </div>
    </div>
  </header>

  <!-- Mobile Fullscreen Navigation Drawer -->
  <aside id="mobile-drawer" class="mobile-drawer" aria-label="${dict.nav.menu}" inert>
    <div class="sm-layer" aria-hidden="true"></div>
    <div class="sm-layer" aria-hidden="true"></div>
    <div class="sm-panel glass glass--strong">
      <div class="mobile-drawer-header">
        <span class="brand-text">
          Marrakech Séminaire
          <small>Maison d'Hôtes</small>
        </span>
        <button type="button" class="btn-ghost glass glass--pill btn-sm btn-close-drawer" aria-label="${dict.nav.close}">
          ${dict.nav.close} ✕
        </button>
      </div>

      <ul class="mobile-nav-list">
        <li class="mobile-nav-item">
          <a class="sm-item" href="${urlFor(lang, '')}"><span>${dict.nav.home}</span></a>
        </li>
        <li class="mobile-nav-item">
          <a class="sm-item" href="${urlFor(lang, 'about-us')}"><span>${dict.nav.about}</span></a>
        </li>
        <li class="mobile-nav-item">
          <button type="button" class="mobile-accordion-trigger sm-item" aria-expanded="false">
            <span>${dict.nav.services}</span>
            <svg class="dropdown-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          </button>
          <div class="mobile-accordion-content">
            ${Object.keys(servicesData).map(k => {
              const s = servicesData[k];
              const svcUrl = urlFor(lang, 'nos-services/' + s.slug);
              const isCurrentSvc = slug === 'nos-services/' + s.slug;
              return `<a href="${svcUrl}" ${isCurrentSvc ? 'aria-current="page"' : ''}>${s.title[lang] || s.title.fr}</a>`;
            }).join('')}
          </div>
        </li>
        <li class="mobile-nav-item">
          <a class="sm-item" href="${urlFor(lang, 'events')}"><span>${dict.nav.events}</span></a>
        </li>
        <li class="mobile-nav-item">
          <a class="sm-item" href="${urlFor(lang, 'contact')}"><span>${dict.nav.contact}</span></a>
        </li>
      </ul>

      <div class="mobile-drawer-footer">
        <!-- Language Switcher in Mobile Drawer -->
        <div class="lang-switcher" style="justify-content: center; font-size: 14px; --language-index:${lang === 'fr' ? 0 : lang === 'en' ? 1 : 2}">
          <span class="lang-pill-indicator" aria-hidden="true"></span>
          <a href="${urlFor('fr', localeSlug('fr'))}" class="lang-link ${lang === 'fr' ? 'is-active' : ''}">FR</a>
          <a href="${urlFor('en', localeSlug('en'))}" class="lang-link ${lang === 'en' ? 'is-active' : ''}">EN</a>
          <a href="${urlFor('es', localeSlug('es'))}" class="lang-link ${lang === 'es' ? 'is-active' : ''}">ES</a>
        </div>

        <a href="tel:+212619918223" class="btn-ghost glass glass--pill" style="width: 100%;">
          ${dict.nav.call} : +212 619 918 223
        </a>
        <button type="button" class="btn-gold js-open-quote" style="width: 100%;">
          ${dict.nav.quoteBtn}
        </button>
      </div>
    </div>
  </aside>

  <!-- Hero Section -->
  <section class="hero${heroContentHtml ? ' hero--inner hero--villa' : heroImage.includes('home') || activeNav === 'home' ? '' : ' hero--inner'}${pageBackground === 'full' ? ' hero--transparent' : ''}${isHomePage ? ' hero--home hero--home-reveal' : ''}${heroClass ? ` ${heroClass}` : ''}" aria-label="${heroTitle}">
    ${heroImage && !hideHeroImage && !heroImage.includes('gradient') ? `
    <div class="hero-bg-wrapper">
      <picture>
        <source
          type="image/webp"
          srcset="${heroSrcset}"
          sizes="100vw">
        <img src="${heroPreloadHref}"
             alt="${resolvedHeroAlt}"
             class="hero-bg-img"
             fetchpriority="high"
             decoding="async"
             sizes="100vw"
             width="${isMarrakechHero ? 1920 : villaHeroImage?.width || 1920}"
             height="${isMarrakechHero ? 1277 : villaHeroImage?.height || 1080}">
      </picture>
    </div>
    <div class="hero-gradient" aria-hidden="true"></div>
    ${isHomePage ? '' : '<div class="hero-grain" aria-hidden="true"></div>'}
    ` : `<div class="hero-bg-gradient-only" aria-hidden="true"></div>`}
    ${isHomePage ? `<div class="home-hero-intro" aria-hidden="true"><div class="home-hero-intro__brand"><img src="${homeLogoPath}" alt="" width="120" height="120"><div class="home-hero-intro__brand-text"><strong>Marrakech Séminaire</strong><div class="home-hero-intro__cadre"><span>Maison d'Hôtes</span></div></div></div></div><div class="home-hero-reveal-frame" aria-hidden="true"></div><span class="home-intro-skip">${({ fr: 'Touchez pour passer', en: 'Tap to skip', es: 'Toca para saltar' })[lang]}</span>` : ''}
    <div class="hero-content">
      ${isHomePage ? '<div class="home-hero-copy">' : ''}
      ${heroContentHtml || `
      ${isHomePage ? `<h1 class="hero-title home-intro-title"><span class="home-hero-mask"><span class="home-hero-line">Marrakech</span></span> <span class="home-hero-mask"><span class="home-hero-line">Séminaire</span></span> <span class="home-hero-mask"><em class="home-hero-line">Maison d'Hôtes</em></span></h1>` : `<h1 class="hero-title text-effect-title">${heroTitle}</h1>`}
      ${heroTagline ? `<span class="hero-tagline${isHomePage ? ' home-intro-tagline' : ''}">${heroTagline}</span>` : ''}
      <div class="hero-actions${isHomePage ? ' home-intro-actions' : ''}">
        <button type="button" class="hero-btn-quote js-hero-quote-btn js-open-quote">${dict.hero.cta}</button>
        ${isHomePage ? `<a href="#nos-villas" class="hero-btn-villas">${dict.hero.villas}</a>` : ''}
      </div>
      ${isHomePage ? `<a class="hero-scroll-indicator home-intro-scroll" href="#main-content"><span>${dict.hero.scroll}</span><i aria-hidden="true"></i></a>` : ''}
      `}
      ${isHomePage ? '</div>' : ''}
    </div>
  </section>

  <!-- Main Content Area -->
  <main id="main-content"${pageBackground === 'full' ? ' class="main--transparent"' : ''}>
    ${content}
  </main>
  <!-- Accessible Quote Request Modal Dialog (Hidden scrollbar clipped by card) -->
  <div id="quote-modal" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title" inert>
    <div class="modal-card glass glass--strong">
      <div class="modal-fade-top" aria-hidden="true"></div>
      <div class="modal-scroll-container">
        <div class="modal-header">
          <h2 id="modal-title" class="modal-title">${dict.quoteModal.title}</h2>
          <button type="button" class="modal-btn-close js-close-quote" aria-label="${dict.nav.close}">✕</button>
        </div>
        <p style="color: var(--text-secondary); margin-bottom: 20px; font-size: 14.5px;">${dict.quoteModal.intro}</p>
        
        <form id="quote-form">
          <div class="form-group">
            <label class="form-label" for="q-name">${dict.quoteModal.fullName} *</label>
            <input type="text" id="q-name" name="fullName" class="form-input" required autocomplete="name">
          </div>
          <div class="form-group">
            <label class="form-label" for="q-phone">${dict.quoteModal.phone} *</label>
            <input type="tel" id="q-phone" name="phone" class="form-input" required autocomplete="tel">
          </div>
          <div class="form-group">
            <label class="form-label" for="q-event">${dict.quoteModal.eventType}</label>
            <select id="q-event" name="eventType" class="form-select">
              ${site.services.map(s => {
                const sName = s.title[lang] || s.title.fr;
                return `<option value="${sName}" data-slug="${s.slug}">${sName}</option>`;
              }).join('\n              ')}
              <option value="${lang === 'fr' ? 'Autre événement' : (lang === 'es' ? 'Otro evento' : 'Other event')}" data-slug="autre">${lang === 'fr' ? 'Autre événement' : (lang === 'es' ? 'Otro evento' : 'Other event')}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="q-guests">${dict.quoteModal.guests}</label>
            <input type="text" id="q-guests" name="guests" class="form-input" placeholder="ex. 30 personnes / 15 chambres">
          </div>
          <div class="form-group">
            <label class="form-label" for="q-dates">${dict.quoteModal.dates}</label>
            <input type="text" id="q-dates" name="dates" class="form-input" placeholder="${dict.quoteModal.datesPlaceholder || 'ex. Printemps'}">
          </div>
          <div class="form-group">
            <label class="form-label" for="q-notes">${dict.quoteModal.notes}</label>
            <textarea id="q-notes" name="notes" class="form-textarea" placeholder="${dict.quoteModal.notes}"></textarea>
          </div>

          <button type="submit" class="btn-clay" style="width: 100%; margin-top: 10px;">
            ${dict.quoteModal.whatsappSubmit}
          </button>
          ${site.showDemoNotice && demo.responseNotice.demo ? `<p class="demo-response-notice">${demo.responseNotice.text[lang]}</p>` : ''}
          <p style="font-size: 12px; color: var(--text-secondary); text-align: center; margin-top: 14px;">
            ${dict.quoteModal.disclaimer}
          </p>
        </form>
      </div>
      <div class="modal-fade-bottom" aria-hidden="true"></div>
    </div>
  </div>

  <!-- Global Footer -->
  <footer class="site-footer" role="contentinfo">
    <div class="container">
      <div class="footer-grid">
        <!-- Brand & Contact Details -->
        <div class="footer-brand">
          <span class="brand-text" style="font-size: 1.25rem;">
            Marrakech Séminaire
            <small>Maison d'Hôtes</small>
          </span>
          <p>${site.business.address}</p>
          <p>
            <a href="tel:+212619918223">+(212) 619 918 223</a><br>
            <a href="tel:+212669719938">+(212) 669 719 938</a><br>
            <a href="mailto:${site.business.emails[0]}">${site.business.emails[0]}</a><br>
            <a href="mailto:${site.business.emails[1]}">${site.business.emails[1]}</a>
          </p>
          <div class="footer-socials">
            <a href="${site.business.social.facebook}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" aria-label="Facebook">
              <svg viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a href="${site.business.social.instagram}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" aria-label="Instagram">
              <svg viewBox="0 0 24 24"><path d="M12 2c2.7 0 3 0 4.1.1 2.5.1 3.7 1.3 3.8 3.8.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c-.1 2.5-1.3 3.7-3.8 3.8-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-2.5-.1-3.7-1.3-3.8-3.8C2 15 2 14.7 2 12s0-3 .1-4.1C2.2 5.4 3.4 4.2 5.9 4.1 7 4 7.3 4 12 2zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm5.2-3a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg>
            </a>
          </div>
        </div>

        <!-- Links Column -->
        <div>
          <p class="footer-heading">${dict.footer.linksTitle}</p>
          <ul class="footer-links">
            <li><a href="${urlFor(lang, '')}">${dict.nav.home}</a></li>
            <li><a href="${urlFor(lang, 'about-us')}">${dict.nav.about}</a></li>
            <li><a href="${urlFor(lang, 'nos-services')}">${dict.nav.services}</a></li>
            <li><a href="${urlFor(lang, 'events')}">${dict.nav.events}</a></li>
            <li><a href="${urlFor(lang, 'contact')}">${dict.nav.contact}</a></li>
            <li><a href="${urlFor(lang, 'faq')}">${demo.faq.title[lang]}</a></li>
          </ul>
        </div>

        <!-- Establishments Column -->
        <div>
          <p class="footer-heading">${dict.footer.propertiesTitle}</p>
          <ul class="footer-links">
            ${site.properties.map(p => `
              <li><a href="${urlFor(lang, 'product/' + p.slug)}">${p.name}</a></li>
            `).join('')}
          </ul>
        </div>

        <!-- Capacities Column -->
        <div>
          <p class="footer-heading">${dict.footer.capacitiesTitle}</p>
          <ul class="footer-links">
            ${site.categories.map(c => `
              <li><a href="${urlFor(lang, c.slug)}">${c.title}</a></li>
            `).join('')}
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        ${dict.footer.copyright}
      </div>
      ${site.showDemoNotice && demo.notice.demo ? `<p class="demo-notice">${demo.notice[lang]}</p>` : ''}
    </div>
  </footer>

  <!-- Floating Action Buttons -->
  <aside class="floating-actions" aria-label="Actions rapides">
    <a href="https://wa.me/212619918223" target="_blank" rel="noopener noreferrer" class="btn-wa-call floating-wa" aria-label="WhatsApp">
      <span class="btn-wa-call__accent">
        <span class="btn-wa-call__arrow">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </span>
        <span class="btn-wa-call__phone">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
            <path class="wa-ring-1" d="M14.5 2C17.5 3 20 5.5 21 8.5"/>
            <path class="wa-ring-2" d="M15 6C16.8 6.8 18.2 8.2 19 10"/>
          </svg>
        </span>
      </span>
      <span class="btn-wa-call__label">WhatsApp</span>
    </a>
    <button type="button" class="floating-quote js-floating-quote js-open-quote" aria-label="${dict.hero.cta}" aria-hidden="true" tabindex="-1">
      ${dict.hero.cta}
    </button>
  </aside>

  <!-- Scripts -->
  <script src="${mainScriptSrc}" defer></script>
  ${isHomePage ? '<script src="/js/home-intro.js" defer></script>' : ''}
  ${isHomePage ? `<script type="module" src="${villaIslandsScriptSrc}"></script>` : ''}
  ${activeNav === 'events' ? `<script type="module" src="${eventsIslandsScriptSrc}"></script>` : ''}
  ${extraScripts}
</body>
</html>`;
};
}
