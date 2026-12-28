(function () {
  'use strict';
  var d = document, root = d.documentElement; root.classList.add('js');
  var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menu */
  var nav = $('#nav'), mb = $('.mbtn'), menu = $('#menu');
  function setMenu(o) { menu.hidden = !o; mb.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  mb.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });
  d.addEventListener('click', function (e) { if (!menu.hidden && !nav.contains(e.target)) setMenu(false); });

  /* lišta se při čtení schová, při návratu nahoru ukáže */
  var last = scrollY, tick = false, hold = false;   // hold: po skoku z menu lišta zůstane
  nav.addEventListener('click', function (e) { if (e.target.closest('a[href*="#"]')) hold = true; });
  ['wheel', 'touchmove', 'keydown'].forEach(function (n) { addEventListener(n, function () { hold = false; }, { passive: true }); });
  function onScroll() {
    tick = false; var y = Math.max(0, scrollY);
    nav.classList.toggle('st', y > 60);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('up', !hold && y > last && y > 500 && menu.hidden && !nav.contains(d.activeElement)); last = y; }
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  nav.addEventListener('focusin', function () { nav.classList.remove('up'); });

  /* rychlé akce: jen tam, kde na obrazovce není jiné tlačítko pro kontakt */
  var quick = [$('#dock'), $('#float')], seen = new Set(), zones = $$('.hero .cta, .split .cta, .e4 .cta, .wat .cta, .end, .art aside .cta, .big');
  function upd() { quick.forEach(function (q) { q.classList.toggle('hid', seen.size > 0); }); }
  if ('IntersectionObserver' in window) {
    quick.forEach(function (q) { q.classList.add('hid'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.isIntersecting ? 'add' : 'delete'](e.target); }); upd(); });
    zones.forEach(function (z) { io.observe(z); }); if (!zones.length) upd();
  }

  /* detaily ruční práce */
  $$('.car').forEach(function (car) {
    var tr = $('.track', car), sl = $$('.sl', tr), bt = $$('.rb', car), cur = 1; car.classList.add('js');
    function mid(i) { return sl[i].offsetLeft + sl[i].offsetWidth / 2 - tr.clientWidth / 2; }
    function mark() {
      var c = tr.scrollLeft + tr.clientWidth / 2, b = 0;
      sl.forEach(function (s, i) { if (Math.abs(s.offsetLeft + s.offsetWidth / 2 - c) < Math.abs(sl[b].offsetLeft + sl[b].offsetWidth / 2 - c)) b = i; });
      cur = b; sl.forEach(function (s, i) { s.classList.toggle('on', i === b); }); bt[0].disabled = b === 0; bt[1].disabled = b === sl.length - 1;
    }
    var t; tr.addEventListener('scroll', function () { cancelAnimationFrame(t); t = requestAnimationFrame(mark); }, { passive: true });
    bt.forEach(function (b) { b.addEventListener('click', function () { tr.scrollTo({ left: mid(Math.max(0, Math.min(sl.length - 1, cur + +b.dataset.dir))), behavior: calm ? 'auto' : 'smooth' }); }); });
    tr.scrollLeft = mid(1); mark(); addEventListener('resize', function () { tr.scrollLeft = mid(cur); });
  });

  /* filtr galerie, adresa drží výběr: /fotogalerie/#dlazby */
  var fil = $$('.fil button'), tiles = $$('#galerie .shot');
  function filter(id, push) {
    var b = fil.filter(function (x) { return x.dataset.f === id; })[0]; if (!b) return;
    fil.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); var n = 0;
    tiles.forEach(function (t) { var ok = id === 'vse' || t.dataset.tags.split(' ').indexOf(id) > -1; t.hidden = !ok; if (ok) n++; });
    $('#stav').textContent = 'Zobrazeno fotek: ' + n;
    if (push) history.replaceState(null, '', id === 'vse' ? location.pathname : '#' + id);
    if (window.gsap) gsap.set($$('#galerie .win'), { clearProps: 'clipPath' });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  if (fil.length) {
    fil.forEach(function (b) { b.addEventListener('click', function () { filter(b.dataset.f, true); }); });
    if (location.hash) filter(location.hash.slice(1)); addEventListener('hashchange', function () { filter(location.hash.slice(1) || 'vse'); });
  }

  /* velký prohlížeč fotek */
  var links = $$('[data-lb]');
  if (links.length && window.HTMLDialogElement) {
    var arr = '<svg viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 6h17M13 1l5 5-5 5"/></svg>';
    var lb = d.createElement('dialog'); lb.className = 'lb'; lb.setAttribute('aria-label', 'Prohlížeč fotek');
    lb.innerHTML = '<div class="t"><span aria-live="polite"></span><button type="button" class="x">Zavřít</button></div><div class="im"><button type="button" class="rb" data-dir="-1" aria-label="Předchozí fotka">' + arr +
      '</button><button type="button" class="rb" data-dir="1" aria-label="Další fotka">' + arr + '</button><img alt=""></div><div class="b"><p></p><a class="btn blue" href="https://wa.me/420608970720" target="_blank" rel="noopener"></a></div>';
    d.body.appendChild(lb);
    var im = $('img', lb), cap = $('p', lb), cnt = $('.t span', lb), ask = $('.b a', lb), set = [], at = 0; ask.innerHTML = $('.wai').outerHTML + 'Chci něco podobného';
    var show = function (i) {
      at = (i + set.length) % set.length; var a = set[at], c = a.dataset.cap;
      im.src = a.href; im.alt = c; cap.textContent = c; cnt.textContent = (at + 1) + ' / ' + set.length;
      ask.href = 'https://wa.me/420608970720?text=' + encodeURIComponent('Dobrý den, líbí se mi vaše práce „' + c + '“ a mám zájem o něco podobného. Posílám fotky místa:');
      new Image().src = set[(at + 1) % set.length].href;
      if (window.gsap && !calm) gsap.fromTo(im, { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power1.out' });
    };
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
        set = links.filter(function (x) { return !x.closest('.shot').hidden; }); lb.showModal(); root.style.overflow = 'hidden'; show(set.indexOf(a)); lb._from = a;
      });
    });
    lb.addEventListener('close', function () { root.style.overflow = ''; im.removeAttribute('src'); if (set[at]) set[at].focus({ preventScroll: false }); });
    lb.addEventListener('click', function (e) { var r = e.target.closest('.rb'); if (r) show(at + +r.dataset.dir); else if (e.target.closest('.x') || e.target.classList.contains('im')) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
    var x0 = null, y0 = 0, box = $('.im', lb);
    box.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (x0 === null) return; var t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.5) show(at + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* otevření skály: puklina, trhnutí, obě půlky se rozestoupí. Jednou za návštěvu, nadpis je čitelný celou dobu. */
  function skala(foto, sk) {
    sk.style.animation = 'none'; try { sessionStorage.setItem('skala', '1'); } catch (e) { }
    var l = $('.pul.l', sk), p = $('.pul.p', sk), go = false, cara = $('.prask', sk), vl = $('.pul.l svg', sk), vp = $('.pul.p svg', sk);
    gsap.set(cara, { clipPath: 'inset(0% 0% 100% 0%)' }); gsap.set(vl, { clipPath: 'inset(0% 0% 0% 62%)' }); gsap.set(vp, { clipPath: 'inset(0% 62% 0% 0%)' }); gsap.set(foto, { scale: 1.16 });
    function otevri() {
      if (go) return; go = true;
      gsap.timeline({ delay: .25, onComplete: function () { sk.remove(); root.classList.add('otevreno'); } })
        .to(cara, { clipPath: 'inset(0% 0% 0% 0%)', duration: .5, ease: 'power2.in' }, 0)
        .to([vl, vp], { clipPath: 'inset(0% 0% 0% 0%)', duration: .4, ease: 'power2.out' }, .24)
        .add(function () { sk.classList.add('puklo'); }, .52)
        .to(l, { xPercent: -.45, rotation: -.12, duration: .1, ease: 'power4.out' }, .52).to(p, { xPercent: .45, rotation: .1, duration: .1, ease: 'power4.out' }, .52)
        .to(cara, { autoAlpha: 0, duration: .12 }, .54)
        .to(l, { xPercent: -66, yPercent: 2, rotation: -1.6, duration: 1.25, ease: 'power3.inOut' }, .74).to(p, { xPercent: 66, yPercent: -2, rotation: 1.4, duration: 1.25, ease: 'power3.inOut' }, .74)
        .to(foto, { scale: 1, duration: 2, ease: 'power3.out' }, .8);
    }
    setTimeout(otevri, 1400); (foto.decode ? foto.decode() : Promise.resolve()).then(otevri, otevri);
  }

  /* slunce a vytesaný nápis: až když se návštěvník pohne, ať nebrzdí první načtení */
  if (!calm && window.gsap && !(navigator.connection && navigator.connection.saveData)) {
    var ev = ['scroll', 'pointermove', 'touchstart', 'keydown'], svit = function () {
      ev.forEach(function (n) { removeEventListener(n, svit); }); var j = d.createElement('script'); j.src = '/assets/slunce.0a09f9d7.js'; d.head.appendChild(j);
    }; ev.forEach(function (n) { addEventListener(n, svit, { passive: true }); });
  }

  /* pohyb: okna se odkrývají jako vytesaná, linky se rýsují. Text se nikdy neschovává. */
  if (!calm && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    var hero = $('[data-par]'), sk = $('.skala');
    if (hero) {
      if (sk && !root.classList.contains('otevreno')) skala(hero, sk);
      else gsap.fromTo(hero, { scale: 1.07 }, { scale: 1, duration: 1.8, ease: 'power3.out' });
      gsap.to(hero, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: hero.closest('.hero'), start: 'top top', end: 'bottom top', scrub: true } });
    }
    var below = function (e) { return e.getBoundingClientRect().top > innerHeight * .92; };
    var wins = $$('main .shot .win, main .sv .win').filter(below);
    if (wins.length) gsap.set(wins, { clipPath: 'inset(9% 5% 9% 5% round 6px)' });
    if (wins.length) ScrollTrigger.batch(wins, { start: 'top 92%', once: true, onEnter: function (b) { gsap.to(b, { clipPath: 'inset(0% 0% -1% 0% round 6px)', duration: 1.1, ease: 'power3.out', stagger: .12, clearProps: 'clipPath' }); } });
    $$('.steps, .pts').filter(below).forEach(function (l) {
      var li = $$('li', l); gsap.set(li, { '--rys': 0 });
      ScrollTrigger.create({ trigger: l, start: 'top 84%', once: true, onEnter: function () { gsap.to(li, { '--rys': 1, duration: 1.3, ease: 'power2.inOut', stagger: .22 }); } });
    });
  }
})();
