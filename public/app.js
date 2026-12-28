import {
  PALCOS, SETS, DIAS, HORA, instante, dataDe, horaDe, fimEstimado, agoraNoPalco, entradasDoDia, conflitos,
} from './lineup.js';

const $ = (seletor) => document.querySelector(seletor);
const barra = $('#barra');
const conteudo = $('#conteudo');

const NIVEIS = [
  { nome: 'Por marcar', icone: '+' },
  { nome: 'Quero ver', icone: '✓' },
  { nome: 'Imperdível', icone: '★' },
  { nome: 'Se der', icone: '?' },
];
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const PX_HORA = 78;

// ---------- Estado ----------

const guardar = (chave, valor) => { try { localStorage.setItem(`up19:${chave}`, valor); } catch { /* sem armazenamento */ } };
const ler = (chave) => { try { return localStorage.getItem(`up19:${chave}`); } catch { return null; } };

let selecao = {};
try { selecao = JSON.parse(ler('selecao')) ?? {}; } catch { /* seleção ilegível: começa vazia */ }

let dia = null; // null = hoje
let filtro = 'ambos';
let pesquisa = '';
let retirados = new Set(); // desmarcados no ecrã Seleção, visíveis até sair dele
let offline = 'a-guardar';

// ?agora=2026-12-28T16:30 simula a hora da Bahia, para testes
const simulada = new URLSearchParams(location.search).get('agora');
const desvio = (simulada && instante(...simulada.split('T')) - Date.now()) || 0;
const agora = () => Date.now() + desvio;

const nivelDe = (id) => selecao[id] ?? 0;
const marcados = () => SETS.filter((s) => nivelDe(s.id));
const nomePalco = (id) => PALCOS.find((p) => p.id === id).nome;

function hoje() {
  const data = dataDe(agora());
  if (data < DIAS[0]) return DIAS[0];
  return DIAS.includes(data) ? data : DIAS.at(-1);
}

// ---------- Texto ----------

const diaMes = (data) => `${data.slice(8)}/${data.slice(5, 7)}`;
const semana = (data) => SEMANA[new Date(`${data}T00:00Z`).getUTCDay()];
const intervalo = (s) => (s.fim ? `${s.hora} às ${horaDe(s.fim)}` : `${s.hora}, fim não indicado`);
const semAcentos = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function duracao(ms) {
  const min = Math.max(1, Math.ceil(ms / 60e3));
  const h = Math.floor(min / 60);
  return h ? `${h}h${String(min % 60).padStart(2, '0')}` : `${min} min`;
}

// ---------- Peças ----------

const marca = (nivel) => `<span class="marca" aria-hidden="true">${NIVEIS[nivel].icone}</span>`;

function rotulo(s) {
  return `${s.nome}, ${nomePalco(s.palco)}, ${diaMes(s.data)}, ${intervalo(s)}. ${NIVEIS[nivelDe(s.id)].nome}. Tocar para mudar.`;
}

function linha(s, { data = s.data, extra = '', comPalco = true, comDia = false } = {}) {
  const ms = agora();
  const ontem = s.data !== data;
  const tempo = fimEstimado(s) <= ms ? 'passou' : s.inicio <= ms ? 'toca' : '';
  const outroDia = comDia && s.data !== dataDe(ms) && `${semana(s.data)}, ${diaMes(s.data)}`;
  const notas = [outroDia, comPalco && nomePalco(s.palco), ontem && 'desde a noite anterior', tempo === 'toca' && 'a tocar'].filter(Boolean).join(' · ');
  if (s.pausa) {
    return `<div class="linha pausa ${tempo}" data-palco="${s.palco}">
      <span class="hora">${s.hora}</span>
      <span class="nome">Break<small>${comPalco ? `${nomePalco(s.palco)} · ` : ''}volta às ${horaDe(s.fim)}</small></span>
    </div>`;
  }
  const nivel = nivelDe(s.id);
  return `<button type="button" class="linha ${tempo}" data-id="${s.id}" data-palco="${s.palco}" data-nivel="${nivel}" aria-label="${rotulo(s)}">
    <span class="hora">${s.hora}<small>${s.fim ? horaDe(s.fim) : ''}</small></span>
    <span class="nome">${s.nome}${notas && `<small>${notas}</small>`}${extra}</span>
    ${marca(nivel)}
  </button>`;
}

const barraDias = () => `<div class="dias" role="group" aria-label="Dia">${DIAS.map((d) => `
  <button type="button" data-dia="${d}" aria-pressed="${d === (dia ?? hoje())}" class="${d === dataDe(agora()) ? 'hoje' : ''}">
    <small>${semana(d)}</small>${d.slice(8)}</button>`).join('')}</div>`;

function botaoDiaSeguinte(data) {
  const seguinte = DIAS[DIAS.indexOf(data) + 1];
  return seguinte ? `<button type="button" class="botao seguinte" data-dia="${seguinte}">Ver ${semana(seguinte)}, ${diaMes(seguinte)}</button>` : '';
}

// ---------- Ecrã Agora ----------

function cartao({ id, nome }) {
  const ms = agora();
  const { estado, atual, seguintes } = agoraNoPalco(id, ms);
  const volta = seguintes[0];
  let corpo;
  if (estado === 'toca') {
    const parte = ((ms - atual.inicio) / (atual.fim - atual.inicio)) * 100;
    corpo = `<button type="button" class="atual" data-id="${atual.id}" data-nivel="${nivelDe(atual.id)}" aria-label="${rotulo(atual)}">
        <strong>${atual.nome}</strong>${marca(nivelDe(atual.id))}
      </button>
      <div class="progresso"><i style="width:${parte.toFixed(1)}%"></i></div>
      <p class="detalhe"><span>${atual.hora} às ${horaDe(atual.fim)}</span><span>faltam ${duracao(atual.fim - ms)}</span></p>`;
  } else if (estado === 'pausa') {
    corpo = `<strong class="parado">Em break</strong>
      <p class="detalhe"><span>Volta às ${horaDe(atual.fim)}</span><span>faltam ${duracao(atual.fim - ms)}</span></p>`;
  } else if (estado === 'antes') {
    corpo = `<strong class="parado">Ainda não abriu</strong>
      <p class="detalhe"><span>Abre a ${diaMes(volta.data)} às ${volta.hora}</span><span>faltam ${duracao(volta.inicio - ms)}</span></p>`;
  } else if (estado === 'ultimo') {
    corpo = `<button type="button" class="atual" data-id="${atual.id}" data-nivel="${nivelDe(atual.id)}" aria-label="${rotulo(atual)}">
        <strong>${atual.nome}</strong>${marca(nivelDe(atual.id))}
      </button>
      <p class="detalhe"><span>Desde as ${atual.hora}</span><span>último set, fim não indicado</span></p>`;
  } else {
    corpo = '<strong class="parado">Programa terminado</strong>';
  }
  const lista = seguintes.slice(0, 2).map((s) => linha(s, { comPalco: false })).join('');
  return `<section class="cartao" data-palco="${id}">
    <h2>${nome}</h2>${corpo}
    ${lista && `<h3>A seguir</h3>${lista}`}
  </section>`;
}

const OFFLINE = {
  'a-guardar': 'A guardar para usar offline. Não feches a app.',
  pronto: 'Pronto para usar offline',
  falhou: 'Ainda não ficou guardado. Abre outra vez com rede.',
  sem: 'Este browser não permite usar offline.',
};

function ecraAgora() {
  const proximos = marcados().filter((s) => s.inicio > agora()).slice(0, 3);
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `<p class="offline ${offline}">${OFFLINE[offline]}</p>
    ${PALCOS.map(cartao).join('')}
    <section>
      <h2>A seguir na tua seleção</h2>
      ${proximos.map((s) => linha(s, { comDia: true })).join('') || `<p class="vazio">Toca num set para o marcar. Cada toque muda a marca:
        ✓ Quero ver, ★ Imperdível, ? Se der, e volta ao início.</p>`}
    </section>
    <p class="nota">Horários do programa oficial em papel. O festival pode mudá-los.</p>
    ${instalada ? '' : `<details>
      <summary>Instalar no telemóvel</summary>
      <p><b>iPhone:</b> abre este site no Safari, toca em Partilhar e depois em «Adicionar ao ecrã principal».</p>
      <p><b>Android:</b> abre no Chrome, toca no menu ⋮ e depois em «Adicionar ao ecrã principal».</p>
      <p>Depois abre uma vez pelo ícone, ainda com rede, e espera por «Pronto para usar offline». Marca os teus sets já na app instalada.</p>
    </details>`}`;
}

// ---------- Ecrã Lista ----------

const barraLista = () => `<div class="fixa">${barraDias()}
  <div class="filtros">
    <div class="segmentos" role="group" aria-label="Palco">
      ${[['ambos', 'Ambos'], ['main', 'Main'], ['303', '303']].map(([id, nome]) =>
        `<button type="button" data-filtro="${id}" aria-pressed="${filtro === id}">${nome}</button>`).join('')}
    </div>
    <input id="pesquisa" type="search" placeholder="Procurar artista" aria-label="Procurar artista" autocomplete="off" autocorrect="off" spellcheck="false">
  </div></div>`;

function ecraLista() {
  const palcos = PALCOS.filter((p) => filtro === 'ambos' || p.id === filtro).map((p) => p.id);
  if (pesquisa.trim()) {
    const termo = semAcentos(pesquisa.trim());
    const achados = SETS.filter((s) => palcos.includes(s.palco) && semAcentos(s.nome).includes(termo));
    return porDias(achados) || '<p class="vazio">Nenhum artista com esse nome nestes palcos.</p>';
  }
  const data = dia ?? hoje();
  const entradas = palcos.flatMap((p) => entradasDoDia(p, data)).sort((a, b) => a.inicio - b.inicio);
  return (entradas.map((e) => linha(e, { data })).join('') || '<p class="vazio">Sem sets neste palco neste dia.</p>') + botaoDiaSeguinte(data);
}

function porDias(sets, opcoes = () => ({})) {
  return DIAS.map((d) => {
    const doDia = sets.filter((s) => s.data === d);
    return doDia.length ? `<h2 class="data">${semana(d)}, ${diaMes(d)}</h2>${doDia.map((s) => linha(s, opcoes(s))).join('')}` : '';
  }).join('');
}

// ---------- Ecrã Timeline ----------

const barraTimeline = () => `<div class="fixa">${barraDias()}
  <div class="colunas">${PALCOS.map((p) => `<b data-palco="${p.id}">${p.nome}</b>`).join('')}</div></div>`;

function ecraTimeline() {
  const data = dia ?? hoje();
  const colunas = PALCOS.map((p) => ({ ...p, entradas: entradasDoDia(p.id, data) }));
  // os sets que atravessam a meia-noite aparecem inteiros nos dois dias; só os breaks são cortados
  const sets = colunas.flatMap((c) => c.entradas).filter((e) => !e.pausa);
  const topo = Math.floor(Math.min(...sets.map((e) => e.inicio)) / HORA) * HORA;
  const fim = Math.max(...sets.map(fimEstimado));
  const y = (ms) => ((ms - topo) / HORA) * PX_HORA;
  const ms = agora();

  const horas = [];
  for (let h = topo; h < fim; h += HORA) horas.push(`<span class="marco" style="top:${y(h)}px">${horaDe(h) === '00:00' ? `<b>${diaMes(dataDe(h))}</b>` : ''}${horaDe(h)}</span>`);

  const bloco = (e) => {
    const de = Math.max(e.inicio, topo);
    const ate = Math.min(fimEstimado(e), fim);
    const estilo = `style="top:${y(de) + 1}px;height:${y(ate) - y(de) - 2}px"`;
    const passou = fimEstimado(e) <= ms ? 'passou' : '';
    if (e.pausa) return `<div class="bloco pausa ${passou}" ${estilo}>Break${ate - de < HORA ? '' : `<small>até às ${horaDe(e.fim)}</small>`}</div>`;
    const nivel = nivelDe(e.id);
    return `<button type="button" class="bloco ${passou}" ${estilo} data-id="${e.id}" data-nivel="${nivel}" aria-label="${rotulo(e)}">
      <small>${e.hora}${nivel ? ` ${NIVEIS[nivel].icone}` : ''}</small>${e.nome}</button>`;
  };

  return `<div class="grelha" style="height:${y(fim)}px">${horas.join('')}
    ${colunas.map((c) => `<div class="coluna" data-palco="${c.id}">${c.entradas.map(bloco).join('') || '<p class="vazio">Sem sets neste dia.</p>'}</div>`).join('')}
    ${ms >= topo && ms < fim ? `<div class="linha-agora" style="top:${y(ms)}px"><b>${horaDe(ms)}</b></div>` : ''}
  </div>${botaoDiaSeguinte(data)}`;
}

// ---------- Ecrã Seleção ----------

function ecraSelecao() {
  const escolhidos = marcados();
  const visiveis = SETS.filter((s) => nivelDe(s.id) || retirados.has(s.id));
  if (!visiveis.length) {
    return '<p class="vazio">Ainda não marcaste nada. Vai à Lista ou à Timeline e toca nos sets que queres ver.</p>';
  }
  return porDias(visiveis, (s) => ({
    extra: nivelDe(s.id) ? conflitos(s, escolhidos).map(({ set, incerto }) =>
      `<em>${incerto ? 'Pode coincidir' : 'Coincide'} com ${set.nome} (${nomePalco(set.palco)}, ${intervalo(set)})</em>`).join('') : '',
  }));
}

// ---------- Desenho e navegação ----------

const ECRAS = {
  agora: { barra: () => '', corpo: ecraAgora },
  lista: { barra: barraLista, corpo: ecraLista },
  timeline: { barra: barraTimeline, corpo: ecraTimeline },
  selecao: { barra: () => '', corpo: ecraSelecao },
};
const ecra = () => (location.hash.slice(1) in ECRAS ? location.hash.slice(1) : 'agora');

function desenhar() {
  const foco = conteudo.contains(document.activeElement) && document.activeElement.dataset.id;
  conteudo.innerHTML = ECRAS[ecra()].corpo();
  if (foco) conteudo.querySelector(`[data-id="${foco}"]`)?.focus({ preventScroll: true });
  $('#relogio').textContent = horaDe(agora());
  const total = marcados().length;
  $('#contagem').textContent = total;
  $('#contagem').hidden = !total;
}

function desenharBarra() {
  barra.innerHTML = ECRAS[ecra()].barra();
  if ($('#pesquisa')) $('#pesquisa').value = pesquisa;
}

function irParaAgora() {
  const alvo = (dia ?? hoje()) === dataDe(agora()) && !pesquisa
    && conteudo.querySelector('.linha-agora, .linha:not(.passou)');
  if (!alvo) return scrollTo(0, 0);
  const margem = barra.offsetHeight + (alvo.matches('.linha-agora') ? innerHeight * 0.25 : 8);
  scrollTo(0, alvo.getBoundingClientRect().top + scrollY - margem);
}

function abrir() {
  const atual = ecra();
  dia = null;
  pesquisa = '';
  retirados = new Set();
  document.body.dataset.ecra = atual;
  document.querySelectorAll('.menu a').forEach((a) => {
    if (a.hash === `#${atual}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  desenharBarra();
  desenhar();
  if (atual === 'lista' || atual === 'timeline') irParaAgora();
  else scrollTo(0, 0);
}

let relogioAviso;
function avisar(texto) {
  const aviso = $('#aviso');
  aviso.textContent = texto;
  aviso.classList.add('visivel');
  clearTimeout(relogioAviso);
  relogioAviso = setTimeout(() => aviso.classList.remove('visivel'), 1800);
}

function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  $('#tema').textContent = tema === 'sol' ? '☾ Noite' : '☀︎ Sol';
  $('#tema').setAttribute('aria-label', tema === 'sol' ? 'Mudar para modo Noite' : 'Mudar para modo Sol, de alto contraste');
  $('meta[name=theme-color]').content = tema === 'sol' ? '#ffffff' : '#0d0a14';
}

$('#tema').addEventListener('click', () => {
  const tema = document.documentElement.dataset.tema === 'sol' ? 'noite' : 'sol';
  guardar('tema', tema);
  aplicarTema(tema);
});

function mudarDia(data) {
  dia = data;
  pesquisa = '';
  desenharBarra();
  desenhar();
  irParaAgora();
}

conteudo.addEventListener('click', (evento) => {
  const outroDia = evento.target.closest('[data-dia]')?.dataset.dia;
  if (outroDia) return mudarDia(outroDia);
  const id = evento.target.closest('[data-id]')?.dataset.id;
  if (!id) return;
  const nivel = (nivelDe(id) + 1) % NIVEIS.length;
  if (nivel) selecao[id] = nivel;
  else {
    delete selecao[id];
    if (ecra() === 'selecao') retirados.add(id);
  }
  guardar('selecao', JSON.stringify(selecao));
  desenhar();
  avisar(`${SETS.find((s) => s.id === id).nome}: ${nivel ? NIVEIS[nivel].nome : 'marca retirada'}`);
});

barra.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button');
  if (!botao) return;
  const { dia: d, filtro: f } = botao.dataset;
  if (f) filtro = f;
  if (d) mudarDia(d);
  else { desenharBarra(); desenhar(); irParaAgora(); }
  barra.querySelector(d ? `[data-dia="${d}"]` : `[data-filtro="${f}"]`).focus({ preventScroll: true });
});

barra.addEventListener('input', (evento) => {
  pesquisa = evento.target.value;
  desenhar();
  if (pesquisa) scrollTo(0, 0);
  else irParaAgora();
});

document.querySelector('.menu').addEventListener('click', (evento) => {
  // tocar no ecrã já aberto volta à hora atual
  if (evento.target.closest('a')?.hash === `#${ecra()}`) { evento.preventDefault(); abrir(); }
});
addEventListener('hashchange', abrir);

let minuto = horaDe(agora());
function acertarHora() {
  if (document.hidden || horaDe(agora()) === minuto) return;
  minuto = horaDe(agora());
  desenhar();
}
setInterval(acertarHora, 5000);

// ---------- Offline ----------

function mudarOffline(estado) {
  offline = estado;
  if (ecra() === 'agora') desenhar();
}

async function confirmarOffline() {
  const { active } = await navigator.serviceWorker.ready;
  const canal = new MessageChannel();
  canal.port1.onmessage = ({ data }) => mudarOffline(data ? 'pronto' : 'falhou');
  active.postMessage('esta-tudo-guardado', [canal.port2]);
}

async function prepararOffline() {
  if (!('serviceWorker' in navigator)) return mudarOffline('sem');
  const jaTinha = Boolean(navigator.serviceWorker.controller);
  let registo;
  try {
    registo = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  } catch {
    // sem rede, o registo falha mas a versão guardada continua válida
    if (!jaTinha) return mudarOffline('falhou');
  }
  registo?.installing?.addEventListener('statechange', (e) => {
    if (e.target.state === 'redundant' && !registo.active) mudarOffline('falhou');
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    confirmarOffline();
    if (jaTinha) avisar('Lineup atualizado. A versão nova abre da próxima vez.');
  });
  navigator.storage?.persist?.();
  confirmarOffline();
}

function repetirOffline() {
  if (offline !== 'falhou') return;
  mudarOffline('a-guardar');
  prepararOffline();
}

document.addEventListener('visibilitychange', async () => {
  if (document.hidden) return;
  acertarHora();
  repetirOffline();
  (await navigator.serviceWorker?.getRegistration())?.update().catch(() => {});
});
addEventListener('online', repetirOffline);

if (desvio) $('#relogio-nota').textContent = 'hora simulada';
aplicarTema(document.documentElement.dataset.tema);
abrir();
prepararOffline();
