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

  form.addEventListener('change', filterCards);
  form.addEventListener('reset', () => requestAnimationFrame(filterCards));
}
