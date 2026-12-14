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
    const language = document.documentElement.lang;
    const copy = {
      fr: { intro: 'Bonjour, je souhaite un devis pour Marrakech Séminaire :', fields: [['villa', 'Lieu'], ['fullName', 'Nom'], ['phone', 'Téléphone'], ['eventType', 'Événement'], ['guests', 'Invités/Chambres'], ['guestCount', "Nombre d'invités"], ['dates', 'Période'], ['season', 'Saison souhaitée'], ['nights', 'Nombre de nuits'], ['budget', 'Fourchette budgétaire'], ['notes', 'Précisions']] },
      en: { intro: 'Hello, I would like a quote from Marrakech Séminaire:', fields: [['villa', 'Venue'], ['fullName', 'Name'], ['phone', 'Phone'], ['eventType', 'Event'], ['guests', 'Guests/Bedrooms'], ['guestCount', 'Guest count'], ['dates', 'Dates'], ['season', 'Preferred season'], ['nights', 'Number of nights'], ['budget', 'Budget range'], ['notes', 'Details']] },
      es: { intro: 'Hola, quisiera solicitar un presupuesto a Marrakech Séminaire:', fields: [['villa', 'Lugar'], ['fullName', 'Nombre'], ['phone', 'Teléfono'], ['eventType', 'Evento'], ['guests', 'Invitados/Habitaciones'], ['guestCount', 'Número de invitados'], ['dates', 'Fechas'], ['season', 'Temporada deseada'], ['nights', 'Número de noches'], ['budget', 'Presupuesto estimado'], ['notes', 'Detalles']] }
    }[language] || {
      intro: 'Bonjour, je souhaite un devis pour Marrakech Séminaire:',
      fields: [['villa', 'Lieu'], ['fullName', 'Nom'], ['phone', 'Téléphone'], ['eventType', 'Événement'], ['guests', 'Invités/Chambres'], ['guestCount', "Nombre d'invités"], ['dates', 'Période'], ['season', 'Saison souhaitée'], ['nights', 'Nombre de nuits'], ['budget', 'Fourchette budgétaire'], ['notes', 'Précisions']]
    };
    const lines = [copy.intro];
    copy.fields.forEach(([key, label]) => {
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
