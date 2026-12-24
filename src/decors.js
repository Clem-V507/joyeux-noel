// Fonds de la photo de famille, au format demandé (W x H).
import { SOL } from './scene.js';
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
/** Décors illustrés livrés avec le site : window.DECORS est rempli par la construction. */
export const decorsLivres = () => window.DECORS || [];

/** Image de fond, agrandie juste assez pour couvrir le cadre avec sa ligne de sol alignée sur la nôtre. */
function image({ src, largeur: l, hauteur: h, sol = 0.66 }, W, H, id, ligne) {
  const e = Math.max(W / l, ligne / (h * sol), (H - ligne) / (h * (1 - sol)));
  return `<clipPath id="${id}p"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id}p)"><image href="${src}" x="${f((W - l * e) / 2)}" y="${f(ligne - h * sol * e)}" width="${f(l * e)}" height="${f(h * e)}" preserveAspectRatio="none"/></g>`;
}

/** `ligne` : hauteur où le mur rejoint le sol. */
export function dessinerDecor(fond, W, H, id, ligne = H * SOL) {
  if (fond.paysage) return image(W > H ? fond.paysage : fond.portrait, W, H, id, ligne) + (fond.neige ? flocons(W, H * 0.97, 80) : '');
  // photo de salle : jamais modifiée, le sapin, la neige et la guirlande passent par-dessus
  return image(fond, W, H, id, ligne) + sapin(W * 0.09, ligne + 50, H * 0.58) + flocons(W, H * 0.9, 46) + guirlande(W);
}

/** Couleurs du haut et du bas du décor : la page les reprend autour de la photo. */
export const teintes = (fond, W, H) => { const { haut, bas } = fond.paysage ? (W > H ? fond.paysage : fond.portrait) : fond; return [haut, bas]; };

/**
 * Voile très progressif dans ces couleurs, derrière le titre et derrière les boutons, pour que le texte reste lisible.
 * Il s'efface entre `titre` et `haut`, puis revient entre `pieds` et `boutons`.
 */
export function voile(fond, W, H, id, { titre, haut, pieds, boutons }) {
  const [cHaut, cBas] = teintes(fond, W, H);
  const doux = (a, b, de, vers) => Array.from({ length: 9 }, (_, i) => [a + ((b - a) * i) / 8, de + (vers - de) * (1 - Math.cos((Math.PI * i) / 8)) / 2]);
  const bande = (n, couleur, points) => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="${f(H)}">${points.map(([y, o]) => `<stop offset="${(y / H).toFixed(4)}" stop-color="${couleur}" stop-opacity="${o.toFixed(3)}"/>`).join('')}</linearGradient><rect x="-2" y="-2" width="${f(W + 4)}" height="${f(H + 4)}" fill="url(#${id}${n})"/>`;
  return bande('h', cHaut, [[0, 0.78], ...doux(titre, haut, 0.74, 0)]) + bande('b', cBas, [...doux(pieds, boutons, 0, 0.86), [H, 1]]);
}
