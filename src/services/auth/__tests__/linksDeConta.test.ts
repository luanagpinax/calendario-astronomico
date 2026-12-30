import { lerLinkDeConta } from '../linksDeConta';

describe('lerLinkDeConta', () => {
  it('lê o link de senha nova', () => {
    expect(lerLinkDeConta('estrelario://#access_token=aaa&refresh_token=bbb&expires_in=3600&type=recovery')).toEqual({
      tipo: 'recuperacao',
      tokenDeAcesso: 'aaa',
      tokenDeRenovacao: 'bbb',
    });
  });

  it('lê o link de confirmação de e-mail', () => {
    expect(lerLinkDeConta('estrelario://#access_token=a&refresh_token=b&type=signup')).toMatchObject({ tipo: 'confirmacao' });
  });

  it('trata a volta do Google, sem type, como entrada', () => {
    expect(lerLinkDeConta('exp://192.168.0.2:8081/--/#access_token=a&refresh_token=b&provider_token=g')).toMatchObject({
      tipo: 'entrada',
    });
  });

  it('lê o erro de um link vencido, na consulta ou no fragmento', () => {
    expect(
      lerLinkDeConta('estrelario://?error=access_denied#error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'),
    ).toEqual({ erro: 'Email link is invalid or has expired', codigo: 'otp_expired' });
  });

  it('ignora links que não são de conta', () => {
    expect(lerLinkDeConta('estrelario://evento/eclipse-2027-02-06')).toBeNull();
    expect(lerLinkDeConta(null)).toBeNull();
    expect(lerLinkDeConta('estrelario://#access_token=sem-renovacao')).toBeNull();
  });
});
