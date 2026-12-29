---
name: inicio
description: Retomar o projeto do ERP num chat novo. Use quando o usuário escrever "início"/"inicio" ou pedir "onde paramos".
---

# Retomar o projeto

0. Leia primeiro `docs/onde-paramos.md`: situação atual e a **pergunta pendente para fazer ao usuário**.
1. Leia `CLAUDE.md` inteiro (o topo tem o histórico do que foi feito e as perguntas abertas).
2. Leia `sistema/LEIAME.md` (como o sistema de verdade está organizado) e `docs/plano-primeira-versao.md` (fases).
3. Veja as fotos mais recentes em `docs/fotos/` (números mais altos) para saber o visual atual.
4. Confira o estado do código: `git log --oneline -10` e se a `main` está igual à branch de trabalho.
5. Responda em português, linguagem de negócio, curto:
   - **Onde paramos** (o que está pronto, o que está no ar e o que não está);
   - **Perguntas esperando resposta** (lista de `docs/onde-paramos.md`), começando pela pergunta da seção 1;
   - **Próximo passo sugerido** (uma recomendação, não uma lista de opções).
