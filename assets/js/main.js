/* ==========================================================================
   IMMO PLUS — interactions : préloader, révélations, filtres, fiche bien,
   formulaire d’estimation en trois étapes, curseur et micro-animations.
   ========================================================================== */

import { PROPERTIES, TESTIMONIALS } from './data.js';

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Les prix dakarois se comptent en centaines de millions : la carte affiche
   une forme courte lisible, la fiche détaillée le montant exact. */
const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
/* Les milliards gardent une décimale : 1,2 Md ne doit pas s’arrondir à 1 Md. */
const nombreDecimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });

const prixExact = (n) => `${nombre.format(n)} FCFA`;

const prixCourt = (n) =>
  n >= 1e9
    ? `${nombreDecimal.format(n / 1e9)} Md FCFA`
    : `${nombre.format(Math.round(n / 1e6))} M FCFA`;

/* ----------------------------- PRÉLOADER ----------------------------- */
(function preloader() {
  const loader = $('#loader');
  const bar = $('#loaderBar');
  if (!loader) return;

  let pct = 0;
  const tick = setInterval(() => {
    pct = Math.min(pct + Math.random() * 18, 100);
    if (bar) bar.style.width = `${pct}%`;
    if (pct >= 100) clearInterval(tick);
  }, 130);

  const finish = () => {
    clearInterval(tick);
    if (bar) bar.style.width = '100%';
    setTimeout(() => {
      loader.classList.add('is-done');
      document.body.classList.add('is-loaded');
      startHeroTitle();
    }, REDUCED ? 0 : 420);
  };

  if (document.readyState === 'complete') setTimeout(finish, 500);
  else window.addEventListener('load', () => setTimeout(finish, 500));
  // Filet de sécurité : jamais bloqué par une ressource lente.
  setTimeout(finish, 4200);
})();

/* Les mots du titre montent l’un après l’autre, une fois le voile levé. */
function startHeroTitle() {
  $$('.hero__title .w').forEach((w, i) => {
    w.style.animationDelay = `${i * 65}ms`;
    w.style.animationPlayState = 'running';
  });
}

/* --------------------------- NAV + MENU MOBILE --------------------------- */
(function navigation() {
  const nav = $('#nav');
  const burger = $('#burger');
  const menu = $('#mobileMenu');

  const onScroll = () => nav?.classList.toggle('is-stuck', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const closeMenu = () => {
    if (!menu || menu.hidden) return;
    menu.classList.remove('is-open');
    burger?.setAttribute('aria-expanded', 'false');
    burger?.setAttribute('aria-label', 'Ouvrir le menu');
    document.body.classList.remove('is-locked');
    setTimeout(() => { menu.hidden = true; }, 380);
  };

  burger?.addEventListener('click', () => {
    if (!menu) return;
    const open = burger.getAttribute('aria-expanded') === 'true';
    if (open) return closeMenu();
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fermer le menu');
    document.body.classList.add('is-locked');
  });

  $$('#mobileMenu a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && closeMenu());
})();

/* ------------------------ PROGRESSION DE LECTURE ------------------------ */
(function scrollProgress() {
  const el = $('#scrollProgress');
  if (!el) return;
  const update = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    el.style.width = `${h > 0 ? (window.scrollY / h) * 100 : 0}%`;
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
})();

/* ---------------------------- RÉVÉLATIONS ---------------------------- */
const revealer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (!entry.isIntersecting) return;
    setTimeout(() => entry.target.classList.add('is-in'), REDUCED ? 0 : i * 70);
    revealer.unobserve(entry.target);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px' });

const observeReveals = (root = document) =>
  $$('.reveal', root).forEach((el) => revealer.observe(el));
observeReveals();

/* ----------------------- COMPTEURS DES CHIFFRES ----------------------- */
const counters = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const dur = 1500;
    const t0 = performance.now();

    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    };
    if (REDUCED) el.textContent = target + suffix;
    else requestAnimationFrame(step);
    counters.unobserve(el);
  });
}, { threshold: 0.5 });
$$('[data-count]').forEach((el) => counters.observe(el));

/* ------------------------ SECTION ACTIVE EN NAV ------------------------ */
(function currentSection() {
  const links = $$('.nav__links a');
  const map = new Map(
    links.map((a) => [a.getAttribute('href').slice(1), a]).filter(([id]) => document.getElementById(id))
  );
  if (!map.size) return;

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const link = map.get(entry.target.id);
      if (!link) return;
      if (entry.isIntersecting) {
        links.forEach((a) => a.classList.remove('is-current'));
        link.classList.add('is-current');
      }
    });
  }, { threshold: 0.35, rootMargin: '-20% 0px -55%' });

  map.forEach((_, id) => spy.observe(document.getElementById(id)));
})();

/* ----------------------------- CATALOGUE ----------------------------- */
(function catalogue() {
  const grid = $('#propertyGrid');
  if (!grid) return;

  grid.innerHTML = PROPERTIES.map((p, i) => `
    <button class="card reveal" data-cat="${p.category}" data-id="${p.id}"
            style="transition-delay:${Math.min(i, 5) * 60}ms" data-magnetic-off>
      <span class="card__media">
        <img class="card__img" src="${p.image}" alt="${p.name} — ${p.city}"
             loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async">
        <span class="card__tag">${p.tag}</span>
        <span class="card__price">${prixCourt(p.price)}</span>
      </span>
      <span class="card__body">
        <span class="card__name">${p.name}</span>
        <span class="card__loc">${p.city} · ${p.region}</span>
        <span class="card__hl">${p.highlight}</span>
        <span class="card__specs">
          <span><strong>${p.surface}</strong> m²</span>
          <span><strong>${p.rooms}</strong> pièces</span>
          <span><strong>${p.beds}</strong> chambres</span>
        </span>
        <span class="card__link">Voir le bien</span>
      </span>
    </button>
  `).join('');

  observeReveals(grid);
  tiltCards(grid);

  /* Les visuels viennent d’un CDN : une carte reste présentable s’il tombe. */
  $$('.card__img', grid).forEach((img) =>
    img.addEventListener('error', () => img.closest('.card__media')?.classList.add('is-fallback')));

  /* Filtres par typologie */
  $$('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      $$('.chip').forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-selected', String(on));
      });
      $$('.card', grid).forEach((card) => {
        card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.cat !== filter);
      });
    });
  });

  /* Ouverture de la fiche */
  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (card) openModal(card.dataset.id);
  });
})();

/* Léger basculement 3D des cartes au survol. */
function tiltCards(root) {
  if (REDUCED || window.matchMedia('(hover: none)').matches) return;
  $$('.card', root).forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform =
        `perspective(1100px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg) translateY(-6px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

/* ------------------------------ TÉMOIGNAGES ------------------------------ */
(function testimonials() {
  const box = $('#quotes');
  if (!box) return;
  box.innerHTML = TESTIMONIALS.map((t) => `
    <figure class="quote reveal">
      <div class="quote__stars" aria-label="Note : 5 sur 5">★★★★★</div>
      <div class="quote__mark" aria-hidden="true">“</div>
      <blockquote class="quote__text">${t.quote}</blockquote>
      <figcaption>
        <p class="quote__author">${t.author}</p>
        <p class="quote__role">${t.role}</p>
      </figcaption>
    </figure>
  `).join('');
  observeReveals(box);
})();

/* -------------------------------- MODALE -------------------------------- */
let lastFocused = null;

function openModal(id) {
  const p = PROPERTIES.find((x) => x.id === id);
  const modal = $('#modal');
  if (!p || !modal) return;

  lastFocused = document.activeElement;
  $('#modalImg').src = p.image;
  $('#modalImg').alt = `${p.name} — ${p.city}`;
  $('#modalTag').textContent = p.tag;
  $('#modalTitle').textContent = p.name;
  $('#modalLoc').textContent = `${p.city} · ${p.region}`;
  $('#modalDesc').textContent = p.description;
  $('#modalPrice').textContent = prixExact(p.price);
  $('#modalSpecs').innerHTML = `
    <li><strong>${p.surface}</strong> m² habitables</li>
    <li><strong>${p.rooms}</strong> pièces</li>
    <li><strong>${p.beds}</strong> chambres</li>`;

  modal.hidden = false;
  document.body.classList.add('is-locked');
  $('.modal__x', modal)?.focus();
}

function closeModal() {
  const modal = $('#modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('is-locked');
  lastFocused?.focus();
}

$$('#modal [data-close]').forEach((el) => el.addEventListener('click', closeModal));
document.addEventListener('keydown', (e) => e.key === 'Escape' && closeModal());

/* Piège à focus tant que la fiche est ouverte. */
$('#modal')?.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const f = $$('a[href], button:not([disabled])', $('.modal__panel'));
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

/* -------------------- FORMULAIRE D’ESTIMATION (3 ÉTAPES) -------------------- */
(function estimateForm() {
  const form = $('#estimateForm');
  if (!form) return;

  const steps = $$('.fstep', form);
  const bar = $('#formBar');
  let current = 1;

  const show = (n) => {
    current = n;
    steps.forEach((s) => s.classList.toggle('is-active', Number(s.dataset.step) === n));
    if (bar) bar.style.width = `${Math.min(n, 3) / 3 * 100}%`;
    const y = form.getBoundingClientRect().top + window.scrollY - 110;
    if (window.innerWidth < 1080) window.scrollTo({ top: y, behavior: REDUCED ? 'auto' : 'smooth' });
  };

  const fieldError = (input, msg) => {
    const wrap = input.closest('.field') || input.closest('.radios')?.parentElement;
    input.setAttribute('aria-invalid', 'true');
    if (!wrap) return;
    wrap.classList.add('has-error');
    if (!$('.err', wrap)) {
      const p = document.createElement('span');
      p.className = 'err';
      p.textContent = msg;
      wrap.appendChild(p);
    }
  };

  const clearErrors = (step) => {
    $$('.has-error', step).forEach((w) => {
      w.classList.remove('has-error');
      $('.err', w)?.remove();
    });
    $$('[aria-invalid]', step).forEach((i) => i.removeAttribute('aria-invalid'));
  };

  const validate = (n) => {
    const step = steps.find((s) => Number(s.dataset.step) === n);
    clearErrors(step);
    let ok = true;

    if (n === 1 && !$('input[name="type"]:checked', step)) {
      const first = $('input[name="type"]', step);
      first.focus();
      ok = false;
    }

    $$('input[required]', step).forEach((input) => {
      if (input.type === 'radio') return;
      const value = input.value.trim();
      if (input.type === 'checkbox' ? !input.checked : !value) {
        fieldError(input, 'Ce champ est nécessaire.');
        ok = false;
      } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        fieldError(input, 'Adresse e-mail invalide.');
        ok = false;
      } else if (input.type === 'tel' && value.replace(/\D/g, '').length < 9) {
        fieldError(input, 'Numéro de téléphone incomplet.');
        ok = false;
      }
    });

    if (!ok) $('.has-error input, [aria-invalid]', step)?.focus();
    return ok;
  };

  $$('[data-next]', form).forEach((b) =>
    b.addEventListener('click', () => validate(current) && show(current + 1)));
  $$('[data-prev]', form).forEach((b) =>
    b.addEventListener('click', () => show(current - 1)));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(3)) return;
    const data = new FormData(form);
    const prenom = String(data.get('nom') || '').trim().split(' ')[0];
    $('#doneMsg').textContent = prenom
      ? `Merci ${prenom}. Un conseiller IMMO PLUS vous rappelle sous 24 h ouvrées au ${data.get('tel')}.`
      : 'Un conseiller IMMO PLUS vous rappelle sous 24 h ouvrées.';
    if (bar) bar.style.width = '100%';
    show(4);
  });
})();

/* --------------------------- BARRE D’APPEL MOBILE --------------------------- */
(function callbar() {
  const bar = $('.callbar');
  if (!bar) return;
  const hero = $('#hero');
  const watcher = new IntersectionObserver(
    ([entry]) => bar.classList.toggle('is-visible', !entry.isIntersecting),
    { threshold: 0.1 }
  );
  if (hero) watcher.observe(hero);
})();

/* ------------------------- CURSEUR + AIMANTATION ------------------------- */
(function cursor() {
  const el = $('#cursor');
  if (!el || REDUCED || window.matchMedia('(hover: none)').matches) return;

  let x = 0, y = 0, rx = 0, ry = 0;
  document.addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    el.style.setProperty('--x', `${x}px`);
    el.style.setProperty('--y', `${y}px`);
  });

  const loop = () => {
    rx += (x - rx) * 0.16;
    ry += (y - ry) * 0.16;
    el.style.setProperty('--rx', `${rx}px`);
    el.style.setProperty('--ry', `${ry}px`);
    requestAnimationFrame(loop);
  };
  loop();

  $$('a, button, .card').forEach((t) => {
    t.addEventListener('pointerenter', () => el.classList.add('is-hover'));
    t.addEventListener('pointerleave', () => el.classList.remove('is-hover'));
  });

  /* Les boutons marqués suivent légèrement le pointeur. */
  $$('[data-magnetic]').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      btn.style.transform = `translate(${dx * 0.18}px, ${dy * 0.28}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
})();

/* ------------------------------- DIVERS ------------------------------- */
$('#year') && ($('#year').textContent = new Date().getFullYear());

/* Défilement fluide avec compensation de la barre fixe. */
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top, behavior: REDUCED ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
});
