const loadStyle = name => {
  const href = `/js/villa-islands/${name}.css`;
  if (document.querySelector(`link[href="${href}"]`)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = resolve;
    link.onerror = reject;
    document.head.appendChild(link);
  });
};

const waitForCarousel = async root => {
  const deadline = performance.now() + 3200;
  while (performance.now() < deadline) {
    const carousel = root.querySelector('.circular-carousel[data-ready]');
    const box = carousel?.getBoundingClientRect();
    const hasLoadedPhoto = Array.from(carousel?.querySelectorAll('.circular-carousel__photo') || [])
      .some(image => image.complete && image.naturalWidth > 0);
    if (carousel && box.width > 0 && box.height > 0 && hasLoadedPhoto) return true;
    await new Promise(requestAnimationFrame);
  }
  return false;
};

try {
  const gallery = document.querySelector('[data-villa-carousel-island]');
  const display = document.querySelector('[data-villa-display]');
  const marquee = document.querySelector('[data-villa-marquee]');
  const dialog = document.querySelector('#villa-dialog');
  const tiltedRoot = document.querySelector('[data-tilted-card-island]');

  if (gallery && display && marquee) {
    void (async () => {
      let dispose;
      try {
        await loadStyle('circular-carousel');
        const cards = Array.from(marquee.querySelectorAll('[data-villa-card]:not([aria-hidden="true"])'));
        const items = cards.map(card => ({
          src: card.querySelector('img')?.currentSrc || card.querySelector('img')?.src,
          alt: card.querySelector('img')?.alt || '',
          title: card.querySelector('.property-title')?.textContent.trim() || '',
          subtitle: card.querySelector('.villa-capacity')?.textContent.trim() || ''
        }));
        const { mount } = await import('./villa-islands/circular-carousel.js');
        dispose = mount(gallery, items, index => cards[index]?.click());
        if (await waitForCarousel(gallery)) display.classList.add('villa-gallery-enhanced');
        else dispose?.();
      } catch (error) {
        dispose?.();
        console.error('Villa gallery enhancement unavailable', error);
      }
    })();
  }

  if (dialog && tiltedRoot && 'IntersectionObserver' in window) {
    let tiltedLoaded = false;
    const tiltedObserver = new IntersectionObserver(entries => {
      if (tiltedLoaded || !entries.some(entry => entry.isIntersecting)) return;
      tiltedLoaded = true;
      tiltedObserver.disconnect();
      void (async () => {
        try {
          await loadStyle('tilted-card');
          const image = dialog.querySelector('.villa-dialog-image');
          const { mount } = await import('./villa-islands/tilted-card.js');
          mount(tiltedRoot, { src: image.currentSrc || image.src, alt: image.alt });
        } catch (error) {
          tiltedLoaded = false;
          console.error('Villa dialog enhancement unavailable', error);
        }
      })();
    });
    document.addEventListener('villa-dialog-opened', () => tiltedObserver.observe(tiltedRoot));
  }
} catch (error) {
  console.error('Villa islands unavailable', error);
}
