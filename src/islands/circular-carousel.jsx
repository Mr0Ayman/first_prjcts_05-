import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import CircularCarousel from '../../docs/reactbits/CircularCarousel/CircularCarousel.jsx';

function VillaCarousel({ items, onItemClick }) {
  const islandRef = useRef(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const lang = document.documentElement.lang || 'fr';
  const labels = lang === 'fr'
    ? { previous: 'Villa précédente', next: 'Villa suivante', select: 'Voir' }
    : lang === 'es'
      ? { previous: 'Villa anterior', next: 'Villa siguiente', select: 'Ver' }
      : { previous: 'Previous villa', next: 'Next villa', select: 'View' };

  const rotate = (delta) => {
    const carousel = islandRef.current?.querySelector('.circular-carousel');
    if (!carousel) return;
    carousel.focus({ preventScroll: true });
    const key = delta < 0 ? 'ArrowLeft' : 'ArrowRight';
    for (let i = 0; i < Math.abs(delta); i++) {
      carousel.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    }
  };

  const selectIndex = index => {
    let delta = (index - activeRef.current + items.length) % items.length;
    if (delta > items.length / 2) delta -= items.length;
    rotate(delta);
  };

  const changeActive = index => {
    activeRef.current = index;
    setActive(index);
  };

  return (
    <div
      ref={islandRef}
      className="villa-carousel-island"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <CircularCarousel
        items={items}
        preset="cylinder"
        intro="rise"
        cardWidth={300}
        aspectRatio={1.1}
        gap={28}
        autoplay={hovered ? 'off' : 'drift'}
        speed={8}
        direction="left"
        draggable
        snap
        pauseOnHover
        focusOnClick
        captions
        fadeColor="var(--bg-page)"
        onChange={changeActive}
        onItemClick={(_, index) => onItemClick(index)}
        style={{ color: 'var(--text-primary)' }}
      />
      <button className="villa-carousel-arrow is-previous" type="button" aria-label={labels.previous} onClick={() => rotate(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
      </button>
      <button className="villa-carousel-arrow is-next" type="button" aria-label={labels.next} onClick={() => rotate(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
      </button>
      <div className="villa-carousel-dots" role="group" aria-label={labels.select}>
        {items.map((item, index) => (
          <button
            key={item.src}
            className="villa-carousel-dot"
            type="button"
            aria-label={`${labels.select} ${item.title}`}
            aria-pressed={active === index}
            onClick={() => selectIndex(index)}
          />
        ))}
      </div>
    </div>
  );
}

export function mount(root, items, onItemClick) {
  const reactRoot = createRoot(root);
  flushSync(() => reactRoot.render(<VillaCarousel items={items} onItemClick={onItemClick} />));
  return () => reactRoot.unmount();
}
