/* Le Cartographe — la carte en papier : à plat pour jouer, en relief au titre, dans l'atlas et au verdict (three.js).
   Monde(canvas, { nuage, mer, royaume, royaumeW, royaumeH }) renvoie :
     val, roy      les deux feuilles (contrée 100 × 100, royaume 100 × 220) ; val.feuille(canvas) change le papier de la contrée
     pose / ote    une découpe de papier (tampon) ; ses champs x, y, size, lift, scale, cache se modifient à la main puis sale()
     va / cadre    déplace la caméra vers une vue { x, y, px, pitch, az, cx, cy, k } : px = pixels pour 100 unités, k = 0 à plat, 1 dressé
     prend / lieu  écran → carte et carte → écran
     encre / encree  calque à dessiner par-dessus le papier (canvas 2D)
   Sans WebGL2, une version à plat garde les mêmes fonctions : le jeu reste jouable. */
(function (root) {
  'use strict';
  const MER = 0x21807a, M = 7.5, RES = 1280;
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const doux = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, lerp = (a, b, t) => a + (b - a) * t;

  root.Monde = function (canvas, src) {
    const vue = { x: 0, z: 0, pitch: 90, az: 0, ox: 0, oy: 0, px: 100 };
    let rangs = 0, balance = 0, sale = true, tw = null, W = 1, H = 1, actif = null, ciel = 0, cielV = 0, houle = 0;
    const anims = [];
    let R3 = null;
    try { if (root.THREE && !root.SANS_3D) R3 = relief(); } catch (e) { console.warn('relief indisponible', e); R3 = null; }
    const moteur = R3 || aplat();
    const val = moteur.val, roy = moteur.roy; actif = val; roy.k = 1;

    /* ───────── moteur en relief ───────── */
    function relief() {
      const T = root.THREE, R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
      canvas.addEventListener('webglcontextrestored', () => { sale = true; });
      const scene = new T.Scene(); scene.background = new T.Color(MER); scene.fog = new T.Fog(MER, 100, 900);
      const cam = new T.PerspectiveCamera(30, 1, 1, 4000); scene.add(new T.HemisphereLight(0xffffff, 0xcfe0d8, 2));
      const soleil = new T.DirectionalLight(0xfff2dc, 1.55); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048);
      soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .4; soleil.shadow.radius = 4;
      scene.add(soleil, soleil.target); soleil.position.set(-70, 150, -50);
      const TL = new T.TextureLoader(), cache = {};
      const tex = u => { if (cache[u]) return cache[u]; const t = TL.load(u, () => { sale = true; }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return cache[u] = t; };
      const mt = tex(src.mer); mt.wrapS = mt.wrapT = T.RepeatWrapping; mt.repeat.set(34, 34);
      const table = new T.Mesh(new T.PlaneGeometry(3000, 3000), new T.MeshLambertMaterial({ map: mt })); table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);
      const unite = new T.PlaneGeometry(1, 1); unite.translate(0, .5, 0);

      /* Ombres des découpes dressées, peintes sur la feuille : une tache douce sous le pied, et la silhouette couchée vers
         l'arrière. Elles partent toujours du pied ; une ombre calculée tombait devant l'image, qui semblait flotter. */
      const flou = 56, bord = 6, silhouettes = {};
      const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
      const enTex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
      const tache = (() => { const c = toile(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(38,32,62,1)'); g.addColorStop(.55, 'rgba(38,32,62,.8)'); g.addColorStop(1, 'rgba(38,32,62,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return enTex(c); })();
      function silhouette(u, im) {
        if (silhouettes[u]) return silhouettes[u];
        const c = toile(flou, flou), x = c.getContext('2d'), l = flou - 2 * bord; x.imageSmoothingQuality = 'high';
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { x.globalAlpha = .28; x.drawImage(im, bord + i * 1.5, bord + j * 1.5, l, l); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgb(38,32,62)'; x.fillRect(0, 0, flou, flou);
        x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, bord, 0, flou - bord); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, flou, flou);
        return silhouettes[u] = enTex(c);
      }
      const centree = new T.PlaneGeometry(1, 1), e1 = new T.Vector3(), e2 = new T.Vector3(), e3 = new T.Vector3(0, 1, 0);
      function ombre(f, geo, map, rang) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, fog: true })); m.matrixAutoUpdate = false; m.renderOrder = rang; m.visible = false; f.g.add(m); return m; }
      function ombres(f, P, w, h, k) {
        const a = vue.az, c = Math.cos(a), s = Math.sin(a), haut = P.base > 0, x = X(f, P.x), z = Z(f, P.y), couche = !P.sol && !haut;
        const pose = (m, ax, by, cx, cy, op) => {          /* axes de l'image exprimés en (droite, fond) vus de la caméra */
          e1.set(c * ax[0] - s * ax[1], 0, -s * ax[0] - c * ax[1]); e2.set(c * by[0] - s * by[1], 0, -s * by[0] - c * by[1]);
          m.matrix.makeBasis(e1, e2, e3).setPosition(x + c * cx - s * cy, .56, z - s * cx - c * cy); m.material.opacity = op; m.visible = op > .01;
        };
        if (!P.o1) P.o1 = ombre(f, centree, tache, 3);
        pose(P.o1, [w * (haut ? .9 : 1.12), 0], [0, haut ? w * .3 : Math.min(w * .4, h * .55)], 0, haut ? 0 : w * .05, k * (haut ? .2 : P.sol ? .34 : .5));
        if (!couche) return; if (!P.o2) P.o2 = ombre(f, unite, silhouette(P.src, P.m.material.map.image), 4);
        const q = flou / (flou - 2 * bord), d = h * bord / (flou - 2 * bord); pose(P.o2, [w * q, 0], [h * q * .62, h * q * .5], -d * .62, w * .07 - d * .5, k * .42);
      }
      function sansOmbre(P) { if (P.o1) P.o1.visible = false; if (P.o2) P.o2.visible = false; }

      function Feuille(w, h, m, papier, avecEncre) {
        const g = new T.Group(); g.visible = false; scene.add(g);
        const geo = new T.PlaneGeometry(w + 2 * m, h + 2 * m, 48, Math.round(48 * h / w)); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {                                   /* les coins rebiquent un peu */
          const u = Math.abs(p.getX(i)) / (w / 2 + m), v = Math.abs(p.getZ(i)) / (h / 2 + m); p.setY(i, .5 + 5 * Math.pow(Math.max(0, u + v - 1.72) / .28, 2));
        }
        geo.computeVertexNormals();
        const mat = new T.MeshLambertMaterial({ map: papier ? tex(papier) : null, alphaTest: .5, side: T.DoubleSide }), mesh = new T.Mesh(geo, mat); mesh.receiveShadow = mesh.castShadow = true; g.add(mesh);
        const f = { g, W: w, H: h, M: m, pops: [], k: 0, papier: null, encre: null };
        if (avecEncre) {
          const c = f.encre = document.createElement('canvas'); c.width = c.height = RES; const it = f.itex = new T.CanvasTexture(c); it.colorSpace = T.SRGBColorSpace; it.anisotropy = 8;
          const im = new T.Mesh(geo, new T.MeshLambertMaterial({ map: it, transparent: true, depthWrite: false, depthTest: false })); im.receiveShadow = true; im.renderOrder = 1; g.add(im);
        }
        f.feuille = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (mat.map && f.papier) mat.map.dispose(); mat.map = t; mat.needsUpdate = true; f.papier = c; sale = true; };
        return f;
      }
      const X = (f, x) => x - f.W / 2, Z = (f, y) => f.H / 2 - y;
      /* Les découpes sont peintes de la plus lointaine à la plus proche, sans test de profondeur : deux découpes sur la même
         ligne se disputeraient sinon les mêmes pixels et clignoteraient. L'ordre ignore le balancement de la caméra et des nuages. */
      function range(f) {
        const a = vue.az - balance, sx = Math.sin(a), sz = Math.cos(a), plat = f.k < .5;
        f.pops.forEach(P => { const x = P.x0 == null ? P.x : P.x0; P.cle = (P.dessus ? 1e5 : 0) + (P.lift > .5 ? 1e4 : 0) + (plat ? (P.plat ? 0 : 1e3) - P.y : X(f, x) * sx + Z(f, P.y) * sz); });
        f.pops.slice().sort((p, q) => p.cle - q.cle || p.rang - q.rang).forEach((P, i) => { P.m.renderOrder = 10 + i; });
      }
      function dispose(f) {
        range(f);
        for (const P of f.pops) {
          const im = P.m.material.map.image, s = P.cache ? 0 : P.scale; if (!im || !im.width || s < .01) { P.m.visible = false; sansOmbre(P); continue; }
          P.m.visible = true; const r = im.width / im.height, g = P.size * s * lerp(P.plat || 1, 1, f.k), w = P.large || r > 1 ? g : g * r, h = w / r;
          const k0 = P.k == null ? f.k : P.k, k = doux(Math.max(0, Math.min(1, k0 * (1 + P.retard) - P.retard)));
          P.m.scale.set(w, h, 1); P.m.rotation.x = -Math.PI / 2 * (1 - k); P.m.rotation.y = vue.az * k;
          P.m.position.set(X(f, P.x), .62 + P.lift + P.base * k + (1 - k) * (.1 + (f.H - P.y) * .004 + (P.plat ? 0 : .5)), Z(f, P.y) + h * .5 * (1 - k));
          P.m.castShadow = k < .3; if (P.dessus || k < .02) sansOmbre(P); else ombres(f, P, w, h, k * Math.min(1, s));   /* à plat, seule la découpe soulevée porte une ombre */
        }
      }
      function camera() {
        const p = vue.pitch * Math.PI / 180, a = vue.az, d = 100 * H / (vue.px * 2 * Math.tan(15 * Math.PI / 180));
        cam.position.set(vue.x + d * Math.cos(p) * Math.sin(a), d * Math.sin(p), vue.z + d * Math.cos(p) * Math.cos(a));
        cam.up.set(-Math.sin(p) * Math.sin(a), Math.cos(p), -Math.sin(p) * Math.cos(a)); cam.lookAt(vue.x, 0, vue.z);
        cam.near = Math.max(1, d * .08); cam.far = d + 1400; cam.aspect = W / H; cam.setViewOffset(W, H, -vue.ox, -vue.oy, W, H); cam.updateMatrixWorld();
        scene.fog.near = d * 1.12; scene.fog.far = d * 1.12 + 300;
      }
      const rc = new T.Raycaster(), v2 = new T.Vector2(), v3 = new T.Vector3();
      const val = Feuille(100, 100, M, null, true), roy = Feuille(src.royaumeW, src.royaumeH, 7, src.royaume, false);
      return {
        val, roy,
        pose(f, P) { const m = P.m = new T.Mesh(unite, new T.MeshBasicMaterial({ map: tex(P.src), transparent: true, alphaTest: .02, depthTest: false, depthWrite: false, side: T.DoubleSide, fog: true })); m.rotation.order = 'YXZ'; m.castShadow = true; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex(P.src), alphaTest: .5, side: T.DoubleSide }); f.g.add(m); },
        ote(f, P) { f.g.remove(P.m); P.m.material.dispose(); P.m.customDepthMaterial.dispose(); [P.o1, P.o2].forEach(m => { if (m) { f.g.remove(m); m.material.dispose(); } }); },
        taille() { R.setSize(W, H, false); }, peint() { camera(); dispose(actif); R.render(scene, cam); },
        montre(f) {
          const c = soleil.shadow.camera, d = Math.hypot(f.W, f.H) / 2 + 22; val.g.visible = f === val; roy.g.visible = f === roy;
          Object.assign(c, { left: -d, right: d, top: d, bottom: -d, near: 10, far: 180 + 2 * d }); c.updateProjectionMatrix();   /* toute la feuille : les ombres ne bougent pas quand la carte défile */
        }, encree() { val.itex.needsUpdate = true; },
        prend(x, y) { camera(); rc.setFromCamera(v2.set(x / W * 2 - 1, 1 - y / H * 2), cam); const o = rc.ray.origin, d = rc.ray.direction, t = (.6 - o.y) / d.y; return t < 0 ? null : { x: o.x + d.x * t + actif.W / 2, y: actif.H / 2 - (o.z + d.z * t) }; },
        lieu(x, y) { camera(); v3.set(X(actif, x), .6, Z(actif, y)).project(cam); return { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H }; }
      };
    }

    /* ───────── moteur à plat, sans WebGL ───────── */
    function aplat() {
      const x = canvas.getContext('2d'), cache = {}, img = u => { if (cache[u]) return cache[u]; const i = new Image(); i.onload = () => { sale = true; }; i.src = u; return cache[u] = i; }; let d = 1;
      const F = (w, h, m, u, e) => { const f = { W: w, H: h, M: m, pops: [], k: 0, papier: u ? img(u) : null, encre: null, feuille(c) { f.papier = c; sale = true; } }; if (e) { f.encre = document.createElement('canvas'); f.encre.width = f.encre.height = RES; } return f; };
      const s = () => vue.px / 100, X = a => W / 2 + vue.ox + (a - actif.W / 2 - vue.x) * s(), Y = b => H / 2 + vue.oy + (actif.H / 2 - b - vue.z) * s();
      return {
        val: F(100, 100, M, null, true), roy: F(src.royaumeW, src.royaumeH, 7, src.royaume, false), pose(f, P) { P.im = img(P.src); }, ote() {}, montre() {}, encree() {},
        taille() { d = Math.min(devicePixelRatio || 1, 2); canvas.width = W * d; canvas.height = H * d; },
        peint() {
          x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#21807a'; x.fillRect(0, 0, W, H); const f = actif, g = [X(-f.M), Y(f.H + f.M), (f.W + 2 * f.M) * s(), (f.H + 2 * f.M) * s()];
          [f.papier, f.encre].forEach(i => { if (i && (i.width || i.naturalWidth)) try { x.drawImage(i, g[0], g[1], g[2], g[3]); } catch (e) { /* image pas prête */ } });
          f.pops.slice().sort((a, b) => b.y - a.y).forEach(P => { const i = P.im, z = P.cache ? 0 : P.scale; if (!i.naturalWidth || z < .01) return; const r = i.naturalWidth / i.naturalHeight, q = P.size * z * (P.plat || 1), w = (P.large || r > 1 ? q : q * r) * s(), h = w / r; x.drawImage(i, X(P.x) - w / 2, Y(P.y) - h / 2 - (P.base || 0) * .5 * s(), w, h); });
        },
        prend(a, b) { return { x: (a - W / 2 - vue.ox) / s() + vue.x + actif.W / 2, y: actif.H / 2 - vue.z - (b - H / 2 - vue.oy) / s() }; }, lieu(a, b) { return { x: X(a), y: Y(b) }; }
      };
    }

    /* ───────── commun ───────── */
    function pose(f, u, x, y, size, o) { const P = Object.assign({ src: u, x, y, size, k: null, lift: 0, scale: 1, base: 0, large: false, plat: 0, sol: false, retard: 0, cache: false, dessus: false, rang: rangs++ }, o); moteur.pose(f, P); f.pops.push(P); sale = true; return P; }
    function ote(f, P) { moteur.ote(f, P); f.pops = f.pops.filter(q => q !== P); sale = true; }
    const nuees = [[10, 62, 22, 19], [86, 88, 20, 15], [66, 26, 17, 21], [97, 60, 20, 19]].map((c, i) => pose(val, src.nuage, c[0], c[1], c[2], { large: true, base: c[3], k: 1, scale: 0, x0: c[0], i }));
    function taille() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; moteur.taille(); sale = true; }
    const but = (f, v) => ({ x: (v.x == null ? f.W / 2 : v.x) - f.W / 2, z: f.H / 2 - (v.y == null ? f.H / 2 : v.y), px: Math.max(20, v.px), pitch: v.pitch == null ? 90 : v.pitch, az: v.az || 0, ox: v.cx - W / 2, oy: v.cy - H / 2 });
    const finit = () => { if (!tw) return; const t = tw; tw = null; t.f.k = t.k1; t.res(); };
    const monde = {
      val, roy, vue, relief: !!R3, derive: 0, image: null, pose, ote,
      sale() { sale = true; }, ciel(on) { ciel = on ? 1 : 0; sale = true; },
      va(f, v, ms) {
        taille(); const saut = actif !== f || !ms || calme.matches; finit(); actif = f; moteur.montre(f); const a = but(f, v), k1 = v.k == null ? f.k : v.k;
        if (saut) { Object.assign(vue, a); f.k = k1; sale = true; return Promise.resolve(); }
        const de = Object.assign({}, vue), k0 = f.k; return new Promise(res => { tw = { t: 0, ms, de, a, k0, k1, f, res }; });
      },
      cadre(v) { taille(); finit(); Object.assign(vue, but(actif, v)); if (v.k != null) actif.k = v.k; sale = true; },
      anim(ms, f, attente) { if (calme.matches) { f(1); sale = true; return Promise.resolve(); } return new Promise(res => anims.push({ t: -(attente || 0), ms, f, res })); },
      prend(x, y) { taille(); return moteur.prend(x, y); }, lieu(x, y) { return moteur.lieu(x, y); },
      encre() { return { c: val.encre.getContext('2d'), s: RES / (100 + 2 * M), M }; }, encree() { moteur.encree(); sale = true; }
    };
    function image(dt) {
      taille(); let vif = sale; sale = false;
      if (tw) {
        tw.t += dt; const t = Math.min(1, tw.t / tw.ms), e = doux(t); for (const k in tw.a) vue[k] = lerp(tw.de[k], tw.a[k], e);
        vue.px = Math.exp(lerp(Math.log(tw.de.px), Math.log(tw.a.px), e)); tw.f.k = lerp(tw.k0, tw.k1, t); vif = true; if (t === 1) finit();
      }
      for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t += dt; if (a.t < 0) continue; const t = Math.min(1, a.t / a.ms); a.f(t); vif = true; if (t === 1) { anims.splice(i, 1); a.res(); } }
      if (cielV !== ciel) { cielV = calme.matches ? ciel : (ciel > cielV ? Math.min(ciel, cielV + dt / 900) : Math.max(ciel, cielV - dt / 500)); vif = true; }
      let az = 0; if (!calme.matches && R3 && (monde.derive || actif === roy)) { houle += dt / 1000; vif = true; az = monde.derive * Math.sin(houle * .22); }
      if (!vif) return; vue.az += az; balance = az;
      if (actif === val) nuees.forEach(P => { P.scale = cielV; P.x = P.x0 + Math.sin(houle * .16 + P.i * 2) * 5; }); else roy.pops.forEach(P => { if (P.nuage) P.x = P.x0 + Math.sin(houle * .3 + P.i * 1.7) * 1.8; });
      moteur.peint(); if (monde.image) monde.image(); vue.az -= az; balance = 0;
    }
    let avant = 0; (function boucle(t) { const dt = Math.min(200, (t || 0) - avant); avant = t || 0; if (!document.hidden) image(dt); requestAnimationFrame(boucle); })(0);
    addEventListener('resize', () => { sale = true; }); return monde;
  };
})(window);
