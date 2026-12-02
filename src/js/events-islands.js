/**
 * events-islands.js — lazy ChromaGrid for the events page.
 * Two modes:
 *   "albums"  — one card per album; click opens that album.
 *   "photos"  — one card per photo in the active album; click opens lightbox.
 *
 * Falls back to the existing HTML grid on reduced-motion or load error.
 */

const albumOverview   = document.getElementById('album-overview');
const masonryContainer = document.getElementById('masonry-container');
const dataScript       = document.getElementById('albums-data-json');
const chipsBar         = document.getElementById('album-chips-bar');

// ── Island roots (injected by build script into the section) ────────────────
const overviewIsland = document.getElementById('events-chroma-overview');
const photosIsland   = document.getElementById('events-chroma-photos');

if (!overviewIsland || !photosIsland) {
  // No island mounts → plain HTML already works
  throw new Error('[events-islands] island roots not found, skipping');
}

// ── Parse album data ────────────────────────────────────────────────────────
let albumsData = {};
try {
  const parsed = JSON.parse(dataScript?.textContent || '[]');
  if (Array.isArray(parsed)) {
    parsed.forEach(a => { if (a?.slug) albumsData[a.slug] = a; });
  }
} catch (e) {
  console.warn('[events-islands] could not parse albums JSON', e);
}

const lang = document.documentElement.lang || 'fr';

// ── Helpers ─────────────────────────────────────────────────────────────────
const loadStyle = href => {
  if (document.querySelector(`link[href="${href}"]`)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = href;
    link.onload = resolve; link.onerror = reject;
    document.head.appendChild(link);
  });
};

// prefers-reduced-motion → no spotlight, full color (not bail-out)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// touch device check
const isTouchPrimary = window.matchMedia('(hover: none)').matches;
const revealMode = (reducedMotion || isTouchPrimary) ? 'card' : 'spotlight';

// accent color from theme (--accent or fallback)
const getAccent = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#43887a';

// Map album → ChromaGrid item
const albumToItem = a => {
  const name = typeof a.name === 'object' ? (a.name[lang] || a.name.fr) : (a.name || a.slug);
  return {
    image: a.cover,
    title: name,
    subtitle: `${a.photos?.length ?? 0} photos`,
    accent: getAccent()
  };
};

// Map photo → ChromaGrid item
const photoToItem = (p, albumTitle) => {
  const alt = (typeof p.alt === 'object') ? (p.alt[lang] || p.alt.fr) : (p.alt || albumTitle);
  return {
    image: p.src,
    title: alt,
    subtitle: undefined,
    accent: getAccent()
  };
};

// ── Island state ─────────────────────────────────────────────────────────────
let isLoaded   = false;
let mountFn    = null;
let disposeOverview = null;
let disposePhotos   = null;
let currentAlbumKey = null;

const loadModule = async () => {
  if (isLoaded) return mountFn;
  try {
    await loadStyle('/js/villa-islands-next/chroma-grid.css');
    const mod = await import('./villa-islands-next/chroma-grid.js');
    mountFn = mod.mount;
    isLoaded = true;
    return mountFn;
  } catch (err) {
    console.error('[events-islands] load failed', err);
    return null;
  }
};

// ── Show albums ChromaGrid (overview mode) ───────────────────────────────────
const mountOverview = async () => {
  const mount = await loadModule();
  if (!mount) return;

  const albums = Object.values(albumsData);
  if (!albums.length) return;

  const items = albums.map(albumToItem);

  // Hide plain HTML overview, show island
  albumOverview.setAttribute('data-chroma-hidden', '1');
  albumOverview.style.display = 'none';
  overviewIsland.style.display = 'block';

  disposeOverview?.();
  disposeOverview = mount(
    overviewIsland,
    items,
    idx => {
      const slug = Object.keys(albumsData)[idx];
      if (slug) {
        // Trigger the same activateAlbum path main.js uses
        document.querySelector(`.album-card[data-album-slug="${slug}"]`)?.click();
      }
    },
    { columns: Math.min(albums.length, 4), aspectRatio: '3 / 2', reveal: revealMode }
  );
};

// ── Show photos ChromaGrid (photos mode) ─────────────────────────────────────
const mountPhotos = async (albumKey) => {
  const mount = await loadModule();
  if (!mount) return;

  const album = albumsData[albumKey];
  if (!album?.photos?.length) return;

  const albumTitle = typeof album.name === 'object'
    ? (album.name[lang] || album.name.fr)
    : (album.name || albumKey);

  const items = album.photos.map(p => photoToItem(p, albumTitle));

  // Hide plain HTML masonry, show island
  masonryContainer.setAttribute('data-chroma-hidden', '1');
  masonryContainer.style.setProperty('display', 'none', 'important');
  photosIsland.style.display = 'block';

  disposePhotos?.();
  disposePhotos = mount(
    photosIsland,
    items,
    idx => {
      // Open lightbox at this photo index
      document.dispatchEvent(new CustomEvent('open-photo-viewer', {
        detail: { photos: album.photos, index: idx }
      }));
    },
    { columns: Math.min(album.photos.length, 4), aspectRatio: '3 / 2', reveal: revealMode }
  );
};

// ── Lightbox bridge (same custom event used by main.js) ──────────────────────
// main.js already listens for 'open-photo-viewer' on document — no extra code.

// ── React to album navigation events fired by main.js ───────────────────────
document.addEventListener('album-activated', e => {
  const { albumKey } = e.detail || {};
  if (!albumKey) return;
  currentAlbumKey = albumKey;

  // Unmount overview island if shown
  if (overviewIsland.style.display !== 'none') {
    disposeOverview?.();
    disposeOverview = null;
    overviewIsland.style.display = 'none';
  }

  mountPhotos(albumKey);
});

document.addEventListener('album-overview-shown', () => {
  currentAlbumKey = null;

  // Tear down photos island
  disposePhotos?.();
  disposePhotos = null;
  photosIsland.style.display = 'none';

  // Restore plain masonry (main.js will re-render it)
  masonryContainer.style.removeProperty('display');
  masonryContainer.removeAttribute('data-chroma-hidden');

  mountOverview();
});

// ── Bootstrap on page load ───────────────────────────────────────────────────
if ('IntersectionObserver' in window) {
  const bootObserver = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    bootObserver.disconnect();
    // Check if we're already in a hash-driven album view
    const initialHash = window.location.hash.replace(/^#/, '');
    if (initialHash && albumsData[initialHash]) {
      // photos mode will be triggered by main.js's popstate logic
    } else {
      mountOverview();
    }
  }, { rootMargin: '300px 0px' });
  bootObserver.observe(overviewIsland);
} else {
  mountOverview();
}
