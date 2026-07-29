# NOVERA — site vitrine immobilier de prestige

Site vitrine one-page pour une agence immobilière haut de gamme, avec deux
scènes 3D temps réel, un catalogue filtrable et un tunnel d’estimation en
trois étapes. Aucun framework, aucun build : on ouvre le dossier et ça tourne.

**Marque :** NOVERA — Immobilier de prestige
**Téléphone affiché :** +33 6 39 98 42 07
**Adresse :** 18 avenue Montaigne, 75008 Paris

> Site de démonstration. L’agence, les biens, les avis et les coordonnées sont
> fictifs. Le numéro appartient à la plage `06 39 98 xx xx` réservée par
> l’ARCEP aux œuvres de fiction : il ne peut appartenir à personne.

## Lancer le site

Le site utilise des modules ES et un *import map* : il faut un serveur HTTP,
`file://` ne suffit pas.

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

Hébergement statique : n’importe quel service convient (GitHub Pages, Netlify,
Cloudflare Pages…), il n’y a rien à compiler.

## Structure

```
index.html                      Toutes les sections de la page
assets/css/style.css            Design system complet (thème encre + or)
assets/js/data.js               Biens, visuels et témoignages — source unique
assets/js/main.js               Préloader, révélations, filtres, fiche, formulaire
assets/js/scene3d.js            Les deux scènes Three.js
assets/vendor/three.module.min.js  Three.js r169 embarqué (aucun CDN requis)
assets/img/fetch-images.sh      Rapatrie les visuels Higgsfield en local
```

## Les deux scènes 3D

| Scène | Où | Ce qu’elle fait |
|---|---|---|
| Skyline | Héro | Ville procédurale à graine fixe, orbite lente, parallaxe au pointeur, recul à mesure qu’on défile |
| Maquette de villa | Section « Visite 3D » | Rotation à la souris ou au doigt avec inertie, trois vues : **Extérieur**, **Coupe** (toit retiré, cloisons révélées), **Plan** |

Les deux boucles de rendu se mettent en pause dès que leur canvas sort de
l’écran, et respectent `prefers-reduced-motion`.

## Visuels

Les huit photographies d’architecture ont été générées avec **Higgsfield**
(modèle `soul_location`). Elles sont chargées depuis le CDN Higgsfield ; les
noms de trois biens du catalogue (Casa del Mirador, Penthouse du Trocadéro,
Villa des Cyprès) viennent des titres proposés par le modèle.

Pour héberger les images avec le site — recommandé, le CDN n’offrant aucune
garantie de durée :

```bash
bash assets/img/fetch-images.sh
# puis dans assets/js/data.js : remplacer la constante CDN par '../img'
```

Si une image ne se charge pas, la carte bascule sur un dégradé de marque au
lieu d’afficher un trou.

## Modifier le contenu

- **Biens** : tableau `PROPERTIES` dans `assets/js/data.js`. Une entrée ajoutée
  apparaît dans la grille, les filtres et la fiche détaillée sans rien d’autre
  à toucher. Le champ `category` doit correspondre à un `data-filter` des puces
  dans `index.html`.
- **Avis** : tableau `TESTIMONIALS`, même fichier.
- **Couleurs et typographie** : variables `:root` en tête de `style.css`.
- **Téléphone** : présent dans `index.html` (liens `tel:`, JSON-LD, pied de
  page) — un rechercher-remplacer sur `+33639984207` et `+33 6 39 98 42 07`.

## Formulaire d’estimation

Le formulaire valide chaque étape avant de laisser avancer (type de bien,
ville et surface, coordonnées avec contrôle de l’e-mail et du téléphone), puis
affiche une confirmation personnalisée. **Il n’envoie rien** : brancher un
`fetch` vers votre back-office ou un service de formulaires dans le
gestionnaire `submit` de `assets/js/main.js`.

## Accessibilité et robustesse

- Navigation au clavier, focus visible, piège à focus dans la fiche bien,
  fermeture à `Échap`.
- Sans JavaScript, la page reste entièrement lisible : ni préloader bloquant,
  ni contenu masqué en attente d’animation.
- Sans WebGL, le héro conserve son dégradé de repli et le reste fonctionne.
- Testé au clavier, au pointeur et au doigt, de 390 px à 1440 px, sans
  débordement horizontal.

## Licence des dépendances

Three.js r169 est embarqué dans `assets/vendor/` sous licence MIT
(`three-LICENSE.txt`).
