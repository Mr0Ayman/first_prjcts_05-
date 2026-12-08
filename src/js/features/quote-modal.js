export function initializeQuoteModal() {
  const quoteModal = document.getElementById('quote-modal');
  if (!quoteModal) return;

  const quoteTriggers = document.querySelectorAll('.js-open-quote');
  const quoteCloseBtns = document.querySelectorAll('.js-close-quote');
  const quoteForm = document.getElementById('quote-form');
  const eventSelect = document.getElementById('q-event');
  const villaField = document.getElementById('q-villa');
  let lastActiveElement = null;

  const openQuoteModal = (trigger) => {
    lastActiveElement = document.activeElement;
    const preselectedService = trigger.getAttribute('data-service');
    const villaName = trigger.getAttribute('data-villa-name') || '';
    if (villaField) villaField.value = villaName;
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
      openQuoteModal(button);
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

  const submitWhatsAppQuote = (form) => {
    const formData = new FormData(form);
    const lines = [
      `Bonjour Nadia, je souhaite un devis pour Marrakech Séminaires Maisons d'Hôtes :`
    ];
    const fields = [
      ['villa', 'Lieu'],
      ['fullName', 'Nom'],
      ['phone', 'Téléphone'],
      ['eventType', 'Événement'],
      ['guests', 'Invités/Chambres'],
      ['guestCount', "Nombre d'invités"],
      ['dates', 'Période'],
      ['season', 'Saison souhaitée'],
      ['nights', 'Nombre de nuits'],
      ['budget', 'Budget estimé'],
      ['notes', 'Précisions']
    ];
    fields.forEach(([key, label]) => {
      const val = String(formData.get(key) || '').trim();
      if (val) lines.push(`- ${label} : ${val}`);
    });
    window.open(`https://wa.me/212619918223?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  };

  quoteForm?.addEventListener('submit', event => {
    event.preventDefault();
    submitWhatsAppQuote(quoteForm);
    closeQuoteModal();
  });

  document.querySelectorAll('[data-hub-quote-form]').forEach(hubForm => {
    hubForm.addEventListener('submit', event => {
      event.preventDefault();
      submitWhatsAppQuote(hubForm);
    });
  });
}
