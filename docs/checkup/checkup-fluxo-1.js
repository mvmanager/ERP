/* Uso: NODE_PATH=$(npm root -g) node docs/checkup/checkup-fluxo-1.js — cada linha termina em OK ou FALHA; "errs []" = sem erro de tela. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(e.message));
const U='file://'+require('path').join(__dirname,'../../prototipo/tela-inicial-e-comercial.html')+'';const R=[];const log=(c,passo,ok,info)=>{R.push([c,passo,ok?'OK':'FALHA',info||'']);};
const fecha=async()=>p.evaluate(()=>document.querySelectorAll('.jan [data-acao="fechar"]').forEach(b=>b.click()));
p.setDefaultTimeout(4000);const menu=async(mod,top,item)=>{await fecha();await p.goto(U+'#'+mod);await p.waitForTimeout(500);const names=await p.$$eval('#menubar .mbtn',els=>els.map(e=>e.textContent.trim()));await p.click(`#menubar .mbtn >> nth=${names.findIndex(t=>t.startsWith(top))}`);await p.click(`#menubar .mdrop:not([hidden]) button:has-text("${item}")`);await p.waitForTimeout(600);};
const ev=(f,a)=>p.evaluate(f,a);
await p.goto(U);await p.waitForTimeout(600);
// --- cria solicitação pelo Portal
async function solicitar(c,dados){await menu('comercial/representantes','Solicitações','Solicitar orçamento');
  await ev((d)=>{const box=[...document.querySelectorAll('.jan .cl-box')].find(x=>x._so);Object.assign(box._so,d.st);box._so.itens=d.itens.map((it,i)=>({...novoItemSO(i+1),...it}));desenharSO(box);},dados);
  await p.click('[data-so-enviar]');await p.waitForTimeout(300);if(await p.locator('[data-so-enviar-mesmo]').count()){await p.click('[data-so-enviar-mesmo]');await p.waitForTimeout(300);}
  const so=await ev(()=>SOLICITACOES[0].p);log(c,'1 Representante pede (Portal)',/SO-/.test(so),so);return so;}
async function central(c,so){await menu('comercial/vendas','Orçamentos','Central de orçamentos');
  const tem=await p.locator(`tr[data-fo="${so}"]`).count();if(!tem){log(c,'3 Central confere',false,'não está na fila');return;}
  await p.click(`tr[data-fo="${so}"]`);await p.waitForTimeout(500);const cm=p.locator('text=Começar a conferência');if(await cm.count())await cm.first().click();await p.waitForTimeout(300);
  const n=await p.locator('[data-fo-itok]').count();for(let i=0;i<n;i++){const cb=p.locator('[data-fo-itok]').nth(i);if(!(await cb.isChecked()))await cb.check();await p.waitForTimeout(80);}
  const btn=await p.locator('[data-fo-enviar]').innerText();await p.click('[data-fo-enviar]');await p.waitForTimeout(400);
  const r=await ev((s)=>{const x=SOLICITACOES.find(q=>q.p===s);return {orc:x.orc,etapa:x.etapa,noCredito:!!x.noCredito,cli:DADOS_SOL[s].cliId,cred:x.credito||null};},so);
  log(c,'3 Central confere ('+btn.trim()+')',!!r.orc,JSON.stringify(r));return r;}
async function credito(c,nome,cond){nome=await ev((n)=>(CLIENTES.find(x=>x.razao.includes(n))||{}).cnpj||n,nome);await menu('comercial/credito','Análises','Análise de crédito');
  const l=p.locator(`tr[data-cr]:has-text("${nome}")`);if(!(await l.count())){log(c,'4 Crédito decide',false,'não está em Aguardando análise');return;}
  await l.first().click();await p.waitForTimeout(300);
  if(cond==='ant'){await p.click('[data-cr-ant]');}else{await p.selectOption('[data-cr-f="cond"]',{label:cond}).catch(async()=>{await p.selectOption('[data-cr-f="cond"]',{label:cond+' (pedida)'});});await p.click('[data-cr-lib]');}
  await p.waitForTimeout(300);log(c,'4 Crédito decide ('+cond+')',true);}
async function portalOrc(c,so,acao){await menu('comercial/representantes','Solicitações','Meus orçamentos');
  const r=p.locator(`tr[data-ps="${so}"]`);if(!(await r.count())){log(c,'5 Representante vê em Meus orçamentos',false,'não aparece');return false;}
  await r.click();await p.waitForTimeout(400);const veu=await p.locator('.cr-veu').count();log(c,'5 Representante vê em Meus orçamentos',true,veu?'aviso de condição do Crédito':'sem aviso');
  if(acao==='cont'&&veu){await p.click('[data-cr-cont]');await p.waitForTimeout(300);log(c,'5b Continuar com a nova condição',true);}
  if(acao==='negoc'&&veu){await p.click('[data-cr-negoc]');await p.waitForTimeout(300);const fu=await ev((s)=>!!(FU.find(o=>o.so===s)||{}).negocCredito,so);log(c,'5b Negociar → Follow-up',fu);}
  if(acao==='canc'&&veu){await p.click('[data-cr-cancel]');await p.waitForTimeout(200);await p.click('[data-cr-cancel-sim]');await p.waitForTimeout(300);const pr=await ev((s)=>JSON.stringify(SOLICITACOES.find(q=>q.p===s).canceladoRep||null),so);const ainda=await p.locator(`tr[data-ps="${so}"]`).count();log(c,'5c Some da lista ativa do representante',ainda===0,'linhas: '+ainda);log(c,'5b Cancelar solicitação',!!pr,String(pr));}
  // PDF
  const doc=await ev((s)=>orcamentoDocHTML(SOLICITACOES.find(q=>q.p===s)),so);log(c,'6 PDF do orçamento',/ORÇAMENTO/.test(doc));return veu;}
async function aceite(c,so){await menu('comercial/representantes','Solicitações','Meus orçamentos');if(!(await p.locator(`tr[data-ps="${so}"]`).count())){log(c,'7 Cliente aceitou',false,'orçamento não aparece em Meus orçamentos');return;}await p.click(`tr[data-ps="${so}"]`);await p.waitForTimeout(300);
  if(await p.locator('[data-cr-min]').count())await p.click('[data-cr-min]');if(await p.locator('.cr-veu').count()){log(c,'7 Cliente aceitou',false,'aviso do Crédito ainda bloqueando');return;}
  await p.click('[data-ps-aceito]');await p.waitForTimeout(300);const orc=await ev((s)=>SOLICITACOES.find(q=>q.p===s).orc,so);
  await p.fill('[data-ac-num]',orc.replace(/\D/g,''));const ns=await p.$$eval('[data-ac-dec$="|ap"]',e=>e.map(x=>x.dataset.acDec));for(const k of ns)await p.click(`[data-ac-dec="${k}"]`);
  await p.setInputFiles('[data-ac-anexo]',{name:'confirmacao.pdf',mimeType:'application/pdf',buffer:Buffer.from('x')});await p.waitForTimeout(200);
  await p.click('[data-ac-confirmar]');await p.waitForTimeout(400);const a=await ev((s)=>!!SOLICITACOES.find(q=>q.p===s).aceite,so);log(c,'7 Cliente aceitou (Portal)',a,await p.locator('[data-ac-falta]').innerText().catch(()=>''));}
async function aprovar(c,so){await menu('comercial/vendas','Pedidos','Aprovação de pedidos');const r=p.locator(`tr[data-apa="${so}"]`);if(!(await r.count())){log(c,'8 Aprovação de pedidos',false,'não está na fila');return;}
  await r.click();await p.waitForTimeout(400);const bt=(await p.locator('[data-ap-gerar]').innerText()).trim();await p.check('[data-ap-verif]');await p.click('[data-ap-gerar]');await p.waitForTimeout(400);
  const x=await ev((s)=>{const so=SOLICITACOES.find(q=>q.p===s),pd=PEDIDOS.find(q=>q.n===so.pedido);if(!pd)return null;const cl=cliDe(pd.cli);return {n:pd.n,etapa:ETAPAS[pd.etapa],bloq:pd.bloqueio,prazo:pd.prazo,tipo:cl.tipo,conv:!!cl.convertidoAuto,cond:cl.condicaoCredito,orc:pd.orc,total:totalPed(pd)};},so);
  log(c,'8 Aprovação ('+bt+')',!!x,JSON.stringify(x));return x;}
async function acompanhar(c,so){const ok=await ev((s)=>{const so=SOLICITACOES.find(q=>q.p===s);return !!PEDIDOS.find(q=>q.n===so.pedido);},so);
  await menu('comercial/representantes','Meus pedidos','Acompanhar pedidos');await p.click('[data-pp-todos]').catch(()=>{});await p.waitForTimeout(200);const n=await ev((s)=>SOLICITACOES.find(q=>q.p===s).pedido,so);const vis=n?await p.locator(`text=${n}`).count():0;log(c,'9 Acompanhar pedido (Portal)',vis>0,'pedido '+n+' · PCP em diante: ainda sem tela');}
const item=[{ref:'CX CHECKUP',qtd:5000,c:400,l:300,a:250,qual:'C-04',fech:'COLA',cores:['Preto'],cliche:'Novo',faca:'Não precisa',tipo:'MN'}];
const base={email:'compras@x.exemplo',comprador:'Ana',segmento:'Alimentos',usarEnd:true,dist:'20',prazo:'28-42-56 DD',paletizado:true};
// A cliente
try{const c='A';const cl=await ev(()=>{const x=CLIENTES.find(c=>c.tipo==='cliente'&&c.rep&&/Rafael/.test(c.rep));return {id:x.id,nome:x.razao,cnpj:x.cnpj,cidade:x.end.cidade,uf:x.end.uf};});
 const so=await solicitar(c,{st:{...base,tipo:'Cliente',cli:cl.id,nome:cl.nome,cnpj:cl.cnpj,cidade:cl.cidade,uf:cl.uf},itens:item});await central(c,so);await portalOrc(c,so);
 await menu('comercial/vendas','Follow-up','Follow-up');log(c,'6b Entrou no Follow-up',await ev((s)=>!!FU.find(o=>o.so===s),so));
 await aceite(c,so);await aprovar(c,so);await acompanhar(c,so);}catch(e){console.log('ERRO',e.message.split('\n')[0]);}
// B prospect liberado
try{const c='B';const so=await solicitar(c,{st:{...base,tipo:'Prospect',nome:'Prospect Beta Ltda',cnpj:'21.345.678/0001-39',cidade:'Campinas',uf:'SP'},itens:item});const r=await central(c,so);
 log(c,'3b Foi ao Crédito antes do cliente',r&&r.noCredito);await credito(c,'Beta','28-42-56 DD');await portalOrc(c,so);await aceite(c,so);await aprovar(c,so);await acompanhar(c,so);}catch(e){console.log('ERRO',e.message.split('\n')[0]);}
// C reduzida continuar
try{const c='C1';const so=await solicitar(c,{st:{...base,tipo:'Prospect',nome:'Prospect Gama Ltda',cnpj:'31.345.678/0001-39',cidade:'Campinas',uf:'SP'},itens:item});await central(c,so);await credito(c,'Gama','28 DD');
 const f0=await ev((s)=>SOLICITACOES.find(q=>q.p===s).itensOrc[0].faixas[2][1],so);await portalOrc(c,so,'cont');const f1=await ev((s)=>SOLICITACOES.find(q=>q.p===s).itensOrc[0].faixas[2][1],so);log(c,'5c Preço recalculado',f1!==f0,f0+' → '+f1);
 await aceite(c,so);const x=await aprovar(c,so);log(c,'8b Pedido com a condição liberada',x&&/28/.test(x.prazo)&&!/42/.test(x.prazo),x&&x.prazo);await acompanhar(c,so);}catch(e){console.log('ERRO',e.message.split('\n')[0]);}
// C negociar
try{const c='C2';const so=await solicitar(c,{st:{...base,tipo:'Prospect',nome:'Prospect Delta Ltda',cnpj:'41.345.678/0001-39',cidade:'Campinas',uf:'SP'},itens:item});await central(c,so);await credito(c,'Delta','28 DD');await portalOrc(c,so,'negoc');
 await menu('comercial/vendas','Follow-up','Follow-up');log(c,'5d Quadradinho Condição do Crédito',await p.locator('text=Condição do Crédito').count()>0);}catch(e){console.log('ERRO',e.message.split('\n')[0]);}
// C cancelar
try{const c='C3';const so=await solicitar(c,{st:{...base,tipo:'Prospect',nome:'Prospect Epsilon Ltda',cnpj:'51.345.678/0001-39',cidade:'Campinas',uf:'SP'},itens:item});await central(c,so);await credito(c,'Epsilon','28 DD');await portalOrc(c,so,'canc');}catch(e){console.log('ERRO',e.message.split('\n')[0]);}
// D antecipado
try{const c='D';const so=await solicitar(c,{st:{...base,tipo:'Prospect',nome:'Prospect Zeta Ltda',cnpj:'61.345.678/0001-39',cidade:'Campinas',uf:'SP',prazo:'À vista antecipado'},itens:item});const r=await central(c,so);
 log(c,'3b Não passou pelo Crédito',r&&!r.noCredito);await portalOrc(c,so);await aceite(c,so);const x=await aprovar(c,so);await acompanhar(c,so);}catch(e){console.log('ERRO',e.message.split('\n')[0]);}
// B2: 2º orçamento do prospect B dentro de 90 dias
try{const c='B2';const cl=await ev(()=>{const x=CLIENTES.find(c=>/Beta/.test(c.razao));return {id:x.id,tipo:x.tipo};});log(c,'Prospect B virou cliente',cl.tipo==='cliente',cl.tipo);}catch(e){console.log('ERRO',e.message.split('\n')[0]);}
R.forEach(r=>console.log(r.join(" | ")));console.log('errs',errs);await b.close();})();
