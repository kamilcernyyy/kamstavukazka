
(function () {
  'use strict';
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  document.documentElement.classList.add('js');

  /* ---- mobilní menu ---- */
  var burger = document.querySelector('.burger');
  var mmenu = document.getElementById('mmenu');
  function toggleMenu(force) {
    if (!burger || !mmenu) return;
    var open = force !== undefined ? force : burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    mmenu.hidden = !open;
  }
  if (burger) burger.addEventListener('click', function () { toggleMenu(); });
  var tabMenu = document.querySelector('.tab-menu');
  if (tabMenu) tabMenu.addEventListener('click', function () {
    toggleMenu(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  if (mmenu) mmenu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') toggleMenu(false);
  });

  /* ---- prolínačka v hero ---- */
  var slides = [].slice.call(document.querySelectorAll('.hE .sl'));
  var dots = [].slice.call(document.querySelectorAll('.hE .dots i'));
  if (slides.length > 1 && !reduce) {
    var i = 0;
    setInterval(function () {
      slides[i].classList.remove('on'); if (dots[i]) dots[i].classList.remove('on');
      i = (i + 1) % slides.length;
      slides[i].classList.add('on'); if (dots[i]) dots[i].classList.add('on');
    }, 3000);
  }

  /* ---- filtr galerie ---- */
  var filters = [].slice.call(document.querySelectorAll('.filters .f'));
  var tiles = [].slice.call(document.querySelectorAll('#galerie .g'));
  var nores = document.querySelector('.nores');
  if (filters.length && tiles.length) {
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.filter;
        filters.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var shown = 0;
        tiles.forEach(function (t) {
          var ok = id === 'vse' || (' ' + t.dataset.tags + ' ').indexOf(' ' + id + ' ') > -1;
          t.hidden = !ok; if (ok) shown++;
        });
        if (nores) nores.hidden = shown > 0;
      });
    });
  }

  /* ---- lightbox ---- */
  var gal = [].slice.call(document.querySelectorAll('.gal .g'));
  if (gal.length) {
    var lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<img alt=""><p class="cap"></p>' +
      '<button class="x" type="button" aria-label="Zavřít">&times;</button>' +
      '<button class="pv" type="button" aria-label="Předchozí">&#8249;</button>' +
      '<button class="nx" type="button" aria-label="Další">&#8250;</button>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.cap'), cur = 0, opener = null;
    function visible() { return gal.filter(function (g) { return !g.hidden; }); }
    function show(list, n) {
      cur = (n + list.length) % list.length;
      var g = list[cur];
      lbImg.src = g.dataset.full; lbImg.alt = g.dataset.cap || '';
      lbCap.textContent = g.dataset.cap || '';
    }
    function open(g) {
      opener = g; var list = visible();
      show(list, list.indexOf(g)); lb.classList.add('on');
      document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus();
    }
    function close() {
      lb.classList.remove('on'); document.body.style.overflow = '';
      if (opener) opener.focus();
    }
    gal.forEach(function (g) { g.addEventListener('click', function () { open(g); }); });
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.pv').addEventListener('click', function () { show(visible(), cur - 1); });
    lb.querySelector('.nx').addEventListener('click', function () { show(visible(), cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(visible(), cur - 1);
      if (e.key === 'ArrowRight') show(visible(), cur + 1);
    });
  }

  /* ---- odkrývání při scrollu (GSAP) ---- */
  function reveal() {
    var els = [].slice.call(document.querySelectorAll('[data-reveal]'));
    if (!els.length) return;
    if (reduce || !window.gsap || !window.ScrollTrigger) {
      els.forEach(function (el) { el.style.opacity = '1'; });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    els.forEach(function (el) {
      gsap.fromTo(el, { opacity: 0, y: 22 }, {
        opacity: 1, y: 0, duration: .7, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
  if (document.readyState === 'complete') reveal();
  else window.addEventListener('load', reveal);
})();
