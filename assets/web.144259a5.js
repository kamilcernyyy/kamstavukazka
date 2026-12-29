(function () {
  'use strict';
  var d = document, root = d.documentElement; root.classList.add('js');
  var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menu */
  var nav = $('#nav'), mb = $('.mbtn'), menu = $('#menu');
  function setMenu(o) { menu.hidden = !o; mb.setAttribute('aria-expanded', o ? 'true' : 'false'); root.style.overflow = o ? 'hidden' : ''; $('#obsah').inert = o; }
  mb.addEventListener('click', function () { setMenu(menu.hidden); if (!menu.hidden && window.gsap && !calm) gsap.from('.m1 a, .m2', { y: 22, opacity: 0, duration: .5, ease: 'power3.out', stagger: .035, clearProps: 'all' }); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });
  matchMedia('(min-width:921px)').addEventListener('change', function () { if (!menu.hidden) setMenu(false); });

  /* podtržení sekce, ve které návštěvník právě je */
  var ls = $$('.nav .links a').filter(function (a) { return a.pathname === location.pathname && $(a.hash); });
  if (ls.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (e) { ls.forEach(function (a) { if (a.hash === '#' + e.target.id) a.classList.toggle('on', e.isIntersecting); }); }); }, { rootMargin: '-45% 0px -54% 0px' });
    ls.forEach(function (a) { so.observe($(a.hash)); });
  }

  /* fotka služby se při přechodu rozroste do úvodu podstránky */
  $$('.sl').forEach(function (a) { a.addEventListener('click', function () { $('.win', a).style.viewTransitionName = 'foto'; }); });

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
      '</button><button type="button" class="rb" data-dir="1" aria-label="Další fotka">' + arr + '</button><img alt=""></div><div class="b"><p></p><a class="btn cream" href="https://wa.me/420608970720" target="_blank" rel="noopener"></a></div>';
    d.body.appendChild(lb);
    var im = $('img', lb), cap = $('p', lb), cnt = $('.t span', lb), ask = $('.b a', lb), set = [], at = 0; ask.innerHTML = $('.wai').outerHTML + 'Chci něco podobného';
    var show = function (i) {
      at = (i + set.length) % set.length; var a = set[at], c = a.dataset.cap;
      im.onerror = function () { im.onerror = null; im.src = a.href; }; im.src = a.dataset.a || a.href; im.alt = c; cap.textContent = c; cnt.textContent = (at + 1) + ' / ' + set.length;
      ask.href = 'https://wa.me/420608970720?text=' + encodeURIComponent('Dobrý den, líbí se mi vaše práce „' + c + '“ a mám zájem o něco podobného. Posílám fotky místa:');
      new Image().src = set[(at + 1) % set.length].dataset.a;
      if (window.gsap && !calm) gsap.fromTo(im, { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power1.out' });
    };
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
        set = links.filter(function (x) { return x.offsetParent; }); lb.showModal(); root.style.overflow = 'hidden'; show(set.indexOf(a)); lb._from = a;
      });
    });
    lb.addEventListener('close', function () { root.style.overflow = ''; im.removeAttribute('src'); if (set[at]) set[at].focus({ preventScroll: false }); });
    lb.addEventListener('click', function (e) { var r = e.target.closest('.rb'); if (r) show(at + +r.dataset.dir); else if (e.target.closest('.x') || e.target.classList.contains('im')) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
    var x0 = null, y0 = 0, box = $('.im', lb);
    box.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (x0 === null) return; var t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.5) show(at + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* kamera v úvodu, hned jak je stránka načtená; slunce až když se návštěvník pohne */
  var pridej = function (u) { var j = d.createElement('script'); j.src = u; d.head.appendChild(j); };
  if ($('.kam') && window.gsap) { var kam = function () { (window.requestIdleCallback || setTimeout)(function () { pridej('/assets/kamera.b5d51eda.js'); }); }; if (d.readyState === 'complete') kam(); else addEventListener('load', kam); }
  if (!calm && window.gsap && !(navigator.connection && navigator.connection.saveData)) {
    var ev = ['scroll', 'pointermove', 'touchstart', 'keydown'], svit = function () {
      ev.forEach(function (n) { removeEventListener(n, svit); }); if (d._svit) return; d._svit = 1; pridej('/assets/slunce.f1206c69.js');
    }; ev.forEach(function (n) { addEventListener(n, svit, { passive: true }); });
  }

  /* zlom: puklina projede kamenem i nápisem, půlky se rozjedou a za nimi je hotová práce */
  function zlom(zl) {
    root.classList.add('jede');
    var sk = $('.skala', zl), l = $('.pul.l', sk), p = $('.pul.p', sk), cara = $('.prask', sk), foto = $('.zf>picture>img', zl), full = 'inset(0% 0% 0% 0%)';
    gsap.set(cara, { clipPath: 'inset(0% 0% 100% 0%)' }); gsap.set('.pul.l svg', { clipPath: 'inset(0% 0% 0% 62%)' }); gsap.set('.pul.p svg', { clipPath: 'inset(0% 62% 0% 0%)' });
    gsap.timeline({ scrollTrigger: { trigger: zl, start: 'top top', end: 'bottom bottom', scrub: .5 }, defaults: { ease: 'none' }, onUpdate: function () { sk.classList.toggle('puklo', this.time() > .4); } })
      .fromTo($('.cely', sk), { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(100% 0% 0% 0%)', duration: .28, ease: 'power1.in' }, .1).to(cara, { clipPath: full, duration: .28, ease: 'power1.in' }, .1).to(['.pul.l svg', '.pul.p svg'], { clipPath: full, duration: .2 }, .24)
      .to(l, { xPercent: -.5, rotation: -.14, duration: .03 }, .4).to(p, { xPercent: .5, rotation: .12, duration: .03 }, .4).to(cara, { autoAlpha: 0, duration: .02 }, .41)
      .to(l, { xPercent: -68, yPercent: 2, rotation: -1.7, duration: .5, ease: 'power2.in' }, .43).to(p, { xPercent: 68, yPercent: -2, rotation: 1.5, duration: .5, ease: 'power2.in' }, .43)
      .fromTo(foto, { scale: 1.18 }, { scale: 1, duration: .58, ease: 'power1.out' }, .4).fromTo($('.zt', zl), { opacity: 0 }, { opacity: 1, duration: .16 }, .84).set({}, {}, 1.12);
  }

  /* pohyb: okna se odkrývají jako vytesaná, linky se rýsují. Text se nikdy neschovává. */
  if (!calm && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    var zl = $('.zl'); if (zl) zlom(zl);
    /* věta firmy se rozsvěcí slovo po slovu */
    if ($('.ve')) gsap.fromTo('.ve span', { color: '#92a2c4' }, { color: '#f0ece4', stagger: .5, ease: 'none', scrollTrigger: { trigger: '.ve', start: 'top 82%', end: 'bottom 48%', scrub: .4 } });
    var mm = gsap.matchMedia();
    mm.add('(min-width:921px)', function () {
      /* sloupce jedou každý trochu jinak rychle */
      [['.ss:nth-child(2)', 60], ['.ss:nth-child(3)', -26], ['.ws:nth-child(2)', 80]].forEach(function (a) {
        var e = $(a[0]); if (e) gsap.fromTo(e, { y: a[1] }, { y: -a[1], ease: 'none', scrollTrigger: { trigger: e.parentNode, start: 'top bottom', end: 'bottom top', scrub: .5 } });
      });
      var pas = $('.pas'), pt = $('.pt');
      if (pas) {
        root.classList.add('veden');
        gsap.fromTo(pt, { x: function () { return innerWidth * .1; } }, { x: function () { return innerWidth - pt.scrollWidth; }, ease: 'none', scrollTrigger: { trigger: pas, start: 'top bottom', end: 'bottom top', scrub: .5, invalidateOnRefresh: true } });
        return function () { root.classList.remove('veden'); };
      }
    });
    var below = function (e) { return e.getBoundingClientRect().top > innerHeight * .92; };
    var wins = $$('main .shot .win, .sl .win, .wp').filter(below);
    if (wins.length) gsap.set(wins, { clipPath: 'inset(9% 5% 9% 5% round 6px)' });
    if (wins.length) ScrollTrigger.batch(wins, { start: 'top 92%', once: true, onEnter: function (b) { gsap.to(b, { clipPath: 'inset(0% 0% -1% 0% round 6px)', duration: 1.1, ease: 'power3.out', stagger: .12, clearProps: 'clipPath' }); } });
    /* velké nadpisy se vysunou, jen když jsou ještě pod okrajem obrazovky */
    $$('.hd h2, h2.hd, .wat h2, .end h2').filter(below).forEach(function (h) {
      gsap.fromTo(h, { clipPath: 'inset(-12% -2% 100% -2%)', y: 46 }, { clipPath: 'inset(-12% -2% -12% -2%)', y: 0, duration: 1, ease: 'power3.out', clearProps: 'clipPath,transform', scrollTrigger: { trigger: h, start: 'top 94%', once: true } });
    });
    $$('.steps, .pts').filter(below).forEach(function (l) {
      var li = $$('li', l); gsap.set(li, { '--rys': 0 });
      ScrollTrigger.create({ trigger: l, start: 'top 84%', once: true, onEnter: function () { gsap.to(li, { '--rys': 1, duration: 1.3, ease: 'power2.inOut', stagger: .22 }); } });
    });
  }
})();
