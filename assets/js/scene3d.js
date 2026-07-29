/* ==========================================================================
   IMMO PLUS — scènes 3D temps réel (Three.js).
   1. Héro   : skyline architectural en lente orbite, parallaxe au pointeur.
   2. Viewer : maquette de villa manipulable — extérieur, coupe, plan.
   Le site reste parfaitement lisible si le module ne se charge pas :
   le poster CSS du héro et le fond du viewer prennent le relais.
   ========================================================================== */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let THREE;
try {
  THREE = await import('three');
} catch {
  console.info('[IMMO PLUS] Three.js indisponible — rendu 2D de repli conservé.');
  document.getElementById('viewerHint')?.remove();
}

const GOLD  = 0xc9a961;
const CREAM = 0xf4f1ea;
const INK   = 0x08080a;

/* Limite le coût GPU sur les écrans très denses. */
const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

/* Ne fait tourner la boucle que si le canvas est réellement à l’écran. */
function whenVisible(el, onChange) {
  const io = new IntersectionObserver(([e]) => onChange(e.isIntersecting), { threshold: 0.01 });
  io.observe(el);
}

/* ======================================================================
   1. HÉRO — skyline
   ====================================================================== */
function buildHero() {
  const canvas = document.getElementById('scene');
  if (!canvas || !THREE) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(INK, 0.021);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 260);
  camera.position.set(0, 15, 44);

  /* --- Lumières : une lune froide, deux accents dorés au sol --- */
  scene.add(new THREE.HemisphereLight(0x7f92d8, 0x14141a, 0.95));

  /* Contre-jour : détache les silhouettes du fond noir. */
  const rim = new THREE.DirectionalLight(0x9fb4ff, 1.1);
  rim.position.set(22, 16, -28);
  scene.add(rim);

  const key = new THREE.DirectionalLight(0xdfe6ff, 1.7);
  key.position.set(-26, 34, 20);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 120;
  key.shadow.camera.left = -60;
  key.shadow.camera.right = 60;
  key.shadow.camera.top = 60;
  key.shadow.camera.bottom = -60;
  scene.add(key);

  const warm1 = new THREE.PointLight(GOLD, 62, 70, 2);
  warm1.position.set(16, 6, 12);
  scene.add(warm1);

  const warm2 = new THREE.PointLight(0xff9d5c, 34, 60, 2);
  warm2.position.set(-20, 4, -6);
  scene.add(warm2);

  /* --- Sol miroir sombre --- */
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.28, metalness: 0.85 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  /* --- La ville : volumes bâtis semi-aléatoires mais déterministes --- */
  const city = new THREE.Group();
  scene.add(city);

  const shell = new THREE.MeshStandardMaterial({ color: 0x3a3d47, roughness: 0.6, metalness: 0.35 });
  const glass = new THREE.MeshStandardMaterial({
    color: 0x2b3948, roughness: 0.06, metalness: 0.95,
    transparent: true, opacity: 0.95,
  });
  const lit = new THREE.MeshStandardMaterial({
    color: 0x2a2418, emissive: GOLD, emissiveIntensity: 1.1, roughness: 0.4,
  });

  /* Générateur pseudo-aléatoire à graine : même skyline à chaque visite. */
  let seed = 20260729;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const COLS = 11, ROWS = 9, GAP = 6.4;
  for (let i = 0; i < COLS; i++) {
    for (let j = 0; j < ROWS; j++) {
      const x = (i - (COLS - 1) / 2) * GAP + (rnd() - 0.5) * 1.6;
      const z = (j - (ROWS - 1) / 2) * GAP + (rnd() - 0.5) * 1.6;

      // Une place dégagée au centre : le regard doit respirer.
      const dist = Math.hypot(x, z);
      if (dist < 9) continue;
      if (rnd() < 0.14) continue;

      const h = 2.5 + rnd() * (dist < 26 ? 20 : 11);
      const w = 2.2 + rnd() * 2.4;
      const d = 2.2 + rnd() * 2.4;

      const mat = rnd() < 0.3 ? glass : shell;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      tower.position.set(x, h / 2, z);
      tower.castShadow = true;
      tower.receiveShadow = true;
      city.add(tower);

      // Quelques étages éclairés : c’est ce qui fait vivre la maquette.
      if (rnd() < 0.55) {
        const floors = 2 + Math.floor(rnd() * 4);
        for (let f = 0; f < floors; f++) {
          const band = new THREE.Mesh(new THREE.BoxGeometry(w * 1.004, 0.09, d * 1.004), lit);
          band.position.set(x, h * (0.18 + rnd() * 0.72), z);
          city.add(band);
        }
      }

      // Antenne sur les tours les plus hautes.
      if (h > 17 && rnd() < 0.4) {
        const mast = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6),
          new THREE.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.5, metalness: 1, roughness: 0.3 })
        );
        mast.position.set(x, h + 1.6, z);
        city.add(mast);
      }
    }
  }

  /* --- Poussière lumineuse en suspension --- */
  const COUNT = 420;
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3]     = (rnd() - 0.5) * 120;
    pos[i * 3 + 1] = rnd() * 42;
    pos[i * 3 + 2] = (rnd() - 0.5) * 120;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: GOLD, size: 0.17, transparent: true, opacity: 0.55, depthWrite: false })
  );
  scene.add(dust);

  /* --- Anneau doré : la signature graphique de la marque --- */
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(7.4, 0.035, 8, 128),
    new THREE.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.85, metalness: 1, roughness: 0.25 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.35;
  scene.add(ring);

  /* --- Interaction : parallaxe pointeur + réponse au défilement --- */
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  let visible = true;
  whenVisible(canvas, (v) => { visible = v; });

  const clock = new THREE.Clock();
  const render = () => {
    requestAnimationFrame(render);
    if (!visible) return;

    const t = clock.getElapsedTime();
    eased.x += (pointer.x - eased.x) * 0.045;
    eased.y += (pointer.y - eased.y) * 0.045;

    if (!REDUCED) {
      city.rotation.y = t * 0.028;
      dust.rotation.y = -t * 0.014;
      ring.rotation.z = t * 0.22;
      ring.scale.setScalar(1 + Math.sin(t * 0.9) * 0.015);
    }

    // Le héro s’enfonce doucement quand on descend la page.
    const depth = Math.min(scrollY / 900, 1);
    camera.position.x = eased.x * 5.5;
    camera.position.y = 15 - eased.y * 2.6 + depth * 7;
    camera.position.z = 44 + depth * 9;
    camera.lookAt(0, 5 - depth * 2, 0);

    renderer.render(scene, camera);
  };
  render();

  canvas.classList.add('is-ready');
}

/* ======================================================================
   2. VIEWER — maquette de villa
   ====================================================================== */
function buildViewer() {
  const canvas = document.getElementById('viewerCanvas');
  const hint = document.getElementById('viewerHint');
  if (!canvas || !THREE) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(dpr());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);

  scene.add(new THREE.HemisphereLight(0xbcd0ff, 0x101014, 0.75));

  const sun = new THREE.DirectionalLight(0xfff0d8, 1.7);
  sun.position.set(9, 14, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 60;
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16;
  sun.shadow.camera.bottom = -16;
  scene.add(sun);

  const fill = new THREE.PointLight(GOLD, 26, 30, 2);
  fill.position.set(-6, 3.4, 5);
  scene.add(fill);

  /* --- Matériaux --- */
  const M = {
    stone:  new THREE.MeshStandardMaterial({ color: 0xe8e3d8, roughness: 0.85, metalness: 0.02 }),
    dark:   new THREE.MeshStandardMaterial({ color: 0x23252b, roughness: 0.7, metalness: 0.25 }),
    wood:   new THREE.MeshStandardMaterial({ color: 0x8a6540, roughness: 0.75 }),
    glass:  new THREE.MeshStandardMaterial({
      color: 0x9fc4d8, roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.34,
    }),
    water:  new THREE.MeshStandardMaterial({
      color: 0x2f7f96, roughness: 0.06, metalness: 0.75, transparent: true, opacity: 0.86,
      emissive: 0x0d3a48, emissiveIntensity: 0.4,
    }),
    deck:   new THREE.MeshStandardMaterial({ color: 0xc9bda6, roughness: 0.95 }),
    lawn:   new THREE.MeshStandardMaterial({ color: 0x27301f, roughness: 1 }),
    gold:   new THREE.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.35, metalness: 1, roughness: 0.3 }),
    inner:  new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: 0.9, transparent: true, opacity: 0 }),
  };

  const villa = new THREE.Group();
  scene.add(villa);

  const box = (w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    villa.add(m);
    return m;
  };

  /* Parcelle et terrasse */
  const plot = box(20, 0.3, 16.4, M.lawn, 0, -0.15, 0);
  plot.castShadow = false;
  box(15, 0.12, 11, M.deck, 0.5, 0.04, 1.2).castShadow = false;

  /* Corps principal : rez-de-chaussée traversant */
  box(9, 3.1, 6.4, M.stone, -1.6, 1.55, -1.4);
  /* Volume haut en porte-à-faux, matière sombre */
  const upper = box(7.4, 2.7, 5.2, M.dark, -0.6, 4.45, -1.9);
  /* Casquette de toit en débord */
  const roof = box(9.8, 0.26, 6.8, M.dark, -1.4, 5.92, -1.7);
  /* Aile basse côté jardin */
  box(4.6, 2.6, 4.4, M.stone, 4.6, 1.3, 0.6);
  /* Bardage bois de l’entrée */
  box(0.22, 3.1, 4.2, M.wood, -6.15, 1.55, -1.4);

  /* Baies vitrées toute hauteur */
  box(8.9, 2.7, 0.1, M.glass, -1.6, 1.5, 1.85);
  box(0.1, 2.4, 6.2, M.glass, 2.92, 1.5, -1.4);
  box(7.2, 2.2, 0.1, M.glass, -0.6, 4.45, 0.75);
  box(4.4, 2.1, 0.1, M.glass, 4.6, 1.25, 2.85);

  /* Fins montants dorés : l’œil accroche le détail */
  for (let i = -2; i <= 2; i++) {
    box(0.06, 2.7, 0.06, M.gold, -1.6 + i * 2.1, 1.5, 1.9);
  }

  /* Piscine à débordement + margelle */
  box(8.4, 0.24, 3.9, M.deck, 1.4, 0.02, 5.4).castShadow = false;
  const pool = box(7.6, 0.42, 3.1, M.water, 1.4, 0.12, 5.4);
  pool.castShadow = false;

  /* Végétation : cyprès stylisés */
  const cypressGeo = new THREE.ConeGeometry(0.5, 3.4, 7);
  const cypressMat = new THREE.MeshStandardMaterial({ color: 0x2c3b2b, roughness: 1 });
  [[-8.4, -5.2], [-8.4, 3.4], [8.6, -4.4], [9.2, 4.6], [-2.2, -6.8], [3.6, -6.4]].forEach(([x, z]) => {
    const c = new THREE.Mesh(cypressGeo, cypressMat);
    c.position.set(x, 1.7, z);
    c.castShadow = true;
    villa.add(c);
  });

  /* Cloisons intérieures : révélées en vue « coupe » */
  const interior = new THREE.Group();
  villa.add(interior);
  const wall = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.inner);
    m.position.set(x, y, z);
    interior.add(m);
    return m;
  };
  wall(0.16, 2.7, 6.2, -0.4, 1.45, -1.4);   // séparation séjour / nuit
  wall(4.4, 2.7, 0.16, -3.8, 1.45, -1.6);   // cuisine
  wall(0.16, 2.4, 5, 1.4, 4.35, -1.9);      // étage : suite parentale
  wall(3.4, 2.4, 0.16, -2.4, 4.35, -2.4);   // étage : chambre d’amis
  interior.visible = false;

  /* --- Cadrage et vues --- */
  const VIEWS = {
    ext: { pos: [19.5, 11.5, 19.5], look: [0, 2.4, 0.6] },
    cut: { pos: [18, 10, 18], look: [-0.8, 2.8, 0] },
    // Jamais parfaitement à la verticale : lookAt deviendrait instable.
    top: { pos: [0.4, 28, 10], look: [0, 0.4, 0.4] },
  };
  let view = 'ext';
  const target = new THREE.Vector3(...VIEWS.ext.look);
  const camTarget = new THREE.Vector3(...VIEWS.ext.pos);
  camera.position.copy(camTarget);

  const setView = (name) => {
    view = name;
    camTarget.set(...VIEWS[name].pos);
    target.set(...VIEWS[name].look);
    // Coupe et plan montrent tous deux la distribution intérieure.
    interior.visible = name !== 'ext';
    yaw = name === 'top' ? 0.79 : yaw;
  };

  document.querySelectorAll('.viewer__ctrls button').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.viewer__ctrls button').forEach((o) => o.classList.remove('is-active'));
      b.classList.add('is-active');
      setView(b.dataset.view);
    });
  });

  /* --- Rotation à la souris / au doigt, avec inertie --- */
  let yaw = 0.79, pitch = 0.42, vYaw = 0, dragging = false, lastX = 0, lastY = 0, touched = false;

  const down = (e) => {
    dragging = true;
    lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
    if (!touched) { touched = true; hint?.classList.add('is-gone'); }
  };
  const move = (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    yaw -= dx * 0.006;
    vYaw = -dx * 0.0006;
    pitch = Math.max(0.1, Math.min(1.15, pitch - dy * 0.004));
  };
  const up = () => { dragging = false; };

  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', up);

  const resize = () => {
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 450;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  let visible = true;
  whenVisible(canvas, (v) => { visible = v; });

  const clock = new THREE.Clock();
  const look = new THREE.Vector3();

  const render = () => {
    requestAnimationFrame(render);
    if (!visible) return;

    const t = clock.getElapsedTime();

    // Rotation libre tant que l’utilisateur ne tient pas la maquette.
    if (!dragging) {
      vYaw *= 0.94;
      yaw += vYaw + (REDUCED ? 0 : 0.0016);
    }

    const radius = Math.hypot(camTarget.x, camTarget.z);
    const wanted = new THREE.Vector3(
      Math.sin(yaw) * radius,
      camTarget.y,
      Math.cos(yaw) * radius
    );
    if (view === 'top') { wanted.set(0.4, 28, 10); }
    else { wanted.y = camTarget.y * (0.55 + pitch * 0.9); }

    camera.position.lerp(wanted, 0.07);
    look.lerp(target, 0.07);
    camera.lookAt(look);

    // Les cloisons apparaissent en fondu, jamais d’un coup.
    const wantedOpacity = view === 'ext' ? 0 : 0.92;
    M.inner.opacity += (wantedOpacity - M.inner.opacity) * 0.1;
    roof.visible = !(view !== 'ext' && M.inner.opacity > 0.3);
    upper.material = view === 'ext' ? M.dark : M.glass;

    // Frémissement de l’eau et lumière d’intérieur qui respire.
    if (!REDUCED) {
      pool.position.y = 0.12 + Math.sin(t * 1.2) * 0.012;
      M.water.emissiveIntensity = 0.35 + Math.sin(t * 0.8) * 0.12;
      fill.intensity = 24 + Math.sin(t * 1.6) * 5;
    }

    renderer.render(scene, camera);
  };
  render();
}

/* ---------------------------------------------------------------------- */
if (THREE) {
  try {
    buildHero();
    buildViewer();
  } catch (err) {
    console.warn('[IMMO PLUS] Scène 3D interrompue :', err);
  }
}
