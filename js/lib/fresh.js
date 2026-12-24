// Says so when PlayXplore was updated while this page was open. GitHub sends the time of the last update with every page, so nobody has to do anything for it.
const mine = Date.parse(document.lastModified); let last = Date.now(), told = false;
const look = async () => {
  if (told || document.hidden || Date.now() - last < 60000) return; last = Date.now();
  try { const t = Date.parse((await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' })).headers.get('last-modified')); if (!(t > mine + 1500) || told) return; told = true; } catch { return; }      // no connection: next time
  const box = document.createElement('p'), go = document.createElement('button'), no = document.createElement('button'); box.className = 'fresh no-voice'; box.setAttribute('role', 'status'); go.type = no.type = 'button';
  go.textContent = 'Load it'; no.textContent = '×'; no.setAttribute('aria-label', 'Not now'); go.addEventListener('click', () => location.reload()); no.addEventListener('click', () => box.remove()); box.append('There’s a new version of PlayXplore.', go, no); document.body.append(box);
};
export const watch = () => { document.addEventListener('visibilitychange', look); addEventListener('hashchange', look); setInterval(look, 600000); if (location.hostname === 'localhost') globalThis.lookNow = () => { last = 0; return look(); }; };
