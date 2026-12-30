import { StyleSheet } from 'react-native';

import { cores, espacos, medidas, raios } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .permitir-avisos
  'permitir-avisos': {
    flex: 1,
    justifyContent: 'flex-end',
  },

  // Elementos
  'permitir-avisos__veu': {
    ...StyleSheet.absoluteFill,
    backgroundColor: cores.veuSala,
  },
  'permitir-avisos__folha': {
    gap: espacos.md,
    paddingTop: espacos.md,
    paddingHorizontal: medidas.margemLateral,
    backgroundColor: cores.superficieAlta,
    borderTopLeftRadius: raios.folha,
    borderTopRightRadius: raios.folha,
  },
  'permitir-avisos__alca': {
    alignSelf: 'center',
    width: 32,
    height: 4,
    borderRadius: raios.pilula,
    backgroundColor: cores.bordaCampo,
    marginBottom: espacos.sm,
  },
  'permitir-avisos__icone': {
    width: medidas.botaoIcone,
    height: medidas.botaoIcone,
    borderRadius: raios.pilula,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.ambarVeu,
  },
  'permitir-avisos__texto': {
    marginBottom: espacos.sm,
  },
  'permitir-avisos__acoes': {
    gap: espacos.xs,
    alignItems: 'center',
  },
});
