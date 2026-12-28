// Guarda o site todo na primeira visita e responde sempre a partir do que está guardado.
// VERSAO é o resumo dos ficheiros: corre "npm run versao" depois de os mudar.
const VERSAO = 'e52367307e';
const CACHE = `up19-${VERSAO}`;
const FICHEIROS = [
  './',
  'app.js',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'lineup.js',
  'manifest.webmanifest',
  'styles.css',
];
const PROCURA = { ignoreSearch: true, ignoreVary: true };

self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FICHEIROS.map((f) => new Request(f, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    for (const nome of await caches.keys()) {
      if (nome.startsWith('up19-') && nome !== CACHE) await caches.delete(nome);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  evento.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const guardado = await cache.match(request.mode === 'navigate' ? './' : request, PROCURA);
    return guardado ?? fetch(request);
  })());
});

self.addEventListener('message', (evento) => {
  if (evento.data !== 'esta-tudo-guardado') return;
  evento.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const guardados = await Promise.all(FICHEIROS.map((f) => cache.match(f, PROCURA)));
    evento.ports[0].postMessage(guardados.every(Boolean));
  })());
});
