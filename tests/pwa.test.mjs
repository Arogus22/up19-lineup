import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import vm from 'node:vm';
import { ficheiros, resumosEsperados, versaoEsperada } from '../scripts/versao.mjs';

const publico = (f) => new URL(`../public/${f}`, import.meta.url);
const texto = (f) => readFileSync(publico(f), 'utf8');
const sw = texto('sw.js');

// Corre o sw.js com uma rede simulada e devolve o que ficou guardado.
async function instalar(rede) {
  const guardado = {};
  let instalacao;
  vm.runInNewContext(sw, {
    self: {
      addEventListener: (nome, f) => { if (nome === 'install') f({ waitUntil: (p) => { instalacao = p; } }); },
      skipWaiting: () => {},
    },
    caches: { open: async () => ({ put: async (f, resposta) => { guardado[f] = await resposta.text(); } }) },
    fetch: async (f) => new Response(rede(f)),
    setTimeout: (f) => setImmediate(f),
    crypto, Uint8Array,
  });
  await instalacao;
  return guardado;
}
const real = (f) => readFileSync(publico(f === './' ? 'index.html' : f));

test('o service worker guarda todos os ficheiros publicados', async () => {
  const guardado = await instalar(real);
  assert.deepEqual(Object.keys(guardado).sort(), Object.keys(resumosEsperados()).sort());
  assert.equal(Object.keys(guardado).length, ficheiros.length);
});

test('a meio de uma publicação, espera pelo ficheiro da versão certa', async () => {
  let pedidos = 0;
  const guardado = await instalar((f) => (f === 'styles.css' && (pedidos += 1) < 4 ? 'versão antiga' : real(f)));
  assert.equal(pedidos, 4);
  assert.equal(guardado['styles.css'], texto('styles.css'));
});

test('com a rede a falhar, tenta outra vez', async () => {
  let pedidos = 0;
  const guardado = await instalar((f) => {
    if (f === 'app.js' && (pedidos += 1) < 3) throw new TypeError('sem rede');
    return real(f);
  });
  assert.equal(guardado['app.js'], texto('app.js'));
});

test('se a versão certa nunca chegar, não guarda uma mistura', async () => {
  const guardado = {};
  await assert.rejects(instalar((f) => (f === 'styles.css' ? 'versão antiga' : real(f))).then((g) => Object.assign(guardado, g)), /Não foi possível guardar: styles.css/);
  assert.deepEqual(guardado, {});
});

test('a versão do service worker corresponde aos ficheiros (senão: npm run versao)', () => {
  assert.equal(sw.match(/VERSAO = '(.+?)'/)[1], versaoEsperada());
  const lista = [...sw.match(/FICHEIROS = \{([\s\S]*?)\}/)[1].matchAll(/'(.+?)': '(.+?)'/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(Object.fromEntries(lista), resumosEsperados());
});

test('sem recursos externos e abaixo de 300 KB', () => {
  for (const f of ['index.html', 'styles.css', 'app.js', 'lineup.js', 'sw.js', 'manifest.webmanifest']) {
    assert.doesNotMatch(texto(f), /https?:\/\//, f);
  }
  const total = [...ficheiros, 'sw.js'].reduce((soma, f) => soma + statSync(publico(f)).size, 0);
  assert.ok(total < 300 * 1024, `${total} bytes`);
});

test('os ícones do manifest existem com o tamanho indicado', () => {
  const { icons } = JSON.parse(texto('manifest.webmanifest'));
  for (const { src, sizes } of icons) {
    const png = readFileSync(publico(src));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes, src);
  }
});
