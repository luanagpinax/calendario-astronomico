import { StyleSheet } from 'react-native';

import { areaDeToque, cores, espacos, medidas, raios, texto } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .campo
  'campo': {
    gap: 6,
  },

  // Elementos
  'campo__rotulo': {
    ...texto('apoio'),
    fontFamily: texto('rotulo').fontFamily,
    color: cores.apoio,
  },
  'campo__caixa': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: medidas.campo,
    paddingHorizontal: espacos.lg,
    borderRadius: raios.campo,
    backgroundColor: cores.superficie,
    borderWidth: 1.5,
    borderColor: cores.bordaCampo,
  },
  'campo__entrada': {
    ...texto('corpo'),
    flex: 1,
    minHeight: 52,
    color: cores.texto,
  },
  'campo__mostrar': {
    ...areaDeToque(),
    alignItems: 'center',
    justifyContent: 'center',
  },
  'campo__mostrar-rotulo': {
    ...texto('rotulo'),
    color: cores.texto,
  },
  'campo__mensagem': {
    ...texto('rotulo'),
    color: cores.erro,
  },

  // Modificadores
  'campo__caixa--focada': {
    borderColor: cores.texto,
    boxShadow: [{ offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: 4, color: 'rgba(142, 107, 255, 0.22)' }],
  },
  'campo__caixa--com-erro': {
    borderColor: cores.erro,
  },
});
