import { eventosNoPeriodo } from '@/services/astronomia';

import { rioDeJaneiro } from '../../services/astronomia/__tests__/locais';
import { escolherDestaque } from './useInicio';

describe('destaque do Início', () => {
  test('em 30/12/2026, no Rio, o destaque é a superlua de 22/01 (pula fases comuns e o que não dá para ver)', () => {
    const futuros = eventosNoPeriodo(rioDeJaneiro, new Date('2026-12-30T03:00:00Z'), new Date('2027-03-01T00:00:00Z')).filter(
      (e) => e.tipo !== 'chuva-de-meteoros' || e.chuva.principal,
    );
    expect(escolherDestaque(futuros)?.id).toBe('lua-cheia-2027-01-22');
  });

  test('sem eventos, sem destaque', () => {
    expect(escolherDestaque([])).toBeNull();
  });
});
