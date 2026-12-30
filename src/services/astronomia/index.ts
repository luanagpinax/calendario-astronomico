/** Motor de eventos astronômicos: tudo calculado no aparelho. */
export * from './tipos';
export * from './eventos';
export * from './fuso';
export * from './textos';
export { aparenciaDaLua, fasesDaLuaNoPeriodo, type AparenciaDaLua, type FaseDaLua, type NomeDaFase } from './fasesDaLua';
export { luasCheiasNoPeriodo, superluasNoPeriodo, type TamanhoDaLuaCheia } from './superluas';
export { eclipsesLunaresNoPeriodo, eclipsesSolaresNoPeriodo, type TipoDeEclipse } from './eclipses';
export { chuvasDeMeteoros2027, ANO_DA_TABELA, type ChuvaDeMeteoros } from './chuvasDeMeteoros/chuvasDeMeteoros';
