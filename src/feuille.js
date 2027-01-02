/* Le Cartographe — peint la feuille d'une contrée : papier, lavis d'aquarelle, courbes de niveau, cadre gradué.
   Une carte graphique peint le lavis (WebGL2, un seul passage) ; sans elle, on retombe sur les hachures de terrain.js.
   Feuille.peindre({ zones, traits, base, echelle, caps, texte, taille }) → canvas carré couvrant −7,5 … 107,5 dans les deux sens.
   Feuille.decor({ zones, traits, base, graine, pris }) → découpes de papier (arbres, montagnes) à semer sur ces mêmes zones. */
(function (root) {
  'use strict';
  const M = 7.5, T = 100 + 2 * M, ENCRE = '#2a284e', ROUGE = '#c43422';
  /* chaque terrain occupe une couleur pure d'un des trois masques */
  const CANAL = { mountain: [0, '#f00'], field: [0, '#0f0'], forest: [0, '#00f'], hill: [1, '#f00'], water: [1, '#0f0'], marsh: [1, '#00f'], sand: [2, '#f00'], plain: [2, '#0f0'] };
  const COTE = 512;

  function masques(zones, traits) {
    const cs = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = c.height = COTE; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, COTE, COTE); x.lineCap = x.lineJoin = 'round'; return x; });
    const k = COTE / T, X = x => (x + M) * k, Y = y => (100 + M - y) * k;
    (zones || []).forEach(z => {
      const q = CANAL[z.k]; if (!q) return;
      const P = z.poly || root.Terrain.blob(z), x = cs[q[0]], n = P.length; x.globalCompositeOperation = 'lighter'; x.fillStyle = q[1];
      x.beginPath(); P.forEach((p, i) => { const s = P[(i + 1) % n]; if (!i) { const a = P[n - 1]; x.moveTo(X((p[0] + a[0]) / 2), Y((p[1] + a[1]) / 2)); } x.quadraticCurveTo(X(p[0]), Y(p[1]), X((p[0] + s[0]) / 2), Y((p[1] + s[1]) / 2)); }); x.closePath(); x.fill();
    });
    (traits || []).forEach(t => {
      if (!t.pts || !t.pts.length) return;
      const q = CANAL[t.k]; if (!q && !t.erase) return;
      (t.erase ? cs : [cs[q[0]]]).forEach(x => {
        x.globalCompositeOperation = t.erase ? 'source-over' : 'lighter'; x.strokeStyle = t.erase ? '#000' : q[1]; x.lineWidth = Math.max(1, t.w * k);
        x.beginPath(); t.pts.forEach((p, i) => { const a = X(p[0] != null ? p[0] : p.x), b = Y(p[1] != null ? p[1] : p.y); if (i) x.lineTo(a, b); else { x.moveTo(a, b); x.lineTo(a + .01, b); } }); x.stroke();
      });
    });
    return cs;
  }

  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D A, B, C; uniform float N; uniform int base; out vec4 sortie;
float h(ivec2 p, int s){ uint x = uint(p.x + 4096) * 374761393u + uint(p.y + 4096) * 668265263u + uint(s) * 2246822519u; x = (x ^ (x >> 13)) * 1274126177u; x ^= x >> 16; return float(x & 0xffffffu) / 16777215.; }
float vn(vec2 p, int s){ vec2 f = fract(p); ivec2 i = ivec2(floor(p)); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h(i, s), h(i + ivec2(1, 0), s), f.x), mix(h(i + ivec2(0, 1), s), h(i + ivec2(1, 1), s), f.x), f.y); }
float fb(vec2 p, int s){ float a = 1., r = 0.; for (int i = 0; i < 4; i++) { r += a * (vn(p, s + i) - .5); a /= 1.7; p = p * 2.03 + 7.3; } return r * 2.9; }
vec3 lavis(vec3 c, float a, vec3 k){ a = clamp(a, 0., 1.); return c * (1. - a + a * k); }
vec3 encre(vec3 c, float a, vec3 k){ return mix(c, k, clamp(a, 0., 1.)); }
float trait(float d, float w){ return clamp(w * .5 + .7 - abs(d), 0., 1.); }
vec2 disque(int i, int n){ float r = sqrt((float(i) + .5) / float(n)), a = float(i) * 2.39996; return r * vec2(cos(a), sin(a)); }
void flou(vec2 p, float R, float l, out vec3 a, out vec3 b, out vec3 c){ a = b = c = vec3(0.); for (int i = 0; i < 24; i++) { vec2 q = (p + disque(i, 24) * R + ${M.toFixed(1)}) / ${T.toFixed(1)}; a += textureLod(A, q, l).rgb; b += textureLod(B, q, l).rgb; c += textureLod(C, q, l).rgb; } a /= 24.; b /= 24.; c /= 24.; }
vec3 zone(vec3 c, float m, vec3 k, float mid, float gran, float dedans){ float d = (m - .5) * 4.; return lavis(c, clamp(d * 5., 0., 1.) * dedans * (.42 + .4 * exp(-max(d, 0.) / .35) + .07 * mid + .05 * gran), k); }
void main(){
  vec2 p = gl_FragCoord.xy / N * ${T.toFixed(1)} - ${M.toFixed(1)}; float px = N / ${T.toFixed(1)};
  float big = fb(p / 27., 21), mid = fb(p / 6.5 + 40., 31), gran = (h(ivec2(gl_FragCoord.xy * .75), 5) - .5) * 1.6 + (h(ivec2(gl_FragCoord.xy * .4), 6) - .5) * 1.4;
  float dedans = step(-.9, p.x) * step(p.x, 100.9) * step(-.9, p.y) * step(p.y, 100.9);
  vec3 c = vec3(.969, .949, .898) + (big * 2.2 + gran * 1.6) / 255.;
  vec3 a, b, s, a2, b2, s2; flou(p + vec2(mid, fb(p / 6.5 + 90., 33)) * .55, 2., 1., a, b, s); flou(p, 7., 3., a2, b2, s2);
  vec3 VERT = vec3(.84, .886, .627), EAU = vec3(.40, .70, .73);
  float mer = 0., terre = 1.;
  if (base == 1) { float u = max(max(max(a.r, a.g), max(a.b, b.r)), max(b.b, max(s.r, s.g))) + mid * .05; terre = smoothstep(.45, .55, u); mer = 1. - terre;
    float d = (.5 - (max(max(max(a2.r, a2.g), max(a2.b, b2.r)), max(b2.b, max(s2.r, s2.g))) + mid * .02)) * 14.;
    c = lavis(c, dedans * mer * (.6 + .3 * exp(-max(d, 0.) / 1.5) + .06 * big + .03 * gran), EAU);
    float e = fwidth(d) + 1e-4; for (int i = 1; i < 6; i++) c = encre(c, dedans * mer * trait((d - float(i) * .95) / e, 1.4) * (.5 - .08 * float(i)), vec3(.09, .32, .41));
    c = encre(c, dedans * trait((u - .5) / (fwidth(u) + 1e-4), 2.6) * .9, vec3(.165, .157, .306)); }
  float eau = b.g + mid * .06 + big * .02, force = (base == 2 ? .45 : 1.) * (base == 1 ? 1. : 1. - smoothstep(.46, .54, eau));
  c = lavis(c, dedans * terre * force * (.42 + .1 * big + .03 * gran), VERT);
  c = lavis(c, dedans * terre * force * clamp(.16 * big, 0., .4), vec3(.98, .81, .47));
  c = lavis(c, dedans * terre * force * clamp(-.16 * big, 0., .4), vec3(.57, .78, .67));
  float g = mid * .06 + big * .02;
  if (base == 2) c = zone(c, s.g + g, vec3(.66, .82, .52), mid, gran, dedans);
  float df = a.g + g; c = zone(c, df, vec3(.965, .808, .36), mid, gran, dedans);
  { vec2 q = mat2(.878, -.479, .479, .878) * p + mid * .12; float pl = mod(floor(q.y / 5.5), 2.), f = mix(q.y * .8 + q.x * .2, q.x, pl); c = encre(c, step(.62, df) * dedans * trait(abs(fract(f / 1.15) - .5) * 1.15 * px, 1.4) * .32, vec3(.588, .376, .118)); }
  c = zone(c, b.r + g, vec3(.73, .808, .47), mid, gran, dedans);
  float dm = b.b + g; c = zone(c, dm, vec3(.55, .74, .66), mid, gran, dedans);
  { float r = p.y + .35 * sin(p.x * 1.3); c = encre(c, step(.6, dm) * dedans * step(.12, sin(p.x * .9 + floor(r / 1.6) * 2.4)) * trait((fract(r / 1.6) - .5) * 1.6 * px, 1.5) * .42, vec3(.13, .36, .38)); }
  float ds = s.r + g; c = zone(c, ds, vec3(.965, .855, .60), mid, gran, dedans);
  c = encre(c, step(.6, ds) * dedans * step(.955, h(ivec2(p * 2.4), 77)) * step(length(fract(p * 2.4) - .5), .3) * .5, vec3(.60, .42, .2));
  if (base != 1) { float w = eau; c = zone(c, w, EAU * .94, mid, gran, dedans); float d = (w - .5) * 4., e = fwidth(d) + 1e-4; c = encre(c, dedans * trait(d / e, 2.2) * .85, vec3(.165, .157, .306)); for (int i = 1; i < 3; i++) c = encre(c, dedans * trait((d - float(i) * .62) / e, 1.3) * (.5 - .15 * float(i)), vec3(.09, .32, .41)); }
  c = zone(c, a.b + g, vec3(.36, .62, .455), mid, gran, dedans);
  c = zone(c, a.r + g, vec3(.84, .66, .69), mid, gran, dedans);
  float H = a2.r * 13. + b2.r * 5. + big * .5, gx = dFdx(H) * px, gy = dFdy(H) * px;
  c = lavis(c, dedans * terre * clamp((gx - gy) * .4, 0., 1.) * .5, vec3(.59, .51, .745));
  { float f = H / 1.9, e = fwidth(f) + 1e-4; c = encre(c, dedans * terre * step(1.6, H) * trait((fract(f + .5) - .5) / e, 1.5) * .4, vec3(.43, .243, .33)); }
  vec2 q = p - 50.; for (int k = 0; k < 8; k++) { float t = float(k) * .392699; c = encre(c, dedans * trait((q.x * sin(t) - q.y * cos(t)) * px, 1.1) * ((k & 1) == 1 ? .14 : .22), vec3(.235, .275, .47)); }
  float bord = min(min(p.x, 100. - p.x), min(p.y, 100. - p.y)) + ${M.toFixed(1)};
  sortie = vec4(c, clamp((bord - .67 - fb(p / 4., 77) * .17) * px, 0., 1.));
}`;

  let gl = null, prog = null, refus = false;
  function atelier() {
    if (refus) return null;
    if (gl && !gl.isContextLost()) return gl;
    const c = document.createElement('canvas'); gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: false });
    if (!gl) { refus = true; return null; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('feuille : ' + gl.getProgramInfoLog(prog)); gl.getAttachedShaders(prog).forEach(o => { const l = gl.getShaderInfoLog(o); if (l) console.warn(l); }); refus = true; gl = null; return null; }
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ['A', 'B', 'C'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.uniform1i(gl.getUniformLocation(prog, n), i); });
    return gl;
  }

  function cadre(x, N, o) {
    const s = N / T, X = v => (v + M) * s, Y = v => (100 + M - v) * s, e = (o.echelle || 20) / 4, n = Math.round(100 / e);
    x.strokeStyle = x.fillStyle = ENCRE;
    [[.9, .2], [2.1, .2], [2.7, .13]].forEach(b => { x.lineWidth = b[1] * s; x.strokeRect(X(-b[0]), Y(100 + b[0]), (100 + 2 * b[0]) * s, (100 + 2 * b[0]) * s); });
    for (let i = 1; i < n; i += 2) { const a = i * e, l = Math.min(e, 100 - a) * s, w = 1.2 * s; x.fillRect(X(a), Y(102.1), l, w); x.fillRect(X(a), Y(-.9), l, w); x.fillRect(X(-2.1), Y(a) - l, w, l); x.fillRect(X(100.9), Y(a) - l, w, l); }
    x.fillStyle = ROUGE; x.font = '700 ' + 5.2 * s + 'px "Grenze Gotisch", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const k = o.caps || { N: 'N', S: 'S', E: 'E', W: 'O' };
    [[k.N, 50, 104.7], [k.S, 50, -4.9], [k.W, -4.8, 50], [k.E, 104.8, 50]].forEach(q => x.fillText(q[0], X(q[1]), Y(q[2])));
    if (o.texte) {                                   /* l'échelle, sous le cadre à gauche */
      const y = Y(-4.7), a = X(0), b = X(o.echelle || 20); x.strokeStyle = x.fillStyle = ENCRE; x.lineWidth = .32 * s;
      x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.moveTo(a, y - .9 * s); x.lineTo(a, y + .9 * s); x.moveTo(b, y - .9 * s); x.lineTo(b, y + .9 * s); x.stroke();
      x.font = 'italic 400 ' + 3.5 * s + 'px Grenze, Georgia, serif'; x.textAlign = 'left'; x.fillText(o.texte, b + 1.4 * s, y);
    }
  }

  function peindre(o) {
    const N = o.taille || 1725, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), g = atelier(), base = { water: 1, paper: 2 }[o.base] || 0;
    if (g) {
      const m = masques(o.zones, o.traits); if (g.canvas.width !== N || g.canvas.height !== N) g.canvas.width = g.canvas.height = N;   /* un canvas neuf fait 300 × 150 */ g.viewport(0, 0, N, N); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
      m.forEach((q, i) => { g.activeTexture(g.TEXTURE0 + i); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, q.canvas); g.generateMipmap(g.TEXTURE_2D); });
      g.uniform1f(g.getUniformLocation(prog, 'N'), N); g.uniform1i(g.getUniformLocation(prog, 'base'), base); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); x.drawImage(g.canvas, 0, 0);
    } else {
      const s = N / T; x.fillStyle = '#f7f2e5'; x.fillRect(N * .007, N * .007, N * .986, N * .986);
      if (root.Terrain) root.Terrain.render(x, N, N, o.zones || [], o.traits || [], { X: v => (v + M) * s, Y: v => (100 + M - v) * s, sc: s }, { u: N / 400, base: base === 2 ? null : o.base || 'plain', clip: { x: M * s, y: M * s, w: 100 * s, h: 100 * s }, dpr: 1 });
    }
    cadre(x, N, o); return c;
  }

  /* décor : arbres, monts et collines semés là où le terrain est peint, toujours au même endroit pour une même graine */
  const SEME = { mountain: { t: ['montagne', 'col'], e: 8.5, a: 15, b: 6, plat: .5 }, forest: { t: ['foret_sombre', 'bois_clair'], e: 5.6, a: 9, b: 3, plat: .58 }, hill: { t: ['colline'], e: 9.5, a: 8, b: 3, plat: .62 } };
  function decor(o) {
    const m = masques(o.zones, o.traits).map(x => x.getImageData(0, 0, COTE, COTE).data), out = [], k = COTE / T;
    let s = (o.graine || 11) | 0; const r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const val = (n, x, y) => { const q = CANAL[n]; return m[q[0]][((Math.round((100 + M - y) * k) * COTE + Math.round((x + M) * k)) << 2) + { '#f00': 0, '#0f0': 1, '#00f': 2 }[q[1]]]; };
    ['mountain', 'forest', 'hill'].forEach(n => {
      const q = SEME[n], ts = q.t.filter(t => !(o.pris || {})[t]); if (!ts.length) return; let tot = 0;
      for (let i = 0; i < 1500 && tot < 70; i++) {
        const x = 4 + r() * 92, y = 4 + r() * 90, c = r(), z = r(), d = r();
        if (val(n, x, y) < 128 || (n !== 'mountain' && val('mountain', x, y) > 128)) continue;
        if (out.some(p => Math.hypot(p.x - x, p.y - y) < Math.max(q.e, p.e))) continue;
        out.push({ type: ts[c < .62 ? 0 : ts.length - 1], x, y, e: q.e, taille: q.a + z * q.b, plat: q.plat, retard: d * .5 }); tot++;
      }
    });
    return out;
  }

  root.Feuille = { M, T, peindre, decor, sansGL: () => !atelier() };
})(window);
