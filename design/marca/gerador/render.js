// Converte SVG em PNG: node render.js entrada.svg saida.png [largura]
const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs');
const [,, inp, outp, w] = process.argv;
const opts = { fitTo: w ? { mode: 'width', value: +w } : { mode: 'original' }, font: { loadSystemFonts: false } };
fs.writeFileSync(outp, new Resvg(fs.readFileSync(inp), opts).render().asPng());
