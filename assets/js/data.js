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
  {
    id: 'rav4-2024',
    brand: 'Toyota',
    model: 'RAV4 Hybride',
    year: 2024,
    state: 'neuf',
    type: 'suv',
    price: 32500000,
    km: 0,
    fuel: 'Hybride essence',
    gearbox: 'Automatique',
    power: '222 ch',
    seats: 5,
    warranty: '24 mois constructeur',
    tag: 'Nouveauté',
    images: [],
    pitch: 'Le SUV hybride qui divise la consommation urbaine par deux, sans rien céder sur la garde au sol dakaroise.',
    features: ['Caméra 360°', 'Apple CarPlay / Android Auto', 'Sièges ventilés', 'Régulateur adaptatif'],
  },
  {
    id: 'tucson-2023',
    brand: 'Hyundai',
    model: 'Tucson',
    year: 2023,
    state: 'occasion',
    type: 'suv',
    price: 21900000,
    km: 28400,
    fuel: 'Essence',
    gearbox: 'Automatique',
    power: '180 ch',
    seats: 5,
    warranty: '12 mois Express',
    tag: 'Première main',
    images: [],
    pitch: 'Un seul propriétaire, carnet d’entretien complet, contrôlé sur nos 120 points avant mise en ligne.',
    features: ['Toit panoramique', 'Hayon électrique', 'Aide au stationnement', 'Jantes 19"'],
  },
  {
    id: 'classe-c-2023',
    brand: 'Mercedes-Benz',
    model: 'Classe C 200',
    year: 2023,
    state: 'occasion',
    type: 'berline',
    price: 38700000,
    km: 19200,
    fuel: 'Essence',
    gearbox: 'Automatique 9G',
    power: '204 ch',
    seats: 5,
    warranty: '12 mois Express',
    tag: 'Premium',
    images: [],
    pitch: 'La berline d’affaires par excellence : présence, confort de suspension et finition irréprochable.',
    features: ['Sellerie cuir', 'Écran MBUX 11,9"', 'Éclairage d’ambiance', 'Détection d’angles morts'],
  },
  {
    id: 'hilux-2024',
    brand: 'Toyota',
    model: 'Hilux Double Cabine',
    year: 2024,
    state: 'neuf',
    type: 'pickup',
    price: 29800000,
    km: 0,
    fuel: 'Diesel',
    gearbox: 'Manuelle 6',
    power: '204 ch',
    seats: 5,
    warranty: '24 mois constructeur',
    tag: 'Utilitaire',
    images: [],
    pitch: 'Le pick-up des chantiers et des pistes : 4x4 enclenchable, benne renforcée, fiabilité légendaire.',
    features: ['4x4 enclenchable', 'Blocage de différentiel', 'Attelage 3,5 t', 'Protection sous-caisse'],
  },
  {
    id: 'picanto-2023',
    brand: 'Kia',
    model: 'Picanto',
    year: 2023,
    state: 'occasion',
    type: 'citadine',
    price: 8450000,
    km: 34100,
    fuel: 'Essence',
    gearbox: 'Manuelle 5',
    power: '84 ch',
    seats: 5,
    warranty: '12 mois Express',
    tag: 'Petit budget',
    images: [],
    pitch: 'Compacte, sobre et facile à garer : la citadine idéale pour circuler dans Dakar au quotidien.',
    features: ['Climatisation', 'Bluetooth', 'Caméra de recul', 'Consommation 5,2 l/100'],
  },
  {
    id: 'evoque-2022',
    brand: 'Range Rover',
    model: 'Evoque',
    year: 2022,
    state: 'occasion',
    type: 'suv',
    price: 41200000,
    km: 41800,
    fuel: 'Diesel Mild-Hybrid',
    gearbox: 'Automatique',
    power: '204 ch',
    seats: 5,
    warranty: '12 mois Express',
    tag: 'Signature',
    images: [],
    pitch: 'Une allure qui ne passe pas inaperçue, un intérieur d’exception et un entretien suivi en concession.',
    features: ['Cuir Windsor', 'Toit ouvrant', 'Audio Meridian', 'Jantes 20"'],
  },
  {
    id: 'corolla-2024',
    brand: 'Toyota',
    model: 'Corolla Hybride',
    year: 2024,
    state: 'neuf',
    type: 'berline',
    price: 24600000,
    km: 0,
    fuel: 'Hybride essence',
    gearbox: 'Automatique e-CVT',
    power: '140 ch',
    seats: 5,
    warranty: '24 mois constructeur',
    tag: 'Le plus demandé',
    images: [],
    pitch: 'La référence absolue du rapport fiabilité / consommation, avec un coût d’usage imbattable.',
    features: ['Toyota Safety Sense', 'Écran 10,5"', 'Démarrage sans clé', 'Consommation 4,5 l/100'],
  },
  {
    id: 'qashqai-2023',
    brand: 'Nissan',
    model: 'Qashqai',
    year: 2023,
    state: 'occasion',
    type: 'suv',
    price: 19500000,
    km: 31600,
    fuel: 'Essence',
    gearbox: 'Automatique',
    power: '158 ch',
    seats: 5,
    warranty: '12 mois Express',
    tag: 'Bon plan',
    images: [],
    pitch: 'Le SUV familial polyvalent : habitable, économique et parfaitement adapté aux routes régionales.',
    features: ['Caméra 360°', 'Sièges chauffants', 'Hayon mains libres', 'Jantes 18"'],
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
