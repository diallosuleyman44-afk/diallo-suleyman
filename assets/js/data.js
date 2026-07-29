/* NOVERA — Catalogue de biens.
   Les visuels sont générés via Higgsfield (modèle soul_location) et servis
   depuis le CDN. Pour passer en images locales : voir assets/img/fetch-images.sh
   puis remplacer CDN par './assets/img'. */

const CDN =
  'https://d8j0ntlcm91z4.cloudfront.net/user_3H5fvobqtYumK8Ctvd5ZfFNWf0D';

export const IMAGES = {
  hero: `${CDN}/hf_20260729_113722_f563b9b3-bb2d-4693-9adb-019c5574e61c.png`,
  penthouse: `${CDN}/hf_20260729_113725_425d3bdb-9ce0-4a2e-943b-4778d46a3259.png`,
  cypres: `${CDN}/hf_20260729_113728_30b0767d-82a9-40fe-8e0b-6f9201d8be8b.png`,
  haussmann: `${CDN}/hf_20260729_113731_a7179f97-4ff4-4281-ac82-059d49164eb2.png`,
  chalet: `${CDN}/hf_20260729_113739_b2ec92a2-ea36-49e1-9d96-8f53af3acf68.png`,
  cuisine: `${CDN}/hf_20260729_113742_535cb65f-71a3-42be-bae1-3f689eee6a35.png`,
  marbre: `${CDN}/hf_20260729_113744_35b6b4c1-196f-4a9e-81a6-d4dba3f942f7.png`,
  suite: `${CDN}/hf_20260729_113747_9bbb60de-3715-44a4-b663-1be3b839b497.png`,
};

export const PROPERTIES = [
  {
    id: 'mirador',
    name: 'Casa del Mirador',
    city: 'Saint-Jean-Cap-Ferrat',
    region: 'Côte d’Azur',
    category: 'villa',
    price: 8950000,
    surface: 420,
    rooms: 8,
    beds: 6,
    image: IMAGES.hero,
    tag: 'Exclusivité',
    highlight: 'Piscine à débordement · Vue mer 180°',
    description:
      'Architecture contemporaine posée sur la roche, façade toute hauteur et bassin miroir face à la Méditerranée.',
  },
  {
    id: 'trocadero',
    name: 'Penthouse du Trocadéro',
    city: 'Paris 16ᵉ',
    region: 'Paris',
    category: 'penthouse',
    price: 6400000,
    surface: 265,
    rooms: 6,
    beds: 4,
    image: IMAGES.penthouse,
    tag: 'Nouveauté',
    highlight: 'Terrasse 90 m² · Vue Tour Eiffel',
    description:
      'Dernier étage entièrement repensé, baies panoramiques et réception ouverte sur le ciel parisien.',
  },
  {
    id: 'cypres',
    name: 'Villa des Cyprès',
    city: 'Cap d’Antibes',
    region: 'Côte d’Azur',
    category: 'villa',
    price: 12500000,
    surface: 540,
    rooms: 11,
    beds: 7,
    image: IMAGES.cypres,
    tag: 'Signature',
    highlight: 'Pieds dans l’eau · Parc de 4 000 m²',
    description:
      'Propriété de front de mer, pierre blanche et bois sombre, terrasses en cascade jusqu’à la crique privée.',
  },
  {
    id: 'haussmann',
    name: 'Appartement Faubourg',
    city: 'Paris 8ᵉ',
    region: 'Paris',
    category: 'appartement',
    price: 4750000,
    surface: 210,
    rooms: 5,
    beds: 3,
    image: IMAGES.haussmann,
    tag: 'Off-market',
    highlight: 'Haussmannien · Parquet et moulures d’origine',
    description:
      'Étage noble sur rue calme, hauteur sous plafond 3,60 m, réception en enfilade et cheminées en marbre.',
  },
  {
    id: 'arolles',
    name: 'Chalet des Arolles',
    city: 'Courchevel 1850',
    region: 'Montagne',
    category: 'chalet',
    price: 9800000,
    surface: 380,
    rooms: 9,
    beds: 6,
    image: IMAGES.chalet,
    tag: 'Ski-in / Ski-out',
    highlight: 'Spa privatif · Accès pistes direct',
    description:
      'Vieux bois et pierre du pays, double séjour cathédrale et baies ouvertes sur la vallée enneigée.',
  },
  {
    id: 'harrington',
    name: 'Harrington House',
    city: 'Neuilly-sur-Seine',
    region: 'Paris',
    category: 'villa',
    price: 5200000,
    surface: 310,
    rooms: 7,
    beds: 5,
    image: IMAGES.cuisine,
    tag: 'Rénové',
    highlight: 'Cuisine signature · Jardin plein sud',
    description:
      'Maison de famille repensée par un architecte d’intérieur, matériaux nobles et volumes traversants.',
  },
  {
    id: 'seacliff',
    name: 'Suite Seacliff',
    city: 'Biarritz',
    region: 'Atlantique',
    category: 'appartement',
    price: 3900000,
    surface: 190,
    rooms: 4,
    beds: 3,
    image: IMAGES.suite,
    tag: 'Vue océan',
    highlight: 'Premier rang · Lever de soleil sur l’océan',
    description:
      'Appartement d’angle en front de mer, palette naturelle et lumière rasante du matin.',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Vendu en dix-sept jours, au prix demandé. La visite 3D a filtré les curieux : seuls des acquéreurs sérieux se sont déplacés.',
    author: 'Claire M.',
    role: 'Vendeuse — Villa, Cap d’Antibes',
  },
  {
    quote:
      'Nous cherchions depuis un an. NOVERA nous a présenté trois biens off-market en une semaine ; le deuxième était le bon.',
    author: 'Antoine & Léa R.',
    role: 'Acquéreurs — Paris 16ᵉ',
  },
  {
    quote:
      'Un interlocuteur unique, des chiffres clairs, aucune approximation. L’estimation initiale était à 2 % du prix final.',
    author: 'Philippe D.',
    role: 'Vendeur — Chalet, Courchevel',
  },
];
