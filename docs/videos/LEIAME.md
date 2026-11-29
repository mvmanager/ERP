# Vídeos demonstrativos

## demo-prospect-orcamento-ate-aprovacao.mp4 (29/11/2026, ~3 min, Full HD) — versão atual
Caso de **prospect** (cliente novo, Hortifruti Boa Colheita), mais detalhado:
1. Portal › Solicitar orçamento: tipo Prospect, CNPJ (Receita preenche razão, endereço, telefone); o representante
   informa segmento, contribuinte, comprador, e-mail, entrega, prazo e o item (clichê novo) → enviar.
2. **Minhas solicitações**: onde o representante acompanha todas e a etapa de cada uma.
3. Central de orçamentos: **pré-cadastro do prospect** (IE, contribuinte, e-mail NF-e) + conferência (chapa, bobina,
   máquina, tinta, preço por faixa) → Aprovar e enviar (O-922).
4. Follow-up: entra sozinho em Recém enviados.
5. Representante **consulta o preço** (preço por quantidade, cobrança, PDF) → Cliente aceitou (nº, item, confirmação).
6. Orçamentos aprovados: aviso de prospect (completar cadastro; 1º pedido passa pelo crédito).
Narração: ElevenLabs, voz "Beto" (escolhida pelo usuário), ajuste mais natural. Roteiro: `roteiro/roteiro2.json`,
`roteiro/gravar2.js`, `roteiro/montar2.py` (grava em 1600×900 e amplia para 1920×1080, para a letra ficar legível).
**Ritmo sincronizado com a fala:** primeiro um ensaio (`node gravar2.js ensaio dur-teste.json`) mede quanto as ações de
cada cena levam (`tempos2.json`); na gravação, as esperas e a digitação de cada cena são esticadas para ocupar ~90% da
fala (fator de 1× a 3,2×), assim a tela acompanha o que o narrador diz.

## demo-orcamento-ate-aprovacao.mp4 (29/11/2026, ~2 min) — primeira versão (cliente já cadastrado)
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
