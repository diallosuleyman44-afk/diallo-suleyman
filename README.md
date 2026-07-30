# Express Automobile Sénégal — site vitrine 3D

Site vitrine one-page pour la vente de véhicules neufs et d’occasion à Dakar,
avec deux scènes 3D temps réel, un catalogue filtrable, un configurateur de
finitions, un simulateur de financement et un tunnel de demande en trois
étapes. Aucun framework, aucun build : on sert le dossier et ça tourne.

**Marque :** Express Automobile Sénégal
**Signature :** Confiance. Performance. Transparence.
**Promesse :** Véhicules neufs et d’occasion sélectionnés avec exigence.
**Téléphone / WhatsApp :** +221 75 630 50 95
**Marché :** Dakar et tout le Sénégal — prix en francs CFA (XOF)

> **État du stock :** le Range Rover Sport SVR 2016 et les deux Hyundai Grandeur
> HG 2016 (blanche et noire) sont des véhicules réels, avec leurs photos et
> leurs caractéristiques. Les huit autres entrées, les avis et l’adresse
> restent des exemples de démonstration : à remplacer au fur et à mesure, ou à
> supprimer avant la mise en ligne publique (voir « Modifier le contenu »).
> Le numéro de téléphone, lui, est bien celui de la marque.

## Lancer le site

Le site utilise des modules ES et un *import map* : il faut un serveur HTTP,
`file://` ne suffit pas.

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

Hébergement statique : n’importe quel service convient (GitHub Pages, Netlify,
Cloudflare Pages, un simple Apache…), il n’y a rien à compiler.

## Structure

```
index.html                         Toutes les sections + la bibliothèque d’icônes SVG
assets/css/style.css               Design system complet (charte graphite + jaune)
assets/js/data.js                  Véhicules, finitions, avis, FAQ — source unique
assets/js/main.js                  Préloader, navigation, catalogue, fiche, simulateur, formulaire
assets/js/car3d.js                 Fabrique du véhicule 3D (géométrie procédurale)
assets/js/scene3d.js               Les deux scènes Three.js
assets/img/                        Vos photos de véhicules
assets/vendor/three.module.min.js  Three.js r169 embarqué (aucun CDN requis)
```

## Respect de la charte

| Élément de la charte | Où il se retrouve dans le site |
|---|---|
| Monogramme (trois lames formant le E) | En-tête, préloader, favicon, gabarits photo, calandre 3D (trois lames chromées) |
| Graphite `#0D0D0D`, Matte `#1A1A1A`, Iron `#A4A4A4` | Fonds, cartes, textes secondaires |
| Jaune Signature `#FFC107` | Boutons, accents, anneau de plateau, étriers de frein 3D |
| Blanc Pearl `#FFFFFF`, Or Soft `#D4AF37` | Peintures du configurateur |
| Sora (titres et chiffres), Manrope (intertitres, textes), Inter (légendes) | `--head`, `--body`, `--caption` dans `style.css` |
| Système d’icônes (confiance, performance, transparence, qualité, accompagnement, garantie) | Section « Nos engagements », redessinées en SVG |
| Motif géométrique en lames diagonales | Voile du héro, cartes « étape », gabarits photo |
| Matières (jaune, noir gloss, métal brossé, nacré) | Les cinq finitions du configurateur 3D |
| Mots-clés premium / moderne / humain / Sénégal | Bandeau défilant sous le héro |

## Les deux scènes 3D

| Scène | Où | Ce qu’elle fait |
|---|---|---|
| Plateau tournant | Héro | Le véhicule tourne lentement sur un plateau de showroom, traînées de vitesse et poussière en suspension, parallaxe au pointeur, recul de la caméra au défilement |
| Configurateur | Section « Configurateur 3D » | Rotation à la souris ou au doigt avec inertie, cinq peintures, deux jantes, finition mate, feux commutables, quatre points de vue (3/4, profil, arrière, zénith) |

Le véhicule n’est pas un fichier `.glb` téléchargé : il est **construit par le
code** dans `car3d.js` (profil de caisse extrudé, galbe appliqué sommet par
sommet, roues, optiques, plaques). Conséquences pratiques :

- rien à charger avant que le héro s’anime, y compris sur une connexion mobile ;
- la peinture, les jantes et les feux se pilotent en une ligne ;
- la même fabrique alimente les deux scènes, donc le véhicule du héro est
  exactement celui que le visiteur manipule ensuite.

L’environnement de studio (les reflets longs sur la carrosserie) est lui aussi
généré à la volée : quelques panneaux lumineux dans une boîte sombre, précalculés
en carte d’environnement. Aucun fichier HDR à héberger.

Les deux boucles de rendu se mettent en pause dès que leur canvas sort de
l’écran, la densité de pixels est plafonnée à 2, et `prefers-reduced-motion`
coupe les animations.

## Ajouter les photos des véhicules

C’est prévu pour se faire **un véhicule à la fois**, sans rien casser :

1. Déposer les fichiers dans `assets/img/` (WebP, 1400 px sur le grand côté).
   Le portrait est accepté : la fiche affiche la photo entière sur un fond
   flouté tiré d’elle-même, plutôt que de la rogner.
2. Dans `assets/js/data.js`, lister les photos du véhicule. **La première sert
   de couverture** sur la carte du catalogue — choisir la meilleure vue
   extérieure :

```js
{
  id: 'grandeur-2016',
  …
  images: [
    { src: './assets/img/grandeur-2016-avant.webp', alt: 'Face avant de la Hyundai Grandeur 2016 blanche' },
    { src: './assets/img/grandeur-2016-arriere.webp', alt: 'Face arrière de la Hyundai Grandeur 2016' },
  ],
}
```

Le texte `alt` décrit la photo pour les moteurs de recherche et les lecteurs
d’écran ; à défaut, la marque et le modèle sont utilisés.

Tant que `images` est vide, la carte affiche le gabarit de marque (motif
diagonal + monogramme + « Photo à venir ») : la page reste présentable, il n’y a
jamais de trou. Si un fichier est renseigné mais introuvable, la carte retombe
automatiquement sur ce même gabarit.

À partir de deux photos, la carte annonce leur nombre et la fiche affiche la
galerie : vignettes cliquables, compteur, et navigation aux flèches ← →.

Pour convertir un lot de photos (avec `cwebp`, paquet `webp`) :

```bash
for f in *.jpg; do cwebp -q 82 -resize 1400 0 "$f" -o "${f%.jpg}.webp"; done
```

## Modifier le contenu

- **Véhicules** : tableau `VEHICLES` dans `assets/js/data.js`. Une entrée ajoutée
  apparaît dans la grille, les filtres et la fiche détaillée sans rien d’autre à
  toucher. `state` vaut `neuf` ou `occasion` ; `type` vaut `suv`, `berline`,
  `pickup` ou `citadine` — ce sont les clés utilisées par les filtres. La
  motorisation s’écrit dans `engine` (cylindrée, ex. `'2.0 L'`) ou dans `power`
  (puissance, ex. `'204 ch'`) : la fiche affiche l’un ou l’autre. `color` ajoute
  la teinte aux puces et au message WhatsApp ; `negotiable: true` remplace
  « Prix ferme » par « Prix à débattre » sur la fiche.
- **Filtres** : tableau `FILTERS`, chaque puce porte son propre test.
- **Finitions du configurateur** : tableau `FINISHES` (libellé, pastille CSS,
  couleur 3D, métal et rugosité).
- **Avis et FAQ** : tableaux `TESTIMONIALS` et `FAQ`.
- **Coordonnées** : objet `BRAND` pour le JavaScript. Elles apparaissent aussi
  en clair dans `index.html` (liens `tel:`, `wa.me`, JSON-LD, pied de page,
  barre mobile) — deux rechercher-remplacer suffisent : `221756305095` et
  `75 630 50 95`.
- **Couleurs et typographie** : variables `:root` en tête de `style.css`.

## Conversion : où partent les visiteurs

Chaque chemin se termine par une action joignable, WhatsApp en priorité — c’est
le canal réellement utilisé au Sénégal.

| Point de contact | Ce qui part |
|---|---|
| En-tête, barre mobile, CTA final | Message WhatsApp générique pré-rempli |
| Fiche véhicule | « Je suis intéressé(e) par la *Toyota RAV4 2024* affichée à *32 500 000 FCFA*… » |
| Configurateur | La configuration affichée (peinture + jantes) |
| Simulateur de financement | Prix, apport, durée et mensualité calculée |
| Formulaire en trois étapes | Récapitulatif complet de la demande |

Le formulaire valide chaque étape avant de laisser avancer (type et état,
budget et échéance, coordonnées avec contrôle du téléphone et de l’e-mail), puis
affiche une confirmation personnalisée. **Il n’envoie rien à un serveur** :
brancher un `fetch` vers votre back-office ou un service de formulaires dans le
gestionnaire `submit` de `assets/js/main.js`, juste avant `show('done')`.

## Simulateur de financement

Mensualités constantes, hors assurance et frais de dossier :
`M = C × t / (1 − (1 + t)^−n)`, avec `t` le taux mensuel et `n` la durée. Le cas
« taux nul » est traité à part. La mention légale sous le résultat rappelle que
seul l’organisme financeur émet une offre ferme — à conserver.

## Accessibilité et robustesse

- Navigation au clavier, focus visible, piège à focus dans la fiche véhicule,
  fermeture à `Échap`. Le configurateur se pilote aux flèches du clavier.
- Sans JavaScript, la page reste entièrement lisible : ni préloader bloquant,
  ni contenu masqué en attente d’animation.
- Sans WebGL, le héro conserve son fond de marque et le configurateur affiche un
  message de repli ; tout le reste fonctionne.
- Vérifié sans débordement horizontal de 390 px à 1440 px.

## Polices

Sora, Manrope et Inter sont chargées depuis Google Fonts, avec repli sur les
polices système. Pour un site totalement autonome (ou si Google Fonts est lent
depuis le Sénégal), télécharger les `.woff2` dans `assets/fonts/` et remplacer le
`<link>` de `index.html` par des règles `@font-face`.

## Licence des dépendances

Three.js r169 est embarqué dans `assets/vendor/` sous licence MIT
(`three-LICENSE.txt`).
