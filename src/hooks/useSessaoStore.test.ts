import { useSessaoStore } from './useSessaoStore';

describe('useSessaoStore', () => {
  it('ao sair, esquece o local e a troca de senha pela metade', () => {
    const { definirUsuario, definirLocal, definirRedefinindoSenha } = useSessaoStore.getState();
    definirUsuario({ id: 'u1', email: 'marina@exemplo.com' });
    definirLocal({ nome: 'Recife, PE', latitude: -8.05, longitude: -34.9, fuso: 'America/Recife' });
    definirRedefinindoSenha(true);

    definirUsuario(null);

    expect(useSessaoStore.getState()).toMatchObject({ usuario: null, local: null, redefinindoSenha: false });
  });
});
