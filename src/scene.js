// Titre calculé et composition du groupe : aucun nombre n'est propre à une famille.

/** Noms de famille : génération la plus ancienne, puis nombre de porteurs, puis alphabet. */
export function nomsDeFamille(membres) {
  const noms = new Map();
  for (const m of membres) {
    if (!m.nom || m.animal) continue;
    const n = noms.get(m.nom) || { nom: m.nom, gen: Infinity, porteurs: 0 };
    n.gen = Math.min(n.gen, m.generation);
    n.porteurs++;
    noms.set(m.nom, n);
  }
  return [...noms.values()]
    .sort((a, b) => a.gen - b.gen || b.porteurs - a.porteurs || a.nom.localeCompare(b.nom, 'fr'))
    .map((n) => n.nom);
}

/** Dans la police du titre, les minuscules sont de petites capitales : seule l'initiale est ornée. */
export const orner = (nom) => nom.toLocaleLowerCase('fr').replace(/(^|[\s'’-])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('fr'));

export const FORMATS = { paysage: [1600, 1000], portrait: [1000, 960] }; // image téléchargée
/** Dimensions du dessin pour une zone de l'écran : le petit côté vaut toujours environ 1000. */
export const dimensions = (l, h) => {
  const a = Math.max(0.8, Math.min(3.2, l / h));
  return a >= 1 ? [Math.round(1000 * a), 1000] : [1000, Math.round(1000 / a)];
};
export const SOL = 0.57; // ligne où le mur rejoint le sol, commune à tous les fonds
// Encombrement d'un personnage dessiné ou illustré : hauteur maximale et écart entre deux voisins.
const DESSINES = { haut: 600, large: 262, recul: 122 };
const ILLUSTRES = { haut: 0, large: 205, recul: 82 };
const REDUCTION = 0.98; // perspective légère : chaque rang vers le fond est à peine plus petit
const MARGE = 0.07; // espace vide de chaque côté du groupe

const flancs = (m, large) => (m.image ? [m.image.gauche * m.hauteur, (m.image.largeur - m.image.gauche) * m.hauteur] : [large / 2, large / 2]);

/** Demi-largeurs du corps, à hauteur des bras, de part et d'autre des pieds. */
function epaules(m) {
  const { contour, gauche } = m.image, xs = contour.filter(([, y]) => y > 0.24 && y < 0.6).map(([x]) => x);
  const borne = (v) => Math.max(48, Math.min(112, v * m.hauteur));
  return xs.length ? [borne(gauche - Math.min(...xs)), borne(Math.max(...xs) - gauche)] : [80, 80];
}

/**
 * Photo de groupe réaliste : deux rangs épaule contre épaule. Le rang du fond regarde entre les têtes de devant,
 * à peine surélevé, si bien que tous les visages sont presque à la même hauteur.
 */
function photoSerree(devant, fond) {
  const SERRE = 0.76, MONTEE = 36, LOIN = 0.98;
  const xs = [0];
  for (let i = 1; i < devant.length; i++) xs.push(xs[i - 1] + SERRE * (epaules(devant[i - 1])[1] + epaules(devant[i])[0]));
  const creux = xs.slice(1).map((x, i) => (x + xs[i]) / 2);
  // un nombre pair laisse le milieu au couple de devant ; sinon quelqu'un se tient entre les deux
  const c = (creux.length - 1) / 2;
  const libres = creux.map((x, i) => ({ x, d: Math.abs(i - c) })).filter((q) => fond.length % 2 || q.d > 0).sort((a, b) => a.d - b.d || a.x - b.x).slice(0, fond.length);
  return [...fond.map((m, i) => ({ m, x: libres[i].x + (m.decalage || 0), y: -MONTEE, e: LOIN })).sort((a, b) => a.x - b.x), ...devant.map((m, i) => ({ m, x: xs[i], y: 0, e: 1 }))];
}

/** k places symétriques autour du centre, sur des colonnes entières ou décalées d'une demie. */
function places(k, demi) {
  const c = [];
  if (!demi && k % 2) c.push(0);
  for (let j = demi ? 0.5 : 1; c.length < k; j++) c.push(-j, j);
  return c; // du centre vers les bords
}

/** Toutes les façons de répartir n personnes en r rangs, du fond vers l'avant, chaque rang en quinconce du suivant. */
function repartitions(n, r) {
  if (r === 1) return [[n]];
  return Array.from({ length: n - r + 1 }, (_, i) => i + 1).flatMap((k) => repartitions(n - k, r - 1).map((t) => [k, ...t]));
}

/** Place chaque membre : renvoie [{ m, x, y, s }] du fond vers l'avant. */
export function composer(membres, W, H) {
  const gens = membres.filter((m) => m.type !== 'chat');
  const chats = membres.filter((m) => m.type === 'chat');
  const n = gens.length;
  const { haut, large, recul } = n && gens.every((m) => m.image) ? ILLUSTRES : DESSINES;
  const place = [];
  const bas = H * (chats.length ? 0.885 : 0.92), dispo = bas - H * 0.015;
  const couple = ['pere-noel', 'mere-noel'].map((t) => gens.find((m) => m.type === t));
  const duo = couple.every(Boolean) ? couple : [];
  const taille = Math.max(haut, ...gens.map((m) => m.hauteur));
  // les plus grands au fond ; à taille égale, les bois et les aînés d'abord
  const tri = gens.filter((m) => !duo.includes(m)).sort((a, b) => (b.corps - a.corps) || (b.type === 'renne') - (a.type === 'renne') || a.generation - b.generation);
  // les aînés au centre, les sauvages au bord
  const duCentre = (a, b) => (a.trait === 'sauvage') - (b.trait === 'sauvage') || a.generation - b.generation;
  let groupe = [], avant = 0;
  if (duo.length && gens.every((m) => m.image) && n <= 13) {
    avant = 2 * Math.ceil((n + 1) / 4); // rang de devant pair, le couple au milieu
    if (n <= 3) avant = 2;
    const cote = tri.slice(n - avant).sort(duCentre);
    const devant = [...duo];
    cote.forEach((m, i) => (i % 2 ? devant.unshift(m) : devant.push(m)));
    groupe = photoSerree(devant, tri.slice(0, n - avant).sort(duCentre));
  }
  let choix = null;
  if (!groupe.length) for (let r = n > 5 ? 2 : 1; r <= Math.min(4, n); r++) for (const t of repartitions(n, r)) for (const demi of duo.length ? [true] : [true, false]) {
    // une colonne décalée d'une demie est toujours paire : le groupe reste symétrique
    const cols = t.map((k, i) => ((r - 1 - i) % 2 === 0) === demi);
    if (t.some((k, i) => cols[i] && k % 2) || (duo.length && t[r - 1] < 2)) continue;
    const xs = t.map((k, i) => places(k, cols[i]));
    const portee = Math.max(...xs.flat().map(Math.abs));
    const s = Math.min(1.4, (W * (1 - 2 * MARGE)) / ((2 * portee + 1.15) * large), dispo / (taille + recul * (r - 1)));
    const note = s * (1 - 0.01 * portee) * (1 - 0.04 * r) + t[r - 1] * 1e-4;
    if (!choix || note > choix.note) choix = { note, s, xs };
  }
  if (choix) {
    const r = choix.xs.length;
    // le père et la mère Noël devant, au centre
    choix.xs.forEach((xs, i) => {
      const devant = i === r - 1;
      const rang = tri.splice(0, xs.length - (devant ? duo.length : 0));
      rang.sort(duCentre);
      if (devant) rang.unshift(...duo);
      const e = REDUCTION ** (r - 1 - i);
      rang.map((m, j) => ({ m, x: xs[j] * large, y: -(r - 1 - i) * recul, e })).sort((a, b) => a.x - b.x).forEach((q) => groupe.push(q));
    });
    avant = choix.xs[r - 1].length;
  }
  if (groupe.length) {
    // largeur réelle du groupe : il est centré et garde la même marge des deux côtés
    const g = Math.min(...groupe.map((q) => q.x - flancs(q.m, large)[0] * q.e)), d = Math.max(...groupe.map((q) => q.x + flancs(q.m, large)[1] * q.e));
    const s = Math.min(1.7, (W * (1 - 2 * (W / H < 1.8 ? 0.05 : MARGE))) / (d - g), dispo / Math.max(...groupe.map((q) => Math.max(haut, q.m.hauteur) * q.e - q.y)));
    choix = { s };
    choix.devant = groupe.slice(-avant).map((q) => W / 2 + (q.x - (g + d) / 2) * s);
    groupe.forEach((q) => place.push({ m: q.m, x: W / 2 + (q.x - (g + d) / 2) * s, y: bas + q.y * s, s: s * q.e }));
  }
  if (chats.length) {
    const s = (choix?.s ?? 1.25) * (choix && large < 262 ? 0.7 : 0.94);
    let xs = [];
    if (choix) {
      const { devant } = choix, pas = large * choix.s;
      const creux = devant.slice(1).map((x, i) => (x + devant[i]) / 2);
      if (creux.length < chats.length) creux.push(devant.at(-1) + pas / 2, devant[0] - pas / 2);
      // réparties le plus loin possible les unes des autres
      const k = Math.min(chats.length, creux.length);
      creux.sort((a, b) => a - b);
      xs = Array.from({ length: k }, (_, i) => creux[k === 1 ? Math.floor(creux.length / 2) : Math.round((i * (creux.length - 1)) / (k - 1))]);
    }
    chats.forEach((m, i) => place.push({ m, x: Math.min(W - 120, Math.max(120, xs[i] ?? (W * (i + 1)) / (chats.length + 1))), y: H * 0.94, s }));
  }
  return place;
}
