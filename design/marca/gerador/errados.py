# Exemplos de uso errado da marca, para o guia.
import os, sys, re, subprocess
sys.path.insert(0, os.path.dirname(__file__))
from marca import assinatura_h, svg, f, PAL
from texto import texto
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
RENDER = os.path.join(os.path.dirname(__file__), 'render.js')
W, H = 600, 260

def aninha(svgstr, x, y, w, h, par='xMidYMid meet'):
    inner = re.sub(r'^<svg [^>]*>', '', svgstr)[:-6]
    vb = re.search(r'viewBox="([^"]+)"', svgstr).group(1)
    return f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="{vb}" preserveAspectRatio="{par}">{inner}</svg>'

def caso(nome, fundo, corpo):
    p = os.path.join(OUT, f'errado-{nome}.svg')
    open(p, 'w').write(svg(W, H, f'<rect width="{W}" height="{H}" fill="{fundo}"/>' + corpo))
    subprocess.run(['node', RENDER, p, p[:-4] + '.png', str(W)], check=True)

esc = assinatura_h('rastro', 'escuro', 200)
# 1 esticar
caso('esticar', '#07061A', aninha(esc, 10, 85, 580, 90, 'none'))
# 2 outras cores
outro = esc.replace('#B0A0FF', '#7BE3A1').replace('#8E6BFF', '#2FBF71').replace('#6F57D9', '#1E8A52').replace('#FFB85C', '#FF5FA2')
caso('cores', '#07061A', aninha(outro, 40, 50, 520, 160))
# 3 girar
caso('girar', '#07061A', f'<g transform="rotate(-12 300 130)">{aninha(esc, 40, 50, 520, 160)}</g>')
# 4 efeitos
fx = ('<defs><filter id="gl" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9" result="b"/>'
      '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>')
caso('efeitos', '#07061A', fx + f'<g filter="url(#gl)">{aninha(esc, 40, 50, 520, 160)}</g>')
# 5 outra fonte (nome redigitado, sem o meteoro)
t, w = texto('Estrelário', 'michroma', 400, 46, 300, 148, fill='#F2EFFF', anchor='middle')
caso('fonte', '#07061A', t)
# 6 versão de fundo escuro em fundo claro
caso('contraste', '#F7F5FF', aninha(esc.replace('fill="#07061A"', 'fill="none"', 1), 40, 50, 520, 160))
print('ok')
