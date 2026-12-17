/**
 * Cria o usuário Master (dono da plataforma) se ainda não existir.
 * A senha é sorteada e aparece UMA vez aqui; no primeiro acesso o sistema obriga a trocar.
 * Uso: DATABASE_URL=... pnpm tsx scripts/criar-master.ts [usuario] [nome]
 */
import { sql } from "drizzle-orm";
import { naPlataforma, fecharBanco } from "../servidor/banco/conexao";
import { usuarios } from "../servidor/banco/esquema";
import { embaralharSenha, senhaProvisoria } from "../servidor/senha";

export async function criarMaster(usuario: string, nome: string, senha = senhaProvisoria()) {
  return naPlataforma(async tx => {
    const [existe] = await tx.select({ id: usuarios.id }).from(usuarios).where(sql`${usuarios.papel} = 'master'`).limit(1);
    if (existe) return null;
    await tx.insert(usuarios).values({ usuario, nome, papel: "master", empresaId: null, senhaHash: await embaralharSenha(senha), trocarSenha: true });
    return senha;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [usuario = "master", nome = "Administrador da plataforma"] = process.argv.slice(2);
  criarMaster(usuario.toLowerCase(), nome)
    .then(senha => console.log(senha ? `Master "${usuario}" criado. Senha provisória (anote agora): ${senha}` : "Já existe um Master: nada feito."))
    .finally(fecharBanco);
}
