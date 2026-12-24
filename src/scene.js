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

export const FORMATS = { paysage: [1600, 1000], portrait: [1000, 1250] }; // image téléchargée
/** Dimensions du dessin pour une zone de l'écran : le petit côté vaut toujours environ 1000. */
export const dimensions = (l, h) => {
  const a = Math.max(0.8, Math.min(3.2, l / h));
  return a >= 1 ? [Math.round(1000 * a), 1000] : [1000, Math.round(1000 / a)];
};
export const SOL = 0.57; // ligne où le mur rejoint le sol, commune à tous les fonds
// Encombrement d'un personnage : hauteur maximale et largeur.
const DESSINES = { haut: 560, large: 262 };
const ILLUSTRES = { haut: 565, large: 205 };
// Perspective : chaque rang vers le fond est plus petit que le précédent et posé un peu plus haut.
const perspective = (rangs) => (rangs > 2 ? { reduction: 0.9, recul: 126 } : { reduction: 0.85, recul: 112 });
const montee = (i, { reduction, recul }) => (recul * (1 - reduction ** i)) / (1 - reduction);

function repartir(n, r) {
  const t = Array(r).fill(Math.floor(n / r));
  let reste = n % r;
  // les rangs de devant (indice pair en partant de l'avant) reçoivent le surplus un sur deux
  for (const depart of [0, 1]) for (let i = r - 1 - depart; i >= 0 && reste; i -= 2) { t[i]++; reste--; }
  return t; // t[0] = rang du fond
}

/** Place chaque membre : renvoie [{ m, x, y, s }] du fond vers l'avant. */
export function composer(membres, W, H) {
  const gens = membres.filter((m) => m.type !== 'chat');
  const chats = membres.filter((m) => m.type === 'chat');
  const n = gens.length;
  const { haut, large } = n && gens.every((m) => m.image) ? ILLUSTRES : DESSINES;
  const place = [];
  const bas = H - (chats.length ? 74 : 44);
  let choix = null;
  for (let r = 1; r <= Math.min(5, n); r++) {
    const rangs = repartir(n, r);
    const demis = rangs.map((k, i) => (k % 2 ? 0 : 0.5) + (i % 2 ? 0.5 : 0));
    const base = demis[r - 1];
    const xs = rangs.map((k, i) => Array.from({ length: k }, (_, j) => j - (k - 1) / 2 + (((demis[i] - base) % 1) + 1) % 1 * 1));
    const tous = xs.flat();
    const min = Math.min(...tous), max = Math.max(...tous);
    const pas = (W * 0.965) / (max - min + 1);
    const s = Math.min(1.4, pas / large, (H * (W < H ? 0.9 : 0.86)) / Math.max(...rangs.map((_, i) => montee(i, perspective(r)) + haut * perspective(r).reduction ** i)));
    if (!choix || s > choix.s * 1.02) choix = { s, xs: xs.map((l) => l.map((x) => x - (min + max) / 2)), pas: Math.min(pas, large * 1.26 * s), rangs };
  }
  if (choix) {
    // les plus grands au fond ; à taille égale, les bois et les aînés d'abord
    const tri = [...gens].sort((a, b) => (b.corps - a.corps) || (b.type === 'renne') - (a.type === 'renne') || a.generation - b.generation);
    let i = 0;
    choix.rangs.forEach((k, r) => {
      const rang = tri.slice(i, i + k); i += k;
      const xs = [...choix.xs[r]].sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
      // les aînés au centre, les sauvages au bord
      rang.sort((a, b) => (a.trait === 'sauvage') - (b.trait === 'sauvage') || a.generation - b.generation);
      const p = perspective(choix.rangs.length), fond = choix.rangs.length - 1 - r;
      const y = bas - montee(fond, p) * choix.s, s = choix.s * p.reduction ** fond;
      rang.map((m, j) => ({ m, x: W / 2 + xs[j] * choix.pas, y, s })).sort((a, b) => a.x - b.x).forEach((q) => place.push(q));
    });
  }
  if (chats.length) {
    const s = (choix?.s ?? 1.25) * (choix && large < 262 ? 0.86 : 0.94);
    let xs;
    if (choix) {
      const devant = choix.xs.at(-1).map((x) => W / 2 + x * choix.pas).sort((a, b) => a - b);
      const creux = devant.slice(1).map((x, i) => (x + devant[i]) / 2);
      if (creux.length < chats.length) creux.push(devant.at(-1) + choix.pas / 2, devant[0] - choix.pas / 2);
      // réparties le plus loin possible les unes des autres
      const k = Math.min(chats.length, creux.length);
      creux.sort((a, b) => a - b);
      xs = Array.from({ length: k }, (_, i) => creux[k === 1 ? Math.floor(creux.length / 2) : Math.round((i * (creux.length - 1)) / (k - 1))]);
    } else xs = [];
    chats.forEach((m, i) => place.push({ m, x: Math.min(W - 120, Math.max(120, xs[i] ?? (W * (i + 1)) / (chats.length + 1))), y: H - 22, s }));
  }
  return place;
}
