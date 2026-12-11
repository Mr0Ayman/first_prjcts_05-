function sendQuoteToWhatsApp(form) {
  const formData = new FormData(form);
  const labels = {
    fr: { greeting: 'Bonjour Nadia, je souhaite un devis pour Marrakech Séminaires Maisons d’Hôtes :', villa: 'Lieu', name: 'Nom', phone: 'Téléphone', event: 'Événement', guests: 'Invités/Chambres', dates: 'Période', notes: 'Précisions' },
    en: { greeting: 'Hello Nadia, I would like a quote from Marrakech Séminaire Maison d’Hôtes:', villa: 'Property', name: 'Name', phone: 'Phone', event: 'Event', guests: 'Guests/Bedrooms', dates: 'Dates', notes: 'Details' },
    es: { greeting: 'Hola Nadia, quisiera solicitar un presupuesto a Marrakech Séminaire Maison d’Hôtes:', villa: 'Establecimiento', name: 'Nombre', phone: 'Teléfono', event: 'Evento', guests: 'Invitados/Habitaciones', dates: 'Fechas', notes: 'Detalles' }
  }[form.dataset.lang] || null;
  if (!labels) throw new Error(`Unsupported quote form language: ${form.dataset.lang}`);

  const fields = [
    ['villa', labels.villa],
    ['fullName', labels.name],
    ['phone', labels.phone],
    ['eventType', labels.event],
    ['guests', labels.guests],
    ['dates', labels.dates],
    ['notes', labels.notes]
  ];
  const lines = fields.flatMap(([field, label]) => {
    const value = String(formData.get(field) || '').trim();
    return value ? [`- ${label}: ${value}`] : [];
  });
  const whatsapp = String(form.dataset.whatsapp || '').replace(/\D/g, '');
  if (!whatsapp) throw new Error('Missing WhatsApp number on quote form');
  window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent([labels.greeting, ...lines].join('\n'))}`, '_blank', 'noopener,noreferrer');
}

export function initializeQuoteModal() {
  const quoteModal = document.getElementById('quote-modal');
  document.getElementById('contact-quote-form')?.addEventListener('submit', event => {
    event.preventDefault();
    sendQuoteToWhatsApp(event.currentTarget);
  });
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

  quoteForm?.addEventListener('submit', event => {
    event.preventDefault();
    sendQuoteToWhatsApp(quoteForm);
    closeQuoteModal();
  });
}
