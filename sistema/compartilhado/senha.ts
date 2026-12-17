/** Regra de senha forte: o mesmo aviso na tela e no servidor (padrão de segurança, item 1). */
export const REGRA_DE_SENHA = "Use pelo menos 10 caracteres, com letras e números, e diferente do nome de usuário.";

export function problemaNaSenha(senha: string, usuario = ""): string | null {
  if (senha.length < 10 || senha.length > 128) return REGRA_DE_SENHA;
  if (!/[A-Za-zÀ-ÿ]/.test(senha) || !/[0-9]/.test(senha)) return REGRA_DE_SENHA;
  if (usuario && senha.toLowerCase().includes(usuario.toLowerCase())) return REGRA_DE_SENHA;
  return null;
}

/** Nome de usuário: letras minúsculas, números, ponto, hífen e sublinhado (sem espaço nem acento). */
export const FORMATO_DE_USUARIO = /^[a-z0-9][a-z0-9._-]{2,59}$/;
