/* Úvod: pět fotek po čtyřech vteřinách. Kamera se hýbe opravdu v prostoru: každá fotka má hloubkovou mapu,
   popředí ujíždí rychleji než pozadí. Bez WebGL se fotky jen klidně posouvají, při omezeném pohybu stojí. */
(function () {
  'use strict';
  var d = document, sek = d.querySelector('.x1'), box = d.querySelector('.kam'); if (!box) return;
  var img = box.querySelector('img'), tik = [].slice.call(sek.querySelectorAll('.xt button')), cap = sek.querySelector('.xc'), stop = sek.querySelector('.xz');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, m = /uvod-1-(m?)(\d+)\.(avif|webp)/.exec(img.currentSrc || img.src); if (!m) return;
  var SILA = [.9, .22, .9, .7, .25];   /* kolik hloubky snese která fotka: rovné hrany staveb se nesmějí ohýbat */
  var N = tik.length, T = 4, X = 1.15, url = function (i) { return '/foto/uvod-' + (i + 1) + '-' + m[1] + m[2] + '.' + m[3]; }, hl = function (i) { return '/foto/uvod-' + (i + 1) + '-' + (m[1] ? 'm' : 'd') + 'h.webp'; };
  var cas = 0, ted = 0, byl = -1, zac = [], stoji = calm, videt = true, zkus = /[?&]gl=1/.test(location.search), kresli = null, mam = {}, bary = tik.map(function (b) { return b.firstElementChild; });
  zac[0] = 0;

  function nacti(u) { var i = new Image(); i.decoding = 'async'; i.src = u; return i.decode().then(function () { return i; }); }
  function popis(i) {
    tik.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); b.classList.toggle('za', k < i); });
    var t = tik[i].getAttribute('aria-label'); if (cap.textContent === t) return;
    if (calm) cap.textContent = t; else gsap.to(cap, { opacity: 0, y: -6, duration: .22, onComplete: function () { cap.textContent = t; gsap.fromTo(cap, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .45, ease: 'power2.out' }); } });
  }
  function na(i) { if (i === ted) return; byl = ted; ted = i; zac[i] = cas; popis(i); }
  function faze(i) { return Math.min(1.25, (cas - zac[i]) / (T + X)); }

  /* prostorová kamera */
  var VS = '#version 300 es\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0,1);}';
  var FS = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B,C,D;uniform vec2 K;uniform vec4 P,Q;uniform vec2 S;uniform float M;' +
    'vec2 kde(sampler2D h,vec2 u,vec4 c,float t){vec2 p=(u-.5)*K/c.w+.5;p+=c.xy*(1.-.45*t);vec2 s=p;for(int i=0;i<9;i++){float z=(texture(h,s).r-.42)*t;s=mix(s,p+z*(c.xy+(p-.5)*c.z),.8);}return s;}' +
    'void main(){vec2 s=kde(C,v,P,S.x);vec3 k=texture(A,s).rgb;if(M<1.){vec2 q=kde(D,v,Q,S.y);float z=texture(C,s).r;float m=smoothstep(0.,1.,clamp(M*1.45-(1.-z)*.45,0.,1.));k=mix(texture(B,q).rgb,k,m);}o=vec4(k,1);}';
  function prostor() {
    var cv = d.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: !zkus }); if (!gl) return null;
    /* bez grafické karty by kameru počítal procesor a stránka by se zasekávala: tam stačí posun obrázků */
    var ri = gl.getExtension('WEBGL_debug_renderer_info'), kdo = String(gl.getParameter(ri ? ri.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); if (!zkus && /swiftshader|llvmpipe|software|basic render/i.test(kdo)) return null;
    var pr = gl.createProgram(), ok = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].every(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s); return gl.getShaderParameter(s, gl.COMPILE_STATUS); });
    gl.linkProgram(pr); if (!ok || !gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    var L = {}; ['A', 'B', 'C', 'D', 'K', 'P', 'Q', 'M', 'S'].forEach(function (n) { L[n] = gl.getUniformLocation(pr, n); }); gl.uniform1i(L.A, 0); gl.uniform1i(L.B, 1); gl.uniform1i(L.C, 2); gl.uniform1i(L.D, 3);
    var tx = [], sc = 1, slow = 0, last = 0, pom = m[1] ? .86 : 1.6; cv.setAttribute('aria-hidden', 'true');
    var konec = false; function jinak() {   /* slabší zařízení: nejdřív připravit obrázky, pak teprve sundat plátno */
      if (konec) return; konec = true; var n = vrstvy(); n.pridej(ted).then(function () { mam = {}; mam[ted] = Promise.resolve(); mam[ted].je = true; kresli = n; n(); cv.remove(); [1, 2, 3, 4].reduce(function (p, k) { return p.then(function () { return chci((ted + k) % N); }); }, Promise.resolve()); });
    }
    cv.addEventListener('webglcontextlost', jinak);
    function nahraj(im, mip) {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D, w, gl.MIRRORED_REPEAT); }); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t;
    }
    function kam(i) { var f = faze(i), s = i % 2 ? -1 : 1; return [(f - .5) * .1, (f - .5) * .022 * s, -.02 - f * .12, 1.15 + f * .08, SILA[i]]; }
    var api = function () {
      var n = performance.now(); if (last && n - last > 30 && n - last < 400) slow++; else if (slow) slow -= .25; last = n;
      if (slow > 30 && !zkus && !konec) { slow = 0; if (sc > .6) sc = .6; else return jinak(); }
      var D = Math.min(devicePixelRatio || 1, 2) * sc, w = Math.min(2560, Math.round(box.clientWidth * D)), h = Math.round(w * box.clientHeight / box.clientWidth); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); var r = w / h; gl.uniform2f(L.K, r > pom ? 1 : r / pom, r > pom ? pom / r : 1);
      var x = byl < 0 ? 1 : Math.min(1, (cas - zac[ted]) / X), a = tx[ted], b = tx[x < 1 ? byl : ted]; if (!a || !b) return;
      [a[0], b[0], a[1], b[1]].forEach(function (t, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      var kp = kam(ted), kq = kam(x < 1 ? byl : ted); gl.uniform4fv(L.P, kp.slice(0, 4)); gl.uniform4fv(L.Q, kq.slice(0, 4)); gl.uniform2f(L.S, kp[4], kq[4]); gl.uniform1f(L.M, x); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!cv.parentNode) { box.appendChild(cv); gsap.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: .9, ease: 'power1.inOut' }); }
    };
    api.pridej = function (i) { return Promise.all([nacti(url(i)), nacti(hl(i))]).then(function (r) { return Promise.all(r.map(function (z) { return window.createImageBitmap ? createImageBitmap(z) : z; })); }).then(function (r) { tx[i] = [nahraj(r[0], true), nahraj(r[1])]; r.forEach(function (b) { if (b.close) b.close(); }); }); };
    return api;
  }
  /* jednodušší cesta: vrstvy obrázků */
  function vrstvy() {
    var el = [img];
    var api = function () {
      var x = byl < 0 || !el[byl] ? 1 : calm ? 1 : Math.min(1, (cas - zac[ted]) / X);
      el.forEach(function (e, i) { if (!e) return; var f = faze(i) || 0, vid = i === ted || (i === byl && x < 1); e.style.visibility = vid ? 'visible' : 'hidden'; if (!vid) return; e.style.zIndex = i === ted ? 1 : 0; e.style.opacity = i === ted ? x : 1; if (!calm) e.style.transform = 'scale(' + (1.09 + f * .07) + ') translate3d(' + (1.6 - f * 3.2) + '%,0,0)'; });
    };
    api.pridej = function (i) { if (el[i]) return Promise.resolve(); return nacti(url(i)).then(function (z) { z.alt = ''; z.style.visibility = 'hidden'; box.appendChild(z); el[i] = z; }); };
    return api;
  }
  function chci(i) { return mam[i] || (mam[i] = kresli.pridej(i).then(function () { mam[i].je = true; }, function () { mam[i] = null; })); }

  kresli = (!calm && prostor()) || vrstvy();
  tik.forEach(function (b, i) { b.addEventListener('click', function () { chci(i).then(function () { na(i); if (calm) kresli(); }); }); });
  if (calm) { stop.hidden = true; popis(0); return; }
  stop.addEventListener('click', function () { stoji = !stoji; stop.setAttribute('aria-pressed', stoji ? 'true' : 'false'); stop.setAttribute('aria-label', stoji ? 'Pustit střídání fotek' : 'Zastavit střídání fotek'); });
  new IntersectionObserver(function (e) { videt = e[e.length - 1].isIntersecting; }).observe(box);
  var bezi = false;
  chci(0).then(function () {
    bezi = true; chci(1).then(function () { return chci(2); }).then(function () { return chci(3); }).then(function () { return chci(4); });
  });
  gsap.ticker.add(function (t, dt) {
    if (!bezi || !videt || d.hidden) return;
    if (!stoji) cas += Math.min(dt, 60) / 1000;
    var dal = (ted + 1) % N; if (cas - zac[ted] >= T && mam[dal] && mam[dal].je) na(dal);
    kresli(); var p = Math.min(1, (cas - zac[ted]) / T); bary.forEach(function (b, i) { b.style.transform = 'scaleX(' + (i < ted ? 1 : i === ted ? p : 0) + ')'; });
  });
  window.KAMERA = { na: na, cas: function (v) { cas = zac[ted] + v; kresli(); }, stop: function () { stoji = true; }, stav: function () { return [ted, +(cas - zac[ted]).toFixed(2), kresli.pridej && box.querySelector('canvas') ? 'gl' : 'img', Object.keys(mam).filter(function (i) { return mam[i] && mam[i].je; }).length]; } };
})();
