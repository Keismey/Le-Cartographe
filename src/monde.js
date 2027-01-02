/* Le Cartographe — la carte en papier : à plat pour jouer, en relief au titre, dans l'atlas et au verdict (three.js).
   Monde(canvas, { nuage, feuilles: [{ act, src, mer, fond, W, H }] }) renvoie :
     val, roys     la feuille de la contrée (100 × 100) et celles de l'atlas, par acte ; val.feuille(canvas) change le papier de la contrée
     decor(acte)   ce qui entoure la carte : la mer pour l'acte 1, les dunes pour l'acte 2
     pose / ote    une découpe de papier (tampon) ; face: true la garde tournée vers le regard, jamais écrasée ; ses champs x, y, size, lift, scale, cache se modifient à la main puis sale()
     va / cadre    déplace la caméra vers une vue { x, y, px, pitch, az, cx, cy, k } : px = pixels pour 100 unités, k = 0 à plat, 1 dressé
     prend / lieu  écran → carte et carte → écran
     encre / encree  calque à dessiner par-dessus le papier (canvas 2D)
     accueil(clé, liste)  ce qui flotte autour de la carte sur l'écran d'accueil
   Sans WebGL2, une version à plat garde les mêmes fonctions : le jeu reste jouable. */
(function (root) {
  'use strict';
  const M = 7.5, RES = 1280;
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const doux = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, lerp = (a, b, t) => a + (b - a) * t;

  root.Monde = function (canvas, src) {
    const vue = { x: 0, z: 0, pitch: 90, az: 0, ox: 0, oy: 0, px: 100 };
    let rangs = 0, balance = 0, sale = true, tw = null, W = 1, H = 1, actif = null, ciel = 0, cielV = 0, houle = 0, acte = src.feuilles[0].act;
    const anims = [];
    let R3 = null;
    try { if (root.THREE && !root.SANS_3D) R3 = relief(); } catch (e) { console.warn('relief indisponible', e); R3 = null; }
    const moteur = R3 || aplat();
    const val = moteur.val, roys = moteur.roys; actif = val; Object.keys(roys).forEach(a => { roys[a].k = 1; });

    /* ───────── moteur en relief ───────── */
    function relief() {
      const T = root.THREE, R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
      canvas.addEventListener('webglcontextrestored', () => { sale = true; });
      const scene = new T.Scene(); scene.background = new T.Color(src.feuilles[0].fond); scene.fog = new T.Fog(src.feuilles[0].fond, 100, 900);
      const cam = new T.PerspectiveCamera(30, 1, 1, 4000); scene.add(new T.HemisphereLight(0xffffff, 0xcfe0d8, 2));
      const soleil = new T.DirectionalLight(0xfff2dc, 1.55); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048);
      soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .4; soleil.shadow.radius = 4;
      scene.add(soleil, soleil.target); soleil.position.set(-70, 150, -50);
      const TL = new T.TextureLoader(), cache = {};
      const tex = u => { if (cache[u]) return cache[u]; const t = TL.load(u, () => { sale = true; }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return cache[u] = t; };
      const motif = u => { const m = tex(u); m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set(34, 34); return m; }, mt = motif(src.feuilles[0].mer);
      const table = new T.Mesh(new T.PlaneGeometry(3000, 3000), new T.MeshLambertMaterial({ map: mt })); table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);
      const unite = new T.PlaneGeometry(1, 1); unite.translate(0, .5, 0);

      /* Ombres des découpes dressées. Chaque colonne de l'image a son propre pied (le bas d'un mur vu de biais remonte sur
         les côtés) : l'ombre part de ce contour et se couche vers la droite. Elle est peinte dans le plan de la découpe, juste
         derrière elle, et ne peut donc pas s'en détacher. Les dessins déjà à ras de terre (sol) n'en ont pas. */
      const GR = 88, silhouettes = {};
      const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
      const enTex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
      const tache = (() => { const c = toile(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(38,32,62,1)'); g.addColorStop(.55, 'rgba(38,32,62,.8)'); g.addColorStop(1, 'rgba(38,32,62,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return enTex(c); })();
      function silhouette(u, im) {
        if (silhouettes[u]) return silhouettes[u];
        const e = GR / Math.max(im.width, im.height), w = Math.round(im.width * e), h = Math.round(im.height * e), c0 = toile(w, h), x0 = c0.getContext('2d', { willReadFrequently: true });
        x0.imageSmoothingQuality = 'high'; x0.drawImage(im, 0, 0, w, h); const A = x0.getImageData(0, 0, w, h).data, plein = (i, v) => A[((h - 1 - v) * w + i) * 4 + 3] > 110;
        const pied = [], sur = []; for (let i = 0; i < w; i++) { let v = 0; while (v < h && !plein(i, v)) v++; pied[i] = v; if (v < h * .3) sur.push(i); }
        for (let i = 0; i < w; i++) if (pied[i] >= h * .3) { let b = 0, d = 1e9; sur.forEach(q => { if (Math.abs(q - i) < d) { d = Math.abs(q - i); b = pied[q]; } }); pied[i] = b; }   /* feuillage, ailes : le pied est celui du tronc */
        const m = 8, W2 = w + Math.round(h * .55) + 2 * m, H2 = Math.round(h * .75) + 2 * m; let F = new Float32Array(W2 * H2);
        const met = (x, y, a) => { x = Math.round(x) + m; y = Math.round(y) + m; if (x >= 0 && y >= 0 && x < W2 && y < H2) { const k = y * W2 + x; if (F[k] < a) F[k] = a; } };
        for (let i = 0; i < w; i++) for (let v = 0; v < h; v++) if (plein(i, v)) { const z = Math.max(0, v - pied[i]), a = .62 - .34 * z / h; for (let q = 0; q < 2; q++) met(i + z * .55 + q, pied[i] + z * .24, a); if (v === pied[i]) { met(i, v, 1); met(i, v - 1, 1); } }
        for (let n = 0; n < 2; n++) { const G = new Float32Array(W2 * H2); for (let y = 1; y < H2 - 1; y++) for (let x = 1; x < W2 - 1; x++) { let t = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) t += F[(y + b) * W2 + x + a]; G[y * W2 + x] = t / 9; } F = G; }
        const c = toile(W2, H2), x = c.getContext('2d'), D = x.createImageData(W2, H2);
        for (let y = 0; y < H2; y++) for (let k = 0; k < W2; k++) { const o = ((H2 - 1 - y) * W2 + k) * 4; D.data[o] = 38; D.data[o + 1] = 32; D.data[o + 2] = 62; D.data[o + 3] = 255 * F[y * W2 + k]; }
        x.putImageData(D, 0, 0); return silhouettes[u] = { map: enTex(c), l: W2 / w, h: H2 / h, x: (W2 / 2 - m) / w - .5, y: -m / h };
      }
      const centree = new T.PlaneGeometry(1, 1);
      function ombre(f, geo, map, rang) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, fog: true })); m.rotation.order = 'YXZ'; m.renderOrder = rang; m.visible = false; f.g.add(m); return m; }
      function ombres(f, P, w, h, k) {
        if (P.base > 10) return;                           /* nuages hauts du titre : leur tache semblait une saleté sur la carte */
        if (P.base > 0) {                                  /* un nuage : une tache douce, à l'aplomb */
          const o = P.o1 || (P.o1 = ombre(f, centree, tache, 3)); o.rotation.set(-Math.PI / 2, vue.az, 0); o.scale.set(w * .9, w * .3, 1); o.position.set(X(f, P.x), .56, Z(f, P.y)); o.material.opacity = k * .2; o.visible = true; return;
        }
        if (P.sol) return; const s = silhouette(P.src, P.m.material.map.image), o = P.o2 || (P.o2 = ombre(f, unite, s.map, 4)), a = P.m.rotation.y, dx = s.x * w, dy = s.y * h, t = P.m.rotation.x;
        o.rotation.copy(P.m.rotation); o.scale.set(w * s.l, h * s.h, 1); o.material.opacity = k * .5; o.visible = true;
        o.position.copy(P.m.position); o.position.x += dx * Math.cos(a) + dy * Math.sin(t) * Math.sin(a); o.position.y += dy * Math.cos(t); o.position.z += -dx * Math.sin(a) + dy * Math.sin(t) * Math.cos(a);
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
          const k0 = P.k == null ? f.k : P.k, k = P.face ? 1 : doux(Math.max(0, Math.min(1, k0 * (1 + P.retard) - P.retard)));
          P.m.scale.set(w, h, 1); P.m.rotation.x = P.face ? -vue.pitch * Math.PI / 180 : -Math.PI / 2 * (1 - k); P.m.rotation.y = vue.az * k;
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
      const val = Feuille(100, 100, M, null, true), roys = {}; src.feuilles.forEach(f => { roys[f.act] = Feuille(f.W, f.H, 7, f.src, false); });
      return {
        val, roys,
        decor(f) { table.material.map = motif(f.mer); table.material.needsUpdate = true; scene.background.set(f.fond); scene.fog.color.set(f.fond); },
        pose(f, P) { const m = P.m = new T.Mesh(unite, new T.MeshBasicMaterial({ map: tex(P.src), transparent: true, alphaTest: .02, depthTest: false, depthWrite: false, side: T.DoubleSide, fog: true })); m.rotation.order = 'YXZ'; m.castShadow = true; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex(P.src), alphaTest: .5, side: T.DoubleSide }); f.g.add(m); },
        /* images chargées, envoyées à la carte graphique et ombres calculées d'avance, une à une entre deux images affichées */
        charge(liste) {
          const q = src.feuilles.filter(f => f.act < 1).map(f => f.src).concat(liste.map(c => c.src)), ombre = {}; liste.forEach(c => { ombre[c.src] = !c.sol; }); q.forEach(tex);
          const suite = n => { if (!q.length) return; const u = q[0], im = tex(u).image; if (im && im.complete !== false && im.width) { q.shift(); R.initTexture(tex(u)); if (ombre[u]) R.initTexture(silhouette(u, im).map); n = 0; } else if (n > 40) { q.shift(); n = 0; } else if (n && n % 4 === 0) q.push(q.shift()); setTimeout(suite, n ? 50 : 12, n + 1); };
          setTimeout(suite, 30, 0);
        },
        ote(f, P) { f.g.remove(P.m); P.m.material.dispose(); P.m.customDepthMaterial.dispose(); [P.o1, P.o2].forEach(m => { if (m) { f.g.remove(m); m.material.dispose(); } }); },
        taille() { R.setSize(W, H, false); }, peint() { camera(); dispose(actif); R.render(scene, cam); },
        montre(f) {
          const c = soleil.shadow.camera, d = Math.hypot(f.W, f.H) / 2 + 22; val.g.visible = f === val; for (const a in roys) roys[a].g.visible = f === roys[a];
          Object.assign(c, { left: -d, right: d, top: d, bottom: -d, near: 10, far: 180 + 2 * d }); c.updateProjectionMatrix();   /* toute la feuille : les ombres ne bougent pas quand la carte défile */
        }, encree() { val.itex.needsUpdate = true; },
        prend(x, y) { camera(); rc.setFromCamera(v2.set(x / W * 2 - 1, 1 - y / H * 2), cam); const o = rc.ray.origin, d = rc.ray.direction, t = (.6 - o.y) / d.y; return t < 0 ? null : { x: o.x + d.x * t + actif.W / 2, y: actif.H / 2 - (o.z + d.z * t) }; },
        lieu(x, y) { camera(); v3.set(X(actif, x), .6, Z(actif, y)).project(cam); return { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H }; }
      };
    }

    /* ───────── moteur à plat, sans WebGL ───────── */
    function aplat() {
      const x = canvas.getContext('2d'), cache = {}, img = u => { if (cache[u]) return cache[u]; const i = new Image(); i.onload = () => { sale = true; }; i.src = u; return cache[u] = i; }; let d = 1, fond = '#21807a';
      const F = (w, h, m, u, e) => { const f = { W: w, H: h, M: m, pops: [], k: 0, papier: u ? img(u) : null, encre: null, feuille(c) { f.papier = c; sale = true; } }; if (e) { f.encre = document.createElement('canvas'); f.encre.width = f.encre.height = RES; } return f; };
      const roys = {}; src.feuilles.forEach(f => { roys[f.act] = F(f.W, f.H, 7, f.src, false); });
      const s = () => vue.px / 100, X = a => W / 2 + vue.ox + (a - actif.W / 2 - vue.x) * s(), Y = b => H / 2 + vue.oy + (actif.H / 2 - b - vue.z) * s();
      return {
        val: F(100, 100, M, null, true), roys, decor(f) { fond = '#' + f.fond.toString(16).padStart(6, '0'); }, pose(f, P) { P.im = img(P.src); }, charge(l) { l.forEach(c => img(c.src)); }, ote() {}, montre() {}, encree() {},
        taille() { d = Math.min(devicePixelRatio || 1, 2); canvas.width = W * d; canvas.height = H * d; },
        peint() {
          x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = fond; x.fillRect(0, 0, W, H); const f = actif, g = [X(-f.M), Y(f.H + f.M), (f.W + 2 * f.M) * s(), (f.H + 2 * f.M) * s()];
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
    /* autour de la carte, sur l'écran d'accueil : bateaux, yourtes, oiseaux… ; champs en plus : vx (dérive), dx (ampleur), ty (tangage) */
    let scene = [], sceneCle = '';
    function accueil(cle, liste) { if (cle === sceneCle) return; sceneCle = cle; scene.forEach(P => ote(val, P)); scene = liste.map((q, i) => pose(val, q.src, q.x, q.y, q.size, Object.assign({ k: 1, scale: 0, sol: true, x0: q.x, y0: q.y, b0: q.base || 0, i, dx: 0, ty: 0, vx: .1 }, q))); }
    function taille() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; moteur.taille(); sale = true; }
    const but = (f, v) => ({ x: (v.x == null ? f.W / 2 : v.x) - f.W / 2, z: f.H / 2 - (v.y == null ? f.H / 2 : v.y), px: Math.max(20, v.px), pitch: v.pitch == null ? 90 : v.pitch, az: v.az || 0, ox: v.cx - W / 2, oy: v.cy - H / 2 });
    const finit = () => { if (!tw) return; const t = tw; tw = null; t.f.k = t.k1; t.res(); };
    const monde = {
      val, roys, vue, accueil, relief: !!R3, derive: 0, image: null, pose, ote, charge: moteur.charge,
      decor(a) { const f = src.feuilles.find(q => q.act === a) || src.feuilles[0]; if (f.act !== acte) { acte = f.act; moteur.decor(f); sale = true; } },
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
      let az = 0; if (!calme.matches && R3 && (monde.derive || actif !== val)) { houle += dt / 1000; vif = true; az = monde.derive * Math.sin(houle * .22); }
      if (!vif) return; vue.az += az; balance = az;
      if (actif === val) nuees.forEach(P => { P.scale = cielV; P.x = P.x0 + Math.sin(houle * .16 + P.i * 2) * 5; }), scene.forEach(P => { P.scale = cielV; P.x = P.x0 + Math.sin(houle * P.vx + P.i * 2.3) * P.dx; P.base = P.b0 + Math.sin(houle * 1.1 + P.i * 1.9) * P.ty; }); else actif.pops.forEach(P => { if (P.nuage) P.x = P.x0 + Math.sin(houle * .3 + P.i * 1.7) * 1.8; else if (P.vx) P.x = P.x0 + Math.sin(houle * P.vx * 2 + P.i * 2.3) * P.dx; });
      moteur.peint(); if (monde.image) monde.image(); vue.az -= az; balance = 0;
    }
    let avant = 0; (function boucle(t) { const dt = Math.min(200, (t || 0) - avant); avant = t || 0; if (!document.hidden) image(dt); requestAnimationFrame(boucle); })(0);
    addEventListener('resize', () => { sale = true; }); return monde;
  };
})(window);
