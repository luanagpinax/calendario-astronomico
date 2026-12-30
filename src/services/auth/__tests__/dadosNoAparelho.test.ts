const mockCancelar = jest.fn();
const mockEsquecer = jest.fn();
const mockEsquecerAvisos = jest.fn();

jest.mock('expo-notifications', () => ({ cancelAllScheduledNotificationsAsync: () => mockCancelar() }));
jest.mock('../../local/localService', () => ({ esquecerLocalNoAparelho: (id: string) => mockEsquecer(id) }));
jest.mock('../../avisos/preferenciasService', () => ({ esquecerAvisosNoAparelho: (id: string) => mockEsquecerAvisos(id) }));

import { apagarDadosDoAparelho } from '../dadosNoAparelho';

beforeEach(() => jest.clearAllMocks());

describe('apagarDadosDoAparelho', () => {
  it('apaga o local da conta, as escolhas de avisos e os avisos agendados', async () => {
    await apagarDadosDoAparelho('u1');
    expect(mockEsquecer).toHaveBeenCalledWith('u1');
    expect(mockEsquecerAvisos).toHaveBeenCalledWith('u1');
    expect(mockCancelar).toHaveBeenCalled();
  });

  it('não falha quando uma das partes dá erro', async () => {
    mockEsquecer.mockRejectedValue(new Error('disco cheio'));
    await expect(apagarDadosDoAparelho('u1')).resolves.toBeUndefined();
    expect(mockCancelar).toHaveBeenCalled();
  });
});
