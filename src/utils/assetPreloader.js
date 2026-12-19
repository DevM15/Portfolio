// Lightweight, deduplicated image preloader for critical & secondary portfolio assets.
const preloaded = new Set();

export function preloadImage(src) {
  if (typeof window === 'undefined' || !src || preloaded.has(src)) {
    return Promise.resolve({ src, ok: true });
  }
  preloaded.add(src);

  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve({ src, ok: true });
    img.onerror = () => resolve({ src, ok: false });
    img.src = src;
  });
}

export function preloadImages(urls = []) {
  return Promise.all(urls.map(preloadImage));
}

export function preloadWhenIdle(urls = []) {
  if (typeof window === 'undefined' || !urls.length) return;
  const run = () => preloadImages(urls);
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(run, { timeout: 2000 });
  } else {
    setTimeout(run, 300);
  }
}
