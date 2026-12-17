/** Tamanhos máximos: os mesmos do banco (esquema.ts), conferidos na tela e no servidor. */
export const LIMITES = {
  usuario: 60,
  nome: 120,
  email: 160,
  senha: 128,
  empresaNome: 120,
  cnpj: 14,
} as const;
