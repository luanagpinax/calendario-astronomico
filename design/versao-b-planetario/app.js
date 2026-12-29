/* Estrelário · Versão B "Planetário": protótipo clicável. */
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

  /* ---------- O domo (canvas persistente) ---------- */
  var cv = tela.querySelector('.domo canvas'), ctx = cv.getContext('2d');
  var horiz = tela.querySelector('.horizonte'), pontos = tela.querySelector('.pontos'), marcador = tela.querySelector('.marcador');
  var W = 0, H = 0, dpr = 1, estrelas = [], visivel = true;
  var D = { y: 0, yAlvo: 0, rot: 0, rotAlvo: 0, ev: null, hora: 21, horaAlvo: 21, cobre: 0 };
  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function semear() {
    estrelas = [];
    for (var i = 0; i < 260; i++) {
      var r = Math.sqrt(Math.random()) * 900, a = Math.random() * Math.PI * 2;
      estrelas.push({ r: r, a: a, s: Math.random() < .08 ? 1.6 + Math.random() : .5 + Math.random() * .9, b: .35 + Math.random() * .65, tw: Math.random() * 6.28, lav: Math.random() < .3 });
    }
  }
  // Skyline genérica: morros e prédios, sem retratar uma cidade real
  function skyline() {
    var w = 400, h = 120, d = 'M0,' + h + ' L0,70 ';
    d += 'C30,62 46,40 70,44 C92,48 96,66 118,70 ';
    var x = 118;
    var alturas = [58, 50, 64, 42, 54, 36, 60, 48, 66, 52, 40, 62, 56];
    alturas.forEach(function (a, i) { var l = 10 + (i * 7) % 9; d += 'L' + x + ',' + a + ' L' + (x + l) + ',' + a + ' '; x += l; });
    d += 'C' + (x + 20) + ',58 ' + (x + 30) + ',18 ' + (x + 48) + ',16 C' + (x + 62) + ',16 ' + (x + 66) + ',40 ' + (x + 78) + ',56 ';
    d += 'C' + (x + 96) + ',64 ' + (w - 40) + ',52 ' + w + ',60 L' + w + ',' + h + ' Z';
    return '<svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" fill="#07061A"/><path d="' + d.replace(/ L0,120 Z$/, '') + '" fill="none"/></svg>';
  }
  horiz.innerHTML = skyline();

  function sst(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function mix(c1, c2, t) { return [0, 1, 2].map(function (i) { return Math.round(c1[i] + (c2[i] - c1[i]) * t); }); }
  function rgb(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; }
  function claridade(h) { h = ((h % 24) + 24) % 24; return sst(5.2, 6.8, h) * (1 - sst(18.1, 19.6, h)); }
  function crepusculo(h) { h = ((h % 24) + 24) % 24; return Math.max(Math.exp(-Math.pow((h - 6) / .7, 2)), Math.exp(-Math.pow((h - 18.9) / .8, 2))); }
  function arco(u) {
    var x0 = 28, x1 = W - 28, top = Math.max(110, D.y * .2);
    var x = x1 - u * (x1 - x0);
    var y = D.y - 6 - Math.sin(Math.PI * Math.max(0, Math.min(1, u))) * (D.y - 6 - top);
    return { x: x, y: y };
  }
  function posEvento(ev, hora) { return arco((hora - ev.rise) / (ev.set - ev.rise)); }
  function cobertura(ev, h) { return ev.cover ? ev.cover * Math.exp(-Math.pow(h - ev.best, 2) / (2 * .55 * .55)) : 0; }

  var t0 = performance.now(), ultimo = t0;
  function quadro(now) {
    var dt = Math.min(64, now - ultimo) / 1000; ultimo = now;
    var red = E.motion.reduced, k = red ? 1 : 1 - Math.pow(.0016, dt);
    D.y += (D.yAlvo - D.y) * k;
    D.rot += (D.rotAlvo - D.rot) * (red ? 1 : 1 - Math.pow(.02, dt));
    D.hora += (D.horaAlvo - D.hora) * (red ? 1 : 1 - Math.pow(.004, dt));
    if (!red) D.rotAlvo += dt * .012;
    var hsky = D.ev ? D.hora : 21.07;
    var dia = claridade(hsky), crep = crepusculo(hsky);
    if (D.ev && D.ev.body === 'sun') dia *= 1 - cobertura(D.ev, D.hora) / 100 * .45;
    // céu
    var zen = mix([11, 10, 36], [78, 66, 190], dia), hor = mix(mix([43, 30, 107], [176, 160, 255], dia), [255, 168, 96], crep * .55);
    var g = ctx.createLinearGradient(0, 0, 0, D.y);
    g.addColorStop(0, rgb(zen)); g.addColorStop(.7, rgb(mix(zen, hor, .45))); g.addColorStop(1, rgb(hor));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, Math.max(1, D.y + 2));
    // estrelas girando em torno do polo sul celeste (abaixo do horizonte, no centro)
    var px = W / 2, py = D.y + 70, alfaE = Math.max(0, 1 - dia * 1.15), t = (now - t0) / 1000;
    if (alfaE > .02) {
      for (var i = 0; i < estrelas.length; i++) {
        var s = estrelas[i], a = s.a + D.rot;
        var x = px + Math.cos(a) * s.r, y = py + Math.sin(a) * s.r;
        if (y > D.y - 2 || x < -4 || x > W + 4 || y < -4) continue;
        var tw = red ? 1 : .75 + .25 * Math.sin(t * 1.3 + s.tw);
        var fade = sst(D.y - 2, D.y - 60, y);
        ctx.fillStyle = s.lav ? 'rgba(201,188,255,' + (s.b * tw * alfaE * fade) + ')' : 'rgba(255,255,255,' + (s.b * tw * alfaE * fade) + ')';
        ctx.beginPath(); ctx.arc(x, y, s.s, 0, 6.29); ctx.fill();
      }
    }
    // arco e corpo do evento
    if (D.ev && D.y > 160) {
      var ev = D.ev;
      ctx.save(); ctx.setLineDash([2, 6]); ctx.strokeStyle = 'rgba(242,239,255,.35)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (var u = 0; u <= 1.001; u += .02) { var pp = arco(u); u ? ctx.lineTo(pp.x, pp.y) : ctx.moveTo(pp.x, pp.y); }
      ctx.stroke(); ctx.restore();
      var p = posEvento(ev, D.hora), r = ev.body === 'sun' ? 22 : ev.id === 'superlua' ? 26 : 22;
      var acima = p.y < D.y - 4 && D.hora >= ev.rise - .01 && D.hora <= ev.set + .01;
      if (ev.body === 'meteor') {
        var rx = W * .5, ry = D.y + (ev.vis === 'notv' ? 30 : -40);
        if (!red) for (var m = 0; m < 3; m++) {
          var fase = ((t * .45 + m * .37) % 1), ang = -Math.PI / 2 + (m - 1) * .7;
          var len = 60 * fase, sx = rx + Math.cos(ang) * (40 + 120 * fase), sy = ry + Math.sin(ang) * (40 + 120 * fase);
          if (sy < D.y) { ctx.strokeStyle = 'rgba(255,255,255,' + (1 - fase) * .8 + ')'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - Math.cos(ang) * len, sy - Math.sin(ang) * len); ctx.stroke(); }
        }
        p = { x: rx, y: Math.min(ry, D.y - 10) }; acima = ev.vis !== 'notv';
      } else if (acima) {
        var halo = ctx.createRadialGradient(p.x, p.y, r * .6, p.x, p.y, r * 4);
        halo.addColorStop(0, ev.body === 'sun' ? 'rgba(255,214,150,.55)' : 'rgba(225,215,255,.4)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(p.x, p.y, r * 4, 0, 6.29); ctx.fill();
        if (ev.body === 'sun') {
          ctx.fillStyle = '#FFE9BF'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.29); ctx.fill();
          var c = cobertura(ev, D.hora) / 100;
          if (c > .01) { var off = (1 - c) * r * 2.05; ctx.fillStyle = rgb(mix(zen, hor, .6)); ctx.beginPath(); ctx.arc(p.x + off * .7, p.y - off * .7, r * .94, 0, 6.29); ctx.fill(); }
        } else if (ev.body === 'moon') {
          ctx.fillStyle = 'rgba(20,16,60,.9)'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.29); ctx.fill();
          var lit = E.moonLitPath(ev.phase || 0, p.x, p.y, r);
          if (lit && window.Path2D) { ctx.fillStyle = '#EDE8FF'; ctx.fill(new Path2D(lit)); }
          else { ctx.strokeStyle = 'rgba(237,232,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.29); ctx.stroke(); }
          if (ev.id === 'penumbral') { var pen = Math.exp(-Math.pow(D.hora - ev.best, 2) / (2 * .9 * .9)) * .38; ctx.fillStyle = 'rgba(30,20,60,' + pen + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.29); ctx.fill(); }
        }
      }
      marcador.style.opacity = D.mostraMarca && acima ? 1 : 0;
      marcador.style.left = p.x + 'px'; marcador.style.top = (p.y - r) + 'px';
    } else marcador.style.opacity = 0;
    // recorte do domo e horizonte
    cv.style.clipPath = 'inset(0 0 ' + Math.max(0, H - D.y - 1) + 'px 0)';
    horiz.style.transform = 'translateY(' + D.y + 'px)';
    pontos.style.transform = 'translateY(' + (D.y - 22) + 'px)';
    pontos.style.opacity = D.ev && D.y > 200 ? .8 : 0;
    if (visivel) requestAnimationFrame(quadro);
  }
  window.addEventListener('resize', medir);
  document.addEventListener('visibilitychange', function () { visivel = !document.hidden; if (visivel) { ultimo = performance.now(); requestAnimationFrame(quadro); } });
  function domo(o) {
    var alt = { cheio: H * .72, meio: H * .5, detalhe: H * .44, faixa: 124, entrada: H * .3 }[o.h] || H * .5;
    D.yAlvo = alt; D.ev = o.ev || null; D.mostraMarca = !!o.marca;
    if (o.hora != null) { D.horaAlvo = o.hora; if (o.de != null) D.hora = o.de; }
    if (o.gira) D.rotAlvo += o.gira;
    marcador.querySelector('.leitura').textContent = o.marca || '';
  }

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
  function horaBest(e) { return e.best != null ? e.best : e.h + e.mi / 60; }
  function fmtHora(h) { h = ((h % 24) + 24) % 24; var hh = Math.floor(h), mm = Math.round((h - hh) * 60); if (mm === 60) { hh = (hh + 1) % 24; mm = 0; } return E.pad(hh) + ':' + E.pad(mm); }
  function topoDomo() {
    var ini = (S.nome || 'Você').trim().charAt(0).toUpperCase();
    return '<div class="topo-domo"><button class="local" data-go="local" data-p=\'{"trocar":1}\' aria-label="Trocar o céu: ' + esc(S.cidade.n) + '">' + ic('pin', 20) + '<span class="txt"><small>Céu de</small>' + esc(S.cidade.n) + '</span>' + ic('down', 18) + '</button>' +
      '<button class="redondo avatar" data-tab="ajustes" aria-label="Sua conta">' + esc(ini) + '</button></div>';
  }
  function campo(id, rotulo, tipo, valor, extra) {
    var err = S.erros[id];
    return '<div class="campo' + (err ? ' com-erro' : '') + '"><label for="' + id + '">' + rotulo + '</label><div class="caixa">' +
      '<input id="' + id + '" name="' + id + '" type="' + tipo + '" value="' + esc(valor || '') + '" autocomplete="' + (tipo === 'password' ? 'current-password' : tipo === 'email' ? 'email' : 'name') + '"' + (err ? ' aria-invalid="true" aria-describedby="' + id + '-m"' : '') + '>' +
      (extra || '') + '</div>' + (err ? '<span class="msg" id="' + id + '-m">' + err + '</span>' : '') + '</div>';
  }
  function btnGoogle() { return '<button type="button" class="btn btn-google btn-largo" data-act="google"><span class="g">' + E.GOOGLE_G + '</span>Continuar com o Google</button>'; }
  function dataCirculo(e) { return '<span class="data" aria-hidden="true"><b>' + E.pad(e.d) + '</b><span>' + E.MONTHS_SHORT[e.m] + '</span></span>'; }
  function leadTxt() { var l = E.LEADS.filter(function (x) { return x.id === S.antecedencia; })[0]; return l.label.toLowerCase(); }
  function botaoAviso(e, largo) {
    var on = !!S.avisos[e.id], cls = largo ? ' btn-largo' : '';
    if (on) return '<button class="btn btn-ligado' + cls + '" data-act="aviso" data-id="' + e.id + '" aria-pressed="true">' + ic('check', 22) + 'Aviso ligado · ' + leadTxt() + '</button>';
    if (e.vis === 'notv') return '<button class="btn btn-contorno' + cls + '" data-act="aviso" data-id="' + e.id + '" aria-pressed="false">' + ic('bell', 22) + 'Avisar mesmo assim</button>';
    return '<button class="btn btn-ambar' + cls + '" data-act="aviso" data-id="' + e.id + '" aria-pressed="false">' + ic('bell', 22) + 'Avisar antes</button>';
  }
  function itemEvento(e) {
    var on = !!S.avisos[e.id];
    return '<li><button class="item" data-ev="' + e.id + '">' + dataCirculo(e) +
      '<span class="meta"><span class="t3">' + esc(e.name) + '</span><span class="peq">' + E.WEEK_SHORT[new Date(e.y, e.m, e.d).getDay()] + ' · ' + esc(linhaHora(e)) + '</span>' + etq(e) + '</span>' +
      (on ? ic('bell', 20, 'sino') : ic('chev', 20, 'seta')) + '</button></li>';
  }

  /* ---------- Telas ---------- */
  var T = {};
  T.boasvindas = function () {
    return { domo: { h: 'cheio' }, cls: 'boas', html: '<div class="texto-boas"><h1 class="t1">Sente-se. As luzes vão se apagar.</h1>' +
      '<p class="corpo">O Estrelário projeta o céu da sua cidade e te avisa antes de cada eclipse, superlua e chuva de meteoros.</p>' +
      '<div class="botoes">' + btnGoogle() + '<button class="btn btn-ambar btn-largo" data-go="criar">Criar conta com e-mail</button>' +
      '<button class="btn btn-texto" data-go="entrar">Já tenho conta</button></div></div>' };
  };
  T.entrar = function () {
    return { domo: { h: 'entrada' }, html: '<div class="topo-domo"><button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button></div><div class="painel-form">' +
      '<h1 class="t1">Bem-vindo de volta ao domo</h1><p class="corpo" style="margin-top:8px">Entre para ver a programação do seu céu.</p>' +
      '<form class="form" data-form="entrar" novalidate>' + btnGoogle() + '<div class="ou">ou</div>' +
      (S.erros.geral ? '<div class="erro-caixa" role="alert">' + ic('alert') + '<p>' + S.erros.geral + '</p></div>' : '') +
      campo('email', 'E-mail', 'email', S.email) + campo('senha', 'Senha', 'password', '', '<button type="button" class="mostrar" data-act="mostrar">Mostrar</button>') +
      '<button type="button" class="btn btn-texto" style="justify-self:start;padding:0" data-act="esqueci">Esqueci a senha</button>' +
      '<button class="btn btn-ambar btn-largo" type="submit">Entrar</button>' +
      '<p class="peq" style="text-align:center">No protótipo, a senha "errada" mostra o aviso de erro.</p></form></div>' };
  };
  T.criar = function () {
    return { domo: { h: 'entrada' }, html: '<div class="topo-domo"><button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button></div><div class="painel-form">' +
      '<h1 class="t1">Garanta sua poltrona no domo</h1><p class="corpo" style="margin-top:8px">Com uma conta, o seu céu e os seus avisos ficam guardados.</p>' +
      '<form class="form" data-form="criar" novalidate>' + btnGoogle() + '<div class="ou">ou</div>' +
      campo('nome', 'Como podemos te chamar?', 'text', S.nome) + campo('email', 'E-mail', 'email', S.email) +
      campo('senha', 'Senha (pelo menos 8 caracteres)', 'password', '', '<button type="button" class="mostrar" data-act="mostrar">Mostrar</button>') +
      '<button class="btn btn-ambar btn-largo" type="submit">Criar conta</button>' +
      '<p class="peq" style="text-align:center">No protótipo, usado@exemplo.com mostra o aviso de e-mail já cadastrado.</p></form></div>' };
  };
  T.entrando = function () {
    return { domo: { h: 'cheio', gira: .6 }, html: '<div class="centro"><div class="giro" role="progressbar" aria-label="Entrando"></div><p class="t3">Entrando com sua conta do Google…</p></div>' };
  };
  T.local = function (p) {
    var q = E.norm(S.busca);
    var res = q ? E.CITIES.filter(function (c) { return E.norm(c.n + ' ' + c.uf).indexOf(q) > -1; }) : [];
    var lista = q ? (res.length ? '<ul class="lista" style="margin-top:8px">' + res.map(function (c) {
      return '<li><button class="item" style="grid-template-columns:40px 1fr auto;min-height:64px" data-act="cidade" data-n="' + esc(c.n) + '">' + ic('pin', 22) + '<span class="meta"><span class="t3">' + esc(c.n) + ', ' + c.uf + '</span><span class="peq">Fuso ' + esc(c.fuso) + '</span></span>' + ic('chev', 20, 'seta') + '</button></li>';
    }).join('') + '</ul>' : '<div class="vazio-msg"><p class="t3">Nenhuma cidade com esse nome no mapa</p><p class="peq">Confira a grafia ou tente uma cidade vizinha.</p></div>') : '';
    return { domo: { h: 'entrada', gira: .3 }, html: '<div class="topo-domo">' + (p.trocar ? '<button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button>' : '<span></span>') + '</div><div class="painel-form">' +
      '<h1 class="t1">Qual céu vamos projetar?</h1><p class="corpo" style="margin-top:8px">O que dá para ver e o horário de cada evento mudam de cidade para cidade.</p>' +
      '<div class="form"><button class="btn btn-ambar btn-largo" data-act="gps">' + ic('gps', 22) + 'Usar minha localização</button><div class="ou">ou</div>' +
      '<div class="campo"><label for="busca">Buscar cidade</label><div class="caixa">' + ic('search', 22) + '<input id="busca" type="search" placeholder="Ex.: Recife" value="' + esc(S.busca) + '" data-input="busca" autocomplete="off"></div></div></div>' + lista + '</div>' };
  };
  T.inicio = function () {
    var e = E.nextVisible(), outros = E.EVENTS.filter(function (x) { return x.id !== e.id; });
    var hora = e.text ? e.text : E.timeOf(e, S.cidade);
    return { abas: true, domo: { h: 'meio', ev: e, hora: horaBest(e), marca: E.shortDate(e) + ' · ' + (e.text ? e.text.toLowerCase() : E.timeShort(e, S.cidade)) },
      html: topoDomo() + '<div class="sob-domo" style="top:' + Math.round(H * .5 - 70) + 'px">' +
      '<article class="sessao"><h1 class="t1">' + esc(e.name) + '</h1>' +
      '<p class="peq">A próxima sessão no seu céu começa ' + E.countdown(e) + '.</p>' +
      '<div class="linha-info">' + etq(e) + '<span class="peq">' + E.longDate(e) + '</span></div>' +
      '<div class="hora"><span class="leit">' + esc(e.text ? e.text : E.timeShort(e, S.cidade)) + '</span><span class="peq">' + (e.text ? 'melhor momento' : 'melhor horário') + '</span></div>' +
      '<div class="botoes">' + botaoAviso(e) + '<button class="btn btn-contorno" data-ev="' + e.id + '">Ver no céu</button></div></article>' +
      '<section class="secao"><h2 class="t2">Próximas sessões</h2><ul class="lista">' + outros.map(itemEvento).join('') + '</ul></section>' +
      '<p class="peq" style="margin-top:18px">Horários no fuso ' + esc(S.cidade.fuso) + '.</p></div>' };
  };
  T.detalhe = function (p) {
    var e = E.byId(p.id), m = E.MEDIA[e.media], img = E.motion.reduced ? m.still : m.src;
    var lo = Math.floor(e.rise), hi = Math.ceil(e.set), best = horaBest(e);
    var temRelogio = e.body !== 'meteor' && !e.quiet;
    return { domo: { h: 'detalhe', ev: e, hora: best, de: temRelogio ? e.rise : best, marca: e.name, gira: .25 }, penumbra: true, html:
      '<div class="topo-domo"><button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button></div>' +
      '<div class="folha-detalhe" style="top:' + Math.round(H * .44 - 6) + 'px"><div class="alca"></div>' +
      '<h1 class="t1">' + esc(e.name) + '</h1><p class="corpo" style="margin:6px 0 10px">' + E.longDate(e) + '</p>' + etq(e) +
      (temRelogio ? '<div class="relogio"><div class="linha-hora"><span class="peq">Gire o céu: arraste para mudar a hora</span></div>' +
        '<div class="linha-hora"><span class="leit grande" data-leitura>' + fmtHora(best) + '</span><span class="peq" data-estado></span></div>' +
        '<input type="range" min="' + lo + '" max="' + hi + '" step="0.05" value="' + best + '" data-relogio aria-label="Hora no céu" aria-valuetext="' + fmtHora(best) + '">' +
        (e.cover ? '<div class="cobertura"><span class="peq">Sol coberto</span><span class="barra"><i data-barra style="width:' + e.cover + '%"></i></span><span class="leit" data-cobre>' + e.cover + '%</span></div><p class="peq">Simulação aproximada para o Rio de Janeiro. No app, a conta é feita para o seu local.</p>' : '') +
        '</div>' : '<div class="relogio"><span class="peq">' + (e.vis === 'notv' ? 'Horário do pico' : 'Horário da fase') + '</span><span class="leit grande fora">' + esc(E.timeShort(e, S.cidade)) + '</span><span class="peq">Fuso ' + esc(S.cidade.fuso) + '</span></div>') +
      (e.danger ? '<div class="perigo-aviso" role="note">' + ic('alert') + '<p><strong>Proteja os olhos.</strong> ' + esc(e.tip) + '</p></div>' : '') +
      '<div class="bloco"><h2 class="t2">No seu céu</h2><p class="corpo">' + esc(e.local) + '</p></div>' +
      (e.danger ? '' : '<div class="bloco"><h2 class="t2">Como ver</h2><p class="corpo">' + esc(e.tip) + '</p></div>') +
      '<figure class="foto"><img src="../imagens/' + img + '" alt="' + esc(m.alt) + '" width="700" height="400" loading="lazy"><figcaption>' + esc(m.cap) + '</figcaption></figure>' +
      '</div><div class="rodape-acao">' + botaoAviso(e, true) + '</div>' };
  };
  T.calendario = function () {
    var m = S.mes, first = new Date(2027, m, 1).getDay(), dias = new Date(2027, m + 1, 0).getDate(), evs = E.eventsOfMonth(m), cel = '';
    ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'].forEach(function (d) { cel += '<span class="sem" aria-hidden="true">' + d + '</span>'; });
    for (var i = 0; i < first; i++) cel += '<span class="dia vazio"></span>';
    for (var d = 1; d <= dias; d++) {
      var ev = evs.filter(function (x) { return x.d === d; })[0], pk = E.phaseKey(m, d);
      var lit = E.moonLitPath(E.phaseOn(m, d), 50, 50, 40);
      var marca = ev ? '<span class="ponto ' + ev.vis + '"></span>' : pk ? '<svg class="marca" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#12102F" stroke="#8079C4" stroke-width="5"/>' + (lit ? '<path d="' + lit + '" fill="#EDE8FF"/>' : '') + '</svg>' : '<span style="height:14px"></span>';
      var label = d + ' de ' + E.MONTHS[m] + (ev ? ', ' + ev.name : pk ? ', ' + E.PHASE_NAME[pk] : '');
      cel += '<button class="dia' + (ev ? ' ev' : '') + '" data-act="dia" data-d="' + d + '" aria-pressed="' + (S.diaSel === d) + '" aria-label="' + esc(label) + '">' + d + marca + '</button>';
    }
    var sel = S.diaSel ? evs.filter(function (x) { return x.d === S.diaSel; }) : evs, pkSel = S.diaSel && E.phaseKey(m, S.diaSel);
    var lista = sel.length ? '<ul class="lista">' + sel.map(itemEvento).join('') + '</ul>' : '';
    if (S.diaSel && !sel.length) {
      var lit2 = E.moonLitPath(E.phaseOn(m, S.diaSel), 50, 50, 40);
      lista = '<div class="vazio-msg" style="padding:12px"><svg class="lua-mini" width="56" height="56" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#12102F" stroke="#8079C4" stroke-width="3"/>' + (lit2 ? '<path d="' + lit2 + '" fill="#EDE8FF"/>' : '') + '</svg><p class="t3">' + (pkSel ? E.PHASE_NAME[pkSel] : 'Sem sessão especial') + '</p><p class="peq">A Lua fica assim no seu céu nesta noite, vista do hemisfério sul.</p></div>';
    }
    return { abas: true, domo: { h: 'faixa' }, html: '<div class="rolagem" style="padding-top:136px"><h1 class="t1" style="font-size:26px;line-height:32px">Programação do céu</h1>' +
      '<div class="mes-topo"><button class="redondo" data-act="mes" data-dir="-1" aria-label="Mês anterior"' + (m === 0 ? ' disabled style="opacity:.35"' : '') + '>' + ic('back') + '</button>' +
      '<h2 class="t2">' + E.MONTHS[m].charAt(0).toUpperCase() + E.MONTHS[m].slice(1) + ' de 2027</h2>' +
      '<button class="redondo" data-act="mes" data-dir="1" aria-label="Próximo mês"' + (m === 2 ? ' disabled style="opacity:.35"' : '') + '>' + ic('chev') + '</button></div>' +
      '<div class="grade">' + cel + '</div>' +
      '<div class="legenda"><span><i style="width:8px;height:8px;border-radius:50%;background:var(--vis);display:inline-block"></i>Visível daqui</span><span><i style="width:8px;height:8px;border-radius:50%;background:var(--part);display:inline-block"></i>Parcial</span><span><i style="width:8px;height:8px;border-radius:50%;border:1.5px solid var(--apoio);display:inline-block"></i>Não visível</span></div>' +
      '<section class="secao"><h2 class="t2">' + (S.diaSel ? S.diaSel + ' de ' + E.MONTHS[m] : 'Sessões do mês') + '</h2>' + lista + '</section>' +
      (m === 2 && !S.diaSel ? '<p class="peq">Em março o domo só mostra as fases da Lua. As próximas chuvas de meteoros boas para o Brasil chegam em maio.</p>' : '') + '</div>' };
  };
  T.avisos = function () {
    var on = E.EVENTS.filter(function (e) { return S.avisos[e.id]; });
    return { abas: true, domo: { h: 'faixa' }, html: '<div class="rolagem" style="padding-top:136px"><h1 class="t1" style="font-size:26px;line-height:32px">Seus avisos</h1>' +
      (S.notif === 'negada' ? '<div class="erro-caixa" role="alert" style="margin-top:14px">' + ic('bell') + '<p>As notificações estão desligadas no Android, então nenhum aviso vai chegar. <button class="btn btn-texto" style="min-height:44px;padding:0;color:var(--erro)" data-act="permitir">Abrir configurações</button></p></div>' : '') +
      '<section class="secao" style="margin-top:14px"><h2 class="t2">Sessões marcadas</h2>' +
      (on.length ? '<ul class="lista">' + on.map(itemEvento).join('') + '</ul>' : '<div class="vazio-msg"><p class="t3">Nenhuma sessão marcada ainda</p><p class="peq">Abra um evento e toque em Avisar antes. Ele aparece aqui.</p><button class="btn btn-contorno" data-tab="inicio">Ver a próxima sessão</button></div>') +
      '</section><section class="secao"><h2 class="t2">Quando avisar</h2><div class="chips" role="radiogroup" aria-label="Antecedência dos avisos">' +
      E.LEADS.map(function (l) { return '<button class="chip" role="radio" aria-checked="' + (S.antecedencia === l.id) + '" data-act="lead" data-id="' + l.id + '">' + (S.antecedencia === l.id ? ic('check', 18) : '') + l.label + '</button>'; }).join('') +
      '</div></section><section class="secao"><h2 class="t2">Avisar sozinho</h2><p class="peq" style="margin-top:4px">Novos eventos destes tipos já entram na sua lista de avisos.</p><ul class="ajustes">' +
      E.TYPES.map(function (t) { return '<li><label class="ajuste" style="grid-template-columns:1fr auto"><span class="t3">' + t.label + '</span><span class="sw"><input type="checkbox" data-act="tipo" data-id="' + t.id + '"' + (S.tipos[t.id] ? ' checked' : '') + '><span></span></span></label></li>'; }).join('') + '</ul></section></div>' };
  };
  T.ajustes = function () {
    var notifTxt = S.notif === 'permitida' ? 'Permitidas' : S.notif === 'negada' ? 'Desligadas no Android' : 'Ainda não pedimos';
    return { abas: true, domo: { h: 'faixa' }, html: '<div class="rolagem" style="padding-top:136px"><h1 class="t1" style="font-size:26px;line-height:32px">Ajustes</h1><ul class="ajustes">' +
      '<li><button class="ajuste" data-go="local" data-p=\'{"trocar":1}\'>' + ic('pin') + '<span class="v"><span class="t3">Céu projetado</span><span class="peq">' + esc(S.cidade.n + ', ' + S.cidade.uf) + '</span></span>' + ic('chev', 20) + '</button></li>' +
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
    Object.keys(E.MEDIA).forEach(function (k) { var m = E.MEDIA[k], key = m.src + m.cap.split(' · ')[1]; if (!vistos[key]) { vistos[key] = 1; itens.push(m); } });
    return { abas: true, domo: { h: 'faixa' }, html: '<div class="rolagem" style="padding-top:136px"><div class="topo-domo"><button class="redondo" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button></div>' +
      '<h1 class="t1" style="font-size:26px;line-height:32px">Créditos das imagens</h1><p class="corpo" style="margin-top:8px">As fotos são de eventos parecidos de outros anos. Cada uma diz onde e quando foi feita.</p>' +
      '<ul class="lista" style="margin-top:16px">' + itens.map(function (m) { return '<li class="item" style="cursor:default;grid-template-columns:72px 1fr"><img src="../imagens/' + m.still + '" alt="" width="72" height="48" style="border-radius:12px;object-fit:cover;width:72px;height:48px"><span class="peq">' + esc(m.cap) + '</span></li>'; }).join('') + '</ul>' +
      '<p class="peq" style="margin-top:16px">Imagens da NASA usadas com crédito, sem sugerir apoio da NASA.</p></div>' };
  };

  /* ---------- Montagem e transições ---------- */
  var atual = null, penumbra = tela.querySelector('.penumbra');
  function render(top, from, how) {
    var v = T[top.s](top.p || {});
    var camada = document.createElement('div');
    camada.className = 'camada ' + (v.cls || '') + (v.abas ? ' com-abas' : '');
    camada.innerHTML = v.html;
    var par = how === 'back' ? ['entra-tras', 'sai-tras'] : how === 'mesma' ? [null, null] : ['entra-frente', 'sai-frente'];
    var gira = 0;
    if (how === 'tab') { var dir = top.dir || 1; par = dir > 0 ? ['entra-dir', 'sai-dir'] : ['entra-esq', 'sai-esq']; gira = dir * .45; }
    else if (how === 'forward') gira = .18; else if (how === 'back') gira = -.18;
    var o = v.domo || {}; if (how !== 'mesma') o.gira = (o.gira || 0) + gira; else { o.gira = 0; o.de = null; if (top.s === 'detalhe') o.hora = D.horaAlvo; }
    domo(o);
    penumbra.classList.toggle('on', !!v.penumbra);
    var velha = atual;
    if (velha && par[1]) { velha.classList.add(par[1]); velha.style.pointerEvents = 'none'; setTimeout(function () { velha.remove(); }, E.motion.reduced ? 140 : 400); }
    else if (velha) velha.remove();
    if (par[0]) camada.classList.add(par[0]);
    palco.appendChild(camada); atual = camada;
    abas.classList.toggle('escondida', !v.abas);
    if (v.abas) Array.prototype.forEach.call(abas.querySelectorAll('.aba'), function (b) { if (b.dataset.tab === S.aba) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (top.s === 'detalhe') ligaRelogio(camada, E.byId(top.p.id), how === 'mesma');
  }
  // Gesto de assinatura: arrastar o relógio gira o céu e move o evento pelo arco
  function ligaRelogio(camada, e, manter) {
    var r = camada.querySelector('[data-relogio]'); if (!r) return;
    var leit = camada.querySelector('[data-leitura]'), est = camada.querySelector('[data-estado]'), barra = camada.querySelector('[data-barra]'), cob = camada.querySelector('[data-cobre]');
    function mostra(h) {
      leit.textContent = fmtHora(h); r.setAttribute('aria-valuetext', fmtHora(h));
      var u = (h - e.rise) / (e.set - e.rise), alto = u > 0 && u < 1;
      leit.classList.toggle('fora', !alto);
      est.textContent = !alto ? 'Abaixo do horizonte' : u < .22 ? 'Baixo, no leste' : u > .78 ? 'Baixo, no oeste' : 'Alto no céu';
      if (barra) { var c = Math.round(cobertura(e, h)); barra.style.width = c + '%'; cob.textContent = c + '%'; }
    }
    if (manter) { r.value = D.horaAlvo; mostra(D.horaAlvo); }
    else if (!E.motion.reduced) {
      // abertura: o evento sobe pelo arco até o melhor horário
      var ini = performance.now(), de = e.rise, ate = horaBest(e);
      (function passo(now) { var k = Math.min(1, (now - ini) / 1600), ee = 1 - Math.pow(1 - k, 3), h = de + (ate - de) * ee; r.value = h; mostra(h); if (k < 1 && document.body.contains(r) && !r.dataset.mexeu) requestAnimationFrame(passo); })(ini);
    } else mostra(horaBest(e));
    r.addEventListener('input', function () { r.dataset.mexeu = 1; var h = Number(r.value); D.horaAlvo = h; mostra(h); });
  }
  var R = new E.Router(render);
  var renderOrig = R.render;
  R.render = function (top, from, how) { if (how === 'tab') top.dir = TABS.indexOf(top.s) >= TABS.indexOf(from && from.s) ? 1 : -1; renderOrig(top, from, how); };
  function irAba(tab) { if (tab === S.aba && R.stack.length === 1) return; S.aba = tab; S.diaSel = null; R.replace(tab, {}, 'tab'); }
  function refaz() { var top = R.top(), sc = atual && atual.querySelector('.rolagem, .sob-domo, .folha-detalhe, .painel-form'), y = sc ? sc.scrollTop : 0; render(top, top, 'mesma'); var n = atual.querySelector('.rolagem, .sob-domo, .folha-detalhe, .painel-form'); if (n) n.scrollTop = y; }

  /* ---------- Folhas, diálogos e avisos rápidos ---------- */
  var veu = tela.querySelector('.veu');
  function abrir(el) { fechar(true); tela.appendChild(el); veu.hidden = false; requestAnimationFrame(function () { veu.classList.add('on'); el.classList.add('on'); var f = el.querySelector('button, input'); if (f) f.focus(); }); abrir.el = el; }
  function fechar(imediato) { var el = abrir.el; if (!el) return; abrir.el = null; el.classList.remove('on'); veu.classList.remove('on'); setTimeout(function () { el.remove(); if (!abrir.el) veu.hidden = true; }, imediato ? 0 : 450); }
  veu.addEventListener('click', function () { fechar(); });
  function folha(html) { var d = document.createElement('div'); d.className = 'folha'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = '<div class="alca"></div>' + html; abrir(d); return d; }
  function dialogo(html) { var d = document.createElement('div'); d.className = 'dialogo'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = html; abrir(d); return d; }
  var toastT = null;
  function toast(txt) {
    var old = tela.querySelector('.aviso-rapido'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'aviso-rapido' + (abas.classList.contains('escondida') ? ' sem-abas' : ''); t.setAttribute('role', 'status');
    t.innerHTML = '<span>' + esc(txt) + '</span><button>OK</button>'; tela.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('on'); });
    var tira = function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 400); };
    t.querySelector('button').onclick = tira; clearTimeout(toastT); toastT = setTimeout(tira, 3600);
  }

  /* ---------- Ações ---------- */
  function entrarNoApp(novo) { S.aba = 'inicio'; if (novo || !S.cidade) R.replace('local', {}, 'root'); else R.replace('inicio', {}, 'root'); }
  function alternaAviso(id) {
    if (S.notif === 'perguntar') return pedirNotificacao(id);
    var e = E.byId(id);
    if (S.avisos[id]) { delete S.avisos[id]; refaz(); toast('Aviso desligado para ' + e.name + '.'); }
    else { S.avisos[id] = true; refaz(); toast(S.notif === 'negada' ? 'Aviso marcado, mas as notificações estão desligadas no Android.' : 'Combinado. Te chamamos ' + leadTxt() + ' da sessão.'); }
  }
  function pedirNotificacao(id) {
    var f = folha('<h2 class="t2">Posso te chamar antes da sessão começar?</h2><p class="corpo">Para avisar antes de cada evento, o Estrelário precisa enviar notificações. Você escolhe quais eventos e com quanta antecedência.</p><button class="btn btn-ambar btn-largo" data-f="sim">Continuar</button><button class="btn btn-texto" data-f="nao">Agora não</button>');
    f.querySelector('[data-f="nao"]').onclick = function () { fechar(); };
    f.querySelector('[data-f="sim"]').onclick = function () {
      var d = dialogo(ic('bell', 24) + '<p class="t3">Permitir que o Estrelário envie notificações?</p><div class="opcoes"><button data-d="sim">Permitir</button><button data-d="nao">Não permitir</button></div>');
      d.querySelector('[data-d="sim"]').onclick = function () { S.notif = 'permitida'; fechar(); setTimeout(function () { alternaAviso(id); }, 300); };
      d.querySelector('[data-d="nao"]').onclick = function () { S.notif = 'negada'; fechar(); setTimeout(function () { S.avisos[id] = true; refaz(); toast('Aviso marcado, mas as notificações estão desligadas no Android.'); }, 300); };
    };
  }
  function google() {
    var d = dialogo('<div style="display:flex;justify-content:center">' + E.GOOGLE_G + '</div><p class="t3" style="text-align:center;font-size:20px">Escolha uma conta</p><p class="peq" style="text-align:center;color:#C4C7C5">para continuar no Estrelário</p>' +
      '<button class="conta-google" data-g="1"><span class="bola">M</span><span><span style="display:block">Marina Alves</span><span style="font-size:13px;color:#C4C7C5">marina.alves@gmail.com</span></span></button>' +
      '<p style="font-size:12px;line-height:16px;color:#C4C7C5;margin:4px 0 0">Conta de exemplo. No app, essa janela é do próprio Google.</p>');
    d.style.background = '#1F1F1F';
    d.querySelector('[data-g]').onclick = function () { fechar(); S.nome = 'Marina'; S.email = 'marina.alves@gmail.com'; S.via = 'google'; R.go('entrando', {}, 'forward'); setTimeout(function () { entrarNoApp(true); }, E.motion.reduced ? 500 : 1400); };
  }

  palco.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-go],[data-act],[data-ev],[data-tab]');
    if (!b || b.disabled) return;
    if (b.dataset.tab) { ev.preventDefault(); irAba(b.dataset.tab); return; }
    if (b.dataset.ev) { R.go('detalhe', { id: b.dataset.ev }, 'forward'); return; }
    if (b.dataset.go) { S.erros = {}; if (b.dataset.go === 'local') S.busca = ''; R.go(b.dataset.go, b.dataset.p ? JSON.parse(b.dataset.p) : {}, 'forward'); return; }
    var a = b.dataset.act;
    if (a === 'voltar') { S.erros = {}; R.back(); }
    else if (a === 'google') google();
    else if (a === 'mostrar') { var inp = b.parentNode.querySelector('input'); inp.type = inp.type === 'password' ? 'text' : 'password'; b.textContent = inp.type === 'password' ? 'Mostrar' : 'Ocultar'; }
    else if (a === 'esqueci') { var f = folha('<h2 class="t2">Esqueceu a senha?</h2><p class="corpo">Digite o e-mail da sua conta. Mandamos um link para você criar uma senha nova.</p>' + campo('em2', 'E-mail', 'email', S.email) + '<button class="btn btn-ambar btn-largo" data-f="ok">Enviar link</button>'); f.querySelector('[data-f="ok"]').onclick = function () { fechar(); toast('Se esse e-mail tiver conta, o link chega em alguns minutos.'); }; }
    else if (a === 'gps') {
      var d = dialogo(ic('pin', 24) + '<p class="t3">Permitir que o Estrelário acesse a localização deste aparelho?</p><div class="opcoes"><button data-d="sim">Ao usar o app</button><button data-d="uma">Só desta vez</button><button data-d="nao">Não permitir</button></div>');
      var ok = function () { fechar(); S.cidade = E.CITIES[0]; toast('Projetando o céu de Rio de Janeiro, RJ.'); setTimeout(function () { S.aba = 'inicio'; R.replace('inicio', {}, 'root'); }, 500); };
      d.querySelector('[data-d="sim"]').onclick = ok; d.querySelector('[data-d="uma"]').onclick = ok;
      d.querySelector('[data-d="nao"]').onclick = function () { fechar(); toast('Sem a localização, é só buscar sua cidade aqui embaixo.'); var i = atual.querySelector('#busca'); if (i) i.focus(); };
    }
    else if (a === 'cidade') {
      var trocando = R.stack.length > 1 && S.cidade;
      S.cidade = E.CITIES.filter(function (c) { return c.n === b.dataset.n; })[0]; S.busca = '';
      if (trocando) { R.back(); toast('Agora o domo mostra o céu de ' + S.cidade.n + '.'); } else { S.aba = 'inicio'; R.replace('inicio', {}, 'root'); }
    }
    else if (a === 'aviso') alternaAviso(b.dataset.id);
    else if (a === 'lead') { S.antecedencia = b.dataset.id; refaz(); }
    else if (a === 'mes') { S.mes = Math.max(0, Math.min(2, S.mes + Number(b.dataset.dir))); S.diaSel = null; var top = R.top(); top.dir = Number(b.dataset.dir); renderOrig(top, top, 'tab'); }
    else if (a === 'dia') { var dd = Number(b.dataset.d); S.diaSel = S.diaSel === dd ? null : dd; refaz(); }
    else if (a === 'permitir') {
      if (S.notif === 'permitida') { toast('As notificações já estão permitidas.'); return; }
      var d2 = dialogo(ic('bell', 24) + '<p class="t3">Permitir que o Estrelário envie notificações?</p><div class="opcoes"><button data-d="sim">Permitir</button><button data-d="nao">Não permitir</button></div>');
      d2.querySelector('[data-d="sim"]').onclick = function () { S.notif = 'permitida'; fechar(); refaz(); toast('Pronto. Os avisos vão chegar.'); };
      d2.querySelector('[data-d="nao"]').onclick = function () { S.notif = 'negada'; fechar(); refaz(); };
    }
    else if (a === 'sair') {
      var f2 = folha('<h2 class="t2">Sair da conta?</h2><p class="corpo">Seu céu e seus avisos ficam guardados. É só entrar de novo para voltar à sessão.</p><button class="btn btn-ambar btn-largo" data-f="sim">Sair</button><button class="btn btn-texto" data-f="nao">Ficar</button>');
      f2.querySelector('[data-f="nao"]').onclick = function () { fechar(); };
      f2.querySelector('[data-f="sim"]').onclick = function () { fechar(); S.aba = 'inicio'; R.replace('boasvindas', {}, 'back'); apagarLuzes(); };
    }
    else if (a === 'excluir') {
      var f3 = folha('<h2 class="t2">Excluir sua conta?</h2><p class="corpo">Isso apaga seu céu salvo e todos os seus avisos. Não dá para desfazer.' + (S.via === 'google' ? ' Sua conta do Google continua igual.' : '') + '</p><button class="btn btn-perigo btn-largo" data-f="sim">Excluir conta</button><button class="btn btn-texto" data-f="nao">Cancelar</button>');
      f3.querySelector('[data-f="nao"]').onclick = function () { fechar(); };
      f3.querySelector('[data-f="sim"]').onclick = function () { fechar(); S.avisos = {}; S.cidade = null; S.nome = ''; S.email = ''; R.replace('boasvindas', {}, 'back'); apagarLuzes(); toast('Conta excluída. Até a próxima sessão.'); };
    }
  });
  palco.addEventListener('change', function (ev) { var t = ev.target; if (t.dataset.act === 'tipo') S.tipos[t.dataset.id] = t.checked; });
  abas.addEventListener('click', function (ev) { var b = ev.target.closest('[data-tab]'); if (b) irAba(b.dataset.tab); });
  palco.addEventListener('input', function (ev) {
    if (ev.target.dataset.input === 'busca') { S.busca = ev.target.value; var pos = ev.target.selectionStart; refaz(); var i = atual.querySelector('#busca'); i.focus(); i.setSelectionRange(pos, pos); }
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
  var luzes = tela.querySelector('.luzes');
  function apagarLuzes() { if (E.motion.reduced) return; luzes.classList.remove('apagando'); void luzes.offsetWidth; luzes.classList.add('apagando'); D.rot -= .5; }
  var chk = document.getElementById('reduzir');
  if (chk) { chk.checked = E.motion.reduced; chk.addEventListener('change', function () { E.motion.set(chk.checked); refaz(); }); }
  var rein = document.getElementById('reiniciar');
  if (rein) rein.addEventListener('click', function () { S.avisos = {}; S.cidade = null; S.nome = ''; S.email = ''; S.notif = 'perguntar'; S.aba = 'inicio'; S.mes = 0; fechar(true); R.replace('boasvindas', {}, 'root'); apagarLuzes(); });
  E.motion.set(E.motion.reduced);

  medir(); semear(); D.y = D.yAlvo = H * .72;
  R.replace('boasvindas', {}, 'root'); apagarLuzes();
  requestAnimationFrame(quadro);
})();
