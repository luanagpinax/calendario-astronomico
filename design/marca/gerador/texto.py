# Texto em curvas a partir das fontes da marca (para PNG/SVG sem depender de fonte instalada).
from functools import lru_cache
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import os
_DIR = os.environ.get('MARCA_FONTES', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fontes'))
FONTES = {'display': os.path.join(_DIR, 'red-hat-display-latin.ttf'),
          'text': os.path.join(_DIR, 'red-hat-text-latin.ttf'),
          'michroma': os.path.join(_DIR, 'michroma-400-latin.ttf')}

@lru_cache(None)
def _fonte(nome, peso):
    f = TTFont(FONTES[nome])
    if 'fvar' in f: f = instantiateVariableFont(f, {'wght': peso})
    return f

def texto(s, nome='text', peso=400, tam=16, x=0, y=0, track=0.0, fill='#000', anchor='start'):
    f = _fonte(nome, peso); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    k = tam / upm; adv = 0; pen = SVGPathPen(gs)
    largura = sum(f['hmtx'][cmap[ord(c)]][0] + track * upm for c in s) - track * upm
    if anchor == 'middle': x -= largura * k / 2
    elif anchor == 'end': x -= largura * k
    for c in s:
        g = cmap[ord(c)]
        gs[g].draw(TransformPen(pen, (k, 0, 0, -k, x + adv * k, y)))
        adv += f['hmtx'][g][0] + track * upm
    return f'<path d="{pen.getCommands()}" fill="{fill}"/>', largura * k
