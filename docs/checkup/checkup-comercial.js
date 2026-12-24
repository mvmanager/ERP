const { chromium } = require('playwright');
const URL = 'file:///home/user/ERP/prototipo/tela-inicial-e-comercial.html';
const PULAR = /fechar|sair|voltar ao meu|imprimir/i;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } });
  const p0 = await ctx.newPage();
  await p0.goto(URL); await p0.waitForTimeout(500);
  const telas = await p0.evaluate(() => {
    const o = [];
    for (const c of Object.keys(TOPICOS).filter(c => /^comercial\/(vendas|representantes|credito)|^controladoria\/custos/.test(c)))
      for (const tp of TOPICOS[c] || []) for (const it of tp.itens || []) {
        if (!it || !it.tela) continue;
        o.push({ c, tp: tp.nome, t: it.t, tela: it.tela, subs: (it.subs || []).length });
      }
    return o;
  });
  await p0.close();
  const res = [];
  const fila = telas.flatMap(T => Array.from({ length: T.subs + 1 }, (_, i) => ({ T, si: i - 1 })));
  const trabalha = async () => { while (fila.length) { const { T, si } = fila.shift();
    const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } });
    const p = await ctx.newPage(); const e = [];
    p.on('pageerror', x => e.push(x.message)); p.on('dialog', d => d.dismiss().catch(() => {}));
    await p.addInitScript(() => { window.print = () => {}; window.open = () => null; });
    await p.goto(URL); await p.waitForTimeout(300);
    const ok = await p.evaluate(({ T, si }) => {
      const it = TOPICOS[T.c].find(tp => tp.nome === T.tp).itens.find(i => i.t === T.t);
      const prep = si >= 0 ? it.subs[si].prep : undefined;
      try { abrirTelaEm(T.c, T.tela, prep); } catch (x) { return 'abrir: ' + x.message; }
      return '';
    }, { T, si });
    await p.waitForTimeout(450);
    const ok2 = ok || ((await p.$('.jan')) ? '' : 'sem janela');
    let cliques = 0;
    if (!ok2) for (let k = 0; k < 30; k++) {
      const bs = await p.$$('.jan .jan-corpo button:not([disabled]):visible');
      const alvo = bs[k]; if (!alvo) break;
      const txt = (await alvo.innerText().catch(() => '')) || '';
      const lab = (await alvo.getAttribute('aria-label')) || '';
      if (PULAR.test(txt + ' ' + lab)) continue;
      try { await alvo.click({ timeout: 700 }); cliques++; } catch {}
      await p.waitForTimeout(50);
      if (!(await p.$('.jan'))) break;
    }
    res.push([T.t + (si >= 0 ? ' › sub' + si : ''), ok2 || 'OK', cliques, e.slice(0, 2).join(' ; ')]);
    await ctx.close();
  } };
  await Promise.all(Array.from({ length: +process.env.JUNTAS || 4 }, trabalha)); /* várias telas ao mesmo tempo */
  const falhas = res.filter(r => r[1] !== 'OK' || r[3]);
  console.log('telas', res.length, 'cliques', res.reduce((a, r) => a + r[2], 0), 'falhas', falhas.length);
  console.table(falhas);
  require('fs').writeFileSync(require('os').tmpdir() + '/checkup-comercial.json', JSON.stringify(res));
  await b.close();
})();
