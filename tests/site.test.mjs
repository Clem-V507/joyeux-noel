import test from 'node:test';
import assert from 'node:assert/strict';
import { composer, dimensions, nomsDeFamille } from '../src/scene.js';
import { dessiner } from '../src/personnages.js';
import { chiffrer, dechiffrer, nouvelleCle } from '../src/chiffre.js';
import { lireCsv, lireDonnees, silhouette, taille } from '../outils/donnees.mjs';

const porteurs = (nom, generation, n) => Array.from({ length: n }, () => ({ nom, generation }));

test('titre : génération, puis nombre de porteurs, puis alphabet, sans les animaux', () => {
  const f = [...porteurs('LEROY', 2, 6), ...porteurs('DUPONT', 1, 4), ...porteurs('MARTIN', 1, 5)];
  assert.deepEqual(nomsDeFamille(f), ['MARTIN', 'DUPONT', 'LEROY']);
  assert.deepEqual(nomsDeFamille([...porteurs('B', 1, 1), ...porteurs('A', 1, 1), { nom: 'CHAT', generation: 1, animal: true }]), ['A', 'B']);
});

test('tableau : virgules, points-virgules et guillemets', () => {
  assert.equal(lireCsv('Prénom,Taille\nZoé,"1,68"')[0].taille, '1,68');
  assert.equal(lireCsv('\uFEFFPrénom;Type de personnage\r\nZoé;Lutine\r\n')[0]['type-de-personnage'], 'Lutine');
});

test('silhouette : les mots du tableau deviennent des cotes', () => {
  assert.equal(taille('1,68'), 168);
  assert.ok(taille('Très grande') > taille('Grand') && taille('Grande') > taille('Moyenne') && taille('Moyenne') > taille('Plutôt petite'));
  assert.equal(silhouette('Mince avec beaucoup de ventre').ventre, 2);
  assert.ok(silhouette('Assez ronde').l > silhouette('Mince').l);
});

test('scène : de 1 à 20 membres, chacun une fois, dans le cadre, aucun visage caché', () => {
  const types = ['pere-noel', 'mere-noel', 'renne', 'lutin', 'lutin', 'renne', 'lutin'];
  for (const [l, h] of [[1600, 1000], [1000, 1250], [390, 470], [768, 800], [2600, 1000]]) for (let n = 1; n <= 20; n++) {
    const membres = Array.from({ length: n }, (_, i) => ({ type: i % 6 === 5 ? 'chat' : types[i % 7], generation: 1 + (i % 3), corps: (i * 37) % 60, hauteur: i % 6 === 5 ? 230 : 400 + ((i * 37) % 100) }));
    const [W, H] = dimensions(l, h), format = `${W}x${H}`;
    const place = composer(membres, W, H);
    assert.equal(new Set(place.map((q) => q.m)).size, n);
    const tete = (q) => q.m.type === 'chat' ? { x: q.x, y: q.y - q.m.hauteur * 0.6 * q.s, r: 47 * q.s, h: 66 * q.s } : { x: q.x, y: q.y - (q.m.hauteur - 78) * q.s, r: 53 * q.s, h: 69 * q.s };
    place.forEach((q, i) => {
      const a = tete(q);
      assert.ok(a.x - a.h >= 0 && a.x + a.h <= W && q.y <= H && a.y - 90 * q.s >= 0, `${format} ${n} : hors cadre`);
      for (const d of place.slice(i + 1)) {
        const b = tete(d);
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= (a.r + b.h) * 0.93, `${format}, ${n} membres : visage caché`);
      }
    });
  }
});

test('chiffrement : illisible sans la bonne clé', async () => {
  const cle = nouvelleCle();
  const c = await chiffrer({ nom: 'Zoé MARTIN' }, cle);
  assert.ok(!JSON.stringify(c).includes('MARTIN'));
  assert.deepEqual(await dechiffrer(c, cle), { nom: 'Zoé MARTIN' });
  await assert.rejects(dechiffrer(c, nouvelleCle()));
});

test('famille fictive : complète, sans âge ni taille publiés', async () => {
  const { donnees, alertes } = await lireDonnees('exemple');
  assert.equal(donnees.membres.length, 12);
  assert.ok(alertes.every((a) => a.includes('illustration')));
  for (const m of donnees.membres) {
    const mots = m.description.split(/\s+/).length;
    assert.ok(mots >= 25 && mots <= 45, `${m.prenom} : ${mots} mots`);
    assert.ok(!('age' in m) && !('taille' in m) && !('corpulence' in m));
    assert.ok(!/NaN|undefined/.test(dessiner({ ...m, initiales: 'AB' }, 'x')), m.prenom);
  }
});
