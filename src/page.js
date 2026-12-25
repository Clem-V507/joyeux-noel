import { dessiner, esc } from './personnages.js';
import { decorsLivres, dessinerDecor, teintes, voile } from './decors.js';
import { composer, dimensions, nomsDeFamille, orner, FORMATS, SOL } from './scene.js';
import { dechiffrer } from './chiffre.js';

const $ = (id) => document.getElementById(id);
const TEINTES = ['#f6d7cf', '#cfe6d8', '#fbe3b0', '#cfe2f0'];
const calme = matchMedia('(prefers-reduced-motion: reduce)');
let donnees, fonds, fond, W, H; // W x H : dimensions du dessin à l'écran

const nomDuMembre = (m) => [m.prenom, m.nom].filter(Boolean).join(' ');

function groupe(id, W, H) {
  return composer(donnees.membres, W, H).map(({ m, x, y, s }) => {
    const i = donnees.membres.indexOf(m);
    return `<g class="perso" data-i="${i}" tabindex="0" role="link" aria-label="${esc(m.personnage)}, ${esc(nomDuMembre(m))}. Voir sa carte." transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})"><g class="mouv">${dessiner(m, id + i)}</g></g>`;
  }).join('');
}

const svg = (W, H, contenu, attr = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${attr}>${contenu}</svg>`;

/** Le décor couvre toute la première page : titre, photo et boutons. Son sol s'aligne sur les pieds du groupe. */
function afficherDecor() {
  const page = $('photo').getBoundingClientRect(), y = (el, part) => { const b = el.getBoundingClientRect(); return b.top - page.top + b.height * part; };
  const k = 1000 / Math.min(page.width, page.height), L = page.width * k, HT = page.height * k;
  const cadre = document.querySelector('.cadre');
  const [haut, bas] = teintes(fond, L, HT), style = document.documentElement.style;
  style.setProperty('--haut', haut);
  style.setProperty('--bas', bas);
  document.querySelector('meta[name=theme-color]').content = haut;
  $('decor').innerHTML = svg(L, HT, dessinerDecor(fond, L, HT, 'd', y(cadre, SOL) * k)
    + voile(fond, L, HT, 'f', { pieds: y(cadre, 0.8) * k, boutons: y($('fonds'), 0.5) * k }), 'aria-hidden="true" preserveAspectRatio="none"');
}

function afficherScene() {
  afficherDecor();
  const zone = $('scene').getBoundingClientRect();
  const [w, h] = dimensions(zone.width, zone.height);
  if (W && Math.abs(w / h / (W / H) - 1) < 0.02) return;
  [W, H] = [w, h];
  $('scene').innerHTML = svg(W, H, groupe('p', W, H), `role="group" aria-label="La photo de famille" preserveAspectRatio="xMidYMax meet"`);
  masquerBulle();
}

function choisirFond(f) {
  fond = f;
  afficherDecor();
  for (const b of $('fonds').children) b.setAttribute('aria-pressed', b.dataset.id === f.id);
}

// --- info-bulle et accès aux cartes
let actif = null;
function montrerBulle(g) {
  if (actif === g) return;
  masquerBulle();
  actif = g;
  g.classList.add('actif');
  $('scene').classList.add('choix');
  const m = donnees.membres[g.dataset.i];
  const b = $('bulle');
  b.innerHTML = `${esc(m.personnage)}<small>Voir sa carte</small>`;
  b.hidden = false;
  const c = document.querySelector('.cadre').getBoundingClientRect();
  const r = g.querySelector('.tete, .contour, .souffle').getBoundingClientRect();
  const demi = b.offsetWidth / 2 + 4;
  b.style.left = `${Math.max(demi, Math.min(c.width - demi, r.left + r.width / 2 - c.left))}px`;
  b.style.top = `${r.top - c.top - 4}px`;
}
function masquerBulle() {
  actif?.classList.remove('actif');
  actif = null;
  $('scene').classList.remove('choix');
  $('bulle').hidden = true;
}
let secours;
function defiler(el, block) {
  clearTimeout(secours);
  const avant = el.getBoundingClientRect().top;
  el.scrollIntoView({ behavior: calme.matches ? 'auto' : 'smooth', block });
  // certains navigateurs intégrés aux applications ignorent le défilement animé : on y va alors directement
  secours = setTimeout(() => { if (Math.abs(el.getBoundingClientRect().top - avant) < 4) el.scrollIntoView({ behavior: 'auto', block }); }, 350);
}
function ouvrirCarte(i) {
  masquerBulle();
  const carte = $(`carte-${i}`);
  defiler(carte, 'center');
  carte.focus({ preventScroll: true });
  carte.classList.remove('vedette');
  void carte.offsetWidth;
  carte.classList.add('vedette');
  // le geste attend que le défilement ait amené la carte à l'écran
  setTimeout(() => jouerGeste(carte), 700);
}

/** Joue une seule fois le geste du personnage ; un geste en cours n'est pas interrompu. */
function jouerGeste(carte) { carte.classList.add('geste'); }
function brancherCartes() {
  for (const c of $('cartes').children) {
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') jouerGeste(c); });
    c.addEventListener('click', () => jouerGeste(c));
    c.addEventListener('animationend', (e) => { if (e.animationName.startsWith('geste-')) c.classList.remove('geste'); });
  }
}

function brancherScene() {
  const s = $('scene');
  const cible = (e) => e.target.closest?.('.perso');
  let dejaMontre = false;
  s.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') cible(e) ? montrerBulle(cible(e)) : masquerBulle(); });
  s.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') masquerBulle(); });
  s.addEventListener('pointerdown', (e) => { const g = cible(e); dejaMontre = e.pointerType === 'mouse' || (g && g === actif); });
  s.addEventListener('click', (e) => {
    const g = cible(e);
    if (!g) return masquerBulle();
    // au doigt : premier appui = info-bulle, second = carte
    if (dejaMontre) ouvrirCarte(g.dataset.i); else montrerBulle(g);
  });
  s.addEventListener('focusin', (e) => { const g = cible(e); if (g?.matches(':focus-visible')) montrerBulle(g); });
  s.addEventListener('focusout', masquerBulle);
  s.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && cible(e)) { e.preventDefault(); ouvrirCarte(cible(e).dataset.i); } });
}

// --- cartes
function afficherCartes() {
  $('cartes').innerHTML = donnees.membres.map((m, i) => ({ m, i }))
    .sort((a, b) => a.m.animal - b.m.animal || a.m.generation - b.m.generation || a.i - b.i)
    .map(({ m, i }, rang) => {
      const h = (m.image ? m.hauteur : m.type === 'chat' ? 300 : m.hauteur + 100) + 58;
      return `<li class="carte" id="carte-${i}" tabindex="-1" style="--fond:${TEINTES[(rang + Math.floor(rang / 4)) % 4]}"><div class="dessin">${svg(400, h, `<g transform="translate(200 ${h - 18})">${dessiner(m, 'c' + i)}</g>`, `role="img" aria-label="${esc(nomDuMembre(m))} en ${esc(m.personnage)}"`)}</div><div class="texte"><h3>${esc(m.personnage)}</h3><p class="membre">${esc(nomDuMembre(m))}${m.surnom ? ` <span>« ${esc(m.surnom)} »</span>` : ''}</p><p class="description">${esc(m.description)}</p></div></li>`;
    }).join('');
}

// --- téléchargement : image fixe, avec le titre, sans les boutons
const charger = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
async function fabriquerImage() {
  const portrait = W < H;
  const [L, HI] = FORMATS[portrait ? 'portrait' : 'paysage'];
  const e = 2, marge = 40;
  await Promise.all([document.fonts.load('60px "Berkshire Swash"'), document.fonts.load('900 60px "Cinzel Decorative"')]).catch(() => {});
  const cv = document.createElement('canvas');
  const x = cv.getContext('2d');
  // titre : lignes coupées entre les mots, jamais dans un nom composé
  const taille = portrait ? 62 : 66;
  const police = (m) => { x.font = m.nom ? `900 ${taille * 0.84}px "Cinzel Decorative", Georgia, serif` : `${taille}px "Berkshire Swash", Georgia, serif`; };
  const mots = donnees.titre ? donnees.titre.split(' ').map((t) => ({ t })) : ['Joyeux', 'Noël', 'à', 'toute', 'la', 'famille'].map((t) => ({ t })).concat(nomsDeFamille(donnees.membres).map((t, i, l) => ({ t: orner(t) + (i < l.length - 1 ? '\u2002–' : ''), nom: true, saut: !i })), { t: '!' });
  const esp = (a, b) => (a.nom || b.nom ? taille * 0.46 : taille * 0.26);
  for (const m of mots) { police(m); m.l = x.measureText(m.t).width; }
  const couper = (max) => {
    const lignes = [[]];
    let l = 0;
    for (const m of mots) {
      const cour = lignes.at(-1), ajout = cour.length ? esp(cour.at(-1), m) + m.l : m.l;
      if (cour.length && (m.saut || l + ajout > max)) { lignes.push([m]); l = m.l; } else { cour.push(m); l += ajout; }
    }
    return lignes;
  };
  // lignes équilibrées : la largeur la plus courte qui garde le même nombre de lignes
  let lignes = couper(L - 60);
  for (let max = L - 80; max > L / 3; max -= 20) {
    const essai = couper(max);
    if (essai.length > lignes.length) break;
    lignes = essai;
  }
  const haut = marge + lignes.length * taille * 1.16 + 30;
  cv.width = L * e;
  cv.height = (haut + HI) * e;
  x.scale(e, e);
  // le décor passe aussi derrière le titre
  const HT = haut + HI;
  const contenu = dessinerDecor(fond, L, HT, 'd', haut + HI * SOL) + voile(fond, L, HT, 'f', { pieds: haut + HI * 0.86, boutons: HT + HI * 0.12 }) + `<g transform="translate(0 ${haut})">${groupe('p', L, HI)}</g>`;
  const image = await charger(URL.createObjectURL(new Blob([svg(L, HT, contenu, `width="${L * e}" height="${HT * e}"`)], { type: 'image/svg+xml' })));
  const safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  // Safari dessine parfois le SVG avant d'avoir décodé les photos qu'il contient : on redessine.
  for (let i = 0; i < (safari ? 4 : 1); i++) {
    if (i) await new Promise((r) => setTimeout(r, 250));
    x.drawImage(image, 0, 0, L, HT);
  }
  x.shadowColor = '#1a0a04';
  x.shadowBlur = 26;
  x.textBaseline = 'alphabetic';
  lignes.forEach((li, n) => {
    const larg = li.reduce((s, m, i) => s + m.l + (i ? esp(li[i - 1], m) : 0), 0);
    let px = (L - larg) / 2;
    li.forEach((m, i) => { if (i) px += esp(li[i - 1], m); x.fillStyle = m.nom ? '#ffd66b' : '#fff8ea'; police(m); for (let k = 0; k < 3; k++) x.fillText(m.t, px, marge + taille * 0.85 + n * taille * 1.16); px += m.l; });
  });
  return new Promise((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error('image vide'))), 'image/png'));
}
async function telecharger() {
  const b = $('telecharger');
  b.disabled = true;
  b.textContent = 'Préparation…';
  try {
    const blob = await fabriquerImage();
    const nom = 'joyeux-noel.png';
    if (window.ENREGISTRER) { if (!(await window.ENREGISTRER(nom, blob))) montrerImage(blob); }
    else {
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: nom });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
    b.textContent = 'Télécharger la photo';
  } catch (err) {
    console.error(err);
    b.textContent = 'Échec, réessaie';
  }
  b.disabled = false;
}
/** Secours quand le téléchargement direct est impossible : l'image s'affiche en grand. */
function montrerImage(blob) {
  $('apercu-i').src = URL.createObjectURL(blob);
  $('apercu').showModal();
}

function demarrer(d) {
  donnees = d;
  donnees.membres.forEach((m) => { m.initiales = (m.prenom?.[0] || '') + (m.nom?.[0] || ''); });
  fonds = [...(d.fonds || []), ...decorsLivres()];
  fond = fonds.find((f) => f.id === d.fondInitial) || fonds[0];
  const noms = nomsDeFamille(d.membres);
  $('titre').innerHTML = d.titre ? esc(d.titre) : `Joyeux Noël à toute la famille <span class="noms">${noms.map((n, i) => `<span class="nom">${esc(orner(n))}${i < noms.length - 1 ? ' <span class="tiret">–</span>' : ''}</span>`).join(' ')} <span class="fin">!</span></span>`;
  document.title = d.titre || `Joyeux Noël à toute la famille ${noms.join(' – ')} !`;
  $('fonds').innerHTML = fonds.map((f, i) => `<button type="button" data-id="${esc(f.id)}" aria-pressed="${f === fond}">${svg(1600, 1000, dessinerDecor(f, 1600, 1000, 'v' + i), 'aria-hidden="true"')}<span>${esc(f.nom)}</span></button>`).join('');
  $('accueil').hidden = true;
  $('site').hidden = false;
  afficherScene();
  afficherCartes();
  brancherScene();
  brancherCartes();
  $('fonds').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choisirFond(fonds.find((f) => f.id === b.dataset.id)); });
  $('telecharger').addEventListener('click', telecharger);
  $('fermer').addEventListener('click', () => $('apercu').close());
  new ResizeObserver(afficherScene).observe($('photo'));
  const fl = $('fleche');
  const sens = () => {
    const bas = $('famille').getBoundingClientRect().top < innerHeight * 0.5;
    fl.classList.toggle('haut', bas);
    fl.setAttribute('aria-label', bas ? 'Revenir à la photo de famille' : 'Voir les personnages');
  };
  addEventListener('scroll', sens, { passive: true });
  addEventListener('resize', sens);
  sens();
  fl.addEventListener('click', () => defiler(fl.classList.contains('haut') ? $('photo') : $('famille'), 'start'));
}

async function ouvrir() {
  const d = window.DONNEES;
  if (d.membres) return demarrer(d);
  const cle = new URLSearchParams(location.hash.slice(1)).get('cle');
  $('accueil').hidden = false;
  if (!cle) return;
  try { demarrer(await dechiffrer(d, cle)); } catch (e) {
    console.error(e);
    $('message').textContent = 'Le lien semble incomplet. Scanne de nouveau le QR code de la carte, ou recopie le lien en entier.';
  }
}
ouvrir();
// lien complet collé alors que la page est déjà ouverte
addEventListener('hashchange', () => { if (!donnees) location.reload(); });
