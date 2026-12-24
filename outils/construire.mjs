// Construit le site.  node outils/construire.mjs [dossier] [sortie] [--clair]
//   dossier : donnees (vraie famille) ou exemple (famille fictive)
//   --clair : sans chiffrement, uniquement pour regarder le résultat chez soi
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { lireDonnees, lireFond } from './donnees.mjs';
import { chiffrer, dechiffrer, nouvelleCle } from '../src/chiffre.js';

const args = process.argv.slice(2);
const clair = args.includes('--clair');
const [dossier = 'donnees', sortie = clair ? 'apercu' : 'docs'] = args.filter((a) => !a.startsWith('--'));
const racine = path.resolve(import.meta.dirname, '..');
const lire = (f) => fs.readFileSync(path.join(racine, f));

const { donnees, alertes } = await lireDonnees(path.resolve(dossier));
let publie = donnees;
if (!clair) {
  // la clé reste la même d'une construction à l'autre, sinon le QR code imprimé ne marcherait plus
  const fc = path.resolve(dossier, 'cle.txt');
  if (!fs.existsSync(fc)) fs.writeFileSync(fc, nouvelleCle());
  const cle = fs.readFileSync(fc, 'utf8').trim();
  publie = await chiffrer(donnees, cle);
  await dechiffrer(publie, cle);
}

const police = (f) => `url(data:font/woff2;base64,${lire('node_modules/' + f).toString('base64')}) format('woff2')`;
const css = `@font-face{font-family:'Berkshire Swash';src:${police('@fontsource/berkshire-swash/files/berkshire-swash-latin-400-normal.woff2')};font-display:swap}
@font-face{font-family:'Cinzel Decorative';font-weight:900;src:${police('@fontsource/cinzel-decorative/files/cinzel-decorative-latin-900-normal.woff2')};font-display:swap}
@font-face{font-family:'Nunito Variable';font-weight:200 1000;src:${police('@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2')};font-display:swap}
${lire('src/style.css')}`;
const js = (await build({ entryPoints: [path.join(racine, 'src/page.js')], bundle: true, format: 'iife', target: 'es2022', write: false, charset: 'utf8' })).outputFiles[0].text;

// décors livrés avec le site : une image large pour l'ordinateur, une image haute pour le téléphone
const decors = await Promise.all(JSON.parse(lire('src/decors/decors.json')).map(async ({ id, nom, neige, sol }) => {
  const [paysage, portrait] = await Promise.all(['paysage', 'portrait'].map(async (f) => ({ sol: sol[f], ...await lireFond(path.join(racine, `src/decors/${id}-${f}.jpg`), 80) })));
  return { id, nom, neige, paysage, portrait };
}));

const html = lire('src/index.html').toString()
  .replace('<!--STYLE-->', () => `<style>${css}</style>`)
  .replace('<!--SCRIPT-->', () => `<script src="donnees.js"></script>\n<script src="decors.js"></script>\n<script>${js.replace(/<\/script/g, '<\\/script')}</script>`);
fs.mkdirSync(sortie, { recursive: true });
fs.writeFileSync(path.join(sortie, 'index.html'), html);
fs.writeFileSync(path.join(sortie, 'donnees.js'), `window.DONNEES=${JSON.stringify(publie).replace(/</g, '\\u003c')};\n`);
fs.writeFileSync(path.join(sortie, 'decors.js'), `window.DECORS=${JSON.stringify(decors)};\n`);
fs.writeFileSync(path.join(sortie, '.nojekyll'), '');
fs.writeFileSync(path.join(sortie, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

console.log(`${donnees.membres.length} membres, ${donnees.fonds.length} photo(s) de fond, ${clair ? 'NON CHIFFRÉ (ne pas publier)' : 'chiffré'} : ${sortie}/`);
for (const a of alertes) console.log('  à vérifier :', a);
