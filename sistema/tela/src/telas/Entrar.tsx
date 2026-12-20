import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import { Logo } from "../visual/Desenhos";
import { LIMITES } from "@compartilhado/limites";

export function Entrar() {
  const consultas = useQueryClient();
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const entrar = api.entrada.entrar.useMutation({
    onSuccess: () => consultas.resetQueries(),
  });
  return (
    <main className="entrada">
      <form
        className="entrada-cartao"
        onSubmit={e => {
          e.preventDefault();
          entrar.mutate({ usuario, senha });
        }}
      >
        <div className="marca">
          <Logo tamanho={52} />
          <span className="marca-nome">MV Sirion</span>
        </div>
        <h1>Entrar</h1>
        <p className="sub">Use o usuário e a senha que o administrador da sua fábrica passou.</p>
        {entrar.error && <p className="aviso erro" role="alert">{entrar.error.message}</p>}
        <div className="campo">
          <label htmlFor="usuario">Usuário</label>
          <input id="usuario" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={LIMITES.usuario}
            value={usuario} onChange={e => setUsuario(e.target.value)} autoFocus required />
        </div>
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <input id="senha" type="password" autoComplete="current-password" maxLength={LIMITES.senha}
            value={senha} onChange={e => setSenha(e.target.value)} required />
        </div>
        <button className="btn-principal" type="submit" disabled={entrar.isPending}>
          {entrar.isPending ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}
