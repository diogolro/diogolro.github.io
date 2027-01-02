// Garde l'appli dans le téléphone. Changer VERSION à chaque mise en ligne.
const VERSION = 'maroc-4';
const FICHIERS = ['./', 'index.html', 'donnees.js', 'scenes.js', 'appli.js', 'manifest.webmanifest', 'icone-180.png', 'icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(FICHIERS.map(f => new Request(f, {cache: 'reload'}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  // Le domaine héberge d'autres pages : ne supprimer que les anciennes versions de cette appli.
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('maroc-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // L'itinéraire publié : toujours demandé au réseau, l'appli gère son absence.
  if (u.pathname.endsWith('/plan.json')) return;
  e.respondWith(
    caches.open(VERSION).then(c =>
      c.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request))
    )
  );
});
