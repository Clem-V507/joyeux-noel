// Dessin des personnages. Repère : pieds en (0,0), axe y vers le haut négatif.
// Un personnage = un type (costume) + un trait (pose et accessoire) + une silhouette.

export const esc = (t) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const TRAIT = '#3a2028'; // couleur unique des contours
const EP = 4;
const c = (fill, ep = EP) => `fill="${fill}" stroke="${TRAIT}" stroke-width="${ep}" stroke-linejoin="round" stroke-linecap="round"`;
const f1 = (n) => Math.round(n * 10) / 10;
const p = (...n) => n.map(f1).join(' ');

const FOURRURE = '#fffaf0';
const OR = '#f0b840';

const COSTUMES = {
  'pere-noel': { habit: '#c8283a', fonce: '#9d1b2d', jambes: '#c8283a', gant: '#2f6b4f', capuche: FOURRURE, bottes: '#2f2430' },
  'mere-noel': { habit: '#c8283a', fonce: '#9d1b2d', jambes: '#fffaf0', gant: '#fffaf0', capuche: FOURRURE, bottes: '#7c1f30' },
  renne: { habit: '#a86a3d', fonce: '#7d4a29', jambes: '#a86a3d', gant: '#5b3522', capuche: '#a86a3d', bottes: '#5b3522' },
  lutin: { habit: '#2f8f5b', fonce: '#1f6a42', jambes: '#d8394a', gant: '#d8394a', capuche: '#2f8f5b', bottes: '#8f4a26' },
};
// Les traits changent la couleur du costume des lutins, pour bien les distinguer.
const LUTINS = {
  gentil: { habit: '#5aa9d6', fonce: '#367fae', jambes: '#f6c3cf', gant: '#fffaf0', capuche: '#5aa9d6' },
  cuisinier: { habit: '#d8394a', fonce: '#a92435', jambes: '#2f8f5b', gant: '#2f8f5b', capuche: '#d8394a' },
  sauvage: { habit: '#7a5a3a', fonce: '#563d26', jambes: '#4c7a45', gant: '#56402b', capuche: '#3f7a45', bottes: '#56402b' },
  coquet: { habit: '#e0559a', fonce: '#b43676', jambes: '#f8d3e4', gant: '#fffaf0', capuche: '#e0559a', bottes: '#b43676' },
  farceur: { habit: '#f08a2c', fonce: '#c46614', jambes: '#2f8f5b', gant: '#2f8f5b', capuche: '#f08a2c' },
  paresseux: { habit: '#6f7fc4', fonce: '#4f5d9e', jambes: '#8d9bd8', gant: '#fffaf0', capuche: '#6f7fc4', bottes: '#e8dcc4' },
  grognon: { habit: '#6c5b8f', fonce: '#4c3e6b' },
  maladroit: { habit: '#2aa198', fonce: '#1b746d' },
  gourmand: { habit: '#8f5a3a', fonce: '#693d24' },
  caractere: { habit: '#8b2f6b', fonce: '#641d4b' },
};

const etoile = (x, y, r, fill = OR, rot = 0) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const q = i % 2 ? r * 0.48 : r;
    pts.push(`${f1(x + q * Math.cos(a))},${f1(y + q * Math.sin(a))}`);
  }
  return `<polygon points="${pts.join(' ')}" ${c(fill, 3)} transform="rotate(${rot} ${f1(x)} ${f1(y)})"/>`;
};
const coeur = (x, y, s, fill = '#e2394d', ep = 3) =>
  `<path transform="translate(${p(x)} ${p(y)}) scale(${s})" d="M0 9C-5 4-12 0-12-6C-12-13-3-14 0-7C3-14 12-13 12-6C12 0 5 4 0 9Z" ${c(fill, ep / s)}/>`;
const biscuit = (x, y, r, mordu) =>
  `<g transform="translate(${p(x)} ${p(y)})"><path d="${mordu
    ? `M${p(r * 0.35, -r * 0.94)}A${r} ${r} 0 1 0 ${p(r * 0.98, r * 0.2)}Q${p(r * 0.6, r * 0.25, r * 0.62, -r * 0.12)}Q${p(r * 0.2, -r * 0.1, r * 0.35, -r * 0.94)}Z`
    : `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`}" ${c('#dfa35a', 3)}/>${[[-0.45, -0.35], [-0.1, 0.4], [-0.55, 0.3], [0.05, -0.15]]
    .map(([a, b]) => `<circle cx="${f1(a * r)}" cy="${f1(b * r)}" r="${f1(r * 0.13)}" fill="#6b3a22"/>`).join('')}</g>`;
const houx = (x, y, s = 1, rot = 0) =>
  `<g transform="translate(${p(x)} ${p(y)}) rotate(${rot}) scale(${s})"><path d="M0 0Q-8-12-14-8Q-18-18-26-10Q-32-12-36-2Q-28 0-27 7Q-18 4-14 9Q-8 4 0 0Z" ${c('#2c7a4a', 3)}/><path d="M0 0Q8-12 14-8Q18-18 26-10Q32-12 36-2Q28 0 27 7Q18 4 14 9Q8 4 0 0Z" ${c('#36905a', 3)}/><circle cx="-5" cy="0" r="6" ${c('#e2394d', 2.5)}/><circle cx="6" cy="1" r="6" ${c('#e2394d', 2.5)}/><circle cx="0" cy="-8" r="6" ${c('#e2394d', 2.5)}/></g>`;
const grelot = (x, y, r = 8) =>
  `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" ${c(OR, 3)}/><path d="M${p(x - r * 0.5, y + 1)}H${f1(x + r * 0.5)}M${p(x, y + 1)}V${f1(y + r * 0.6)}" stroke="${TRAIT}" stroke-width="2"/>`;

function bras([x0, y0], [cx, cy], [x1, y1], cs, { gant = true, manchette = FOURRURE, ep = 30 } = {}) {
  const d = `M${p(x0, y0)}Q${p(cx, cy, x1, y1)}`;
  const l = Math.hypot(x1 - cx, y1 - cy) || 1;
  const ux = (x1 - cx) / l, uy = (y1 - cy) / l;
  const mx = x1 - ux * 6, my = y1 - uy * 6;
  return `<path d="${d}" fill="none" stroke="${TRAIT}" stroke-width="${ep + 8}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cs.habit}" stroke-width="${ep}" stroke-linecap="round"/>${gant
    ? `<circle cx="${f1(x1 + ux * 12)}" cy="${f1(y1 + uy * 12)}" r="15" ${c(cs.gant)}/><path d="M${p(mx - uy * 15, my + ux * 15)}L${p(mx + uy * 15, my - ux * 15)}" stroke="${TRAIT}" stroke-width="18" stroke-linecap="round"/><path d="M${p(mx - uy * 15, my + ux * 15)}L${p(mx + uy * 15, my - ux * 15)}" stroke="${manchette}" stroke-width="11" stroke-linecap="round"/>`
    : ''}`;
}

/** Visage du personnage dessiné : les initiales du membre. */
function visage(m, id, x, y, rx, ry) {
  const dedans = `<rect x="${f1(x - rx)}" y="${f1(y - ry)}" width="${rx * 2}" height="${ry * 2}" fill="#f7e6c8"/><text x="${f1(x)}" y="${f1(y + ry * 0.24)}" text-anchor="middle" font-family="Berkshire Swash, Georgia, serif" font-size="${f1(ry * 0.72)}" fill="#8d2436">${esc(m.initiales)}</text>`;
  return `<clipPath id="${id}v"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#${id}v)">${dedans}</g><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${rx}" ry="${ry}" fill="none" stroke="${TRAIT}" stroke-width="${EP}"/>`;
}

const bois = (cy, s) =>
  [-1, 1].map((k) => {
    const d = `M${p(k * 26, cy - 64)}Q${p(k * 34, cy - 100, k * 58, cy - 84 - 52 * s)}M${p(k * 33, cy - 96)}Q${p(k * 52, cy - 98, k * 70, cy - 112)}M${p(k * 42, cy - 112)}Q${p(k * 26, cy - 124, k * 26, cy - 100 - 42 * s)}`;
    return `<path d="${d}" fill="none" stroke="${TRAIT}" stroke-width="19" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e3c08a" stroke-width="11" stroke-linecap="round"/>`;
  }).join('');

const chausson = (k, x, cs, type) => {
  if (type === 'lutin')
    return `<path d="M${p(x - k * 17, -26)}L${p(x + k * 15, -26)}Q${p(x + k * 26, -20, x + k * 42, -20)}Q${p(x + k * 58, -24, x + k * 52, -36)}Q${p(x + k * 68, -22, x + k * 52, -4)}Q${p(x + k * 46, 0, x + k * 20, 0)}L${p(x - k * 17, 0)}Z" ${c(cs.bottes)}/>${grelot(x + k * 52, -38, 7)}`;
  if (type === 'renne')
    return `<path d="M${p(x - 21, -34)}H${f1(x + 21)}L${p(x + 26, 0)}H${f1(x + 4)}L${p(x, -12)}L${p(x - 4, 0)}H${f1(x - 26)}Z" ${c(cs.bottes)}/>`;
  return `<path d="M${p(x - k * 20, -52)}H${f1(x + k * 19)}L${p(x + k * 20, -24)}Q${p(x + k * 44, -22, x + k * 42, 0)}H${f1(x - k * 20)}Z" ${c(cs.bottes)}/><rect x="${f1(x - 25)}" y="-64" width="50" height="17" rx="8" ${c(FOURRURE)}/>`;
};

const ESPECES = {
  'pere-noel': 'pere-noel', 'mere-noel': 'mere-noel', renne: 'renne', lutin: 'lutin', chat: 'chat',
};

/** Personnage humain costumé. */
function humain(m, id) {
  const type = ESPECES[m.type] || 'lutin';
  const tr = m.trait;
  const cs = { ...COSTUMES[type], ...(type === 'lutin' ? LUTINS[tr] : {}) };
  const { l = 1, ventre = 0, formes = 0, muscle = 0 } = m.silhouette;
  const H = m.hauteur;
  const cy = -(H - 78); // centre de la tête
  const S = cy + 66; // épaules
  const B = S * 0.4; // bas du vêtement
  const sh = 47 * l + 8 * muscle;
  const taille = 47 * l + ventre * 13 - (formes ? 3 : 0);
  const ourlet = 58 * l + ventre * 7 + formes * 6;
  const robe = type === 'mere-noel';
  const bas = robe ? -46 : B;
  const evase = robe ? ourlet + 20 : ourlet;
  const my = S + (B - S) * 0.62;
  const cote = (k) => `C${p(k * (sh + 6), S + 30, k * (taille + ventre * 9), my - 30, k * (taille + ventre * 6), my)}C${p(k * (taille + ventre * 8), my + 22, k * evase, bas - 24, k * evase, bas)}`;
  const contour = `M${p(-sh * 0.7, S - 8)}Q${p(-sh, S - 6, -sh, S + 8)}${cote(-1)}Q${p(0, bas + 14, evase, bas)}`;
  // côté droit remonté : même courbe en sens inverse
  const retour = `C${p(evase, bas - 24, taille + ventre * 8, my + 22, taille + ventre * 9, my)}C${p(taille + ventre * 13, my - 30, sh + 6, S + 30, sh, S + 8)}Q${p(sh, S - 6, sh * 0.7, S - 8)}Z`;
  const torse = contour + retour;
  let derriere = '', corps = '', tete = '', avant = '';

  // --- jambes
  const jx = 25 * l;
  const jambes = [-1, 1].map((k) => {
    const d = `M${p(k * jx, Math.min(B, bas) - 6)}L${p(k * (jx + 2), -20)}`;
    const lg = 26 * Math.min(l, 1.12);
    const raies = type === 'lutin' && tr !== 'paresseux' && tr !== 'sauvage'
      ? `<path d="${d}" fill="none" stroke="${FOURRURE}" stroke-width="${lg}" stroke-dasharray="10 13"/>` : '';
    return `<path d="${d}" stroke="${TRAIT}" stroke-width="${lg + 8}" stroke-linecap="round"/><path d="${d}" stroke="${cs.jambes}" stroke-width="${lg}" stroke-linecap="round"/>${raies}${chausson(k, k * (jx + 2), cs, type)}`;
  }).join('');

  // --- vêtement
  const ombre = `<path d="M${p(evase * 0.45, S - 20)}Q${p(evase * 0.15, my, evase * 0.5, bas + 20)}H${f1(evase + 40)}V${f1(S - 20)}Z" fill="#2a0f22" opacity=".14"/>`;
  let details = '';
  const ceinture = (col = '#3c2a30') => {
    const y = my + 10, w = taille + ventre * 10 + 10;
    return `<path d="M${p(-w, y - 8)}Q${p(0, y + 6 + ventre * 5, w, y - 8)}V${f1(y + 9)}Q${p(0, y + 25 + ventre * 5, -w, y + 9)}Z" ${c(col)}/><rect x="-15" y="${f1(y - 6 + ventre * 3)}" width="30" height="25" rx="5" ${c(OR)}/><rect x="-7" y="${f1(y + 1 + ventre * 3)}" width="14" height="11" rx="2" fill="${col}" stroke="${TRAIT}" stroke-width="2.5"/>`;
  };
  const ourletFourrure = `<path d="M${p(-evase - 6, bas - 6)}Q${p(0, bas + 8, evase + 6, bas - 6)}" fill="none" stroke="${TRAIT}" stroke-width="28" stroke-linecap="round"/><path d="M${p(-evase - 6, bas - 6)}Q${p(0, bas + 8, evase + 6, bas - 6)}" fill="none" stroke="${FOURRURE}" stroke-width="20" stroke-linecap="round"/>`;
  let ourletDessus = '';
  if (type === 'pere-noel') {
    details = `<path d="M-10 ${f1(S - 10)}H10V${f1(bas + 10)}H-10Z" ${c(FOURRURE)}/>${ceinture()}`;
    ourletDessus = ourletFourrure;
  } else if (robe) {
    details = `<path d="M${p(-sh * 0.62, S + 34)}H${f1(sh * 0.62)}L${p(taille * 0.75, my + 4)}Q${p(evase * 0.8, bas - 40, evase * 0.62, bas - 20)}Q${p(0, bas, -evase * 0.62, bas - 20)}Q${p(-evase * 0.8, bas - 40, -taille * 0.75, my + 4)}Z" ${c(FOURRURE)}/><path d="M${p(-taille - 14, my + 2)}Q${p(0, my + 16, taille + 14, my + 2)}" fill="none" stroke="${TRAIT}" stroke-width="16"/><path d="M${p(-taille - 14, my + 2)}Q${p(0, my + 16, taille + 14, my + 2)}" fill="none" stroke="#2f8f5b" stroke-width="9"/>${houx(0, my + 42, 0.75)}`;
    ourletDessus = ourletFourrure;
  } else if (type === 'renne') {
    details = `<ellipse cx="0" cy="${f1(my - 4)}" rx="${f1(taille * 0.68 + ventre * 5)}" ry="${f1((B - S) * 0.42)}" fill="#e9cfa2" stroke="${TRAIT}" stroke-width="3"/>`;
  } else {
    // ourlet en pointes
    const n = 6, pts = [];
    for (let i = 0; i <= n; i++) {
      const x = -evase - 4 + ((2 * evase + 8) * i) / n;
      pts.push(`L${p(x, bas - 12)}`);
      if (i < n) pts.push(`L${p(x + (evase + 4) / n, bas + 20)}`);
    }
    ourletDessus = `<path d="M${p(-evase + 4, bas - 26)}${pts.join('')}L${p(evase - 4, bas - 26)}Q${p(0, bas - 12, -evase + 4, bas - 26)}Z" ${c(cs.fonce)}/>`;
    if (tr === 'paresseux') {
      ourletDessus = '';
      details = [0, 1, 2].map((i) => `<circle cx="0" cy="${f1(S + 62 + i * 34)}" r="6" ${c(FOURRURE, 3)}/>`).join('') +
        [-1, 1].map((k) => [0, 1, 2, 3].map((i) => etoile(k * (i % 2 ? 32 : 20) * l, S + 48 + i * 27, 7, '#f7dd8a')).join('')).join('');
    } else if (tr === 'coquet') {
      const s = [];
      for (let y = S + 34, i = 0; y < bas - 26; y += 15, i++)
        for (let x = -72 + (i % 2) * 12; x <= 72; x += 24) s.push(`<path class="${(x + i) % 5 === 0 ? 'lum' : ''}" d="M${p(x, y - 6)}L${p(x + 4, y)}L${p(x, y + 6)}L${p(x - 4, y)}Z" fill="${i % 3 === 1 ? '#ffe9a8' : '#ffd0e6'}"/>`);
      details = `<g clip-path="url(#${id}t)">${s.join('')}</g>` + ceinture('#7c2453');
    } else if (tr === 'cuisinier') {
      details = `<path d="M${p(-sh * 0.6, S + 28)}H${f1(sh * 0.6)}L${p(taille * 0.9, my)}L${p(evase * 0.72, bas - 14)}Q${p(0, bas + 2, -evase * 0.72, bas - 14)}L${p(-taille * 0.9, my)}Z" ${c(FOURRURE)}/>`;
    } else if (tr === 'gentil') {
      details = `${ceinture('#fffaf0')}${coeur(-22 * l, S + 62, 1.3)}`;
    } else if (tr === 'farceur') {
      details = `<g clip-path="url(#${id}t)">${[0, 1, 2, 3, 4].map((i) => `<path d="M-120 ${f1(S + 42 + i * 34)}H120" stroke="#ffe0a3" stroke-width="11"/>`).join('')}</g>${ceinture()}`;
    } else details = ceinture();
  }
  corps = `<clipPath id="${id}t"><path d="${torse}"/></clipPath><path d="${torse}" ${c(cs.habit)}/>${details}<g clip-path="url(#${id}t)">${ombre}</g>${ourletDessus}`;

  // --- cou : écharpe ou col
  const col = {
    renne: () => tr === 'caractere'
      ? `<path d="M-60 ${f1(S - 6)}Q0 ${f1(S + 34)} 60 ${f1(S - 6)}L54 ${f1(S + 20)}Q0 ${f1(S + 58)}-54 ${f1(S + 20)}Z" ${c(FOURRURE)}/>${[-32, -10, 12, 34].map((x) => `<path d="M${p(x, S + 24 - Math.abs(x) * 0.25)}v9" stroke="${TRAIT}" stroke-width="5" stroke-linecap="round"/>`).join('')}`
      : `<path d="M26 ${f1(S + 10)}L52 ${f1(S + 96)}L22 ${f1(S + 102)}L4 ${f1(S + 16)}Z" ${c('#c8283a')}/><path d="M${p(44, S + 74)}l-30 5" stroke="${FOURRURE}" stroke-width="7"/><path d="M-56 ${f1(S - 14)}Q0 ${f1(S + 24)} 56 ${f1(S - 14)}L54 ${f1(S + 14)}Q0 ${f1(S + 48)}-54 ${f1(S + 14)}Z" ${c('#c8283a')}/>${tr === 'gourmand' ? [[-34, 14], [-20, 24], [-6, 20], [10, 28], [26, 18], [30, 52], [38, 64], [-26, 9]].map(([x, y], i) => `<circle cx="${x}" cy="${f1(S + y)}" r="${i % 2 ? 3 : 4}" fill="#f0c27a" stroke="#6b3a22" stroke-width="1.5"/>`).join('') : ''}`,
    lutin: () => {
      const n = 5, w = 58, pts = [];
      for (let i = 0; i < n; i++) {
        const x = -w + (2 * w * i) / n, d = Math.cos(((i + 0.5) / n - 0.5) * Math.PI) * 18;
        pts.push(`L${p(x + w / n, S + 24 + d)}L${p(x + (2 * w) / n, S + 2 + (i < n - 1 ? 8 : -6))}`);
      }
      const teinte = tr === 'gentil' || tr === 'coquet' ? FOURRURE : cs.jambes === cs.habit ? OR : cs.jambes;
      return `<path d="M${p(-w, S - 8)}${pts.join('')}Q0 ${f1(S + 10)} ${p(-w, S - 8)}Z" ${c(tr === 'paresseux' ? FOURRURE : teinte)}/>`;
    },
  }[type]?.() ?? '';

  // --- tête
  const capuche = `<ellipse cx="0" cy="${f1(cy)}" rx="69" ry="77" ${c(cs.capuche)}/>`;
  const trou = visage(m, id, 0, cy + 3, 53, 62);
  let oreilles = '', chapeau = '';
  if (type === 'lutin')
    oreilles = [-1, 1].map((k) => `<path d="M${p(k * 58, cy - 14)}Q${p(k * 92, cy - 38, k * 106, cy - 30)}Q${p(k * 98, cy + 12, k * 60, cy + 24)}Z" ${c(cs.capuche)}/><path d="M${p(k * 70, cy - 4)}Q${p(k * 86, cy - 18, k * 95, cy - 18)}" fill="none" stroke="${cs.fonce}" stroke-width="5" stroke-linecap="round"/>`).join('');
  if (type === 'renne') {
    oreilles = bois(cy, tr === 'caractere' ? 1.25 : 1) + [-1, 1].map((k) => `<path d="M${p(k * 54, cy - 36)}Q${p(k * 78, cy - 66, k * 102, cy - 46)}Q${p(k * 92, cy - 16, k * 60, cy - 14)}Z" ${c(cs.habit)}/><path d="M${p(k * 66, cy - 32)}Q${p(k * 80, cy - 46, k * 90, cy - 40)}Q${p(k * 82, cy - 26, k * 66, cy - 25)}Z" fill="#e9cfa2"/>`).join('');
    if (tr === 'caractere')
      chapeau = `<path d="M-42 ${f1(cy - 56)}L-50 ${f1(cy - 100)}L-24 ${f1(cy - 82)}L0 ${f1(cy - 114)}L24 ${f1(cy - 82)}L50 ${f1(cy - 100)}L42 ${f1(cy - 56)}Q0 ${f1(cy - 74)}-42 ${f1(cy - 56)}Z" ${c(OR)}/>${[[-50, -102], [0, -116], [50, -102]].map(([x, y]) => `<circle cx="${x}" cy="${f1(cy + y)}" r="7" ${c('#e2394d', 3)}/>`).join('')}<circle class="lum" cx="0" cy="${f1(cy - 84)}" r="7" ${c('#7fd0e8', 3)}/>`;
    else chapeau = `<path d="M-20 ${f1(cy - 70)}Q-8 ${f1(cy - 92)} 0 ${f1(cy - 74)}Q8 ${f1(cy - 94)} 18 ${f1(cy - 70)}Q0 ${f1(cy - 62)}-20 ${f1(cy - 70)}Z" ${c(cs.fonce, 3)}/>`;
  }
  const bord = (col2 = FOURRURE) => `<path d="M-64 ${f1(cy - 46)}Q0 ${f1(cy - 84)} 64 ${f1(cy - 46)}" fill="none" stroke="${TRAIT}" stroke-width="31" stroke-linecap="round"/><path d="M-64 ${f1(cy - 46)}Q0 ${f1(cy - 84)} 64 ${f1(cy - 46)}" fill="none" stroke="${col2}" stroke-width="23" stroke-linecap="round"/>`;
  const bonnet = (col2, bout, k = 1) => `<path d="M${p(-k * 60, cy - 54)}Q${p(-k * 40, cy - 138, k * 22, cy - 150)}Q${p(k * 84, cy - 146, k * 88, cy - 88)}Q${p(k * 66, cy - 112, k * 46, cy - 100)}Q${p(k * 58, cy - 78, k * 60, cy - 54)}Z" ${c(col2)}/><path d="M${p(k * 46, cy - 100)}Q${p(k * 34, cy - 112, k * 14, cy - 112)}" fill="none" stroke="${TRAIT}" stroke-width="3" stroke-linecap="round"/>${bout(k * 88, cy - 78)}`;
  const pompon = (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" ${c(FOURRURE)}/>`;
  if (type === 'pere-noel') {
    chapeau = bonnet(cs.habit, pompon) + bord();
    if (tr === 'grognon') chapeau += [-1, 1].map((k) => `<path d="M${p(k * 9, cy - 46)}L${p(k * 42, cy - 63)}" stroke="${TRAIT}" stroke-width="16" stroke-linecap="round"/><path d="M${p(k * 9, cy - 46)}L${p(k * 42, cy - 63)}" stroke="#cfc6bd" stroke-width="9" stroke-linecap="round"/>`).join('');
  } else if (type === 'mere-noel') {
    const b = [];
    for (let i = 0; i <= 8; i++) { const a = Math.PI + (Math.PI * i) / 8; b.push(`<circle cx="${f1(70 * Math.cos(a))}" cy="${f1(cy - 28 + 50 * Math.sin(a))}" r="14" ${c(FOURRURE, 3)}/>`); }
    chapeau = `<path d="M-66 ${f1(cy - 40)}Q-78 ${f1(cy - 128)} 0 ${f1(cy - 132)}Q78 ${f1(cy - 128)} 66 ${f1(cy - 40)}Q0 ${f1(cy - 96)}-66 ${f1(cy - 40)}Z" ${c(cs.habit)}/>${b.join('')}${houx(38, cy - 88, 0.8, 18)}`;
  } else if (type === 'lutin') {
    if (tr === 'cuisinier')
      chapeau = `<path d="M-50 ${f1(cy - 62)}Q-96 ${f1(cy - 104)}-52 ${f1(cy - 130)}Q-34 ${f1(cy - 164)} 2 ${f1(cy - 148)}Q42 ${f1(cy - 166)} 56 ${f1(cy - 128)}Q94 ${f1(cy - 100)} 50 ${f1(cy - 62)}Z" ${c('#ffffff')}/><path d="M-20 ${f1(cy - 92)}Q-26 ${f1(cy - 116)}-20 ${f1(cy - 128)}M18 ${f1(cy - 92)}Q24 ${f1(cy - 112)} 20 ${f1(cy - 126)}" fill="none" stroke="#cbbfc0" stroke-width="4" stroke-linecap="round"/>${bord('#ffffff')}`;
    else if (tr === 'sauvage')
      chapeau = `<path d="M-60 ${f1(cy - 48)}Q-34 ${f1(cy - 120)} 14 ${f1(cy - 156)}Q40 ${f1(cy - 118)} 60 ${f1(cy - 48)}Z" ${c('#3f7a45')}/><path d="M10 ${f1(cy - 146)}Q4 ${f1(cy - 104)}-8 ${f1(cy - 70)}M4 ${f1(cy - 112)}L22 ${f1(cy - 100)}M0 ${f1(cy - 98)}L-20 ${f1(cy - 92)}" fill="none" stroke="#28552f" stroke-width="4" stroke-linecap="round"/>${houx(-40, cy - 60, 0.85, -26)}${houx(40, cy - 60, 0.85, 26)}${houx(0, cy - 72, 0.95)}`;
    else if (tr === 'paresseux')
      chapeau = `<path d="M-60 ${f1(cy - 54)}Q-34 ${f1(cy - 134)} 34 ${f1(cy - 122)}Q92 ${f1(cy - 104)} 94 ${f1(cy - 6)}Q74 ${f1(cy - 62)} 60 ${f1(cy - 54)}Z" ${c(cs.habit)}/>${[[-18, -92], [22, -100], [58, -84]].map(([x, y]) => etoile(x, cy + y, 8, '#f7dd8a')).join('')}${pompon(94, cy + 6)}${bord()}`;
    else {
      const k = tr === 'farceur' ? -1 : 1;
      chapeau = bonnet(tr === 'farceur' ? '#2f8f5b' : cs.habit, (x, y) => grelot(x, y, 13), k) + bord(tr === 'farceur' ? '#ffe0a3' : FOURRURE);
      if (tr === 'coquet') chapeau += `<g transform="translate(-46 ${f1(cy - 62)}) rotate(-18)"><path d="M0 0L-26-18V18ZM0 0L26-18V18Z" ${c('#ffe9a8')}/><circle r="8" ${c(OR, 3)}/></g>`;
      if (tr === 'gentil') chapeau += coeur(0, cy - 66, 1.05);
    }
  }
  let barbe = '';
  if (type === 'pere-noel')
    barbe = `<path d="M-66 ${f1(cy + 4)}Q-84 ${f1(cy + 60)}-52 ${f1(cy + 86)}Q-46 ${f1(cy + 116)}-20 ${f1(cy + 114)}Q0 ${f1(cy + 140)} 20 ${f1(cy + 114)}Q46 ${f1(cy + 116)} 52 ${f1(cy + 86)}Q84 ${f1(cy + 60)} 66 ${f1(cy + 4)}Q62 ${f1(cy + 72)} 0 ${f1(cy + 74)}Q-62 ${f1(cy + 72)}-66 ${f1(cy + 4)}Z" ${c(FOURRURE)}/><path d="M-26 ${f1(cy + 88)}Q-18 ${f1(cy + 100)}-22 ${f1(cy + 106)}M4 ${f1(cy + 92)}Q8 ${f1(cy + 106)} 2 ${f1(cy + 120)}M34 ${f1(cy + 84)}Q34 ${f1(cy + 96)} 28 ${f1(cy + 102)}" fill="none" stroke="#d3c7b8" stroke-width="4" stroke-linecap="round"/>`;
  tete = `<g class="tete">${oreilles}${capuche}${trou}${barbe}${chapeau}</g>`;

  // --- pose et accessoire
  const E = (k) => [k * (sh - 6), S + 16];
  const hanche = (k) => bras(E(k), [k * (sh + 62), S + 74], [k * (taille + 14 + ventre * 8), my + 6], cs, { gant: true });
  const pend = (k) => bras(E(k), [k * (sh + 34), S + 62], [k * (sh + 30 + ventre * 10), S + 116], cs);
  const X = sh + 44;
  const poses = {
    grognon: () => { const y = S + 84, w = taille + ventre * 11; return bras(E(1), [w + 34, y + 12], [-w * 0.42, y + 6], cs, { ep: 32 }) + bras(E(-1), [-w - 34, y + 14], [w * 0.5, y - 6], cs, { ep: 32 }); },
    maladroit: () => pend(-1).replace(/^/, '') + bras(E(1), [sh + 50, S + 70], [X + 4, S + 20], cs) +
      `<g class="bascule" style="transform-origin:${f1(X + 8)}px ${f1(S + 8)}px"><g transform="translate(${f1(X + 8)} ${f1(S + 2)}) rotate(24)"><ellipse rx="62" ry="13" ${c('#d9dde2')}/><ellipse cy="-3" rx="48" ry="7" fill="#f3f5f7"/>${biscuit(-26, -14, 15)}${biscuit(4, -16, 16)}</g></g><g class="chute">${biscuit(X + 62, S + 62, 15)}${biscuit(X + 36, S + 104, 13)}${biscuit(X + 70, S + 140, 14)}</g>`,
    caractere: () => { const hx = X + 2, hy = S + 70; const canne = `M${p(hx, -4)}V${f1(S - 36)}`; return hanche(-1) + `<path d="${canne}" stroke="${TRAIT}" stroke-width="18" stroke-linecap="round"/><path d="${canne}" stroke="${FOURRURE}" stroke-width="10" stroke-linecap="round"/><path d="${canne}" stroke="#d8394a" stroke-width="10" stroke-dasharray="14 14"/>${etoile(hx, S - 56, 27)}` + bras(E(1), [sh + 44, S + 84], [hx - 10, hy], cs); },
    gourmand: () => bras(E(-1), [-sh - 56, S + 70], [-taille * 0.45 - ventre * 5, my + 2], cs) + bras(E(1), [sh + 60, S + 74], [sh + 26, S + 22], cs) + biscuit(sh + 26, S - 14, 32, true),
    gentil: () => { const y = S + 92; return `<g><rect x="-30" y="${f1(y - 30)}" width="60" height="44" rx="4" ${c('#fff6e2')}/><path d="M-30 ${f1(y - 28)}L0 ${f1(y - 4)}L30 ${f1(y - 28)}" fill="none" stroke="${TRAIT}" stroke-width="3"/>${coeur(0, y - 5, 0.95)}</g>` + bras(E(-1), [-sh - 40, S + 80], [-42, y + 2], cs) + bras(E(1), [sh + 40, S + 80], [42, y + 2], cs); },
    cuisinier: () => { const y = S + 92; return `<g class="vapeur" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".85"><path d="M-22 ${f1(y - 38)}q-10-12 0-22"/><path d="M22 ${f1(y - 38)}q10-12 0-22"/></g><path d="M-52 ${f1(y - 22)}H52L46 ${f1(y + 30)}Q0 ${f1(y + 46)}-46 ${f1(y + 30)}Z" ${c('#8a94a3')}/><ellipse cx="0" cy="${f1(y - 22)}" rx="54" ry="12" ${c('#b9c1cc')}/><ellipse cx="0" cy="${f1(y - 22)}" rx="42" ry="7" fill="#8a3f22"/><path d="M14 ${f1(y - 22)}L34 ${f1(y - 58)}" stroke="${TRAIT}" stroke-width="11" stroke-linecap="round"/><path d="M14 ${f1(y - 22)}L34 ${f1(y - 58)}" stroke="#d9a464" stroke-width="5" stroke-linecap="round"/>` + bras(E(-1), [-sh - 46, S + 70], [-58, y + 2], cs, { ep: 30 + muscle * 4 }) + bras(E(1), [sh + 46, S + 70], [58, y + 2], cs, { ep: 30 + muscle * 4 }); },
    sauvage: () => { const hx = -X, hy = S + 62; const br = `M${p(hx - 4, hy + 34)}Q${p(hx - 10, hy - 30, hx - 2, S - 60)}`; const aig = [0, 1, 2, 3, 4, 5].map((i) => { const y = S - 54 + i * 17, r = 20 + i * 3.4; return `<path d="M${p(hx - 4, y)}L${p(hx - 4 - r, y + 15)}M${p(hx - 4, y)}L${p(hx - 4 + r, y + 15)}"/>`; }).join(''); return `<path d="${br}" fill="none" stroke="${TRAIT}" stroke-width="10" stroke-linecap="round"/><g stroke="${TRAIT}" stroke-width="13" stroke-linecap="round">${aig}</g><g stroke="#4f9a55" stroke-width="7" stroke-linecap="round">${aig}</g>` + bras(E(-1), [-sh - 40, S + 82], [hx + 8, hy], cs, { manchette: '#8fb56a' }) + bras(E(1), [sh + 46, S + 64], [taille * 0.5, my - 14], cs, { manchette: '#8fb56a' }) + `<g transform="translate(${f1(sh + 14)} ${f1(S - 8)})"><path d="M-4 0Q-6-26 14-26Q32-26 32-8L48-2L32 4Q22 14 6 10Z" ${c('#8a6a4c', 3)}/><path d="M-3-2Q-2 12 14 9Q18-4 6-14Q-2-14-3-2Z" fill="#e8622f"/><circle cx="8" cy="-17" r="2.6" fill="${TRAIT}"/><path d="M-1-15L-11-11L-1-9Z" ${c(OR, 2)}/></g>`; },
    coquet: () => hanche(-1) + bras(E(1), [sh + 58, S + 76], [sh + 40, S + 30], cs) + `<g transform="translate(${f1(sh + 44)} ${f1(S + 14)}) rotate(14)"><path d="M0 14V-14" stroke="${TRAIT}" stroke-width="15" stroke-linecap="round"/><path d="M0 14V-14" stroke="${OR}" stroke-width="8" stroke-linecap="round"/><ellipse cy="-42" rx="25" ry="30" ${c(OR)}/><ellipse cy="-42" rx="17" ry="22" ${c('#cfeaf3', 3)}/><path class="lum" d="M-7-36L5-54M0-30L9-44" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
    farceur: () => { const hx = -X + 2; return bras(E(-1), [-sh - 62, S + 80], [hx, S + 26], cs) + `<g class="secoue" style="transform-origin:${f1(hx)}px ${f1(S + 10)}px"><g transform="translate(${f1(hx)} ${f1(S - 14)}) rotate(-150)"><path d="M-15 22H15L12-14H-12Z" ${c('#eef4f7')}/><path d="M-13-14Q0-34 13-14Z" ${c('#aeb8c2')}/><text y="14" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="13" fill="${TRAIT}" transform="rotate(180 0 9)">SEL</text></g></g><g class="chute" fill="#fff" stroke="${TRAIT}" stroke-width="1.4">${[[-22, 26], [-30, 42], [-16, 50], [-34, 66], [-22, 80]].map(([x, y]) => `<rect x="${f1(hx + x)}" y="${f1(S + y - 14)}" width="6" height="6"/>`).join('')}</g>` + bras(E(1), [sh + 50, S + 66], [sh + 34, S + 108], cs) + `<path d="M${p(sh + 30, S + 122)}q10 18-4 34q-10 14 6 28" fill="none" stroke="#c8283a" stroke-width="5"/>${grelot(sh + 30, S + 140, 10)}${grelot(sh + 24, S + 164, 10)}${grelot(sh + 32, S + 188, 10)}`; },
    paresseux: () => { const y = S + 96; return `<g transform="rotate(-12 0 ${f1(y)})"><path d="M-62 ${f1(y - 30)}Q0 ${f1(y - 42)} 62 ${f1(y - 30)}Q54 ${f1(y)} 62 ${f1(y + 34)}Q0 ${f1(y + 44)}-62 ${f1(y + 34)}Q-54 ${f1(y)}-62 ${f1(y - 30)}Z" ${c('#fff6e2')}/><path d="M-50 ${f1(y - 18)}Q0 ${f1(y - 28)} 50 ${f1(y - 18)}M-50 ${f1(y + 22)}Q0 ${f1(y + 32)} 50 ${f1(y + 22)}" fill="none" stroke="#d8394a" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/></g>` + bras(E(-1), [-sh - 44, S + 90], [6, y + 16], cs) + bras(E(1), [sh + 44, S + 78], [10, y - 10], cs) + `<g class="zzz" font-family="Berkshire Swash, Georgia, serif" fill="#fffaf0" stroke="${TRAIT}" stroke-width="5" paint-order="stroke" stroke-linejoin="round"><text x="-104" y="${f1(cy - 52)}" font-size="34">Z</text><text x="-128" y="${f1(cy - 88)}" font-size="26">z</text></g>`; },
  };
  const defaut = () => { const hx = X - 4; const d = `M${p(hx, S + 130)}V${f1(S + 6)}Q${p(hx, S - 24, hx + 24, S - 24)}Q${p(hx + 46, S - 22, hx + 44, S + 6)}`; return pend(-1) + `<path d="${d}" fill="none" stroke="${TRAIT}" stroke-width="20" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${FOURRURE}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d8394a" stroke-width="12" stroke-dasharray="13 13"/>` + bras(E(1), [sh + 40, S + 90], [hx - 10, S + 60], cs); };
  avant = (poses[tr] || defaut)();

  // --- capes
  if (type === 'renne' && tr === 'caractere')
    derriere = `<path d="M${p(-sh, S)}Q${p(-evase - 62, B - 30, -evase - 44, -16)}Q0 14 ${p(evase + 44, -16)}Q${p(evase + 62, B - 30, sh, S)}Z" ${c('#b3223a')}/><path d="M${p(-evase - 44, -18)}Q0 12 ${p(evase + 44, -18)}" fill="none" stroke="${TRAIT}" stroke-width="28" stroke-linecap="round"/><path d="M${p(-evase - 44, -18)}Q0 12 ${p(evase + 44, -18)}" fill="none" stroke="${FOURRURE}" stroke-width="20" stroke-linecap="round"/>`;
  if (type === 'lutin' && tr === 'sauvage') {
    const w = evase + 44, bout = B + 40, feuilles = [];
    for (let r = 5; r >= 0; r--) {
      const t = r / 5, y = S + 22 + t * (bout - S - 62), bord = sh + 14 + (w - sh - 14) * Math.sqrt(t);
      for (const k of [-1, 1]) for (let i = 2; i >= 0; i--) {
        const x = k * (bord - i * 22);
        feuilles.push(`<path d="M${p(x, y)}q${k * 20} 14 ${k * 6} 42q${-k * 24}-12 ${-k * 6}-42Z" ${c((r + i) % 4 === 0 ? '#c97a2e' : (r + i) % 2 ? '#4f9a55' : '#2f7340', 3)}/>`);
      }
    }
    derriere = `<path d="M${p(-sh, S)}Q${p(-w - 16, my - 30, -w, bout)}Q0 ${f1(bout + 26)} ${p(w, bout)}Q${p(w + 16, my - 30, sh, S)}Z" ${c('#28552f')}/>${feuilles.join('')}`;
  }
  return `<ellipse cx="0" cy="-1" rx="${f1(Math.max(evase, 70) + 16)}" ry="13" fill="#1a0b18" opacity=".28"/><g class="souffle">${derriere}${jambes}${corps}${col}${tete}${avant}</g>`;
}

/** Chat-pin : un chat déguisé en sapin décoré. */
function chat(m, id) {
  const H = m.hauteur;
  const l = m.silhouette.l * (H / 220);
  const tr = m.trait;
  const pel = m.pelage || '#8b8f99';
  const cy = -H * 0.6;
  const rx = 47, ry = 42;
  const zin = tr === 'zinzin';
  const etage = (y, h, w, col) => {
    const n = 6, pts = [];
    for (let i = 0; i < n; i++) {
      const x0 = -w + (2 * w * i) / n;
      pts.push(`Q${p(x0 + w / n, y + 15, x0 + (2 * w) / n, y - (i === n - 1 ? 4 : 0))}`);
    }
    return `<path d="M${p(-w * 0.3, y - h)}Q${p(-w * 0.62, y - h * 0.4, -w, y)}${pts.join('')}Q${p(w * 0.62, y - h * 0.4, w * 0.3, y - h)}Z" ${c(col)}/>`;
  };
  const w = 92 * l;
  const guirlande = (y, L, i) => {
    const d = `M${p(-L, y)}Q${p(0, y + 26, L, y - 6)}`;
    const cols = ['#ffd45e', '#ff6b6b', '#7fd0e8', '#ffffff'];
    return `<path d="${d}" fill="none" stroke="${TRAIT}" stroke-width="4"/>${[-0.8, -0.4, 0, 0.4, 0.8].map((t, j) => `<circle class="lum l${(i + j) % 3}" cx="${f1(t * L)}" cy="${f1(y + 12 * (1 - t * t) + 4)}" r="7" ${c(cols[(i + j) % 4], 2.5)}/>`).join('')}`;
  };
  const queue = zin
    ? `M${p(w * 0.6, -26)}Q${p(w + 46, -30, w + 28, -80)}Q${p(w + 14, -112, w + 44, -128)}`
    : `M${p(w * 0.6, -18)}Q${p(w + 60, -8, w + 40, -56)}`;
  const oreilles = [-1, 1].map((k) => `<path d="M${p(k * 14, cy - 40)}L${p(k * 48, cy - 80)}L${p(k * 56, cy - 14)}Z" ${c(pel)}/><path d="M${p(k * 27, cy - 42)}L${p(k * 44, cy - 62)}L${p(k * 47, cy - 30)}Z" fill="#e9a7a7"/>`).join('');
  const pattes = [-1, 1].map((k) => `<ellipse cx="${f1(k * 26 * l)}" cy="-11" rx="21" ry="13" ${c('#fffaf0')}/><path d="M${p(k * 26 * l - 6, -8)}v7M${p(k * 26 * l + 6, -8)}v7" stroke="${TRAIT}" stroke-width="2.5"/>`).join('');
  const patteHaute = (k, x, y, rot) => `<g transform="translate(${p(x, y)}) rotate(${rot})"><path d="M0 0V-30" stroke="${TRAIT}" stroke-width="32" stroke-linecap="round"/><path d="M0 0V-30" stroke="${pel}" stroke-width="24" stroke-linecap="round"/><circle cy="-34" r="14" ${c('#fffaf0')}/><path d="M-5-42v7M5-42v7" stroke="${TRAIT}" stroke-width="2.5"/></g>`;
  const corps = etage(-14, H * 0.4, w, '#2a7a4b') + guirlande(-46, w * 0.72, 0) + etage(-H * 0.27, H * 0.42, w * 0.86, '#33925a');
  const capuche = `<path d="M-64 ${f1(cy + 34)}Q-70 ${f1(cy - 22)}-28 ${f1(cy - 48)}L0 ${f1(cy - 82)}L28 ${f1(cy - 48)}Q70 ${f1(cy - 22)} 64 ${f1(cy + 34)}Q48 ${f1(cy + 62)} 24 ${f1(cy + 52)}Q0 ${f1(cy + 72)}-24 ${f1(cy + 52)}Q-48 ${f1(cy + 62)}-64 ${f1(cy + 34)}Z" ${c('#3da868')}/>`;
  const boule = (x, y, col) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="10" ${c(col, 3)}/><circle cx="${f1(x - 3)}" cy="${f1(y - 3)}" r="3" fill="#fff" opacity=".8"/>`;
  const devant = zin
    ? `${patteHaute(-1, -w * 0.72, -H * 0.36, -38)}<path d="M${p(-w - 8, -H * 0.5)}Q${p(-w * 0.2, -H * 0.22, w * 0.7, -H * 0.36)}Q${p(w + 40, -H * 0.5, w + 20, -H * 0.78)}" fill="none" stroke="${TRAIT}" stroke-width="4"/>${[[-w * 0.62, -H * 0.4], [-w * 0.12, -H * 0.325], [w * 0.4, -H * 0.33], [w * 0.92, -H * 0.42], [w + 24, -H * 0.62]].map(([x, y], i) => `<circle class="lum l${i % 3}" cx="${f1(x)}" cy="${f1(y)}" r="8" ${c(['#ffd45e', '#ff6b6b', '#7fd0e8'][i % 3], 2.5)}/>`).join('')}${boule(-w * 0.45, -34, '#e2394d')}${boule(w * 0.5, -32, OR)}`
    : tr === 'calin'
      ? `${coeur(0, -H * 0.2, 2.7, '#e2394d', 4)}${patteHaute(-1, -46, -H * 0.13, 62)}${patteHaute(1, 46, -H * 0.13, -62)}<g class="zzz">${coeur(-w * 0.95, -H * 0.72, 1.1)}${coeur(-w * 1.12, -H * 0.9, 0.75)}</g>`
      : `${boule(-w * 0.4, -H * 0.3, '#e2394d')}${boule(w * 0.35, -H * 0.31, OR)}${boule(0, -36, '#7fd0e8')}`;
  return `<ellipse cx="0" cy="-1" rx="${f1(w + 12)}" ry="11" fill="#1a0b18" opacity=".28"/><g class="souffle ${zin ? 'agite' : ''}"><g transform="rotate(${zin ? -5 : 0})"><path d="${queue}" fill="none" stroke="${TRAIT}" stroke-width="28" stroke-linecap="round"/><path d="${queue}" fill="none" stroke="${pel}" stroke-width="20" stroke-linecap="round"/>${pattes}${corps}${capuche}${oreilles}${visage(m, id, 0, cy + 4, rx, ry)}${etoile(zin ? 8 : 0, cy - 84, 21, OR, zin ? 22 : 0)}${devant}</g></g>`;
}

/** Personnage illustré : une image détourée, et son contour pour le survol et les clics. */
function illustre(m, id) {
  const { src, largeur, gauche, contour } = m.image;
  const H = m.hauteur, k = H; // l'image est décrite pour une hauteur de 1
  const d = contour.map(([x, y], i) => `${i ? 'L' : 'M'}${p((x - gauche) * k, (y - 1) * k)}`).join('') + 'Z';
  const pied = m.type === 'chat' ? 0.3 : 0.17;
  return `<radialGradient id="${id}o"><stop offset="0" stop-color="#12060f" stop-opacity=".62"/><stop offset=".55" stop-color="#12060f" stop-opacity=".34"/><stop offset="1" stop-color="#12060f" stop-opacity="0"/></radialGradient><ellipse cx="0" cy="-5" rx="${f1(H * pied * 1.3)}" ry="${f1(H * 0.034)}" fill="url(#${id}o)"/><g class="souffle${m.trait === 'zinzin' ? ' agite' : ''}"><image href="${esc(src)}" x="${f1(-gauche * k)}" y="${f1(-H)}" width="${f1(largeur * k)}" height="${f1(H)}" preserveAspectRatio="none"/><path class="contour" d="${d}" fill="#000" fill-opacity="0"/></g>`;
}

export const dessiner = (m, id) => (m.image ? illustre(m, id) : m.type === 'chat' ? chat(m, id) : humain(m, id));
