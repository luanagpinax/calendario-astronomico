# Lista de municípios

`municipios.json` tem os 5.571 municípios do Brasil (5.570 e o Distrito Federal), com nome, UF, coordenadas da sede, fuso e se é capital. Serve para a busca de cidade e para achar a cidade mais próxima do GPS, tudo no próprio aparelho, sem internet e sem serviço pago.

- **Origem:** [kelvins/municipios-brasileiros](https://github.com/kelvins/municipios-brasileiros), arquivos `csv/municipios.csv` e `csv/estados.csv`, baixados em 30/12/2026. Os dados vêm do IBGE.
- **Fuso:** a lista de origem anota a faixa de cada cidade conforme a Lei 12.876/2013 (UTC−2 em Fernando de Noronha, UTC−3, UTC−4, UTC−5 no Acre e em 13 municípios do oeste do Amazonas). O script troca a faixa pelo fuso IANA do estado (Cuiabá, Campo Grande, Manaus...) para o nome na tela ficar certo.
- **Para atualizar:** baixe os dois CSV de novo e rode `python3 scripts/gerar-municipios.py municipios.csv estados.csv`.

## Licença da lista de origem

MIT License

Copyright (c) 2016 Kelvin S. do Prado

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
