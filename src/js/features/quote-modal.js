export function initializeQuoteModal() {
  const quoteModal = document.getElementById('quote-modal');
  if (!quoteModal) return;

  const quoteTriggers = document.querySelectorAll('.js-open-quote');
  const quoteCloseBtns = document.querySelectorAll('.js-close-quote');
  const quoteForm = document.getElementById('quote-form');
  const eventSelect = document.getElementById('q-event');
  let lastActiveElement = null;

  const openQuoteModal = (preselectedService = null) => {
    lastActiveElement = document.activeElement;
    if (eventSelect && preselectedService) {
      for (let index = 0; index < eventSelect.options.length; index += 1) {
        const option = eventSelect.options[index];
        if (option.value.toLowerCase() === preselectedService.toLowerCase() ||
            option.getAttribute('data-slug') === preselectedService) {
          eventSelect.selectedIndex = index;
          break;
        }
      }
    }

    quoteModal.classList.add('is-open');
    quoteModal.removeAttribute('inert');
    document.body.classList.add('modal-open');
    setTimeout(() => quoteModal.querySelector('input, select, textarea')?.focus(), 50);
  };

  const closeQuoteModal = () => {
    quoteModal.classList.remove('is-open');
    quoteModal.setAttribute('inert', '');
    document.body.classList.remove('modal-open');
    if (lastActiveElement && typeof lastActiveElement.focus === 'function') {
      lastActiveElement.focus();
    }
  };

  quoteTriggers.forEach(button => {
    button.addEventListener('click', event => {
      event.preventDefault();
      openQuoteModal(button.getAttribute('data-service') || null);
    });
  });
  quoteCloseBtns.forEach(button => button.addEventListener('click', closeQuoteModal));
  quoteModal.addEventListener('click', event => {
    if (event.target === quoteModal) closeQuoteModal();
  });
  quoteModal.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeQuoteModal();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = quoteModal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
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

  quoteForm?.addEventListener('submit', event => {
    event.preventDefault();
    const formData = new FormData(quoteForm);
    const name = formData.get('fullName') || '';
    const phone = formData.get('phone') || '';
    const eventType = formData.get('eventType') || '';
    const guests = formData.get('guests') || '';
    const dates = formData.get('dates') || '';
    const notes = formData.get('notes') || '';
    const message = `Bonjour Nadia, je souhaite un devis pour Marrakech Séminaires Maisons d'Hôtes :\n- Nom : ${name}\n- Téléphone : ${phone}\n- Événement : ${eventType}\n- Invités/Chambres : ${guests}\n- Période : ${dates}\n- Précisions : ${notes}`;
    window.open(`https://wa.me/212619918223?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    closeQuoteModal();
  });
}
