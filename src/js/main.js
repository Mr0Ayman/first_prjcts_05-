/**
 * Marrakech Séminaire Maison d'Hôtes
 * Client Demo Interactivity & Accessibility Logic
 */

document.documentElement.classList.add('js');
setTimeout(() => document.documentElement.classList.add('reveal-all'), 1500);

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('reveal-ready');
  document.querySelectorAll('.villa-gallery-grid').forEach(grid => {
    const dialog = grid.parentElement?.querySelector('.villa-gallery-dialog');
    const viewer = dialog?.querySelector('img');
    grid.querySelectorAll('[data-gallery-open]').forEach(button => button.addEventListener('click', () => {
      if (!dialog || !viewer) return;
      viewer.src = button.dataset.src || '';
      viewer.alt = button.dataset.alt || '';
      dialog.showModal();
    }));
    dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  });
  const revealSelector = '.section, .service-page-wrap, .reveal-on-scroll, .services-grid > *, .services-overview-grid > *, .properties-grid > *, .album-overview > *, .villa-track > [data-villa-card], .in-view-item, .masonry-item';
  const revealTarget = element => {
    if (element.matches('.in-view-item, .masonry-item')) element.classList.add('is-visible');
    else element.classList.add('is-revealed');
  };
  const revealChildren = section => {
    section.querySelectorAll('.services-grid > *, .services-overview-grid > *, .properties-grid > *, .album-overview > *, .villa-track > [data-villa-card]').forEach(revealTarget);
  };
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        revealTarget(entry.target);
        if (entry.target.matches('.section, .service-page-wrap')) revealChildren(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '200px 200px', threshold: 0 });
    document.querySelectorAll(revealSelector).forEach(element => {
      const parent = element.closest('.section, .service-page-wrap');
      if (element !== parent && parent?.classList.contains('is-revealed')) revealTarget(element);
      else revealObserver.observe(element);
    });
  } else {
    document.querySelectorAll(revealSelector).forEach(revealTarget);
  }

  const villaMarquee = document.querySelector('[data-villa-marquee]');
  const villaTrack = villaMarquee?.querySelector('[data-villa-track]');
  const villaCards = villaTrack ? Array.from(villaTrack.querySelectorAll('[data-villa-card]')) : [];
  if (villaMarquee && villaTrack && villaCards.length) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Duplicate sets for seamless infinite loop in both directions
    for (let s = 0; s < 2; s++) {
      villaCards.forEach(card => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.inert = true;
        villaTrack.appendChild(clone);
      });
    }

    let loopWidth = 0;
    const updateLoopWidth = () => {
      loopWidth = villaTrack.scrollWidth / 3;
    };
    updateLoopWidth();

    // Start at middle set so user can scroll in either direction immediately
    villaMarquee.scrollLeft = loopWidth;

    let hover = false;
    let isDragging = false;
    let dragStartX = 0;
    let scrollStartX = 0;
    let userInteracting = false;
    let resumeTimer = null;
    let suppressClick = false;
    let isAutoScrolling = false;

    const normalSpeed = 28;
    const hoverSpeed = normalSpeed * 0.15; // ~15% on hover
    let currentSpeed = normalSpeed;
    let targetSpeed = normalSpeed;

    const pauseInteraction = () => {
      userInteracting = true;
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        userInteracting = false;
        lastFrame = performance.now();
      }, 2000);
    };

    // User manual scroll detection (touchpad, shift+wheel, inertia)
    villaMarquee.addEventListener('scroll', () => {
      if (loopWidth > 0) {
        if (villaMarquee.scrollLeft >= loopWidth * 2) {
          villaMarquee.scrollLeft -= loopWidth;
        } else if (villaMarquee.scrollLeft <= 0) {
          villaMarquee.scrollLeft += loopWidth;
        }
      }
      if (!isAutoScrolling) {
        pauseInteraction();
      }
    }, { passive: true });

    // Hover slowdown
    villaMarquee.addEventListener('pointerenter', () => {
      hover = true;
      targetSpeed = hoverSpeed;
    });
    villaMarquee.addEventListener('pointerleave', () => {
      hover = false;
      targetSpeed = normalSpeed;
    });

    // Mouse / touch drag
    villaMarquee.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      isDragging = true;
      suppressClick = false;
      dragStartX = e.clientX;
      scrollStartX = villaMarquee.scrollLeft;
      pauseInteraction();
      villaMarquee.classList.add('is-dragging');
      villaMarquee.setPointerCapture(e.pointerId);
    });

    villaMarquee.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 4) {
        suppressClick = true;
      }
      villaMarquee.scrollLeft = scrollStartX - dx;
      pauseInteraction();
    });

    const stopDragging = () => {
      if (!isDragging) return;
      isDragging = false;
      villaMarquee.classList.remove('is-dragging');
      pauseInteraction();
    };

    villaMarquee.addEventListener('pointerup', stopDragging);
    villaMarquee.addEventListener('pointercancel', stopDragging);

    // Click handler for cards (prevent if dragged)
    villaMarquee.addEventListener('click', (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopImmediatePropagation();
        suppressClick = false;
      }
    }, true);

    // Auto-scroll loop
    let lastFrame = performance.now();
    const tick = (now) => {
      const elapsed = Math.min(now - lastFrame, 48);
      lastFrame = now;

      currentSpeed += (targetSpeed - currentSpeed) * (1 - Math.exp(-elapsed / 260));

      if (!reducedMotion.matches && !userInteracting && !isDragging) {
        isAutoScrolling = true;
        villaMarquee.scrollLeft += (currentSpeed * elapsed) / 1000;
        isAutoScrolling = false;
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);

    window.addEventListener('resize', () => {
      updateLoopWidth();
    });

  }

  // 1. Language preference persistence (try/catch protected, NO auto-redirect)
  try {
    const currentLang = document.documentElement.lang || 'fr';
    localStorage.setItem('preferred_lang', currentLang);
  } catch (e) {
    // LocalStorage unavailable/blocked
  }

  // 2. Sticky Header Scroll Detection (switch from absolute to fixed when scrolled)
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const onScroll = () => {
      if (window.scrollY > 60) {
        siteHeader.classList.add('is-scrolled');
      } else {
        siteHeader.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Optional refraction is applied to the header only.
  const supportsRefraction = CSS.supports('backdrop-filter', 'url(#glass-refract) blur(2px)') ||
    CSS.supports('-webkit-backdrop-filter', 'url(#glass-refract) blur(2px)');
  const lowPowerDevice = (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  if (supportsRefraction && window.innerWidth > 600 && !lowPowerDevice &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelector('.site-header')?.classList.add('glass-refract');
  }

    // 3. Accessible Desktop Dropdown Navigation (with hover delay + full keyboard/touch support)
  const dropdownContainers = document.querySelectorAll('.dropdown-container');
  dropdownContainers.forEach(container => {
    const trigger = container.querySelector('.dropdown-trigger');
    const menu = container.querySelector('.dropdown-menu, .mega-menu-panel');
    if (!trigger || !menu) return;

    let isExpanded = false;
    let closeTimeout = null;

    const setExpanded = (expanded) => {
      isExpanded = expanded;
      trigger.setAttribute('aria-expanded', String(expanded));
      if (expanded) {
        container.classList.remove('is-escape-closed');
        container.classList.add('is-open');
      } else {
        container.classList.remove('is-open');
      }
    };

    const cancelClose = () => {
      if (closeTimeout) {
        clearTimeout(closeTimeout);
        closeTimeout = null;
      }
    };

    const scheduleClose = () => {
      cancelClose();
      closeTimeout = setTimeout(() => {
        closeTimeout = null;
        if (!container.matches(':focus-within')) setExpanded(false);
      }, 150);
    };

    // On devices with fine pointer / hover support, open on enter and close with 180ms delay
    if (window.matchMedia('(hover: hover)').matches) {
      container.addEventListener('mouseenter', () => {
        cancelClose();
        setExpanded(true);
      });
      trigger.addEventListener('mousedown', (event) => event.preventDefault());
      container.addEventListener('mouseleave', () => {
        scheduleClose();
      });
    }

    container.addEventListener('focusin', () => {
      cancelClose();
      setExpanded(true);
    });
    container.addEventListener('focusout', (event) => {
      if (!container.contains(event.relatedTarget) && !container.matches(':hover')) scheduleClose();
    });

    // Toggle on trigger click / tap
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      cancelClose();
      if (e.detail === 0 || window.matchMedia('(hover: hover)').matches) {
        setExpanded(true);
        return;
      }
      setExpanded(!isExpanded);
    });

    // Keyboard support: Escape closes, arrows navigate items
    container.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        cancelClose();
        trigger.focus();
        container.classList.add('is-escape-closed');
        setExpanded(false);
      } else if (e.key === 'ArrowDown') {
        const items = Array.from(menu.querySelectorAll('.dropdown-item, .mega-menu-item'));
        if (items.length === 0) return;
        if (!isExpanded) {
          setExpanded(true);
          items[0].focus();
        } else {
          const activeIdx = items.indexOf(document.activeElement);
          if (activeIdx === -1 || activeIdx === items.length - 1) {
            items[0].focus();
          } else {
            items[activeIdx + 1].focus();
          }
        }
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        const items = Array.from(menu.querySelectorAll('.dropdown-item, .mega-menu-item'));
        if (items.length === 0) return;
        if (isExpanded) {
          const activeIdx = items.indexOf(document.activeElement);
          if (activeIdx <= 0) {
            trigger.focus();
          } else {
            items[activeIdx - 1].focus();
          }
          e.preventDefault();
        }
      }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) {
        cancelClose();
        container.classList.add('is-escape-closed');
        setExpanded(false);
      }
    });
  });

  // 4. Mobile Fullscreen Drawer & Accordion
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const btnCloseDrawer = document.querySelector('.btn-close-drawer');
  const accordionTriggers = document.querySelectorAll('.mobile-accordion-trigger');

  if (mobileToggle && mobileDrawer) {
    mobileDrawer.querySelectorAll('.mobile-nav-list > .mobile-nav-item > .sm-item')
      .forEach((item, index) => item.style.setProperty('--i', index));

    const openDrawer = () => {
      mobileDrawer.classList.add('is-open');
      mobileDrawer.removeAttribute('inert');
      mobileToggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('modal-open');
      btnCloseDrawer?.focus();
    };

    const closeDrawer = (restoreFocus = true) => {
      mobileDrawer.classList.remove('is-open');
      mobileDrawer.setAttribute('inert', '');
      mobileToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('modal-open');
      if (restoreFocus) mobileToggle.focus();
    };

    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      if (isOpen) closeDrawer();
      else openDrawer();
    });

    btnCloseDrawer?.addEventListener('click', () => closeDrawer());

    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) closeDrawer(false);
    });

    mobileDrawer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusable = Array.from(mobileDrawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // Accordion in drawer
    accordionTriggers.forEach(accBtn => {
      accBtn.addEventListener('click', () => {
        const isExp = accBtn.getAttribute('aria-expanded') === 'true';
        accBtn.setAttribute('aria-expanded', String(!isExp));
        const content = accBtn.nextElementSibling;
        if (content) {
          content.classList.toggle('is-open', !isExp);
        }
      });
    });

    // Close on link click inside drawer
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => closeDrawer(false));
    });
  }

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
          openViewer(album.photos, idx, item);
        });
        item.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openViewer(album.photos, idx, item);
          }
        });

        masonryContainer.appendChild(item);
        if ('IntersectionObserver' in window) {
          const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
              }
            });
          }, { rootMargin: '0px 0px -250px 0px' });
          observer.observe(item);
        } else {
          item.classList.add('is-visible');
        }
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

  // 7. Native HTML5 Dialog Photo Viewer (Edge Image Viewer inspired)
  const dialog = document.getElementById('photo-viewer-dialog');
  const pvInner = document.getElementById('pv-inner');
  const pvImg = document.getElementById('pv-img');
  const pvContainer = document.getElementById('pv-img-container');
  const pvBtnClose = document.getElementById('pv-close');
  const pvBtnPrev = document.getElementById('pv-prev');
  const pvBtnNext = document.getElementById('pv-next');

  let currentGallery = [];
  let currentIndex = 0;
  let triggerElement = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let viewerTransitioning = false;
  let closeAfterOpen = false;

  const createPhotoFlight = (image) => {
    const rect = image.getBoundingClientRect();
    const flight = image.cloneNode();
    flight.removeAttribute('id');
    Object.assign(flight.style, {
      position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`,
      width: `${rect.width}px`, height: `${rect.height}px`, margin: '0',
      objectFit: 'cover', borderRadius: getComputedStyle(image).borderRadius,
      pointerEvents: 'none', zIndex: '20',
    });
    dialog.appendChild(flight);
    return flight;
  };

  const flyPhoto = (flight, rect) => {
    const from = flight.getBoundingClientRect();
    const animation = flight.animate([
      { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` },
      { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` },
    ], { duration: 300, easing: 'ease-in-out' });
    return animation.finished.catch(() => {}).then(() => flight.remove());
  };

  const updatePhoto = (idx) => {
    if (!currentGallery.length) return;
    currentIndex = (idx + currentGallery.length) % currentGallery.length;
    triggerElement = masonryContainer?.querySelector(`[data-photo-index="${currentIndex}"]`) || triggerElement;
    const photo = currentGallery[currentIndex];
    const lang = document.documentElement.lang || 'fr';
    const photoAlt = (photo.alt && typeof photo.alt === 'object')
      ? (photo.alt[lang] || photo.alt.fr || '')
      : (photo.alt || '');

    if (pvContainer) pvContainer.classList.add('pv-loading');
    if (pvImg) {
      pvImg.onload = () => {
        if (pvContainer) pvContainer.classList.remove('pv-loading');
      };
      pvImg.onerror = () => {
        if (pvContainer) pvContainer.classList.remove('pv-loading');
      };
      pvImg.src = photo.src;
      pvImg.alt = photoAlt;
    }

    // Preload next and previous photos in background
    if (currentGallery.length > 1) {
      const nextPhoto = currentGallery[(currentIndex + 1) % currentGallery.length];
      const prevPhoto = currentGallery[(currentIndex - 1 + currentGallery.length) % currentGallery.length];
      if (nextPhoto) { const imgN = new Image(); imgN.src = nextPhoto.src; }
      if (prevPhoto) { const imgP = new Image(); imgP.src = prevPhoto.src; }
    }
  };

  const openViewer = async (photos, startIdx, triggerEl) => {
    if (viewerTransitioning || dialog?.open) return;
    currentGallery = photos;
    triggerElement = triggerEl;
    updatePhoto(startIdx);
    if (dialog) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      document.body.classList.add('photo-viewer-open');
      viewerTransitioning = true;
      pvImg.style.opacity = '0';
      try { await pvImg.decode(); } catch {}
      const thumbnail = triggerElement?.querySelector('img');
      const hasVisibleThumb = thumbnail && thumbnail.offsetWidth > 0 && thumbnail.offsetHeight > 0;
      if (hasVisibleThumb && dialog.open) {
        const flight = createPhotoFlight(thumbnail);
        await flyPhoto(flight, pvImg.getBoundingClientRect());
      }
      pvImg.style.opacity = '';
      viewerTransitioning = false;
      pvBtnClose?.focus();
      if (closeAfterOpen) {
        closeAfterOpen = false;
        closeViewer();
      }
    }
  };

  const closeViewer = async () => {
    if (!dialog?.open) return;
    if (viewerTransitioning) {
      closeAfterOpen = true;
      return;
    }
    viewerTransitioning = true;
    const thumbnail = triggerElement?.querySelector('img');
    const hasVisibleThumb = thumbnail && thumbnail.offsetWidth > 0 && thumbnail.offsetHeight > 0;
    if (hasVisibleThumb && pvImg?.complete) {
      const flight = createPhotoFlight(pvImg);
      pvImg.style.opacity = '0';
      await flyPhoto(flight, thumbnail.getBoundingClientRect());
    }
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    document.body.classList.remove('photo-viewer-open');
    if (pvImg) pvImg.style.opacity = '';
    viewerTransitioning = false;
    if (triggerElement && typeof triggerElement.focus === 'function') {
      triggerElement.focus();
    }
  };

  if (dialog) {
    document.addEventListener('open-photo-viewer', (e) => {
      const { photos, index, triggerEl } = e.detail || {};
      if (photos && typeof index === 'number') {
        openViewer(photos, index, triggerEl || null);
      }
    });

    pvBtnClose?.addEventListener('click', closeViewer);
    pvBtnPrev?.addEventListener('click', () => updatePhoto(currentIndex - 1));
    pvBtnNext?.addEventListener('click', () => updatePhoto(currentIndex + 1));

    // Clicking dark backdrop closes viewer
    dialog.addEventListener('click', (e) => {
      if (!pvContainer?.contains(e.target) && !e.target.closest('button')) {
        closeViewer();
      }
    });

    // Native cancel event (Escape key) restores trigger focus
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeViewer();
    });

    // Keyboard Arrow navigation
    document.addEventListener('keydown', (e) => {
      if (!dialog.open) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updatePhoto(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updatePhoto(currentIndex + 1);
      }
    });

    // Touch swipe support (left/right navigate, down closes)
    pvInner?.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    pvInner?.addEventListener('touchend', (e) => {
      if (e.changedTouches.length > 0) {
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        const deltaY = e.changedTouches[0].clientY - touchStartY;

        // Horizontal swipe
        if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
          if (deltaX < 0) updatePhoto(currentIndex + 1);
          else updatePhoto(currentIndex - 1);
        }
        // Swipe down to close
        else if (deltaY > 70 && Math.abs(deltaY) > Math.abs(deltaX)) {
          closeViewer();
        }
      }
    }, { passive: true });
  }

  // 8. Quote Request Modal Dialog
  const quoteModal = document.getElementById('quote-modal');
  const quoteTriggers = document.querySelectorAll('.js-open-quote');
  const quoteCloseBtns = document.querySelectorAll('.js-close-quote');
  const quoteForm = document.getElementById('quote-form');
  const eventSelect = document.getElementById('q-event');

  if (quoteModal) {
    let lastActiveElement = null;

    const openQuoteModal = (preselectedService = null) => {
      lastActiveElement = document.activeElement;
      
      // Preselect service if specified
      if (eventSelect && preselectedService) {
        for (let i = 0; i < eventSelect.options.length; i++) {
          const opt = eventSelect.options[i];
          if (opt.value.toLowerCase() === preselectedService.toLowerCase() ||
              opt.getAttribute('data-slug') === preselectedService) {
            eventSelect.selectedIndex = i;
            break;
          }
        }
      }

      quoteModal.classList.add('is-open');
      quoteModal.removeAttribute('inert');
      document.body.classList.add('modal-open');
      
      // Focus first input
      setTimeout(() => {
        const firstInput = quoteModal.querySelector('input, select, textarea');
        firstInput?.focus();
      }, 50);
    };

    const closeQuoteModal = () => {
      quoteModal.classList.remove('is-open');
      quoteModal.setAttribute('inert', '');
      document.body.classList.remove('modal-open');
      if (lastActiveElement && typeof lastActiveElement.focus === 'function') {
        lastActiveElement.focus();
      }
    };

    quoteTriggers.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const svc = btn.getAttribute('data-service') || null;
        openQuoteModal(svc);
      });
    });

    quoteCloseBtns.forEach(btn => {
      btn.addEventListener('click', closeQuoteModal);
    });

    // Close on backdrop click (outside modal card)
    quoteModal.addEventListener('click', (e) => {
      if (e.target === quoteModal) {
        closeQuoteModal();
      }
    });

    // Escape closes modal & focus trap
    quoteModal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeQuoteModal();
        return;
      }

      // Focus trap
      if (e.key === 'Tab') {
        const focusable = quoteModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Pre-fill and submit via WhatsApp (front-end only, zero persistence)
    if (quoteForm) {
      quoteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(quoteForm);
        const name = formData.get('fullName') || '';
        const phone = formData.get('phone') || '';
        const eventType = formData.get('eventType') || '';
        const guests = formData.get('guests') || '';
        const dates = formData.get('dates') || '';
        const notes = formData.get('notes') || '';

        const msg = `Bonjour Nadia, je souhaite un devis pour Marrakech Séminaires Maisons d'Hôtes :\n- Nom : ${name}\n- Téléphone : ${phone}\n- Événement : ${eventType}\n- Invités/Chambres : ${guests}\n- Période : ${dates}\n- Précisions : ${notes}`;
        const waUrl = `https://wa.me/212619918223?text=${encodeURIComponent(msg)}`;

        window.open(waUrl, '_blank', 'noopener,noreferrer');
        closeQuoteModal();
      });
    }
  }

  // ============================================================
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

  // ============================================================
  // 9b. EASYUI PILL NAVIGATION (Language Switcher)
  // Shared morphing indicator that follows hover and active item.
  // ============================================================
  const langSwitcher = document.querySelector('.lang-switcher');
  const langPillIndicator = langSwitcher?.querySelector('.lang-pill-indicator');
  const langLinks = langSwitcher ? Array.from(langSwitcher.querySelectorAll('.lang-link')) : [];

  if (langSwitcher && langPillIndicator && langLinks.length) {
    const updatePillTo = (targetLink) => {
      if (!targetLink) return;
      const left = targetLink.offsetLeft;
      const width = targetLink.offsetWidth;
      langPillIndicator.style.transform = `translateX(${left}px)`;
      langPillIndicator.style.width = `${width}px`;
      langPillIndicator.style.opacity = '1';
    };

    const activeLink = langLinks.find(link => link.classList.contains('is-active')) || langLinks[0];
    updatePillTo(activeLink);

    langLinks.forEach(link => {
      link.addEventListener('mouseenter', () => updatePillTo(link));
      link.addEventListener('focus', () => updatePillTo(link));
    });

    langSwitcher.addEventListener('mouseleave', () => updatePillTo(activeLink));
  }

  // ============================================================
  // 10. TEXT EFFECT — per-word slide-in for the first title and section titles
  // ============================================================
  const applyTextEffect = (el, delay = 0) => {
    if (!el || el.classList.contains('text-effect-words')) return;
    const nodes = Array.from(el.childNodes).map(node => ({
      emphasis: node.nodeType === Node.ELEMENT_NODE && node.tagName === 'EM',
      text: node.textContent
    }));
    el.textContent = '';
    el.classList.add('text-effect-words');
    let wordIndex = 0;
    const appendWords = (parent, text) => text.match(/\S+|\s+/g)?.forEach(part => {
      if (/^\s+$/.test(part)) return parent.appendChild(document.createTextNode(part));
      const wrap = document.createElement('span');
      const inner = document.createElement('span');
      wrap.className = 'word-wrap';
      inner.className = 'word-inner';
      inner.textContent = part;
      inner.style.animationDelay = `${delay + wordIndex++ * 0.08}s`;
      wrap.appendChild(inner);
      parent.appendChild(wrap);
    });
    nodes.forEach(node => {
      if (!node.emphasis) return appendWords(el, node.text);
      const emphasis = document.createElement('em');
      appendWords(emphasis, node.text);
      el.appendChild(emphasis);
    });
    return el;
  };

  // 1. Immediately apply to the first title on the page (.hero-title)
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle && !document.documentElement.classList.contains('intro-active')) {
    applyTextEffect(heroTitle, 0.1);
    requestAnimationFrame(() => {
      setTimeout(() => heroTitle.classList.add('is-revealed'), 60);
    });
  }

  // 2. Apply to all section titles via IntersectionObserver as you scroll
  if ('IntersectionObserver' in window) {
    const titleObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          titleObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -80px 0px', threshold: 0.1 });

    document.querySelectorAll('.sec-title:not(.hero-title)').forEach(el => {
      applyTextEffect(el);
      titleObserver.observe(el);
    });
  } else {
    // Fallback: reveal immediately
    document.querySelectorAll('.sec-title:not(.hero-title)').forEach(el => {
      applyTextEffect(el);
      el.classList.add('is-revealed');
    });
  }

  // ============================================================
  // 11. SERVICES MEGA MENU — replace old dropdown with mega panel
  // The HTML was updated in build script. The JS just ensures the
  // dropdown-container logic works for .mega-menu-wrapper too.
  // (The existing dropdown JS handles open/close — no extra code needed)
  // ============================================================

  // ============================================================
  // 12. GLASS REFRACT — apply to new elements
  // ============================================================
  if (
    (CSS.supports('backdrop-filter', 'url(#glass-refract) blur(2px)') ||
     CSS.supports('-webkit-backdrop-filter', 'url(#glass-refract) blur(2px)')) &&
    window.innerWidth > 600 &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !(navigator.deviceMemory && navigator.deviceMemory <= 4)
  ) {
    document.querySelectorAll('.morphing-popover, .mega-menu-panel').forEach(el => {
      el.classList.add('glass-refract');
    });
  }

  // ============================================================
  // 14. SECTION SCROLL REVEAL (IntersectionObserver, no repeat)
  // ============================================================
  // ============================================================
  // 15. FLOATING QUOTE BUTTON OBSERVER (IntersectionObserver)
  // ============================================================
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
