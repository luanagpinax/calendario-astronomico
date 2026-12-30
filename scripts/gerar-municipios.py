"""
Gera src/services/local/dados/municipios.json a partir da lista de municípios
do IBGE publicada em https://github.com/kelvins/municipios-brasileiros (MIT).

Uso:
  python3 scripts/gerar-municipios.py caminho/municipios.csv caminho/estados.csv

Formato de saída (compacto, para o app ficar leve):
  { "fusos": [...], "cidades": [[nome, uf, latitude, longitude, indiceDoFuso, capital], ...] }

O fuso vem da Lei 12.876/2013 (horários do Brasil), já anotado na lista de origem
por faixa (UTC-2, -3, -4, -5). Aqui ele vira o fuso IANA do estado, para o nome
ficar certo na tela ("Cuiabá (UTC−4)" em vez de "Porto Velho (UTC−4)").
"""
import csv
import json
import sys
from pathlib import Path

# Faixa UTC-4: fuso IANA de cada estado.
FUSO_UTC4 = {
    'AM': 'America/Manaus',
    'MT': 'America/Cuiaba',
    'MS': 'America/Campo_Grande',
    'RO': 'America/Porto_Velho',
    'RR': 'America/Boa_Vista',
}
# Faixa UTC-5: Acre inteiro e 13 municípios do oeste do Amazonas.
FUSO_UTC5 = {'AC': 'America/Rio_Branco', 'AM': 'America/Eirunepe'}


def fuso_iana(faixa: str, uf: str) -> str:
    if faixa == 'America/Sao_Paulo':
        return 'America/Sao_Paulo'
    if faixa == 'America/Noronha':
        return 'America/Noronha'
    if faixa == 'America/Porto_Velho':
        return FUSO_UTC4[uf]
    if faixa == 'America/Rio_Branco':
        return FUSO_UTC5[uf]
    raise ValueError(f'Fuso inesperado: {faixa} ({uf})')


def main(municipios_csv: str, estados_csv: str) -> None:
    with open(estados_csv, encoding='utf-8-sig') as f:
        uf_por_codigo = {linha['codigo_uf']: linha['uf'] for linha in csv.DictReader(f)}

    with open(municipios_csv, encoding='utf-8-sig') as f:
        linhas = list(csv.DictReader(f))

    fusos: list[str] = []
    cidades = []
    for linha in sorted(linhas, key=lambda l: (l['nome'], l['codigo_uf'])):
        uf = uf_por_codigo[linha['codigo_uf']]
        fuso = fuso_iana(linha['fuso_horario'], uf)
        if fuso not in fusos:
            fusos.append(fuso)
        cidades.append([
            linha['nome'],
            uf,
            round(float(linha['latitude']), 4),
            round(float(linha['longitude']), 4),
            fusos.index(fuso),
            1 if linha['capital'] == '1' else 0,
        ])

    destino = Path(__file__).resolve().parent.parent / 'src/services/local/dados/municipios.json'
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(
        json.dumps({'fusos': fusos, 'cidades': cidades}, ensure_ascii=False, separators=(',', ':')),
        encoding='utf-8',
    )
    print(f'{len(cidades)} municípios, {len(fusos)} fusos -> {destino}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
