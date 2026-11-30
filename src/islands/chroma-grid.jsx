import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { ChromaGrid } from '../../docs/reactbits/ChromaGrid/ChromaGrid.jsx';

function ChromaGridIsland({ items, onItemClick, columns, aspectRatio, reveal }) {
  // Wrap items to intercept clicks — ChromaGrid uses <a> for items with url,
  // <article> otherwise. We inject a wrapper div over each card via onItemClick.
  const clickableItems = items.map((item, i) => ({
    ...item,
    // Remove any url so ChromaGrid renders <article> not <a>
    url: undefined,
    _index: i
  }));

  return (
    <div
      style={{ cursor: 'pointer' }}
      onClick={e => {
        const card = e.target.closest('.chroma-card');
        if (!card) return;
        // Find card index by DOM position
        const all = card.closest('.chroma-grid-inner')?.querySelectorAll('.chroma-card');
        if (!all) return;
        const idx = Array.from(all).indexOf(card);
        if (idx >= 0) onItemClick(idx);
      }}
      onKeyDown={e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = document.activeElement?.closest?.('.chroma-card');
        if (!card) return;
        const all = card.closest('.chroma-grid-inner')?.querySelectorAll('.chroma-card');
        if (!all) return;
        const idx = Array.from(all).indexOf(card);
        if (idx >= 0) { e.preventDefault(); onItemClick(idx); }
      }}
    >
      <ChromaGrid
        items={clickableItems}
        columns={columns}
        minCardWidth={180}
        gap={12}
        radius={280}
        softness={0.65}
        damping={0.45}
        fadeOut={0.6}
        grayscale={0}
        dim={0.1}
        glow={0.6}
        borderGlow={1}
        reveal={reveal}
        aspectRatio={aspectRatio}
        cardRadius={16}
        showInfo={true}
        frame={false}
        theme="dark"
      />
    </div>
  );
}

export function mount(root, items, onItemClick, { columns = 3, aspectRatio = '3 / 2', reveal = 'spotlight' } = {}) {
  let reactRoot = root._eventsChromaRoot;
  if (!reactRoot) {
    reactRoot = createRoot(root);
    root._eventsChromaRoot = reactRoot;
  }
  flushSync(() => {
    reactRoot.render(
      <ChromaGridIsland
        items={items}
        onItemClick={onItemClick}
        columns={columns}
        aspectRatio={aspectRatio}
        reveal={reveal}
      />
    );
  });
  root.setAttribute('data-chroma-mounted', '1');
  return () => {
    reactRoot.unmount();
    delete root._eventsChromaRoot;
    root.removeAttribute('data-chroma-mounted');
  };
}
