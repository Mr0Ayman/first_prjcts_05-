const form = document.querySelector('[data-villas-filters]');
const cards = [...document.querySelectorAll('[data-villa-card]')];
const emptyState = document.querySelector('[data-villas-empty]');

if (form && cards.length) {
  const groupSelect = form.elements.namedItem('group');
  const eventSelect = form.elements.namedItem('event');

  const filterCards = () => {
    const group = groupSelect.value;
    const eventType = eventSelect.value;
    let visible = 0;

    cards.forEach(card => {
      const matches = (!group || card.dataset.group === group) &&
        (!eventType || JSON.parse(card.dataset.events || '[]').includes(eventType));
      card.hidden = !matches;
      if (matches) visible += 1;
    });

    emptyState.hidden = visible > 0;
  };

  const resolveGroupValue = (raw) => {
    if (!raw || !groupSelect) return '';
    const trimmed = raw.trim();
    if ([...groupSelect.options].some(opt => opt.value === trimmed)) return trimmed;
    const count = Number.parseInt(trimmed, 10);
    if (!Number.isFinite(count) || count <= 0) return '';
    if (count <= 10) return 'up-to-10';
    if (count <= 20) return '11-20';
    if (count <= 40) return '21-40';
    return '41-plus';
  };

  const params = new URLSearchParams(window.location.search);
  const initialEvent = params.get('event')?.trim() || '';
  const initialGuests = params.get('guests') || params.get('group') || '';

  if (initialEvent && eventSelect && [...eventSelect.options].some(opt => opt.value === initialEvent)) {
    eventSelect.value = initialEvent;
  }
  const resolvedGroup = resolveGroupValue(initialGuests);
  if (resolvedGroup && groupSelect) {
    groupSelect.value = resolvedGroup;
  }
  if (initialEvent || resolvedGroup) {
    filterCards();
  }

  form.addEventListener('change', filterCards);
  form.addEventListener('reset', () => requestAnimationFrame(filterCards));
}
