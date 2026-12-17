const CACHE_NAME = 'cobreath-v3';

// Install
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll([
        '/',
        '/product',
        '/stylesheets/style.css',
        '/stylesheets/product.css',
        '/images/logo.png',
        '/images/hero-background.png'
      ]);
    })
  );
});

// Activate
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key =>
          key.startsWith('cobreath-') &&
          key !== CACHE_NAME
        ).map(key => caches.delete(key))
      );
    })
  );
});

// Fetch
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Network First
  if (url.pathname === '/' || url.pathname === '/product') {
    event.respondWith(
      fetch(request).catch(() => caches.match(request))
    );
  }

  // Cache First
  else if (
    url.pathname.startsWith('/stylesheets/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/javascripts/')
  ) {
    event.respondWith(
      caches.match(request).then(async cached => {
        if (cached) return cached;

        const response = await fetch(request);

        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }

        return response;
      })
    );
  }
});