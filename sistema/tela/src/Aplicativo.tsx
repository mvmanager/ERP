import { Route, Switch, Redirect } from "wouter";
import { api } from "./api";
import { Desenhos } from "./visual/Desenhos";
import { Entrar } from "./telas/Entrar";
import { TrocarSenha } from "./telas/TrocarSenha";
import { Inicio } from "./telas/Inicio";
import { AreasDoModulo } from "./telas/AreasDoModulo";
import { AreaEmConstrucao } from "./telas/AreaEmConstrucao";
import { PainelDaPlataforma } from "./telas/PainelDaPlataforma";
import { Cabecalho } from "./Cabecalho";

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
      <Cabecalho pessoa={pessoa} />
      {noPainel ? (
        <Switch>
          <Route path="/plataforma" component={PainelDaPlataforma} />
          <Route path="/senha" component={() => <TrocarSenha />} />
          <Route>
            <Redirect to="/plataforma" />
          </Route>
        </Switch>
      ) : (
        <Switch>
          <Route path="/" component={() => <Inicio nome={pessoa.nome} />} />
          <Route path="/senha" component={() => <TrocarSenha />} />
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
