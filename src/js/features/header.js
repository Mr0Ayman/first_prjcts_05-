export function initializeHeader() {
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const onScroll = () => {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const supportsRefraction = CSS.supports('backdrop-filter', 'url(#glass-refract) blur(2px)') ||
    CSS.supports('-webkit-backdrop-filter', 'url(#glass-refract) blur(2px)');
  const lowPowerDevice = (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  if (supportsRefraction && window.innerWidth > 600 && !lowPowerDevice &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    siteHeader?.classList.add('glass-refract');
  }

  if (supportsRefraction && window.innerWidth > 600 &&
      !(navigator.deviceMemory && navigator.deviceMemory <= 4) &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.morphing-popover, .mega-menu-panel').forEach(element => {
      element.classList.add('glass-refract');
    });
  }

  document.querySelectorAll('.dropdown-container').forEach(container => {
    const trigger = container.querySelector('.dropdown-trigger');
    const menu = container.querySelector('.dropdown-menu, .mega-menu-panel');
    if (!trigger || !menu) return;

    let isExpanded = false;
    let closeTimeout = null;

    const setExpanded = expanded => {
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

    if (window.matchMedia('(hover: hover)').matches) {
      container.addEventListener('mouseenter', () => {
        cancelClose();
        setExpanded(true);
      });
      trigger.addEventListener('mousedown', event => event.preventDefault());
      container.addEventListener('mouseleave', scheduleClose);
    }

    container.addEventListener('focusin', cancelClose);
    container.addEventListener('focusin', () => setExpanded(true));
    container.addEventListener('focusout', event => {
      if (!container.contains(event.relatedTarget) && !container.matches(':hover')) scheduleClose();
    });

    trigger.addEventListener('click', event => {
      event.stopPropagation();
      cancelClose();
      if (event.detail === 0 || window.matchMedia('(hover: hover)').matches) {
        setExpanded(true);
        return;
      }
      setExpanded(!isExpanded);
    });

    container.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        cancelClose();
        trigger.focus();
        container.classList.add('is-escape-closed');
        setExpanded(false);
      } else if (event.key === 'ArrowDown') {
        const items = Array.from(menu.querySelectorAll('.dropdown-item, .mega-menu-item'));
        if (!items.length) return;
        if (!isExpanded) {
          setExpanded(true);
          items[0].focus();
        } else {
          const activeIndex = items.indexOf(document.activeElement);
          items[activeIndex === -1 || activeIndex === items.length - 1 ? 0 : activeIndex + 1].focus();
        }
        event.preventDefault();
      } else if (event.key === 'ArrowUp') {
        const items = Array.from(menu.querySelectorAll('.dropdown-item, .mega-menu-item'));
        if (!items.length || !isExpanded) return;
        const activeIndex = items.indexOf(document.activeElement);
        if (activeIndex <= 0) trigger.focus();
        else items[activeIndex - 1].focus();
        event.preventDefault();
      }
    });

    document.addEventListener('click', event => {
      if (container.contains(event.target)) return;
      cancelClose();
      container.classList.add('is-escape-closed');
      setExpanded(false);
    });
  });

  const langSwitcher = document.querySelector('.lang-switcher');
  const langPillIndicator = langSwitcher?.querySelector('.lang-pill-indicator');
  const langLinks = langSwitcher ? Array.from(langSwitcher.querySelectorAll('.lang-link')) : [];
  if (!langSwitcher || !langPillIndicator || !langLinks.length) return;

  const updatePillTo = targetLink => {
    if (!targetLink) return;
    langPillIndicator.style.transform = `translateX(${targetLink.offsetLeft}px)`;
    langPillIndicator.style.width = `${targetLink.offsetWidth}px`;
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
