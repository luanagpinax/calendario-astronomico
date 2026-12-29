/* Estrelário · Versão A "Teto de estrelas": protótipo clicável. */
(function () {
  'use strict';
  var E = window.Estrelario, ic = E.icon, esc = E.esc;
  var tela = document.querySelector('.tela');
  var palco = tela.querySelector('.palco');
  var abas = tela.querySelector('.abas');
  var TABS = ['inicio', 'calendario', 'avisos', 'ajustes'];

  var S = {
    nome: '', email: '', via: 'email', cidade: null, avisos: {}, antecedencia: 'd1',
    tipos: { ecl: true, sup: true, lua: false, chu: true }, notif: 'perguntar', aba: 'inicio', mes: 0, diaSel: null, erros: {}, busca: ''
  };

  /* ---------- Adesivos (estrelinhas que brilham no escuro) ---------- */
  var uid = 0;
  function starPath(cx, cy, ro, ri) {
    var d = '';
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? ri : ro, a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2);
    }
    return d + 'Z';
  }
  function shapeMarkup(shape, cor, escuro, phase, glow) {
    var round = ' stroke="' + cor + '" stroke-width="6" stroke-linejoin="round"';
    switch (shape) {
      case 'star': return '<path d="' + starPath(50, 52, 42, 19) + '" fill="' + cor + '"' + round + '/>';
      case 'supermoon': return '<circle cx="50" cy="50" r="40" fill="' + cor + '"/>' + (glow ? '' :
        '<circle cx="38" cy="40" r="7" fill="' + escuro + '" opacity=".22"/><circle cx="60" cy="58" r="10" fill="' + escuro + '" opacity=".18"/><circle cx="58" cy="32" r="4" fill="' + escuro + '" opacity=".2"/><circle cx="36" cy="64" r="4.5" fill="' + escuro + '" opacity=".16"/>') +
        '<path d="' + starPath(88, 14, 9, 4) + '" fill="' + cor + '" stroke="' + cor + '" stroke-width="2.5" stroke-linejoin="round"/>';
      case 'ring': return '<circle cx="50" cy="50" r="40" fill="' + cor + '"/>' + (glow ? '' : '<circle cx="54" cy="53" r="33" fill="' + escuro + '"/>');
      case 'penumbral': return '<circle cx="50" cy="50" r="40" fill="' + cor + '"/>' + (glow ? '' : '<circle cx="50" cy="50" r="40" fill="url(#pen' + uid + ')"/>');
      case 'newmoon': return glow ? '<circle cx="50" cy="50" r="38" fill="none" stroke="' + cor + '" stroke-width="5"/>' :
        '<circle cx="50" cy="50" r="38" fill="' + escuro + '" stroke="' + cor + '" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round"/>' +
        '<path d="' + starPath(50, 50, 13, 6) + '" fill="' + cor + '" stroke="' + cor + '" stroke-width="3" stroke-linejoin="round"/>';
      case 'meteor': return '<path d="M14 86 L52 48 M24 92 L52 64 M8 72 L40 40" stroke="' + cor + '" stroke-width="7" stroke-linecap="round" fill="none"/>' +
        '<path d="' + starPath(64, 36, 28, 13) + '" fill="' + cor + '"' + round + '/>';
      case 'moon': {
        var lit = E.moonLitPath(phase, 50, 50, 40);
        return (glow ? '' : '<circle cx="50" cy="50" r="40" fill="' + escuro + '" stroke="' + cor + '" stroke-opacity=".35" stroke-width="2"/>') + (lit ? '<path d="' + lit + '" fill="' + cor + '"/>' : '');
      }
    }
    return '';
  }
  function adesivo(shape, size, o) {
    o = o || {}; uid++;
    var cor = o.fosco ? 'var(--giz-fosco)' : (o.aceso ? '#EEFFD1' : 'var(--giz)');
    var esc2 = '#140B38';
    var defs = '<defs><filter id="b' + uid + '" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="' + (size > 120 ? 9 : 5) + '"/></filter>' +
      '<linearGradient id="pen' + uid + '" x1="0" x2="1"><stop offset="0" stop-color="#140B38" stop-opacity=".55"/><stop offset=".55" stop-color="#140B38" stop-opacity=".08"/><stop offset="1" stop-color="#140B38" stop-opacity="0"/></linearGradient></defs>';
    var cls = 'adesivo' + (o.aceso ? ' aceso' : '') + (o.flutua ? ' flutua' : '');
    var style = o.atraso != null ? ' style="animation-delay:' + o.atraso + 's"' : '';
    return '<svg class="' + cls + '"' + style + ' width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' + defs +
      '<g class="brilho" filter="url(#b' + uid + ')">' + shapeMarkup(shape, '#D8FF8A', '#D8FF8A', o.phase, true) + '</g>' +
      '<g class="corpo">' + shapeMarkup(shape, cor, esc2, o.phase, false) + '</g></svg>';
  }
  function eventShape(e) { return e.shape; }

  /* ---------- Teto vivo (canvas) ---------- */
  var teto = tela.querySelector('.teto canvas'), ctx = teto.getContext('2d');
  var W = 0, H = 0, dpr = 1, estrelas = [], parallax = 0, parallaxAlvo = 0, t0 = performance.now(), visivel = true;
  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = teto.clientWidth; H = teto.clientHeight;
    teto.width = W * dpr; teto.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function semear() {
    estrelas = [];
    for (var i = 0; i < 70; i++) estrelas.push({ x: Math.random() * 1.3 - .15, y: Math.random(), s: 2.5 + Math.random() * 6, a: .12 + Math.random() * .32, f: Math.random() * 6.28, v: .15 + Math.random() * .5, z: .3 + Math.random() * .9, star: Math.random() < .55, carga: 0 });
  }
  function desenhaEstrela(x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * .45 : r, a = -Math.PI / 2 + i * Math.PI / 5; ctx[i ? 'lineTo' : 'moveTo'](x + rr * Math.cos(a), y + rr * Math.sin(a)); }
    ctx.closePath(); ctx.fill();
  }
  var proxCarga = 0;
  function quadro(now) {
    var t = (now - t0) / 1000;
    parallax += (parallaxAlvo - parallax) * (E.motion.reduced ? 1 : .045);
    ctx.clearRect(0, 0, W, H);
    if (!E.motion.reduced && now > proxCarga) { var e = estrelas[(Math.random() * estrelas.length) | 0]; e.carga = 1; proxCarga = now + 1800 + Math.random() * 2200; }
    for (var i = 0; i < estrelas.length; i++) {
      var s = estrelas[i];
      var dx = E.motion.reduced ? 0 : Math.sin(t * s.v * .35 + s.f) * 6 * s.z;
      var dy = E.motion.reduced ? 0 : Math.cos(t * s.v * .28 + s.f) * 5 * s.z;
      var x = s.x * W + dx + parallax * s.z, y = s.y * H + dy;
      if (s.carga > 0) {
        ctx.fillStyle = 'rgba(216,255,138,' + (s.carga * .35) + ')';
        ctx.beginPath(); ctx.arc(x, y, s.s * 2.6, 0, 6.29); ctx.fill();
        s.carga = Math.max(0, s.carga - .006);
      }
      var a = s.a + s.carga * .6;
      ctx.fillStyle = s.carga > .05 ? 'rgba(236,255,209,' + a + ')' : 'rgba(217,204,255,' + a + ')';
      if (s.star) desenhaEstrela(x, y, s.s); else { ctx.beginPath(); ctx.arc(x, y, s.s * .28, 0, 6.29); ctx.fill(); }
    }
    if (visivel && !E.motion.reduced) requestAnimationFrame(quadro);
  }
  function iniciaTeto() { medir(); semear(); requestAnimationFrame(quadro); }
  window.addEventListener('resize', function () { medir(); if (E.motion.reduced) requestAnimationFrame(quadro); });
  document.addEventListener('visibilitychange', function () { visivel = !document.hidden; if (visivel) requestAnimationFrame(quadro); });
  E.motion.on(function () { requestAnimationFrame(quadro); });

  /* ---------- Peças comuns ---------- */
  function etq(e) {
    var k = e.vis, i = k === 'vis' ? 'eye' : k === 'part' ? 'sparkle' : 'close';
    return '<span class="etq etq-' + k + '">' + ic(i, 16) + E.VIS[k] + '</span>';
  }
  function linhaHora(e) {
    if (e.text) return 'Melhor: ' + e.text.toLowerCase();
    if (e.vis === 'notv') return 'Pico às ' + E.timeOf(e, S.cidade);
    return (e.timeLabel ? e.timeLabel + ' ' : 'Melhor ') + E.timeOf(e, S.cidade);
  }
  function topoLocal() {
    var ini = (S.nome || 'Você').trim().charAt(0).toUpperCase();
    return '<header class="topo"><button class="local" data-go="local" data-p=\'{"trocar":1}\' aria-label="Trocar o local: ' + esc(S.cidade.n) + '">' + ic('pin', 20) + esc(S.cidade.n) + ic('down', 18) + '</button>' +
      '<button class="redondo avatar" data-tab="ajustes" aria-label="Sua conta">' + esc(ini) + '</button></header>';
  }
  function campo(id, rotulo, tipo, valor, extra) {
    var err = S.erros[id];
    return '<div class="campo' + (err ? ' com-erro' : '') + '"><label for="' + id + '">' + rotulo + '</label><div class="caixa">' +
      '<input id="' + id + '" name="' + id + '" type="' + tipo + '" value="' + esc(valor || '') + '" autocomplete="' + (tipo === 'password' ? 'current-password' : tipo === 'email' ? 'email' : 'name') + '"' + (err ? ' aria-invalid="true" aria-describedby="' + id + '-m"' : '') + '>' +
      (extra || '') + '</div>' + (err ? '<span class="msg" id="' + id + '-m">' + err + '</span>' : '') + '</div>';
  }
  function btnGoogle() { return '<button class="btn btn-google btn-largo" data-act="google"><span class="g">' + E.GOOGLE_G + '</span>Continuar com o Google</button>'; }

  /* ---------- Telas ---------- */
  var T = {};

  T.boasvindas = function () {
    var soltos = [['star', 64, 12, 18, 0], ['supermoon', 112, 58, 10, 1.2], ['ring', 74, 20, 52, 2.1], ['meteor', 80, 66, 50, .6], ['moon', 54, 46, 30, 1.7], ['star', 34, 82, 30, 2.6], ['star', 26, 8, 70, 1]];
    var html = soltos.map(function (a, i) {
      return '<div class="adesivo-solto" style="left:' + a[2] + '%;top:' + a[3] + '%">' + adesivo(a[0], a[1], { flutua: true, atraso: -a[4] * 2, phase: .28 }) + '</div>';
    }).join('');
    return { cls: 'boas', html: '<div class="ceu-boas" aria-hidden="true">' + html + '</div>' +
      '<div class="texto-boas"><h1 class="t1">Apague a luz. O céu vem flutuar no seu teto.</h1>' +
      '<p class="corpo">Veja o que vai brilhar no céu da sua cidade e acenda um aviso para não perder nada.</p>' +
      '<div class="botoes">' + btnGoogle() +
      '<button class="btn btn-giz btn-largo" data-go="criar">Criar conta com e-mail</button>' +
      '<button class="btn btn-texto" data-go="entrar">Já tenho conta</button></div></div>' };
  };

  T.entrar = function () {
    return { html: '<div class="rolagem"><header class="topo"><button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button></header>' +
      '<h1 class="t1">Que bom te ver de novo</h1><p class="corpo" style="margin-top:10px">Entre para acender o seu céu.</p>' +
      '<form class="form" data-form="entrar" novalidate>' + btnGoogle() + '<div class="ou">ou</div>' +
      (S.erros.geral ? '<div class="erro-caixa" role="alert">' + ic('alert') + '<p>' + S.erros.geral + '</p></div>' : '') +
      campo('email', 'E-mail', 'email', S.email) +
      campo('senha', 'Senha', 'password', '', '<button type="button" class="mostrar" data-act="mostrar">Mostrar</button>') +
      '<button type="button" class="btn btn-texto" style="justify-self:start;padding:0" data-act="esqueci">Esqueci a senha</button>' +
      '<button class="btn btn-giz btn-largo" type="submit">Entrar</button>' +
      '<p class="peq" style="text-align:center">Ainda não tem conta? <button type="button" class="btn btn-texto" style="min-height:44px;padding:0 4px" data-go="criar" data-modo="trocar">Criar conta</button></p>' +
      '<p class="peq" style="text-align:center">No protótipo, a senha "errada" mostra o aviso de erro.</p></form></div>' };
  };

  T.criar = function () {
    return { html: '<div class="rolagem"><header class="topo"><button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button></header>' +
      '<h1 class="t1">Crie seu canto no céu</h1><p class="corpo" style="margin-top:10px">Sua conta guarda o seu lugar e os avisos que você acender.</p>' +
      '<form class="form" data-form="criar" novalidate>' + btnGoogle() + '<div class="ou">ou</div>' +
      campo('nome', 'Como podemos te chamar?', 'text', S.nome) + campo('email', 'E-mail', 'email', S.email) +
      campo('senha', 'Senha (pelo menos 8 caracteres)', 'password', '', '<button type="button" class="mostrar" data-act="mostrar">Mostrar</button>') +
      '<button class="btn btn-giz btn-largo" type="submit">Criar conta</button>' +
      '<p class="peq" style="text-align:center">No protótipo, o e-mail usado@exemplo.com mostra o aviso de e-mail já cadastrado.</p></form></div>' };
  };

  T.entrando = function () {
    return { html: '<div class="centro"><div class="giro" role="progressbar" aria-label="Entrando"></div><p class="t3">Entrando com sua conta do Google…</p></div>' };
  };

  T.local = function (p) {
    var q = E.norm(S.busca);
    var res = q ? E.CITIES.filter(function (c) { return E.norm(c.n + ' ' + c.uf).indexOf(q) > -1; }) : [];
    var lista = q ? (res.length ? '<ul class="lista" style="margin-top:12px">' + res.map(function (c) {
      return '<li><button class="item" style="grid-template-columns:40px 1fr auto;min-height:64px" data-act="cidade" data-n="' + esc(c.n) + '">' + ic('pin', 22) + '<span class="meta"><span class="t3">' + esc(c.n) + ', ' + c.uf + '</span><span class="peq">Fuso ' + esc(c.fuso) + '</span></span>' + ic('chev', 20, 'seta') + '</button></li>';
    }).join('') + '</ul>' : '<div class="vazio-msg">' + adesivo('newmoon', 72, {}) + '<p class="t3">Nenhuma cidade com esse nome por aqui</p><p class="peq">Confira a grafia ou tente uma cidade vizinha.</p></div>') : '';
    return { html: '<div class="rolagem"><header class="topo">' + (p.trocar ? '<button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button>' : '<span></span>') + '</header>' +
      '<h1 class="t1">De onde você olha o céu?</h1><p class="corpo" style="margin-top:10px">O que dá para ver e o horário de cada evento mudam de cidade para cidade.</p>' +
      '<div class="form"><button class="btn btn-giz btn-largo" data-act="gps">' + ic('gps', 22) + 'Usar minha localização</button><div class="ou">ou</div>' +
      '<div class="campo"><label for="busca">Buscar cidade</label><div class="caixa">' + ic('search', 22) + '<input id="busca" type="search" placeholder="Ex.: Recife" value="' + esc(S.busca) + '" data-input="busca" autocomplete="off"></div></div></div>' +
      lista + '</div>' };
  };

  T.inicio = function () {
    var e = E.nextVisible(), aceso = !!S.avisos[e.id];
    var depois = E.EVENTS.filter(function (x) { return x.id !== e.id; });
    var hora = e.text ? e.text.toLowerCase() : E.timeOf(e, S.cidade);
    return { abas: true, html: '<div class="rolagem">' + topoLocal() +
      '<button class="heroi" data-ev="' + e.id + '" aria-label="Abrir ' + esc(e.name) + '"><span class="palco-adesivo">' + adesivo(eventShape(e), 216, { aceso: true, flutua: true, phase: e.phase }) + '</span>' +
      '<h1 class="t1">' + esc(e.name) + '</h1>' +
      '<span class="linha-info">' + etq(e) + '<span class="peq">' + E.shortDate(e) + ' · ' + esc(hora) + '</span></span>' +
      '<span class="contagem"><span>faltam</span><span class="num">' + E.daysUntil(e) + ' dias</span></span></button>' +
      '<div class="acao-heroi">' + botaoAviso(e, aceso) + '</div>' +
      '<section class="secao"><h2 class="t2">Depois, no seu céu</h2><ul class="lista">' + depois.map(itemEvento).join('') + '</ul></section>' +
      '<p class="peq" style="margin-top:22px">Horários no fuso ' + esc(S.cidade.fuso) + '.</p></div>' };
  };
  function botaoAviso(e, aceso, largo) {
    if (e.vis === 'notv') return '<button class="btn btn-contorno' + (largo ? ' btn-largo' : '') + '" data-act="aviso" data-id="' + e.id + '">' + ic('bell', 22) + (S.avisos[e.id] ? 'Aviso aceso mesmo assim' : 'Avisar mesmo assim') + '</button>';
    return aceso ? '<button class="btn btn-aceso' + (largo ? ' btn-largo' : '') + '" data-act="aviso" data-id="' + e.id + '" aria-pressed="true">' + ic('bell', 22) + 'Aviso aceso · ' + leadTxt() + '</button>'
      : '<button class="btn btn-giz' + (largo ? ' btn-largo' : '') + '" data-act="aviso" data-id="' + e.id + '" aria-pressed="false">' + ic('bell', 22) + 'Acender aviso</button>';
  }
  function leadTxt() { var l = E.LEADS.filter(function (x) { return x.id === S.antecedencia; })[0]; return l.label.toLowerCase(); }
  function itemEvento(e) {
    var aceso = !!S.avisos[e.id];
    return '<li><button class="item" data-ev="' + e.id + '">' + adesivo(eventShape(e), 52, { aceso: aceso, fosco: e.vis === 'notv', phase: e.phase }) +
      '<span class="meta"><span class="t3">' + esc(e.name) + '</span><span class="peq">' + E.shortDate(e) + ' · ' + esc(linhaHora(e)) + '</span>' + etq(e) + '</span>' +
      (aceso ? ic('bell', 20, 'sino-aceso') : ic('chev', 20, 'seta')) + '</button></li>';
  }

  T.detalhe = function (p) {
    var e = E.byId(p.id), m = E.MEDIA[e.media], aceso = !!S.avisos[e.id];
    var img = E.motion.reduced ? m.still : m.src;
    var horaBloco = e.vis === 'notv' ? '<div class="horario"><span class="peq">Daqui</span><span class="t2">Não dá para ver</span><span class="peq">Horário do pico: ' + E.timeOf(e, S.cidade) + '</span></div>'
      : '<div class="horario melhor"><span class="peq">' + (e.timeLabel === 'Fase às' ? 'Horário da fase' : 'Melhor horário') + '</span><span class="num">' + esc(e.text || E.timeShort(e, S.cidade).replace(':', 'h')) + '</span><span class="peq">' + (e.about ? 'Aproximado · ' : '') + 'fuso ' + esc(S.cidade.fuso) + '</span></div>';
    return { voo: true, html: '<div class="rolagem" style="padding-bottom:150px"><div class="detalhe-topo"><button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button></div>' +
      '<div class="detalhe-heroi">' + adesivo(eventShape(e), 168, { aceso: true, flutua: true, phase: e.phase }) + '</div>' +
      '<div class="detalhe-info"><h1 class="t1">' + esc(e.name) + '</h1><p class="corpo">' + E.longDate(e) + '</p>' + etq(e) + '</div>' + horaBloco +
      (e.danger ? '<div class="perigo-aviso" role="note">' + ic('alert') + '<p><strong>Proteja os olhos.</strong> ' + esc(e.tip) + '</p></div>' : '') +
      '<figure class="foto"><img src="../imagens/' + img + '" alt="' + esc(m.alt) + '" width="700" height="400" loading="lazy"><figcaption>' + esc(m.cap) + '</figcaption></figure>' +
      '<div class="bloco"><h2 class="t2">No seu céu</h2><p class="corpo">' + esc(e.local) + '</p></div>' +
      (e.danger ? '' : '<div class="bloco"><h2 class="t2">Como ver</h2><p class="corpo">' + esc(e.tip) + '</p></div>') +
      '</div><div class="rodape-acao">' + botaoAviso(e, aceso, true) + '</div>' };
  };

  T.calendario = function () {
    var m = S.mes, first = new Date(2027, m, 1).getDay(), dias = new Date(2027, m + 1, 0).getDate();
    var evs = E.eventsOfMonth(m), cel = '';
    ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].forEach(function (d, i) { cel += '<span class="sem" aria-hidden="true">' + d + '</span>'; });
    for (var i = 0; i < first; i++) cel += '<span class="dia vazio"></span>';
    for (var d = 1; d <= dias; d++) {
      var ev = evs.filter(function (x) { return x.d === d; })[0], pk = E.phaseKey(m, d);
      var marca = ev ? '<span class="ponto ' + ev.vis + '"></span>' : pk ? '<svg class="marca" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#140B38" stroke="#9E8DD8" stroke-width="4"/>' + (E.moonLitPath(E.phaseOn(m, d), 50, 50, 40) ? '<path d="' + E.moonLitPath(E.phaseOn(m, d), 50, 50, 40) + '" fill="#D9CCFF"/>' : '') + '</svg>' : '<span style="height:16px"></span>';
      var label = d + ' de ' + E.MONTHS[m] + (ev ? ', ' + ev.name : pk ? ', ' + E.PHASE_NAME[pk] : '');
      cel += '<button class="dia' + (ev || pk ? ' tem' : '') + '" data-act="dia" data-d="' + d + '" aria-pressed="' + (S.diaSel === d) + '" aria-label="' + esc(label) + '">' + d + marca + '</button>';
    }
    var sel = S.diaSel ? evs.filter(function (x) { return x.d === S.diaSel; }) : evs;
    var pkSel = S.diaSel && E.phaseKey(m, S.diaSel);
    var lista = sel.length ? '<ul class="lista">' + sel.map(itemEvento).join('') + '</ul>' : '';
    if (S.diaSel && !sel.length) lista = '<div class="vazio-msg" style="padding:16px">' + adesivo('moon', 64, { phase: E.phaseOn(m, S.diaSel) }) + '<p class="t3">' + (pkSel ? E.PHASE_NAME[pkSel] : 'Nenhum evento neste dia') + '</p><p class="peq">' + (pkSel ? 'Fase principal da Lua, vista do hemisfério sul.' : 'A Lua está assim no seu céu nesta noite, vista do hemisfério sul.') + '</p></div>';
    return { abas: true, html: '<div class="rolagem"><header class="topo"><h1 class="t1" style="font-size:26px;line-height:32px;padding-left:8px">O céu do ano</h1></header>' +
      '<div class="mes-topo"><button class="redondo" data-act="mes" data-dir="-1" aria-label="Mês anterior"' + (m === 0 ? ' disabled style="opacity:.35"' : '') + '>' + ic('back') + '</button>' +
      '<h2 class="t2">' + E.MONTHS[m].charAt(0).toUpperCase() + E.MONTHS[m].slice(1) + ' de 2027</h2>' +
      '<button class="redondo" data-act="mes" data-dir="1" aria-label="Próximo mês"' + (m === 2 ? ' disabled style="opacity:.35"' : '') + '>' + ic('chev') + '</button></div>' +
      '<div class="grade">' + cel + '</div>' +
      '<div class="legenda"><span><i class="ponto" style="width:8px;height:8px;border-radius:50%;background:var(--fosforo);display:inline-block"></i>Visível daqui</span><span><i style="width:8px;height:8px;border-radius:50%;background:var(--parcial);display:inline-block"></i>Parcial</span><span><i style="width:8px;height:8px;border-radius:50%;border:1.5px solid var(--apoio);display:inline-block"></i>Não visível</span></div>' +
      '<section class="secao"><h2 class="t2">' + (S.diaSel ? S.diaSel + ' de ' + E.MONTHS[m] : 'Neste mês') + '</h2>' + lista + '</section>' +
      (m === 2 && !S.diaSel ? '<p class="peq" style="margin-top:8px">Em março o céu fica só com as fases da Lua. As próximas chuvas de meteoros boas para o Brasil chegam em maio.</p>' : '') +
      '</div>' };
  };

  T.avisos = function () {
    var acesos = E.EVENTS.filter(function (e) { return S.avisos[e.id]; });
    var negada = S.notif === 'negada';
    return { abas: true, html: '<div class="rolagem"><header class="topo"><h1 class="t1" style="font-size:26px;line-height:32px;padding-left:8px">Avisos</h1></header>' +
      (negada ? '<div class="erro-caixa" role="alert" style="margin-top:8px">' + ic('bell') + '<p>As notificações estão desligadas no Android, então nenhum aviso vai chegar. <button class="btn btn-texto" style="min-height:44px;padding:0;color:var(--erro);text-decoration:underline" data-act="permitir">Abrir configurações</button></p></div>' : '') +
      '<section class="secao" style="margin-top:12px"><h2 class="t2">Acesos agora</h2>' +
      (acesos.length ? '<ul class="lista" style="margin-top:14px">' + acesos.map(itemEvento).join('') + '</ul>'
        : '<div class="vazio-msg">' + adesivo('star', 84, { fosco: true, flutua: true }) + '<p class="t3">Seu teto ainda está apagado</p><p class="peq">Abra um evento e toque em Acender aviso. Ele passa a brilhar aqui.</p><button class="btn btn-contorno" data-tab="inicio">Ver o próximo evento</button></div>') +
      '</section><section class="secao"><h2 class="t2">Quando avisar</h2><div class="chips" role="radiogroup" aria-label="Antecedência dos avisos">' +
      E.LEADS.map(function (l) { return '<button class="chip" role="radio" aria-checked="' + (S.antecedencia === l.id) + '" data-act="lead" data-id="' + l.id + '">' + (S.antecedencia === l.id ? ic('check', 18) : '') + l.label + '</button>'; }).join('') +
      '</div></section><section class="secao"><h2 class="t2">Acender sozinho</h2><p class="peq" style="margin-top:6px">Novos eventos destes tipos já chegam com o aviso aceso.</p><ul class="ajustes">' +
      E.TYPES.map(function (t) { return '<li><label class="ajuste" style="grid-template-columns:1fr auto"><span class="t3">' + t.label + '</span><span class="sw"><input type="checkbox" data-act="tipo" data-id="' + t.id + '"' + (S.tipos[t.id] ? ' checked' : '') + '><span></span></span></label></li>'; }).join('') +
      '</ul></section></div>' };
  };

  T.ajustes = function () {
    var notifTxt = S.notif === 'permitida' ? 'Permitidas' : S.notif === 'negada' ? 'Desligadas no Android' : 'Ainda não pedimos';
    return { abas: true, html: '<div class="rolagem"><header class="topo"><h1 class="t1" style="font-size:26px;line-height:32px;padding-left:8px">Ajustes</h1></header>' +
      '<ul class="ajustes">' +
      '<li><button class="ajuste" data-go="local" data-p=\'{"trocar":1}\'>' + ic('pin') + '<span class="v"><span class="t3">Local</span><span class="peq">' + esc(S.cidade.n + ', ' + S.cidade.uf) + '</span></span>' + ic('chev', 20) + '</button></li>' +
      '<li><div class="ajuste" style="cursor:default">' + ic('clock') + '<span class="v"><span class="t3">Fuso dos horários</span><span class="peq">' + esc(S.cidade.fuso) + ', pelo local</span></span><span></span></div></li>' +
      '<li><button class="ajuste" data-act="permitir">' + ic('bell') + '<span class="v"><span class="t3">Notificações</span><span class="peq">' + notifTxt + '</span></span>' + ic('chev', 20) + '</button></li></ul>' +
      '<section class="secao"><h2 class="t2">Conta</h2><ul class="ajustes">' +
      '<li><div class="ajuste" style="cursor:default">' + ic('user') + '<span class="v"><span class="t3">' + esc(S.nome || 'Você') + '</span><span class="peq">' + esc(S.email) + '</span></span><span></span></div></li>' +
      '<li><div class="ajuste" style="cursor:default">' + (S.via === 'google' ? '<span style="display:grid;place-items:center">' + E.GOOGLE_G + '</span>' : ic('mail')) + '<span class="v"><span class="t3">Forma de entrar</span><span class="peq">' + (S.via === 'google' ? 'Google' : 'E-mail e senha') + '</span></span><span></span></div></li>' +
      '<li><button class="ajuste" data-act="sair">' + ic('out') + '<span class="v"><span class="t3">Sair da conta</span></span><span></span></button></li>' +
      '<li><button class="ajuste perigo" data-act="excluir">' + ic('trash') + '<span class="v"><span class="t3">Excluir conta</span></span><span></span></button></li></ul></section>' +
      '<section class="secao"><h2 class="t2">Sobre</h2><ul class="ajustes"><li><button class="ajuste" data-go="creditos">' + ic('info') + '<span class="v"><span class="t3">Créditos das imagens</span></span>' + ic('chev', 20) + '</button></li></ul></section></div>' };
  };

  T.creditos = function () {
    var vistos = {}, itens = [];
    Object.keys(E.MEDIA).forEach(function (k) { var m = E.MEDIA[k]; if (!vistos[m.src + m.cap.split(' · ')[1]]) { vistos[m.src + m.cap.split(' · ')[1]] = 1; itens.push(m); } });
    return { abas: true, html: '<div class="rolagem"><header class="topo"><button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button></header>' +
      '<h1 class="t1" style="font-size:26px;line-height:32px">Créditos das imagens</h1><p class="corpo" style="margin-top:10px">As fotos são de eventos parecidos de outros anos. Cada uma diz onde e quando foi feita.</p>' +
      '<ul class="lista" style="margin-top:20px">' + itens.map(function (m) { return '<li class="item" style="cursor:default;grid-template-columns:72px 1fr"><img src="../imagens/' + m.still + '" alt="" width="72" height="48" style="border-radius:12px;object-fit:cover;width:72px;height:48px"><span class="peq" style="white-space:normal">' + esc(m.cap) + '</span></li>'; }).join('') + '</ul>' +
      '<p class="peq" style="margin-top:16px">Imagens da NASA usadas com crédito, sem sugerir apoio da NASA.</p></div>' };
  };

  /* ---------- Montagem e transições ---------- */
  var atual = null, voo = null;
  var ANIM = { forward: ['entra-frente', 'sai-frente'], back: ['entra-tras', 'sai-tras'], root: ['entra-frente', 'sai-frente'] };
  function render(top, from, how) {
    var v = T[top.s](top.p || {});
    var camada = document.createElement('div');
    camada.className = 'camada ' + (v.cls || '') + (v.abas ? ' com-abas' : '');
    camada.innerHTML = v.html;
    var par = ANIM[how] || ANIM.forward;
    if (how === 'tab') {
      var dir = top.dir || 1; par = dir > 0 ? ['entra-dir', 'sai-dir'] : ['entra-esq', 'sai-esq'];
    }
    if (how === 'mesma') par = [null, null];
    if (v.voo && voo && how === 'forward') par = ['entra-voo', 'sai-frente'];
    var velha = atual;
    if (velha && par[1]) {
      velha.classList.add(par[1]); velha.style.pointerEvents = 'none';
      setTimeout(function () { velha.remove(); }, E.motion.reduced ? 140 : 420);
    } else if (velha) velha.remove();
    if (par[0] && par[0] !== 'entra-voo') camada.classList.add(par[0]);
    palco.appendChild(camada);
    atual = camada;
    abas.classList.toggle('escondida', !v.abas);
    if (v.abas) marcaAba();
    if (par[0] === 'entra-voo') voar(camada);
    var foco = camada.querySelector('[autofocus]');
    if (foco) foco.focus();
  }
  // Gesto de assinatura: o adesivo tocado flutua até o topo do detalhe e "carrega" o brilho ao chegar.
  function voar(camada) {
    var alvo = camada.querySelector('.detalhe-heroi .adesivo');
    var resto = camada.querySelectorAll('.detalhe-info, .horario, .perigo-aviso, .foto, .bloco, .rodape-acao, .detalhe-topo');
    var base = tela.getBoundingClientRect();
    if (E.motion.reduced || !alvo || !voo) {
      camada.classList.add('entra-frente'); voo = null; return;
    }
    var r1 = voo.rect, r2 = alvo.getBoundingClientRect();
    var clone = voo.el.cloneNode(true);
    clone.classList.remove('flutua');
    clone.classList.add('voo', 'carrega');
    clone.style.left = (r1.left - base.left) + 'px'; clone.style.top = (r1.top - base.top) + 'px';
    clone.style.width = r1.width + 'px'; clone.style.height = r1.height + 'px';
    tela.appendChild(clone);
    alvo.style.visibility = 'hidden';
    var dx = r2.left - r1.left, dy = r2.top - r1.top, s = r2.width / r1.width;
    var meio = 'translate(' + (dx * .55) + 'px,' + (dy * .45 - 40) + 'px) scale(' + (1 + (s - 1) * .6) + ') rotate(-6deg)';
    var a = clone.animate([{ transform: 'none' }, { transform: meio, offset: .55 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')' }], { duration: 820, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
    Array.prototype.forEach.call(resto, function (n, i) {
      n.animate([{ opacity: 0, transform: 'translateY(26px)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 720, delay: 220 + i * 55, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
    a.onfinish = function () { alvo.style.visibility = ''; alvo.classList.add('carrega'); setTimeout(function () { alvo.classList.remove('carrega'); }, 2600); clone.remove(); };
    voo = null;
  }
  function marcaAba() {
    Array.prototype.forEach.call(abas.querySelectorAll('.aba'), function (b) {
      if (b.dataset.tab === S.aba) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }
  var R = new E.Router(render);
  function irAba(tab) {
    var de = TABS.indexOf(S.aba), para = TABS.indexOf(tab);
    if (tab === S.aba && R.stack.length === 1) return;
    S.aba = tab; S.diaSel = null;
    parallaxAlvo = -para * 34;
    R.replace(tab, { dir: para >= de ? 1 : -1 }, 'tab');
    R.top().dir = para >= de ? 1 : -1;
  }
  // corrige direção da animação de aba
  var renderOrig = R.render;
  R.render = function (top, from, how) { if (how === 'tab') top.dir = TABS.indexOf(top.s) >= TABS.indexOf(from && from.s) ? 1 : -1; renderOrig(top, from, how); };
  function refaz() { var top = R.top(); var scroll = atual && atual.querySelector('.rolagem') ? atual.querySelector('.rolagem').scrollTop : 0; render(top, top, 'mesma'); var r = atual.querySelector('.rolagem'); if (r) r.scrollTop = scroll; }

  /* ---------- Folhas, diálogos e avisos rápidos ---------- */
  var veu = tela.querySelector('.veu');
  function abrir(el) {
    fechar(true);
    tela.appendChild(el); veu.hidden = false;
    requestAnimationFrame(function () { veu.classList.add('on'); el.classList.add('on'); var f = el.querySelector('button, input'); if (f) f.focus(); });
    abrir.el = el;
  }
  function fechar(imediato) {
    var el = abrir.el; if (!el) return; abrir.el = null;
    el.classList.remove('on'); veu.classList.remove('on');
    setTimeout(function () { el.remove(); if (!abrir.el) veu.hidden = true; }, imediato ? 0 : 450);
  }
  veu.addEventListener('click', function () { fechar(); });
  function folha(html) { var d = document.createElement('div'); d.className = 'folha'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = '<div class="alca"></div>' + html; abrir(d); return d; }
  function dialogo(html) { var d = document.createElement('div'); d.className = 'dialogo'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = html; abrir(d); return d; }
  var toastT = null;
  function toast(txt) {
    var old = tela.querySelector('.aviso-rapido'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'aviso-rapido' + (abas.classList.contains('escondida') ? ' sem-abas' : ''); t.setAttribute('role', 'status');
    t.innerHTML = '<span>' + esc(txt) + '</span><button>OK</button>';
    tela.appendChild(t); requestAnimationFrame(function () { t.classList.add('on'); });
    t.querySelector('button').onclick = function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 400); };
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 400); }, 3600);
  }

  /* ---------- Ações ---------- */
  function entrarNoApp(novo) {
    S.aba = 'inicio';
    if (novo || !S.cidade) R.replace('local', {}, 'root'); else { parallaxAlvo = 0; R.replace('inicio', {}, 'root'); }
  }
  function alternaAviso(id) {
    if (S.notif === 'perguntar') return pedirNotificacao(id);
    var e = E.byId(id);
    if (S.avisos[id]) { delete S.avisos[id]; refaz(); toast('Aviso apagado. ' + e.name + ' não vai te chamar.'); }
    else {
      S.avisos[id] = true; refaz();
      var ad = atual.querySelector('.detalhe-heroi .adesivo, .heroi .adesivo');
      if (ad) { ad.classList.add('carrega'); }
      toast(S.notif === 'negada' ? 'Aviso aceso, mas as notificações estão desligadas no Android.' : 'Aviso aceso. Vamos te chamar ' + leadTxt() + '.');
    }
  }
  function pedirNotificacao(id) {
    var f = folha('<h2 class="t2">Posso te chamar quando o céu acender?</h2><p class="corpo">Para avisar antes de cada evento, o Estrelário precisa enviar notificações. Você escolhe quais eventos e com quanta antecedência.</p>' +
      '<button class="btn btn-giz btn-largo" data-f="sim">Continuar</button><button class="btn btn-texto" data-f="nao">Agora não</button>');
    f.querySelector('[data-f="nao"]').onclick = function () { fechar(); };
    f.querySelector('[data-f="sim"]').onclick = function () {
      var d = dialogo(ic('bell', 24) + '<p class="t3">Permitir que o Estrelário envie notificações?</p><div class="opcoes"><button data-d="sim">Permitir</button><button data-d="nao">Não permitir</button></div>');
      d.querySelector('[data-d="sim"]').onclick = function () { S.notif = 'permitida'; fechar(); setTimeout(function () { alternaAviso(id); }, 300); };
      d.querySelector('[data-d="nao"]').onclick = function () { S.notif = 'negada'; fechar(); setTimeout(function () { S.avisos[id] = true; refaz(); toast('Aviso aceso, mas as notificações estão desligadas no Android.'); }, 300); };
    };
  }
  function google() {
    var d = dialogo('<div style="display:flex;justify-content:center">' + E.GOOGLE_G + '</div><p class="t3" style="text-align:center;font-size:20px">Escolha uma conta</p><p class="peq" style="text-align:center;color:#C4C7C5">para continuar no Estrelário</p>' +
      '<button class="conta-google" data-g="1"><span class="bola">M</span><span><span style="display:block">Marina Alves</span><span style="font-size:13px;color:#C4C7C5">marina.alves@gmail.com</span></span></button>' +
      '<p style="font-size:12px;line-height:16px;color:#C4C7C5;margin:4px 0 0">Conta de exemplo. No app, essa janela é do próprio Google.</p>');
    d.style.background = '#1F1F1F';
    d.querySelector('[data-g]').onclick = function () {
      fechar(); S.nome = 'Marina'; S.email = 'marina.alves@gmail.com'; S.via = 'google';
      R.go('entrando', {}, 'forward');
      setTimeout(function () { entrarNoApp(true); }, E.motion.reduced ? 500 : 1400);
    };
  }

  palco.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-go],[data-act],[data-ev],[data-tab]');
    if (!b || b.disabled) return;
    if (b.dataset.tab) { ev.preventDefault(); irAba(b.dataset.tab); return; }
    if (b.dataset.ev) {
      var ad = b.querySelector('.adesivo');
      if (ad) voo = { el: ad, rect: ad.getBoundingClientRect() };
      R.go('detalhe', { id: b.dataset.ev }, 'forward'); return;
    }
    if (b.dataset.go) {
      S.erros = {}; if (b.dataset.go === 'local') S.busca = '';
      var p = b.dataset.p ? JSON.parse(b.dataset.p) : {};
      if (b.dataset.modo === 'trocar') { R.stack.pop(); }
      R.go(b.dataset.go, p, 'forward'); return;
    }
    var a = b.dataset.act;
    if (a === 'voltar') { S.erros = {}; R.back(); }
    else if (a === 'google') { ev.preventDefault(); google(); }
    else if (a === 'mostrar') { var inp = b.parentNode.querySelector('input'); inp.type = inp.type === 'password' ? 'text' : 'password'; b.textContent = inp.type === 'password' ? 'Mostrar' : 'Ocultar'; }
    else if (a === 'esqueci') {
      var f = folha('<h2 class="t2">Esqueceu a senha?</h2><p class="corpo">Digite o e-mail da sua conta. Mandamos um link para você criar uma senha nova.</p>' + campo('em2', 'E-mail', 'email', S.email) + '<button class="btn btn-giz btn-largo" data-f="ok">Enviar link</button>');
      f.querySelector('[data-f="ok"]').onclick = function () { fechar(); toast('Se esse e-mail tiver conta, o link chega em alguns minutos.'); };
    }
    else if (a === 'gps') {
      var d = dialogo(ic('pin', 24) + '<p class="t3">Permitir que o Estrelário acesse a localização deste aparelho?</p><div class="opcoes"><button data-d="sim">Ao usar o app</button><button data-d="uma">Só desta vez</button><button data-d="nao">Não permitir</button></div>');
      var ok = function () { fechar(); S.cidade = E.CITIES[0]; toast('Encontramos você em Rio de Janeiro, RJ.'); setTimeout(function () { S.aba = 'inicio'; parallaxAlvo = 0; R.replace('inicio', {}, 'root'); }, 500); };
      d.querySelector('[data-d="sim"]').onclick = ok; d.querySelector('[data-d="uma"]').onclick = ok;
      d.querySelector('[data-d="nao"]').onclick = function () { fechar(); toast('Sem a localização, é só buscar sua cidade aqui embaixo.'); var i = atual.querySelector('#busca'); if (i) i.focus(); };
    }
    else if (a === 'cidade') {
      var trocando = R.stack.length > 1 && R.stack[R.stack.length - 2].s !== 'entrando' && S.cidade;
      S.cidade = E.CITIES.filter(function (c) { return c.n === b.dataset.n; })[0]; S.busca = '';
      if (trocando) { R.back(); toast('Agora o céu é o de ' + S.cidade.n + '.'); }
      else { S.aba = 'inicio'; parallaxAlvo = 0; R.replace('inicio', {}, 'root'); }
    }
    else if (a === 'aviso') alternaAviso(b.dataset.id);
    else if (a === 'lead') { S.antecedencia = b.dataset.id; refaz(); }
    else if (a === 'mes') { S.mes = Math.max(0, Math.min(2, S.mes + Number(b.dataset.dir))); S.diaSel = null; var top = R.top(); top.dir = Number(b.dataset.dir); render(top, top, 'tab'); }
    else if (a === 'dia') { var dd = Number(b.dataset.d); S.diaSel = S.diaSel === dd ? null : dd; refaz(); }
    else if (a === 'permitir') {
      if (S.notif === 'permitida') { toast('As notificações já estão permitidas.'); return; }
      var d2 = dialogo(ic('bell', 24) + '<p class="t3">Permitir que o Estrelário envie notificações?</p><div class="opcoes"><button data-d="sim">Permitir</button><button data-d="nao">Não permitir</button></div>');
      d2.querySelector('[data-d="sim"]').onclick = function () { S.notif = 'permitida'; fechar(); refaz(); toast('Pronto. Os avisos acesos vão chegar.'); };
      d2.querySelector('[data-d="nao"]').onclick = function () { S.notif = 'negada'; fechar(); refaz(); };
    }
    else if (a === 'sair') {
      var f2 = folha('<h2 class="t2">Sair da conta?</h2><p class="corpo">Seus avisos e seu local ficam guardados na conta. Quando voltar, o seu céu estará do mesmo jeito.</p><button class="btn btn-giz btn-largo" data-f="sim">Sair</button><button class="btn btn-texto" data-f="nao">Ficar</button>');
      f2.querySelector('[data-f="nao"]').onclick = function () { fechar(); };
      f2.querySelector('[data-f="sim"]').onclick = function () { fechar(); S.aba = 'inicio'; R.replace('boasvindas', {}, 'back'); apagarLuz(); };
    }
    else if (a === 'excluir') {
      var f3 = folha('<h2 class="t2">Excluir sua conta?</h2><p class="corpo">Isso apaga seu local e todos os seus avisos. Não dá para desfazer.' + (S.via === 'google' ? ' Sua conta do Google continua igual.' : '') + '</p><button class="btn btn-perigo btn-largo" data-f="sim">Excluir conta</button><button class="btn btn-texto" data-f="nao">Cancelar</button>');
      f3.querySelector('[data-f="nao"]').onclick = function () { fechar(); };
      f3.querySelector('[data-f="sim"]').onclick = function () { fechar(); S.avisos = {}; S.cidade = null; S.nome = ''; S.email = ''; R.replace('boasvindas', {}, 'back'); apagarLuz(); toast('Conta excluída. Até a próxima noite.'); };
    }
  });
  palco.addEventListener('change', function (ev) { var t = ev.target; if (t.dataset.act === 'tipo') S.tipos[t.dataset.id] = t.checked; });
  abas.addEventListener('click', function (ev) { var b = ev.target.closest('[data-tab]'); if (b) irAba(b.dataset.tab); });
  palco.addEventListener('input', function (ev) {
    if (ev.target.dataset.input === 'busca') {
      S.busca = ev.target.value; var pos = ev.target.selectionStart; refaz();
      var i = atual.querySelector('#busca'); i.focus(); i.setSelectionRange(pos, pos);
    }
  });
  palco.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target, kind = f.dataset.form, val = function (n) { var i = f.querySelector('[name="' + n + '"]'); return i ? i.value : ''; };
    var email = val('email').trim(), senha = val('senha');
    S.erros = {}; S.email = email;
    if (!/^\S+@\S+\.\S+$/.test(email)) S.erros.email = 'Digite um e-mail completo, como nome@exemplo.com.';
    if (kind === 'criar') {
      S.nome = val('nome').trim();
      if (!S.nome) S.erros.nome = 'Diga como podemos te chamar.';
      if (senha.length < 8) S.erros.senha = 'A senha precisa ter pelo menos 8 caracteres.';
      if (!S.erros.email && email.toLowerCase() === 'usado@exemplo.com') S.erros.email = 'Este e-mail já tem conta. Toque em Voltar e entre com ele.';
    } else {
      if (!senha) S.erros.senha = 'Digite sua senha.';
      else if (senha === 'errada') S.erros.geral = 'E-mail ou senha não conferem. Confira e tente de novo, ou toque em Esqueci a senha.';
    }
    if (Object.keys(S.erros).length) { refaz(); var bad = atual.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
    S.via = 'email';
    if (kind === 'criar') entrarNoApp(true);
    else { if (!S.nome) S.nome = email.split('@')[0].replace(/^\w/, function (c) { return c.toUpperCase(); }); if (!S.cidade) S.cidade = E.CITIES[0]; entrarNoApp(false); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && abrir.el) fechar(); });

  /* ---------- Painel do protótipo ---------- */
  var luz = tela.querySelector('.luz');
  function apagarLuz() { if (E.motion.reduced) return; luz.classList.remove('apagando'); void luz.offsetWidth; luz.classList.add('apagando'); }
  var chk = document.getElementById('reduzir');
  if (chk) { chk.checked = E.motion.reduced; chk.addEventListener('change', function () { E.motion.set(chk.checked); refaz(); }); }
  var rein = document.getElementById('reiniciar');
  if (rein) rein.addEventListener('click', function () { S.avisos = {}; S.cidade = null; S.nome = ''; S.email = ''; S.notif = 'perguntar'; S.aba = 'inicio'; S.mes = 0; fechar(true); R.replace('boasvindas', {}, 'root'); apagarLuz(); });
  E.motion.set(E.motion.reduced);

  iniciaTeto();
  R.replace('boasvindas', {}, 'root');
  apagarLuz();
})();
