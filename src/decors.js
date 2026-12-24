// Décors dessinés. Chacun se dessine à n'importe quel format (W x H), sol à la ligne S.
import { SOL } from './scene.js';
const T = '#3a2028';
const f = (n) => Math.round(n * 10) / 10;
// hasard reproductible : le décor est identique à chaque affichage
const alea = (g) => () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;

const sapin = (x, y, h, { deco = true, neige = false, col = ['#1f6242', '#2a7a4f', '#35905e'] } = {}) => {
  let s = `<path d="M${f(x - h * 0.05)} ${f(y - h * 0.16)}h${f(h * 0.1)}v${f(h * 0.16)}h${f(-h * 0.1)}Z" fill="#6b4428"/>`;
  [[0.12, 0.33, 0.46], [0.36, 0.26, 0.4], [0.58, 0.18, 0.38]].forEach(([b, l, t], i) => {
    const yb = y - h * b, L = h * l, yt = yb - h * t;
    s += `<path d="M${f(x)} ${f(yt)}Q${f(x - L * 0.4)} ${f(yb - h * 0.13)} ${f(x - L)} ${f(yb)}Q${f(x - L * 0.66)} ${f(yb + h * 0.035)} ${f(x - L * 0.33)} ${f(yb)}Q${f(x)} ${f(yb + h * 0.045)} ${f(x + L * 0.33)} ${f(yb)}Q${f(x + L * 0.66)} ${f(yb + h * 0.035)} ${f(x + L)} ${f(yb)}Q${f(x + L * 0.4)} ${f(yb - h * 0.13)} ${f(x)} ${f(yt)}Z" fill="${col[i]}"/>`;
    if (neige) {
      // une calotte de neige au sommet de chaque étage
      const yn = yt + (yb - yt) * 0.5, n = L * 0.3;
      s += `<path d="M${f(x)} ${f(yt)}Q${f(x - n * 0.45)} ${f(yn - (yn - yt) * 0.4)} ${f(x - n)} ${f(yn)}q${f(n * 0.3)} ${f(h * 0.03)} ${f(n * 0.55)} ${f(-h * 0.008)}q${f(n * 0.4)} ${f(h * 0.045)} ${f(n * 0.75)} 0q${f(n * 0.35)} ${f(h * 0.03)} ${f(n * 0.7)} ${f(h * 0.008)}Q${f(x + n * 0.45)} ${f(yn - (yn - yt) * 0.4)} ${f(x)} ${f(yt)}Z" fill="#f2f8fd"/>`;
    }
    if (deco) [-0.6, -0.1, 0.45].forEach((q, j) => {
      s += `<circle class="lum l${(i + j) % 3}" cx="${f(x + L * q)}" cy="${f(yb - h * 0.035 - (j % 2) * h * 0.05)}" r="${f(h * 0.017)}" fill="${['#ffd45e', '#f0564e', '#8fdcf0'][(i + j) % 3]}"/>`;
    });
  });
  if (deco) {
    const pts = Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, r = h * (i % 2 ? 0.022 : 0.048); return `${f(x + r * Math.cos(a))},${f(y - h * 0.97 + r * Math.sin(a))}`; });
    s += `<polygon points="${pts.join(' ')}" fill="#ffd45e"/>`;
  }
  return s;
};
const paquet = (x, y, w, h, a, b) =>
  `<rect x="${f(x)}" y="${f(y - h)}" width="${w}" height="${h}" rx="4" fill="${a}"/><path d="M${f(x + w * 0.42)} ${f(y - h)}h${f(w * 0.16)}v${h}h${f(-w * 0.16)}ZM${f(x)} ${f(y - h * 0.62)}h${w}v${f(h * 0.15)}h${-w}Z" fill="${b}"/><path d="M${f(x + w / 2)} ${f(y - h)}q${f(-w * 0.34)} ${f(-h * 0.36)} ${f(-w * 0.3)} -2q${f(w * 0.12)} 4 ${f(w * 0.3)} 2q${f(w * 0.34)} ${f(-h * 0.36)} ${f(w * 0.3)} -2q${f(-w * 0.12)} 4 ${f(-w * 0.3)} 2Z" fill="${b}"/>`;

/** Guirlande lumineuse accrochée en haut de l'image. */
export const guirlande = (W, y = 26, verte = true) => {
  const n = Math.round(W / 270), L = W / n;
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = i * L;
    const pt = (t) => [x + L * t, y + 4 * 62 * t * (1 - t)];
    const d = `M${f(x)} ${y}Q${f(x + L / 2)} ${y + 124} ${f(x + L)} ${y}`;
    s += verte
      ? `<path d="${d}" fill="none" stroke="#1d5a3b" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2f8a58" stroke-width="26" stroke-dasharray="5 9"/>`
      : `<path d="${d}" fill="none" stroke="#2b3a4a" stroke-width="4"/>`;
    for (let j = 1; j < 7; j++) {
      const [px, py] = pt(j / 7), k = (i + j) % 3, col = ['#ffd45e', '#ff6a5e', '#9be4f5'][k];
      s += `<g class="lum l${k}"><circle cx="${f(px)}" cy="${f(py + 8)}" r="19" fill="${col}" opacity=".22"/><circle cx="${f(px)}" cy="${f(py + 8)}" r="8.5" fill="${col}"/></g>`;
    }
  }
  return s;
};
export const flocons = (W, H, n, graine = 7) => {
  const r = alea(graine);
  return `<g class="neige">${Array.from({ length: n }, () => `<circle cx="${f(r() * W)}" cy="${f(r() * H)}" r="${f(2 + r() * 4)}" fill="#fff" opacity="${f(0.45 + r() * 0.5)}"/>`).join('')}</g>`;
};
const degrade = (id, stops, attr = 'x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${attr}>${stops.map(([o, col, a]) => `<stop offset="${o}" stop-color="${col}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const halo = (id, x, y, r, col, o = 0.6) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#${id})"/>`;

const fenetre = (x, y, w, h, id) => {
  const r = alea(31);
  return `<rect x="${f(x - 14)}" y="${f(y - 14)}" width="${w + 28}" height="${h + 28}" rx="8" fill="#f3e3c6"/><defs>${degrade(id, [[0, '#132a52'], [1, '#4f79a8']])}</defs><rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" fill="url(#${id})"/><circle cx="${f(x + w * 0.72)}" cy="${f(y + h * 0.24)}" r="${f(w * 0.1)}" fill="#fff3cf"/>${Array.from({ length: 24 }, () => `<circle cx="${f(x + 6 + r() * (w - 12))}" cy="${f(y + 6 + r() * (h - 20))}" r="${f(1.5 + r() * 2.5)}" fill="#fff"/>`).join('')}<path d="M${f(x)} ${f(y + h)}v${f(-h * 0.13)}Q${f(x + w * 0.3)} ${f(y + h * 0.76)} ${f(x + w * 0.55)} ${f(y + h * 0.88)}T${f(x + w)} ${f(y + h * 0.84)}V${f(y + h)}Z" fill="#eaf3fb"/><path d="M${f(x + w / 2)} ${f(y)}v${h}M${f(x)} ${f(y + h * 0.48)}h${w}" stroke="#f3e3c6" stroke-width="11"/><rect x="${f(x - 26)}" y="${f(y + h + 8)}" width="${w + 52}" height="18" rx="6" fill="#fff6e2"/>`;
};
const parquet = (W, H, S, a, b, joint) => {
  let s = `<rect y="${f(S)}" width="${W}" height="${f(H - S)}" fill="${a}"/>`;
  let y = S, h = 20, i = 0;
  while (y < H) {
    s += `<rect y="${f(y)}" width="${W}" height="${f(h)}" fill="${i % 2 ? a : b}"/>`;
    for (let x = ((i * 173) % 260) - 60; x < W; x += 250 + h * 3) s += `<path d="M${f(x)} ${f(y)}v${f(h)}" stroke="${joint}" stroke-width="3"/>`;
    s += `<path d="M0 ${f(y)}H${W}" stroke="${joint}" stroke-width="3"/>`;
    y += h; h *= 1.28; i++;
  }
  return s;
};

function salon(W, H, id) {
  const S = H * SOL, e = W > H ? 1 : 0.86;
  let mur = `<defs>${degrade(id + 'm', [[0, '#7e2233'], [1, '#a83443']])}</defs><rect width="${W}" height="${f(S)}" fill="url(#${id}m)"/>`;
  for (let x = 0; x < W; x += 50) mur += `<path d="M${x} 0V${f(S)}" stroke="#8f2a3a" stroke-width="16" opacity=".55"/>`;
  mur += `<rect y="${f(S - 96)}" width="${W}" height="96" fill="#f1dcbb"/><path d="M0 ${f(S - 96)}H${W}" stroke="#fff3dc" stroke-width="12"/>`;
  for (let x = 20; x < W; x += 130) mur += `<rect x="${x}" y="${f(S - 74)}" width="92" height="50" rx="4" fill="none" stroke="#dcc199" stroke-width="5"/>`;
  mur += `<path d="M0 ${f(S)}H${W}" stroke="#fff3dc" stroke-width="16"/>`;
  // cheminée, décalée à droite
  const cx = W * 0.8, cw = 330 * e, ch = 360 * e, cy = S;
  let briques = '';
  for (let r = 0; r < 12; r++) for (let x = -1; x < 6; x++) briques += `<rect x="${f(cx - cw / 2 + (x + (r % 2) / 2) * (cw / 5.5))}" y="${f(cy - ch + r * (ch / 12))}" width="${f(cw / 5.5 - 5)}" height="${f(ch / 12 - 5)}" rx="3" fill="${(r * 3 + x) % 4 ? '#b9674a' : '#cc7c5c'}"/>`;
  const chem = `<clipPath id="${id}b"><rect x="${f(cx - cw / 2)}" y="0" width="${f(cw)}" height="${f(S)}"/></clipPath><rect x="${f(cx - cw * 0.36)}" y="0" width="${f(cw * 0.72)}" height="${f(S - ch)}" fill="#d9b48c"/><rect x="${f(cx - cw / 2)}" y="${f(cy - ch)}" width="${f(cw)}" height="${f(ch)}" fill="#8d4933"/><g clip-path="url(#${id}b)">${briques}</g><path d="M${f(cx - cw * 0.31)} ${f(S)}v${f(-ch * 0.46)}q${f(cw * 0.31)} ${f(-ch * 0.2)} ${f(cw * 0.62)} 0V${f(S)}Z" fill="#2b1416"/>${halo(id + 'f', cx, S - 60, 230 * e, '#ff9a3d', 0.75)}<g class="flamme"><path d="M${f(cx - 58)} ${f(S - 12)}q-22-58 14-92q2 30 22 34q-10-50 26-84q0 44 26 60q10-14 8-30q40 58 8 112Z" fill="#ff7a2b"/><path d="M${f(cx - 30)} ${f(S - 12)}q-10-36 12-54q4 20 14 20q-2-26 14-42q2 30 18 42q12 18 0 34Z" fill="#ffd45e"/></g><rect x="${f(cx - 74)}" y="${f(S - 20)}" width="148" height="18" rx="9" fill="#6b4428"/><rect x="${f(cx - cw / 2 - 30)}" y="${f(cy - ch - 26)}" width="${f(cw + 60)}" height="32" rx="6" fill="#fff0d6"/>${[-0.36, -0.12, 0.12, 0.36].map((k, i) => `<path d="M${f(cx + k * cw - 15)} ${f(cy - ch + 8)}h30v46q18 4 16 20q-2 12-18 12h-14q-14 0-14-16Z" fill="${['#2f8f5b', '#e2394d', '#2f8f5b', '#e2394d'][i]}"/><rect x="${f(cx + k * cw - 19)}" y="${f(cy - ch + 4)}" width="38" height="15" rx="6" fill="#fffaf0"/>`).join('')}`;
  const cadre = W > H ? fenetre(W * 0.4, 130, 230, 250, id + 'w') : fenetre(W * 0.4, 150, 190, 210, id + 'w');
  const tapis = `<ellipse cx="${W / 2}" cy="${f(H - H * 0.1)}" rx="${f(W * 0.46)}" ry="${f(H * 0.105)}" fill="#fff0d6"/><ellipse cx="${W / 2}" cy="${f(H - H * 0.1)}" rx="${f(W * 0.435)}" ry="${f(H * 0.092)}" fill="#2a6b56"/><ellipse cx="${W / 2}" cy="${f(H - H * 0.1)}" rx="${f(W * 0.38)}" ry="${f(H * 0.074)}" fill="none" stroke="#ffd45e" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round"/>`;
  const xs = W * 0.13, hs = Math.min(H * 0.62, 640);
  return `${mur}${halo(id + 'h', W / 2, H * 0.3, W * 0.5, '#ffd28a', 0.35)}${cadre}${chem}${parquet(W, H, S, '#a5663c', '#b17145', '#8a5230')}${tapis}${sapin(xs, S + 46, hs)}${paquet(xs - 130, S + 74, 78, 62, '#e2394d', '#ffd45e')}${paquet(xs + 40, S + 80, 92, 52, '#4f8fc0', '#fffaf0')}${guirlande(W)}`;
}

function atelier(W, H, id) {
  const S = H * SOL, r = alea(11);
  let mur = `<rect width="${W}" height="${f(S)}" fill="#8a5a38"/>`;
  for (let x = 0, i = 0; x < W; x += 84, i++) mur += `<rect x="${x}" width="80" height="${f(S)}" fill="${i % 3 ? '#96643f' : '#a06d46'}"/><path d="M${x + 24} 0q14 ${f(S / 2)} 0 ${f(S)}" fill="none" stroke="#85552f" stroke-width="3"/>`;
  mur += `<path d="M0 60H${W}" stroke="#5e3a22" stroke-width="42"/><path d="M0 ${f(S - 8)}H${W}" stroke="#5e3a22" stroke-width="18"/>`;
  const jouets = [
    (x, y) => `<rect x="${x - 26}" y="${y - 30}" width="52" height="22" rx="5" fill="#e2394d"/><rect x="${x - 4}" y="${y - 50}" width="26" height="22" rx="4" fill="#4f8fc0"/><circle cx="${x - 14}" cy="${y - 8}" r="8" fill="#ffd45e"/><circle cx="${x + 14}" cy="${y - 8}" r="8" fill="#ffd45e"/>`,
    (x, y) => `<circle cx="${x}" cy="${y - 20}" r="19" fill="#c98a52"/><circle cx="${x}" cy="${y - 48}" r="15" fill="#c98a52"/><circle cx="${x - 12}" cy="${y - 60}" r="6" fill="#c98a52"/><circle cx="${x + 12}" cy="${y - 60}" r="6" fill="#c98a52"/><circle cx="${x - 5}" cy="${y - 50}" r="2.4" fill="${T}"/><circle cx="${x + 5}" cy="${y - 50}" r="2.4" fill="${T}"/><circle cx="${x}" cy="${y - 19}" r="10" fill="#edcf9f"/>`,
    (x, y) => paquet(x - 27, y, 54, 46, '#2f8f5b', '#ffd45e'),
    (x, y) => `<circle cx="${x}" cy="${y - 24}" r="24" fill="#fffaf0"/><path d="M${x - 24} ${y - 24}a24 24 0 0 1 48 0Z" fill="#4f8fc0"/><rect x="${x - 24}" y="${y - 29}" width="48" height="9" fill="#ffd45e"/>`,
    (x, y) => `<path d="M${x - 22} ${y}l6-58h32l6 58Z" fill="#e2394d"/><rect x="${x - 20}" y="${y - 66}" width="40" height="12" rx="3" fill="#ffd45e"/><path d="M${x - 19} ${y - 40}l38 26M${x + 19} ${y - 40}l-38 26" stroke="#fffaf0" stroke-width="4"/>`,
    (x, y) => paquet(x - 34, y, 68, 34, '#a05fb0', '#fffaf0'),
  ];
  const etagere = (x0, w, y, dec) => {
    let s = `<rect x="${f(x0)}" y="${f(y)}" width="${f(w)}" height="16" rx="4" fill="#5e3a22"/>`;
    const n = Math.floor(w / 84);
    for (let i = 0; i < n; i++) s += jouets[(i + dec) % jouets.length](Math.round(x0 + (w / n) * (i + 0.5)), Math.round(y));
    return s;
  };
  const large = W > H;
  const l = large ? W * 0.28 : W * 0.3;
  const et = [250, 372, 494].map((y, i) => etagere(W * 0.03, l, y * (H / 1000), i) + etagere(W * 0.97 - l, l, y * (H / 1000), i + 3)).join('');
  const w = large ? 300 : 230;
  const bas = Array.from({ length: large ? 9 : 6 }, (_, i) => { const x = (W / (large ? 9 : 6)) * (i + 0.1), h = 50 + r() * 60; return paquet(x, S + 26, Math.round(70 + r() * 46), Math.round(h), ['#e2394d', '#4f8fc0', '#2f8f5b', '#e9c46a'][i % 4], i % 4 === 3 ? '#e2394d' : '#fffaf0'); }).join('');
  return `${mur}${et}${halo(id + 'h', W / 2, H * 0.32, W * 0.5, '#ffd28a', 0.45)}${fenetre(W / 2 - w / 2, H * 0.15, w, Math.round(H * 0.25), id + 'w')}${parquet(W, H, S, '#7b4e31', '#855738', '#633c24')}${bas}${guirlande(W, 40)}`;
}

function foret(W, H, id) {
  const S = H * SOL, r = alea(23), lune = W > H ? 0.64 : 0.86;
  const loin = (n, y, h, cols, neige) => Array.from({ length: n }, (_, i) => sapin(((i + 0.2 + r() * 0.6) * W) / n, y + r() * 26, h * (0.75 + r() * 0.5), { deco: false, neige, col: cols })).join('');
  const etoiles = Array.from({ length: 70 }, (_, i) => `<circle class="${i % 4 ? '' : 'lum l' + (i % 3)}" cx="${f(r() * W)}" cy="${f(r() * S * 0.62)}" r="${f(1 + r() * 2.2)}" fill="#fff"/>`).join('');
  return `<defs>${degrade(id + 'c', [[0, '#0f1f4a'], [0.6, '#31538c'], [1, '#8fb0d4']])}${degrade(id + 'n', [[0, '#d3e3f3'], [1, '#ffffff']])}</defs><rect width="${W}" height="${H}" fill="url(#${id}c)"/>${etoiles}${halo(id + 'l', W * lune, H * 0.17, 190, '#fff3cf', 0.55)}<circle cx="${f(W * lune)}" cy="${f(H * 0.17)}" r="62" fill="#fff6dc"/><g fill="#1b2650" transform="translate(${f(W * lune - 118)} ${f(H * 0.17 - 12)}) scale(1.05)"><path d="M150 14q34 8 44-10q6 22-14 30h-44q-16-6-10-28q8 10 24 8Z"/><path d="M20 12h26l6-14l6 2l-4 16l-6 8l4 14h-4l-6-12h-18l-6 12h-4l4-16ZM78 12h26l6-14l6 2l-4 16l-6 8l4 14h-4l-6-12h-18l-6 12h-4l4-16Z"/><path d="M50 10q40 8 90 8" fill="none" stroke="#1b2650" stroke-width="2"/><circle cx="152" cy="2" r="9"/></g><path d="M0 ${f(S - 90)}Q${f(W * 0.25)} ${f(S - 190)} ${f(W * 0.5)} ${f(S - 100)}T${W} ${f(S - 130)}V${H}H0Z" fill="#a9c4e0"/>${loin(13, S - 40, 230, ['#4f7892', '#59839c', '#648fa7'], true)}${loin(8, S + 4, 350, ['#255a55', '#2d6a61', '#377a6d'], true)}<path d="M0 ${f(S + 6)}Q${f(W * 0.3)} ${f(S - 34)} ${f(W * 0.6)} ${f(S + 2)}T${W} ${f(S - 14)}V${H}H0Z" fill="url(#${id}n)"/>${sapin(W * 0.07, S + 60, Math.min(H * 0.64, 660), { neige: true })}${sapin(W * 0.95, S + 46, Math.min(H * 0.55, 560), { neige: true })}<path d="M${f(W * 0.1)} ${f(H * 0.83)}q${f(W * 0.2)}-26 ${f(W * 0.4)} 0M${f(W * 0.56)} ${f(H * 0.91)}q${f(W * 0.18)}-22 ${f(W * 0.36)} 0" fill="none" stroke="#c5d9ec" stroke-width="7" stroke-linecap="round"/>${flocons(W, H * 0.97, 90)}${guirlande(W, 18, false)}`;
}

export const DECORS = [
  { id: 'salon', nom: 'Le salon', dessin: salon },
  { id: 'atelier', nom: 'L’atelier du Père Noël', dessin: atelier },
  { id: 'foret', nom: 'La forêt enneigée', dessin: foret },
];

/** Photo de salle : jamais modifiée, le sapin, la guirlande et la neige passent par-dessus. */
export function decorPhoto(fond, W, H, id) {
  const { src, largeur: l, hauteur: h, sol = 0.66 } = fond;
  // assez grande pour couvrir le cadre une fois sa ligne de sol alignée sur la nôtre
  const e = Math.max(W / l, (H * SOL) / (h * sol), (H * (1 - SOL)) / (h * (1 - sol)));
  return `<clipPath id="${id}p"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id}p)"><image href="${src}" x="${f((W - l * e) / 2)}" y="${f(H * SOL - h * sol * e)}" width="${f(l * e)}" height="${f(h * e)}" preserveAspectRatio="none"/></g>${sapin(W * 0.09, H * SOL + 50, H * 0.58)}${flocons(W, H * 0.9, 46)}${guirlande(W)}`;
}
