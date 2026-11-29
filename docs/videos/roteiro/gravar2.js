const { chromium } = require('playwright'); const fs = require('fs');
const GRAVAR = process.argv[2] === 'gravar'; const W = 1600, H = 900;
const ROT = JSON.parse(fs.readFileSync('roteiro2.json')); const DUR = JSON.parse(fs.readFileSync(process.argv[3] || 'duracoes2.json'));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport:{ width:W, height:H }, deviceScaleFactor:1, ...(GRAVAR ? { recordVideo:{ dir:'bruto2', size:{ width:1600, height:900 } } } : {}) });
  const pg = await ctx.newPage(); const T0 = Date.now(); const marcas = []; const errs = [];
  let PACE = 1; const tempos = {}; const FAT = {}; const w = (ms) => pg.waitForTimeout(ms * PACE);
  try { const tp = JSON.parse(fs.readFileSync('tempos2.json')); for (const k in tp) FAT[k] = Math.max(1, Math.min(3.2, (DUR[k] * 0.9) / tp[k])); } catch {}
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/brasilapi.com.br/**', r => r.abort());
  await pg.goto('file:///home/user/ERP/prototipo/tela-inicial-e-comercial.html'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { try { localStorage.clear(); } catch {} window.abrirAba = () => false;
    const st = document.createElement('style'); st.textContent = `#demo-cur{position:fixed;z-index:99999;width:24px;height:24px;border-radius:50%;background:rgba(168,105,46,.35);border:2px solid #6b4120;pointer-events:none;transform:translate(-50%,-50%);transition:left .6s ease,top .6s ease;left:800px;top:450px}
      #demo-cur.clk{background:rgba(168,105,46,.8);transform:translate(-50%,-50%) scale(.75)}
      #demo-leg{position:fixed;z-index:99998;left:50%;bottom:18px;transform:translateX(-50%);width:min(1240px,90vw);background:rgba(32,22,14,.86);color:#fff;font:500 19px/1.4 Inter,Arial,sans-serif;padding:10px 20px;border-radius:12px;text-align:center}
      #demo-tit{position:fixed;z-index:99998;left:18px;bottom:24px;background:#6b4120;color:#fff;font:700 14px Inter,Arial;padding:6px 14px;border-radius:99px}`;
    document.head.appendChild(st); ['demo-cur','demo-leg','demo-tit'].forEach(id => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); }); });
  const leg = (t, tit) => pg.evaluate(([t, tit]) => { document.getElementById('demo-leg').textContent = t; const e = document.getElementById('demo-tit'); e.textContent = tit || ''; e.style.display = tit ? '' : 'none'; }, [t, tit]);
  const mover = async (loc) => { const el = typeof loc === 'string' ? pg.locator(loc).first() : loc; await el.scrollIntoViewIfNeeded(); const bb = await el.boundingBox(); if (!bb) return el;
    await pg.evaluate(([x, y, p]) => { const c = document.getElementById('demo-cur'); c.style.transition = `left ${0.6 * p}s ease, top ${0.6 * p}s ease`; c.style.left = x + 'px'; c.style.top = y + 'px'; }, [bb.x + bb.width / 2, bb.y + bb.height / 2, Math.min(PACE, 2)]); await w(650); return el; };
  const clicar = async (loc, espera = 500) => { const el = await mover(loc); await pg.evaluate(() => document.getElementById('demo-cur').classList.add('clk')); await w(140); await el.click(); await pg.evaluate(() => document.getElementById('demo-cur').classList.remove('clk')); await w(espera); };
  const digitar = async (sel, txt, d = 55) => { const el = await mover(sel); await el.click(); await el.fill(''); await el.type(String(txt), { delay: Math.min(170, d * PACE) }); await w(250); };
  const escolher = async (sel, v) => { const el = await mover(sel); await el.selectOption(v); await w(400); };
  const menu = async (topico, item) => { await clicar(pg.locator('.mbtn', { hasText: topico }).first(), 450); await clicar(pg.locator('.mdrop:not([hidden]) button[role=menuitem]', { hasText: item }).first(), 800); };
  const cena = async (i, tit, fn) => { const [id, txt] = ROT[i]; const t = Date.now(); marcas.push([id, (t - T0) / 1000]); PACE = FAT[id] || 1; await leg(txt, tit); await fn(); tempos[id] = (Date.now() - t) / 1000; const falta = DUR[id] * 1000 + 800 - (Date.now() - t); if (falta > 0) await pg.waitForTimeout(falta); };
  const rolar = (y) => pg.evaluate((y) => { const c = [...document.querySelectorAll('.jan-corpo')].pop(); if (c) c.scrollBy({ top: y, behavior: 'smooth' }); }, y);
  const fechar = () => pg.evaluate(() => { document.querySelectorAll('.jan').forEach(j => j.remove()); if (typeof JANELAS !== 'undefined') JANELAS.length = 0; });

  await cena(0, 'Tela inicial', async () => { await w(1500); await mover('[data-mod="comercial"]'); });
  await cena(1, '1 · Representante pede o orçamento', async () => {
    await clicar('[data-mod="comercial"]', 800); await clicar('[data-area="representantes"]', 900); await menu('Solicitações', 'Solicitar orçamento'); });
  await cena(2, '1 · Representante pede o orçamento', async () => {
    await escolher('[data-so="tipo"]', 'Prospect'); await digitar('[data-so="cnpj"]', '22333444000172', 70); await w(1500); await mover('[data-so="nome"]'); await w(500); await mover('[data-so="end"]'); });
  await cena(3, '1 · Representante pede o orçamento', async () => {
    await escolher('[data-so="segmento"]', 'Horticultura e Fruticultura'); await escolher('[data-so="contrib"]', 'Sim');
    await digitar('[data-so="comprador"]', 'Carla Mendes'); await digitar('[data-so="email"]', 'compras@boacolheita.exemplo');
    const ue = pg.locator('[data-so="usarEnd"]'); if (!(await ue.isChecked())) await clicar(ue, 400);
    await digitar('[data-so="prazo"]', '28-42-56 DD'); await pg.keyboard.press('Escape').catch(() => {}); });
  await cena(4, '1 · Representante pede o orçamento', async () => {
    await digitar('[data-so="it0.ref"]', 'CX MAMÃO 10KG'); await digitar('[data-so="it0.c"]', '500'); await digitar('[data-so="it0.l"]', '300'); await digitar('[data-so="it0.a"]', '180'); await digitar('[data-so="it0.qtd"]', '15000');
    await escolher('[data-so="it0.qual"]', '1CR45C'); await escolher('[data-so="it0.fech"]', 'COLA');
    await clicar(pg.locator('details.so-cores summary').first(), 400); await clicar(pg.locator('[data-so-cor]').nth(3), 400); await pg.evaluate(() => document.querySelectorAll('details.so-cores[open]').forEach(d => d.open = false));
    await escolher('[data-so="it0.cliche"]', 'Novo'); await mover('.sa-des'); });
  await cena(5, '1 · Representante pede o orçamento', async () => {
    await clicar('[data-so-enviar]', 900); const f = pg.locator('[data-so-forcar], .so-confere button.go'); if (await f.count()) await clicar(f.first(), 900); });
  await cena(6, '1 · Representante acompanha', async () => { await fechar(); await menu('Solicitações', 'Minhas solicitações'); await mover('tr[data-ps]'); await w(800); await mover(pg.locator('tr[data-ps]').nth(2)); });
  await cena(7, '2 · Central de orçamentos', async () => {
    await fechar(); await pg.evaluate(() => { location.hash = 'comercial/vendas'; }); await w(900);
    await menu('Orçamentos', 'Central de orçamentos'); const novo = await pg.evaluate(() => SOLICITACOES[0].p); await clicar(`[data-fo="${novo}"]`, 1200);
    const pre = pg.locator('[data-fo-pre]'); const n = await pre.count();
    for (let k = 0; k < n; k++) { const el = pre.nth(k), tag = await el.evaluate(e => e.tagName), key = await el.getAttribute('data-fo-pre');
      if (tag === 'SELECT') await escolher(el, { index: 1 }); else await digitar(el, key === 'ie' ? '432.118.990.117' : 'nfe@boacolheita.exemplo', 40); } });
  await cena(8, '2 · Central de orçamentos', async () => { await mover('.fo-conf'); await rolar(380); await w(1600); const ok = pg.locator('[data-fo-itok]').first(); if (await ok.count()) await clicar(ok, 700); });
  await cena(9, '2 · Central de orçamentos', async () => { await clicar('[data-fo-enviar]', 1200); });
  await cena(10, '3 · Follow-up', async () => { await fechar(); await menu('Follow-up', 'Follow-up'); await w(700); await mover('[data-fu-ir="recem"]'); await w(600);
    await clicar('[data-fu-ir="recem"]', 900); await clicar(pg.locator('[data-fu-orc-abre]', { hasText: 'Boa Colheita' }).first(), 1300); await rolar(260); });
  await cena(11, '1 · Representante consulta o preço', async () => {
    await fechar(); const so = await pg.evaluate(() => SOLICITACOES[0].p); await pg.evaluate(() => { location.hash = 'comercial/representantes'; }); await w(900);
    await menu('Solicitações', 'Minhas solicitações'); await clicar(`[data-ps="${so}"]`, 1100); await mover('.ps-topo, .fo-faixas'); await rolar(500); await w(800);
    await clicar(pg.locator('[data-ps-ver]').first(), 1800); await clicar('[data-a4-fechar]', 500); });
  await cena(12, '4 · Cliente aceitou', async () => {
    const orc = await pg.evaluate(() => SOLICITACOES[0].orc); await clicar('[data-ps-aceito]', 700); await digitar('[data-ac-num]', orc.replace('O-', ''), 90);
    await clicar('[data-ac-dec="1|ap"]', 600);
    await pg.locator('[data-ac-anexo]').setInputFiles({ name:'email-carla-aprovacao.pdf', mimeType:'application/pdf', buffer: Buffer.from('%PDF-1.4 demo') }); await w(800);
    await clicar('[data-ac-confirmar]', 1000); });
  await cena(13, '5 · Orçamentos aprovados', async () => {
    await fechar(); await pg.evaluate(() => { location.hash = 'comercial/vendas'; }); await w(900);
    await menu('Pedidos', 'Orçamentos aprovados'); await mover('[data-ap]'); await w(700); await clicar('[data-ap]', 1300); await mover('.fo-conf'); });
  await cena(14, '', async () => { await fechar(); await pg.evaluate(() => { location.hash = ''; }); await w(800); });
  await w(500);
  fs.writeFileSync(GRAVAR ? 'marcas2.json' : 'marcas-teste.json', JSON.stringify(marcas)); if (!GRAVAR) fs.writeFileSync('tempos2.json', JSON.stringify(tempos)); console.log('tempos', JSON.stringify(tempos)); console.log('fatores', JSON.stringify(FAT));
  console.log('estado', JSON.stringify(await pg.evaluate(() => { const s = SOLICITACOES[0]; return { p: s.p, cli: s.cli, orc: s.orc, etapa: s.etapa, aceite: s.aceite && s.aceite.itens.length, fu: FU.filter(o => o.so === s.p).map(o => fuPend(o).length) }; })));
  console.log('erros', errs); const v = GRAVAR ? pg.video() : null; await ctx.close(); if (v) console.log('video', await v.path()); await b.close();
})().catch(e => { console.error('FALHOU', e.message.split('\n')[0]); process.exit(1); });
