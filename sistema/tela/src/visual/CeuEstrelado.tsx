import { useEffect, useRef } from "react";

/**
 * Fundo animado da tela de entrada (aprovado pelo usuário em 20/12/2026, "Estrelas passando"):
 * estrelas com as cores reais, Via Láctea ao fundo, três distâncias, cintilação e estrelas cadentes rápidas.
 * Só desenho: não lê nem envia nada. Se o aparelho pedir menos movimento, mostra o céu parado.
 */
type Cor = [number, number, number];
type Estrela = { x: number; y: number; b: number; r: number; cor: Cor; f: number; tw: number };
type Camada = { v: number; est: Estrela[] };
type Cadente = { x: number; y: number; ang: number; v: number; L: number; vida: number; dur: number };

const CORES: Cor[] = [[170, 191, 255], [202, 215, 255], [248, 247, 255], [248, 247, 255], [255, 244, 234], [255, 244, 234], [255, 221, 180], [255, 196, 140]];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2;
const corQualquer = () => CORES[Math.floor(rnd(0, CORES.length))];

export function CeuEstrelado() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const cx = cv?.getContext("2d");
    if (!cv || !cx) return;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let W = 0, H = 0, raf = 0, anterior = t0, proxCadente = 0.8;
    let ceu: HTMLCanvasElement | null = null;
    let camadas: Camada[] = [];
    let cadentes: Cadente[] = [];
    const faixaY = (x: number) => H * 0.36 + Math.sin((x / W) * 6.283) * H * 0.07;

    function iniciar() {
      const r = cv!.getBoundingClientRect(), D = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv!.width = Math.round(W * D); cv!.height = Math.round(H * D); cx!.setTransform(D, 0, 0, D, 0, 0);
      const area = (W * H) / 10000;
      // Via Láctea pintada uma vez (repete na horizontal) com poeira de estrelas fracas
      ceu = document.createElement("canvas"); ceu.width = cv!.width; ceu.height = cv!.height;
      const c = ceu.getContext("2d")!; c.setTransform(D, 0, 0, D, 0, 0);
      for (let k = 0; k < 26; k++) {
        const x = rnd(0, W), y = faixaY(x) + gauss() * H * 0.06, raio = rnd(H * 0.08, H * 0.22), cor = Math.random() < 0.7 ? "120,110,140" : "150,110,80";
        for (const dx of [-W, 0, W]) {
          const g = c.createRadialGradient(x + dx, y, 0, x + dx, y, raio);
          g.addColorStop(0, `rgba(${cor},.13)`); g.addColorStop(1, `rgba(${cor},0)`);
          c.fillStyle = g; c.fillRect(x + dx - raio, y - raio, raio * 2, raio * 2);
        }
      }
      for (let k = 0; k < Math.min(9000, area * 55); k++) {
        const x = rnd(0, W), y = Math.random() < 0.65 ? faixaY(x) + gauss() * H * 0.09 : rnd(0, H);
        c.fillStyle = `rgba(${corQualquer()},${rnd(0.08, 0.5)})`; c.fillRect(x, y, rnd(0.5, 1.2), rnd(0.5, 1.2));
      }
      for (let k = 0; k < 18; k++) {
        const x = rnd(0, W), y = faixaY(x) + gauss() * H * 0.04, raio = rnd(20, 70);
        c.fillStyle = "rgba(8,6,5,.25)"; c.beginPath(); c.ellipse(x, y, raio * 2, raio * 0.5, rnd(-0.3, 0.3), 0, 6.29); c.fill();
      }
      camadas = [{ v: 2.2, n: area * 6, rMax: 0.9 }, { v: 5, n: area * 2.4, rMax: 1.4 }, { v: 10, n: area * 0.7, rMax: 2.2 }].map((l) => ({
        v: l.v,
        est: Array.from({ length: Math.min(900, Math.round(l.n)) }, () => {
          const b = Math.pow(Math.random(), 3);
          return { x: rnd(0, W), y: Math.random() < 0.4 ? faixaY(rnd(0, W)) + gauss() * H * 0.12 : rnd(0, H), b, r: 0.35 + l.rMax * b, cor: corQualquer(), f: rnd(0, 6.28), tw: rnd(1.5, 4) };
        }),
      }));
      cadentes = [];
    }

    function quadro(agora: number) {
      const t = parado ? 6 : (agora - t0) / 1000, dt = parado ? 0 : Math.min(0.05, (agora - anterior) / 1000);
      anterior = agora;
      cx!.clearRect(0, 0, W, H);
      if (ceu) {
        const off = parado ? 0 : (t * 1.1) % W;
        cx!.drawImage(ceu, 0, 0, ceu.width, ceu.height, -off, 0, W, H);
        cx!.drawImage(ceu, 0, 0, ceu.width, ceu.height, W - off, 0, W, H);
      }
      for (const l of camadas) for (const e of l.est) {
        e.x -= l.v * dt; if (e.x < -6) e.x = W + 6;
        const pisca = 1 - 0.35 * e.b * (0.5 + 0.5 * Math.sin(t * e.tw + e.f)) - 0.15 * Math.max(0, Math.sin(t * e.tw * 2.7 + e.f * 3));
        const a = (0.35 + 0.65 * e.b) * pisca;
        if (e.b > 0.45) {
          const R = e.r * 6, g = cx!.createRadialGradient(e.x, e.y, 0, e.x, e.y, R);
          g.addColorStop(0, `rgba(${e.cor},${0.35 * a})`); g.addColorStop(1, `rgba(${e.cor},0)`);
          cx!.fillStyle = g; cx!.fillRect(e.x - R, e.y - R, R * 2, R * 2);
        }
        cx!.fillStyle = `rgba(${e.cor},${a})`; cx!.beginPath(); cx!.arc(e.x, e.y, e.r, 0, 6.29); cx!.fill();
        if (e.b > 0.82) {
          const L = e.r * 9 * pisca;
          cx!.strokeStyle = `rgba(${e.cor},${0.22 * a})`; cx!.lineWidth = 0.7; cx!.beginPath();
          cx!.moveTo(e.x - L, e.y); cx!.lineTo(e.x + L, e.y); cx!.moveTo(e.x, e.y - L); cx!.lineTo(e.x, e.y + L); cx!.stroke();
        }
      }
      if (!parado) {
        proxCadente -= dt;
        if (proxCadente <= 0) {
          const ang = rnd(0.35, 0.75) + (Math.random() < 0.5 ? 0 : Math.PI - 1.1), n = Math.random() < 0.25 ? 2 : 1;
          for (let k = 0; k < n; k++) cadentes.push({ x: rnd(W * 0.05, W * 0.95), y: rnd(0, H * 0.5), ang: ang + rnd(-0.08, 0.08), v: rnd(1400, 2300), L: rnd(160, 300), vida: -k * rnd(0.1, 0.3), dur: rnd(0.32, 0.55) });
          proxCadente = 1.2 + Math.random() * 2.8;
        }
      }
      cadentes = cadentes.filter((c) => c.vida < c.dur);
      for (const c of cadentes) {
        c.vida += dt; if (c.vida < 0) continue;
        const a = Math.sin((c.vida / c.dur) * Math.PI), dx = Math.cos(c.ang), dy = Math.sin(c.ang);
        const x = c.x + dx * c.v * c.vida, y = c.y + dy * c.v * c.vida, L = c.L * (0.4 + 0.6 * a);
        const g = cx!.createLinearGradient(x, y, x - dx * L, y - dy * L);
        g.addColorStop(0, `rgba(255,252,245,${0.9 * a})`); g.addColorStop(0.3, `rgba(220,230,255,${0.35 * a})`); g.addColorStop(1, "rgba(220,230,255,0)");
        cx!.strokeStyle = g; cx!.lineWidth = 1.4; cx!.lineCap = "round"; cx!.beginPath(); cx!.moveTo(x, y); cx!.lineTo(x - dx * L, y - dy * L); cx!.stroke();
      }
      if (!parado) raf = requestAnimationFrame(quadro);
    }

    const observador = new ResizeObserver(() => { cancelAnimationFrame(raf); iniciar(); anterior = performance.now(); quadro(anterior); });
    observador.observe(cv);
    return () => { observador.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return <canvas ref={ref} className="ceu-estrelado" aria-hidden="true" />;
}
