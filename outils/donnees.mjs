// Lecture du dossier de données : tableau, textes, illustrations, photos de fond.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const sansAccent = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').trim();
export const identifiant = (...n) => sansAccent(n.filter(Boolean).join(' ')).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** CSV avec virgules ou points-virgules (Excel français), guillemets acceptés. */
export function lireCsv(texte) {
  texte = texte.replace(/^\uFEFF/, '');
  const entete = texte.split(/\r?\n/, 1)[0];
  const sep = entete.split(';').length > entete.split(',').length ? ';' : ',';
  const lignes = [[]];
  let c = '', q = false;
  for (let i = 0; i < texte.length; i++) {
    const t = texte[i];
    if (q) { if (t !== '"') c += t; else if (texte[i + 1] === '"') { c += '"'; i++; } else q = false; }
    else if (t === '"') q = true;
    else if (t === sep) { lignes.at(-1).push(c.trim()); c = ''; }
    else if (t === '\n') { lignes.at(-1).push(c.trim()); c = ''; lignes.push([]); }
    else if (t !== '\r') c += t;
  }
  lignes.at(-1).push(c.trim());
  const cles = lignes.shift().map((k) => identifiant(k));
  return lignes.filter((l) => l.some(Boolean)).map((l) => Object.fromEntries(cles.map((k, i) => [k, l[i] || ''])));
}

const TRAITS = [
  ['grognon', /grogn|bougon|ronchon/], ['maladroit', /maladr|gaffeu/], ['caractere', /caractere|royal|autorit/],
  ['gourmand', /gourmand/], ['gentil', /gentil|doux|douce/], ['cuisinier', /cuisin|chef/], ['sauvage', /sauvage|solitaire/],
  ['coquet', /coquet/], ['farceur', /farceu|blagueu/], ['paresseux', /paresseu|dormeu/], ['calin', /calin/], ['zinzin', /zinzin|fou|folle/],
];
const TYPES = [['chat', /chat/], ['mere-noel', /mere noel/], ['pere-noel', /pere noel/], ['renne', /renne/], ['lutin', /lutin/]];
const trouver = (table, t) => table.find(([, r]) => r.test(sansAccent(t)))?.[0];

export function taille(t, age, animal) {
  const s = sansAccent(t);
  const n = parseFloat(s.replace(',', '.'));
  if (n) return n < 3 ? n * 100 : n;
  if (animal) return /petit/.test(s) ? 40 : /grand/.test(s) ? 60 : 50;
  if (/tres grand/.test(s)) return 190;
  if (/plutot grand/.test(s)) return 174;
  if (/grand/.test(s)) return 179;
  if (/tres petit/.test(s)) return 150;
  if (/plutot petit/.test(s)) return 160;
  if (/petit/.test(s)) return 156;
  if (!s && age && age < 15) return 78 + age * 6;
  return 169;
}
export function silhouette(t) {
  const s = sansAccent(t);
  let l = 1;
  if (/tres mince|maigre/.test(s)) l = 0.84;
  else if (/mince|fin/.test(s)) l = 0.92;
  else if (/un peu rond/.test(s)) l = 1.1;
  else if (/assez rond|fort/.test(s)) l = 1.2;
  else if (/rond|gros/.test(s)) l = 1.26;
  const ventre = /beaucoup de ventre/.test(s) ? 2 : /ventre/.test(s) ? 1 : 0;
  return { l, ventre, formes: /formes/.test(s) ? 1 : 0, muscle: /muscl/.test(s) ? 1 : 0 };
}

const imageDe = (dossier, id) => ['png', 'webp'].map((e) => path.join(dossier, `${id}.${e}`)).find(fs.existsSync);
const jpeg = async (img, q) => `data:image/jpeg;base64,${(await img.toColourspace('srgb').jpeg({ quality: q, mozjpeg: true }).toBuffer()).toString('base64')}`;

/**
 * Illustration détourée (PNG transparent) : rogne les marges, puis relève le contour
 * et le centre des pieds, pour bien poser le personnage et ne réagir que sur sa silhouette.
 */
async function illustration(fichier) {
  const net = await sharp(fichier).ensureAlpha().trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 12 }).resize({ height: 1000, withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = net.info;
  const a = await sharp(net.data).extractChannel(3).raw().toBuffer();
  const bornes = (y0, y1) => {
    let g = W, d = -1;
    for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) if (a[y * W + x] > 90) { if (x < g) g = x; if (x > d) d = x; }
    return d < 0 ? null : [g, d + 1];
  };
  const n = 26, gauche = [], droite = [];
  for (let i = 0; i < n; i++) {
    const b = bornes(Math.floor((i * H) / n), Math.floor(((i + 1) * H) / n));
    if (!b) continue;
    for (const y of [i / n, (i + 1) / n]) { gauche.unshift([b[0] / H, y]); droite.push([b[1] / H, y]); }
  }
  const pieds = bornes(Math.floor(H * 0.93), H);
  const r = (v) => Math.round(v * 1000) / 1000;
  return {
    src: `data:image/webp;base64,${(await sharp(net.data).webp({ quality: 86, alphaQuality: 90 }).toBuffer()).toString('base64')}`,
    largeur: r(W / H), gauche: r((pieds[0] + pieds[1]) / 2 / H),
    contour: [...gauche, ...droite].map(([x, y]) => [r(x), r(y)]),
  };
}

/** Couleur moyenne d'une bande du décor, assombrie s'il le faut pour qu'un texte clair y reste lisible. */
async function teinte(data, info, y, h) {
  const bande = { left: 0, top: Math.floor(info.height * y), width: info.width, height: Math.floor(info.height * h) };
  const { channels } = await sharp(await sharp(data).extract(bande).png().toBuffer()).stats(); // stats() ignore extract()
  const lin = channels.slice(0, 3).map((c) => (c.mean / 255) ** 2.2);
  const clarte = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  const k = Math.min(1, 0.045 / clarte);
  return '#' + lin.map((v) => Math.round(255 * (v * k) ** (1 / 2.2)).toString(16).padStart(2, '0')).join('');
}

export async function lireFond(fichier, qualite = 78) {
  const { data, info } = await sharp(fichier).rotate().resize(2000, 2000, { fit: 'inside', withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
  const [haut, bas] = await Promise.all([[0, 0.07], [0.9, 0.1]].map(([y, h]) => teinte(data, info, y, h)));
  return { largeur: info.width, hauteur: info.height, haut, bas, src: await jpeg(sharp(data), qualite) };
}

export async function lireDonnees(dossier) {
  const alertes = [];
  const textes = JSON.parse(fs.readFileSync(path.join(dossier, 'textes.json'), 'utf8'));
  const lignes = lireCsv(fs.readFileSync(path.join(dossier, 'famille.csv'), 'utf8'));
  if (!lignes.length || lignes.length > 20) throw new Error(`Le site accepte de 1 à 20 membres, le tableau en contient ${lignes.length}.`);
  const membres = [];
  for (const l of lignes) {
    const id = identifiant(l.prenom, l.nom);
    const t = textes.membres?.[id] || {};
    const type = trouver(TYPES, l['type-de-personnage']) || 'lutin';
    const animal = type === 'chat' || /animal/i.test(l.generation);
    const trait = trouver(TRAITS, l.caracteristique);
    const fichier = imageDe(path.join(dossier, 'personnages'), id);
    if (!fichier) alertes.push(`${id} : pas d'illustration, un personnage dessiné avec ses initiales la remplace.`);
    if (!t.description) alertes.push(`${id} : pas de description dans textes.json.`);
    if (l.caracteristique && !trait) alertes.push(`${id} : caractéristique « ${l.caracteristique} » inconnue, pose simple utilisée.`);
    const cm = taille(l.taille, parseFloat(l.age), animal);
    // Âge, taille et corpulence ne sont pas publiés : seules des cotes de dessin arrondies le sont.
    // Les écarts de taille entre adultes sont resserrés, pour un groupe harmonieux ; les enfants restent plus petits.
    const adouci = cm < 145 ? cm : t.stature || 169; // `stature` règle les tailles relatives ; sans elle, tout le monde a la même
    // `yeux` : hauteur des yeux dans l'illustration (0 = haut). Elle évite qu'un chapeau ou des bois faussent la taille.
    const hauteur = Math.round(type === 'chat' ? 175 + cm : fichier ? (adouci * 2.62) / (1 - (t.yeux ?? 0.14)) : Math.max(330, adouci * 2.62));
    membres.push({
      prenom: l.prenom, nom: l.nom.toLocaleUpperCase('fr'), surnom: l.surnom, generation: parseInt(l.generation) || 99, animal, type, trait,
      personnage: t.personnage || [l['type-de-personnage'], l.caracteristique].filter(Boolean).join(' '),
      description: t.description || '', pelage: t.pelage, decalage: t.decalage, hauteur, corps: t.stature ? Math.round(t.stature) - (t.devant ? 5 : 0) : cm > 174 ? 172 : cm < 164 ? 166 : 169, silhouette: silhouette(l.corpulence),
      image: fichier && await illustration(fichier),
    });
  }
  const fonds = [];
  const df = path.join(dossier, 'fonds');
  for (const f of fs.existsSync(df) ? fs.readdirSync(df).filter((x) => /\.(jpe?g|png|webp)$/i.test(x)).sort() : []) {
    const id = identifiant(path.parse(f).name), t = textes.fonds?.[id] || {};
    fonds.push({ id: `photo-${id}`, nom: t.nom || id, sol: t.sol || 0.66, ...await lireFond(path.join(df, f)) });
  }
  return { donnees: { titre: textes.titre || '', fondInitial: textes.fondInitial || '', membres, fonds }, alertes };
}
