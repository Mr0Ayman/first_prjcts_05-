export function initializePhotoViewer() {
  document.querySelectorAll('.villa-gallery-grid').forEach(grid => {
    const dialog = grid.parentElement?.querySelector('.villa-gallery-dialog');
    const viewer = dialog?.querySelector('img');
    grid.querySelectorAll('[data-gallery-open]').forEach(button => button.addEventListener('click', () => {
      if (!dialog || !viewer) return;
      viewer.src = button.dataset.src || '';
      viewer.alt = button.dataset.alt || '';
      dialog.showModal();
    }));
    dialog?.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  });

  const dialog = document.getElementById('photo-viewer-dialog');
  const pvImg = document.getElementById('pv-img');
  if (!dialog || !pvImg) return;

  const pvInner = document.getElementById('pv-inner');
  const pvContainer = document.getElementById('pv-img-container');
  const pvBtnClose = document.getElementById('pv-close');
  const pvBtnPrev = document.getElementById('pv-prev');
  const pvBtnNext = document.getElementById('pv-next');
  const masonryContainer = document.getElementById('masonry-container') ||
    document.getElementById('events-masonry');

  let currentGallery = [];
  let currentIndex = 0;
  let triggerElement = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let viewerTransitioning = false;
  let closeAfterOpen = false;

  const createPhotoFlight = image => {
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

  const updatePhoto = index => {
    if (!currentGallery.length) return;
    currentIndex = (index + currentGallery.length) % currentGallery.length;
    triggerElement = masonryContainer?.querySelector(`[data-photo-index="${currentIndex}"]`) || triggerElement;
    const photo = currentGallery[currentIndex];
    const lang = document.documentElement.lang || 'fr';
    const photoAlt = photo.alt && typeof photo.alt === 'object'
      ? (photo.alt[lang] || photo.alt.fr || '')
      : (photo.alt || '');

    pvContainer?.classList.add('pv-loading');
    pvImg.onload = () => pvContainer?.classList.remove('pv-loading');
    pvImg.onerror = () => pvContainer?.classList.remove('pv-loading');
    pvImg.src = photo.src;
    pvImg.alt = photoAlt;

    if (currentGallery.length > 1) {
      const nextPhoto = currentGallery[(currentIndex + 1) % currentGallery.length];
      const previousPhoto = currentGallery[(currentIndex - 1 + currentGallery.length) % currentGallery.length];
      if (nextPhoto) {
        const nextImage = new Image();
        nextImage.src = nextPhoto.src;
      }
      if (previousPhoto) {
        const previousImage = new Image();
        previousImage.src = previousPhoto.src;
      }
    }
  };

  const closeViewer = async () => {
    if (!dialog.open) return;
    if (viewerTransitioning) {
      closeAfterOpen = true;
      return;
    }
    viewerTransitioning = true;
    const thumbnail = triggerElement?.querySelector('img');
    const hasVisibleThumb = thumbnail && thumbnail.offsetWidth > 0 && thumbnail.offsetHeight > 0;
    if (hasVisibleThumb && pvImg.complete) {
      const flight = createPhotoFlight(pvImg);
      pvImg.style.opacity = '0';
      await flyPhoto(flight, thumbnail.getBoundingClientRect());
    }
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    document.body.classList.remove('photo-viewer-open');
    pvImg.style.opacity = '';
    viewerTransitioning = false;
    if (triggerElement && typeof triggerElement.focus === 'function') triggerElement.focus();
  };

  const openViewer = async (photos, startIndex, triggerEl) => {
    if (viewerTransitioning || dialog.open) return;
    currentGallery = photos;
    triggerElement = triggerEl;
    updatePhoto(startIndex);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.body.classList.add('photo-viewer-open');
    viewerTransitioning = true;
    pvImg.style.opacity = '0';
    try {
      await pvImg.decode();
    } catch {
      // The image error handler clears the loading state.
    }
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
  };

  document.addEventListener('open-photo-viewer', event => {
    const { photos, index, triggerEl } = event.detail || {};
    if (photos && typeof index === 'number') openViewer(photos, index, triggerEl || null);
  });
  pvBtnClose?.addEventListener('click', closeViewer);
  pvBtnPrev?.addEventListener('click', () => updatePhoto(currentIndex - 1));
  pvBtnNext?.addEventListener('click', () => updatePhoto(currentIndex + 1));

  dialog.addEventListener('click', event => {
    if (!pvContainer?.contains(event.target) && !event.target.closest('button')) closeViewer();
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeViewer();
  });
  document.addEventListener('keydown', event => {
    if (!dialog.open) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      updatePhoto(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      updatePhoto(currentIndex + 1);
    }
  });

  pvInner?.addEventListener('touchstart', event => {
    if (!event.touches.length) return;
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  }, { passive: true });

  pvInner?.addEventListener('touchend', event => {
    if (!event.changedTouches.length) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    const deltaY = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) updatePhoto(currentIndex + 1);
      else updatePhoto(currentIndex - 1);
    } else if (deltaY > 70 && Math.abs(deltaY) > Math.abs(deltaX)) {
      closeViewer();
    }
  }, { passive: true });
}
