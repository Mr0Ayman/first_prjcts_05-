import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import CircularCarousel from '../../docs/reactbits/CircularCarousel/CircularCarousel.jsx';

const shortest = (delta, count) => {
  const wrapped = ((delta % count) + count) % count;
  return wrapped > count / 2 ? wrapped - count : wrapped;
};

const villaType = title => {
  const name = title.trim().toLocaleLowerCase();
  if (name.startsWith('villa')) return 'Villa';
  if (name.startsWith('riad')) return 'Riad';
  if (name.startsWith('palais')) return 'Palais';
  if (name.startsWith('jardin')) return 'Jardin';
  return 'Domaine';
};

function VillaCarousel({ villas }) {
  const islandRef = useRef(null);
  const activeRef = useRef(0);
  const closeTimer = useRef(0);
  const flipTimer = useRef(0);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [pending, setPending] = useState(false);
  const [opened, setOpened] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [cardWidth, setCardWidth] = useState(() => Math.max(240, Math.min(460, window.innerWidth * 0.34)));
  const items = useMemo(() => villas.length >= 12
    ? villas
    : Array.from({ length: 12 }, (_, index) => ({ ...villas[index % villas.length], ariaHidden: index >= villas.length })), [villas]);
  const lang = document.documentElement.lang || 'fr';
  const labels = lang === 'fr'
    ? { previous: 'Villa précédente', next: 'Villa suivante', select: 'Voir', close: 'Fermer', quote: 'Demander un devis', price: 'Prix sur demande' }
    : lang === 'es'
      ? { previous: 'Villa anterior', next: 'Villa siguiente', select: 'Ver', close: 'Cerrar', quote: 'Solicitar presupuesto', price: 'Precio bajo consulta' }
      : { previous: 'Previous villa', next: 'Next villa', select: 'View', close: 'Close', quote: 'Request a quote', price: 'Price on request' };
  const touchOnly = window.matchMedia?.('(hover: none), (pointer: coarse)').matches;

  useEffect(() => {
    const resize = () => setCardWidth(Math.max(240, Math.min(460, window.innerWidth * 0.34)));
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    islandRef.current?.querySelectorAll('.circular-carousel__card').forEach((card, index) => {
      card.classList.toggle('villa-card-active', index === active);
      card.setAttribute('data-villa-title', items[index]?.title || '');
      card.setAttribute('data-villa-type', villaType(items[index]?.title || ''));
    });
  }, [active, items]);

  useEffect(() => {
    const carousel = islandRef.current?.querySelector('.circular-carousel');
    if (!carousel) return;
    carousel.querySelectorAll('.circular-carousel__card').forEach(card => {
      card.classList.remove('villa-card-center', 'villa-neighbor-left', 'villa-neighbor-right');
    });
    if (opened) {
      carousel.classList.add('villa-carousel-is-open');
      carousel.querySelector(`[data-cc-index="${opened.index}"]`)?.classList.add('villa-card-center');
      carousel.querySelector(`[data-cc-index="${(opened.index + items.length - 1) % items.length}"]`)?.classList.add('villa-neighbor-left');
      carousel.querySelector(`[data-cc-index="${(opened.index + 1) % items.length}"]`)?.classList.add('villa-neighbor-right');
    } else {
      carousel.classList.remove('villa-carousel-is-open');
    }
  }, [opened, items.length]);

  useEffect(() => {
    if (!opened) return undefined;
    const closeOnEscape = event => {
      if (event.key === 'Escape') closeCard();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [opened]);

  const rotate = delta => {
    const carousel = islandRef.current?.querySelector('.circular-carousel');
    if (!carousel || !delta) return;
    carousel.focus({ preventScroll: true });
    const key = delta < 0 ? 'ArrowLeft' : 'ArrowRight';
    for (let i = 0; i < Math.abs(delta); i++) carousel.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  };

  const targetOriginal = index => {
    let target = activeRef.current;
    let distance = Infinity;
    items.forEach((_, candidate) => {
      if (candidate % villas.length !== index) return;
      const nextDistance = Math.abs(shortest(candidate - activeRef.current, items.length));
      if (nextDistance < distance) { target = candidate; distance = nextDistance; }
    });
    rotate(shortest(target - activeRef.current, items.length));
  };

  const openCard = (item, index) => {
    if (opened || pending) return;
    const delta = shortest(index - activeRef.current, items.length);
    setPending(true);
    rotate(delta);
    window.setTimeout(() => {
      const photo = islandRef.current?.querySelector(`[data-cc-index="${index}"] .circular-carousel__photo`);
      if (!photo) { setPending(false); return; }
      const rect = photo.getBoundingClientRect();
      setOpened({ item: villas[index % villas.length], index, rect });
      setPending(false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setExpanded(true);
          flipTimer.current = window.setTimeout(() => setFlipped(true), 320);
        });
      });
    }, Math.max(80, Math.abs(delta) * 300));
  };

  const closeCard = () => {
    if (!opened || closeTimer.current) return;
    window.clearTimeout(flipTimer.current);
    const photo = islandRef.current?.querySelector(`[data-cc-index="${opened.index}"] .circular-carousel__photo`);
    const rect = photo?.getBoundingClientRect() || opened.rect;
    setOpened(current => current && { ...current, rect });
    setFlipped(false);
    setExpanded(false);
    closeTimer.current = window.setTimeout(() => {
      setOpened(null);
      closeTimer.current = 0;
    }, 720);
  };

  const changeActive = index => {
    activeRef.current = index;
    setActive(index);
  };

  const handleTilt = event => {
    if (touchOnly || !expanded) return;
    const box = event.currentTarget.getBoundingClientRect();
    setTilt({ x: ((event.clientX - box.left) / box.width - 0.5) * 16, y: (0.5 - (event.clientY - box.top) / box.height) * 16 });
  };

  const openedStyle = opened ? {
    '--villa-start-left': `${opened.rect.left}px`,
    '--villa-start-top': `${opened.rect.top}px`,
    '--villa-start-width': `${opened.rect.width}px`,
    '--villa-start-height': `${opened.rect.height}px`,
    '--villa-card-width': `${cardWidth}px`,
    '--villa-card-height': `${cardWidth * 3 / 2}px`,
    '--villa-tilt-x': `${tilt.x}deg`,
    '--villa-tilt-y': `${tilt.y}deg`
  } : undefined;

  return (
    <div ref={islandRef} className="villa-carousel-island" onMouseEnter={() => setHovered(true)} onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}>
      <CircularCarousel
        items={items}
        preset="cylinder"
        curve={0}
        intro="rise"
        cardWidth={cardWidth}
        aspectRatio={2 / 3}
        gap={28}
        perspective={1600}
        autoplay={opened || pending || hovered ? 'off' : 'drift'}
        speed={8}
        direction="left"
        draggable
        snap
        pauseOnHover
        focusOnClick={false}
        depthFade={0}
        cornerRadius={12}
        captions={false}
        fadeColor="transparent"
        onChange={changeActive}
        onItemClick={openCard}
        style={{ color: 'var(--text-primary)', '--cc-card-width': `${cardWidth}px`, '--cc-card-height': `${cardWidth * 3 / 2}px` }}
      />
      <button className="villa-carousel-arrow is-previous" type="button" aria-label={labels.previous} onClick={() => rotate(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
      </button>
      <button className="villa-carousel-arrow is-next" type="button" aria-label={labels.next} onClick={() => rotate(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
      </button>
      <div className="villa-carousel-dots" role="group" aria-label={labels.select}>
        {villas.map((villa, index) => (
          <button key={`${villa.src}-${index}`} className="villa-carousel-dot" type="button" aria-label={`${labels.select} ${villa.title}`} aria-pressed={active % villas.length === index} onClick={() => targetOriginal(index)} />
        ))}
      </div>
      {opened && (
        <div className="villa-flip-layer" onClick={event => { if (event.target === event.currentTarget) closeCard(); }}>
          <div className={`villa-flip-position${expanded ? ' is-expanded' : ''}`} style={openedStyle}>
            <div className="villa-tilt-wrap" onPointerMove={handleTilt}>
              <div className={`villa-flip-card${flipped ? ' is-flipped' : ''}${touchOnly ? ' is-touch' : ''}`}>
                <div className="villa-flip-face villa-flip-front" data-villa-title={opened.item.title} data-villa-type={villaType(opened.item.title)}><img src={opened.item.src} alt={opened.item.alt} /></div>
                <div className="villa-flip-face villa-flip-back">
                  <button className="villa-flip-close" type="button" aria-label={labels.close} onClick={closeCard}>×</button>
                  <h3>{opened.item.title}</h3>
                  <p>{opened.item.description}</p>
                  <p className="villa-flip-price">{labels.price}</p>
                  <button className="villa-flip-quote js-open-quote" type="button" onClick={() => document.querySelector('.js-open-quote:not(.villa-flip-quote)')?.click()}>{labels.quote}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function mount(root, villas) {
  const reactRoot = createRoot(root);
  flushSync(() => reactRoot.render(<VillaCarousel villas={villas} />));
  return () => reactRoot.unmount();
}
