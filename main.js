/* ==========================================================================
   Easy White — page behaviour
   ========================================================================== */
const EW = window.EW || {};
const C = EW.contact || {};
const sampleOn = EW.sample !== false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const fmt = (n, d = 0) => Number(n).toLocaleString('he-IL', { minimumFractionDigits: d, maximumFractionDigits: d });

/* ---------- Sample content: design preview only, always labelled ----------
   Shown only while EW.sample = true and the real item is empty. */
const SAMPLE = {
  stats: [3200, 4.9, 180],
  reviews: [
    { name: 'נועה', city: 'ראשון לציון', rating: 5, text: 'הזמנתי לקליניקה ותוך יומיים זה כבר היה אצלי. ההוראות ברורות והעט ממש נוח לעבודה.' },
    { name: 'מיכל', city: 'חיפה', rating: 5, text: 'האריזה מסודרת והעט קטן ונוח. הלקוחות שלי שואלות עליו כבר כשהן נכנסות לחדר.' },
    { name: 'שירן', city: 'באר שבע', rating: 5, text: 'קיבלתי תשובות לכל שאלה בוואטסאפ עוד לפני ההזמנה. שירות מהיר ואדיב.' },
    { name: 'אורית', city: 'פתח תקווה', rating: 5, text: 'הוספתי את זה כתוספת לטיפול פנים, והלקוחות פשוט מבקשות את זה שוב.' }
  ],
  pros: [
    { img: 'assets/renders/pro-0.webp', name: 'ליאת', business: 'קליניקה לאסתטיקה', city: 'תל אביב', quote: 'המריחה מדויקת ואני שולטת בכמות. הטיפול יוצא נקי ומסודר.' },
    { img: 'assets/renders/pro-1.webp', name: 'הדס', business: 'מכון יופי', city: 'נתניה', quote: 'עט חדש לכל לקוחה. הלקוחות רואות שהכול נפתח מול העיניים שלהן.' },
    { img: 'assets/renders/pro-2.webp', name: 'יעל', business: 'קליניקת עור ויופי', city: 'ירושלים', quote: 'הוספתי הלבנה לתפריט הטיפולים בלי לשנות דבר בעמדה.' },
    { img: 'assets/renders/pro-3.webp', name: 'רוני', business: 'סטודיו לקוסמטיקה', city: 'אילת', quote: 'ההוראות ברורות מההתחלה ועד הסוף. נוח לעבוד איתו.' }
  ]
};
const note = (sel, text) => {
  if (EW.sampleLabels === false) return;
  let head = $(sel + ' .head');
  if (head?.classList.contains('head--row')) head = head.firstElementChild;
  if (head && !$('.sample-note', head)) head.insertAdjacentHTML('beforeend', `<p class="sample-note">${text}</p>`);
};

/* ---------- Links ---------- */
const waText = 'היי, אשמח לפרטים על עט ההלבנה Easy White לעסק שלי';
const waLink = (t = waText) => (C.whatsapp ? `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}` : '#contact');
$$('[data-whatsapp]').forEach((a) => { a.href = waLink(); if (C.whatsapp) { a.target = '_blank'; a.rel = 'noopener'; } });
if (C.phone) $$('[data-phone]').forEach((a) => { a.hidden = false; a.href = `tel:${C.phone.replace(/[^\d+]/g, '')}`; const l = $('[data-phone-label]', a); if (l) l.textContent = C.phone; });
['instagram', 'tiktok'].forEach((k) => C[k] && $$(`[data-social="${k}"]`).forEach((a) => { a.hidden = false; a.href = C[k]; a.target = '_blank'; a.rel = 'noopener'; }));
$$('[data-year]').forEach((n) => (n.textContent = new Date().getFullYear()));

/* ---------- Stars ---------- */
const star = (on) => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9L12 2.8Z"/></svg>`;
const stars = (n = 5) => `<span class="stars" role="img" aria-label="${n} מתוך 5 כוכבים">${[1, 2, 3, 4, 5].map((i) => star(i <= Math.round(n))).join('')}</span>`;
const tick = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 9.5 4.4 6 4l-.6 3.5L2.5 9.6 4 12.8 2.5 16l2.9 2.1L6 21.6l3.5-.4L12 23.6l2.5-2.4 3.5.4.6-3.5 2.9-2.1-1.5-3.2 1.5-3.2-2.9-2.1L18 4l-3.5.4L12 2Zm-1.2 14.6-3.7-3.7 1.4-1.4 2.3 2.3 5-5 1.4 1.4-6.4 6.4Z"/></svg>`;

/* ---------- Stats ---------- */
let sampleProof = false;
const stats = (EW.stats || []).map((s, i) => {
  if (s.value == null && sampleOn && SAMPLE.stats[i] != null) { sampleProof = true; return { ...s, value: SAMPLE.stats[i] }; }
  return s;
}).filter((s) => s.value != null);
const statsEl = $('[data-stats]');
if (!stats.length) statsEl?.remove();
else statsEl.innerHTML = stats.map((s, i) => `
  <div class="stat" data-reveal style="--i:${i}">
    <p class="stat__num"><span data-count="${s.value}" data-dec="${s.decimals || 0}">0</span>${s.suffix ? `<small>${esc(s.suffix)}</small>` : ''}</p>
    <p class="stat__label">${esc(s.label)}</p>
    ${s.decimals && s.value <= 5 ? stars(s.value) : ''}
  </div>`).join('');

/* ---------- Reviews ---------- */
const reviews = (EW.reviews || []).map((r, i) => {
  if (!(r.text && r.name) && sampleOn && SAMPLE.reviews[i]) { sampleProof = true; return SAMPLE.reviews[i]; }
  return r;
}).filter((r) => r.text && r.name);
const revEl = $('[data-reviews]');
if (!reviews.length) { revEl?.remove(); $('[data-dots="reviews"]')?.remove(); }
else revEl.innerHTML = reviews.map((r, i) => `
  <article class="review" data-reveal style="--i:${i % 4}">
    <div class="review__top">${stars(r.rating || 5)}<span class="review__q" aria-hidden="true">״</span></div>
    <p class="review__text">${esc(r.text)}</p>
    <div class="who">
      <span class="av av--${i % 4}" aria-hidden="true">${esc(r.name.trim().charAt(0))}</span>
      <div><b>${esc(r.name)}</b><small>${esc(r.city || '')}</small></div>
    </div>
  </article>`).join('');
if (sampleProof) note('#proof', 'נתונים וביקורות לדוגמה בלבד, להמחשת העיצוב.');
if (!stats.length && !reviews.length) $('#proof')?.remove();

/* ---------- Hero trust line ---------- */
const trustEl = $('[data-trust]');
const rating = stats.find((s) => s.decimals && s.value <= 5);
const customers = stats.find((s) => !s.decimals);
if (trustEl && (rating || customers)) {
  trustEl.innerHTML = `
    ${reviews.length ? `<span class="avs" aria-hidden="true">${reviews.slice(0, 4).map((r) => `<span>${esc(r.name.charAt(0))}</span>`).join('')}</span>` : ''}
    ${rating ? `${stars(rating.value)} <b>${fmt(rating.value, 1)}</b>` : ''}
    ${customers ? `<span>מעל <b>${fmt(customers.value)}</b> ${esc(customers.label)}</span>` : ''}`;
} else trustEl?.remove();

/* ---------- Cosmetician testimonials ---------- */
let samplePros = false;
const pros = (EW.pros || []).map((p, i) => {
  if (!p.name && !p.photo && !p.video && sampleOn && SAMPLE.pros[i]) { samplePros = true; return { ...SAMPLE.pros[i], art: true }; }
  return p;
}).filter((p) => p.art || (p.name && (p.photo || p.video || p.quote)));
const wave = `<svg class="art__wave" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 C 70 10, 140 20, 190 60 S 270 110, 300 40"/><path d="M0 88 C 80 40, 150 46, 200 76 S 275 120, 300 62"/></svg>`;
const prosEl = $('[data-pros]');
if (!pros.length) $('#pros')?.remove();
else {
  prosEl.innerHTML = pros.map((p, i) => {
    const media = p.video
      ? `<video src="${esc(p.video)}" ${p.poster ? `poster="${esc(p.poster)}"` : ''} playsinline muted loop preload="metadata" aria-label="סרטון המלצה של ${esc(p.name)}"></video><button class="pcard__play" type="button" aria-label="הפעלת קול" data-play><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>`
      : p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}, ${esc(p.business || 'בעלת עסק')}" loading="lazy">`
      : `<div class="art art--${i % 4} ${p.fit === 'photo' ? 'art--photo' : ''}" aria-hidden="true">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : wave}</div>`;
    return `
      <article class="pcard" data-reveal style="--i:${i % 4}">
        <div class="pcard__media ${p.quote ? 'has-quote' : ''}">${media}${p.quote ? `<p class="pcard__quote">״${esc(p.quote)}״</p>` : ''}</div>
        <div class="who"><div><b>${esc(p.name)}</b><small>${esc([p.business, p.city].filter(Boolean).join(' · '))}</small></div></div>
      </article>`;
  }).join('');
  if (samplePros) note('#pros', 'המלצות לדוגמה בלבד, להמחשת העיצוב.');

  const vio = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting && !reduced) en.target.play().catch(() => {}); else en.target.pause(); }), { threshold: .6 });
  $$('video', prosEl).forEach((v) => vio.observe(v));
  prosEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-play]'); if (!b) return;
    const v = b.parentElement.querySelector('video'); v.muted = !v.muted; v.play().catch(() => {});
    b.setAttribute('aria-label', v.muted ? 'הפעלת קול' : 'השתקה');
  });
}

/* ---------- Before / after ---------- */
const results = (EW.results || []).filter((r) => r.before && r.after);
const resEl = $('[data-results]');
if (!results.length) $('#results')?.remove();
else {
  // הדמיה: תמונות להמחשה ולא של לקוחות. מסומן בכל כרטיס ובשורה מתחת לסקשן.
  const sim = EW.resultsSimulation === true;
  if (sim) {
    results.forEach((r) => (r.note = 'הדמיה'));
    $('[data-results-kicker]').textContent = 'הדמיה';
    $('[data-results-fine]').textContent = 'התמונות הן הדמיה להמחשה בלבד ואינן תוצאות של לקוחות. התוצאה משתנה מאדם לאדם.';
  }
  const arrows = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"/></svg>';
  resEl.innerHTML = results.map((r, i) => `
    <figure class="ba" data-reveal style="--i:${i % 3}">
      <img class="ba__after" src="${esc(r.after)}" alt="אחרי הטיפול" loading="lazy" draggable="false">
      <div class="ba__before"><img src="${esc(r.before)}" alt="לפני הטיפול" loading="lazy" draggable="false"></div>
      <span class="ba__tag ba__tag--b" aria-hidden="true">לפני</span>
      <span class="ba__tag ba__tag--a" aria-hidden="true">אחרי</span>
      <span class="ba__line" aria-hidden="true"><span class="ba__knob">${arrows}</span></span>
      ${r.note ? `<span class="ba__note">${esc(r.note)}</span>` : ''}
      <input class="ba__range" type="range" min="0" max="100" value="50" dir="ltr" aria-label="השוואה בין לפני לאחרי${r.note ? `, ${esc(r.note)}` : ''}">
    </figure>`).join('');
  $$('.ba', resEl).forEach((fig) => {
    const range = $('.ba__range', fig);
    const set = (v) => { v = Math.max(0, Math.min(100, v)); fig.style.setProperty('--pos', v + '%'); range.value = v; };
    const fromX = (x) => { const r = fig.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };
    range.addEventListener('input', () => set(+range.value));
    fig.addEventListener('pointerdown', (e) => { if (e.button) return; fig.setPointerCapture(e.pointerId); fig.classList.add('is-drag'); fromX(e.clientX); });
    fig.addEventListener('pointermove', (e) => { if (fig.hasPointerCapture(e.pointerId)) fromX(e.clientX); });
    ['pointerup', 'pointercancel'].forEach((t) => fig.addEventListener(t, () => fig.classList.remove('is-drag')));
    set(50);
    // one gentle hint when it first comes into view, so people see it can be dragged
    if (!reduced) {
      const hio = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return; hio.disconnect();
        const t0 = performance.now() + 500;
        const step = (t) => { if (fig.classList.contains('is-drag')) return; const p = Math.max(0, Math.min(1, (t - t0) / 1600)); set(50 + Math.sin(p * Math.PI * 2) * 14 * (1 - p)); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }, { threshold: .7 });
      hio.observe(fig);
    }
  });
}

/* ---------- Rails: dots + arrows (RTL aware) ---------- */
function railify(rail, key) {
  if (!rail) return;
  const dots = $(`[data-dots="${key}"]`);
  const items = [...rail.children];
  if (dots) dots.innerHTML = items.map(() => '<span></span>').join('');
  const update = () => {
    const r = rail.getBoundingClientRect();
    let best = 0, bd = Infinity;
    items.forEach((el, i) => { const d = Math.abs(el.getBoundingClientRect().right - r.right + parseFloat(getComputedStyle(rail).paddingRight)); if (d < bd) { bd = d; best = i; } });
    dots && [...dots.children].forEach((d, i) => d.classList.toggle('on', i === best));
  };
  rail.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  update();
  const step = () => (items[0]?.getBoundingClientRect().width || 300) + 16;
  $(`[data-rail-next="${key}"]`)?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
  $(`[data-rail-prev="${key}"]`)?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { rail.scrollBy({ left: -step(), behavior: 'smooth' }); e.preventDefault(); }
    if (e.key === 'ArrowRight') { rail.scrollBy({ left: step(), behavior: 'smooth' }); e.preventDefault(); }
  });
}
railify(revEl?.isConnected ? revEl : null, 'reviews');
railify(prosEl?.isConnected ? prosEl : null, 'pros');

/* ---------- Packages ---------- */
const plans = EW.packages || [];
const plansEl = $('[data-plans]');
const check = '<svg><use href="#i-check"/></svg>';
const INC = 500; // מחיר לטיפול לחישוב פוטנציאל ההכנסה בחבילות
const qtyN = (q) => (typeof q === 'number' ? q : parseInt(q, 10) || null);
if (plansEl) plansEl.innerHTML = plans.map((p, i) => {
  const q = `${p.qty} עטים`;
  const msg = `היי Easy White, אנחנו מתעניינים בחבילת "${p.name}" (${q}) לעסק.`;
  const href = C.orderUrl || (C.whatsapp ? waLink(msg) : '#contact');
  const ext = C.orderUrl || C.whatsapp ? 'target="_blank" rel="noopener"' : '';
  const price = p.price != null
    ? `<b>₪${fmt(p.price)}</b>${p.oldPrice ? `<s>₪${fmt(p.oldPrice)}</s>` : ''}<small>${typeof p.qty === 'number' ? `₪${fmt(p.price / p.qty)} לעט` : 'לפי הכמות'}</small>`
    : `<em>מחיר בהצעה אישית</em><small>לפי הכמות, בהודעה אחת בוואטסאפ</small>`;
  return `
    <article class="plan ${p.featured ? 'plan--feat' : ''}" data-reveal style="--i:${i}">
      ${p.featured ? '<span class="plan__tag">מומלץ לעסק</span>' : ''}
      <div class="plan__top"><h3 class="plan__name">${esc(p.name)}</h3><span class="plan__qty"><span class="ltr">${esc(String(p.qty))}</span> עטים</span></div>
      <div class="plan__price">${price}</div>
      ${typeof qtyN(p.qty) === 'number' ? `<p class="plan__inc"><span>פוטנציאל הכנסה מהחבילה</span><b>${String(p.qty).includes('+') ? 'מעל ' : ''}<span class="ltr">₪${fmt(qtyN(p.qty) * INC)}</span></b><small>לפי ₪${fmt(INC)} לטיפול</small></p>` : ''}
      <ul>${(p.perks || []).map((k) => `<li>${check}${esc(k)}</li>`).join('')}</ul>
      <a class="btn ${p.featured ? 'btn--dark' : 'btn--line'} btn--lg btn--block" href="${esc(href)}" ${ext} data-plan="${esc(p.name)}">להזמנת חבילת ${esc(p.name)}</a>
    </article>`;
}).join('');
const pkgSel = $('[data-pkg-select]');
if (pkgSel) pkgSel.innerHTML = plans.map((p) => `<option ${p.featured ? 'selected' : ''}>${esc(p.name)} · ${esc(String(p.qty))} עטים</option>`).join('') + '<option>כמות אחרת</option>';
// no WhatsApp / order link yet → plan buttons jump to the form with the plan pre-selected
plansEl?.addEventListener('click', (e) => {
  const a = e.target.closest('[data-plan]'); if (!a || a.getAttribute('href') !== '#contact') return;
  const opt = [...pkgSel.options].find((o) => o.text.startsWith(a.dataset.plan)); if (opt) pkgSel.value = opt.value;
});

/* ---------- Income calculator ---------- */
const cp = $('#c-price'), cw = $('#c-week');
if (cp && cw) {
  cp.value = Math.max(350, EW.calc?.price ?? 350); cw.value = EW.calc?.perWeek ?? 4;
  const out = $('[data-calc-out]'), year = $('[data-calc-year]');
  let shown = 0, raf = 0;
  const paint = (el) => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min)) * 100 + '%');
  const calc = () => {
    paint(cp); paint(cw);
    $('#o-price').textContent = `₪${fmt(cp.value)}`;
    $('#o-week').textContent = fmt(cw.value);
    const target = Math.round(cp.value * cw.value * 4.33);
    year.textContent = fmt(target * 12);
    const pens = $('[data-calc-pens]'); if (pens) pens.textContent = fmt(Math.round(cw.value * 4.33));
    const pack = $('[data-calc-pack]'), trial = qtyN(plans[0]?.qty);
    if (pack && trial) { const w = Math.max(1, Math.round(trial / cw.value)); pack.textContent = `חבילת ${plans[0].name} (${trial} עטים) מספיקה לכ־${w === 1 ? 'שבוע' : fmt(w) + ' שבועות'} בקצב הזה`; }
    cancelAnimationFrame(raf);
    const from = shown, t0 = performance.now();
    const step = (t) => {
      const p = reduced ? 1 : Math.min(1, (t - t0) / 450);
      shown = Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3)));
      out.textContent = fmt(shown);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  cp.addEventListener('input', calc); cw.addEventListener('input', calc);
  calc();
}

/* ---------- 360° stage ---------- */
const stage = $('[data-stage]'), media = $('[data-stage-media]');
if (stage && media) {
  if (EW.video360) {
    const v = document.createElement('video');
    Object.assign(v, { src: EW.video360, muted: true, loop: true, autoplay: !reduced, playsInline: true });
    if (EW.video360Poster) v.poster = EW.video360Poster;
    v.setAttribute('aria-label', 'סרטון 360 מעלות של עט Easy White');
    media.appendChild(v); stage.classList.add('is-video'); $('.chip--c', stage)?.remove();
  } else {
    const start = () => import('./pen3d.js')
      .then(({ mountPen }) => { if (mountPen(media, { reduced })) stage.classList.add('is-3d'); else $('.chip--c', stage)?.remove(); })
      .catch(() => $('.chip--c', stage)?.remove());
    'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 500 }) : setTimeout(start, 150);
  }
}

/* ---------- Hide links to sections that are not shown ---------- */
$$('a[href^="#"]').forEach((a) => { const id = a.getAttribute('href').slice(1); if (id && !document.getElementById(id)) a.remove(); });

/* ---------- Entrance, reveals, counters ---------- */
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('is-loaded')));
function countUp(el) {
  const to = parseFloat(el.dataset.count), d = +el.dataset.dec || 0;
  if (reduced) { el.textContent = fmt(to, d); return; }
  const t0 = performance.now();
  const step = (t) => { const p = Math.min(1, (t - t0) / 1600); el.textContent = fmt(to * (1 - Math.pow(1 - p, 4)), d); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const rio = new IntersectionObserver((ents) => ents.forEach((en) => {
  if (!en.isIntersecting) return;
  en.target.classList.add('is-in'); rio.unobserve(en.target);
  $$('[data-count]', en.target).forEach(countUp);
}), { threshold: .05, rootMargin: '0px 0px -5% 0px' });
$$('[data-reveal]').forEach((n) => rio.observe(n));

/* ---------- Nav + dock ---------- */
const nav = $('[data-nav]'), dock = $('[data-dock]'), hero = $('.hero'), contact = $('#contact'), pk = $('#packages');
let ticking = false;
function onScroll() {
  ticking = false;
  nav.classList.toggle('is-scrolled', scrollY > 40);
  const past = hero ? hero.getBoundingClientRect().bottom < innerHeight * .35 : scrollY > 400;
  const inView = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top < innerHeight * .75 && r.bottom > innerHeight * .25; };
  dock?.classList.toggle('is-on', past && !inView(contact) && !inView(pk));
  $('[data-fab]')?.classList.toggle('is-on', past && !inView(contact) && !inView(pk));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ---------- Form → WhatsApp ---------- */
const form = $('[data-form]');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const name = (f.get('name') || '').trim();
  const phone = (f.get('phone') || '').replace(/[^\d+]/g, '');
  let bad = null;
  [['f-name', name.length >= 2], ['f-phone', phone.length >= 9]].forEach(([id, ok]) => {
    const i = $('#' + id); i.setAttribute('aria-invalid', String(!ok)); i.setAttribute('aria-describedby', id + '-err');
    $('#' + id + '-err').hidden = ok; if (!ok && !bad) bad = i;
  });
  const pro = form.elements.pro; $('#f-pro-err').hidden = pro.checked; if (!pro.checked && !bad) bad = pro;
  if (bad) { bad.focus(); return; }
  const msg = ['היי Easy White, אשמח להצעה לעסק:', `שם: ${name}`, `טלפון: ${f.get('phone')}`, f.get('business') ? `עסק / עיר: ${f.get('business')}` : '', `חבילה: ${f.get('pkg')}`].filter(Boolean).join('\n');
  const fine = $('[data-form-fine]');
  if (C.whatsapp) {
    const a = document.createElement('a'); a.href = waLink(msg); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    fine.textContent = 'נפתח וואטסאפ עם ההודעה. נשאר רק ללחוץ "שליחה".';
  } else {
    fine.textContent = 'עוד לא הוגדר מספר וואטסאפ לדף (content.js), לכן ההודעה לא נשלחה.';
  }
});
