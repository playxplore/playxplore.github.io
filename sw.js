// Keeps LookInside's files in step with each other.
// GitHub lets browsers keep every file for 10 minutes. After an update a visitor could get some old and some new files,
// and pages broke. This worker makes the browser ask "has it changed?" each time. If it hasn't, nothing is downloaded.
// It stores nothing, only covers this folder, and leaves films, pictures, sounds and fonts alone.
const CODE = /(\/|\.html|\.js|\.css|\.json)$/;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// "no-cache" on the answer matters too: browsers also keep files in memory, and would use those without asking here
async function fresh(url) {
  let r = null;      // GitHub sometimes says "busy" (503) for a moment: ask again, twice
  for (let i = 0; i < 3; i++) { try { r = await fetch(url, { cache: 'no-cache' }); } catch (e) { if (i === 2) throw e; } if (r && r.status < 500) break; if (i < 2) await new Promise((ok) => setTimeout(ok, 250 + i * 600)); }
  const headers = new Headers(r.headers);
  headers.set('Cache-Control', 'no-cache');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers });
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope) || !CODE.test(new URL(request.url).pathname)) return;
  e.respondWith(fresh(request.url).catch(() => fetch(request)));      // no connection: use what the browser still has
});
