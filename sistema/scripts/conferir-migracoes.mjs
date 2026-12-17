// Conferência das mudanças de estrutura do banco (pasta drizzle/), antes de publicar.
//
// Por quê: na publicação a Vercel aplica as mudanças no banco de verdade. Se a versão nova der
// problema, o caminho de volta é "voltar à publicação anterior" (um clique na Vercel) - mas isso
// só volta o PROGRAMA, não o banco. Para a volta ser segura, toda mudança no banco precisa ser do
// tipo que só ACRESCENTA (tabela, campo opcional, índice): o programa anterior continua
// funcionando com ela. Mudança que apaga, renomeia ou troca o tipo de um campo quebraria a
// versão anterior e pode perder dado - essa só passa com aprovação escrita no próprio arquivo:
//   -- aprovado: <quem> em <data>, cópia do banco feita antes (<motivo>)
//
// Também confere que uma mudança já publicada nunca é editada depois (o banco de verdade já a
// recebeu; editar o arquivo deixaria o banco e o código contando histórias diferentes).
//
// Uso: node scripts/conferir-migracoes.mjs              → confere (falha = publicação para)
//      node scripts/conferir-migracoes.mjs --registrar  → anota as mudanças NOVAS na lista
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PASTA = "drizzle";
const LISTA = "scripts/migracoes-publicadas.json";

/** Comandos que não só acrescentam: apagam, renomeiam, trocam tipo ou mexem em dados. */
const PERIGOSOS = [
  [/\bDROP\s+(TABLE|SCHEMA|VIEW|TYPE|SEQUENCE)\b/i, "apaga uma tabela/estrutura inteira"],
  [/\bDROP\s+COLUMN\b/i, "apaga um campo (e tudo o que estava nele)"],
  [/\bTRUNCATE\b/i, "esvazia uma tabela"],
  [/\bDELETE\s+FROM\b/i, "apaga registros"],
  [/\bUPDATE\s+["\w.]+\s+SET\b/i, "altera registros existentes"],
  [/\bRENAME\b/i, "renomeia (a versão anterior do programa deixa de achar)"],
  [/\b(SET\s+DATA\s+TYPE|ALTER\s+COLUMN\s+["\w]+\s+TYPE)\b/i, "troca o tipo de um campo"],
  [/\bSET\s+NOT\s+NULL\b/i, "passa a exigir um campo (a versão anterior grava sem ele)"],
];

/** Campo novo obrigatório sem valor padrão: quebra tabela com dados e a versão anterior. */
function campoObrigatorioSemPadrao(comando) {
  const novos = comando.match(/ADD\s+COLUMN[^,;]*/gi) ?? [];
  return novos.some(c => /NOT\s+NULL/i.test(c) && !/\bDEFAULT\b/i.test(c) && !/\b(SERIAL|BIGSERIAL|GENERATED)\b/i.test(c));
}

const semComentarios = sql => sql.split("\n").filter(l => !l.trim().startsWith("--")).join("\n");

/** Devolve a lista de problemas de UM arquivo de mudança (vazio = só acrescenta). */
export function problemasDaMigracao(sql) {
  if (/^\s*--\s*aprovado:\s*\S.{10,}/im.test(sql)) return [];
  const problemas = [];
  for (const comando of semComentarios(sql).split(/;|-->\s*statement-breakpoint/)) {
    for (const [padrao, motivo] of PERIGOSOS) if (padrao.test(comando)) problemas.push(`${motivo}: ${comando.trim().slice(0, 120)}`);
    if (campoObrigatorioSemPadrao(comando)) problemas.push(`campo novo obrigatório sem valor padrão: ${comando.trim().slice(0, 120)}`);
  }
  return problemas;
}

const impressao = texto => createHash("sha256").update(texto.replace(/\r\n/g, "\n")).digest("hex");

export function conferirMigracoes({ raiz = process.cwd(), registrar = false } = {}) {
  const pasta = path.join(raiz, PASTA);
  const arquivos = fs.readdirSync(pasta).filter(n => /^\d{4}_.*\.sql$/.test(n)).sort();
  const caminhoLista = path.join(raiz, LISTA);
  const lista = fs.existsSync(caminhoLista) ? JSON.parse(fs.readFileSync(caminhoLista, "utf8")) : {};
  const erros = [];
  for (const nome of arquivos) {
    const sql = fs.readFileSync(path.join(pasta, nome), "utf8");
    const problemas = problemasDaMigracao(sql);
    for (const p of problemas) erros.push(`${nome}: ${p}`);
    const atual = impressao(sql);
    if (lista[nome] && lista[nome] !== atual) erros.push(`${nome}: foi editada depois de publicada - crie uma mudança NOVA em vez de editar esta.`);
    if (!lista[nome]) {
      if (registrar && !problemas.length) lista[nome] = atual;
      else erros.push(`${nome}: mudança nova ainda não anotada - rode "node scripts/conferir-migracoes.mjs --registrar" e envie junto.`);
    }
  }
  for (const nome of Object.keys(lista)) if (!arquivos.includes(nome)) erros.push(`${nome}: já publicada e sumiu da pasta drizzle/ (não pode apagar).`);
  if (registrar) fs.writeFileSync(caminhoLista, JSON.stringify(lista, null, 2) + "\n");
  return erros;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const erros = conferirMigracoes({ registrar: process.argv.includes("--registrar") });
  if (erros.length) {
    console.error("Banco: mudança barrada antes de publicar:\n- " + erros.join("\n- "));
    process.exit(1);
  }
  console.log("Banco: mudanças conferidas (só acrescentam e nenhuma publicada foi editada).");
}
