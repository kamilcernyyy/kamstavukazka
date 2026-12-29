/* Slunce na břidlici a vytesaný nápis. Načte se až při prvním pohybu na stránce, kreslí jen když je co. */
(function () {
  'use strict';
  var d = document, ryt = [].slice.call(d.querySelectorAll('.rytina')), tesat = d.documentElement.classList.contains('rez'), small = matchMedia('(max-width:760px)');
  if (!window.gsap || !window.createImageBitmap) return;
  var S = { sila: 0, x: -.4, uhel: .6 };          // společné slunce: síla, poloha pruhu, směr světla

  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';
  var HL = '#version 300 es\nprecision highp float;out vec4 o;uniform vec2 V;uniform float D,T,Z,X,U;' +
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}';
  /* pruh světla mezi mraky: šikmý, s měkkým nepravidelným okrajem */
  var FS = HL + 'uniform sampler2D A,G;uniform float Y,R,W,H;' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,V.y-gl_FragCoord.y)/D;vec2 v=vec2(p.x,p.y-R);float okr=(Y<1.?1.:smoothstep(0.,120.,p.y))*smoothstep(0.,120.,V.y/D-p.y);p.y+=Y;' +
    'vec2 uv=vec2((p.x-(W-T)*.5)/T,p.y/(T*Z));vec3 b=texture(A,uv).rgb;vec2 g=texture(G,uv).rg*2.-1.;' +
    'float m=max(W,H*.8);vec2 q=vec2(v.x-X*W,v.y-H*.5)/m;q=vec2(q.x*.9+q.y*.42,q.y*.9-q.x*.42);' +
    'float k=n(q*3.2+vec2(U*1.3,4.))*.65+n(q*7.5-vec2(U*2.,1.))*.35;' +
    'float w=W<761.?.44:.32;float s=exp(-pow(abs(q.x)/w,2.4))*smoothstep(.16,.62,k+.12);' +
    'float r=dot(g,vec2(-cos(U),sin(U)));float y=dot(b,vec3(.299,.587,.114));' +
    'float txt=smoothstep(.02,.75,texture(K,vec2(p.x/W,p.y/B)).r);' +
    'float l=y*(.95+max(r,0.)*mix(3.6,2.4,txt))+max(r,0.)*mix(.16,.08,txt)+.02;l*=1.+min(r,0.)*.62;' +
    'float c=mix(.66,.33,txt),e=mix(.30,.17,txt);l=l<e?l:e+(c-e)*(1.-exp(-(l-e)/(c-e)));' +
    'vec3 z=mix(min(b*l/max(y,.02),vec3(l*1.7+.10)),vec3(l)*vec3(1.07,1.0,.90),smoothstep(.22,.66,l)*.86);float t=okr*clamp(s*S_,0.,1.);o=vec4(z*t,t);}'.replace('S_', 'P');
  FS = FS.replace('uniform float Y,R,W,H;', 'uniform float Y,R,W,H,P,B;uniform sampler2D K;');
  /* řez dlátem do V: hloubka roste od středu tahu k hraně, písmena přibývají zleva */
  var FN = HL + 'uniform sampler2D N;uniform float C,P;' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,V.y-gl_FragCoord.y);vec2 uv=vec2(p.x/V.x,p.y/(V.x*Z));vec4 t=texture(N,uv);' +
    'float e=(t.r*255.-64.)/2.6;vec2 g=(t.gb*255.-128.)/120.;vec2 s=vec2(uv.x,uv.y*Z);' +
    'float hr=n(s*190.)*.5+n(s*430.)*.3+h(floor(s*330.))*.2,jm=n(s*vec2(520.,260.));' +
    'float c=clamp((C*1.45-uv.x-hr*.05)/.42,0.,1.);c=c*c*(3.-2.*c);float mz=(1.-c)*70.+(hr-.5)*13.*(1.-c);' +
    'float px=1600./V.x;float a=smoothstep(mz-.7*px,mz+.7*px,e)*step(.001,c);' +
    'vec2 L=vec2(cos(U),-sin(U));float hl=length(g);vec2 gn=g/max(hl,.12);' +
    'gn+=(vec2(n(s*150.+9.),n(s*150.+31.))-.5)*.34;' +
    'float f=dot(gn,L);float mal=step(V.x/D,600.);float sv=mix(.57,.76,mal)+mix(.27,.13,mal)*f+(jm-.5)*.10+(hr-.5)*.09;' +
    'float hrana=smoothstep(5.,0.,e-mz);sv*=1.-hrana*.35*step(f,0.);sv+=hrana*.12*step(0.,f);' +
    'float q=uv.x+uv.y*.12-X;float zar=P*exp(-q*q*26.);sv*=1.+zar*(.16+.34*max(f,0.));' +
    'vec3 k=mix(mix(vec3(.70,.82,1.12),vec3(1.03,1.0,.955),smoothstep(.36,.80,sv)),vec3(1.08,1.0,.86),zar*.7)*(sv+.10);k=k/(1.+.22*max(k-.62,0.));' +
    'float lem=a<.5&&c>.98?smoothstep(-3.2*px,0.,e):0.;float ls=dot(-gn,L);' +
    'vec3 lk=ls>0.?vec3(.8,.85,.9):vec3(0.);float la=lem*abs(ls)*(ls>0.?.38+.4*zar:.6)*(1.-a);' +
    'float al=a+la*(1.-a);o=vec4(k*a+lk*la*(1.-a),al);}';

  function start(cv, fs, sam) {
    var gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    var pr = gl.createProgram(), ok = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].every(function (x) {
      var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) || (console.warn(gl.getShaderInfoLog(s)), false);
    });
    gl.linkProgram(pr); if (!ok || !gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.bindAttribLocation(pr, 0, 'a'); var at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    var loc = {};
    sam.forEach(function (s, i) {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, s.r ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, s.r ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.uniform1i(gl.getUniformLocation(pr, s.n), i);
    });
    var alive = true; cv.addEventListener('webglcontextlost', function () { alive = false; cv.style.display = 'none'; });
    return {
      draw: function (u) {
        if (!alive) return; gl.viewport(0, 0, cv.width, cv.height); u.V = [cv.width, cv.height];
        for (var k in u) { if (!(k in loc)) loc[k] = gl.getUniformLocation(pr, k); if (u[k].length) gl.uniform2fv(loc[k], u[k]); else gl.uniform1f(loc[k], u[k]); }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }, tex: function (i, im) { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); }, ok: function () { return alive; }
    };
  }
  function bmp(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b, { colorSpaceConversion: 'none' }); }); }

  var m = small.matches ? '-m' : '';
  /* po krocích, ať se stránka ani na chvíli nezasekne: nápis v úvodu, slunce, nápis v patičce až když je blízko */
  var klidne = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 900 }); } : function (f) { setTimeout(f, 60); };
  bmp('/assets/napis.avif').then(function (nm) {
    ryt.forEach(function (r) {
      if (r.classList.contains('prvni')) return napis(r, nm, true);
      var o = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { o.disconnect(); napis(r, nm); } }, { rootMargin: '600px 0px' }); o.observe(r);
    });
    var svetlo = function () {
      Promise.all([bmp('/assets/modra' + m + '.avif'), bmp('/assets/relief' + m + '.avif')]).then(function (t) { klidne(function () { slunce(t[0], t[1]); }); }).catch(function () { /* bez reliéfu zůstává klidná břidlice */ });
    };
    if (!tesat) svetlo(); else if (!small.matches) setTimeout(svetlo, 1200);
    else { var pohyb = function () { ['scroll', 'touchstart'].forEach(function (n) { removeEventListener(n, pohyb); }); svetlo(); }; ['scroll', 'touchstart'].forEach(function (n) { addEventListener(n, pohyb, { passive: true }); }); }
  }).catch(function () { d.documentElement.classList.remove('rez'); });

  var kresli = [];
  function slunce(im, rel) {
    var box = d.createElement('div'), cv = d.createElement('canvas'), OV = 140, sc = 1, slow = 0, w0 = 0, h0 = 0, vyska = 0; box.className = 'slunce'; box.setAttribute('aria-hidden', 'true'); box.appendChild(cv);
    var g = start(cv, FS, [{ n: 'A', im: im, r: 1 }, { n: 'G', im: rel, r: 1 }, { n: 'K', im: klid() }]); if (!g) return; d.body.appendChild(box);
    /* mapa textů: za písmem slunce zeslábne, aby šlo pořád dobře číst */
    function klid() {
      var q = 12, W = d.documentElement.clientWidth, B = d.body.scrollHeight, c = d.createElement('canvas'), x = c.getContext('2d'), w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), r = d.createRange(), n, o = [];
      while ((n = w.nextNode())) { if (!n.data.trim() || n.parentElement.closest('script,style,.nav,.dock,.menu,dialog,.btn,.wa,.win,.lom,[hidden]')) continue; r.selectNodeContents(n); var pr = n.parentElement, ry = [].slice.call(r.getClientRects()), po = pr.closest('.work') ? 90 : pr.closest('h2') ? 50 : 0;
        /* posuvné texty: klidné místo se protáhne o jejich dráhu */
        ry.forEach(function (b) { o.push(po ? { left: b.left, top: b.top - po, width: b.width, height: b.height + 2 * po } : b); }); }
      c.width = Math.ceil(W / q); c.height = Math.ceil(B / q); x.fillRect(0, 0, c.width, c.height); x.scale(c.width / W, c.height / B); x.fillStyle = 'rgba(255,255,255,.26)';
      [70, 54, 40, 28, 18, 10].forEach(function (e) { x.beginPath(); o.forEach(function (b) { if (b.width > 2) x.roundRect ? x.roundRect(b.left - e, b.top + scrollY - e * .8, b.width + 2 * e, b.height + 1.6 * e, e) : x.rect(b.left - e, b.top + scrollY - e * .8, b.width + 2 * e, b.height + 1.6 * e); }); x.fill(); });
      vyska = B; return c;
    }
    var cas; if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(cas); cas = setTimeout(function () { if (vyska !== d.body.scrollHeight || w0 !== d.documentElement.clientWidth) g.tex(2, klid()); }, 200); }).observe(d.body);
    function draw() {
      var W = d.documentElement.clientWidth, H = innerHeight, C = H + 2 * OV, y = Math.max(0, Math.min(scrollY - OV, box.clientHeight - C)), D = sc;
      if (W !== w0 || C !== h0 || cv._s !== sc) { w0 = W; h0 = C; cv._s = sc; cv.width = Math.round(W * D); cv.height = Math.round(C * D); cv.style.height = C + 'px'; }
      cv.style.transform = 'translateY(' + y + 'px)';
      g.draw({ D: D, T: small.matches ? 760 : Math.max(W, 1000), Z: im.height / im.width, X: S.x, U: S.uhel, Y: y, R: scrollY - y, W: W, H: H, P: S.sila * (small.matches ? .7 : 1), B: vyska });
      kresli.forEach(function (f) { f(); });
    }
    /* když zařízení nestíhá, ubere se rozlišení; když nestíhá ani pak, slunce se už nevrátí */
    var tl, last = 0;
    function krok() { var n = performance.now(); if (last && n - last > 34) slow++; last = n; if (slow > 24) { slow = 0; if (sc > .6) sc = .6; else { tl.kill(); gsap.to(cv, { opacity: 0, duration: .8, onComplete: function () { box.remove(); S.sila = 0; kresli.forEach(function (f) { f(); }); } }); return; } } draw(); }
    function pruchod() {
      /* na světlém kameni není slunce vidět, tak se nekreslí */
      var ve = [].some.call(d.querySelectorAll('.lom'), function (l) { var r = l.getBoundingClientRect(); return r.top < 0 && r.bottom > innerHeight; });
      if (d.hidden || ve || d.querySelector('dialog[open]')) return void gsap.delayedCall(ve ? 1.5 : 4, pruchod);
      var zl = Math.random() < .5, a = gsap.utils.random(.35, .75); last = 0; cv.style.display = 'block';
      S.x = zl ? -.3 : 1.25;
      tl = gsap.timeline({ onUpdate: krok, onComplete: function () { cv.style.display = 'none'; gsap.delayedCall(gsap.utils.random(7, 13), pruchod); } });
      tl.fromTo(S, { uhel: zl ? a : Math.PI - a }, { uhel: zl ? a + .75 : Math.PI - a - .75, duration: 9, ease: 'none' }, 0)
        .to(S, { x: zl ? 1.25 : -.3, duration: 9, ease: 'sine.inOut' }, 0)
        .fromTo(S, { sila: 0 }, { sila: 1, duration: 2.4, ease: 'sine.inOut' }, 0)
        .to(S, { sila: .72, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 3.2)
        .to(S, { sila: 0, duration: 2.6, ease: 'sine.inOut' }, 6.4);
    }
    gsap.delayedCall(tesat ? 1.1 : .5, pruchod);
  }

  function napis(el, nm, uvod) {
    var cv = d.createElement('canvas'), st = { c: uvod && !tesat ? 1 : 0 }, on = false, hra = null; cv.setAttribute('aria-hidden', 'true');
    var g = start(cv, FN, [{ n: 'N', im: nm }]); if (!g) { if (uvod) d.documentElement.classList.remove('rez'); return; }
    el.appendChild(cv); el.classList.add('zive');
    function draw() {
      var D = Math.min(devicePixelRatio || 1, 2), w = Math.round(el.clientWidth * D), h = Math.round(el.clientHeight * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      g.draw({ D: D, Z: nm.height / nm.width, C: st.c, X: S.x, U: 2.2 + (S.uhel - 2.2) * .6 * S.sila, P: S.sila }); if (!g.ok()) el.classList.remove('zive');
    }
    if (st.c) draw();
    kresli.push(function () { if (on && st.c >= 1) draw(); });
    new IntersectionObserver(function (e) {
      on = e[e.length - 1].isIntersecting; if (!on) return;
      if (st.c < 1 && !hra) { hra = gsap.to(st, { c: 1, duration: uvod ? 2.3 : 2.6, ease: 'power1.inOut', onUpdate: draw }); if (uvod) try { sessionStorage.setItem('ryto', '1'); } catch (x) { } } else if (st.c >= 1) draw();
    }, { threshold: .25 }).observe(el);
    addEventListener('resize', function () { if (st.c > 0) draw(); });
  }
})();
