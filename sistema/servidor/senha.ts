import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

const CUSTO = 12;

export const embaralharSenha = (senha: string) => bcrypt.hash(senha, CUSTO);
export const conferirSenha = (senha: string, hash: string) => bcrypt.compare(senha, hash);

/** Para quando o usuário não existe: o tempo de resposta fica igual e não revela quem existe. */
const HASH_DE_MENTIRA = bcrypt.hashSync("nenhuma-senha-confere-com-esta", CUSTO);
export const gastarOMesmoTempo = (senha: string) => bcrypt.compare(senha, HASH_DE_MENTIRA);

/** Senha provisória sorteada (mostrada uma vez; troca obrigatória no primeiro acesso). */
export function senhaProvisoria(): string {
  const letras = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
  const numeros = "23456789";
  const bytes = randomBytes(12);
  let s = "";
  for (let i = 0; i < 10; i++) s += letras[bytes[i] % letras.length];
  return s + numeros[bytes[10] % numeros.length] + numeros[bytes[11] % numeros.length];
}
