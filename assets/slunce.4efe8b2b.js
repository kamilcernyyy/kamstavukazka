/* Světlo v břidlici. V klidu je pozadí tmavě modré; při příchodu do nové sekce přes něj pomalu přejede slunce
   a kámen se na chvíli ukáže: nejdřív žíly a hřebeny, pak zase pohasne. Když nesvítí, nic se nekreslí. */
(function () {
  'use strict';
  var d = document, zkus = /[?&]gl=1/.test(location.search), small = matchMedia('(max-width:760px)');
  /* ladění: síla, dohasínání (s), šířka paprsku, kolik kamene se odkryje, jak dlouho paprsek jede (s) */
  var N = { sila: .4, doz: 1.5, sirka: .3, odkryti: .62, jizda: 5.6 };
  if (!window.gsap || !window.createImageBitmap || !window.WebGL2RenderingContext) return;
  var S = { x: -.4, i: 0, smer: 1, uhel: .6 };

  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';
  /* paměť světla: kam paprsek dopadl, tam kámen chvíli svítí dál */
  var FP = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D A;uniform vec2 V,W;uniform float D,S,K,R,T;uniform vec4 P,Q;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float pas(vec2 v,vec4 b){float m=max(W.x,W.y*.75);float d=((v.x-b.x*W.x)+(v.y-.5*W.y)*b.y)/(m*b.z);float sv=mix(.72,1.25,clamp(v.y/W.y,0.,1.));d/=sv;float k=.72+.5*n(vec2(v.y/W.y*2.3+b.x*1.5,v.x/m*3.-T*.12))+.25*(n(v/m*9.)-.5);return (exp(-pow(abs(d)*1.55,2.6))*.72+exp(-pow(abs(d)*.8,2.))*.36)*k*b.w;}
void main(){vec2 p=vec2(gl_FragCoord.x,V.y-gl_FragCoord.y)/D;vec2 u=vec2(gl_FragCoord.x/V.x,(gl_FragCoord.y-S*D)/V.y);
float z=u.y<0.||u.y>1.?0.:texture(A,u).r;vec2 v=vec2(p.x,p.y-R);float l=max(pas(v,P),pas(v,Q));o=vec4(max(z*K-.0015,l),0,0,1);}`;
  /* kámen: žíly a hřebeny se rozsvítí dřív než plochy, stíny podle směru slunce, za textem se ztlumí */
  var FK = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D A,B,C,G;uniform vec2 V,W;uniform float D,Y,T,U,J,E,H,Z;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=vec2(gl_FragCoord.x,V.y-gl_FragCoord.y)/D;float L=texture(A,vec2(p.x*D/V.x,1.-p.y*D/V.y)).r*E;if(L<.004){o=vec4(0);return;}
vec2 q=vec2(p.x,p.y+Y);vec2 t=vec2((p.x-W.x*.5)/T+.5,q.y/(T*Z));vec4 m=texture(G,t);vec3 c=texture(C,t).rgb;vec2 g=m.rg*2.-1.;
float x=texture(B,vec2(q.x/W.x,q.y/H)).r;
float l=L*(1.+.5*(n(q*.011)-.5)+.3*(n(q*.05)-.5));float vi=smoothstep(m.b*.86-.16,m.b*.86+.46,l*J);vi*=vi*(1.6-.6*vi);
float s=dot(g,vec2(-cos(U),sin(U)));float y=dot(c,vec3(.3,.59,.11));float sv=(.30+.62*min(l,1.3))*(1.+pow(max(s,0.),1.15)*3.6)*(1.+min(s,0.)*.86);sv*=.84+.22*n(q*vec2(.62,.30))+.20*n(q*vec2(1.5,1.1));
vec3 r=c*sv;float w=dot(r,vec3(.3,.59,.11));r=mix(r,vec3(w)*vec3(1.16,1.,.80),smoothstep(.13,.46,w)*.82);
r+=vec3(1.,.84,.58)*pow(1.-m.b,3.)*l*l*.20*(.15+max(s,0.)*1.7);
w=dot(r,vec3(.3,.59,.11));float e=mix(.62,.15,x);r*=w>.001?e*(1.-exp(-w/e))/w:1.;
float zavoj=L*L*mix(1.,.45,x);o=vec4(r*vi+vec3(.050,.062,.088)*zavoj,vi);}`;

  function bmp(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b, { colorSpaceConversion: 'none' }); }); }
  var m = small.matches ? '-m' : '';
  Promise.all([bmp('/assets/modra' + m + '.avif'), bmp('/assets/kamen' + m + '.avif')]).then(function (t) { spust(t[0], t[1]); }).catch(function () { /* bez světla zůstává klidná tmavě modrá */ });

  function spust(barva, mapa) {
    var box = d.createElement('div'), cv = d.createElement('canvas'), OV = 160, sc = 1; box.className = 'slunce'; box.setAttribute('aria-hidden', 'true'); box.appendChild(cv);
    var gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return;
    var ri = gl.getExtension('WEBGL_debug_renderer_info'), kdo = String(gl.getParameter(ri ? ri.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); if (!zkus && /swiftshader|llvmpipe|software|basic render/i.test(kdo)) return;
    var plov = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'), alive = true;
    cv.addEventListener('webglcontextlost', function () { alive = false; box.remove(); });
    function prog(fs) {
      var p = gl.createProgram(), u = {}; [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); for (var i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { var k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p: p, u: u };
    }
    var P1 = prog(FP), P2 = prog(FK); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    function tex(im, wr) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      if (wr) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, wr ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t;
    }
    var pomer = mapa.height / mapa.width, tG = tex(mapa, 1), tC = tex(barva, 1), tB = null, vyska = 1, cw = 0, ch = 0, pam = [], i = 0, yb = 0, cas = 0;
    if (mapa.close) { mapa.close(); barva.close(); }

    /* mapa textů: za písmem kámen ztlumí hlas, i po dráze posuvných sloupců */
    function texty() {
      var q = 12, W = d.documentElement.clientWidth, H = d.body.scrollHeight, c = d.createElement('canvas'), x = c.getContext('2d'), r = d.createRange(), w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), o = [], n;
      while ((n = w.nextNode())) { var e = n.parentElement; if (!n.data.trim() || e.closest('script,style,.nav,.dock,.menu,.x1,dialog,.btn,.wa,.win,[hidden]')) continue; r.selectNodeContents(n); var po = e.closest('.wrk,.sls') ? 90 : e.closest('h2') ? 50 : 0; [].forEach.call(r.getClientRects(), function (b) { if (b.width > 2) o.push([b.left, b.top + scrollY - po, b.width, b.height + 2 * po]); }); }
      c.width = Math.ceil(W / q); c.height = Math.min(4096, Math.ceil(H / q)); x.fillRect(0, 0, c.width, c.height); x.scale(c.width / W, c.height / H); x.fillStyle = 'rgba(255,255,255,.27)';
      [64, 48, 36, 25, 16, 9].forEach(function (e) { x.beginPath(); o.forEach(function (b) { x.rect(b[0] - e, b[1] - e * .8, b[2] + 2 * e, b[3] + 1.6 * e); }); x.fill(); }); if (tB) gl.deleteTexture(tB); tB = tex(c); vyska = H;
    }
    function velikost() {
      var W = d.documentElement.clientWidth, C = innerHeight + 2 * OV, D = Math.min(devicePixelRatio || 1, small.matches ? 2 : 1.5) * sc; if (cw === W && Math.abs(ch - C) < 120 && cv._d === D) return;
      cw = W; ch = C; cv._d = D; cv.width = Math.round(W * D); cv.height = Math.round(C * D); cv.style.height = C + 'px'; pam.forEach(function (p) { gl.deleteTexture(p.t); gl.deleteFramebuffer(p.f); }); var bw = Math.ceil(W / 9), bh = Math.ceil(C / 9);
      pam = [0, 1].map(function () {
        var t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); if (plov) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, bw, bh, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (e) { gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t: t, f: f, w: bw, h: bh };
      });
    }
    function vaz(n, t) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); }
    function kresli(dt) {
      if (!alive) return; velikost(); var y = Math.max(0, Math.min(scrollY - OV, vyska - ch)), z = pam[i], n = pam[1 - i], u = P1.u, sir = N.sirka * (small.matches ? 1.5 : 1); cas += dt;
      gl.useProgram(P1.p); gl.bindFramebuffer(gl.FRAMEBUFFER, n.f); gl.viewport(0, 0, n.w, n.h); vaz(0, z.t); gl.uniform1i(u.A, 0); gl.uniform2f(u.V, n.w, n.h); gl.uniform2f(u.W, cw, innerHeight); gl.uniform1f(u.D, n.w / cw); gl.uniform1f(u.S, y - yb); gl.uniform1f(u.K, Math.exp(-dt / (N.doz * .55))); gl.uniform1f(u.R, scrollY - y); gl.uniform1f(u.T, cas);
      gl.uniform4f(u.P, S.x, .42 * S.smer, sir, S.i); gl.uniform4f(u.Q, 0, 0, 1, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); i = 1 - i; yb = y;
      u = P2.u; gl.useProgram(P2.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); vaz(0, n.t); vaz(1, tB); vaz(2, tC); vaz(3, tG); gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.C, 2); gl.uniform1i(u.G, 3);
      gl.uniform2f(u.V, cv.width, cv.height); gl.uniform2f(u.W, cw, innerHeight); gl.uniform1f(u.D, cv.width / cw); gl.uniform1f(u.Y, y); gl.uniform1f(u.T, small.matches ? 620 : Math.max(cw, 1100)); gl.uniform1f(u.Z, pomer); gl.uniform1f(u.U, S.uhel); gl.uniform1f(u.J, N.odkryti); gl.uniform1f(u.E, N.sila); gl.uniform1f(u.H, vyska); gl.drawArrays(gl.TRIANGLES, 0, 3);
      cv.style.transform = 'translate3d(0,' + y + 'px,0)';
    }

    /* nadpisy chytí stejné světlo ve chvíli, kdy přes ně paprsek jede */
    var nad = [].slice.call(d.querySelectorAll('.hd h2,h2.hd,.end h2,.tel,.sub h1')), Z = [206, 213, 228], J = [255, 250, 238];
    function nadpisy() {
      nad.forEach(function (e) {
        var b = e.getBoundingClientRect(), o = Math.min(1, S.i) * .85; if (o < .01 || b.bottom < -60 || b.top > innerHeight + 60) { if (e._s) { e.style.backgroundImage = e.style.color = e.style.backgroundClip = e.style.webkitBackgroundClip = ''; e._s = 0; } return; }
        var x = S.x * cw - (b.top + b.height / 2 - innerHeight / 2) * .42 * S.smer - b.left, r = .34 * cw, z = 'rgb(' + Z + ')'; e._s = 1;
        e.style.backgroundImage = 'linear-gradient(' + (90 + 18 * S.smer) + 'deg,' + z + ' ' + (x - r) + 'px,rgb(' + Z.map(function (v, k) { return Math.round(v + (J[k] - v) * o); }) + ') ' + x + 'px,' + z + ' ' + (x + r) + 'px)'; e.style.webkitBackgroundClip = e.style.backgroundClip = 'text'; e.style.color = 'transparent';
      });
    }

    /* přejezd při příchodu do nové sekce */
    var sek = [].slice.call(d.querySelectorAll('#uvod,.vyz,main .sec,.sub,.end')), kde = -1, tl = null, spi = true, ted = 0, hori = 0, slow = 0;
    function prejezd(sm) {
      if (d.hidden || (tl && tl.isActive() && tl.progress() < .6)) return; if (tl) tl.kill(); S.smer = sm; S.i = 0; var T = N.jizda;
      tl = gsap.timeline().fromTo(S, { x: sm > 0 ? -.3 : 1.3 }, { x: sm > 0 ? 1.3 : -.3, duration: T, ease: 'sine.inOut' }, 0).to(S, { i: 1, duration: T * .34, ease: 'sine.inOut' }, 0).to(S, { i: 0, duration: T * .40, ease: 'sine.inOut' }, T * .60); hori = performance.now(); if (spi) { spi = false; ted = 0; cv.style.display = 'block'; requestAnimationFrame(krok); }
    }
    function sekce() { var c = innerHeight * .62, s = 0; sek.forEach(function (e, k) { if (e.getBoundingClientRect().top <= c) s = k; }); if (s !== kde) { var prvni = kde < 0; kde = s; if (!prvni || !(sek[s] && sek[s].id === 'uvod')) prejezd(s % 2 ? 1 : -1); } }
    addEventListener('scroll', sekce, { passive: true });
    function krok(t) {
      if (!alive) return; var r = ted ? t - ted : 16, dt = Math.min(.05, r / 1000); ted = t; if (r > 34 && r < 400) slow++; else if (slow) slow -= .25;
      if (slow > 26 && !zkus) { slow = 0; if (sc > .6) sc = .6; else { alive = false; tl.kill(); S.i = 0; nadpisy(); box.remove(); return; } }   /* slabší zařízení: raději klid */
      S.uhel = .45 + .95 * Math.min(1, scrollY / Math.max(1, vyska - innerHeight)); kresli(dt); nadpisy(); if (tl && tl.isActive()) hori = performance.now();
      if (performance.now() - hori < N.doz * 2200) requestAnimationFrame(krok); else { spi = true; cv.style.display = 'none'; }
    }
    d.body.appendChild(box); velikost(); texty(); var cek; if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(cek); cek = setTimeout(function () { if (vyska !== d.body.scrollHeight || cw !== d.documentElement.clientWidth) texty(); }, 200); }).observe(d.body);
    window.SVETLO = { S: S, N: N, kresli: kresli, nadpisy: nadpisy, prejezd: prejezd, spi: function () { return spi; }, zab: function () { if (tl) tl.kill(); cv.style.display = 'block'; } }; sekce();
  }
})();
