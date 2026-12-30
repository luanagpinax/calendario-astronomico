import * as Linking from 'expo-linking';
import { useRootNavigationState, useRouter } from 'expo-router';
import { useEffect } from 'react';

import { abrirLinkDeConta } from '@/services/auth/authService';
import { lerLinkDeConta } from '@/services/auth/linksDeConta';
import { ErroDeLogin } from '@/services/auth/tipos';

import { useSessaoStore } from './useSessaoStore';

// O link que abriu o app é o mesmo pela vida toda do app: só é atendido uma vez.
let linkInicialAtendido = false;

/**
 * Atende os links de conta que abrem o app: confirmação de e-mail e senha nova.
 * O link do Google é atendido pela própria janela do Google (authService).
 */
export function useLinksDeConta() {
  const router = useRouter();
  // Só dá para trocar de tela depois que a navegação está montada.
  const navegacaoPronta = Boolean(useRootNavigationState()?.key);

  useEffect(() => {
    if (!navegacaoPronta) return;
    let ativo = true;

    async function atender(url: string | null) {
      const link = lerLinkDeConta(url);
      if (!link || !ativo) return;
      const { definirUsuario, definirRedefinindoSenha } = useSessaoStore.getState();
      const recuperacao = 'tipo' in link && link.tipo === 'recuperacao';

      // Liga antes de a sessão chegar, para as rotas protegidas não pularem para o app.
      if (recuperacao) definirRedefinindoSenha(true);
      try {
        const resultado = await abrirLinkDeConta(url);
        if (!resultado || !ativo) return;
        definirUsuario(resultado.usuario);
        if (recuperacao) router.replace('/redefinir-senha');
      } catch (erro) {
        if (recuperacao) definirRedefinindoSenha(false);
        if (!ativo || useSessaoStore.getState().usuario) return;
        const vencido = erro instanceof ErroDeLogin && erro.codigo === 'link-vencido';
        router.replace({ pathname: '/entrar', params: { aviso: vencido ? 'link-vencido' : 'link-com-erro' } });
      }
    }

    if (!linkInicialAtendido) {
      linkInicialAtendido = true;
      Linking.getInitialURL().then(atender);
    }
    const assinatura = Linking.addEventListener('url', ({ url }) => atender(url));
    return () => {
      ativo = false;
      assinatura.remove();
    };
  }, [navegacaoPronta, router]);
}
