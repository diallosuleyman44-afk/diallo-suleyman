# IMMO PLUS — site vitrine immobilier de prestige

Site vitrine one-page pour une agence immobilière haut de gamme, avec deux
scènes 3D temps réel, un catalogue filtrable et un tunnel d’estimation en
trois étapes. Aucun framework, aucun build : on ouvre le dossier et ça tourne.

**Marque :** IMMO PLUS — Immobilier de prestige
**Téléphone affiché :** 77 000 00 00 (`+221 77 000 00 00`)
**Adresse :** Route des Almadies, Dakar, Sénégal
**Marché :** Dakar et Petite-Côte — prix en francs CFA (XOF)

> Site de démonstration : l’agence, les biens et les avis sont fictifs.
>
> **Le numéro est un espace réservé à remplacer par le vôtre.** Contrairement
> à la France, le Sénégal n’a pas de plage de numéros réservée à la fiction ;
> `77 000 00 00` a donc été choisi parce qu’aucun opérateur n’attribue cette
> séquence — le site peut être publié sans faire sonner le téléphone d’un
> inconnu. Voir « Modifier le contenu » pour le remplacer.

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

Les photographies d’architecture ont été générées avec **Higgsfield**
(modèle `soul_location`) et sont chargées depuis le CDN Higgsfield.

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
- **Téléphone** : présent uniquement dans `index.html` (liens `tel:`, JSON-LD,
  navigation, pied de page, barre mobile). Deux rechercher-remplacer suffisent :
  `+221770000000` pour les liens `tel:` et `77 000 00 00` pour l’affichage.
- **Prix** : champ `price` de chaque bien, en francs CFA sans séparateur. Les
  cartes affichent une forme courte (« 850 M FCFA »), la fiche le montant exact
  — voir `prixCourt` et `prixExact` dans `main.js`.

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

## Devise

Les prix sont en **francs CFA (XOF)**, parité fixe `1 € = 655,957 FCFA`. Pour
repasser à une autre devise, il suffit de modifier `prixCourt` et `prixExact`
en tête de `assets/js/main.js` — le reste du site n’en sait rien.

## Licence des dépendances

Three.js r169 est embarqué dans `assets/vendor/` sous licence MIT
(`three-LICENSE.txt`).
