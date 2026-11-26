// Genera los recursos vectoriales provisionales de la invitación:
//   assets/svg/relieve.svg        → papel azul noche con relieve botánico (sobre, disco, encabezados)
//   assets/svg/sello-marfil.svg   → lacre marfil del sobre
//   assets/svg/sello-azul.svg     → lacre azul pequeño
//   assets/flores/*.svg           → ramos ilustrados provisionales (reemplazables por PNG)
//
// Uso:  node herramientas/generar-recursos.mjs
// No tiene dependencias. Cambiá las semillas (SEED_*) para obtener otras variantes.

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const guardar = (rel, contenido) => {
  const ruta = join(RAIZ, rel);
  mkdirSync(dirname(ruta), { recursive: true });
  writeFileSync(ruta, contenido.replace(/\n\s*\n/g, '\n'));
  console.log('✓', rel, `(${(contenido.length / 1024).toFixed(1)} KB)`);
};

// ---------- utilidades ----------
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => +n.toFixed(2);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (c1, c2, t) => {
  const a = hex(c1), b = hex(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('');
};
// curva cúbica
const bez = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
};
const bezTan = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return [
    3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]),
    3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]),
  ];
};
const cpath = (p) => `M${f(p[0][0])},${f(p[0][1])} C${f(p[1][0])},${f(p[1][1])} ${f(p[2][0])},${f(p[2][1])} ${f(p[3][0])},${f(p[3][1])}`;
// contorno cerrado suave a partir de puntos (Catmull-Rom → Bézier)
function suave(pts) {
  const n = pts.length;
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}

// =====================================================================
// 1) RELIEVE BOTÁNICO (azul noche, tono sobre tono)
// =====================================================================
function relieve() {
  const W = 900, H = 700, r = rng(20270508);
  const formas = [];

  const hoja = (x, y, ang, L, A) => {
    // hoja grande con nervaduras
    const d = `M0,0 C${f(L * 0.25)},${f(-A)} ${f(L * 0.72)},${f(-A * 0.9)} ${f(L)},0 C${f(L * 0.72)},${f(A * 0.9)} ${f(L * 0.25)},${f(A)} 0,0Z`;
    let venas = `M${f(L * 0.04)},0 Q${f(L * 0.5)},${f(A * 0.06)} ${f(L * 0.94)},0`;
    for (let k = 1; k <= 4; k++) {
      const t = k / 5.2;
      const s = r() > 0.5 ? 1 : -1;
      venas += ` M${f(L * t)},0 Q${f(L * (t + 0.1))},${f(-A * 0.35)} ${f(L * (t + 0.2))},${f(-A * 0.62)}`;
      venas += ` M${f(L * t)},0 Q${f(L * (t + 0.1))},${f(A * 0.35)} ${f(L * (t + 0.2))},${f(A * 0.62)}`;
      void s;
    }
    formas.push(`<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})"><path d="${d}"/><path class="v" d="${venas}"/></g>`);
  };

  const flor = (x, y, R, rot) => {
    // flor de cinco pétalos redondeados (tipo guisante de olor / hortensia grande)
    let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">`;
    for (let k = 0; k < 5; k++) {
      const a = (k * 72 * Math.PI) / 180;
      const pts = [];
      for (let j = 0; j < 10; j++) {
        const t = (j / 10) * Math.PI * 2;
        const rr = R * (0.5 + 0.06 * Math.sin(t * 3 + k));
        pts.push([Math.cos(t) * rr * 0.78 + R * 0.62, Math.sin(t) * rr * 0.62]);
      }
      const rot2 = pts.map(([px, py]) => [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)]);
      g += `<path d="${suave(rot2)}"/>`;
      // pliegue del pétalo
      const ex = Math.cos(a) * R * 0.95, ey = Math.sin(a) * R * 0.95;
      g += `<path class="v" d="M${f(Math.cos(a) * R * 0.25)},${f(Math.sin(a) * R * 0.25)} L${f(ex)},${f(ey)}"/>`;
    }
    g += `<circle r="${f(R * 0.16)}"/></g>`;
    formas.push(g);
  };

  // ramas que cruzan el papel en diagonal
  const ramas = [
    [[-60, 620], [140, 470], [180, 240], [380, 60]],
    [[260, 760], [380, 560], [560, 520], [700, 330]],
    [[520, -60], [560, 140], [760, 220], [960, 160]],
    [[-40, 180], [120, 220], [200, 120], [330, -40]],
    [[640, 760], [700, 620], [860, 600], [960, 480]],
  ];
  for (const ctrl of ramas) {
    formas.push(`<path class="tallo" d="${cpath(ctrl)}"/>`);
    const n = 6;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1) + (r() - 0.5) * 0.05;
      const [x, y] = bez(...ctrl, t);
      const [tx, ty] = bezTan(...ctrl, t);
      const base = (Math.atan2(ty, tx) * 180) / Math.PI;
      const lado = i % 2 ? 1 : -1;
      hoja(x, y, base + lado * (38 + r() * 22), 70 + r() * 55, 22 + r() * 12);
    }
    const [fx, fy] = ctrl[3];
    void fx; void fy;
  }
  flor(330, 330, 70, 10);
  flor(700, 120, 58, 40);
  flor(130, 560, 52, -20);
  flor(820, 560, 64, 70);
  flor(470, 640, 46, 15);
  hoja(420, 200, -30, 150, 46);
  hoja(560, 420, 140, 160, 50);
  hoja(250, 470, 200, 130, 40);
  hoja(800, 340, 100, 140, 44);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice">
<defs>
  <radialGradient id="luz" cx="28%" cy="18%" r="95%">
    <stop offset="0" stop-color="#26324f"/>
    <stop offset=".55" stop-color="#1d2741"/>
    <stop offset="1" stop-color="#151d33"/>
  </radialGradient>
  <filter id="relieve" x="-2%" y="-2%" width="104%" height="104%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b"/>
    <feOffset in="b" dx="1.6" dy="2" result="bo"/>
    <feFlood flood-color="#070b16" flood-opacity=".8"/>
    <feComposite in2="bo" operator="in" result="sombra"/>
    <feOffset in="b" dx="-1.1" dy="-1.3" result="lo"/>
    <feFlood flood-color="#53638f" flood-opacity=".55"/>
    <feComposite in2="lo" operator="in" result="brillo"/>
    <feMerge><feMergeNode in="sombra"/><feMergeNode in="brillo"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="grano" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/>
    <feColorMatrix values="0 0 0 0 .5  0 0 0 0 .55  0 0 0 0 .7  0 0 0 .09 0"/>
  </filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#luz)"/>
<g filter="url(#relieve)" fill="#1f2a45" stroke="#26314f" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" opacity=".95">
<style>.v{fill:none;stroke:#18213a;stroke-width:1.1}.tallo{fill:none;stroke-width:5}</style>
${formas.join('\n')}
</g>
<rect width="${W}" height="${H}" filter="url(#grano)"/>
</svg>`;
}

// =====================================================================
// 2) SELLOS DE LACRE
// =====================================================================
function sello({ claro, medio, oscuro, borde, motivo, motivoSombra, seed }) {
  const r = rng(seed);
  // contorno irregular de cera derramada
  const pts = [];
  const N = 26;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    let rad = 90 + (r() - 0.5) * 7;
    if (i % 7 === 3) rad += 6 + r() * 4; // pequeños derrames
    pts.push([100 + Math.cos(a) * rad, 100 + Math.sin(a) * rad]);
  }
  // ramita central (espiga/olivo)
  let ramita = 'M100,148 C99,128 101,96 100,56';
  const hojitas = [];
  for (let k = 0; k < 6; k++) {
    const y = 132 - k * 13;
    const L = 22 - k * 2.2, A = 6.5 - k * 0.5;
    for (const s of [-1, 1]) {
      const ang = s === 1 ? -38 : 180 + 38;
      hojitas.push(`<path transform="translate(100,${y}) rotate(${ang})" d="M0,0 C${f(L * 0.3)},${f(-A)} ${f(L * 0.75)},${f(-A * 0.8)} ${f(L)},0 C${f(L * 0.75)},${f(A * 0.8)} ${f(L * 0.3)},${f(A)} 0,0Z"/>`);
    }
  }
  hojitas.push(`<path transform="translate(100,58) rotate(-90)" d="M0,0 C4,-5 10,-5 14,0 C10,5 4,5 0,0Z"/>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
<defs>
  <radialGradient id="cera" cx="40%" cy="35%" r="75%">
    <stop offset="0" stop-color="${claro}"/>
    <stop offset=".6" stop-color="${medio}"/>
    <stop offset="1" stop-color="${oscuro}"/>
  </radialGradient>
  <radialGradient id="hueco" cx="60%" cy="65%" r="70%">
    <stop offset="0" stop-color="${claro}"/>
    <stop offset=".75" stop-color="${medio}"/>
    <stop offset="1" stop-color="${oscuro}"/>
  </radialGradient>
  <linearGradient id="aro" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${oscuro}"/>
    <stop offset=".5" stop-color="${medio}"/>
    <stop offset="1" stop-color="${claro}"/>
  </linearGradient>
  <filter id="grabado" x="-10%" y="-10%" width="120%" height="120%">
    <feGaussianBlur in="SourceAlpha" stdDeviation=".7" result="b"/>
    <feOffset in="b" dx="-1" dy="-1.1" result="o1"/>
    <feFlood flood-color="${motivoSombra}" flood-opacity=".85"/>
    <feComposite in2="o1" operator="in" result="s"/>
    <feOffset in="b" dx=".9" dy="1" result="o2"/>
    <feFlood flood-color="#ffffff" flood-opacity=".45"/>
    <feComposite in2="o2" operator="in" result="l"/>
    <feMerge><feMergeNode in="s"/><feMergeNode in="l"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>
<path d="${suave(pts)}" fill="url(#cera)" stroke="${borde}" stroke-width="1.2"/>
<path d="${suave(pts.map(([x, y]) => [100 + (x - 100) * 0.93, 100 + (y - 100) * 0.93]))}" fill="none" stroke="${claro}" stroke-opacity=".45" stroke-width="2"/>
<circle cx="100" cy="100" r="64" fill="url(#hueco)"/>
<circle cx="100" cy="100" r="64" fill="none" stroke="url(#aro)" stroke-width="5"/>
<circle cx="100" cy="100" r="58" fill="none" stroke="${oscuro}" stroke-opacity=".35" stroke-width="1"/>
<g filter="url(#grabado)" fill="${motivo}" stroke="${motivo}" stroke-linecap="round">
  <path d="${ramita}" fill="none" stroke-width="2.2"/>
  ${hojitas.join('\n  ')}
</g>
<ellipse cx="72" cy="62" rx="22" ry="9" transform="rotate(-35 72 62)" fill="#fff" opacity=".22"/>
</svg>`;
}

// =====================================================================
// 3) FLORES ILUSTRADAS
// =====================================================================
const PAL = {
  hojaOsc: '#344230', hojaMed: '#55663f', hojaClara: '#7f9161', nervio: '#9fb07f',
  tallo: '#5d6b45',
  petaloLuz: '#fffefa', petaloSombra: '#c3c6b2', petaloBorde: '#a9ac96',
  lavanda: ['#5b5f97', '#7471ad', '#8f89c2', '#4b4f84'],
  amaranto: ['#6f8250', '#869a5f', '#9db072', '#5c6e43'],
};

function Ramo(seed) {
  const r = rng(seed);
  const capas = [];
  const add = (svg) => capas.push(svg);

  function hoja(x, y, ang, L, A, tono = r()) {
    const id = `h${capas.length}`;
    const c1 = mix(PAL.hojaOsc, PAL.hojaMed, tono * 0.6);
    const c2 = mix(PAL.hojaMed, PAL.hojaClara, tono);
    const d = `M0,0 C${f(L * 0.25)},${f(-A)} ${f(L * 0.7)},${f(-A * 0.95)} ${f(L)},0 C${f(L * 0.68)},${f(A * 0.85)} ${f(L * 0.25)},${f(A * 0.9)} 0,0Z`;
    let ner = `M${f(L * 0.03)},0 Q${f(L * 0.5)},${f(-A * 0.08)} ${f(L * 0.93)},0`;
    for (let k = 1; k <= 3; k++) {
      const t = k / 4.3;
      ner += ` M${f(L * t)},0 Q${f(L * (t + 0.08))},${f(-A * 0.4)} ${f(L * (t + 0.16))},${f(-A * 0.66)}`;
      ner += ` M${f(L * t)},0 Q${f(L * (t + 0.08))},${f(A * 0.35)} ${f(L * (t + 0.16))},${f(A * 0.6)}`;
    }
    add(`<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})">
<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${mix(c1, '#1e2618', 0.35)}"/></linearGradient>
<path d="${d}" fill="url(#${id})"/><path d="${ner}" fill="none" stroke="${PAL.nervio}" stroke-opacity=".55" stroke-width=".7"/></g>`);
  }

  function tallo(ctrl, w = 2.2, color = PAL.tallo) {
    add(`<path d="${cpath(ctrl)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`);
  }

  function hortensia(cx, cy, R, opts = {}) {
    const { tinte = 0, luzX = -0.55, luzY = -0.7 } = opts;
    // sombra base
    add(`<ellipse cx="${f(cx + R * 0.08)}" cy="${f(cy + R * 0.12)}" rx="${f(R * 1.02)}" ry="${f(R * 0.95)}" fill="#55604a" opacity=".35"/>`);
    add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.96)}" fill="${mix('#d9dccb', '#b7bba4', 0.4)}"/>`);
    const N = Math.round(R * R * 0.019);
    const flos = [];
    for (let i = 0; i < N; i++) {
      // distribución tipo girasol (sin huecos) con jitter
      const t = (i + 0.5) / N;
      const rr = Math.sqrt(t) * R * 0.98;
      const a = i * 2.39996 + r() * 0.3;
      flos.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.96, rr / R]);
    }
    flos.sort((p, q) => q[2] - p[2]); // de afuera hacia adentro
    let g = '<g>';
    for (const [x, y, d] of flos) {
      const s = R * 0.27 * (0.85 + r() * 0.3) * (1 - 0.32 * d * d);
      const rot = r() * 90;
      // iluminación tipo cúpula
      const nx = (x - cx) / R, ny = (y - cy) / R;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const lum = clamp(0.35 + 0.65 * (nx * luzX + ny * luzY + nz * 0.75) + (r() - 0.5) * 0.18);
      const col = mix(mix(PAL.petaloSombra, '#d8cfd6', tinte), PAL.petaloLuz, lum);
      const borde = mix(PAL.petaloBorde, '#cfd1bf', lum);
      const w = 0.5;
      const petalo = `M0,0 C${f(s * 0.15)},${f(-s * w)} ${f(s * 0.95)},${f(-s * w * 0.95)} ${f(s)},0 C${f(s * 0.95)},${f(s * w * 0.95)} ${f(s * 0.15)},${f(s * w)} 0,0Z`;
      g += `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})" fill="${col}" stroke="${borde}" stroke-width=".4">`;
      for (let k = 0; k < 4; k++) g += `<path transform="rotate(${k * 90 + (r() - 0.5) * 14})" d="${petalo}"/>`;
      g += `<circle r="${f(s * 0.13)}" fill="${mix('#c9c48e', '#e8e4bf', lum)}" stroke="none"/></g>`;
    }
    add(g + '</g>');
  }

  function lavanda(x0, y0, x1, y1, curva = 10) {
    const p = [[x0, y0], [lerp(x0, x1, 0.3) + curva, lerp(y0, y1, 0.3)], [lerp(x0, x1, 0.7) + curva * 0.6, lerp(y0, y1, 0.7)], [x1, y1]];
    tallo(p, 1.4, '#6c7a55');
    let g = '<g>';
    const n = 15;
    for (let i = 0; i < n; i++) {
      const t = 0.5 + (i / n) * 0.5;
      const [x, y] = bez(...p, t);
      const [tx, ty] = bezTan(...p, t);
      const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
      const sz = 1 - (i / n) * 0.55;
      for (const s of [-1, 1]) {
        const c = PAL.lavanda[Math.floor(r() * PAL.lavanda.length)];
        g += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(4.2 * sz)}" ry="${f(2.4 * sz)}" transform="rotate(${f(ang + s * 35)} ${f(x)} ${f(y)}) translate(${f(s * 2.4 * sz)},0)" fill="${c}"/>`;
      }
    }
    add(g + '</g>');
  }

  function cala(x, y, ang, s) {
    // flor de cala blanca (espata en trompeta)
    const id = `c${capas.length}`;
    add(`<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})">
<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3e3d4"/><stop offset=".45" stop-color="#fffffb"/><stop offset="1" stop-color="#d4d5c3"/></linearGradient>
<path d="M0,0 C${f(-s * 0.32)},${f(-s * 0.3)} ${f(-s * 0.42)},${f(-s * 0.95)} ${f(-s * 0.05)},${f(-s * 1.32)} C${f(s * 0.05)},${f(-s * 1.12)} ${f(s * 0.42)},${f(-s * 0.98)} ${f(s * 0.5)},${f(-s * 0.62)} C${f(s * 0.42)},${f(-s * 0.4)} ${f(s * 0.2)},${f(-s * 0.12)} 0,0Z" fill="url(#${id})" stroke="#bfc1ad" stroke-width=".5"/>
<path d="M${f(s * 0.02)},${f(-s * 0.12)} C${f(s * 0.06)},${f(-s * 0.4)} ${f(s * 0.02)},${f(-s * 0.58)} ${f(s * 0.08)},${f(-s * 0.72)}" stroke="#e2c86a" stroke-width="${f(s * 0.07)}" stroke-linecap="round" fill="none"/>
<path d="M${f(s * 0.5)},${f(-s * 0.62)} C${f(s * 0.3)},${f(-s * 0.7)} ${f(s * 0.12)},${f(-s * 0.95)} ${f(-s * 0.05)},${f(-s * 1.32)}" stroke="#c9cab6" stroke-width=".6" fill="none"/>
<path d="M0,0 C${f(-s * 0.06)},${f(s * 0.12)} ${f(-s * 0.02)},${f(s * 0.2)} 0,${f(s * 0.26)}" stroke="#7a8a5c" stroke-width="${f(s * 0.12)}" fill="none" stroke-linecap="round"/>
</g>`);
  }

  function amaranto(ctrl, grosor = 4) {
    tallo(ctrl, 1, '#6c7d4c');
    let g = '<g>';
    const n = 34;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const [x, y] = bez(...ctrl, t);
      const sz = grosor * (1 - t * 0.7) * (0.8 + r() * 0.4);
      const c = PAL.amaranto[Math.floor(r() * PAL.amaranto.length)];
      g += `<ellipse cx="${f(x + (r() - 0.5) * sz)}" cy="${f(y)}" rx="${f(sz)}" ry="${f(sz * 1.25)}" fill="${c}"/>`;
    }
    add(g + '</g>');
  }

  function florcita(x, y, s) {
    // flor blanca pequeña de relleno
    let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(r() * 72)})" fill="#fbfaf3" stroke="#c7c9b5" stroke-width=".4">`;
    for (let k = 0; k < 5; k++) g += `<ellipse transform="rotate(${k * 72})" cx="0" cy="${f(-s * 0.55)}" rx="${f(s * 0.32)}" ry="${f(s * 0.5)}"/>`;
    add(g + `<circle r="${f(s * 0.18)}" fill="#dfd49a" stroke="none"/></g>`);
  }

  function svg(w, h) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -50 ${w + 40} ${h + 70}" width="${w + 40}" height="${h + 70}">
<defs><filter id="sombra" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.6" flood-color="#1b2418" flood-opacity=".28"/></filter></defs>
<g filter="url(#sombra)">
${capas.join('\n')}
</g></svg>`;
  }

  return { hoja, tallo, hortensia, lavanda, cala, amaranto, florcita, svg, r };
}

// ---- ramo alto: lavanda y calas arriba, hortensias abajo (portada arriba-izq.) ----
function ramoAlto() {
  const R = Ramo(11);
  R.lavanda(92, 250, 52, 40, -12);
  R.lavanda(104, 250, 122, 70, 8);
  R.tallo([[116, 250], [118, 200], [138, 150], [150, 96]], 2.4);
  R.cala(150, 96, 18, 58);
  R.tallo([[100, 250], [96, 210], [78, 170], [70, 140]], 2);
  R.cala(70, 140, -24, 44);
  R.hoja(118, 262, -150, 70, 18);
  R.hoja(124, 268, -20, 78, 20);
  R.hoja(108, 300, 140, 60, 16);
  R.hoja(90, 262, -190, 76, 22);
  R.hoja(140, 290, 20, 70, 20);
  R.amaranto([[150, 296], [170, 318], [166, 344], [180, 376]], 4);
  R.amaranto([[84, 316], [74, 334], [76, 350], [70, 362]], 3);
  R.hortensia(112, 272, 58);
  R.hortensia(72, 314, 36, { tinte: 0.15 });
  R.florcita(150, 248, 9);
  R.florcita(160, 268, 7);
  R.hoja(150, 310, 40, 52, 15);
  return R.svg(220, 380);
}

// ---- ramo de esquina: hortensia grande con verde colgante (portada abajo-der.) ----
function ramoEsquina() {
  const R = Ramo(29);
  R.tallo([[128, 130], [138, 96], [150, 64], [168, 40]], 2.2);
  R.cala(168, 40, 25, 46);
  R.lavanda(150, 140, 196, 46, 10);
  R.hoja(120, 150, -160, 82, 22);
  R.hoja(140, 140, -30, 86, 24);
  R.hoja(118, 186, 120, 70, 18);
  R.hoja(96, 150, -200, 74, 22);
  R.hoja(150, 196, 70, 64, 18);
  R.amaranto([[100, 196], [84, 236], [96, 270], [80, 305]], 4.2);
  R.amaranto([[140, 206], [150, 228], [158, 240], [150, 262]], 3.2);
  R.hortensia(122, 160, 62);
  R.hortensia(178, 132, 34, { tinte: 0.12 });
  R.hoja(176, 168, 30, 58, 16);
  R.florcita(78, 142, 9);
  R.florcita(70, 162, 7);
  return R.svg(240, 310);
}

// ---- ramo chico: entre la tarjeta de nombres y el disco ----
function ramoChico() {
  const R = Ramo(47);
  R.tallo([[96, 110], [98, 70], [112, 44], [126, 22]], 2);
  R.cala(126, 22, 22, 36);
  R.hoja(90, 120, -150, 62, 17);
  R.hoja(100, 120, -25, 66, 18);
  R.hoja(70, 140, 150, 60, 18);
  R.amaranto([[74, 150], [62, 176], [70, 204], [60, 230]], 3.4);
  R.hortensia(92, 124, 50);
  R.hortensia(58, 98, 26, { tinte: 0.1 });
  R.florcita(130, 140, 8);
  return R.svg(180, 240);
}

// ---- columna floral vertical (collage de Nuestra historia) ----
function ramoColumna() {
  const R = Ramo(83);
  R.tallo([[80, 560], [78, 400], [82, 200], [84, 110]], 2.4);
  R.tallo([[82, 150], [86, 110], [96, 70], [104, 40]], 2);
  R.cala(104, 40, 14, 46);
  R.tallo([[78, 150], [74, 120], [64, 90], [58, 64]], 1.8);
  R.cala(58, 64, -16, 34);
  R.lavanda(90, 160, 118, 40, 6);
  R.hoja(80, 200, -160, 60, 16);
  R.hoja(84, 200, -20, 60, 16);
  R.hortensia(80, 196, 44);
  R.hoja(76, 270, 170, 56, 15);
  R.hortensia(82, 262, 38, { tinte: 0.1 });
  R.hortensia(76, 330, 42);
  R.florcita(112, 300, 9);
  R.florcita(46, 290, 8);
  R.hortensia(84, 394, 32, { tinte: 0.08 });
  R.amaranto([[70, 420], [62, 460], [66, 500], [74, 548]], 3.6);
  R.amaranto([[96, 418], [104, 452], [102, 486], [94, 520]], 3);
  R.hoja(86, 420, 60, 48, 14);
  return R.svg(160, 560);
}

// ---- ramo para la Polaroid: calas y lavanda arriba, tallo largo hacia abajo ----
function ramoPolaroid() {
  const R = Ramo(131);
  R.tallo([[80, 150], [78, 220], [84, 290], [80, 360]], 2);
  R.amaranto([[86, 170], [96, 230], [92, 290], [84, 350]], 3.2);
  R.lavanda(70, 130, 42, 20, -8);
  R.tallo([[84, 130], [90, 96], [100, 66], [110, 40]], 2);
  R.cala(110, 40, 20, 40);
  R.hoja(80, 140, -150, 52, 14);
  R.hoja(86, 140, -30, 54, 15);
  R.hortensia(80, 132, 44);
  R.hortensia(110, 108, 24, { tinte: 0.12 });
  R.florcita(52, 150, 8);
  return R.svg(160, 370);
}

guardar('assets/svg/relieve.svg', relieve());
guardar('assets/svg/sello-marfil.svg', sello({
  claro: '#fbf7ec', medio: '#ece4d0', oscuro: '#cfc3a6', borde: '#bdb090',
  motivo: '#efe8d6', motivoSombra: '#a99c7c', seed: 5,
}));
guardar('assets/svg/sello-azul.svg', sello({
  claro: '#3a4870', medio: '#26314f', oscuro: '#161d33', borde: '#10162a',
  motivo: '#2a3555', motivoSombra: '#0b1020', seed: 9,
}));
guardar('assets/flores/ramo-alto.svg', ramoAlto());
guardar('assets/flores/ramo-esquina.svg', ramoEsquina());
guardar('assets/flores/ramo-chico.svg', ramoChico());
guardar('assets/flores/ramo-columna.svg', ramoColumna());
guardar('assets/flores/ramo-polaroid.svg', ramoPolaroid());
