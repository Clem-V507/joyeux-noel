# Joyeux Noël

Une page de Noël pour une famille : une photo de groupe où chacun devient un personnage, trois décors au choix, et une carte par membre. Le dépôt ne contient qu'une famille fictive, dans `exemple/`.

## Préparer sa famille

Copier `exemple/` sous le nom `donnees/`, puis remplacer son contenu :

- `famille.csv` : le tableau des membres (de 1 à 20). La taille s'écrit en centimètres ou en mots (« Plutôt petite », « Très grande »), la corpulence en mots (« Mince avec un peu de ventre »).
- `textes.json` : le nom de personnage et la description de chaque membre. `titre` remplace le titre calculé.
- `personnages/` : une illustration en pied par membre, nommée `prenom-nom.png`, sans accent, sur fond transparent. Sans illustration, le site dessine un personnage costumé avec les initiales du membre.
  Si un chapeau ou des bois faussent la taille d'un personnage, `yeux` dans `textes.json` donne la hauteur de ses yeux dans l'image (0 = haut, 1 = bas).
  `stature` (en cm) règle la taille d'un personnage par rapport aux autres ; deux personnes de même taille reçoivent le même nombre. `devant: true` rapproche un personnage du premier rang, par exemple s'il tient un objet. `decalage` le pousse un peu à droite (ou à gauche, en négatif) quand un voisin cache son visage.
- `fonds/` : des photos de salles, facultatives, qui s'ajoutent aux trois décors. Dans `textes.json`, `"fonds": { "salon": { "nom": "Chez nous", "sol": 0.7 } }` indique le nom affiché et la hauteur du sol (0 = haut, 1 = bas).

Les décors et les illustrations ont été créés avec un générateur d'images, à partir de descriptions écrites. Une bonne description précise le visage, les cheveux, les lunettes, le sourire, la silhouette, le costume et la pose, et demande un fond transparent.

Types reconnus : Père Noël, Mère Noël, Renne, Lutin, Chat-pin. Caractéristiques reconnues : grognon, maladroit, à caractère, gourmand, gentil, cuisinier, sauvage, coquet, farceur, paresseux, câlin, zinzin.

## Construire

Avec Node.js 20.11 ou plus récent :

```
npm install
npm run exemple      # famille fictive, dans apercu/
npm run construire   # vraie famille, chiffrée, dans docs/
npm run cadeau -- https://COMPTE.github.io/joyeux-noel/   # liens et QR code, dans livraison/
npm test
```

GitHub Pages publie ensuite le dossier `docs/` de la branche `main`.

## Vie privée

`docs/donnees.js` contient les noms, les textes et les illustrations, chiffrés (AES-GCM). La clé se trouve dans le lien, après `#cle=` ; le navigateur ne l'envoie pas au serveur. Sans elle, la page affiche seulement un message d'accueil. Toute personne qui a le lien complet voit le site.

Le dossier `donnees/`, qui contient aussi la clé (`cle.txt`), est ignoré par Git. Il faut en garder une copie : si la clé est perdue, le QR code doit être refait.
