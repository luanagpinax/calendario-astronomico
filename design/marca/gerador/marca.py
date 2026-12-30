# Gerador da marca Estrelário: símbolos, ícone, nome e assinaturas em SVG.
import math, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from wordmark import build

C = dict(
    plateia='#07061A', zenite='#0B0A24', domo='#1A1450', horizonte='#2B1E6B',
    violeta='#8E6BFF', violetaFundo='#2E2378', lavanda='#B0A0FF', texto='#F2EFFF',
    ambar='#FFB85C', ambarTinta='#B85A00', tinta='#1A1450', papel='#F7F5FF',
)

def f(n): return ('%.2f' % n).rstrip('0').rstrip('.')

def pol(cx, cy, r, ang):  # ang em graus, 0 = direita, sentido anti-horário
    a = math.radians(ang); return cx + r*math.cos(a), cy - r*math.sin(a)

def arc(cx, cy, r, a0, a1, horario=False):  # arco de a0 até a1 (graus); anti-horário por padrão
    x0, y0 = pol(cx, cy, r, a0); x1, y1 = pol(cx, cy, r, a1)
    span = (a0 - a1) % 360 if horario else (a1 - a0) % 360
    large = 1 if span > 180 else 0
    return f'M{f(x0)} {f(y0)} A{f(r)} {f(r)} 0 {large} {1 if horario else 0} {f(x1)} {f(y1)}'

# ---------- paletas por fundo ----------
PAL = {
  'escuro': dict(forte=C['lavanda'], medio=C['violeta'], fraco='#6F57D9', luz=C['ambar'], ref=C['texto'], nome=C['texto'], meteoro=C['ambar']),
  'claro':  dict(forte='#5B3FD6', medio='#7A5CF0', fraco='#A596F0', luz='#E8892B', ref=C['tinta'], nome=C['tinta'], meteoro='#E8892B'),
  'mono-branco': dict(forte='#FFFFFF', medio='#FFFFFF', fraco='rgba(255,255,255,.45)', luz='#FFFFFF', ref='#FFFFFF', nome='#FFFFFF', meteoro='#FFFFFF'),
  'mono-tinta':  dict(forte=C['tinta'], medio=C['tinta'], fraco='rgba(26,20,80,.4)', luz=C['tinta'], ref=C['tinta'], nome=C['tinta'], meteoro=C['tinta']),
}

# ---------- símbolos (caixa 512, centro 256) ----------
def sim_domo(p, uid):
    cx, cy, R = 256, 322, 150
    # morros genéricos recortados da base do domo e três estrelas vazadas
    morros = (f'M{cx-R-10} {cy+2} L{cx-R-10} {cy-14} C{cx-118} {cy-20} {cx-98} {cy-40} {cx-70} {cy-40} '
              f'C{cx-42} {cy-40} {cx-30} {cy-20} {cx-4} {cy-20} C{cx+22} {cy-20} {cx+40} {cy-58} {cx+78} {cy-58} '
              f'C{cx+114} {cy-58} {cx+130} {cy-22} {cx+R+10} {cy-16} L{cx+R+10} {cy+2} Z')
    furos = ''
    s = f'''<defs><linearGradient id="dg{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p['forte']}"/><stop offset="1" stop-color="{p['medio']}"/></linearGradient>
<mask id="dm{uid}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/><g fill="#000"><path d="{morros}"/>{furos}</g></mask></defs>
<path d="{arc(cx, cy, R, 0, 180)} Z" fill="url(#dg{uid})" mask="url(#dm{uid})"/>
<path d="{morros}" fill="{p['medio']}" opacity=".0"/>
<rect x="{cx-R-16}" y="{cy-6}" width="{2*R+32}" height="12" rx="6" fill="{p['forte']}"/>
<path d="{arc(cx, cy, R+36, 172, 64, horario=True)}" fill="none" stroke="{p['luz']}" stroke-width="9" stroke-linecap="round" stroke-dasharray="0.1 24"/>'''
    sx, sy = pol(cx, cy, R+36, 50)
    s += f'<circle cx="{f(sx)}" cy="{f(sy)}" r="28" fill="{p["luz"]}"/>'
    return s

def sim_rastro(p, uid):
    cx, cy = 256, 256
    arcs = [(52, 120, 330, p['fraco'], .9), (90, 150, 25, p['medio'], 1), (128, 180, 85, p['medio'], 1), (166, 205, 140, p['forte'], 1)]
    s = f'<circle cx="{cx}" cy="{cy}" r="12" fill="{p["forte"]}"/>'
    for r, a0, a1, col, op in arcs:
        s += f'<path d="{arc(cx, cy, r, a0, a1)}" fill="none" stroke="{col}" stroke-width="18" stroke-linecap="round" opacity="{op}"/>'
    sx, sy = pol(cx, cy, 166, 140)
    s += f'<circle cx="{f(sx)}" cy="{f(sy)}" r="26" fill="{p["luz"]}"/>'
    return s

def sim_rastro_pequeno(p, uid):
    cx, cy = 256, 256
    s = f'<circle cx="{cx}" cy="{cy}" r="22" fill="{p["forte"]}"/>'
    s += f'<path d="{arc(cx, cy, 92, 40, 300)}" fill="none" stroke="{p["medio"]}" stroke-width="36" stroke-linecap="round"/>'
    s += f'<path d="{arc(cx, cy, 168, 205, 140)}" fill="none" stroke="{p["forte"]}" stroke-width="36" stroke-linecap="round"/>'
    sx, sy = pol(cx, cy, 168, 140)
    s += f'<circle cx="{f(sx)}" cy="{f(sy)}" r="44" fill="{p["luz"]}"/>'
    return s

def sim_ciclo(p, uid):
    cx, cy, R = 256, 256, 156
    s = ''
    for i in range(12):
        ang = 90 - i*30
        x, y = pol(cx, cy, R, ang)
        if i == 1:
            s += f'<circle cx="{f(x)}" cy="{f(y)}" r="20" fill="{p["luz"]}"/>'
        else:
            s += f'<circle cx="{f(x)}" cy="{f(y)}" r="10" fill="{p["fraco"]}"/>'
    r = 96; k = 0.36  # Lua crescente-gibosa, iluminada à esquerda (vista do hemisfério sul)
    s += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{p["fraco"]}" opacity=".45"/>'
    s += (f'<path d="M{cx} {cy-r} A{r} {r} 0 0 0 {cx} {cy+r} A{f(r*k)} {r} 0 0 0 {cx} {cy-r} Z" fill="{p["forte"]}"/>')
    return s

CRUX = {  # AR (graus), declinação, magnitude (J2000)
 'acrux': (186.6496, -63.0991, 0.76), 'mimosa': (191.9304, -59.6888, 1.25),
 'gacrux': (187.7915, -57.1132, 1.64), 'delta': (183.7863, -58.7489, 2.79), 'epsilon': (185.3400, -60.4011, 3.59)}
def crux_xy():
    ra0, dec0, k = 187.5, -60.1, 50
    out = {}
    for n, (ra, dec, m) in CRUX.items():
        x = -(ra - ra0) * math.cos(math.radians(-60)) * k
        y = -(dec - dec0) * k
        out[n] = (256 + x, 256 + y, m)
    return out

def estrela4(x, y, r, col):  # estrela de quatro pontas com lados curvos
    i = r * 0.28
    return (f'<path d="M{f(x)} {f(y-r)} Q{f(x+i)} {f(y-i)} {f(x+r)} {f(y)} Q{f(x+i)} {f(y+i)} {f(x)} {f(y+r)} '
            f'Q{f(x-i)} {f(y+i)} {f(x-r)} {f(y)} Q{f(x-i)} {f(y-i)} {f(x)} {f(y-r)} Z" fill="{col}"/>')

def sim_cruzeiro(p, uid):
    st = crux_xy()
    s = f'<circle cx="256" cy="256" r="178" fill="none" stroke="{p["fraco"]}" stroke-width="8" stroke-dasharray="0.1 22" stroke-linecap="round"/>'
    # linhas da cruz
    for a, b in (('gacrux', 'acrux'), ('mimosa', 'delta')):
        s += f'<line x1="{f(st[a][0])}" y1="{f(st[a][1])}" x2="{f(st[b][0])}" y2="{f(st[b][1])}" stroke="{p["fraco"]}" stroke-width="6" stroke-linecap="round"/>'
    for n, (x, y, m) in st.items():
        r = 46 - 9*m
        s += estrela4(x, y, r, p['luz'] if n == 'acrux' else p['forte'])
    return s

SIMBOLOS = {
  'domo': ('Domo', sim_domo),
  'rastro': ('Rastro', sim_rastro),
  'rastro-pequeno': ('Rastro pequeno', sim_rastro_pequeno),
  'ciclo': ('Ciclo da Lua', sim_ciclo),
  'cruzeiro': ('Cruzeiro', sim_cruzeiro),
}

def fundo_icone(uid):
    return (f'<defs><linearGradient id="bg{uid}" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="#0D0A2C"/><stop offset=".55" stop-color="#231862"/><stop offset="1" stop-color="#4532A8"/></linearGradient>'
            f'<radialGradient id="bh{uid}" cx=".5" cy="1.05" r=".75"><stop offset="0" stop-color="#8E6BFF" stop-opacity=".55"/><stop offset="1" stop-color="#8E6BFF" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="512" height="512" fill="url(#bg{uid})"/><rect width="512" height="512" fill="url(#bh{uid})"/>')

def estrelas_fundo(seed=7, n=26):
    import random
    rnd = random.Random(seed); s = ''
    for _ in range(n):
        x, y = rnd.uniform(20, 492), rnd.uniform(16, 300)
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(1.2, 2.6))}" fill="#F2EFFF" opacity="{f(rnd.uniform(.25, .7))}"/>'
    return s

def svg(w, h, body, vb=None):
    vb = vb or f'0 0 {w} {h}'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{body}</svg>'

def icone(key, escala=1.0, estrelas=True):
    _, fn = SIMBOLOS[key]
    uid = 'i' + key
    x0, y0, x1, y1 = CAIXA[key]; dx, dy = 256 - (x0 + x1) / 2, 256 - (y0 + y1) / 2
    t = f'translate({f(256-256*escala + dx*escala)} {f(256-256*escala + dy*escala)}) scale({f(escala)})'
    return svg(512, 512, fundo_icone(uid) + (estrelas_fundo() if estrelas else '') + f'<g transform="{t}">{fn(PAL["escuro"], uid)}</g>')

def simbolo(key, pal='escuro'):
    _, fn = SIMBOLOS[key]
    return svg(512, 512, fn(PAL[pal], key + pal))

# ---------- nome ----------
WM = build(700)
def nome_grupo(pal='escuro'):
    p = PAL[pal]
    ax, aw, ab = WM['pos'][6]
    acx = ax + (ab[0] + ab[2]) / 2
    # meteoro no lugar do acento agudo: cabeça embaixo à esquerda, rastro afinando para cima à direita
    hx, hy = acx - 10, -668
    tx, ty = acx + 190, -900
    ang = math.atan2(ty - hy, tx - hx); nx, ny = -math.sin(ang), math.cos(ang)
    rh = 58
    met = (f'<path d="M{f(hx+nx*rh)} {f(hy+ny*rh)} L{f(tx)} {f(ty)} L{f(hx-nx*rh)} {f(hy-ny*rh)} Z" fill="{p["meteoro"]}" opacity=".55"/>'
           f'<path d="M{f(hx+nx*rh*.7)} {f(hy+ny*rh*.7)} L{f(hx+(tx-hx)*.62)} {f(hy+(ty-hy)*.62)} L{f(hx-nx*rh*.7)} {f(hy-ny*rh*.7)} Z" fill="{p["meteoro"]}"/>'
           f'<circle cx="{f(hx)}" cy="{f(hy)}" r="{rh}" fill="{p["meteoro"]}"/>')
    return f'<path d="{WM["d"]}" fill="{p["nome"]}"/>' + met, WM['width'], 880  # largura, altura acima da linha de base

def nome_svg(pal='escuro', alto=120):
    g, w, top = nome_grupo(pal)
    pad = 20; H = top + 30 + pad * 2
    vb = f'{-pad} {-top-pad} {f(w+2*pad)} {H}'
    return svg(round((w + 2*pad) * alto / H), alto, g, vb)

CAIXA = {'rastro-pequeno': (83, 70, 442, 442), 'domo': (88, 132, 434, 330), 'rastro': (94, 79, 433, 433), 'ciclo': (78, 78, 434, 434), 'cruzeiro': (74, 74, 438, 438)}

def _sim_encaixado(key, pal, uid, maxw, maxh):
    """Símbolo escalado pela área desenhada; devolve (g, largura, altura) com origem no canto da área."""
    _, fn = SIMBOLOS[key]
    x0, y0, x1, y1 = CAIXA[key]; bw, bh = x1 - x0, y1 - y0
    s = min(maxw / bw, maxh / bh)
    return f'<g transform="scale({f(s)}) translate({-x0} {-y0})">{fn(PAL[pal], uid)}</g>', bw * s, bh * s

def assinatura_h(key, pal='escuro', alto=200, fundo=None):
    g, w, top = nome_grupo(pal)
    cap = WM['cap']
    sg, sw, sh = _sim_encaixado(key, pal, key + 'h' + pal, cap * 2.3, cap * 1.55)
    gap = cap * 0.42
    body = f'<g transform="translate(0 {f(-cap/2 - sh/2)})">{sg}</g><g transform="translate({f(sw + gap)} 0)">{g}</g>'
    W = sw + gap + w
    ytop = min(-cap/2 - sh/2, -top); ybot = max(-cap/2 + sh/2, 20)
    pad = cap * 0.35
    vb = (-pad, ytop - pad, W + 2*pad, ybot - ytop + 2*pad)
    bg = f'<rect x="{f(vb[0])}" y="{f(vb[1])}" width="{f(vb[2])}" height="{f(vb[3])}" fill="{fundo}"/>' if fundo else ''
    return svg(round(vb[2] * alto / vb[3]), alto, bg + body, ' '.join(f(v) for v in vb))

def assinatura_v(key, pal='escuro', alto=400, fundo=None):
    g, w, top = nome_grupo(pal)
    cap = WM['cap']
    sg, sw, sh = _sim_encaixado(key, pal, key + 'v' + pal, w * 0.5, cap * 2.4)
    gap = cap * 0.5
    body = f'<g transform="translate({f(w/2 - sw/2)} {f(-top - gap - sh)})">{sg}</g>' + g
    pad = cap * 0.35
    ytop = -top - gap - sh
    vb = (-pad, ytop - pad, w + 2*pad, -ytop + 20 + 2*pad)
    bg = f'<rect x="{f(vb[0])}" y="{f(vb[1])}" width="{f(vb[2])}" height="{f(vb[3])}" fill="{fundo}"/>' if fundo else ''
    return svg(round(vb[2] * alto / vb[3]), alto, bg + body, ' '.join(f(v) for v in vb))

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k in SIMBOLOS:
        open(f'{out}/icone-{k}.svg', 'w').write(icone(k))
        open(f'{out}/simbolo-{k}.svg', 'w').write(simbolo(k))
        open(f'{out}/assinatura-h-{k}.svg', 'w').write(assinatura_h(k, fundo='#07061A'))
        open(f'{out}/assinatura-v-{k}.svg', 'w').write(assinatura_v(k, fundo='#07061A'))
    open(f'{out}/nome.svg', 'w').write(nome_svg())
    open(f'{out}/nome-claro.svg', 'w').write(nome_svg('claro'))
    print('ok')
