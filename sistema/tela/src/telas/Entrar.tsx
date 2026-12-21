import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import { LIMITES } from "@compartilhado/limites";
import { CeuEstrelado } from "../visual/CeuEstrelado";

/** Tela de entrada aprovada pelo usuário em 20/12/2026 (protótipo: prototipo/tela-de-entrada.html). */
export function Entrar() {
  const consultas = useQueryClient();
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [dica, setDica] = useState(false);
  const entrar = api.entrada.entrar.useMutation({
    onSuccess: () => {
      // Marca para a passagem suave do céu escuro da entrada para o sistema (decisão de 21/12).
      try { sessionStorage.setItem("mv-entrou", "1"); } catch { /* sem armazenamento: entra sem a passagem */ }
      return consultas.resetQueries();
    },
  });
  return (
    <main className="login">
      <CeuEstrelado />
      <div className="login-centro">
        <div className="login-cartao">
          <section className="login-esq">
            <img className="login-logo" src="/marca/logo-560.webp" width={270} height={270} alt="MV Sirion" />
            <h2>Gestão integrada do orçamento ao faturamento.</h2>
            <p className="login-lead">Precificação automática, follow-up interativo, relatórios e dashboards automáticos.</p>
            <div className="login-destaques">
              <div><span className="login-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2" /></svg></span>Precificação automática<small>preço certo na hora</small></div>
              <div><span className="login-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5" /></svg></span>Follow-up interativo<small>nenhum orçamento esquecido</small></div>
              <div><span className="login-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 15v-3M11 15V9M15 15v-5" /></svg></span>Relatórios e dashboards<small>prontos, sem planilha</small></div>
            </div>
          </section>
          <form
            className="login-dir"
            onSubmit={(e) => {
              e.preventDefault();
              entrar.mutate({ usuario, senha });
            }}
          >
            <span className="login-cad"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15.5" r="1.3" /></svg></span>
            <div className="login-eti">ÁREA RESTRITA</div>
            <h1>Bem-vindo ao MV Sirion</h1>
            <p className="login-sub">Entre para continuar sua operação.</p>
            {entrar.error && <p className="login-aviso" role="alert">{entrar.error.message}</p>}
            {dica && <p className="login-dica" role="status">Peça ao administrador da sua fábrica: ele gera uma senha provisória para você.</p>}
            <div className="login-campo">
              <label htmlFor="usuario">Usuário</label>
              <input id="usuario" placeholder="Usuário" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={LIMITES.usuario}
                value={usuario} onChange={(e) => setUsuario(e.target.value)} autoFocus required />
            </div>
            <div className="login-campo">
              <label htmlFor="senha">Senha</label>
              <div className="login-senha">
                <input id="senha" type={verSenha ? "text" : "password"} placeholder="Senha" autoComplete="current-password" maxLength={LIMITES.senha}
                  value={senha} onChange={(e) => setSenha(e.target.value)} required />
                <button type="button" className="login-olho" aria-label={verSenha ? "Ocultar senha" : "Mostrar senha"} onClick={() => setVerSenha((v) => !v)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
                </button>
              </div>
            </div>
            <button className="login-btn" type="submit" disabled={entrar.isPending}>
              {entrar.isPending ? "Entrando…" : "Entrar"}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
            <div className="login-pe">
              <button type="button" className="login-lnk" onClick={() => setDica(true)}>Esqueci minha senha</button>
              <span className="login-prot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>Acesso protegido</span>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
