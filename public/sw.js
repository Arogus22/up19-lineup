// Guarda o site todo na primeira visita e responde sempre a partir do que está guardado.
// VERSAO e os resumos em FICHEIROS são gerados: corre "npm run versao" depois de mudar o site.
const VERSAO = '0c3af3a6b4';
const CACHE = `up19-${VERSAO}`;
const FICHEIROS = {
  'app.js': 'e103944435c32630',
  'icons/apple-touch-icon.png': 'd92169af762622eb',
  'icons/icon-192.png': 'f79468be7d409eb6',
  'icons/icon-512.png': '2742ba2be12a4e34',
  'icons/icon-maskable-512.png': '1b0a6090a6de2aa8',
  './': 'd55cf6952ffeaae8',
  'lineup.js': 'cf74ee25c9b63d4f',
  'manifest.webmanifest': 'b05dc8948796e054',
  'styles.css': '5f774621dea2a2a8',
};
const PROCURA = { ignoreSearch: true, ignoreVary: true };

// Durante uma publicação, o servidor pode responder com ficheiros de duas versões.
// Só se aceita o ficheiro com o resumo certo; até lá, volta a pedir.
async function buscar(ficheiro, resumo) {
  for (let tentativa = 1; tentativa <= 12; tentativa += 1) {
    const resposta = await fetch(ficheiro, { cache: 'reload' });
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', await resposta.clone().arrayBuffer()));
    const obtido = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (resposta.ok && obtido.startsWith(resumo)) return [ficheiro, resposta];
    await new Promise((seguir) => setTimeout(seguir, 5000));
  }
  throw new Error(`Versão errada: ${ficheiro}`);
}

self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const certos = await Promise.all(Object.entries(FICHEIROS).map(([f, resumo]) => buscar(f, resumo)));
    const cache = await caches.open(CACHE);
    await Promise.all(certos.map(([f, resposta]) => cache.put(f, resposta)));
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
    const guardados = await Promise.all(Object.keys(FICHEIROS).map((f) => cache.match(f, PROCURA)));
    evento.ports[0].postMessage(guardados.every(Boolean));
  })());
});
