import { useState } from "react";
import { Route, Switch, Redirect } from "wouter";
import { api } from "./api";
import { Desenhos } from "./visual/Desenhos";
import { Entrar } from "./telas/Entrar";
import { TrocarSenha } from "./telas/TrocarSenha";
import { Inicio } from "./telas/Inicio";
import { AreasDoModulo } from "./telas/AreasDoModulo";
import { AreaEmConstrucao } from "./telas/AreaEmConstrucao";
import { Centro } from "./telas/plataforma/Centro";
import { Fabricas } from "./telas/plataforma/Fabricas";
import { FichaDaFabrica } from "./telas/plataforma/FichaDaFabrica";
import { Mensalidades } from "./telas/plataforma/Mensalidades";
import { RegistroDeAcoes } from "./telas/plataforma/RegistroDeAcoes";
import { Erros } from "./telas/plataforma/Erros";
import { Entradas, Seguranca } from "./telas/plataforma/Seguranca";
import { Chamado, Chamados, Comunicados, Saude } from "./telas/plataforma/Atendimento";
import { ChamadosDaFabrica } from "./telas/ChamadosDaFabrica";
import { UsuariosEPermissoes } from "./telas/UsuariosEPermissoes";
import { Separacao } from "./telas/plataforma/Separacao";
import { Avisos, Versoes } from "./telas/plataforma/Novidades";
import { Cabecalho } from "./Cabecalho";

/** Passagem suave ao entrar: um véu da cor do céu da entrada que some em meio segundo (só logo depois do login). */
function VeuDeEntrada() {
  const [ver, setVer] = useState(() => {
    try {
      const v = sessionStorage.getItem("mv-entrou") === "1";
      sessionStorage.removeItem("mv-entrou");
      return v;
    } catch {
      return false;
    }
  });
  if (!ver) return null;
  return <div className="veu-entrada" aria-hidden="true" onAnimationEnd={() => setVer(false)} />;
}

export function Aplicativo() {
  const eu = api.entrada.eu.useQuery();
  if (eu.isLoading) return <Desenhos />;
  const pessoa = eu.data;
  if (!pessoa) {
    return (
      <>
        <Desenhos />
        <Entrar />
      </>
    );
  }
  if (pessoa.trocarSenha) {
    return (
      <>
        <Desenhos />
        <TrocarSenha obrigatoria />
      </>
    );
  }
  // Master fora de uma fábrica: painel da plataforma.
  const noPainel = pessoa.papel === "master" && pessoa.empresaId === null;
  return (
    <>
      <Desenhos />
      <VeuDeEntrada />
      <Cabecalho pessoa={pessoa} />
      {noPainel ? (
        <Switch>
          <Route path="/plataforma" component={() => <Centro nome={pessoa.nome} />} />
          <Route path="/plataforma/fabricas" component={Fabricas} />
          <Route path="/plataforma/fabricas/:id" component={FichaDaFabrica} />
          <Route path="/plataforma/mensalidades" component={Mensalidades} />
          <Route path="/plataforma/acoes" component={RegistroDeAcoes} />
          <Route path="/plataforma/erros" component={Erros} />
          <Route path="/plataforma/seguranca" component={Seguranca} />
          <Route path="/plataforma/entradas" component={Entradas} />
          <Route path="/plataforma/chamados" component={Chamados} />
          <Route path="/plataforma/chamados/:id" component={Chamado} />
          <Route path="/plataforma/comunicados" component={Comunicados} />
          <Route path="/plataforma/saude" component={Saude} />
          <Route path="/plataforma/separacao" component={Separacao} />
          <Route path="/plataforma/avisos" component={Avisos} />
          <Route path="/plataforma/versoes" component={Versoes} />
          <Route path="/senha" component={() => <TrocarSenha />} />
          <Route>
            <Redirect to="/plataforma" />
          </Route>
        </Switch>
      ) : (
        <Switch>
          <Route path="/" component={() => <Inicio nome={pessoa.nome} />} />
          <Route path="/senha" component={() => <TrocarSenha />} />
          {/* Ajuda vai direto para o Master (o Suporte é só dele); aberta a todos da fábrica. */}
          <Route path="/ajuda" component={ChamadosDaFabrica} />
          <Route path="/m/usuarios-do-sistema/usuarios" component={UsuariosEPermissoes} />
          <Route path="/m/:modulo" component={AreasDoModulo} />
          <Route path="/m/:modulo/:area" component={AreaEmConstrucao} />
          <Route>
            <Redirect to="/" />
          </Route>
        </Switch>
      )}
    </>
  );
}
