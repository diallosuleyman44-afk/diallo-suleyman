/* ==========================================================================
   EXPRESS AUTOMOBILE SÉNÉGAL — scènes 3D temps réel (Three.js).

   1. Héro          : le véhicule sur plateau tournant, halo jaune signature,
                      traînées de vitesse, parallaxe au pointeur, recul au défilement.
   2. Configurateur : le même véhicule, manipulable au doigt ou à la souris —
                      cinq peintures, deux jantes, finition mate, quatre vues.

   Le site reste entièrement lisible si ce module ne se charge pas : le héro
   garde son fond de marque et le configurateur affiche son message de repli.
   ========================================================================== */

import { buildCar } from './car3d.js';
import { FINISHES } from './data.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let THREE;
try {
  THREE = await import('three');
} catch {
  console.info('[Express Automobile] Three.js indisponible — repli 2D conservé.');
  document.querySelectorAll('[data-webgl-only]').forEach((el) => el.remove());
  document.querySelectorAll('[data-webgl-fallback]').forEach((el) => el.removeAttribute('hidden'));
}

const YELLOW = 0xffc107;
const GRAPHITE = 0x0d0d0d;

const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
const lerp = (a, b, t) => a + (b - a) * t;

/* Ne fait tourner une boucle que si son canvas est réellement à l'écran. */
function whenVisible(el, onChange) {
  new IntersectionObserver(([e]) => onChange(e.isIntersecting), { threshold: 0.01 }).observe(el);
}

/* Redimensionne d'après la taille réelle du canvas — pas celle de la fenêtre :
   la carte du configurateur ne fait pas la largeur de l'écran. */
function fitRenderer(renderer, camera, canvas) {
  const w = canvas.clientWidth || 1;
  const h = canvas.clientHeight || 1;
  renderer.setPixelRatio(dpr());
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

/* --------------------------------------------------------------------------
   Environnement de studio généré à la volée : quelques panneaux lumineux dans
   une boîte sombre, précalculés en carte d'environnement. C'est ce qui donne
   à la peinture ses reflets longs de showroom, sans fichier HDR à charger.
   -------------------------------------------------------------------------- */
function studioEnvironment(renderer) {
  const env = new THREE.Scene();

  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(28, 16, 28),
    new THREE.MeshBasicMaterial({ color: 0x15151a, side: THREE.BackSide }),
  );
  env.add(shell);

  const panel = (w, h, color, intensity, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) }),
    );
    m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    env.add(m);
  };

  /* Deux softbox au plafond : les reflets filants sur le capot et le pavillon. */
  panel(16, 3.2, 0xffffff, 3.4, [0, 7.6, -3.4], [Math.PI / 2, 0, 0]);
  panel(16, 2.2, 0xffffff, 2.6, [0, 7.6, 3.8], [Math.PI / 2, 0, 0]);
  /* Accent jaune signature sur le flanc gauche. */
  panel(10, 5, YELLOW, 1.0, [-9, 3.4, 0], [0, Math.PI / 2, 0]);
  /* Contre-jour froid côté opposé : détache la silhouette du fond. */
  panel(10, 5, 0xbfd0ff, 0.9, [9, 3.4, 0], [0, -Math.PI / 2, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(env, 0.03).texture;
  pmrem.dispose();
  return texture;
}

/* Sol de showroom : sombre, poli, il renvoie l'environnement sous la voiture. */
function showroomFloor(radius = 11) {
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 72),
    new THREE.MeshStandardMaterial({
      color: GRAPHITE, metalness: 0.74, roughness: 0.34, envMapIntensity: 0.55,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  return floor;
}

/* Anneau jaune du plateau tournant. */
function stageRing(radius, tube, opacity = 1) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, 12, 96),
    new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.012;
  return ring;
}

function keyLights(scene) {
  scene.add(new THREE.HemisphereLight(0xdfe4f2, 0x0a0a0c, 0.7));

  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(6, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 34;
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  key.shadow.bias = -0.0012;
  scene.add(key);

  const rim = new THREE.DirectionalLight(YELLOW, 1.8);
  rim.position.set(-8, 4, -6);
  scene.add(rim);

  /* Contre-jour froid : sans lui, une carrosserie noire se confond avec le
     fond du showroom et il ne reste qu'une tache sombre à l'écran. */
  const back = new THREE.DirectionalLight(0xeaf0ff, 1.6);
  back.position.set(7, 5, -9);
  scene.add(back);

  const fill = new THREE.DirectionalLight(0xa9c0ff, 0.7);
  fill.position.set(-4, 3, 9);
  scene.add(fill);
}

/* ======================================================================
   1. HÉRO
   ====================================================================== */
function buildHero() {
  const canvas = document.getElementById('heroScene');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x08080a, 0.045);
  scene.environment = studioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 90);
  camera.position.set(6.2, 2.4, 6.8);

  keyLights(scene);
  scene.add(showroomFloor());
  scene.add(stageRing(3.9, 0.014, 0.85));
  scene.add(stageRing(4.6, 0.006, 0.35));

  const car = buildCar(THREE);
  car.applyEnv(scene.environment);
  car.group.rotation.y = -0.5;
  scene.add(car.group);

  /* --- Traînées de vitesse : les barres du monogramme, en mouvement ------- */
  const streaks = [];
  for (let i = 0; i < 14; i++) {
    const len = 1.6 + Math.random() * 3.4;
    const s = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.018, 0.018),
      new THREE.MeshBasicMaterial({
        color: YELLOW, transparent: true, opacity: 0.12 + Math.random() * 0.35,
      }),
    );
    s.position.set(-14 + Math.random() * 28, 0.25 + Math.random() * 3.2, -3 - Math.random() * 7);
    s.userData.speed = 5 + Math.random() * 12;
    scene.add(s);
    streaks.push(s);
  }

  /* --- Poussière en suspension : profondeur et vie dans les faisceaux ----- */
  const dustCount = 260;
  const positions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 22;
    positions[i * 3 + 1] = Math.random() * 7;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffe08a, size: 0.035, transparent: true, opacity: 0.5, depthWrite: false,
  }));
  scene.add(dust);

  /* --- Interaction : parallaxe pointeur + recul au défilement ------------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!REDUCED) {
    window.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  let scrollT = 0;
  const onScroll = () => {
    const h = window.innerHeight || 1;
    scrollT = Math.min(1, Math.max(0, window.scrollY / h));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  fitRenderer(renderer, camera, canvas);
  window.addEventListener('resize', () => fitRenderer(renderer, camera, canvas));

  const target = new THREE.Vector3(0, 0.78, 0);
  let running = true;
  whenVisible(canvas, (v) => {
    running = v;
    if (v) requestAnimationFrame(frame);
  });

  const clock = new THREE.Clock();

  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (!REDUCED) {
      car.group.rotation.y += dt * 0.16;

      pointer.x = lerp(pointer.x, pointer.tx, 0.05);
      pointer.y = lerp(pointer.y, pointer.ty, 0.05);

      for (const s of streaks) {
        s.position.x += s.userData.speed * dt;
        if (s.position.x > 16) {
          s.position.x = -16;
          s.position.y = 0.25 + Math.random() * 3.2;
          s.position.z = -3 - Math.random() * 7;
        }
      }

      dust.rotation.y = t * 0.012;
      dust.position.y = Math.sin(t * 0.35) * 0.18;
    }

    /* Le champ de vision est vertical : en portrait, il faut reculer, sinon le
       véhicule sort du cadre par les côtés. */
    const aspect = (canvas.clientWidth || 1) / (canvas.clientHeight || 1);
    const fit = aspect < 1 ? 1.8 : aspect < 1.5 ? 1.28 : 1;

    /* Sur grand écran, la voiture se décale à droite pour dégager le texte. */
    target.x = aspect > 1.5 ? -1.4 : 0;

    /* Le véhicule s'éloigne et se recentre à mesure qu'on entre dans la page. */
    const dist = (10.4 + scrollT * 4.4) * fit;
    const angle = -0.72 + pointer.x * 0.16;
    camera.position.x = target.x - Math.sin(angle) * dist;
    camera.position.z = Math.cos(angle) * dist;
    camera.position.y = 2.4 + scrollT * 1.6 - pointer.y * 0.5;
    camera.lookAt(target);

    renderer.render(scene, camera);
  }

  requestAnimationFrame(frame);
  canvas.closest('[data-scene-wrap]')?.classList.add('is-live');
}

/* ======================================================================
   2. CONFIGURATEUR
   ====================================================================== */
function buildConfigurator() {
  const canvas = document.getElementById('configScene');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);

  keyLights(scene);
  scene.add(showroomFloor(9));
  scene.add(stageRing(3.7, 0.012, 0.8));

  const car = buildCar(THREE);
  car.applyEnv(scene.environment);
  scene.add(car.group);

  /* --- État de caméra : on interpole toujours vers une cible --------------
     azimut et élévation en radians, distance en unités monde. */
  /* L'azimut est mesuré depuis l'axe des z : 0 = flanc droit, +π/2 = face
     avant, −π/2 = face arrière. D'où les valeurs ci-dessous. */
  const view = { az: 0.95, el: 0.22, dist: 10.4 };
  const goal = { ...view };
  const target = new THREE.Vector3(0, 0.82, 0);

  const VIEWS = {
    '3-4':   { az: 0.95, el: 0.22, dist: 10.4 },
    profil:  { az: 0, el: 0.09, dist: 10.0 },
    arriere: { az: -2.30, el: 0.22, dist: 10.4 },
    zenith:  { az: 0.95, el: 0.95, dist: 11.2 },
  };

  const hint = document.getElementById('configHint');

  /* --- Rotation au doigt / à la souris, avec inertie ---------------------- */
  let dragging = false, lastX = 0, lastY = 0, velocity = 0, auto = !REDUCED;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    velocity = 0;
    lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
    canvas.classList.add('is-dragging');
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    goal.az -= dx * 0.006;
    goal.el = Math.min(1.15, Math.max(-0.05, goal.el + dy * 0.004));
    velocity = -dx * 0.006;
    auto = false;
    document.getElementById('spinToggle')?.classList.remove('is-active');
    hint?.classList.add('is-hidden');
  });

  const endDrag = (e) => {
    dragging = false;
    canvas.releasePointerCapture?.(e.pointerId);
    canvas.classList.remove('is-dragging');
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  /* Le doigt fait tourner la voiture, il ne fait pas défiler la page. */
  canvas.style.touchAction = 'none';

  /* Au clavier : les flèches font tourner, comme le glisser. */
  canvas.addEventListener('keydown', (e) => {
    const step = 0.22;
    if (e.key === 'ArrowLeft')  { goal.az += step; auto = false; e.preventDefault(); }
    if (e.key === 'ArrowRight') { goal.az -= step; auto = false; e.preventDefault(); }
    if (e.key === 'ArrowUp')    { goal.el = Math.min(1.15, goal.el + 0.12); e.preventDefault(); }
    if (e.key === 'ArrowDown')  { goal.el = Math.max(-0.05, goal.el - 0.12); e.preventDefault(); }
  });

  /* --- Commandes de l'interface ------------------------------------------ */
  let currentFinish = FINISHES[0];
  let matte = false;

  const setPressed = (nodes, active) => {
    nodes.forEach((n) => {
      const on = n === active;
      n.classList.toggle('is-active', on);
      n.setAttribute('aria-pressed', String(on));
    });
  };

  const finishName = document.getElementById('finishName');
  const label = () => currentFinish.label + (matte ? ' · finition mate' : '');

  const swatches = [...document.querySelectorAll('[data-finish]')];
  swatches.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = FINISHES.find((x) => x.key === btn.dataset.finish);
      if (!f) return;
      currentFinish = f;
      car.setFinish(f, { matte });
      setPressed(swatches, btn);
      if (finishName) finishName.textContent = label();
    });
  });

  const matteBtn = document.getElementById('matteToggle');
  matteBtn?.addEventListener('click', () => {
    matte = !matte;
    car.setFinish(currentFinish, { matte });
    matteBtn.classList.toggle('is-active', matte);
    matteBtn.setAttribute('aria-pressed', String(matte));
    if (finishName) finishName.textContent = label();
  });

  const wheelBtns = [...document.querySelectorAll('[data-wheels]')];
  wheelBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      car.setWheels(btn.dataset.wheels);
      setPressed(wheelBtns, btn);
    });
  });

  const viewBtns = [...document.querySelectorAll('[data-view]')];
  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = VIEWS[btn.dataset.view];
      if (!v) return;
      Object.assign(goal, v);
      auto = false;
      document.getElementById('spinToggle')?.classList.remove('is-active');
      setPressed(viewBtns, btn);
      hint?.classList.add('is-hidden');
    });
  });

  const lightsBtn = document.getElementById('lightsToggle');
  let lightsOn = true;
  lightsBtn?.addEventListener('click', () => {
    lightsOn = !lightsOn;
    car.setLights(lightsOn);
    lightsBtn.classList.toggle('is-active', lightsOn);
    lightsBtn.setAttribute('aria-pressed', String(lightsOn));
  });

  const spinBtn = document.getElementById('spinToggle');
  spinBtn?.classList.toggle('is-active', auto);
  spinBtn?.addEventListener('click', () => {
    auto = !auto;
    spinBtn.classList.toggle('is-active', auto);
    spinBtn.setAttribute('aria-pressed', String(auto));
    hint?.classList.add('is-hidden');
  });

  fitRenderer(renderer, camera, canvas);
  window.addEventListener('resize', () => fitRenderer(renderer, camera, canvas));
  new ResizeObserver(() => fitRenderer(renderer, camera, canvas)).observe(canvas);

  let running = false;
  whenVisible(canvas, (v) => {
    running = v;
    if (v) requestAnimationFrame(frame);
  });

  const clock = new THREE.Clock();

  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);

    if (auto && !dragging) goal.az -= dt * 0.22;

    /* Inertie : la voiture continue un court instant après le relâchement. */
    if (!dragging && Math.abs(velocity) > 0.0001) {
      goal.az += velocity;
      velocity *= 0.93;
    }

    view.az   = lerp(view.az,   goal.az,   0.10);
    view.el   = lerp(view.el,   goal.el,   0.10);
    view.dist = lerp(view.dist, goal.dist, 0.08);

    /* Même correction qu'au héro : cadre étroit, caméra plus loin. */
    const aspect = (canvas.clientWidth || 1) / (canvas.clientHeight || 1);
    const dist = view.dist * (aspect < 1 ? 1.45 : aspect < 1.5 ? 1.18 : 1);

    const cosEl = Math.cos(view.el);
    camera.position.set(
      Math.sin(view.az) * cosEl * dist,
      Math.max(0.35, Math.sin(view.el) * dist + 0.9),
      Math.cos(view.az) * cosEl * dist,
    );
    camera.lookAt(target);

    renderer.render(scene, camera);
  }

  requestAnimationFrame(frame);
  canvas.closest('[data-scene-wrap]')?.classList.add('is-live');
}

if (THREE) {
  buildHero();
  buildConfigurator();
}
