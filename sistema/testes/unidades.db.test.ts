import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { comandosDaTranca } from "../servidor/banco/tranca";
import { fecharBanco, naEmpresa } from "../servidor/banco/conexao";
import { trancarNasUnidades } from "../servidor/unidades";
import { migrarBanco } from "../scripts/migrar-banco";
import { criarMaster } from "../scripts/criar-master";
import { enderecoDeTesteSeguro, prepararBancoDeTeste, temBancoDeTeste } from "./bancoDeTeste";
import { navegador, type Navegador } from "./ajudantes";

describe("terceira tranca (sem banco)", () => {
  it("tabela com unidade_id ganha a regra das unidades; sem empresa_id barra a publicação", () => {
    const c = comandosDaTranca([{ nome: "estoque", temEmpresa: true, temUnidade: true }]).join("\n");
    expect(c).toContain("unidade_id = any(");
    expect(c).toContain("app.unidades");
    expect(() => comandosDaTranca([{ nome: "estoque", temEmpresa: false, temUnidade: true }])).toThrow();
  });
});

describe.skipIf(!temBancoDeTeste())("Unidades: matriz e filiais (banco de verdade)", () => {
  let m: Navegador, ana: Navegador, otavio: Navegador, bia: Navegador, caio: Navegador;
  let fabA = 0, fabB = 0, matrizA = 0, filialA = 0, biaId = 0;

  async function fabricaComAdmin(nome: string, cnpj: string, usuario: string, ip: string) {
    const r = await (await m.api()).plataforma.criarFabrica({ nome, cnpj, admin: { nome: `Admin ${nome}`, usuario, email: "" } });
    const n = await navegador(ip).entrar(usuario, r.senhaProvisoria);
    await (await n.api()).entrada.trocarSenha({ atual: r.senhaProvisoria, nova: "Senha-Forte-2026" });
    return { n, id: r.id };
  }
  async function pessoa(admin: Navegador, nome: string, usuario: string, ip: string, unidades: { todasUnidades: boolean; unidades: number[] }) {
    const api = await admin.api();
    const perfis = await api.fabrica.usuarios.perfis();
    const r = await api.fabrica.usuarios.criarPessoa({ nome, usuario, perfilId: perfis.find(p => p.modelo === "com")!.id, excecoes: {}, ...unidades });
    const n = await navegador(ip).entrar(usuario, r.senhaProvisoria);
    await (await n.api()).entrada.trocarSenha({ atual: r.senhaProvisoria, nova: "Senha-Unid-2026x" });
    return { n, id: r.id };
  }

  beforeAll(async () => {
    await prepararBancoDeTeste();
    await criarMaster("master", "Dono", "Plataforma-2026");
    m = await navegador("10.8.0.1").entrar("master", "Plataforma-2026");
    await (await m.api()).entrada.trocarSenha({ atual: "Plataforma-2026", nova: "Plataforma-2027" });
    const a = await fabricaComAdmin("Indústria Exemplo", "11.111.111/0001-11", "ana", "10.8.0.2");
    const b = await fabricaComAdmin("Caixas Modelo", "22222222000122", "otavio", "10.8.0.3");
    ana = a.n;
    fabA = a.id;
    otavio = b.n;
    fabB = b.id;
  });
  afterAll(fecharBanco);

  it("fábrica nova já nasce com a matriz (CNPJ da fábrica)", async () => {
    const ficha = await (await m.api()).plataforma.fabrica({ id: fabA });
    expect(ficha.unidades).toHaveLength(1);
    expect(ficha.unidades[0]).toMatchObject({ nome: "Matriz", matriz: true, cnpj: "11111111000111" });
    matrizA = ficha.unidades[0].id;
  });

  it("o Master cria a filial; CNPJ repetido e nome repetido são recusados; a matriz não pode ser desativada", async () => {
    const api = await m.api();
    filialA = (await api.plataforma.salvarUnidade({ fabricaId: fabA, nome: "Filial Sumaré", cnpj: "11.111.111/0002-00", cidade: "Sumaré", uf: "sp" })).id;
    await expect(api.plataforma.salvarUnidade({ fabricaId: fabB, nome: "Outra", cnpj: "11111111000200" })).rejects.toThrow(/outra unidade/);
    await expect(api.plataforma.salvarUnidade({ fabricaId: fabA, nome: "filial sumaré" })).rejects.toThrow(/mesmo nome|esse nome/);
    await expect(api.plataforma.ativarUnidade({ fabricaId: fabA, id: matrizA, ativa: false })).rejects.toThrow(/matriz/);
    // Unidade de uma fábrica não é editada pela ficha de outra.
    await expect(api.plataforma.ativarUnidade({ fabricaId: fabB, id: filialA, ativa: false })).rejects.toThrow(/não encontrada/);
    const ficha = await api.plataforma.fabrica({ id: fabA });
    expect(ficha.unidades.map(u => u.nome)).toEqual(["Matriz", "Filial Sumaré"]);
  });

  it("o administrador vê as duas; a fábrica B não vê as unidades da A", async () => {
    expect((await (await ana.api()).entrada.eu())!.unidades.map(u => u.nome)).toEqual(["Matriz", "Filial Sumaré"]);
    expect((await (await otavio.api()).fabrica.usuarios.unidades()).map(u => u.nome)).toEqual(["Matriz"]);
    // Unidade de outra fábrica não pode ser dada a uma pessoa.
    const perfis = await (await otavio.api()).fabrica.usuarios.perfis();
    await expect(
      (await otavio.api()).fabrica.usuarios.criarPessoa({ nome: "Intrusa", usuario: "intrusa", perfilId: perfis[0].id, excecoes: {}, todasUnidades: false, unidades: [filialA] }),
    ).rejects.toThrow(/não encontrada/);
  });

  it("quem vê só a filial não consegue trocar para a matriz; quem vê todas recebe a unidade nova", async () => {
    const b = await pessoa(ana, "Bia da Filial", "bia", "10.8.0.4", { todasUnidades: false, unidades: [filialA] });
    bia = b.n;
    biaId = b.id;
    const c = await pessoa(ana, "Caio Geral", "caio", "10.8.0.5", { todasUnidades: true, unidades: [] });
    caio = c.n;
    expect((await (await bia.api()).entrada.eu())!.unidades.map(u => u.nome)).toEqual(["Filial Sumaré"]);
    await expect((await bia.api()).entrada.trocarUnidade({ unidadeId: matrizA })).rejects.toThrow(/não tem acesso a esta unidade/);
    await (await bia.api()).entrada.trocarUnidade({ unidadeId: filialA });
    expect((await (await bia.api()).entrada.eu())!.unidadeAtual).toBe(filialA);

    await (await m.api()).plataforma.salvarUnidade({ fabricaId: fabA, nome: "Filial Jundiaí", cnpj: "11111111000390" });
    expect((await (await caio.api()).entrada.eu())!.unidades.map(u => u.nome)).toEqual(["Matriz", "Filial Jundiaí", "Filial Sumaré"]);
    expect((await (await bia.api()).entrada.eu())!.unidades.map(u => u.nome)).toEqual(["Filial Sumaré"]);
  });

  it("a mudança de unidades vai para o histórico, e ninguém muda as próprias unidades", async () => {
    const api = await ana.api();
    const ficha = await api.fabrica.usuarios.pessoa({ id: biaId });
    await api.fabrica.usuarios.salvarPessoa({ ...ficha, email: "", setor: "", celular: "", todasUnidades: false, unidades: [filialA, matrizA] });
    const depois = await api.fabrica.usuarios.pessoa({ id: biaId });
    expect(depois.unidades.sort()).toEqual([matrizA, filialA].sort());
    expect(JSON.stringify(depois.historico[0].mudancas)).toContain("Unidades que vê");
  });

  it("terceira tranca: tabela de movimento com unidade_id só mostra as unidades que a pessoa vê", async () => {
    const endereco = enderecoDeTesteSeguro()!;
    const dono = postgres(endereco, { max: 1, onnotice: () => undefined });
    await dono.unsafe("create table teste_movimento (id serial primary key, empresa_id int not null, unidade_id int not null, texto text)");
    await dono.end();
    await migrarBanco(endereco); // aplica a tranca, igual à publicação
    const d2 = postgres(endereco, { max: 1, onnotice: () => undefined });
    await d2`insert into teste_movimento (empresa_id, unidade_id, texto) values (${fabA}, ${matrizA}, 'matriz'), (${fabA}, ${filialA}, 'filial')`;
    await d2.end();
    const ler = (pessoaId: number, papel: "usuario" | "admin", unidadeAtual: number | null) =>
      naEmpresa(fabA, async tx => {
        await trancarNasUnidades(tx, { id: pessoaId, papel, empresaId: fabA, unidadeAtual });
        return (await tx.execute(sql`select texto from teste_movimento order by texto`)).map(l => (l as { texto: string }).texto);
      });
    const anaId = (await (await ana.api()).entrada.eu())!.id;
    expect(await ler(anaId, "admin", null)).toEqual(["filial", "matriz"]);
    expect(await ler(anaId, "admin", filialA)).toEqual(["filial"]);
    // A Bia agora vê matriz e filial; escolhendo uma unidade que não vê, vale a lista dela.
    await (await ana.api()).fabrica.usuarios.salvarPessoa({
      ...(await (await ana.api()).fabrica.usuarios.pessoa({ id: biaId })),
      email: "", setor: "", celular: "", todasUnidades: false, unidades: [filialA],
    });
    expect(await ler(biaId, "usuario", null)).toEqual(["filial"]);
    expect(await ler(biaId, "usuario", matrizA)).toEqual(["filial"]);
    // Outra fábrica não vê nada, mesmo dizendo "todas".
    expect(await naEmpresa(fabB, async tx => (await tx.execute(sql`select texto from teste_movimento`)).length)).toBe(0);
    // Sem dizer as unidades, nada aparece.
    expect(await naEmpresa(fabA, async tx => (await tx.execute(sql`select texto from teste_movimento`)).length)).toBe(0);
    const d3 = postgres(endereco, { max: 1, onnotice: () => undefined });
    await d3.unsafe("drop table teste_movimento");
    await d3.end();
  });
});
