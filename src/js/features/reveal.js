const revealSelector = [
  '.section',
  '.service-page-wrap',
  '.reveal-on-scroll',
  '.services-grid > *',
  '.services-overview-grid > *',
  '.properties-grid > *',
  '.album-overview > *',
  '.in-view-item',
  '.masonry-item',
  '.sec-title:not(.hero-title)',
].join(', ');

let revealObserver = null;

function revealTarget(element) {
  if (element.matches('.in-view-item, .masonry-item')) element.classList.add('is-visible');
  else element.classList.add('is-revealed');
}

export function observeRevealTarget(element) {
  if (!element) return;
  const parent = element.closest('.section, .service-page-wrap');
  if (element !== parent && parent?.classList.contains('is-revealed')) {
    revealTarget(element);
  } else if (revealObserver) {
    revealObserver.observe(element);
  } else {
    revealTarget(element);
  }
}

export function initializeReveal() {
  if (!document.querySelector(revealSelector)) return;

  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        revealTarget(entry.target);
        if (entry.target.matches('.section, .service-page-wrap')) {
          entry.target.querySelectorAll(
            '.services-grid > *, .services-overview-grid > *, .properties-grid > *, .album-overview > *'
          ).forEach(revealTarget);
        }
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '200px 200px', threshold: 0 });
  }

  document.querySelectorAll(revealSelector).forEach(observeRevealTarget);
}
