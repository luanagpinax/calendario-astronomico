/* Estrelário · núcleo compartilhado dos protótipos imersivos (versões A e B).
   Dados reais de 2027 (fontes em eventos-2027.md), cidades, fases da Lua vistas do sul,
   imagens com crédito, roteador simples e preferências de movimento. */
(function () {
  'use strict';

  // "Hoje" no protótipo: terça, 29 de dezembro de 2026, 21h04 (horário de Brasília).
  var TODAY = { y: 2026, m: 11, d: 29, h: 21, mi: 4 };

  var MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var WEEK = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var WEEK_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  /* Eventos de jan a mar de 2027. Horários em Brasília (UTC−3).
     vis: 'vis' visível aqui, 'part' parcial aqui, 'notv' não visível aqui.
     body/rise/set servem à versão B (posição no arco do céu); shape serve à versão A (adesivo). */
  var EVENTS = [
    { id: 'quad', name: 'Quadrântidas', kind: 'Chuva de meteoros', y: 2027, m: 0, d: 4, h: 0, mi: 25, vis: 'notv', timeLabel: 'Pico', media: 'meteoros', shape: 'meteor', body: 'meteor', rise: 0, set: 6, type: 'chu',
      local: 'Os meteoros parecem sair de um ponto do céu muito ao norte, que quase não sobe no céu do Brasil.',
      tip: 'Para quem está no Brasil, vale mais esperar as Eta-Aquáridas, em maio.' },
    { id: 'luanova', name: 'Lua nova', kind: 'Fase da Lua', y: 2027, m: 0, d: 7, h: 17, mi: 24, vis: 'vis', timeLabel: 'Fase às', media: 'fases', shape: 'newmoon', body: 'moon', phase: 0, rise: 6, set: 18, type: 'lua',
      local: 'A Lua fica entre a Terra e o Sol e não aparece no céu.',
      tip: 'Noites sem Lua são as melhores para ver estrelas.', quiet: true },
    { id: 'superlua', name: 'Superlua', kind: 'Superlua', y: 2027, m: 0, d: 22, text: 'Ao anoitecer', vis: 'vis', media: 'superlua', shape: 'supermoon', body: 'moon', phase: 0.5, rise: 18.5, set: 30.5, best: 19.5, type: 'sup',
      local: 'É a Lua cheia mais próxima da Terra no mês. À noite ela nasce no leste, perto do pôr do sol.',
      tip: 'Perto do horizonte ela parece ainda maior. Não precisa de equipamento.' },
    { id: 'eclipse', name: 'Eclipse solar anular', kind: 'Eclipse', y: 2027, m: 1, d: 6, h: 13, mi: 0, about: true, vis: 'part', media: 'anular', shape: 'ring', body: 'sun', rise: 5.6, set: 18.8, best: 13, cover: 84, type: 'ecl', danger: true,
      local: 'Daqui a Lua cobre boa parte do Sol, cerca de 84% no Rio de Janeiro. O anel completo só aparece mais ao sul, no Chile, na Argentina e no Uruguai.',
      tip: 'Nunca olhe direto para o Sol, nem de óculos escuros. Use óculos próprios para eclipse ou projete a imagem do Sol num papel.' },
    { id: 'penumbral', name: 'Superlua e eclipse penumbral', kind: 'Eclipse', y: 2027, m: 1, d: 20, h: 20, mi: 13, about: true, vis: 'vis', media: 'penumbral', shape: 'penumbral', body: 'moon', phase: 0.5, rise: 18.3, set: 30.3, best: 20.2, type: 'ecl',
      local: 'Na noite da superlua, a Lua escurece de leve. O máximo é por volta das 20h13.',
      tip: 'O escurecimento é sutil. Compare o brilho da Lua no começo da noite e no máximo.' }
  ];

  // Fases principais (USNO, horário de Brasília): [mês, dia, tipo]
  var PHASES = [
    [0, 7, 'new'], [0, 15, 'q1'], [0, 22, 'full'], [0, 29, 'q3'],
    [1, 6, 'new'], [1, 14, 'q1'], [1, 20, 'full'], [1, 28, 'q3'],
    [2, 8, 'new'], [2, 15, 'q1'], [2, 22, 'full'], [2, 29, 'q3']
  ];
  var PHASE_NAME = { new: 'Lua nova', q1: 'Quarto crescente', full: 'Lua cheia', q3: 'Quarto minguante' };
  var PHASE_VAL = { new: 0, q1: 0.25, full: 0.5, q3: 0.75 };

  var VIS = { vis: 'Visível daqui', part: 'Parcial daqui', notv: 'Não dá para ver daqui' };

  var BR = 'Brasília (UTC−3)';
  var CITIES = [
    { n: 'Rio de Janeiro', uf: 'RJ', fuso: BR, off: 0 }, { n: 'São Paulo', uf: 'SP', fuso: BR, off: 0 },
    { n: 'Belo Horizonte', uf: 'MG', fuso: BR, off: 0 }, { n: 'Brasília', uf: 'DF', fuso: BR, off: 0 },
    { n: 'Salvador', uf: 'BA', fuso: BR, off: 0 }, { n: 'Recife', uf: 'PE', fuso: BR, off: 0 },
    { n: 'Fortaleza', uf: 'CE', fuso: BR, off: 0 }, { n: 'Curitiba', uf: 'PR', fuso: BR, off: 0 },
    { n: 'Porto Alegre', uf: 'RS', fuso: BR, off: 0 }, { n: 'Rio Grande', uf: 'RS', fuso: BR, off: 0 },
    { n: 'Ribeirão Preto', uf: 'SP', fuso: BR, off: 0 }, { n: 'Manaus', uf: 'AM', fuso: 'Manaus (UTC−4)', off: -1 },
    { n: 'Rio Branco', uf: 'AC', fuso: 'Rio Branco (UTC−5)', off: -2 }
  ];

  var LEADS = [
    { id: 'now', label: 'Na hora' }, { id: 'h1', label: '1 hora antes' },
    { id: 'd1', label: '1 dia antes' }, { id: 'w1', label: '1 semana antes' }
  ];
  var TYPES = [
    { id: 'ecl', label: 'Eclipses' }, { id: 'sup', label: 'Superluas' },
    { id: 'lua', label: 'Fases da Lua' }, { id: 'chu', label: 'Chuvas de meteoros' }
  ];

  // Uma imagem por tipo de evento. Fontes e licenças em design/imagens/CREDITOS.md.
  var MEDIA = {
    anular: { src: 'eclipse-anular-anim.webp', still: 'eclipse-anular-still.webp', feat: 'destaque-anular-iss.webp',
      alt: 'Sequência de fotos do Sol sendo coberto pela Lua até formar um anel',
      cap: 'Eclipse solar anular de 2023 em Albuquerque, EUA, em fotos sequenciais · NASA/Paul Morris' },
    fases: { src: 'fases-lua.webp', still: 'fases-lua-still.webp',
      alt: 'A Lua passando por todas as fases em um mês, de nova a cheia e de volta',
      cap: 'Fases da Lua em janeiro de 2027, vistas do hemisfério sul · Visualização: NASA SVS, com dados da sonda LRO' },
    superlua: { src: 'superlua.webp', still: 'superlua.webp',
      alt: 'Lua cheia grande e brilhante no céu escuro', cap: 'Superlua de 2014, em Washington, EUA · NASA/Bill Ingalls' },
    penumbral: { src: 'superlua.webp', still: 'superlua.webp',
      alt: 'Lua cheia grande e brilhante no céu escuro',
      cap: 'Superlua de 2014, em Washington, EUA · NASA/Bill Ingalls. No eclipse penumbral ela escurece de leve' },
    meteoros: { src: 'meteoros.webp', still: 'meteoros.webp',
      alt: 'Céu estrelado com um meteoro riscando acima de pinheiros', cap: 'Meteoro das Perseidas de 2025, nos EUA · NASA/Bill Ingalls' }
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateOf(e) { return new Date(e.y, e.m, e.d); }
  function weekday(e) { return dateOf(e).getDay(); }
  function shortDate(e) { return WEEK_SHORT[weekday(e)] + ', ' + e.d + ' ' + MONTHS_SHORT[e.m]; }
  function longDate(e) { var w = WEEK[weekday(e)]; return w.charAt(0).toUpperCase() + w.slice(1) + ', ' + e.d + ' de ' + MONTHS[e.m] + ' de ' + e.y; }
  function cityOff(city) { return city ? city.off : 0; }

  // Horário no fuso do local escolhido (o evento guarda o horário de Brasília).
  function timeOf(e, city) {
    if (e.text) return e.text;
    var h = e.h + cityOff(city), d = 0;
    if (h < 0) { h += 24; d = -1; }
    var t = pad(h) + 'h' + pad(e.mi);
    return (e.about ? 'por volta das ' : '') + t + (d ? ' (dia anterior)' : '');
  }
  function timeShort(e, city) {
    if (e.text) return e.text;
    var h = e.h + cityOff(city); if (h < 0) h += 24;
    return pad(h) + ':' + pad(e.mi);
  }
  function daysUntil(e) {
    var a = new Date(TODAY.y, TODAY.m, TODAY.d), b = dateOf(e);
    return Math.round((b - a) / 86400000);
  }
  function countdown(e) {
    var n = daysUntil(e);
    if (n <= 0) return 'hoje';
    if (n === 1) return 'amanhã';
    return 'em ' + n + ' dias';
  }

  // Fase da Lua (0 nova, 0,25 quarto crescente, 0,5 cheia, 0,75 minguante) para um dia de 2027.
  function phaseOn(m, d) {
    var t = new Date(2027, m, d).getTime();
    var prev = null, next = null;
    var list = [[11, 31, 'q3', 2026]].map(function (p) { return { t: new Date(p[3], p[0], p[1]).getTime(), v: PHASE_VAL[p[2]] }; });
    list = list.concat(PHASES.map(function (p) { return { t: new Date(2027, p[0], p[1]).getTime(), v: PHASE_VAL[p[2]] }; }));
    list.push({ t: new Date(2027, 3, 6).getTime(), v: 0 });
    list.sort(function (a, b) { return a.t - b.t; });
    for (var i = 0; i < list.length - 1; i++) {
      if (t >= list[i].t && t <= list[i + 1].t) { prev = list[i]; next = list[i + 1]; break; }
    }
    if (!prev) return 0;
    var v0 = prev.v, v1 = next.v; if (v1 <= v0) v1 += 1;
    var f = (t - prev.t) / (next.t - prev.t || 1);
    return (v0 + (v1 - v0) * f) % 1;
  }
  function phaseKey(m, d) {
    for (var i = 0; i < PHASES.length; i++) if (PHASES[i][0] === m && PHASES[i][1] === d) return PHASES[i][2];
    return null;
  }

  /* Lua desenhada como vista do hemisfério sul: crescente iluminada à esquerda.
     p: 0 nova, 0,5 cheia. Devolve o "d" do caminho da parte iluminada (centro cx, cy, raio r). */
  function moonLitPath(p, cx, cy, r) {
    p = ((p % 1) + 1) % 1;
    var c = Math.cos(2 * Math.PI * p), k = (1 - c) / 2;
    if (k < 0.01) return '';
    if (k > 0.99) return 'M' + cx + ',' + (cy - r) + ' A' + r + ',' + r + ' 0 1 1 ' + cx + ',' + (cy + r) + ' A' + r + ',' + r + ' 0 1 1 ' + cx + ',' + (cy - r) + 'Z';
    var s = p < 0.5 ? -1 : 1; // sul: crescente à esquerda, minguante à direita
    var rx = Math.abs(c) * r, crescent = k < 0.5;
    var limb = s > 0 ? 1 : 0;
    var term = s > 0 ? (crescent ? 0 : 1) : (crescent ? 1 : 0);
    return 'M' + cx + ',' + (cy - r) + ' A' + r + ',' + r + ' 0 0 ' + limb + ' ' + cx + ',' + (cy + r) +
      ' A' + rx.toFixed(2) + ',' + r + ' 0 0 ' + term + ' ' + cx + ',' + (cy - r) + 'Z';
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  function byId(id) { for (var i = 0; i < EVENTS.length; i++) if (EVENTS[i].id === id) return EVENTS[i]; return null; }
  function eventsOfMonth(m) { return EVENTS.filter(function (e) { return e.m === m; }); }
  function nextVisible() { return EVENTS.filter(function (e) { return e.vis !== 'notv' && !e.quiet && daysUntil(e) >= 0; })[0]; }

  // Movimento: respeita "Remover animações" do sistema e um botão do protótipo que simula essa opção.
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var motion = { reduced: !!(mq && mq.matches), listeners: [] };
  motion.set = function (v) { motion.reduced = !!v; document.documentElement.classList.toggle('reduz', motion.reduced); motion.listeners.forEach(function (f) { f(motion.reduced); }); };
  motion.on = function (f) { motion.listeners.push(f); };
  if (mq && mq.addEventListener) mq.addEventListener('change', function (e) { motion.set(e.matches); });

  // Ícones de traço (24 px, traço 1,75, pontas arredondadas).
  var I = {
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/>',
    back: '<path d="M15 5 8 12l7 7"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chev: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    pin: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    gps: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    user: '<circle cx="12" cy="8.5" r="3.7"/><path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    out: '<path d="M14 4.5H6.5a1.5 1.5 0 0 0-1.5 1.5v12a1.5 1.5 0 0 0 1.5 1.5H14"/><path d="M10 12h10M17 8.5l3.5 3.5-3.5 3.5"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.3"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.4 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.4-3.5-8.5s1-6 3.5-8.5z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r=".8"/>',
    sparkle: '<path d="M12 3.5c.6 4.4 2.1 5.9 6.5 6.5-4.4.6-5.9 2.1-6.5 6.5-.6-4.4-2.1-5.9-6.5-6.5 4.4-.6 5.9-2.1 6.5-6.5z"/>'
  };
  function icon(name, size, cls) {
    return '<svg class="ic ' + (cls || '') + '" width="' + (size || 24) + '" height="' + (size || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[name] + '</svg>';
  }
  // Logotipo G do Google nas quatro cores (no app, usar o arquivo oficial do Google).
  var GOOGLE_G = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

  /* Roteador: uma pilha por aba. Telas de entrada ficam fora das abas. */
  function Router(render) {
    this.render = render;
    this.stack = [];
  }
  Router.prototype.go = function (screen, params, how) {
    var from = this.stack[this.stack.length - 1];
    this.stack.push({ s: screen, p: params || {} });
    this.render(this.top(), from, how || 'forward');
  };
  Router.prototype.replace = function (screen, params, how) {
    var from = this.stack[this.stack.length - 1];
    this.stack = [{ s: screen, p: params || {} }];
    this.render(this.top(), from, how || 'root');
  };
  Router.prototype.back = function () {
    if (this.stack.length < 2) return false;
    var from = this.stack.pop();
    this.render(this.top(), from, 'back');
    return true;
  };
  Router.prototype.top = function () { return this.stack[this.stack.length - 1]; };

  window.Estrelario = {
    TODAY: TODAY, MONTHS: MONTHS, MONTHS_SHORT: MONTHS_SHORT, WEEK: WEEK, WEEK_SHORT: WEEK_SHORT,
    EVENTS: EVENTS, PHASES: PHASES, PHASE_NAME: PHASE_NAME, VIS: VIS, CITIES: CITIES, LEADS: LEADS, TYPES: TYPES, MEDIA: MEDIA,
    pad: pad, shortDate: shortDate, longDate: longDate, timeOf: timeOf, timeShort: timeShort, daysUntil: daysUntil, countdown: countdown,
    phaseOn: phaseOn, phaseKey: phaseKey, moonLitPath: moonLitPath, esc: esc, norm: norm, byId: byId, eventsOfMonth: eventsOfMonth,
    nextVisible: nextVisible, motion: motion, icon: icon, GOOGLE_G: GOOGLE_G, Router: Router
  };
})();
