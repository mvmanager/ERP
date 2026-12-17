import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import { Logo } from "../visual/Desenhos";
import { problemaNaSenha, REGRA_DE_SENHA } from "@compartilhado/senha";
import { LIMITES } from "@compartilhado/limites";

export function TrocarSenha({ obrigatoria = false }: { obrigatoria?: boolean }) {
  const consultas = useQueryClient();
  const [, navegar] = useLocation();
  const eu = api.entrada.eu.useQuery();
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [repetida, setRepetida] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const trocar = api.entrada.trocarSenha.useMutation({
    onSuccess: async () => {
      await consultas.invalidateQueries();
      navegar("/");
    },
  });
  const sair = api.entrada.sair.useMutation({ onSuccess: () => consultas.resetQueries() });
  return (
    <main className="entrada">
      <form
        className="entrada-cartao"
        onSubmit={e => {
          e.preventDefault();
          const problema = problemaNaSenha(nova, eu.data?.usuario);
          if (problema) return setAviso(problema);
          if (nova !== repetida) return setAviso("A senha nova e a repetição não estão iguais.");
          setAviso(null);
          trocar.mutate({ atual, nova });
        }}
      >
        <div className="marca">
          <Logo tamanho={38} />
        </div>
        <h1>{obrigatoria ? "Crie sua senha" : "Trocar senha"}</h1>
        <p className="sub">
          {obrigatoria
            ? "Você entrou com uma senha provisória. Crie a sua para continuar."
            : "Ao trocar, os outros aparelhos conectados com o seu usuário saem."}
        </p>
        {(aviso || trocar.error) && <p className="aviso erro" role="alert">{aviso ?? trocar.error?.message}</p>}
        <div className="campo">
          <label htmlFor="atual">{obrigatoria ? "Senha provisória" : "Senha atual"}</label>
          <input id="atual" type="password" autoComplete="current-password" maxLength={LIMITES.senha} value={atual}
            onChange={e => setAtual(e.target.value)} required autoFocus />
        </div>
        <div className="campo">
          <label htmlFor="nova">Senha nova</label>
          <input id="nova" type="password" autoComplete="new-password" maxLength={LIMITES.senha} value={nova}
            onChange={e => setNova(e.target.value)} required />
        </div>
        <p className="dica">{REGRA_DE_SENHA}</p>
        <div className="campo">
          <label htmlFor="repetida">Repita a senha nova</label>
          <input id="repetida" type="password" autoComplete="new-password" maxLength={LIMITES.senha} value={repetida}
            onChange={e => setRepetida(e.target.value)} required />
        </div>
        <button className="btn-principal" type="submit" disabled={trocar.isPending}>
          {trocar.isPending ? "Gravando…" : "Gravar senha nova"}
        </button>
        {obrigatoria ? (
          <button type="button" className="btn-linha" style={{ marginTop: 10 }} onClick={() => sair.mutate()}>
            Sair
          </button>
        ) : (
          <button type="button" className="btn-linha" style={{ marginTop: 10 }} onClick={() => navegar("/")}>
            Voltar
          </button>
        )}
      </form>
    </main>
  );
}
