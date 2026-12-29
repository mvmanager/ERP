/* Uso: NODE_PATH=$(npm root -g) node docs/checkup/checkup-fluxo-2.js — cada linha termina em OK ou FALHA; "errs []" = sem erro de tela. */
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
async function aceite(c,so,rp){await menu('comercial/representantes','Solicitações','Meus orçamentos');if(!(await p.locator(`tr[data-ps="${so}"]`).count())){log(c,'7 Cliente aceitou',false,'orçamento não aparece em Meus orçamentos');return;}await p.click(`tr[data-ps="${so}"]`);await p.waitForTimeout(300);
  if(await p.locator('[data-cr-min]').count())await p.click('[data-cr-min]');if(await p.locator('.cr-veu').count()){log(c,'7 Cliente aceitou',false,'aviso do Crédito ainda bloqueando');return;}
  await p.click('[data-ps-aceito]');await p.waitForTimeout(300);const orc=await ev((s)=>SOLICITACOES.find(q=>q.p===s).orc,so);
  await p.fill('[data-ac-num]',orc.replace(/\D/g,''));const ns=await p.$$eval('[data-ac-dec$="|ap"]',e=>e.map(x=>x.dataset.acDec));for(const k of ns){const n=k.split('|')[0];await p.click(`[data-ac-dec="${rp&&rp.includes(+n)?n+'|rp':k}"]`);}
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

const item2=[...item,{ref:'CH CHECKUP',qtd:8000,c:380,l:280,a:0,qual:'C-04',fech:'S/ F.',cores:[],cliche:'Não precisa',faca:'Não precisa',tipo:'CH'}];
const cl1=await ev(()=>{const x=CLIENTES.find(c=>c.tipo==='cliente'&&c.rep&&/Rafael/.test(c.rep)&&!c.bloqCredito);return {id:x.id,nome:x.razao,cnpj:x.cnpj,cidade:x.end.cidade,uf:x.end.uf};});
const stCli={...base,tipo:'Cliente',cli:cl1.id,nome:cl1.nome,cnpj:cl1.cnpj,cidade:cl1.cidade,uf:cl1.uf};
// E1 revisão
try{const c='Revisão';const so=await solicitar(c,{st:stCli,itens:item});await central(c,so);
 await menu('comercial/representantes','Solicitações','Meus orçamentos');await p.click(`tr[data-ps="${so}"]`);await p.waitForTimeout(300);await p.click('[data-ps-alt]');await p.waitForTimeout(200);await p.click('[data-rv-modo="produto"]');await p.waitForTimeout(500);
 await ev(()=>{const box=[...document.querySelectorAll('.jan .cl-box')].find(x=>x._so&&x._so._rev);box._so.itens[0].qtd=8000;box._so._rev.motivo=box._so._rev.motivo||'Cliente mudou a quantidade';desenharSO(box);});
 if(await p.locator('[data-so-revmot]').count()){const o=await p.$$eval('[data-so-revmot] option',e=>e.map(x=>x.value).filter(Boolean));await p.selectOption('[data-so-revmot]',o[0]);}
 await p.click('[data-so-enviar]');await p.waitForTimeout(300);if(await p.locator('[data-so-enviar-mesmo]').count())await p.click('[data-so-enviar-mesmo]');await p.waitForTimeout(300);
 log(c,'Pedir alteração → Central',await ev((s)=>!!SOLICITACOES.find(q=>q.p===s).revPend,so));const r=await central(c,so);log(c,'Rev. 1 vigente, mesmo O-nº',await ev((s)=>{const x=SOLICITACOES.find(q=>q.p===s);return x.rev===1&&x.itensOrc[0].qtd===8000;},so),r&&r.orc);}catch(e){console.log('ERRO rev',e.message.split('\n')[0]);}
// E2 recusou
try{const c='Recusou';const so=await solicitar(c,{st:stCli,itens:item});await central(c,so);await menu('comercial/representantes','Solicitações','Meus orçamentos');await p.click(`tr[data-ps="${so}"]`);await p.waitForTimeout(300);
 await p.click('[data-ps-recusou]');const o=await p.$$eval('[data-rc-mot] option',e=>e.map(x=>x.value).filter(Boolean));await p.selectOption('[data-rc-mot]',o[0]);await p.click('[data-rc-confirmar]');await p.waitForTimeout(300);
 const r=await ev((s)=>{const x=SOLICITACOES.find(q=>q.p===s),f=FU.find(o=>o.so===s);return {rec:!!x.recusa,fuPend:f?fuPend(f).length:null};},so);log(c,'Recusa grava motivo e sai do Follow-up',r.rec&&r.fuPend===0,JSON.stringify(r));}catch(e){console.log('ERRO rec',e.message.split('\n')[0]);}
// E3 devolver e reenviar + aceite parcial
try{const c='Devolver/parcial';const so=await solicitar(c,{st:stCli,itens:item2});await central(c,so);await aceite(c,so,[2]);
 await menu('comercial/vendas','Pedidos','Aprovação de pedidos');await p.click(`tr[data-apa="${so}"]`);await p.waitForTimeout(300);await p.click('[data-ap-devolver]');await p.fill('[data-ap-mot]','Falta a OC do cliente');await p.click('[data-ap-devok]');await p.waitForTimeout(300);
 log(c,'Devolvido sai da fila',await p.locator(`tr[data-apa="${so}"]`).count()===0);
 await menu('comercial/representantes','Solicitações','Meus orçamentos');await p.click(`tr[data-ps="${so}"]`);await p.waitForTimeout(300);log(c,'Portal mostra devolvido',await p.locator('text=Aceite devolvido').count()>0);
 await p.click('[data-ps-desfazer]');await p.waitForTimeout(300);await aceite(c,so,[2]);const x=await aprovar(c,so);
 log(c,'Aceite parcial: pedido só com o item aprovado',x&&await ev((s)=>PEDIDOS.find(q=>q.n===SOLICITACOES.find(z=>z.p===s).pedido).itens.length===1,so));}catch(e){console.log('ERRO dev',e.message.split('\n')[0]);}
// E4 crédito válido 90 dias (prospect Delta liberado 28 DD em C2? cria novo e libera)
try{const c='90 dias';const so=await solicitar(c,{st:{...base,tipo:'Prospect',nome:'Prospect Eta Ltda',cnpj:'71.345.678/0001-39',cidade:'Campinas',uf:'SP',prazo:'28 DD'},itens:item});await central(c,so);await credito(c,'Eta','28 DD');
 const cid=await ev((s)=>DADOS_SOL[s].cliId,so);const cl=await ev((id)=>{const x=cliDe(id);return {id:x.id,nome:x.razao,cnpj:x.cnpj};},cid);
 const so2=await solicitar(c,{st:{...base,tipo:'Prospect',cli:cl.id,nome:cl.nome,cnpj:cl.cnpj,cidade:'Campinas',uf:'SP',prazo:'28 DD'},itens:item});const r=await central(c,so2);log(c,'2º orçamento não volta ao Crédito',r&&!r.noCredito,JSON.stringify(r&&r.cred));}catch(e){console.log('ERRO 90',e.message.split('\n')[0]);}
// E5 cliente bloqueado
try{const c='Bloqueado';const cb=await ev(()=>{const x=CLIENTES.find(c=>c.tipo==='cliente'&&c.bloqCredito);if(!x)return null;x.rep='Rafael';return {id:x.id,nome:x.razao,cnpj:x.cnpj,cidade:x.end.cidade,uf:x.end.uf};});
 if(!cb){log(c,'há cliente bloqueado no exemplo',false);}else{const so=await solicitar(c,{st:{...base,tipo:'Cliente',cli:cb.id,nome:cb.nome,cnpj:cb.cnpj,cidade:cb.cidade,uf:cb.uf},itens:item});await central(c,so);await aceite(c,so);const x=await aprovar(c,so);log(c,'Pedido vai ao Crédito (não ao PCP)',x&&x.etapa==='Crédito',x&&x.etapa+' · '+x.bloq);
 await menu('comercial/credito','Análises','Análise de crédito');const lin=p.locator('tr[data-cr]:has-text("cliente bloqueado")');log(c,'Aparece no Crédito',await lin.count()>0,'pedido '+x.n);await lin.first().click();await p.waitForTimeout(300);const bt=(await p.locator('[data-cr-lib]').innerText()).trim();await p.click('[data-cr-lib]');await p.waitForTimeout(300);if(await p.locator('[data-cr-bloq-sim]').count()){await p.click('[data-cr-bloq-sim]');await p.waitForTimeout(300);}const et=await ev((n)=>ETAPAS[PEDIDOS.find(q=>q.n===n).etapa],x.n);log(c,'Crédito libera ('+bt+') → PCP',et==='PCP',et);}}catch(e){console.log('ERRO bloq',e.message.split('\n')[0]);}
// E6 pedido lançado à mão
try{const c='Pedido à mão';await menu('comercial/vendas','Pedidos','Pedidos');const antes=await ev(()=>PEDIDOS.length);await p.click('[data-novo-ped]');await p.waitForTimeout(400);
 log(c,'Abre Novo pedido',await p.locator('text=Escolha o cliente').count()>0);}catch(e){console.log('ERRO mão',e.message.split('\n')[0]);}
// E7 representante e o Orçamento rápido / custo
try{const c='Representante';const r=await ev(()=>{const pr=PERFIS.find(x=>x.id==='rext');return {vendas:!!pr.areas['comercial/vendas'],orcRapido:!!pr.acoes.orcRapido,verCusto:!!pr.acoes.verCusto};});log(c,'Não vê Vendas, Orçamento rápido nem custo',!r.vendas&&!r.orcRapido&&!r.verCusto,JSON.stringify(r));
 const doc=await ev(()=>orcamentoDocHTML(SOLICITACOES.find(s=>s.orc)));log(c,'PDF sem custo/markup',!/custo|markup|margem/i.test(doc));}catch(e){console.log('ERRO rep',e.message.split('\n')[0]);}
// cruzadas: histórico e conversões
try{const c='Cruzadas';const r=await ev(()=>{const A=AUDIT;const cri=A.filter(a=>a.tipo==='Prospect'&&a.evento==='Criou').map(a=>a.registro);const dup=cri.filter((x,i)=>cri.indexOf(x)!==i);const conv=A.filter(a=>a.tipo==='Cliente'&&a.campos&&a.campos.some(cp=>/convertido/.test(cp[2]||''))).map(a=>a.registro);const dupc=conv.filter((x,i)=>conv.indexOf(x)!==i);return {total:A.length,dupCriou:[...new Set(dup)],dupConv:[...new Set(dupc)]};});
 log(c,'Histórico registrado',r.total>0,'registros: '+r.total);log(c,'Prospect "Criou" uma vez só',!r.dupCriou.length,r.dupCriou.join(', '));log(c,'Conversão em cliente uma vez só',!r.dupConv.length,r.dupConv.join(', '));}catch(e){console.log('ERRO cruz',e.message.split('\n')[0]);}
R.forEach(r=>console.log(r.join(" | ")));console.log('errs',errs);await b.close();})();
