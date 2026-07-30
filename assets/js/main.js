/* ==========================================================================
   EXPRESS AUTOMOBILE SÉNÉGAL — interface.
   Préloader, navigation, catalogue filtrable, fiche véhicule, simulateur de
   financement, formulaire en trois étapes, FAQ. Aucun framework, aucun build.
   ========================================================================== */

import { BRAND, VEHICLES, FILTERS, FINISHES, TESTIMONIALS, FAQ, whatsappLink } from './data.js';

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Espace fine insécable : « 21 900 000 FCFA » ne se coupe jamais en fin de ligne. */
const NBSP = ' ';

/* Montant exact, tel qu'il figure sur le devis. */
const prixExact = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/\s/g, NBSP)}${NBSP}FCFA`;

/* Forme courte pour les cartes : « 21,9 M FCFA ». */
const prixCourt = (n) => {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    const txt = m >= 100 ? Math.round(m) : m.toFixed(1).replace('.0', '').replace('.', ',');
    return `${txt}${NBSP}M${NBSP}FCFA`;
  }
  return prixExact(n);
};

const kmFormat = (km) => (km === 0 ? 'Neuf · 0 km' : `${km.toLocaleString('fr-FR').replace(/\s/g, NBSP)}${NBSP}km`);

/* ============================ PRÉLOADER ============================ */
(function preloader() {
  const el = $('#preloader');
  const bar = $('#preBar');
  if (!el) return;

  let p = 0;
  const tick = setInterval(() => {
    p = Math.min(96, p + 6 + Math.random() * 12);
    if (bar) bar.style.width = `${p}%`;
  }, 110);

  const finish = () => {
    clearInterval(tick);
    if (bar) bar.style.width = '100%';
    setTimeout(() => {
      el.classList.add('is-done');
      setTimeout(() => el.remove(), 800);
    }, 260);
  };

  /* Filet de sécurité : si une police ou la 3D traîne, la page s'ouvre quand même. */
  window.addEventListener('load', finish);
  setTimeout(finish, 3200);
})();

/* ============================ EN-TÊTE ============================ */
(function header() {
  const header = $('#header');
  const onScroll = () => header?.classList.toggle('is-stuck', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#burger');
  const drawer = $('#drawer');
  if (!burger || !drawer) return;

  const setOpen = (open) => {
    drawer.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.classList.toggle('is-locked', open);
  };

  burger.addEventListener('click', () => setOpen(drawer.hidden));
  $$('a', drawer).forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) setOpen(false);
  });
})();

/* ============================ RÉVÉLATIONS ============================ */
(function reveals() {
  const items = $$('.reveal');
  if (REDUCED || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
})();

/* ============================ NAVIGATION ACTIVE ============================ */
(function scrollSpy() {
  const links = $$('.nav a');
  const sections = links
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if (!sections.length || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach((s) => io.observe(s));
})();

/* ============================ CATALOGUE ============================ */
const carGrid = $('#carGrid');

/* Gabarit de marque affiché tant qu'aucune photo n'est fournie pour ce véhicule. */
function placeholderMarkup(label = 'Photo à venir') {
  return `
    <div class="car-ph">
      <svg viewBox="0 0 100 100" fill="#ffc107" aria-hidden="true"><use href="#i-mark"/></svg>
      <span>${label}</span>
    </div>`;
}

/* Visuel de couverture : la première photo de la galerie, sinon le gabarit. */
function coverMarkup(v) {
  const cover = v.images?.[0];
  if (!cover) return placeholderMarkup();
  /* Si le fichier manque ou ne se charge pas, on retombe sur le gabarit : jamais d'image cassée. */
  return `<img src="${cover.src}" alt="${cover.alt ?? `${v.brand} ${v.model} ${v.year}`}"
            loading="lazy" decoding="async"
            onerror="this.closest('.car-media').innerHTML = this.dataset.ph"
            data-ph="${placeholderMarkup('Visuel indisponible').replace(/"/g, '&quot;')}">`;
}

/* Galerie de la fiche : photo principale sur son propre flou, plus vignettes.
   Les clichés fournis par le vendeur sont souvent en portrait ; un cadrage
   « cover » les amputerait, d'où l'image affichée en entier au premier plan. */
function galleryMarkup(v) {
  const imgs = v.images ?? [];
  if (!imgs.length) return `<div class="modal-media">${placeholderMarkup()}</div>`;

  const thumbs = imgs.length > 1
    ? `<div class="gal-thumbs" role="group" aria-label="Photos du véhicule">
         ${imgs.map((im, i) => `
           <button type="button" class="gal-thumb${i === 0 ? ' is-active' : ''}" data-shot="${i}"
                   aria-label="Photo ${i + 1} sur ${imgs.length}" aria-pressed="${i === 0}">
             <img src="${im.src}" alt="" loading="lazy" decoding="async">
           </button>`).join('')}
       </div>`
    : '';

  return `
    <div class="gallery">
      <div class="gal-main">
        <img class="gal-bg" id="galBg" src="${imgs[0].src}" alt="" aria-hidden="true">
        <img class="gal-photo" id="galPhoto" src="${imgs[0].src}" alt="${imgs[0].alt ?? ''}">
        ${imgs.length > 1 ? `<span class="gal-count" id="galCount">1 / ${imgs.length}</span>` : ''}
      </div>
      ${thumbs}
    </div>`;
}

function cardMarkup(v) {
  return `
    <article class="car-card" data-id="${v.id}">
      <div class="car-media">
        ${v.tag ? `<span class="car-tag">${v.tag}</span>` : ''}
        <span class="car-state">${v.state === 'neuf' ? 'Neuf' : 'Occasion'}</span>
        ${v.images?.length > 1 ? `<span class="car-shots">${v.images.length} photos</span>` : ''}
        ${coverMarkup(v)}
      </div>
      <div class="car-body">
        <span class="car-brand">${v.brand}</span>
        <h3>${v.model} <span style="color:var(--muted-2);font-weight:400">${v.year}</span></h3>
        <ul class="car-specs">
          <li>${kmFormat(v.km)}</li>
          <li>${v.fuel}</li>
          <li>${v.gearbox}</li>
          <li>${v.engine ?? v.power}</li>
          ${v.color ? `<li>${v.color}</li>` : ''}
        </ul>
        <div class="car-foot">
          <span class="car-price">
            <b>${prixCourt(v.price)}</b>
            <span>${v.warranty}</span>
          </span>
          <button type="button" class="btn btn-dark btn-sm" data-open="${v.id}">Détails</button>
        </div>
      </div>
    </article>`;
}

function renderCars(key) {
  if (!carGrid) return;
  const filter = FILTERS.find((f) => f.key === key) ?? FILTERS[0];
  const list = VEHICLES.filter(filter.test);

  carGrid.innerHTML = list.length
    ? list.map(cardMarkup).join('')
    : `<p class="empty-state">Aucun véhicule ne correspond à ce filtre pour l’instant.
         <a class="yellow" href="${whatsappLink('Bonjour Express Automobile, je recherche un véhicule qui n’est pas dans votre stock en ligne.')}"
            target="_blank" rel="noopener">Dites-nous ce que vous cherchez</a>, nous le trouvons pour vous.</p>`;
}

(function filters() {
  const bar = $('#filters');
  if (!bar) return;

  /* Une puce qui ne renvoie rien est une impasse : on n'affiche que les
     catégories réellement présentes en stock. Elles réapparaissent d'elles-mêmes
     dès qu'un véhicule du type est ajouté dans data.js. */
  const available = FILTERS.filter((f) => f.key === 'tous' || VEHICLES.some(f.test));

  bar.innerHTML = available
    .map((f, i) => `<button type="button" class="chip${i === 0 ? ' is-active' : ''}" data-filter="${f.key}"
                      aria-pressed="${i === 0}">${f.label}</button>`)
    .join('');

  /* Un seul type de véhicule au catalogue : le filtre n'apporterait rien. */
  if (available.length < 3) bar.hidden = true;

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    $$('.chip', bar).forEach((c) => {
      const on = c === btn;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
    renderCars(btn.dataset.filter);
  });

  renderCars('tous');
})();

/* ============================ FICHE VÉHICULE ============================ */
(function vehicleModal() {
  let modal = null;
  let lastFocus = null;

  const close = () => {
    modal?.remove();
    modal = null;
    document.body.classList.remove('is-locked');
    lastFocus?.focus();
  };

  const open = (id) => {
    const v = VEHICLES.find((x) => x.id === id);
    if (!v) return;
    lastFocus = document.activeElement;

    /* La couleur est reprise dans le message : deux véhicules identiques au
       même prix, seule la teinte permet au conseiller de savoir lequel. */
    const teinte = v.color ? ` ${v.color.toLowerCase()}` : '';
    const msg = `Bonjour Express Automobile, je suis intéressé(e) par la ${v.brand} ${v.model} ${v.year}${teinte} affichée à ${prixExact(v.price)}. Est-elle toujours disponible ?`;

    modal = document.createElement('div');
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', `${v.brand} ${v.model} ${v.year}`);
    modal.innerHTML = `
      <div class="modal-card">
        <button class="modal-close" type="button" aria-label="Fermer"><svg aria-hidden="true"><use href="#i-close"/></svg></button>
        ${galleryMarkup(v)}
        <div class="modal-body">
          <span class="car-brand">${v.brand} · ${v.state === 'neuf' ? 'Véhicule neuf' : 'Occasion contrôlée'}${v.color ? ` · ${v.color}` : ''}</span>
          <h3>${v.model} ${v.year}</h3>
          <p class="modal-pitch">${v.pitch}</p>

          <div class="spec-grid">
            <div><span>Kilométrage</span><b>${kmFormat(v.km)}</b></div>
            <div><span>Énergie</span><b>${v.fuel}</b></div>
            <div><span>Boîte</span><b>${v.gearbox}</b></div>
            <div><span>Motorisation</span><b>${v.engine ?? v.power}</b></div>
            ${v.color ? `<div><span>Couleur</span><b>${v.color}</b></div>` : ''}
            <div><span>Places</span><b>${v.seats}</b></div>
            <div><span>Garantie</span><b>${v.warranty}</b></div>
          </div>

          <ul class="feature-list">
            ${v.features.map((f) => `<li><svg aria-hidden="true"><use href="#i-check"/></svg><span>${f}</span></li>`).join('')}
          </ul>

          <div class="modal-foot">
            <span class="price">
              <b>${prixExact(v.price)}</b>
              <span>${v.negotiable ? 'Prix à débattre' : 'Prix ferme'}, hors immatriculation</span>
            </span>
            <span class="modal-actions">
              <a class="btn btn-primary" href="${whatsappLink(msg)}" target="_blank" rel="noopener">
                <svg aria-hidden="true"><use href="#i-whatsapp"/></svg> Réserver un essai
              </a>
              <a class="btn btn-ghost" href="tel:${BRAND.phoneRaw}">Appeler</a>
            </span>
          </div>
        </div>
      </div>`;

    document.body.append(modal);
    document.body.classList.add('is-locked');
    $('.modal-close', modal).focus();

    /* --- Navigation dans la galerie ------------------------------------- */
    const shots = v.images ?? [];
    let shot = 0;

    const showShot = (i) => {
      if (!shots.length) return;
      shot = (i + shots.length) % shots.length;
      const im = shots[shot];
      $('#galPhoto', modal).src = im.src;
      $('#galPhoto', modal).alt = im.alt ?? '';
      $('#galBg', modal).src = im.src;
      const count = $('#galCount', modal);
      if (count) count.textContent = `${shot + 1} / ${shots.length}`;
      $$('.gal-thumb', modal).forEach((t) => {
        const on = +t.dataset.shot === shot;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', String(on));
      });
    };

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('.modal-close')) { close(); return; }
      const thumb = e.target.closest('[data-shot]');
      if (thumb) showShot(+thumb.dataset.shot);
    });

    /* Piège à focus : la tabulation reste dans la fiche tant qu'elle est ouverte. */
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { close(); return; }
      if (shots.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        showShot(shot + (e.key === 'ArrowRight' ? 1 : -1));
        e.preventDefault();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = $$('a[href], button, [tabindex]:not([tabindex="-1"])', modal);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  };

  carGrid?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open]');
    if (btn) open(btn.dataset.open);
  });
})();

/* ============================ PASTILLES DU CONFIGURATEUR ============================
   Le rendu 3D est piloté par scene3d.js ; ici on ne fait que produire les
   boutons — ainsi la charte des finitions reste définie dans data.js.        */
(function swatches() {
  const box = $('#swatches');
  if (!box) return;

  box.innerHTML = FINISHES
    .map((f, i) => `<button type="button" class="swatch${i === 0 ? ' is-active' : ''}"
                      style="--sw:${f.swatch}" data-finish="${f.key}"
                      title="${f.label}" aria-label="${f.label}" aria-pressed="${i === 0}"></button>`)
    .join('');

  /* Le lien WhatsApp reprend la configuration affichée au moment du clic. */
  const cta = $('#configWhatsapp');
  cta?.addEventListener('click', () => {
    const finish = $('#finishName')?.textContent?.trim() ?? '';
    const wheels = $('[data-wheels].is-active')?.textContent?.trim() ?? '';
    cta.href = whatsappLink(
      `Bonjour Express Automobile, j’ai configuré un véhicule sur votre site : peinture ${finish}, jantes ${wheels}. Quels modèles proposez-vous dans cette configuration ?`,
    );
  });
})();

/* ============================ SIMULATEUR DE FINANCEMENT ============================ */
(function simulator() {
  const price  = $('#simPrice');
  const down   = $('#simDown');
  const months = $('#simMonths');
  const rate   = $('#simRate');
  if (!price || !down || !months || !rate) return;

  const cta = $('#financeWhatsapp');

  const update = () => {
    const p = +price.value;
    const downPct = +down.value;
    const n = +months.value;
    const annual = +rate.value;

    const downAmount = Math.round(p * downPct / 100);
    const financed = p - downAmount;
    const r = annual / 100 / 12;

    /* Mensualités constantes ; le cas taux zéro doit être traité à part, la
       formule d'annuité divisant par zéro. */
    const monthly = r === 0 ? financed / n : (financed * r) / (1 - (1 + r) ** -n);
    const cost = monthly * n - financed;

    $('#outPrice').textContent   = prixExact(p);
    $('#outDown').textContent    = `${prixCourt(downAmount)} · ${downPct}${NBSP}%`;
    $('#outMonths').textContent  = `${n} mois`;
    $('#outRate').textContent    = `${annual.toString().replace('.', ',')}${NBSP}%`;

    $('#outMonthly').innerHTML   = `${prixExact(monthly)} <small>/ mois</small>`;
    $('#outDownAmount').textContent = prixExact(downAmount);
    $('#outFinanced').textContent   = prixExact(financed);
    $('#outCost').textContent       = prixExact(cost);

    if (cta) {
      cta.dataset.msg =
        `Bonjour Express Automobile, j’ai simulé un financement sur votre site : véhicule à ${prixExact(p)}, ` +
        `apport ${prixExact(downAmount)} (${downPct} %), sur ${n} mois — soit environ ${prixExact(monthly)} par mois. ` +
        `Pouvez-vous m’aider à monter le dossier ?`;
    }
  };

  [price, down, months, rate].forEach((el) => el.addEventListener('input', update));
  cta?.addEventListener('click', () => { cta.href = whatsappLink(cta.dataset.msg ?? ''); });
  update();
})();

/* ============================ TÉMOIGNAGES ============================ */
(function quotes() {
  const box = $('#quotes');
  if (!box) return;

  const stars = Array.from({ length: 5 })
    .map(() => '<svg aria-hidden="true"><use href="#i-star"/></svg>').join('');

  box.innerHTML = TESTIMONIALS.map((t) => `
    <figure class="quote">
      <div class="stars" role="img" aria-label="5 étoiles sur 5">${stars}</div>
      <blockquote><p>« ${t.text} »</p></blockquote>
      <figcaption>
        <span class="av" aria-hidden="true">${t.name.charAt(0)}</span>
        <span><b>${t.name}</b><span>${t.role}</span></span>
      </figcaption>
    </figure>`).join('');
})();

/* ============================ FAQ ============================ */
(function faq() {
  const box = $('#faqList');
  if (!box) return;

  box.innerHTML = FAQ.map((item) => `
    <details>
      <summary>${item.q}<i aria-hidden="true"></i></summary>
      <p>${item.a}</p>
    </details>`).join('');

  /* Accordéon : une seule réponse ouverte à la fois. */
  $$('details', box).forEach((d) => {
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      $$('details', box).forEach((other) => { if (other !== d) other.open = false; });
    });
  });
})();

/* ============================ FORMULAIRE EN TROIS ÉTAPES ============================ */
(function leadForm() {
  const form = $('#leadForm');
  if (!form) return;

  const panels = $$('.step-panel', form);
  const donePanel = $('[data-step="done"]', form);
  const bars = $$('.progress i', form);
  const state = { type: '', vehicleState: '' };

  const show = (step) => {
    panels.forEach((p) => { p.hidden = p.dataset.step !== String(step); });
    donePanel.hidden = step !== 'done';
    bars.forEach((b, i) => b.classList.toggle('is-done', step === 'done' || i < step));
    if (step !== 'done') $('.step-title', $(`[data-step="${step}"]`, form))?.focus?.();
  };

  const fail = (step, message) => {
    const box = $(`[data-error="${step}"]`, form);
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
  };
  const clear = (step) => { const b = $(`[data-error="${step}"]`, form); if (b) b.hidden = true; };

  /* --- Boutons de choix (type et état) ---------------------------------- */
  const wirePicker = (id, key) => {
    const box = $(`#${id}`, form);
    box?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-value]');
      if (!btn) return;
      $$('button', box).forEach((b) => b.classList.toggle('is-active', b === btn));
      state[key] = btn.dataset.value;
      clear(1);
    });
  };
  wirePicker('pickType', 'type');
  wirePicker('pickState', 'vehicleState');

  /* --- Validation par étape --------------------------------------------- */
  const validate = (step) => {
    if (step === 1) {
      if (!state.type) { fail(1, 'Choisissez un type de véhicule pour continuer.'); return false; }
      if (!state.vehicleState) { fail(1, 'Indiquez si vous cherchez un véhicule neuf ou d’occasion.'); return false; }
      return true;
    }
    if (step === 3) {
      const name = $('#name').value.trim();
      const phone = $('#phone').value.trim();
      const email = $('#email').value.trim();

      if (name.length < 2) { fail(3, 'Merci d’indiquer votre nom.'); return false; }
      /* Au Sénégal, un numéro mobile compte 9 chiffres — on tolère l'indicatif. */
      if (phone.replace(/\D/g, '').length < 9) { fail(3, 'Merci d’indiquer un numéro de téléphone joignable.'); return false; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { fail(3, 'Cette adresse e-mail semble incomplète.'); return false; }
      return true;
    }
    return true;
  };

  $$('[data-next]', form).forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = +btn.dataset.next;
      if (!validate(step)) return;
      clear(step);
      show(step + 1);
    });
  });

  $$('[data-prev]', form).forEach((btn) => {
    btn.addEventListener('click', () => show(+btn.dataset.prev - 1));
  });

  /* --- Envoi -------------------------------------------------------------
     Aucun back-office n'est branché : la demande est récapitulée puis reprise
     sur WhatsApp, seul canal réellement actif pour la marque aujourd'hui.
     Pour brancher un serveur, poser un fetch ici avant l'appel à show('done'). */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(3)) return;
    clear(3);

    const name = $('#name').value.trim();
    const recap = [
      `Bonjour Express Automobile, je suis ${name}.`,
      `Je recherche : ${state.type} — ${state.vehicleState}.`,
      `Budget : ${$('#budget').value}. Échéance : ${$('#delay').value}.`,
      `Financement : ${$('#financing').value}. Véhicule à reprendre : ${$('#tradein').value}.`,
      `Téléphone : ${$('#phone').value.trim()}.`,
      $('#email').value.trim() ? `E-mail : ${$('#email').value.trim()}.` : '',
      $('#message').value.trim() ? `Précisions : ${$('#message').value.trim()}` : '',
    ].filter(Boolean).join('\n');

    $('#doneTitle').textContent = `Merci ${name.split(' ')[0]} !`;
    $('#doneText').textContent =
      `Votre demande (${state.type.toLowerCase()} ${state.vehicleState.toLowerCase()}, budget ${$('#budget').value}) est enregistrée. ` +
      `Un conseiller vous rappelle au ${$('#phone').value.trim()} sous 24 h ouvrées. Pour aller plus vite, poursuivez la conversation sur WhatsApp.`;
    $('#doneWhatsapp').href = whatsappLink(recap);

    show('done');
    donePanel.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
  });

  $('#resetForm')?.addEventListener('click', () => {
    form.reset();
    state.type = '';
    state.vehicleState = '';
    $$('.pick button', form).forEach((b) => b.classList.remove('is-active'));
    show(1);
  });
})();

/* ============================ DÉTAILS ============================ */
$('#year').textContent = String(new Date().getFullYear());
