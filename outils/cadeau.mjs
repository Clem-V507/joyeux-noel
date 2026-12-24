// QR code en forme de cadeau.  node outils/cadeau.mjs <adresse du site> [dossier de données] [sortie]
// Le ruban est fait des modules du QR code eux-mêmes : rien ne recouvre le motif, qui reste lisible.
import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';
import sharp from 'sharp';
import jsQR from 'jsqr';

const [site, dossier = 'donnees', sortie = 'livraison'] = process.argv.slice(2);
if (!site) { console.error('Indique l’adresse du site, par exemple https://moncompte.github.io/joyeux-noel/'); process.exit(1); }
const cle = fs.readFileSync(path.resolve(dossier, 'cle.txt'), 'utf8').trim();
const lien = `${site.replace(/\/*$/, '/')}#cle=${cle}`;

const { modules } = QRCode.create(lien, { errorCorrectionLevel: 'Q' });
const n = modules.size, u = 10, blanc = 4 * u, cote = n * u + 2 * blanc;
const bord = 26, L = cote + 2 * bord, haut = 190, couv = 54;
const x0 = 40 + bord, y0 = haut + couv, W = L + 80, H = y0 + cote + bord + 30;
const m = (n - 1) / 2, demi = 2; // ruban large de 5 modules
let carres = '';
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (modules.get(y, x)) {
  const ruban = Math.abs(x - m) <= demi || Math.abs(y - m) <= demi;
  carres += `<rect x="${x0 + blanc + x * u}" y="${y0 + blanc + y * u}" width="${u + 0.3}" height="${u + 0.3}" fill="${ruban ? '#a3122a' : '#0c3a2c'}"/>`;
}
const cx = W / 2, lr = (2 * demi + 1) * u, cyr = y0 + cote / 2;
const T = 'stroke="#3a2028" stroke-width="6" stroke-linejoin="round"';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="50mm" height="${((50 * H) / W).toFixed(2)}mm"><rect width="${W}" height="${H}" fill="#fff"/>
<rect x="40" y="${haut + 20}" width="${L}" height="${H - haut - 50}" rx="16" fill="#c8283a" ${T}/>
<rect x="${cx - lr / 2 - 4}" y="${y0 + cote - 2}" width="${lr + 8}" height="${bord - 1}" fill="#f0b840"/><rect x="43" y="${cyr - lr / 2 - 4}" width="${bord}" height="${lr + 8}" fill="#f0b840"/><rect x="${x0 + cote}" y="${cyr - lr / 2 - 4}" width="${bord - 3}" height="${lr + 8}" fill="#f0b840"/>
<rect x="${x0}" y="${y0}" width="${cote}" height="${cote}" fill="#fff"/>
<rect x="${cx - lr / 2}" y="${y0}" width="${lr}" height="${cote}" fill="#fff3d2"/><rect x="${x0}" y="${cyr - lr / 2}" width="${cote}" height="${lr}" fill="#fff3d2"/>
${carres}
<rect x="16" y="${haut - 16}" width="${W - 32}" height="${couv + 6}" rx="14" fill="#e2394d" ${T}/><rect x="${cx - lr / 2 - 8}" y="${haut - 13}" width="${lr + 16}" height="${couv}" fill="#f0b840"/>
<path d="M${cx} ${haut - 18}C${cx - 60} ${haut - 200} ${cx - 210} ${haut - 170} ${cx - 176} ${haut - 74}C${cx - 160} ${haut - 26} ${cx - 60} ${haut - 14} ${cx} ${haut - 18}Z" fill="#f0b840" ${T}/><path d="M${cx} ${haut - 18}C${cx + 60} ${haut - 200} ${cx + 210} ${haut - 170} ${cx + 176} ${haut - 74}C${cx + 160} ${haut - 26} ${cx + 60} ${haut - 14} ${cx} ${haut - 18}Z" fill="#f0b840" ${T}/>
<path d="M${cx - 30} ${haut - 42}C${cx - 70} ${haut - 118} ${cx - 140} ${haut - 122} ${cx - 136} ${haut - 78}C${cx - 130} ${haut - 46} ${cx - 80} ${haut - 38} ${cx - 30} ${haut - 42}ZM${cx + 30} ${haut - 42}C${cx + 70} ${haut - 118} ${cx + 140} ${haut - 122} ${cx + 136} ${haut - 78}C${cx + 130} ${haut - 46} ${cx + 80} ${haut - 38} ${cx + 30} ${haut - 42}Z" fill="#c98a1e"/>
<rect x="${cx - 34}" y="${haut - 62}" width="68" height="56" rx="18" fill="#ffd45e" ${T}/></svg>`;

fs.mkdirSync(sortie, { recursive: true });
fs.writeFileSync(path.join(sortie, 'qr-cadeau.svg'), svg);
const png = await sharp(Buffer.from(svg), { density: 72 }).resize({ width: 1600 }).flatten({ background: '#fff' }).png().toBuffer();
fs.writeFileSync(path.join(sortie, 'qr-cadeau.png'), png);
// relecture à plusieurs tailles, dont une petite et floue comme un appareil photo
for (const [w, flou] of [[1200, 0], [420, 0], [500, 1.2]]) {
  let i = sharp(png).resize({ width: w });
  if (flou) i = i.blur(flou);
  const { data, info } = await i.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data !== lien) throw new Error(`QR code illisible à ${w} px`);
}
fs.writeFileSync(path.join(sortie, 'liens.txt'), `Lien complet (ouvre le site) :\n${lien}\n\nLien sans la clé (montre seulement un message d'accueil) :\n${site.replace(/\/*$/, '/')}\n`);
console.log(`QR code relu avec succès : ${sortie}/`);
