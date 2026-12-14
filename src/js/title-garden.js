// Services roulette: when the "Mariages" card is selected, stems and roses
// grow out of the letters of the title. Original drawing code, inspired by the
// "type grows flowers" idea. Plain canvas, no dependencies.
(() => {
  const title = document.querySelector('.services-moving-title');
  const copy = title && title.closest('.services-moving-copy');
  const link = copy && copy.querySelector('.services-moving-link');
  if (!title || !copy || !link) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 799px)');
  const wantsGarden = () => /\/mariages(-evenements)?\/?$/.test(link.getAttribute('href') || '');

  const canvas = document.createElement('canvas');
  canvas.className = 'title-garden';
  canvas.setAttribute('aria-hidden', 'true');
  copy.prepend(canvas);
  const ctx = canvas.getContext('2d');

  // Rose / leaf palettes (blush, rose, deep red, gold) on the site's navy
  const ROSES = [
    ['#f6d3cf', '#e79aa3', '#b94a63'],
    ['#fbe3d6', '#efb4a0', '#c9667a'],
    ['#f2c3c9', '#d9748b', '#9c2f4f'],
    ['#f1deb4', '#dcb97a', '#a8824a']
  ];
  const STEM = '#9bb08a', LEAF = '#7f9a76';

  const rng = seed => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeBack = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  let plan = [];
  let startTime = 0;
  let raf = 0;
  let visible = true;
  let running = false;
  let dpr = 1;

  const measure = () => {
    const node = title.firstChild;
    if (!node || node.nodeType !== 3) return [];
    const text = node.textContent;
    const range = document.createRange();
    const letters = [];
    let word = 0;
    for (let i = 0; i < text.length; i++) {
      if (/\s/.test(text[i])) { word++; continue; }
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width) letters.push({ i, word, x: r.left + r.width / 2, top: r.top, h: r.height });
    }
    if (!letters.length) return [];
    const firstTop = Math.min(...letters.map(l => l.top));
    return letters.filter(l => l.top < firstTop + l.h * 0.5);
  };

  const build = () => {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    const scale = narrow.matches ? 0.5 : 1;
    const rand = rng(7);
    const letters = measure();
    plan = [];
    letters.forEach((l, n) => {
      // every letter of the first word, then every third letter of the rest
      if (l.word > 0 && n % 3 !== 0) return;
      const r = rand;
      plan.push({
        x: l.x - box.left,
        y0: l.top - box.top + l.h * 0.34,
        H: (70 + r() * 120) * scale,
        amp: (6 + r() * 14) * (r() > 0.5 ? 1 : -1) * scale,
        phase: r() * 6,
        size: (12 + r() * 8) * scale,
        rot: r() * 6.28,
        palette: ROSES[Math.floor(r() * ROSES.length)],
        delay: n * 95 + r() * 140,
        leaves: [0.34 + r() * 0.12, 0.58 + r() * 0.1].map(t => ({ t, side: r() > 0.5 ? 1 : -1, len: (10 + r() * 6) * scale }))
      });
    });
  };

  const stemPoint = (p, t, sway) => ({
    x: p.x + Math.sin(t * 3.2 + p.phase) * p.amp * t + sway * t * t,
    y: p.y0 - t * p.H
  });

  const drawLeaf = (x, y, ang, len, grow) => {
    const l = len * grow;
    if (l < 1) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0);
    ctx.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0);
    ctx.fillStyle = LEAF;
    ctx.globalAlpha = 0.9;
    ctx.fill();
    ctx.restore();
  };

  const drawRose = (x, y, size, bloom, rot, pal) => {
    if (bloom <= 0.02) return;
    const R = size * bloom;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.lineJoin = 'round';
    for (let layer = 0; layer < 4; layer++) {
      const rr = R * (1 - layer * 0.2);
      const petals = layer === 3 ? 3 : 5;
      for (let k = 0; k < petals; k++) {
        const a = layer * 0.7 + (k * Math.PI * 2) / petals;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(rr * 0.9, -rr * 0.55, rr * 1.05, rr * 0.55, 0, rr * 0.2);
        ctx.fillStyle = layer < 2 ? pal[layer] : pal[2];
        ctx.fill();
        ctx.strokeStyle = 'rgba(80,20,40,.28)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = pal[2];
    ctx.fill();
    ctx.restore();
  };

  const draw = now => {
    const el = now - startTime;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    plan.forEach((p, n) => {
      const grow = easeOut(clamp01((el - p.delay) / 1700));
      if (grow <= 0) return;
      const sway = reduced.matches ? 0 : Math.sin(now / 1500 + p.phase + n) * 3 * grow;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      const steps = 28;
      for (let s = 0; s <= steps; s++) {
        const pt = stemPoint(p, (s / steps) * grow, sway);
        if (s === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = STEM;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.stroke();
      p.leaves.forEach(lf => {
        const g = clamp01((grow - lf.t) / 0.25);
        if (g <= 0) return;
        const pt = stemPoint(p, lf.t, sway);
        drawLeaf(pt.x, pt.y, lf.side > 0 ? -0.6 : -Math.PI + 0.6, lf.len, easeOut(g));
      });
      ctx.globalAlpha = 1;
      const bloom = easeBack(clamp01((el - p.delay - 1300) / 900));
      const top = stemPoint(p, grow, sway);
      drawRose(top.x, top.y, p.size, bloom, p.rot + sway * 0.02, p.palette);
    });
    ctx.globalAlpha = 1;
  };

  const loop = now => {
    raf = 0;
    if (!running) return;
    draw(now);
    if (visible && !document.hidden && !reduced.matches) raf = requestAnimationFrame(loop);
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
    raf = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const start = () => {
    stop();
    canvas.hidden = false;
    build();
    if (!plan.length) return;
    running = true;
    if (reduced.matches) {
      startTime = performance.now() - 6000;
      draw(performance.now());
      return;
    }
    startTime = performance.now();
    raf = requestAnimationFrame(loop);
  };

  let pending = 0;
  const sync = () => {
    cancelAnimationFrame(pending);
    // wait for the copy cross-fade to settle so the letters are measured in place
    pending = requestAnimationFrame(() => {
      if (wantsGarden()) start(); else { stop(); canvas.hidden = true; }
    });
  };

  const mo = new MutationObserver(sync);
  mo.observe(title, { childList: true, characterData: true, subtree: true });
  mo.observe(link, { attributes: true, attributeFilter: ['href'] });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible && running && !raf && !reduced.matches) raf = requestAnimationFrame(loop);
    }, { threshold: 0 }).observe(copy);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && running && !raf && !reduced.matches) raf = requestAnimationFrame(loop);
  });
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (wantsGarden()) { const t = startTime; build(); startTime = t; if (reduced.matches) draw(performance.now()); } }, 150);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync); else sync();
})();
