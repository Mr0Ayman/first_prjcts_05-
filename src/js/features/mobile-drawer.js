export function initializeMobileDrawer() {
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (!mobileToggle || !mobileDrawer) return;

  const btnCloseDrawer = document.querySelector('.btn-close-drawer');
  const accordionTriggers = mobileDrawer.querySelectorAll('.mobile-accordion-trigger');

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
    if (mobileDrawer.classList.contains('is-open')) closeDrawer();
    else openDrawer();
  });
  btnCloseDrawer?.addEventListener('click', () => closeDrawer());
  mobileDrawer.addEventListener('click', event => {
    if (event.target === mobileDrawer) closeDrawer(false);
  });

  mobileDrawer.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(mobileDrawer.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  accordionTriggers.forEach(button => {
    button.addEventListener('click', () => {
      const isExpanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!isExpanded));
      button.nextElementSibling?.classList.toggle('is-open', !isExpanded);
    });
  });
  mobileDrawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => closeDrawer(false));
  });
}
