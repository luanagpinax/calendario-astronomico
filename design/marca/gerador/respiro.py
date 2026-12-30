# Diagrama da área de respiro da assinatura horizontal (x = altura do E).
import os, sys, re
sys.path.insert(0, os.path.dirname(__file__))
from marca import assinatura_h, WM, f
out = sys.argv[1]
s = assinatura_h('rastro', 'escuro', 200)
vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
cap = WM['cap']; pad = cap * 0.35
# área desenhada (sem o respiro interno do arquivo)
x0, y0, w, h = vb[0] + pad, vb[1] + pad, vb[2] - 2*pad, vb[3] - 2*pad
X = cap  # respiro = 1x
inner = re.sub(r'^<svg [^>]*>', '', s)[:-6]
m = X * 0.35
VB = (x0 - X - m, y0 - X - m, w + 2*X + 2*m, h + 2*X + 2*m)
amb = '#FFB85C'; lav = '#8079C4'
d = f'<rect x="{f(VB[0])}" y="{f(VB[1])}" width="{f(VB[2])}" height="{f(VB[3])}" fill="#07061A"/>'
d += f'<rect x="{f(x0 - X)}" y="{f(y0 - X)}" width="{f(w + 2*X)}" height="{f(h + 2*X)}" fill="none" stroke="{lav}" stroke-width="10" stroke-dasharray="40 30"/>'
d += f'<rect x="{f(x0)}" y="{f(y0)}" width="{f(w)}" height="{f(h)}" fill="none" stroke="{lav}" stroke-opacity=".45" stroke-width="6"/>'
for cx, cy in ((x0 - X, y0 - X), (x0 + w, y0 - X), (x0 - X, y0 + h), (x0 + w, y0 + h)):
    d += f'<rect x="{f(cx)}" y="{f(cy)}" width="{f(X)}" height="{f(X)}" fill="{amb}" fill-opacity=".16" stroke="{amb}" stroke-width="6"/>'
d += inner
open(out, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{round(VB[2]/VB[3]*300)}" height="300" viewBox="{" ".join(f(v) for v in VB)}">{d}</svg>')
print(round(VB[2]/VB[3]*300))
