import { StyleSheet } from 'react-native';

import { cores, espacos, medidas, raios } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .login
  'login': {
    flex: 1,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'login__voltar': {
    position: 'absolute',
    left: espacos.lg,
    width: medidas.botaoIcone,
    height: medidas.botaoIcone,
    borderRadius: medidas.botaoIcone / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11, 10, 36, 0.55)',
    borderWidth: 1,
    borderColor: cores.linha,
  },
  'login__painel': {
    paddingHorizontal: medidas.margemLateral,
    paddingTop: espacos['2xl'],
  },
  'login__subtitulo': {
    marginTop: espacos.sm,
  },
  'login__formulario': {
    gap: espacos.lg,
    marginTop: 22,
  },
  'login__divisor': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    marginVertical: espacos.xs,
  },
  'login__divisor-linha': {
    flex: 1,
    height: 1,
    backgroundColor: cores.linha,
  },
  'login__erro': {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espacos.md,
    padding: espacos.lg,
    borderRadius: raios.campo,
    backgroundColor: cores.erroFundo,
  },
  'login__erro-texto': {
    flex: 1,
  },
  'login__criar-conta': {
    alignItems: 'center',
  },
});
