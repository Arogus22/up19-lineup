// Lineup do Universo Paralello 19, transcrito do programa oficial em papel.
// As datas são de calendário: 01:30 de 28/12 é a madrugada de 27 para 28.
// O programa só indica inícios. O fim de cada set é o início do set ou BREAK seguinte.

const PROGRAMA = {
  main: `
  27/12: 13:00 Swarup | 14:30 Doozie | 16:00 Vintage Culture | 18:00 Alok | 20:00 Alok b2b Vintage Culture | 21:30 Volkoder | 23:30 Victor Ruiz
  28/12: 01:30 Departamento | 03:30 Illusionize | 05:30 DJ Glen b2b Nana Torres | 07:00 BREAK | 15:00 Logica | 16:00 Charlotte de Witte | 18:00 Age of Acid | 19:00 GMS | 20:30 Avalon | 22:00 Ajja
  29/12: 01:00 Burn in Noise | 03:00 Avan7 | 04:30 Eddie Bitar | 06:00 BREAK | 10:00 Ohm | 11:30 Adalamoon | 13:00 V.Falabella | 14:30 Phaxe | 16:00 Blazy | 17:30 Blazy b2b Phaxe | 18:30 Labirinto b2b Macedo | 20:30 Inside Mind | 22:00 Nevermind
  30/12: 00:00 Konebu | 01:30 Dhatri | 03:00 Krapul | 04:30 Garnet | 06:00 BREAK | 10:00 Dharma Ohm | 11:30 Sighter | 13:00 Auravortex | 14:30 Dust Pilots | 16:00 Becker | 17:30 Altruism | 19:00 Spectra Sonics | 20:30 Jumpstreet | 22:00 Shove b2b Abstract Machine
  31/12: 00:00 Yara | 01:30 Umber Vamber | 03:00 Phagos Sonus | 04:30 Gahara | 06:00 BREAK | 08:30 DJ Bosse | 10:00 Capital Monkey | 11:30 Cronocops | 13:00 Porat | 14:30 Fernanda Pistelli | 16:00 Freedom Fighters | 18:00 BREAK | 22:00 Fernanda Pistelli
  01/01: 00:00 Electric Universe | 02:00 Dickster | 04:00 Mad Maxx | 05:30 Djantrix | 07:00 Ekanta | 08:30 Vegas | 10:30 Vermont | 12:00 Pandora | 13:30 Partymonster | 15:00 Querox | 16:30 Sonic Massala | 18:00 Waio | 19:30 Kobot | 21:00 Northen Lights | 22:30 Claudinho Brasil
  02/01: 00:00 GR-87 b2b Cosmic Species | 02:00 BREAK | 07:00 Synthatic | 09:00 Groundbass | 11:00 Emok | 13:00 Morten Granau | 15:00 Sphera | 17:00 Anna b2b Thatha | 19:00 Indira Paganotto | 21:00 Swarup`,
  303: `
  27/12: 14:30 Kitty | 16:00 Ketrin | 17:30 Natascha | 19:00 Néktar | 20:30 Antara | 22:00 Future Frequency | 23:00 Dannmage
  28/12: 00:30 Tinker | 02:00 Dani Gehlen | 03:30 Deshi | 05:00 Tanka | 06:30 Makolly | 08:00 DZP | 09:30 Dang3r | 11:00 Zora | 12:30 Deep Kontakt | 14:00 Max Grillo | 15:30 Zahar | 17:00 Miss Jade | 18:30 Floww | 20:00 BREAK
  29/12: 06:00 Akantha | 07:30 Amonic | 09:00 Mac is Back | 10:30 Ortiz | 12:00 Mel Rose vs Equalized | 13:30 Boop | 15:00 Wavesource | 16:30 Lou-K | 18:00 Wanted | 19:00 Phaxe vs Querox | 20:30 Ish K | 22:00 Perception | 23:30 1200Mics by Riktam (DJ set)
  30/12: 01:00 I460 | 02:30 Magic Kid | 04:00 Kimo vs Alien Egipsyo | 05:30 Sharkodelic | 07:00 Nei Massoriol b2b Magnon | 08:30 FNX | 10:00 Thalles DJ | 11:30 BREAK | 15:00 Sequence | 16:30 Vegas Retro | 18:00 Critical Choice | 19:30 Basscannon | 20:30 Carbon C | 22:00 Wrecked Machines | 23:00 Mack
  31/12: 00:30 Mad Tribe | 02:00 Kamikaze | 03:00 Piero | 04:30 Kenshiro | 06:00 Yamato | 07:30 Fabio Kuick vs Space Trip | 09:00 Luna | 10:30 Special M | 12:00 Soul Shine | 13:30 Schrittmacher | 15:00 Timmi Sun | 16:30 Maquele | 18:00 Hagap vs One Sense | 19:30 BREAK
  01/01: 00:30 Alex Alipe | 02:00 Minimal Criminal | 03:30 Kadum | 05:00 Tijah | 06:30 Ne Yam | 08:00 Diza | 09:30 Front Level | 11:00 FM.GO vs Sonic Soul | 12:30 Rowdy | 14:00 Kabbalah | 15:30 Zarref | 17:00 Clitorock | 18:30 Felipe Bino | 20:00 T-Blue | 21:30 Lovetronics | 23:00 Commander
  02/01: 00:30 Axiuz | 02:00 FLN | 03:00 Skill | 04:30 Txu | 06:00 BREAK | 18:00 Katdu | 19:30 Stringhetta | 21:00 Jhou | 22:30 Roch
  03/01: 00:00 Azura | 01:30 Punk Rocket | 03:00 Santosha vs Xamã | 04:30 Weberly | 05:30 Ian | 07:00 Haze | 08:30 Mental Control | 09:30 Digital Culture | 11:00 Limbu | 12:00 Marian Flow | 13:30 Soul Alignment | 15:00 Ekanta vs Swarup | 16:30 Simone Sun | 18:00 Psykinetic | 19:30 Azys | 21:00 Digoa`,
};

export const PALCOS = [
  { id: 'main', nome: 'Main Floor' },
  { id: '303', nome: '303 Stage' },
];

export const HORA = 3600e3;
const FUSO_BAHIA = -3 * HORA; // UTC-3 todo o ano

// "2026-12-28", "16:30" (hora da Bahia) -> milissegundos
export function instante(data, hora) {
  return Date.parse(`${data}T${hora}:00Z`) - FUSO_BAHIA;
}

const naBahia = (ms) => new Date(ms + FUSO_BAHIA).toISOString();
export const dataDe = (ms) => naBahia(ms).slice(0, 10);
export const horaDe = (ms) => naBahia(ms).slice(11, 16);

function lerPalco(palco) {
  const entradas = PROGRAMA[palco].trim().split('\n').flatMap((linha) => {
    const [dia, resto] = linha.trim().split(/: (.*)/);
    const [dd, mm] = dia.split('/');
    const data = `${mm === '12' ? 2026 : 2027}-${mm}-${dd}`;
    return resto.split(' | ').map((item) => {
      const hora = item.slice(0, 5);
      const nome = item.slice(6);
      return {
        id: `${palco}-${data}-${hora.replace(':', '')}`,
        palco,
        nome,
        pausa: nome === 'BREAK',
        data,
        hora,
        inicio: instante(data, hora),
      };
    });
  });
  // fim = null no último set de cada palco: o programa não o indica
  return entradas.map((e, i) => ({ ...e, fim: entradas[i + 1]?.inicio ?? null }));
}

export const ENTRADAS = Object.fromEntries(PALCOS.map((p) => [p.id, lerPalco(p.id)]));
export const SETS = PALCOS.flatMap((p) => ENTRADAS[p.id]).filter((e) => !e.pausa).sort((a, b) => a.inicio - b.inicio);
export const DIAS = [...new Set(SETS.map((s) => s.data))].sort();

// Duração assumida, só para desenhar e avisar, quando o programa não indica o fim
const FIM_INCERTO = 3 * HORA;
export const fimEstimado = (e) => e.fim ?? e.inicio + FIM_INCERTO;

// O que se passa num palco num dado momento
export function agoraNoPalco(palco, ms) {
  const lista = ENTRADAS[palco];
  const i = lista.findLastIndex((e) => e.inicio <= ms);
  const atual = lista[i] ?? null;
  const seguintes = lista.slice(i + 1);
  let estado = 'toca';
  if (!atual) estado = 'antes';
  else if (atual.pausa) estado = 'pausa';
  else if (atual.fim === null) estado = ms < fimEstimado(atual) ? 'ultimo' : 'terminou';
  return { estado, atual, seguintes };
}

// Entradas de um palco visíveis num dia, incluindo as que vêm da noite anterior
export function entradasDoDia(palco, data) {
  const meiaNoite = instante(data, '00:00');
  return ENTRADAS[palco].filter((e) => e.inicio < meiaNoite + 24 * HORA && fimEstimado(e) > meiaNoite);
}

// Sets marcados que se sobrepõem a este
export function conflitos(set, marcados) {
  return marcados
    .filter((o) => o.id !== set.id && o.inicio < fimEstimado(set) && set.inicio < fimEstimado(o))
    .map((o) => ({ set: o, incerto: set.fim === null || o.fim === null }));
}
