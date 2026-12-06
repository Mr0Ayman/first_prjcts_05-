import { initializeHeader } from './features/header.js';
import { initializeLanguagePersistence } from './features/language-persistence.js';
import { initializeMobileDrawer } from './features/mobile-drawer.js';
import { initializePhotoViewer } from './features/photo-viewer.js';
import { initializeQuoteModal } from './features/quote-modal.js';
import { initializeReveal, observeRevealTarget } from './features/reveal.js';
import { initializeTextEffects } from './features/text-effect.js';

document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('reveal-ready');
  initializeLanguagePersistence();
  initializeHeader();
  initializeMobileDrawer();
  initializeTextEffects();
  initializeReveal();
  initializePhotoViewer();
  initializeQuoteModal();

  // 6. Events Page: Floating Glass Album Chips, Hash Routing & Masonry Filter
  const albumCards = document.querySelectorAll('.album-card');
  const albumOverview = document.getElementById('album-overview');
  const chipsBar = document.getElementById('album-chips-bar') || document.getElementById('album-sticky-bar');
  const chipsList = document.getElementById('album-chips-list') || document.getElementById('album-pills-list');
  const chipsScroll = document.getElementById('album-chips-scroll');
  const masonryContainer = document.getElementById('masonry-container') || document.getElementById('events-masonry');
  const btnBackOverview = document.getElementById('btn-back-albums') || document.getElementById('btn-back-overview');

  // Load Album Data from embedded JSON if present
  let albumsData = {};
  const dataScript = document.getElementById('albums-data-json') || document.getElementById('albums-data');
  if (dataScript) {
    try {
      const parsed = JSON.parse(dataScript.textContent);
      if (Array.isArray(parsed)) {
        parsed.forEach(a => { if (a && a.slug) albumsData[a.slug] = a; });
      } else if (typeof parsed === 'object' && parsed !== null) {
        albumsData = parsed;
      }
    } catch (e) {
      console.warn('Failed to parse albums data JSON', e);
    }
  }

  if (albumOverview && chipsBar && masonryContainer) {
    const lang = document.documentElement.lang || 'fr';

    const renderAlbumPhotos = (albumKey) => {
      const album = albumsData[albumKey];
      if (!album || !album.photos) return;

      const albumTitle = (typeof album.name === 'object' && album.name !== null)
        ? (album.name[lang] || album.name.fr || albumKey)
        : (album.name || album.title || albumKey);

      // Center grid by adapting column count to min(photos, 4)
      const colCount = Math.min(Math.max(album.photos.length, 1), 4);
      masonryContainer.style.setProperty('--masonry-cols', String(colCount));
      masonryContainer.innerHTML = '';

      album.photos.forEach((photo, idx) => {
        const photoAlt = (typeof photo.alt === 'object' && photo.alt !== null)
          ? (photo.alt[lang] || photo.alt.fr || albumTitle)
          : (photo.alt || albumTitle);

        const item = document.createElement('div');
        item.className = 'masonry-item in-view-item';
        item.style.setProperty('--in-view-delay', `${idx * 0.09}s`);
        item.dataset.photoIndex = String(idx);
        item.setAttribute('role', 'button');
        item.setAttribute('tabindex', '0');
        item.setAttribute('aria-label', `${albumTitle} photo ${idx + 1}`);
        item.innerHTML = `
          <img src="${photo.src}"
               alt="${photoAlt}"
               loading="lazy"
               width="${photo.width || 800}"
               height="${photo.height || 600}">
        `;

        // Click & keyboard to open native dialog photo viewer
        item.addEventListener('click', () => {
          document.dispatchEvent(new CustomEvent('open-photo-viewer', {
            detail: { photos: album.photos, index: idx, triggerEl: item }
          }));
        });
        item.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('open-photo-viewer', {
              detail: { photos: album.photos, index: idx, triggerEl: item }
            }));
          }
        });

        masonryContainer.appendChild(item);
        observeRevealTarget(item);
      });
    };

    const applyAlbumState = (albumKey) => {
      // Toggle visibility
      albumOverview.style.display = 'none';
      chipsBar.classList.add('is-active');
      masonryContainer.style.display = 'grid';

      // Update chip active states
      const chips = chipsList?.querySelectorAll('.album-chip, .album-pill') || [];
      chips.forEach(chip => {
        const slug = chip.getAttribute('data-album-slug') || chip.getAttribute('data-album');
        const isCurrent = slug === albumKey;
        chip.classList.toggle('is-active', isCurrent);
        chip.setAttribute('aria-selected', String(isCurrent));
        if (isCurrent && typeof chip.scrollIntoView === 'function') {
          chip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });

      // Render photos
      renderAlbumPhotos(albumKey);
    };

    const activateAlbum = (albumKey, updateHistory = true) => {
      if (!albumsData[albumKey]) return;

      if (updateHistory && window.location.hash !== '#' + albumKey) {
        history.pushState({ album: albumKey }, '', '#' + albumKey);
      }

      if (document.startViewTransition) {
        document.startViewTransition(() => {
          applyAlbumState(albumKey);
        });
      } else {
        applyAlbumState(albumKey);
      }

      document.dispatchEvent(new CustomEvent('album-activated', {
        detail: { albumKey, album: albumsData[albumKey] }
      }));

      // Smooth scroll to chips bar
      const barTop = chipsBar.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: barTop, behavior: 'smooth' });
    };

    const applyOverviewState = () => {
      albumOverview.style.display = 'grid';
      chipsBar.classList.remove('is-active');
      masonryContainer.style.display = 'none';
      masonryContainer.innerHTML = '';

      const chips = chipsList?.querySelectorAll('.album-chip, .album-pill') || [];
      chips.forEach(chip => {
        chip.classList.remove('is-active');
        chip.setAttribute('aria-selected', 'false');
      });
    };

    const showOverview = (updateHistory = true) => {
      if (updateHistory && window.location.hash) {
        history.pushState({ album: null }, '', window.location.pathname + window.location.search);
      }

      if (document.startViewTransition) {
        document.startViewTransition(() => {
          applyOverviewState();
        });
      } else {
        applyOverviewState();
      }

      document.dispatchEvent(new CustomEvent('album-overview-shown'));
    };

    // Big Album Cards click & keyboard
    albumCards.forEach(card => {
      const getSlug = () => card.getAttribute('data-album-slug') || card.getAttribute('data-album');
      card.addEventListener('click', () => {
        const key = getSlug();
        if (key) activateAlbum(key, true);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const key = getSlug();
          if (key) activateAlbum(key, true);
        }
      });
    });

    // Glass Chips click
    const chips = chipsList?.querySelectorAll('.album-chip, .album-pill') || [];
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        const key = chip.getAttribute('data-album-slug') || chip.getAttribute('data-album');
        if (key) activateAlbum(key, true);
      });
    });

    // Back to overview icon button
    btnBackOverview?.addEventListener('click', () => {
      showOverview(true);
    });

    // Browser Back / Forward hash navigation
    window.addEventListener('popstate', () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash && albumsData[hash]) {
        activateAlbum(hash, false);
      } else {
        showOverview(false);
      }
    });

    // Check initial hash on load
    const initialHash = window.location.hash.replace(/^#/, '');
    if (initialHash && albumsData[initialHash]) {
      activateAlbum(initialHash, false);
    }
  }

  // 9. DEVIS MORPHING POPOVER (MorphingPopoverTextarea)
  // ============================================================
  const devisPopover = document.getElementById('devis-popover');
  const devisBackdrop = document.getElementById('devis-popover-backdrop');
  const devisTrigger = document.getElementById('devis-popover-trigger');
  const devisCloseBtn = document.getElementById('devis-popover-close');
  const devisForm = document.getElementById('devis-quick-form');
  const devisNote = document.getElementById('devis-quick-notes');
  const devisLabel = document.getElementById('devis-label-text');

  if (devisPopover && devisTrigger) {
    let isDevisOpen = false;

    const openDevis = () => {
      if (isDevisOpen) return;
      isDevisOpen = true;
      devisPopover.classList.add('is-open');
      devisBackdrop?.classList.add('is-open');
      devisTrigger.setAttribute('aria-expanded', 'true');
      setTimeout(() => devisNote?.focus(), 80);
    };

    const closeDevis = () => {
      if (!isDevisOpen) return;
      isDevisOpen = false;
      devisPopover.classList.remove('is-open');
      devisBackdrop?.classList.remove('is-open');
      devisTrigger.setAttribute('aria-expanded', 'false');
      devisTrigger.focus?.();
    };

    devisTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (isDevisOpen) closeDevis();
      else openDevis();
    });

    devisCloseBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      closeDevis();
    });

    devisBackdrop?.addEventListener('click', closeDevis);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isDevisOpen) closeDevis();
    });

    // Floating label layout opacity toggle
    devisNote?.addEventListener('input', () => {
      if (devisNote.value.trim().length > 0) {
        devisLabel?.classList.add('is-hidden');
      } else {
        devisLabel?.classList.remove('is-hidden');
      }
    });

    // Submit via WhatsApp
    devisForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('devis-quick-name')?.value || '';
      const phone = document.getElementById('devis-quick-phone')?.value || '';
      const note = devisNote?.value || '';

      const msg = `Bonjour Nadia, je souhaite un devis pour Marrakech Séminaires Maisons d'Hôtes :\n- Nom : ${name}\n- Téléphone : ${phone}\n- Précisions : ${note}`;
      const waUrl = `https://wa.me/212619918223?text=${encodeURIComponent(msg)}`;

      window.open(waUrl, '_blank', 'noopener,noreferrer');
      closeDevis();
      devisForm.reset();
      devisLabel?.classList.remove('is-hidden');
    });
  }

  const heroQuoteBtn = document.querySelector('.js-hero-quote-btn');
  const floatingActions = document.querySelector('.floating-actions');
  const floatingQuoteBtn = document.querySelector('.js-floating-quote');

  if (heroQuoteBtn && floatingActions && floatingQuoteBtn && 'IntersectionObserver' in window) {
    const quoteObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) {
          floatingActions.classList.add('has-quote');
          floatingQuoteBtn.removeAttribute('tabindex');
          floatingQuoteBtn.removeAttribute('aria-hidden');
        } else {
          floatingActions.classList.remove('has-quote');
          floatingQuoteBtn.setAttribute('tabindex', '-1');
          floatingQuoteBtn.setAttribute('aria-hidden', 'true');
        }
      });
    }, {
      root: null,
      threshold: 0
    });
    quoteObserver.observe(heroQuoteBtn);
  }

  const movingSection = document.querySelector('[data-moving-services]');
  const movingViewport = movingSection?.querySelector('[data-services-viewport]');
  const movingTrack = movingSection?.querySelector('[data-services-track]');
  if (movingSection && movingViewport && movingTrack) {
    const cards = Array.from(movingTrack.querySelectorAll('.services-moving-card'));
    const count = cards.filter(card => card.dataset.copy === '1').length;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = window.matchMedia('(max-width: 799px)');
    const copy = movingSection.querySelector('.services-moving-copy');
    const title = movingSection.querySelector('.services-moving-title');
    const intro = movingSection.querySelector('.services-moving-intro');
    const link = movingSection.querySelector('.services-moving-link');
    let active = count;
    let paused = false;
    let dragStart = null;
    let dragMoved = false;
    let wheelDelta = 0;
    let wheelLocked = false;
    let crossfadeTimer;
    const syncCards = () => cards.forEach(card => {
      const position = Number(card.dataset.copy) * count + Number(card.dataset.serviceIndex);
      const relative = position - active;
      card.dataset.neighbor = relative === -1 ? 'previous' : relative === 1 ? 'next' : '';
      const selected = relative === 0;
      card.setAttribute('aria-current', String(selected));
      card.tabIndex = selected ? 0 : -1;
    });
    const setPosition = () => {
      const indexInSet = active % count;
      const target = cards.find(card => Number(card.dataset.serviceIndex) === indexInSet && Number(card.dataset.copy) === Math.floor(active / count));
      if (!target) return;
      const stride = (mobile.matches ? Math.min(movingViewport.clientWidth * .78, 320) : target.offsetHeight) + 20;
      const viewportSize = mobile.matches ? movingViewport.clientWidth : movingViewport.clientHeight;
      const prefix = mobile.matches ? `translateX(${viewportSize / 2 - (active + .5) * stride}px)` : `translateY(${viewportSize / 2 - (active + .5) * stride}px)`;
      movingTrack.style.transform = prefix;
    };
    const updateActive = targetIndex => {
      active = targetIndex;
      syncCards();
      const card = cards.find(item => item.getAttribute('aria-current') === 'true');
      if (card && title && intro && link) {
        copy?.classList.add('is-changing');
        clearTimeout(crossfadeTimer);
        crossfadeTimer = setTimeout(() => {
          title.textContent = card.dataset.title || '';
          intro.textContent = card.dataset.intro || '';
          link.href = card.dataset.href || '#';
          copy?.classList.remove('is-changing');
        }, 175);
      }
      setPosition();
      if (active < count || active >= count * 2) setTimeout(() => {
        active = active < count ? active + count : active - count;
        movingTrack.style.transition = 'none';
        setPosition();
        requestAnimationFrame(() => { movingTrack.style.transition = ''; });
        syncCards();
      }, 820);
    };
    const step = delta => updateActive(active + delta);
    const closestIndex = card => {
      const base = Number(card.dataset.serviceIndex);
      return [base, base + count, base + count * 2].sort((a, b) => Math.abs(a - active) - Math.abs(b - active))[0];
    };
    setInterval(() => { if (!paused && !reduced.matches) step(1); }, 6500);
    movingViewport.addEventListener('pointerenter', () => { paused = true; });
    movingViewport.addEventListener('pointerleave', () => { paused = movingViewport.contains(document.activeElement); });
    movingViewport.addEventListener('focusin', () => { paused = true; });
    movingViewport.addEventListener('focusout', event => { if (!movingViewport.contains(event.relatedTarget)) paused = movingViewport.matches(':hover'); });
    movingViewport.addEventListener('wheel', event => {
      const delta = mobile.matches && Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY || event.deltaX;
      if (!delta) return;
      event.preventDefault();
      if (wheelLocked) return;
      wheelDelta += delta;
      if (Math.abs(wheelDelta) >= 25) {
        step(wheelDelta > 0 ? 1 : -1);
        wheelDelta = 0;
        wheelLocked = true;
        setTimeout(() => { wheelLocked = false; }, 700);
      }
    }, { passive: false });
    movingViewport.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragStart = mobile.matches ? event.clientX : event.clientY;
      dragMoved = false;
      paused = true;
      movingViewport.setPointerCapture?.(event.pointerId);
    });
    movingViewport.addEventListener('pointerup', event => {
      if (dragStart === null) return;
      const distance = (mobile.matches ? event.clientX : event.clientY) - dragStart;
      if (Math.abs(distance) > 35) { step(distance < 0 ? 1 : -1); dragMoved = true; }
      dragStart = null;
      setTimeout(() => { paused = false; dragMoved = false; }, 700);
    });
    movingViewport.addEventListener('pointercancel', () => { dragStart = null; paused = false; });
    movingViewport.addEventListener('click', event => {
      const card = event.target.closest('.services-moving-card');
      if (!card || dragMoved) return;
      updateActive(closestIndex(card));
    });
    movingViewport.addEventListener('keydown', event => {
      if (['ArrowDown', 'ArrowRight'].includes(event.key)) { event.preventDefault(); step(1); }
      if (['ArrowUp', 'ArrowLeft'].includes(event.key)) { event.preventDefault(); step(-1); }
    });
    mobile.addEventListener?.('change', setPosition);
    syncCards();
    setPosition();
  }

  const servicePhotoWall = document.querySelector('[data-service-photo-wall]');
  if (servicePhotoWall && 'IntersectionObserver' in window) {
    const wallObserver = new IntersectionObserver(entries => entries.forEach(entry => servicePhotoWall.classList.toggle('is-visible', entry.isIntersecting)), { threshold: 0 });
    wallObserver.observe(servicePhotoWall);
  } else servicePhotoWall?.classList.add('is-visible');
});
