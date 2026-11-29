# Vídeos demonstrativos

## demo-orcamento-ate-aprovacao.mp4 (29/11/2026, ~2 min)
Do pedido do representante até a aprovação do cliente, no protótipo:
1. Portal do representante › Solicitar orçamento (cliente da carteira, item com desenho e peso) → enviar.
2. Central de orçamentos: conferência (máquina, tinta, preço por faixa) → Aprovar e enviar (nº curto O-922).
3. Follow-up: o orçamento entra sozinho em "Recém enviados".
4. Portal › Minhas solicitações › Cliente aceitou (nº do orçamento, item aprovado, confirmação anexada).
5. Vendas › Pedidos › Orçamentos aprovados, pronto para gerar o pedido.

Narração: ElevenLabs, voz "Alex Pinhol – Narrador Brasileiro de SP", modelo multilíngue.

## Como refazer (pasta `roteiro/`)
- `roteiro.json`: o texto de cada cena (mude aqui a fala).
- Gerar a voz de cada cena (ElevenLabs; a chave fica no ambiente, nunca no código) e medir a duração em `duracoes.json`.
- `gravar.js`: o navegador percorre o protótipo sozinho, com cursor e legenda, cada cena durando o tempo da fala
  (`node gravar.js` = ensaio; `node gravar.js gravar` = grava).
- `montar.py`: junta a gravação com as falas no tempo certo e gera o MP4.
