import { Component, type ReactNode } from "react";
import { avisarErroDaTela } from "./avisarErro";

/** Tela de erro em português, sem detalhe técnico (padrão de segurança, item 7). */
export class ProtecaoContraErro extends Component<{ children: ReactNode }, { quebrou: boolean }> {
  state = { quebrou: false };
  static getDerivedStateFromError() {
    return { quebrou: true };
  }
  componentDidCatch(erro: unknown) {
    avisarErroDaTela(erro);
  }
  render() {
    if (!this.state.quebrou) return this.props.children;
    return (
      <div className="entrada">
        <div className="entrada-cartao">
          <h1>Algo deu errado nesta tela</h1>
          <p className="sub">Recarregue a página. Se continuar, abra um chamado no Suporte.</p>
          <button className="btn-principal" onClick={() => location.reload()}>
            Recarregar
          </button>
        </div>
      </div>
    );
  }
}
