// Lecture du dossier de données : tableau, textes, photos.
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

const photoDe = (dossier, id) => ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'].map((e) => path.join(dossier, `${id}.${e}`)).find(fs.existsSync);
const jpeg = async (img, q) => `data:image/jpeg;base64,${(await img.toColourspace('srgb').jpeg({ quality: q, mozjpeg: true }).toBuffer()).toString('base64')}`;

/** Ne garde de la photo que le visage : le reste n'est jamais publié, ni les données de localisation. */
async function visage(fichier, r = {}, animal) {
  const { x = 0.5, y = 0.45, hauteur = 0.65, rotation = 0, lumiere = 1 } = r;
  const droite = await sharp(fichier).rotate().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = droite.info;
  const h = Math.round(hauteur * H), w = Math.round((h * (animal ? 47 : 53)) / (animal ? 42 : 62));
  const d = Math.ceil(Math.hypot(w, h) / 2) + 2; // demi-côté d'un carré qui supporte la rotation
  const cx = Math.round(x * W), cy = Math.round(y * H);
  const marge = 2 * d;
  const grand = await sharp(droite.data).extend({ top: marge, bottom: marge, left: marge, right: marge, extendWith: 'copy' }).toBuffer();
  const carre = await sharp(grand).extract({ left: cx - d + marge, top: cy - d + marge, width: 2 * d, height: 2 * d }).toBuffer();
  const tourne = await sharp(carre).rotate(rotation, { background: '#888' }).toBuffer({ resolveWithObject: true });
  const img = sharp(tourne.data).extract({ left: Math.round((tourne.info.width - w) / 2), top: Math.round((tourne.info.height - h) / 2), width: w, height: h });
  const finale = sharp(await img.toBuffer()).resize({ height: Math.min(h, 520) });
  return jpeg(lumiere === 1 ? finale : finale.modulate({ brightness: lumiere }), 84);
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
    const photo = photoDe(path.join(dossier, 'membres'), id);
    if (!photo) alertes.push(`${id} : pas de photo, les initiales seront affichées.`);
    if (!t.description) alertes.push(`${id} : pas de description dans textes.json.`);
    if (l.caracteristique && !trait) alertes.push(`${id} : caractéristique « ${l.caracteristique} » inconnue, pose simple utilisée.`);
    const cm = taille(l.taille, parseFloat(l.age), animal);
    // Âge, taille et corpulence ne sont pas publiés : seules des cotes de dessin arrondies le sont.
    const hauteur = type === 'chat' ? Math.round(150 + cm * 1.45) : Math.max(330, Math.round((cm * 2.62) / 12) * 12);
    membres.push({
      prenom: l.prenom, nom: l.nom.toLocaleUpperCase('fr'), surnom: l.surnom, generation: parseInt(l.generation) || 99, animal, type, trait,
      personnage: t.personnage || [l['type-de-personnage'], l.caracteristique].filter(Boolean).join(' '),
      description: t.description || '', pelage: t.pelage, hauteur, silhouette: silhouette(l.corpulence),
      photo: photo && await visage(photo, t.visage, type === 'chat'),
    });
  }
  const fonds = [];
  const df = path.join(dossier, 'fonds');
  for (const f of fs.existsSync(df) ? fs.readdirSync(df).filter((x) => /\.(jpe?g|png|webp)$/i.test(x)).sort() : []) {
    const id = identifiant(path.parse(f).name), t = textes.fonds?.[id] || {};
    const { data, info } = await sharp(path.join(df, f)).rotate().resize(2000, 2000, { fit: 'inside', withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
    fonds.push({ id: `photo-${id}`, nom: t.nom || id, sol: t.sol || 0.66, largeur: info.width, hauteur: info.height, src: await jpeg(sharp(data), 78) });
  }
  return { donnees: { titre: textes.titre || '', fondInitial: textes.fondInitial || '', membres, fonds }, alertes };
}
