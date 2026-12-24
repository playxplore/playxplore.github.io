// The old address has moved. Browsers that still have the worker from before get this one, and it removes itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.registration.unregister()));
