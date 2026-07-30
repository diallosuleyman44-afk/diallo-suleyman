/* ==========================================================================
   EXPRESS AUTOMOBILE SÉNÉGAL — source unique de contenu.
   Modifier ce fichier suffit : la grille, les filtres, la fiche véhicule,
   le simulateur de financement et les liens WhatsApp s'y branchent seuls.
   ========================================================================== */

/* Coordonnées de la marque — reprises partout (liens tel:, wa.me, JSON-LD). */
export const BRAND = {
  name:      'Express Automobile Sénégal',
  baseline:  'Confiance. Performance. Transparence.',
  promise:   'Véhicules neufs et d’occasion sélectionnés avec exigence.',
  phone:     '+221 75 630 50 95',
  phoneRaw:  '+221756305095',
  whatsapp:  '221756305095',
  email:     'contact@expressauto.sn',
  city:      'Dakar, Sénégal',
  address:   'Route de Ngor, Almadies — Dakar',
  hours:     'Lun – Sam · 9h00 – 19h00',
};

/* Ouvre WhatsApp avec un message déjà rédigé : moins de friction, plus de
   conversations qui démarrent réellement. */
export function whatsappLink(message) {
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(message)}`;
}

/* --------------------------------------------------------------------------
   PHOTOS DES VÉHICULES
   `images: []` → la carte affiche le gabarit de marque (motif + monogramme),
   jamais un trou. Dès que des photos sont fournies, les déposer dans
   assets/img/ et les lister ici — la première sert de visuel de couverture :
       images: [
         { src: './assets/img/rav4-2024-avant.webp', alt: 'Face avant du RAV4' },
         { src: './assets/img/rav4-2024-interieur.webp', alt: 'Intérieur cuir' },
       ]
   Rien d'autre à toucher : la carte prend la couverture, la fiche affiche la
   galerie complète avec ses vignettes.
   -------------------------------------------------------------------------- */

export const VEHICLES = [
  {
    id: 'range-rover-sport-svr-2016',
    brand: 'Range Rover',
    model: 'Sport SVR',
    year: 2016,
    state: 'occasion',
    type: 'suv',
    price: 18000000,
    negotiable: true,
    km: 85177,
    fuel: 'Essence',
    gearbox: 'Automatique',
    engine: 'V8 suralimenté',
    color: 'Rouge et noir',
    seats: 5,
    warranty: '12 mois Express',
    tag: 'Exclusivité',
    images: [
      { src: './assets/img/svr-2016-profil.webp', alt: 'Range Rover Sport SVR 2016 bicolore rouge et noir, vue trois quarts avant' },
      { src: './assets/img/svr-2016-avant.webp', alt: 'Face avant du Range Rover Sport SVR avec sa calandre et ses prises d’air spécifiques' },
      { src: './assets/img/svr-2016-arriere.webp', alt: 'Arrière du Range Rover Sport SVR, badge Supercharged et quadruple sortie d’échappement' },
      { src: './assets/img/svr-2016-planche-de-bord.webp', alt: 'Planche de bord en cuir rouge et noir avec double écran tactile' },
      { src: './assets/img/svr-2016-sieges-arriere.webp', alt: 'Places arrière en cuir rouge, écrans de divertissement et toit panoramique' },
    ],
    pitch: 'La version la plus radicale du Sport : V8 suralimenté, quadruple sortie d’échappement et habitacle cuir rouge et noir. Une présence que peu de véhicules égalent sur les routes de Dakar.',
    features: ['Toit ouvrant panoramique', 'Sellerie cuir rouge et noir', 'Double écran tactile', 'Écrans de divertissement arrière', 'Caméra de recul', 'Climatisation bizone', 'Sièges électriques', 'Hayon électrique', 'Rétroviseurs électriques', 'Commandes au volant', 'Jantes alliage'],
  },
  {
    id: 'grandeur-2016-blanche',
    brand: 'Hyundai',
    model: 'Grandeur HG',
    year: 2016,
    state: 'occasion',
    type: 'berline',
    price: 7500000,
    km: 81000,
    fuel: 'Essence',
    gearbox: 'Automatique',
    engine: '2.0 L',
    color: 'Blanc',
    seats: 5,
    warranty: '12 mois Express',
    tag: 'Nouvel arrivage',
    images: [
      { src: './assets/img/grandeur-2016-avant.webp', alt: 'Face avant de la Hyundai Grandeur 2016 blanche' },
      { src: './assets/img/grandeur-2016-arriere.webp', alt: 'Face arrière de la Hyundai Grandeur 2016' },
      { src: './assets/img/grandeur-2016-poste-conduite.webp', alt: 'Poste de conduite et volant multifonction' },
      { src: './assets/img/grandeur-2016-sieges-avant.webp', alt: 'Sièges avant en cuir perforé' },
      { src: './assets/img/grandeur-2016-sieges-arriere.webp', alt: 'Banquette arrière en cuir' },
    ],
    pitch: 'La grande routière coréenne : silence de roulement, sellerie cuir et équipement complet, pour le budget d’une compacte. Un intérieur de berline de direction, sans le ticket d’entrée qui va avec.',
    features: ['Clé Let’s Go — démarrage sans clé', 'Sellerie cuir', 'Grand écran multimédia', 'Caméra de recul', 'Climatisation bizone', 'Jantes alliage'],
  },
  {
    id: 'grandeur-2016-noire',
    brand: 'Hyundai',
    model: 'Grandeur HG',
    year: 2016,
    state: 'occasion',
    type: 'berline',
    price: 7500000,
    km: 83000,
    fuel: 'Essence',
    gearbox: 'Automatique',
    engine: '2.0 L',
    color: 'Noir',
    seats: 5,
    warranty: '12 mois Express',
    tag: 'Toit panoramique',
    images: [
      { src: './assets/img/grandeur-2016-noire-avant.webp', alt: 'Face avant de la Hyundai Grandeur 2016 noire, feux de jour allumés' },
      { src: './assets/img/grandeur-2016-noire-arriere.webp', alt: 'Face arrière de la Hyundai Grandeur 2016 noire avec sa signature lumineuse pleine largeur' },
      { src: './assets/img/grandeur-2016-noire-planche-de-bord.webp', alt: 'Planche de bord complète avec grand écran multimédia et climatisation bizone' },
      { src: './assets/img/grandeur-2016-noire-compteur.webp', alt: 'Compteur affichant 83 757 km et volant multifonction' },
      { src: './assets/img/grandeur-2016-noire-toit-panoramique.webp', alt: 'Banquette arrière en cuir sous le toit panoramique ouvert' },
    ],
    pitch: 'La même grande routière, en noir et avec le toit panoramique : l’arrière devient une place de choix, et la présence sur la route est celle d’une berline de direction.',
    features: ['Toit panoramique', 'Clé Let’s Go — démarrage sans clé', 'Sellerie cuir', 'Grand écran multimédia', 'Caméra de recul', 'Climatisation bizone', 'Régulateur de vitesse', 'Jantes alliage'],
  },
];

/* Puces de filtrage : chacune décrit son propre test — ajouter une puce dans
   index.html suffit dès lors que la clé existe ici. */
export const FILTERS = [
  { key: 'tous',     label: 'Tout le stock', test: () => true },
  { key: 'neuf',     label: 'Neufs',         test: (v) => v.state === 'neuf' },
  { key: 'occasion', label: 'Occasions',     test: (v) => v.state === 'occasion' },
  { key: 'suv',      label: 'SUV',           test: (v) => v.type === 'suv' },
  { key: 'berline',  label: 'Berlines',      test: (v) => v.type === 'berline' },
  { key: 'pickup',   label: 'Pick-up',       test: (v) => v.type === 'pickup' },
  { key: 'citadine', label: 'Citadines',     test: (v) => v.type === 'citadine' },
];

/* Finitions du configurateur 3D — tirées des textures matières de la charte. */
export const FINISHES = [
  { key: 'yellow', label: 'Jaune Signature', swatch: '#FFC107', color: 0xffc107, metalness: 0.55, roughness: 0.26 },
  { key: 'black',  label: 'Noir Gloss',      swatch: '#0D0D0D', color: 0x111114, metalness: 0.72, roughness: 0.12 },
  { key: 'pearl',  label: 'Blanc Nacré',     swatch: '#FFFFFF', color: 0xf2f3f5, metalness: 0.45, roughness: 0.20 },
  { key: 'iron',   label: 'Gris Iron',       swatch: '#A4A4A4', color: 0x8f9296, metalness: 0.88, roughness: 0.30 },
  { key: 'gold',   label: 'Or Soft',         swatch: '#D4AF37', color: 0xd4af37, metalness: 0.92, roughness: 0.24 },
];

export const TESTIMONIALS = [
  {
    name: 'Mamadou S.',
    role: 'Entrepreneur — Dakar Plateau',
    text: 'J’ai reçu le rapport d’inspection avant même de me déplacer. Tout était exact, au détail près. On signe sans mauvaise surprise.',
  },
  {
    name: 'Aïssatou D.',
    role: 'Cadre bancaire — Almadies',
    text: 'Accompagnement du premier message WhatsApp jusqu’à la carte grise. Je n’ai eu à courir nulle part, tout a été pris en charge.',
  },
  {
    name: 'Ibrahima F.',
    role: 'Gérant de flotte — Thiès',
    text: 'Trois pick-up commandés en six mois. Livraison tenue à chaque fois, et l’entretien suit. C’est devenu notre fournisseur unique.',
  },
  {
    name: 'Fatou N.',
    role: 'Médecin — Mermoz',
    text: 'Le prix annoncé est le prix payé. Aucun frais surgi à la dernière minute : c’est rare, et c’est pour ça que je recommande.',
  },
];

export const FAQ = [
  {
    q: 'Les véhicules d’occasion sont-ils garantis ?',
    a: 'Oui. Chaque occasion sélectionnée par Express Automobile Sénégal repart avec une garantie Express de 12 mois sur les organes mécaniques principaux, en plus du rapport d’inspection en 120 points remis avant l’achat.',
  },
  {
    q: 'Puis-je faire reprendre mon véhicule actuel ?',
    a: 'Nous reprenons votre véhicule et déduisons sa valeur du prix du nouveau. L’estimation se fait en 24 h à partir des informations du formulaire, puis se confirme après une inspection sur place.',
  },
  {
    q: 'Proposez-vous un financement ?',
    a: 'Nous travaillons avec plusieurs partenaires bancaires et sociétés de leasing de la place. Le simulateur vous donne un ordre de grandeur immédiat ; le montage définitif dépend de l’organisme et de votre dossier.',
  },
  {
    q: 'Livrez-vous en dehors de Dakar ?',
    a: 'Oui, partout au Sénégal. La livraison est offerte sur Dakar et sa banlieue, puis facturée au forfait selon la distance pour les régions.',
  },
  {
    q: 'Comment se passe le transfert de la carte grise ?',
    a: 'Nous prenons en charge l’intégralité des démarches administratives : mutation, assurance et remise du dossier complet le jour de la livraison.',
  },
  {
    q: 'Puis-je faire expertiser le véhicule par mon propre mécanicien ?',
    a: 'C’est même encouragé. Nous n’avons rien à cacher : prenez rendez-vous et venez accompagné de la personne de votre choix.',
  },
];
