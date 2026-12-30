import { eventosDoAno } from '@/services/astronomia';

import { rioDeJaneiro } from '../../services/astronomia/__tests__/locais';
import { diasNoMes, montarDias, proximoMes } from './useCalendario';

describe('Calendário', () => {
  test('anda entre meses e anos', () => {
    expect(proximoMes({ ano: 2026, mes: 12 }, 1)).toEqual({ ano: 2027, mes: 1 });
    expect(proximoMes({ ano: 2027, mes: 1 }, -1)).toEqual({ ano: 2026, mes: 12 });
    expect(diasNoMes(2027, 2)).toBe(28);
  });

  test('fevereiro de 2027 no Rio: eclipse parcial no dia 6 e Lua desenhada no quarto crescente', () => {
    const eventos = eventosDoAno(rioDeJaneiro, 2027);
    const dias = montarDias(2027, 2, eventos, rioDeJaneiro.fuso);
    expect(dias).toHaveLength(28);
    expect(dias[5].marca).toEqual({ tipo: 'evento', estado: 'parcial' });
    expect(dias[5].rotuloAcessivel).toMatch(/^6 de fevereiro, .*Eclipse solar anular, parcial daqui/);
    expect(dias[13].marca?.tipo).toBe('lua');
    expect(dias[1].marca).toBeNull();
  });
});
