# Gera o nome "Estrelário" em curvas (Red Hat Display) com o acento trocado por um meteoro.
import sys, json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

import os
SRC=os.path.join(os.environ.get('MARCA_FONTES', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fontes')), 'red-hat-display-latin.ttf')

def build(weight=700, tracking=-0.012, text='Estrelario'):
    f=TTFont(SRC); f=instantiateVariableFont(f,{'wght':weight})
    gs=f.getGlyphSet(); cmap=f.getBestCmap(); upm=f['head'].unitsPerEm
    hmtx=f['hmtx']
    x=0; parts=[]; glyph_pos={}
    pen=SVGPathPen(gs)
    for i,ch in enumerate(text):
        g=cmap[ord(ch)]
        tp=TransformPen(pen,(1,0,0,-1,x,0))
        gs[g].draw(tp)
        bp=BoundsPen(gs); gs[g].draw(bp)
        glyph_pos[i]=(x,hmtx[g][0],bp.bounds)
        x+=hmtx[g][0]+tracking*upm
    width=x-tracking*upm
    os2=f['OS/2']
    return dict(d=pen.getCommands(),width=width,upm=upm,cap=os2.sCapHeight,xh=os2.sxHeight,
                pos=glyph_pos, asc=f['hhea'].ascent)

if __name__=='__main__':
    w=int(sys.argv[1]) if len(sys.argv)>1 else 700
    r=build(w)
    print(json.dumps({k:v for k,v in r.items() if k!='d'}))
