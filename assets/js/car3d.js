/* ==========================================================================
   EXPRESS AUTOMOBILE SÉNÉGAL — fabrique de véhicule 3D.

   Le SUV est construit entièrement par le code (profil extrudé + volumes) :
   aucun fichier .glb à télécharger, donc pas de dépendance réseau ni de
   plusieurs mégaoctets à charger avant que le héro s'anime.

   Une seule fabrique alimente les deux scènes — le héro et le configurateur —
   ce qui garantit que le véhicule mis en scène est exactement celui que le
   visiteur manipule ensuite.

   Repère : x = longueur (avant vers +x), y = hauteur (sol à 0), z = largeur.
   Échelle : 1 unité = 1 mètre. Le gabarit suit celui d'un SUV compact
   (4,60 m × 1,88 m × 1,62 m), roues de 19 pouces.
   ========================================================================== */

/* Cotes de référence : tout le reste s'y accroche. */
const AXLE_F = 1.45;   // position de l'essieu avant
const AXLE_R = -1.45;  // essieu arrière
const TRACK  = 0.84;   // demi-voie
const WHEEL_R = 0.38;  // rayon de roue
const BELT   = 1.05;   // ligne de ceinture (bas du vitrage)
const SILL   = 0.30;   // bas de caisse
const HALF_W = 0.90;   // demi-largeur de caisse avant biseau

/* Dégradé radial doux : sert d'ombre portée au contact du sol. */
function shadowTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0,0,0,.75)');
  grad.addColorStop(0.45, 'rgba(0,0,0,.34)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* Plaque d'immatriculation reprenant le cadre de plaque de la charte. */
function plateTexture(THREE, line) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f2f3f5';
  g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#0d0d0d';
  g.fillRect(0, 0, 512, 20);
  g.fillRect(0, 108, 512, 20);
  g.fillStyle = '#0d0d0d';
  g.font = '600 46px "Sora", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(line, 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* --- Profil de caisse : bas de caisse, passages de roue, capot, hayon -----
   Les passages de roue font partie du contour : l'extrusion crée d'elle-même
   la paroi du passage, si bien qu'on ne voit jamais au travers. */
function bodyShape(THREE) {
  const s = new THREE.Shape();
  s.moveTo(-2.24, 0.46);                                   // bas du bouclier arrière
  s.lineTo(AXLE_R + 0.52, SILL);
  s.absarc(AXLE_R, SILL, 0.52, Math.PI, 0, true);          // passage de roue arrière
  s.lineTo(AXLE_F - 0.52, SILL);
  s.absarc(AXLE_F, SILL, 0.52, Math.PI, 0, true);          // passage de roue avant
  s.lineTo(2.12, 0.34);
  s.quadraticCurveTo(2.32, 0.38, 2.34, 0.60);              // bouclier avant
  s.lineTo(2.32, 0.86);
  s.quadraticCurveTo(2.26, BELT, 1.98, BELT);              // arête de capot
  s.lineTo(-2.02, BELT);                                   // ligne de ceinture
  s.quadraticCurveTo(-2.26, BELT, -2.24, 0.82);            // épaule arrière
  s.closePath();
  return s;
}

/* --- Profil de pavillon : le vitrage, monté plus étroit que la caisse ---- */
function cabinShape(THREE) {
  const s = new THREE.Shape();
  s.moveTo(-1.72, BELT - 0.02);
  s.quadraticCurveTo(-1.46, 1.46, -0.94, 1.52);            // lunette arrière
  s.lineTo(0.30, 1.52);                                    // pavillon
  s.quadraticCurveTo(0.92, 1.46, 1.24, BELT - 0.02);       // pare-brise
  s.closePath();
  return s;
}

function extrude(THREE, shape, depth, bevel = 0.05) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* --------------------------------------------------------------------------
   Une extrusion brute donne une caisse en tranche de savon : flancs plats,
   nez et poupe aussi larges que les portes. On rétrécit donc la largeur en
   fonction de la hauteur (tombée de pavillon) et de l'éloignement du milieu
   (nez et poupe affinés). C'est ce galbe qui sépare une silhouette crédible
   d'un jouet en plastique.
   -------------------------------------------------------------------------- */
function sculpt(geo, { tumble = 0.16, taper = 0.12, from = 0.5, span = 0.9 } = {}) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const h = clamp01((y - from) / span);
    const l = clamp01((Math.abs(x) - 1.45) / 0.85);
    pos.setZ(i, pos.getZ(i) * (1 - tumble * h * h) * (1 - taper * l * l));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/* ----------------------------- Roues -------------------------------------
   Le pneu est un tore : son centre reste ouvert, donc la jante et l'étrier
   restent réellement visibles — c'est ce détail qui fait la différence entre
   une roue crédible et une rondelle noire. */
function buildWheel(THREE, mats, style) {
  const g = new THREE.Group();

  const tire = new THREE.Mesh(new THREE.TorusGeometry(WHEEL_R - 0.10, 0.10, 14, 44), mats.tire);
  tire.castShadow = true;
  g.add(tire);

  /* Bande de roulement : referme le tore côté extérieur du pneu. */
  const tread = new THREE.Mesh(
    new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.20, 44, 1, true), mats.tire,
  );
  tread.rotation.x = Math.PI / 2;
  g.add(tread);

  const rimMat = style === 'sport' ? mats.rimDark : mats.rimChrome;

  /* Voile de jante, légèrement en retrait pour creuser la roue. */
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.19, 32), rimMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = -0.02;
  g.add(barrel);

  const spokes = style === 'sport' ? 5 : 10;
  const width  = style === 'sport' ? 0.095 : 0.045;
  for (let i = 0; i < spokes; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(width, 0.56, 0.07), rimMat);
    spoke.rotation.z = (i / spokes) * Math.PI;
    spoke.position.z = 0.075;
    g.add(spoke);
  }

  /* Cercle extérieur de jante : capte la lumière et dessine la roue. */
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.022, 8, 40), rimMat);
  lip.position.z = 0.08;
  g.add(lip);

  /* Étrier de frein : la touche jaune signature visible à travers la jante. */
  if (style === 'sport') {
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.20, 0.07), mats.caliper);
    caliper.position.set(-0.18, 0.02, -0.03);
    g.add(caliper);
  }

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.03, 28), mats.trim);
  disc.rotation.x = Math.PI / 2;
  disc.position.z = -0.05;
  g.add(disc);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.22, 18), mats.caliper);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = 0.03;
  g.add(cap);

  return g;
}

/* ==========================================================================
   buildCar — renvoie le groupe prêt à ajouter à une scène, plus les leviers
   dont le configurateur a besoin (peinture, jantes, feux).
   ========================================================================== */
export function buildCar(THREE, { plate = '75 630 50 95' } = {}) {
  const group = new THREE.Group();

  const mats = {
    paint: new THREE.MeshStandardMaterial({
      color: 0xffc107, metalness: 0.55, roughness: 0.26, envMapIntensity: 1.35,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: 0x0a0a0d, metalness: 0.9, roughness: 0.06,
      envMapIntensity: 1.7, transparent: true, opacity: 0.93,
    }),
    trim: new THREE.MeshStandardMaterial({ color: 0x141418, metalness: 0.62, roughness: 0.42 }),
    matte: new THREE.MeshStandardMaterial({ color: 0x0d0d0d, metalness: 0.28, roughness: 0.8 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xa4a4a4, metalness: 1, roughness: 0.16, envMapIntensity: 1.8 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x0f0f11, metalness: 0.04, roughness: 0.94 }),
    rimDark: new THREE.MeshStandardMaterial({ color: 0x24242a, metalness: 0.96, roughness: 0.26, envMapIntensity: 1.5 }),
    rimChrome: new THREE.MeshStandardMaterial({ color: 0xc2c2c6, metalness: 1, roughness: 0.2, envMapIntensity: 1.8 }),
    caliper: new THREE.MeshStandardMaterial({ color: 0xffc107, metalness: 0.5, roughness: 0.4 }),
    head: new THREE.MeshStandardMaterial({
      color: 0xfff6dd, emissive: 0xfff1c8, emissiveIntensity: 1.7, roughness: 0.2,
    }),
    tail: new THREE.MeshStandardMaterial({
      color: 0x2a0705, emissive: 0xe8241a, emissiveIntensity: 0.75, roughness: 0.32,
    }),
  };

  /* ------------------------------ Caisse -------------------------------- */
  const body = new THREE.Mesh(
    sculpt(extrude(THREE, bodyShape(THREE), HALF_W * 2 - 0.12, 0.06), { tumble: 0.13, taper: 0.14 }),
    mats.paint,
  );
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  /* Vitrage et pavillon flottant — signature visuelle des SUV modernes.
     La tombée est plus marquée que sur la caisse : le pavillon se resserre. */
  const cabin = new THREE.Mesh(
    sculpt(extrude(THREE, cabinShape(THREE), 1.62, 0.04), { tumble: 0.20, taper: 0.10, from: BELT, span: 0.55 }),
    mats.glass,
  );
  cabin.castShadow = true;
  group.add(cabin);

  /* Pavillon peint posé sur le vitrage : c'est lui qui doit se voir d'en haut,
     pas la vitre — d'où les 4 cm qui le placent au-dessus de la bulle. */
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.07, 1.32), mats.paint);
  roof.position.set(-0.32, 1.555, 0);
  roof.castShadow = true;
  group.add(roof);

  /* Barres de toit. */
  for (const z of [-0.50, 0.50]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.05, 0.06), mats.chrome);
    rail.position.set(-0.32, 1.615, z);
    group.add(rail);
  }

  /* --- Flancs : bas de caisse, nervure, poignées, arches, rétroviseurs --- */
  for (const z of [-HALF_W, HALF_W]) {
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.13, 0.05), mats.matte);
    sill.position.set(0, SILL + 0.04, z);
    group.add(sill);

    const crease = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.03, 0.035), mats.trim);
    crease.position.set(-0.05, 0.82, z);
    group.add(crease);

    for (const x of [0.58, -0.76]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.045), mats.chrome);
      handle.position.set(x, 0.94, z);
      group.add(handle);
    }

    /* Élargisseurs d'ailes : la demi-couronne noire qui signe le SUV. */
    for (const x of [AXLE_F, AXLE_R]) {
      const flare = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.035, 8, 26, Math.PI), mats.matte);
      flare.position.set(x, SILL, z);
      group.add(flare);
    }

    /* Rétroviseur : le pied touche bien la caisse, sans flotter. */
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.16), mats.matte);
    stalk.position.set(1.14, 1.02, z * 1.02);
    group.add(stalk);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.10, 0.09), mats.paint);
    mirror.position.set(1.12, 1.04, z * 1.13);
    mirror.castShadow = true;
    group.add(mirror);
  }

  /* ------------------------------ Face avant ----------------------------- */
  /* Les pièces de face doivent affleurer la carrosserie : posées trop en
     retrait, elles disparaissent purement et simplement dans la caisse. */
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 1.24), mats.matte);
  grille.position.set(2.32, 0.66, 0);
  group.add(grille);

  /* Trois lames horizontales : rappel direct du monogramme de la marque. */
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 1.16), mats.chrome);
    blade.position.set(2.37, 0.56 + i * 0.10, 0);
    group.add(blade);
  }

  const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.06, 1.50), mats.matte);
  splitter.position.set(2.22, 0.36, 0);
  group.add(splitter);

  for (const z of [-0.58, 0.58]) {
    /* Cerclage sombre : sans lui, l'optique n'est qu'un rectangle blanc collé. */
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.15, 0.46), mats.matte);
    bezel.position.set(2.30, 0.92, z);
    group.add(bezel);

    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.075, 0.36), mats.head);
    lamp.position.set(2.33, 0.93, z);
    group.add(lamp);

    /* Signature lumineuse verticale, façon feux de jour. */
    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.04), mats.head);
    drl.position.set(2.35, 0.72, z * 1.02);
    group.add(drl);
  }

  /* ------------------------------ Face arrière --------------------------- */
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 1.16), mats.tail);
  bar.position.set(-2.30, 0.94, 0);
  group.add(bar);

  /* Deux blocs en bout de bandeau : la signature lumineuse arrière. */
  for (const z of [-0.56, 0.56]) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.16), mats.tail);
    block.position.set(-2.29, 0.90, z);
    group.add(block);
  }

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 1.52), mats.matte);
  rearBumper.position.set(-2.18, 0.44, 0);
  group.add(rearBumper);

  /* ------------------------------ Plaques -------------------------------- */
  const plateMat = new THREE.MeshStandardMaterial({
    map: plateTexture(THREE, plate), roughness: 0.55, metalness: 0.1,
  });
  /* La plaque est déjà mince selon x : la faire pivoter la mettrait de chant
     et transformerait la façade en lame blanche le long du véhicule. */
  const plateGeo = new THREE.BoxGeometry(0.04, 0.13, 0.52);

  const frontPlate = new THREE.Mesh(plateGeo, plateMat);
  frontPlate.position.set(2.34, 0.46, 0);
  group.add(frontPlate);

  const rearPlate = new THREE.Mesh(plateGeo, plateMat);
  rearPlate.position.set(-2.30, 0.64, 0);
  group.add(rearPlate);

  /* ------------------------------- Roues --------------------------------- */
  const wheelSets = { sport: new THREE.Group(), confort: new THREE.Group() };
  for (const style of ['sport', 'confort']) {
    for (const x of [AXLE_F, AXLE_R]) {
      for (const z of [TRACK, -TRACK]) {
        const w = buildWheel(THREE, mats, style);
        w.position.set(x, WHEEL_R, z);
        /* La roue côté opposé est retournée : jante toujours vers l'extérieur. */
        if (z < 0) w.rotation.y = Math.PI;
        wheelSets[style].add(w);
      }
    }
    group.add(wheelSets[style]);
  }
  wheelSets.confort.visible = false;

  /* --------------------------- Ombre de contact -------------------------- */
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 3.2),
    new THREE.MeshBasicMaterial({
      map: shadowTexture(THREE), transparent: true, depthWrite: false, opacity: 0.9,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;
  group.add(shadow);

  return {
    group,
    materials: mats,
    wheelSets,

    /* Change la peinture — appelé par les pastilles du configurateur. */
    setFinish(finish, { matte = false } = {}) {
      mats.paint.color.setHex(finish.color);
      mats.paint.metalness = matte ? Math.max(0.15, finish.metalness - 0.45) : finish.metalness;
      mats.paint.roughness = matte ? 0.62 : finish.roughness;
      mats.paint.needsUpdate = true;
    },

    setWheels(style) {
      wheelSets.sport.visible = style === 'sport';
      wheelSets.confort.visible = style === 'confort';
    },

    setLights(on) {
      mats.head.emissiveIntensity = on ? 1.7 : 0.1;
      mats.tail.emissiveIntensity = on ? 1.1 : 0.12;
    },

    /* Applique l'environnement de studio généré une seule fois par la scène. */
    applyEnv(env) {
      for (const m of Object.values(mats)) {
        if (m.isMeshStandardMaterial) m.envMap = env;
      }
    },
  };
}
