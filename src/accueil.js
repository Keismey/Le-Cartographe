/* L'écran d'accueil : le tableau « la carte qui devient paysage », animé.
   Deux toiles superposées, cadrées ensemble : le tableau dans un nuanceur WebGL (l'eau coule, les nuages passent, le vent
   agite les arbres, la lumière tourne), puis les petites choses dessinées (moulin, navire, oiseaux, fumées, poussières d'or).
   Sans WebGL, le tableau reste une image fixe sous les petites choses. Tout s'arrête hors de l'accueil.
   Coordonnées : celles du tableau, 756 × 1344. Images préparées par assets/relief/accueil.py.
     var A = Accueil({ fond, eau, vie, ailes, navire }) ; A.toile (à poser dans l'écran) ; A.marche(oui) ; A.eveil() ; A.etincelles(x, y) */
(function (root) {
  'use strict';
  var IW = 756, IH = 1344, HORIZON = 455;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = ['precision highp float;uniform sampler2D I,E,V,N;uniform vec4 C;uniform vec2 R;uniform float t,ev,par;',
    'float n(vec2 p){return texture2D(N,p).r;}',
    'void main(){',
    ' vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),q=s/C.x+C.yz;q.x-=par*mix(.2,1.,smoothstep(440.,1100.,q.y));',
    ' vec2 D=vec2(1./756.,1./1344.),u=q*D;vec3 vie=texture2D(V,u).rgb;',
    /* le vent : par bouffées */
    ' float raf=.55+.9*n(vec2(q.x*.0012-t*.05,q.y*.0009));q.x+=sin(t*2.1+q.x*.045+q.y*.06)*vie.g*1.9*raf;q.y+=cos(t*1.7+q.x*.07)*vie.g*.7*raf;',
    /* l'aiguille de la boussole cherche le nord */
    ' vec2 b=(q-vec2(614.7,940.6))/vec2(31.,20.5);float rb=length(b);if(rb<1.){float a=(sin(t*.83)*.2+sin(t*2.9)*.07)*(1.-smoothstep(.82,1.,rb));b=mat2(cos(a),sin(a),-sin(a),cos(a))*b;q=vec2(614.7,940.6)+b*vec2(31.,20.5);}',
    ' u=q*D;vec3 e=texture2D(E,u).rgb;vec3 c;float eau=e.r;',
    ' if(eau>.01){vec2 f=(e.gb-.502)*2.,w=vec2(n(q*.006+t*.02)-.5,n(q*.007+vec2(.4,-t*.024))-.5);float k=length(f);vec2 o=(f*17.*smoothstep(.2,.8,k)+w*9.*(1.-k*.6)+vec2(f.x*6.,0.))*eau;',
    '  float a=fract(t*.42+n(q*.004)*.6),d=fract(a+.5);c=mix(texture2D(I,(q-o*(a-.5))*D).rgb,texture2D(I,(q-o*(d-.5))*D).rgb,abs(1.-2.*a));',
    /* reflets : ils filent avec le courant, et scintillent au large */
    '  float mer=step(q.y,600.)*step(q.x,290.);vec2 g=mix(vec2(dot(q,vec2(-f.y,f.x))*.05,dot(q,f)*.011-t*.28),vec2(q.x*.009+t*.012,q.y*.06),mer);',
    '  float r=smoothstep(.6,.78,n(g))*.5+mer*smoothstep(.66,.74,n(q*vec2(.03,.11)+t*.03))*smoothstep(.55,.7,n(q*vec2(.05,.09)-t*.04))*.9;c=mix(c,vec3(1.,.99,.93),r*eau*.62);}',
    ' else c=texture2D(I,u).rgb;',
    /* nuages d'aquarelle */
    ' float ciel=vie.r;if(ciel>.01){float h=clamp(q.y/455.,0.,1.);vec2 p=vec2(q.x*.00105,q.y*.0024);float a=n(p+vec2(-t*.0052,0.)),m=n(p*2.3+vec2(-t*.0083,.37)),d=smoothstep(.5,.72,a*.68+m*.36)*(1.-.55*h);',
    '  float dessous=smoothstep(.5,.78,n(p+vec2(-t*.0052,-.045))*.68+m*.36);c=mix(c,mix(vec3(1.,.995,.97),vec3(.80,.85,.87),dessous*.0+(1.-dessous)*.42),d*ciel*.86);}',
    /* leur ombre glisse sur le pays, sans toucher le parchemin */
    ' float pays=(1.-ciel)*(1.-vie.b);float o=smoothstep(.5,.68,n(vec2(q.x*.0011-t*.009,q.y*.0021+.2)));c*=1.-o*.17*pays;c+=(1.-o)*pays*vec3(.035,.026,.0);',
    /* rayons de soleil */
    ' vec2 l=q-vec2(860.,-120.);float an=atan(l.x,l.y),ra=smoothstep(.44,.8,n(vec2(an*.62+t*.0035,t*.004)))*smoothstep(1500.,300.,length(l));c+=vec3(1.,.86,.56)*ra*.17*(1.-.6*vie.b);',
    /* la frontière entre le papier et le pays respire */
    ' float fr=exp(-pow((q.y-797.)/26.,2.))*step(150.,q.x)*step(q.x,612.);c+=vec3(1.,.8,.4)*fr*(.10+.10*sin(t*1.1))*(.4+n(vec2(q.x*.006,t*.05)));',
    /* l'éveil : du croquis à l'encre vers la couleur, du parchemin vers le ciel */
    ' if(ev<1.){float g=dot(c,vec3(.3,.55,.15)),y=1.-q.y/1344.+(n(q*.0032)-.5)*.34,k=smoothstep(y-.05,y+.1,ev*1.5-.2);vec3 cr=mix(vec3(.30,.20,.13),vec3(.97,.92,.80),smoothstep(.12,.82,g));c=mix(cr,c,k)+vec3(1.,.72,.3)*exp(-pow((y+.02-(ev*1.5-.2))/.035,2.))*.45;}',
    ' c*=.985+.03*n(s*.011);gl_FragColor=vec4(c,1.);}'].join('\n');

  /* bruit qui se répète sans couture : trois octaves, étalées de 0 à 1 */
  function bruit() {
    var T = 256, F = new Float32Array(T * T), g = 7, mn = 9, mx = -9;
    function al() { g = (g * 16807) % 2147483647; return g / 2147483647; }
    [[5, .55], [11, .28], [23, .17]].forEach(function (o) {
      var n = o[0], G = []; for (var i = 0; i < n * n; i++) G.push(al());
      for (var y = 0; y < T; y++) for (var x = 0; x < T; x++) {
        var a = x * n / T, b = y * n / T, i0 = a | 0, j0 = b | 0, u = a - i0, v = b - j0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); var i1 = (i0 + 1) % n, j1 = (j0 + 1) % n;
        F[y * T + x] += o[1] * ((G[j0 * n + i0] * (1 - u) + G[j0 * n + i1] * u) * (1 - v) + (G[j1 * n + i0] * (1 - u) + G[j1 * n + i1] * u) * v);
      }
    });
    F.forEach(function (v) { mn = Math.min(mn, v); mx = Math.max(mx, v); });
    var D = new Uint8Array(T * T * 4); F.forEach(function (v, i) { D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = (v - mn) / (mx - mn) * 255; D[i * 4 + 3] = 255; }); return D;
  }

  root.Accueil = function (src) {
    var toile = document.createElement('div'), fixe = new Image(), cg = document.createElement('canvas'), cd = document.createElement('canvas'), x = cd.getContext('2d');
    toile.className = 'tableau'; toile.setAttribute('aria-hidden', 'true'); fixe.alt = ''; fixe.draggable = false; toile.appendChild(fixe); toile.appendChild(cg); toile.appendChild(cd); cg.style.opacity = 0;
    var calme = window.matchMedia('(prefers-reduced-motion: reduce)'), W = 0, H = 0, dg = 1, dd = 1, C = { s: 1, x: 0, y: 0 }, par = 0, vise = 0, va = false, rid = 0, avant = 0, t = 20, ev = 1, lent = .03, fin = 1, gl = null, U = {}, pret = false;
    function charge(u) { var i = new Image(); i.src = u; return i; }
    var img = { fond: fixe, eau: charge(src.eau), vie: charge(src.vie) }, ailes = charge(src.ailes), navire = charge(src.navire); fixe.src = src.fond;

    function monte() {
      try {
        gl = cg.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return;
        var P = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(P, s); });
        gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var a = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        ['C', 'R', 't', 'ev', 'par'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        ['I', 'E', 'V', 'N'].forEach(function (n, i) {
          gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); var bord = i === 3 ? gl.REPEAT : gl.CLAMP_TO_EDGE;
          [[gl.TEXTURE_WRAP_S, bord], [gl.TEXTURE_WRAP_T, bord], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
          if (i === 3) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, bruit()); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, [img.fond, img.eau, img.vie][i]);
          gl.uniform1i(gl.getUniformLocation(P, n), i);
        });
        pret = true; cg.style.opacity = 1;
      } catch (e) { console.warn('accueil sans WebGL', e); gl = null; pret = false; cg.style.opacity = 0; }
    }
    cg.addEventListener('webglcontextlost', function (e) { e.preventDefault(); pret = false; cg.style.opacity = 0; }); cg.addEventListener('webglcontextrestored', monte);
    Promise.all([img.fond, img.eau, img.vie].map(function (i) { return i.decode ? i.decode() : new Promise(function (ok, non) { i.onload = ok; i.onerror = non; }); })).then(function () { monte(); if (va) peint(0); }, function () {});

    /* le tableau couvre l'écran ; en largeur, on garde l'horizon vers le milieu */
    function cadre() {
      var w = toile.clientWidth, h = toile.clientHeight; if (!w || (w === W && h === H)) return !!w; W = w; H = h;
      var s = Math.max(W / (IW - 26), H / IH), vu = H / s; C.s = s; C.x = (IW - W / s) / 2; C.y = Math.max(0, Math.min(IH - vu, HORIZON - vu * .46));
      var d = window.devicePixelRatio || 1; dg = Math.min(d, 1.6, Math.sqrt(1.5e6 / (W * H))) * fin; dd = Math.min(d, 2); cg.width = W * dg; cg.height = H * dg; cd.width = W * dd; cd.height = H * dd;
      fixe.style.cssText = 'width:' + IW * s + 'px;height:' + IH * s + 'px;left:' + -C.x * s + 'px;top:' + -C.y * s + 'px'; return true;
    }
    function dep(y) { var k = Math.max(0, Math.min(1, (y - 440) / 660)); return .2 + .8 * k * k * (3 - 2 * k); }

    /* ───────── les petites choses ───────── */
    function al(a, b) { return a + Math.random() * (b - a); }
    function halo(r, g, b) { var c = document.createElement('canvas'); c.width = c.height = 32; var q = c.getContext('2d'), d = q.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, 'rgba(' + [r, g, b] + ',1)'); d.addColorStop(.28, 'rgba(' + [r, g, b] + ',.55)'); d.addColorStop(1, 'rgba(' + [r, g, b] + ',0)'); q.fillStyle = d; q.fillRect(0, 0, 32, 32); return c; }
    /* un cœur clair dans un halo d'ambre : lisible aussi sur le papier crème */
    function braise() { var c = document.createElement('canvas'); c.width = c.height = 48; var q = c.getContext('2d'), d = q.createRadialGradient(24, 24, 0, 24, 24, 24); [[0, '255,253,232,1'], [.16, '255,240,170,1'], [.3, '255,194,62,.85'], [.55, '246,160,38,.3'], [1, '240,150,30,0']].forEach(function (p) { d.addColorStop(p[0], 'rgba(' + p[1] + ')'); }); q.fillStyle = d; q.fillRect(0, 0, 48, 48); return c; }
    var OR = braise(), FUMEE = halo(244, 238, 226), eclats = [];
    var poussieres = []; for (var i = 0; i < 64; i++) poussieres.push({ x: al(60, 700), y: al(430, 1330), v: al(7, 19), r: al(1.3, 3.6), p: al(0, 6.3), l: al(4, 15) });
    var CHEMINEES = [[314.5, 628, 1], [274, 662, .9], [637, 652, 1.1], [672, 666, 1]];
    /* la route d'Orlan : du bas du parchemin jusqu'au château ; un trait de lumière la remonte */
    var ROUTE = [[521, 1048], [535, 1015], [552, 990], [540, 968], [505, 952], [479, 938], [492, 918], [530, 906], [553, 888], [545, 862], [512, 838], [494, 815], [490, 795], [505, 768], [548, 742], [574, 722], [568, 704], [540, 697], null, [588, 668], [596, 648], [578, 630], [538, 618], [512, 608], [518, 588], [543, 578], [546, 568], [505, 558], [472, 551], [492, 535], [520, 527], [512, 512], [468, 500]];
    var LR = [0]; for (i = 1; i < ROUTE.length; i++) LR[i] = LR[i - 1] + (ROUTE[i] && ROUTE[i - 1] ? Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]) * (ROUTE[i][1] < 800 ? 1.7 : 1) : 30);
    function surRoute(d) { for (var i = 1; i < LR.length; i++) if (d <= LR[i]) { var a = ROUTE[i - 1], b = ROUTE[i], k = (d - LR[i - 1]) / (LR[i] - LR[i - 1]); return a && b ? [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] : null; } return null; }
    var VOLS = [{ n: 5, y: 372, v: 15, z: 1, d: 0 }, { n: 3, y: 415, v: 9, z: .62, d: 430 }, { n: 4, y: 330, v: 11, z: .74, d: 700 }], FEUILLES = []; for (i = 0; i < 7; i++) FEUILLES.push({ x: al(0, 900), y: al(560, 1150), v: al(26, 46), p: al(0, 6), r: al(3, 5.4), c: ['#b9742c', '#8a9a3c', '#c8963a', '#a8552c'][i % 4] });

    function point(h, px, py, r, a) { if (a <= .01) return; x.globalAlpha = Math.min(1, a); x.drawImage(h, px - r, py - r, 2 * r, 2 * r); }
    function dessine(dt) {
      var k = C.s * dd; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cd.width, cd.height); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      function plan(y) { x.setTransform(k, 0, 0, k, (par * dep(y) - C.x) * k, -C.y * k); }
      var vis = Math.max(0, Math.min(1, ev * 1.6 - .5)), i, j, a;
      /* oiseaux */
      plan(400); x.strokeStyle = '#4b3a33'; x.lineCap = 'round'; x.lineJoin = 'round';
      VOLS.forEach(function (o, n) {
        var X0 = (t * o.v + o.d) % 980 - 110, Y0 = o.y + Math.sin(t * .21 + n * 2) * 16;
        for (i = 0; i < o.n; i++) { var g = (i + 1) >> 1, c = i % 2 ? 1 : -1, bx = X0 - g * 17 * o.z, by = Y0 + c * g * 9 * o.z + Math.sin(t * .9 + i) * 2, z = (5 + (i * 7 % 3) * .6) * o.z, pl = Math.sin(t * .55 + i * 1.3) > .45, b = pl ? -.25 : Math.sin(t * (7.5 + i * .4) + i * 2) * .95; x.globalAlpha = .8 * vis; x.lineWidth = 1.25 * o.z + .25; x.beginPath(); x.moveTo(bx - z * 1.7, by + b * z * .9); x.quadraticCurveTo(bx - z * .8, by - z * (.55 + b * .3), bx, by); x.quadraticCurveTo(bx + z * .8, by - z * (.55 + b * .3), bx + z * 1.7, by + b * z * .9); x.stroke(); }
      });
      /* le navire, au large du phare */
      plan(500);
      if (navire.naturalWidth) { var nx = 84 + Math.sin(t * .05) * 24, ny = 497 + Math.sin(t * .9) * .8, nh = 25, nw = nh * navire.naturalWidth / navire.naturalHeight; x.save(); x.globalAlpha = .96 * vis; x.translate(nx, ny); x.rotate(Math.sin(t * .8) * .045); x.scale(Math.cos(t * .05) < 0 ? -1 : 1, 1); x.drawImage(navire, -nw / 2, -nh, nw, nh); x.restore(); x.globalAlpha = .6 * vis; x.strokeStyle = '#f4fbf3'; x.lineWidth = .8; for (i = 0; i < 2; i++) { x.beginPath(); x.moveTo(nx - 9 - i * 2, ny - .4 + i * 1.7); x.quadraticCurveTo(nx, ny + 1.4 + i * 1.7 + Math.sin(t * 2 + i) * .5, nx + 9 + i, ny - .4 + i * 1.7); x.stroke(); } }
      /* l'éclat du phare */
      a = Math.pow(Math.max(0, Math.sin(t * .8)), 6); point(OR, 138.5, 484, 7 + a * 17, (.2 + a * .8) * vis);
      /* fumées des cheminées */
      plan(650);
      CHEMINEES.forEach(function (c, n) { for (j = 0; j < 6; j++) { var q = (t * .13 + j / 6 + n * .37) % 1, e = q * 44 * c[2]; point(FUMEE, c[0] + Math.sin(q * 4 + n + t * .3) * 3 * q + q * q * 17, c[1] - e, 2 + q * 8.5, Math.sin(Math.PI * Math.min(1, q * 1.12)) * .5 * vis); } });
      /* les ailes du moulin */
      plan(627); if (ailes.naturalWidth) { x.save(); x.globalAlpha = 1; x.translate(394.1, 627.3); x.rotate(t * .55 + Math.sin(t * .31) * .35); x.drawImage(ailes, -37, -37, 74, 74); x.restore(); }
      /* feuilles au vent */
      FEUILLES.forEach(function (f, n) { f.x += f.v * dt * (.7 + .5 * Math.sin(t * .4 + n)); if (f.x > 820) { f.x = -60; f.y = al(540, 1100); } var fy = f.y + Math.sin(t * .9 + f.p) * 18 + f.x * .05; plan(fy); x.save(); x.globalAlpha = .9 * vis; x.translate(f.x, fy); x.rotate(t * 1.1 + f.p); x.scale(1, .35 + .6 * Math.abs(Math.sin(t * 1.9 + f.p))); x.fillStyle = f.c; x.strokeStyle = '#4b3324'; x.lineWidth = .7; x.beginPath(); x.moveTo(-f.r, 0); x.quadraticCurveTo(0, -f.r * .8, f.r, 0); x.quadraticCurveTo(0, f.r * .8, -f.r, 0); x.fill(); x.stroke(); x.restore(); });
      /* lumière : la route, les poussières, les étincelles */
      var tot = LR[LR.length - 1] + 260, d0 = (t * 105) % (tot + 260);
      for (i = 0; i < 26; i++) { var p = surRoute(d0 - i * 7); if (!p) continue; plan(p[1]); point(OR, p[0], p[1], (i ? 7.5 - i * .2 : 12) * (p[1] < 800 ? .62 : 1), (1 - i / 26) * .8 * vis); }
      if (d0 > tot - 262 && d0 < tot + 60) { plan(470); a = (d0 - tot + 262) / 322; point(OR, 482, 458, 40 + 60 * a, Math.sin(Math.PI * a) * .55 * vis); }
      poussieres.forEach(function (m) { m.y -= m.v * dt; if (m.y < 400) { m.y = al(790, 1340); m.x = al(60, 700); } plan(m.y); var f = Math.min(1, (m.y - 400) / 90); point(OR, m.x + Math.sin(t * .5 + m.p) * m.l, m.y, m.r * 2.5, f * (.35 + .65 * Math.pow(.5 + .5 * Math.sin(t * 1.7 + m.p * 3), 2)) * vis); });
      eclats = eclats.filter(function (q) { q.a += dt; if (q.a > q.d) return false; var m = q.a / q.d; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 46 * dt; x.setTransform(k, 0, 0, k, -C.x * k, -C.y * k); point(OR, q.x, q.y, q.r * (1 - m * .6), 1 - m); return true; });
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    }
    function peint(dt) {
      if (!cadre()) return; par += (vise + (calme.matches ? 0 : Math.sin(t * .17) * 4) - par) * Math.min(1, dt * 2.5);
      if (pret) { gl.viewport(0, 0, cg.width, cg.height); gl.uniform4f(U.C, C.s * dg, C.x, C.y, 0); gl.uniform2f(U.R, cg.width, cg.height); gl.uniform1f(U.t, t); gl.uniform1f(U.ev, ev); gl.uniform1f(U.par, par); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      dessine(dt);
    }
    function boucle(n) {
      if (!va) return; rid = requestAnimationFrame(boucle); if (document.hidden || n - avant < 24) return;      /* une image sur deux suffit, et ménage la batterie */
      var dt = Math.min(.1, (n - avant) / 1000); avant = n; t += dt;
      if (pret && ev >= 1) { lent = lent * .95 + dt * .05; if (lent > .05 && fin > .5) { fin *= .75; lent = .03; W = 0; } }      /* téléphone modeste : un tableau moins fin plutôt que saccadé */
      if (ev < 1) ev = Math.min(1, ev + dt / 2.6); peint(dt);
    }
    window.addEventListener('pointermove', function (e) { if (va && e.pointerType === 'mouse') vise = (.5 - e.clientX / window.innerWidth) * 15; });
    window.addEventListener('deviceorientation', function (e) { if (va && e.gamma != null) vise = Math.max(-8, Math.min(8, -e.gamma * .3)); });
    window.addEventListener('resize', function () { if (va) peint(0); }); document.addEventListener('visibilitychange', function () { avant = performance.now(); });
    return {
      toile: toile,
      marche: function (oui) { if (oui === va) { if (va) peint(0); return; } va = oui; cancelAnimationFrame(rid); if (!va) return; if (calme.matches) { ev = 1; peint(0); [ailes, navire].forEach(function (i) { i.onload = function () { if (va) peint(0); }; }); return; } avant = performance.now(); rid = requestAnimationFrame(boucle); },
      eveil: function () { if (!calme.matches) ev = 0; },
      etincelles: function (sx, sy) { if (calme.matches || !W) return; var b = toile.getBoundingClientRect(), px = (sx - b.left) / C.s + C.x, py = (sy - b.top) / C.s + C.y; for (var i = 0; i < 16; i++) { var a = al(0, 6.3), v = al(18, 80); eclats.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26, r: al(5, 11), a: 0, d: al(.7, 1.5) }); } }
    };
  };
})(window);
