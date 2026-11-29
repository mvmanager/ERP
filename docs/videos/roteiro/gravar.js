const { chromium } = require('playwright'); const fs = require('fs');
const GRAVAR = process.argv[2] === 'gravar';
const ROT = JSON.parse(fs.readFileSync('roteiro.json')); const DUR = JSON.parse(fs.readFileSync('duracoes.json'));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport:{ width:1440, height:900 }, deviceScaleFactor:1, ...(GRAVAR ? { recordVideo:{ dir:'bruto', size:{ width:1440, height:900 } } } : {}) });
  const pg = await ctx.newPage(); const T0 = Date.now(); const marcas = []; const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///home/user/ERP/prototipo/tela-inicial-e-comercial.html'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { try { localStorage.clear(); } catch {} window.abrirAba = () => false;
    const st = document.createElement('style'); st.textContent = `#demo-cur{position:fixed;z-index:99999;width:22px;height:22px;border-radius:50%;background:rgba(168,105,46,.35);border:2px solid #6b4120;pointer-events:none;transform:translate(-50%,-50%);transition:left .55s ease,top .55s ease;left:720px;top:450px}
      #demo-cur.clk{background:rgba(168,105,46,.75);transform:translate(-50%,-50%) scale(.75)}
      #demo-leg{position:fixed;z-index:99998;left:50%;bottom:22px;transform:translateX(-50%);max-width:1100px;background:rgba(32,22,14,.88);color:#fff;font:600 19px/1.35 Inter,Arial,sans-serif;padding:10px 18px;border-radius:12px;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.3)}
      #demo-tit{position:fixed;z-index:99998;left:18px;bottom:30px;background:#6b4120;color:#fff;font:700 13px Inter,Arial;padding:5px 12px;border-radius:99px;letter-spacing:.03em}`;
    document.head.appendChild(st); ['demo-cur','demo-leg','demo-tit'].forEach(id => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); }); });
  const leg = (t, tit) => pg.evaluate(([t, tit]) => { document.getElementById('demo-leg').textContent = t; const e = document.getElementById('demo-tit'); e.textContent = tit || ''; e.style.display = tit ? '' : 'none'; }, [t, tit]);
  const mover = async (loc) => { const el = typeof loc === 'string' ? pg.locator(loc).first() : loc; await el.scrollIntoViewIfNeeded(); const bb = await el.boundingBox(); if (!bb) return el;
    await pg.evaluate(([x, y]) => { const c = document.getElementById('demo-cur'); c.style.left = x + 'px'; c.style.top = y + 'px'; }, [bb.x + bb.width / 2, bb.y + bb.height / 2]); await pg.waitForTimeout(650); return el; };
  const clicar = async (loc, espera = 500) => { const el = await mover(loc); await pg.evaluate(() => document.getElementById('demo-cur').classList.add('clk')); await pg.waitForTimeout(140); await el.click(); await pg.evaluate(() => document.getElementById('demo-cur').classList.remove('clk')); await pg.waitForTimeout(espera); };
  const digitar = async (sel, txt) => { const el = await mover(sel); await el.click(); await el.fill(''); await el.type(String(txt), { delay: 55 }); await pg.waitForTimeout(250); };
  const escolher = async (sel, v) => { const el = await mover(sel); await el.selectOption(v); await pg.waitForTimeout(350); };
  const menu = async (topico, item) => { await clicar(pg.locator('.mbtn', { hasText: topico }).first(), 450); await clicar(pg.locator('.mdrop:not([hidden]) button[role=menuitem]', { hasText: item }).first(), 700); };
  const cena = async (i, tit, fn) => { const [id, txt] = ROT[i]; const t = Date.now(); marcas.push([id, (t - T0) / 1000]); await leg(txt, tit); await fn(); const falta = DUR[id] * 1000 + 700 - (Date.now() - t); if (falta > 0) await pg.waitForTimeout(falta); };
  const rolar = (y) => pg.evaluate((y) => { const c = [...document.querySelectorAll('.jan-corpo')].pop(); if (c) c.scrollBy({ top: y, behavior: 'smooth' }); }, y);

  await cena(0, 'Tela inicial', async () => { await pg.waitForTimeout(1500); await mover('[data-mod="comercial"]'); });
  await cena(1, '1 · Representante', async () => {
    await clicar('[data-mod="comercial"]', 700); await clicar('[data-area="representantes"]', 900);
    await menu('Solicitações', 'Solicitar orçamento'); await pg.evaluate(() => abrirOrcamentoCom(1)); await pg.waitForTimeout(1200); await mover('[data-so="nome"]'); await pg.waitForTimeout(900); await mover('[data-so="email"]'); });
  await cena(2, '1 · Representante', async () => {
    await digitar('[data-so="it0.ref"]', 'CX CONGELADOS 6KG');
    await digitar('[data-so="it0.c"]', '400'); await digitar('[data-so="it0.l"]', '300'); await digitar('[data-so="it0.a"]', '200'); await digitar('[data-so="it0.qtd"]', '8000');
    await escolher('[data-so="it0.qual"]', '1CR70BC'); await escolher('[data-so="it0.fech"]', 'COLA');
    await clicar(pg.locator('details.so-cores summary').first(), 400); await clicar(pg.locator('[data-so-cor]').first(), 400); await pg.evaluate(() => document.querySelectorAll('details.so-cores[open]').forEach(d => d.open = false)); await escolher('[data-so="it0.cliche"]', 'Já existe');
    await mover('.sa-des, .sa-3d'); });
  await cena(3, '1 · Representante', async () => {
    await clicar('[data-so-enviar]', 900);
    const forcar = pg.locator('[data-so-forcar], .so-confere button.go').first(); if (await forcar.count()) await clicar(forcar, 900); });
  await cena(4, '2 · Central de orçamentos', async () => {
    await pg.evaluate(() => { location.hash = 'comercial/vendas'; }); await pg.waitForTimeout(900);
    await menu('Orçamentos', 'Central de orçamentos'); const novo = await pg.evaluate(() => SOLICITACOES[0].p);
    await clicar(`[data-fo="${novo}"]`, 1200); await rolar(500); await pg.waitForTimeout(1500); await mover('.fo-conf'); await rolar(300); });
  await cena(5, '2 · Central de orçamentos', async () => {
    const ok = pg.locator('[data-fo-itok]').first(); if (await ok.count()) await clicar(ok, 700);
    await clicar('[data-fo-enviar]', 1200); });
  await cena(6, '3 · Follow-up', async () => {
    await menu('Follow-up', 'Follow-up'); await pg.waitForTimeout(600); await mover('[data-fu-ir="recem"]'); await pg.waitForTimeout(700);
    await clicar('[data-fu-ir="recem"]', 900); await clicar(pg.locator('[data-fu-orc-abre]', { hasText: 'Horizonte' }).first(), 1200); await rolar(250); });
  await cena(7, '4 · Cliente aceitou', async () => {
    const so = await pg.evaluate(() => SOLICITACOES[0].p), orc = await pg.evaluate(() => SOLICITACOES[0].orc);
    await pg.evaluate(() => { location.hash = 'comercial/representantes'; }); await pg.waitForTimeout(900);
    await menu('Solicitações', 'Minhas solicitações'); await clicar(`[data-ps="${so}"]`, 1000);
    await clicar('[data-ps-aceito]', 700); await digitar('[data-ac-num]', orc.replace('O-', ''));
    await clicar('[data-ac-dec="1|ap"]', 600);
    await pg.locator('[data-ac-anexo]').setInputFiles({ name:'email-confirmacao-renata.pdf', mimeType:'application/pdf', buffer: Buffer.from('%PDF-1.4 demo') }); await pg.waitForTimeout(700);
    await clicar('[data-ac-confirmar]', 1000); });
  await cena(8, '5 · Orçamentos aprovados', async () => {
    await pg.evaluate(() => { location.hash = 'comercial/vendas'; }); await pg.waitForTimeout(900);
    await menu('Pedidos', 'Orçamentos aprovados'); await clicar('[data-ap]', 1300); await rolar(400); });
  await cena(9, '', async () => { await pg.evaluate(() => { location.hash = ''; }); await pg.waitForTimeout(800); });
  await pg.waitForTimeout(600);
  fs.writeFileSync('marcas.json', JSON.stringify(marcas)); console.log('estado', JSON.stringify(await pg.evaluate(() => { const s = SOLICITACOES[0]; return { p: s.p, orc: s.orc, etapa: s.etapa, aceite: s.aceite && s.aceite.itens.length, fuPend: FU.filter(o => o.so === s.p).map(o => fuPend(o).length) }; }))); console.log('marcas', JSON.stringify(marcas)); console.log('erros', errs);
  if (!GRAVAR) for (const [k] of [['x']]) await pg.screenshot({ path:'ensaio-fim.png' });
  const v = GRAVAR ? pg.video() : null; await ctx.close(); if (v) console.log('video', await v.path()); await b.close();
})().catch(e => { console.error('FALHOU', e.message); process.exit(1); });
