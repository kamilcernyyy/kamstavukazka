(function () {
  'use strict';
  var d = document, root = d.documentElement; root.classList.add('js');
  var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menu */
  var nav = $('#nav'), mb = $('.mbtn'), menu = $('#menu');
  function setMenu(o) { menu.hidden = !o; mb.setAttribute('aria-expanded', o ? 'true' : 'false'); root.style.overflow = o ? 'hidden' : ''; $('#obsah').inert = o; if (o) nav.classList.remove('up'); }
  mb.addEventListener('click', function () { setMenu(menu.hidden); if (!menu.hidden && window.gsap && !calm) gsap.from('.m1 a, .m2', { y: 22, opacity: 0, duration: .5, ease: 'power3.out', stagger: .035, clearProps: 'all' }); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });
  matchMedia('(min-width:921px)').addEventListener('change', function () { if (!menu.hidden) setMenu(false); });

  /* lišta se při čtení schová, při návratu nahoru ukáže */
  var last = scrollY, tick = false, hold = false;   // hold: po skoku z menu lišta zůstane
  d.addEventListener('click', function (e) { if (e.target.closest('a[href*="#"]')) hold = true; });
  ['wheel', 'touchmove', 'keydown'].forEach(function (n) { addEventListener(n, function () { hold = false; }, { passive: true }); });
  function onScroll() {
    tick = false; var y = Math.max(0, scrollY);
    nav.classList.toggle('st', y > 60);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('up', !hold && y > last && y > 500 && menu.hidden && !nav.contains(d.activeElement)); last = y; }
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  nav.addEventListener('focusin', function () { nav.classList.remove('up'); });

  /* podtržení sekce, ve které návštěvník právě je */
  var ls = $$('.bar .links a').filter(function (a) { return a.pathname === location.pathname && $(a.hash); });
  if (ls.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (e) { ls.forEach(function (a) { if (a.hash === '#' + e.target.id) a.classList.toggle('on', e.isIntersecting); }); }); }, { rootMargin: '-45% 0px -54% 0px' });
    ls.forEach(function (a) { so.observe($(a.hash)); });
  }

  /* služby: fotka se mění podle řádku */
  var pn = $$('.pn'), cur = 0, rw = $$('.rows li'); if (rw[0]) rw[0].classList.add('on');
  $$('.rows a').forEach(function (a, i) {
    function on() {
      if (i === cur || !pn[i]) return; var o = pn[cur], n = pn[i]; rw[cur].classList.remove('on'); rw[i].classList.add('on'); cur = i;
      pn.forEach(function (p) { p.classList.remove('byl'); }); o.classList.remove('on'); o.classList.add('byl'); n.classList.add('on');
      if (window.gsap && !calm) { gsap.killTweensOf(pn); gsap.set(o, { clearProps: 'clipPath' }); gsap.fromTo(n, { clipPath: 'polygon(0% 100%,34% 100%,68% 100%,100% 100%,100% 100%,0% 100%)' }, { clipPath: 'polygon(0% -6%,34% -2%,68% -9%,100% -3%,100% 100%,0% 100%)', duration: .75, ease: 'power3.out', clearProps: 'clipPath' }); gsap.fromTo($('img', n), { scale: 1.12 }, { scale: 1, duration: 1.1, ease: 'power3.out', clearProps: 'transform' }); }
    }
    /* fotka služby se při přechodu rozroste do úvodu podstránky */
    a.addEventListener('click', function () { on(); var f = innerWidth > 920 ? $('.pane') : $('.th', a); if (f) f.style.viewTransitionName = 'foto'; });
    a.addEventListener('pointerenter', on); a.addEventListener('focus', on);
  });

  /* návrh 2: rozcestník, vybraný pruh se rozšíří */
  $$('.xs a').forEach(function (x) {
    var on = function () { $$('.xs li').forEach(function (l) { l.classList.toggle('on', l === x.parentNode); }); };
    x.addEventListener('pointerenter', on); x.addEventListener('focus', on); x.addEventListener('click', function () { x.style.viewTransitionName = 'foto'; });
  });

  /* návrh 4: slovo ve větě a fotka se mění spolu; ťuknutí na druh práce střídání zastaví */
  var xb = $$('.xo button');
  if (xb.length) {
    var xw = $$('.xw'), xp = $$('.xp'), xi = 0, beh = null, jdi = function (n) {
      if (n === xi) return; var o = xi; xi = n;
      xb.forEach(function (b, k) { b.setAttribute('aria-pressed', k === n ? 'true' : 'false'); }); xw.forEach(function (w, k) { w.classList.toggle('on', k === n); });
      xp.forEach(function (e, k) { e.classList.toggle('byl', k === o); e.classList.toggle('on', k === n); });
      if (window.gsap && !calm) { gsap.killTweensOf(xp); gsap.set(xp, { clearProps: 'clipPath' }); gsap.fromTo(xp[n], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: 'power3.inOut', clearProps: 'clipPath' }); gsap.fromTo(xw[n], { clipPath: 'inset(-10% 100% -30% 0%)' }, { clipPath: 'inset(-10% 0% -30% 0%)', duration: .7, ease: 'power3.out', clearProps: 'clipPath' }); }
    }, dal = function (n) { if (n !== xi) jdi(n); beh = gsap.fromTo($('i', xb[n]), { scaleX: 0 }, { scaleX: 1, duration: 4, ease: 'none', onComplete: function () { gsap.set($('i', xb[n]), { clearProps: 'transform' }); dal((n + 1) % xb.length); } }); };
    xb.forEach(function (b, k) { b.addEventListener('click', function () { if (beh) { beh.kill(); beh = null; gsap.set($$('.xo i'), { clearProps: 'transform' }); } jdi(k); }); });
    if (window.gsap && !calm) { dal(0); new IntersectionObserver(function (e) { if (beh) beh.paused(!e[e.length - 1].isIntersecting); }).observe($('.x4')); }
  }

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

  /* slunce a vytesaný nápis: na úvodu hned po načtení, jinde až se návštěvník pohne */
  if (!calm && window.gsap && !(navigator.connection && navigator.connection.saveData)) {
    var ev = ['scroll', 'pointermove', 'touchstart', 'keydown'], svit = function () {
      ev.forEach(function (n) { removeEventListener(n, svit); }); if (d._svit) return; d._svit = 1; var j = d.createElement('script'); j.src = '/assets/slunce.4d660239.js'; d.head.appendChild(j);
    }; ev.forEach(function (n) { addEventListener(n, svit, { passive: true }); });
    if (root.classList.contains('rez')) { if (d.readyState === 'complete') svit(); else addEventListener('load', svit); }
  } else root.classList.remove('rez');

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
    var hero = $('[data-par]'), zl = $('.zl');
    /* úvodní fotka se při scrollu rozevře přes celou šířku */
    if (hero) {
      var stg = hero.closest('.stg'), okraj = function () { return innerWidth <= 760 ? 10 : innerWidth <= 920 ? 28 : Math.max(40, (innerWidth - 1400) / 2); };
      gsap.fromTo(hero, { yPercent: -3, scale: 1.09 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: stg, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(stg, { clipPath: function () { return 'inset(0px ' + okraj() + 'px round 6px)'; } }, { clipPath: 'inset(0px 0px round 0px)', ease: 'none', scrollTrigger: { trigger: stg, start: function () { return 'top ' + Math.round(Math.min(stg.getBoundingClientRect().top + scrollY, innerHeight)) + 'px'; }, end: 'top 6%', scrub: true, invalidateOnRefresh: true } });
    }
    if (zl) zlom(zl);
    var x1 = $('.x1>picture>img'); if (x1) gsap.fromTo(x1, { scale: 1.02 }, { scale: 1.1, yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.x1', start: 'top top', end: 'bottom top', scrub: true } });
    [['.kb', -34], ['.kc', -70]].forEach(function (a) { if ($(a[0])) gsap.to(a[0], { y: a[1], ease: 'none', scrollTrigger: { trigger: '.x3', start: 'top top', end: 'bottom top', scrub: .4 } }); });
    /* realizace mají hloubku: každá fotka jede trochu jinak rychle; pás detailů projíždí do strany */
    var mm = gsap.matchMedia();
    mm.add('(min-width:921px)', function () {
      [['.w1', 0], ['.w2', 90], ['.w3', 36], ['.w4', -20], ['.w5', 70], ['.w6', -30]].forEach(function (a) {
        var e = $(a[0]); if (e && a[1]) gsap.fromTo(e, { y: a[1] }, { y: -a[1], ease: 'none', scrollTrigger: { trigger: e, start: 'clamp(top bottom)', end: 'bottom top', scrub: .4 } });
      });
      var pas = $('.pas'), pt = $('.pt');
      if (pas) {
        root.classList.add('veden');
        gsap.fromTo(pt, { x: function () { return innerWidth * .1; } }, { x: function () { return innerWidth - pt.scrollWidth; }, ease: 'none', scrollTrigger: { trigger: pas, start: 'top bottom', end: 'bottom top', scrub: .5, invalidateOnRefresh: true } });
        return function () { root.classList.remove('veden'); };
      }
    });
    var below = function (e) { return e.getBoundingClientRect().top > innerHeight * .92; };
    var wins = $$('main .shot .win, .rows .th, .wp').filter(below);
    if (wins.length) gsap.set(wins, { clipPath: 'inset(9% 5% 9% 5% round 6px)' });
    if (wins.length) ScrollTrigger.batch(wins, { start: 'top 92%', once: true, onEnter: function (b) { gsap.to(b, { clipPath: 'inset(0% 0% -1% 0% round 6px)', duration: 1.1, ease: 'power3.out', stagger: .12, clearProps: 'clipPath' }); } });
    /* velké nadpisy se vysunou, jen když jsou ještě pod okrajem obrazovky */
    $$('.hd h2, h2.hd, .dh h2, .wat h2, .end h2').filter(below).forEach(function (h) {
      gsap.fromTo(h, { clipPath: 'inset(-12% -2% 100% -2%)', y: 46 }, { clipPath: 'inset(-12% -2% -12% -2%)', y: 0, duration: 1, ease: 'power3.out', clearProps: 'clipPath,transform', scrollTrigger: { trigger: h, start: 'top 94%', once: true } });
    });
    $$('.steps, .pts').filter(below).forEach(function (l) {
      var li = $$('li', l); gsap.set(li, { '--rys': 0 });
      ScrollTrigger.create({ trigger: l, start: 'top 84%', once: true, onEnter: function () { gsap.to(li, { '--rys': 1, duration: 1.3, ease: 'power2.inOut', stagger: .22 }); } });
    });
  }
})();
