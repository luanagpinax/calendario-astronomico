# Arquivos finais da marca Estrelário (símbolo Rastro), escolhido pela Luana em 30/12/2026.
import os, sys, math, random, subprocess
sys.path.insert(0, os.path.dirname(__file__))
from marca import (SIMBOLOS, PAL, CAIXA, svg, f, nome_grupo, assinatura_h, assinatura_v, nome_svg, WM, pol)
from texto import texto

OUT = sys.argv[1]
RENDER = os.path.join(os.path.dirname(__file__), 'render.js')
FUNDOS = {'sobre-escuro': 'escuro', 'sobre-claro': 'claro', 'branco': 'mono-branco', 'tinta': 'mono-tinta'}

def grava(rel, conteudo):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(conteudo); return p

def png(svgp, largura=None, saida=None):
    saida = saida or svgp[:-4] + '.png'
    subprocess.run(['node', RENDER, svgp, saida] + ([str(largura)] if largura else []), check=True)
    return saida

def simbolo_centrado(key, pal, uid, cx, cy, raio):
    """Desenha o símbolo com a área desenhada centrada em (cx, cy) e o maior lado = 2*raio."""
    _, fn = SIMBOLOS[key]
    x0, y0, x1, y1 = CAIXA[key]; s = 2 * raio / max(x1 - x0, y1 - y0)
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    return f'<g transform="translate({f(cx - mx*s)} {f(cy - my*s)}) scale({f(s)})">{fn(PAL[pal], uid)}</g>'

def ceu(w, h, uid, estrelas=40, seed=11, topo_estrelas=0.7, evitar=None):
    rnd = random.Random(seed)
    s = (f'<defs><linearGradient id="c{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D0A2C"/>'
         f'<stop offset=".55" stop-color="#231862"/><stop offset="1" stop-color="#4532A8"/></linearGradient>'
         f'<radialGradient id="h{uid}" cx=".5" cy="1.05" r=".75"><stop offset="0" stop-color="#8E6BFF" stop-opacity=".5"/>'
         f'<stop offset="1" stop-color="#8E6BFF" stop-opacity="0"/></radialGradient></defs>'
         f'<rect width="{w}" height="{h}" fill="url(#c{uid})"/><rect width="{w}" height="{h}" fill="url(#h{uid})"/>')
    for _ in range(estrelas):
        x, y = rnd.uniform(0.03, 0.97) * w, rnd.uniform(0.03, topo_estrelas) * h
        if evitar and evitar[0] <= x <= evitar[2] and evitar[1] <= y <= evitar[3]: continue
        r = rnd.uniform(1.2, 2.6) * w / 512 if w <= 1100 else rnd.uniform(1.2, 2.6) * 2
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="#F2EFFF" opacity="{f(rnd.uniform(.25, .7))}"/>'
    return s

# ---------- símbolo ----------
for nomef, pal in FUNDOS.items():
    for key, sufixo in (('rastro', ''), ('rastro-pequeno', '-pequeno')):
        body = simbolo_centrado(key, pal, key + pal, 256, 256, 236)
        p = grava(f'simbolo/estrelario-simbolo{sufixo}-{nomef}.svg', svg(512, 512, body))
        png(p, 1024 if not sufixo else 256)

# ---------- assinaturas ----------
for nomef, pal in FUNDOS.items():
    png(grava(f'logo/estrelario-horizontal-{nomef}.svg', assinatura_h('rastro', pal, alto=200)), 2400)
    png(grava(f'logo/estrelario-vertical-{nomef}.svg', assinatura_v('rastro', pal, alto=400)), 1600)
    png(grava(f'logo/estrelario-nome-{nomef}.svg', nome_svg(pal, alto=120)), 2400)

# ---------- ícones ----------
# Play Store: 512x512, opaco (a loja arredonda os cantos)
play = ceu(512, 512, 'p', 26, 7) + simbolo_centrado('rastro', 'escuro', 'play', 256, 256, 178)
p = grava('icone/estrelario-icone-play.svg', svg(512, 512, play)); png(p, 512, os.path.join(OUT, 'icone/estrelario-icone-play-512.png'))
png(p, 1024, os.path.join(OUT, 'icone/estrelario-icone-1024.png'))
# Ícone adaptativo (108 dp = 1024 px; área segura de 66 dp = círculo de raio 313 px)
frente = simbolo_centrado('rastro', 'escuro', 'af', 512, 512, 290)
png(grava('icone/adaptativo-frente.svg', svg(1024, 1024, frente)), 1024, os.path.join(OUT, 'icone/adaptativo-frente-1024.png'))
png(grava('icone/adaptativo-fundo.svg', svg(1024, 1024, ceu(1024, 1024, 'af', 44, 7, .9))), 1024, os.path.join(OUT, 'icone/adaptativo-fundo-1024.png'))
mono = simbolo_centrado('rastro-pequeno', 'mono-branco', 'am', 512, 512, 250)
png(grava('icone/adaptativo-monocromatico.svg', svg(1024, 1024, mono)), 1024, os.path.join(OUT, 'icone/adaptativo-monocromatico-1024.png'))
# Ícone da notificação (24 dp, branco, fundo transparente; 96 px = xxxhdpi)
notif = simbolo_centrado('rastro-pequeno', 'mono-branco', 'nt', 48, 48, 40)
png(grava('icone/notificacao.svg', svg(96, 96, notif)), 96, os.path.join(OUT, 'icone/notificacao-96.png'))
# Prévias com máscaras do Android (só para conferir)
def previa(mascara, uid):
    return svg(1024, 1024, f'<defs><clipPath id="m{uid}">{mascara}</clipPath></defs><g clip-path="url(#m{uid})">' + ceu(1024, 1024, 'pv' + uid, 44, 7, .9) + frente + '</g>')
png(grava('icone/previa-circulo.svg', previa('<circle cx="512" cy="512" r="370"/>', 'c')), 512)
png(grava('icone/previa-squircle.svg', previa('<rect x="142" y="142" width="740" height="740" rx="250"/>', 's')), 512)
seg = svg(1024, 1024, ceu(1024, 1024, 'sg', 44, 7, .9) + frente +
          '<circle cx="512" cy="512" r="313" fill="none" stroke="#FFB85C" stroke-width="4" stroke-dasharray="14 10"/>'
          '<rect x="142" y="142" width="740" height="740" fill="none" stroke="#F2EFFF" stroke-opacity=".5" stroke-width="3" stroke-dasharray="8 10"/>')
png(grava('icone/previa-area-segura.svg', seg), 512)

# ---------- imagem de destaque 1024x500 ----------
W, H = 1024, 500
g = ceu(W, H, 'd', 90, 21, .75, evitar=(50, 60, 640, 380))
# horizonte genérico de morros na parte de baixo (cor da plateia)
g += ('<path d="M0 500 L0 438 C70 430 110 404 170 404 C230 404 250 432 310 432 C370 432 400 392 470 392 '
      'C540 392 560 428 640 428 C700 428 730 410 790 410 C860 410 900 440 1024 432 L1024 500 Z" fill="#07061A"/>')
# rastros gigantes à direita, recortados pela borda
g += f'<g opacity=".95">{simbolo_centrado("rastro", "escuro", "dt", 790, 238, 205)}</g>'
nome_g, nome_w, nome_top = nome_grupo('escuro')
k = 86 / WM['cap']   # maiúsculas com 86 px
g += f'<g transform="translate(72 {f(222)}) scale({f(k)})">{nome_g}</g>'
t1, _ = texto('Calendário do céu', 'michroma', 400, 17, 76, 268, track=0.12, fill='#FFB85C')
t2, _ = texto('Eclipses, superluas, fases da Lua e meteoros', 'text', 500, 22, 74, 318, fill='#F2EFFF')
t3, _ = texto('na sua cidade, com aviso antes.', 'text', 500, 22, 74, 348, fill='#F2EFFF')
g += t1 + t2 + t3
p = grava('destaque/estrelario-destaque.svg', svg(W, H, g)); png(p, 1024, os.path.join(OUT, 'destaque/estrelario-destaque-1024x500.png'))
print('ok')
