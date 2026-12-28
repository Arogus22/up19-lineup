import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENTRADAS, SETS, DIAS, agoraNoPalco, conflitos, instante, dataDe, horaDe } from '../public/lineup.js';

const palco = { 'MAIN FLOOR': 'main', '303 STAGE': '303' };
const sets = (p) => ENTRADAS[p].filter((e) => !e.pausa);
const pausas = (p) => ENTRADAS[p].filter((e) => e.pausa);
const acha = (p, data, hora) => ENTRADAS[p].find((e) => e.data === data && e.hora === hora);
const agora = (p, data, hora) => agoraNoPalco(p, instante(data, hora));

test('número de sets e de breaks', () => {
  assert.equal(sets('main').length, 76);
  assert.equal(pausas('main').length, 6);
  assert.equal(sets('303').length, 100);
  assert.equal(pausas('303').length, 4);
  assert.equal(SETS.length, 176);
  assert.deepEqual(DIAS, ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
});

test('dados iguais à transcrição do programa oficial', () => {
  const esperado = { main: [], 303: [] };
  let atual;
  for (const linha of readFileSync(new URL('./programa-oficial.txt', import.meta.url), 'utf8').trim().split('\n')) {
    if (linha.startsWith('#')) { atual = palco[linha.slice(2).trim()]; continue; }
    const m = linha.match(/^(\d\d)\/(\d\d): (.+)$/);
    for (const item of m[3].split('|')) {
      const [, hora, nome] = item.trim().match(/^(\d\d:\d\d) (.+)$/);
      esperado[atual].push([`${m[2] === '12' ? '2026' : '2027'}-${m[2]}-${m[1]}`, hora, nome]);
    }
  }
  for (const p of ['main', '303']) {
    assert.deepEqual(ENTRADAS[p].map((e) => [e.data, e.hora, e.nome]), esperado[p]);
  }
});

test('ordem crescente e ids únicos', () => {
  for (const lista of Object.values(ENTRADAS)) {
    lista.slice(1).forEach((e, i) => assert.ok(e.inicio > lista[i].inicio, e.id));
  }
  assert.equal(new Set(SETS.map((s) => s.id)).size, SETS.length);
});

test('sets de 02/01 no dia certo', () => {
  assert.deepEqual(sets('main').filter((s) => s.data === '2027-01-02').map((s) => s.nome),
    ['GR-87 b2b Cosmic Species', 'Synthatic', 'Groundbass', 'Emok', 'Morten Granau', 'Sphera', 'Anna b2b Thatha', 'Indira Paganotto', 'Swarup']);
  assert.deepEqual(sets('303').filter((s) => s.data === '2027-01-02').map((s) => s.nome),
    ['Axiuz', 'FLN', 'Skill', 'Txu', 'Katdu', 'Stringhetta', 'Jhou', 'Roch']);
  assert.equal(acha('main', '2027-01-02', '07:00').nome, 'Synthatic');
  assert.equal(acha('main', '2027-01-02', '19:00').nome, 'Indira Paganotto');
  assert.equal(acha('main', '2027-01-02', '21:00').nome, 'Swarup');
  assert.equal(acha('303', '2027-01-02', '00:30').nome, 'Axiuz');
  assert.equal(acha('303', '2027-01-02', '18:00').nome, 'Katdu');
});

test('artistas com dois sets no Main Floor', () => {
  assert.equal(sets('main').filter((s) => s.nome === 'Swarup').length, 2);
  assert.equal(sets('main').filter((s) => s.nome === 'Fernanda Pistelli').length, 2);
});

test('horas de fim respeitam breaks e meia-noite', () => {
  const fim = (p, data, hora) => { const { fim } = acha(p, data, hora); return `${dataDe(fim)} ${horaDe(fim)}`; };
  assert.equal(fim('main', '2026-12-28', '05:30'), '2026-12-28 07:00'); // DJ Glen b2b Nana Torres
  assert.equal(fim('main', '2026-12-31', '16:00'), '2026-12-31 18:00'); // Freedom Fighters
  assert.equal(fim('303', '2027-01-02', '04:30'), '2027-01-02 06:00'); // Txu
  assert.equal(fim('main', '2026-12-29', '22:00'), '2026-12-30 00:00'); // Nevermind
  assert.equal(sets('main').at(-1).fim, null);
  assert.equal(sets('303').at(-1).fim, null);
});

test('o que está a tocar agora', () => {
  assert.equal(agora('main', '2026-12-28', '16:30').atual.nome, 'Charlotte de Witte');
  assert.equal(agora('303', '2026-12-28', '16:30').atual.nome, 'Zahar');

  assert.equal(agora('main', '2026-12-29', '00:30').atual.nome, 'Ajja');
  const pausa303 = agora('303', '2026-12-29', '00:30');
  assert.equal(pausa303.estado, 'pausa');
  assert.equal(horaDe(pausa303.atual.fim), '06:00');

  const pausaMain = agora('main', '2026-12-31', '19:00');
  assert.equal(pausaMain.estado, 'pausa');
  assert.equal(horaDe(pausaMain.atual.fim), '22:00');
  assert.equal(agora('303', '2026-12-31', '19:00').atual.nome, 'Hagap vs One Sense');

  assert.equal(agora('main', '2027-01-02', '00:45').atual.nome, 'GR-87 b2b Cosmic Species');
  assert.equal(agora('303', '2027-01-02', '00:45').atual.nome, 'Axiuz');

  assert.equal(agora('main', '2026-12-27', '10:00').estado, 'antes');
  assert.equal(agora('main', '2027-01-02', '22:00').estado, 'ultimo');
  assert.equal(agora('main', '2027-01-03', '12:00').estado, 'terminou');
});

test('conflitos entre sets marcados', () => {
  const charlotte = acha('main', '2026-12-28', '16:00');
  const zahar = acha('303', '2026-12-28', '15:30');
  const gms = acha('main', '2026-12-28', '19:00');
  assert.deepEqual(conflitos(charlotte, [charlotte, zahar, gms]).map((c) => c.set.nome), ['Zahar']);
  // um acaba às 18:00 e o outro começa às 18:00: não é conflito
  assert.equal(conflitos(charlotte, [acha('main', '2026-12-28', '18:00')]).length, 0);
  // o último set não tem fim indicado: o aviso é assinalado como incerto
  assert.equal(conflitos(acha('main', '2027-01-02', '21:00'), [acha('303', '2027-01-02', '22:30')])[0].incerto, true);
});
