/* IMMO PLUS — Catalogue de biens (Dakar et Petite-Côte).
   Les visuels sont générés via Higgsfield (modèle soul_location) et servis
   depuis le CDN. Pour passer en images locales : voir assets/img/fetch-images.sh
   puis remplacer CDN par './assets/img'. */

const CDN =
  'https://d8j0ntlcm91z4.cloudfront.net/user_3H5fvobqtYumK8Ctvd5ZfFNWf0D';

export const IMAGES = {
  hero: `${CDN}/hf_20260729_113722_f563b9b3-bb2d-4693-9adb-019c5574e61c.png`,
  penthouse: `${CDN}/hf_20260729_113725_425d3bdb-9ce0-4a2e-943b-4778d46a3259.png`,
  filaos: `${CDN}/hf_20260729_113728_30b0767d-82a9-40fe-8e0b-6f9201d8be8b.png`,
  plateau: `${CDN}/hf_20260729_113731_a7179f97-4ff4-4281-ac82-059d49164eb2.png`,
  saly: `${CDN}/hf_20260729_141546_533946e9-b57d-49aa-8def-6484cec74b2b.png`,
  cuisine: `${CDN}/hf_20260729_113742_535cb65f-71a3-42be-bae1-3f689eee6a35.png`,
  marbre: `${CDN}/hf_20260729_113744_35b6b4c1-196f-4a9e-81a6-d4dba3f942f7.png`,
  suite: `${CDN}/hf_20260729_113747_9bbb60de-3715-44a4-b663-1be3b839b497.png`,
};

/* Prix en francs CFA (XOF). Parité fixe : 1 € = 655,957 FCFA. */
export const PROPERTIES = [
  {
    id: 'oceane',
    name: 'Villa Océane',
    city: 'Les Almadies',
    region: 'Dakar',
    category: 'villa',
    price: 850000000,
    surface: 420,
    rooms: 8,
    beds: 6,
    image: IMAGES.hero,
    tag: 'Exclusivité',
    highlight: 'Piscine à débordement · Vue Atlantique',
    description:
      'Architecture contemporaine face à l’océan, façade toute hauteur et bassin miroir ouvert sur le large. Groupe électrogène et forage indépendants.',
  },
  {
    id: 'corniche',
    name: 'Penthouse Corniche',
    city: 'Fann Résidence',
    region: 'Dakar',
    category: 'penthouse',
    price: 520000000,
    surface: 265,
    rooms: 6,
    beds: 4,
    image: IMAGES.penthouse,
    tag: 'Nouveauté',
    highlight: 'Terrasse 90 m² · Vue Corniche Ouest',
    description:
      'Dernier étage entièrement repensé, baies panoramiques et réception ouverte sur la baie. Deux places de parking sécurisées.',
  },
  {
    id: 'filaos',
    name: 'Villa des Filaos',
    city: 'Ngor',
    region: 'Dakar',
    category: 'villa',
    price: 1200000000,
    surface: 540,
    rooms: 11,
    beds: 7,
    image: IMAGES.filaos,
    tag: 'Signature',
    highlight: 'Pieds dans l’eau · Terrain de 4 000 m²',
    description:
      'Propriété de front de mer, pierre blanche et bois sombre, terrasses en cascade jusqu’à la crique privée. Titre foncier en règle.',
  },
  {
    id: 'plateau',
    name: 'Duplex du Plateau',
    city: 'Plateau',
    region: 'Dakar',
    category: 'appartement',
    price: 310000000,
    surface: 210,
    rooms: 5,
    beds: 3,
    image: IMAGES.plateau,
    tag: 'Off-market',
    highlight: 'Immeuble colonial rénové · Parquet d’origine',
    description:
      'Étage noble dans un immeuble de caractère restauré, hauteur sous plafond 3,60 m et réception en enfilade. À deux pas des institutions.',
  },
  {
    id: 'saly',
    name: 'Résidence Saly',
    city: 'Saly Portudal',
    region: 'Petite-Côte',
    category: 'residence',
    price: 380000000,
    surface: 350,
    rooms: 9,
    beds: 6,
    image: IMAGES.saly,
    tag: 'Rendement locatif',
    highlight: 'Bord de plage · Résidence sécurisée',
    description:
      'Villa balnéaire avec terrasses ombragées et piscine, dans un domaine gardienné. Forte demande en location saisonnière.',
  },
  {
    id: 'mermoz',
    name: 'Villa Mermoz',
    city: 'Mermoz',
    region: 'Dakar',
    category: 'villa',
    price: 480000000,
    surface: 310,
    rooms: 7,
    beds: 5,
    image: IMAGES.cuisine,
    tag: 'Rénové',
    highlight: 'Cuisine signature · Jardin plein sud',
    description:
      'Maison de famille repensée par un architecte d’intérieur, matériaux nobles et volumes traversants. Quartier calme et central.',
  },
  {
    id: 'ngor-suite',
    name: 'Suite Ngor',
    city: 'Ngor Almadies',
    region: 'Dakar',
    category: 'appartement',
    price: 210000000,
    surface: 190,
    rooms: 4,
    beds: 3,
    image: IMAGES.suite,
    tag: 'Vue océan',
    highlight: 'Premier rang · Lever de soleil sur l’île de Ngor',
    description:
      'Appartement d’angle en front de mer, palette naturelle et lumière rasante du matin. Livré meublé sur demande.',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Vendue en dix-sept jours, au prix demandé. La visite 3D a filtré les curieux : seuls des acquéreurs sérieux se sont déplacés.',
    author: 'Aïssatou D.',
    role: 'Vendeuse — Villa, Ngor',
  },
  {
    quote:
      'Nous cherchions depuis un an depuis l’étranger. IMMO PLUS nous a présenté trois biens off-market en une semaine ; le deuxième était le bon.',
    author: 'Moussa & Fatou S.',
    role: 'Acquéreurs — Almadies',
  },
  {
    quote:
      'Un interlocuteur unique, des chiffres clairs, aucune approximation. L’estimation initiale était à 2 % du prix final.',
    author: 'Ibrahima F.',
    role: 'Vendeur — Résidence, Saly',
  },
];
