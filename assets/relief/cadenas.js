/* Les cadenas de la carte du monde : couronne de laiton gravé (planche ui-ornements), anse et plaque peintes à la même main.
     node assets/relief/cadenas.js   → cadenas.webp (à ouvrir), cadenas_gris.webp (sous les nuages) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const E = '#3a2418', cour = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../out/couronne.png')).toString('base64');
const branche = (r, a) => `${200 + r * Math.sin(a * Math.PI / 180)} ${262 - r * Math.cos(a * Math.PI / 180)}`;
const rose = (n, r, w, d, c1, c2) => Array.from({ length: n }, (_, i) => { const a = d + i * 360 / n, p = 180 / n; return `<path d="M200 262L${branche(w, a - p)}L${branche(r, a)}z" fill="${c1}"/><path d="M200 262L${branche(w, a + p)}L${branche(r, a)}z" fill="${c2}"/><path d="M${branche(w, a - p)}L${branche(r, a)}L${branche(w, a + p)}" fill="none" stroke="${E}" stroke-width="2.4" stroke-linejoin="round"/>`; }).join('');
const P = { cadenas: { anse: ['#8f6a2c', '#f2d78c', '#b98a3c'], fond: ['#a83a30', '#741f20'], a: ['#f7e6b4', '#d9ab55'], b: ['#e3bd6c', '#b07f34'], f: '' },
  cadenas_gris: { anse: ['#5f6470', '#dfe3e6', '#8a909c'], fond: ['#56617c', '#333c58'], a: ['#eef0ee', '#b9c0c8'], b: ['#cdd3d8', '#8e97a6'], f: 'filter="url(#gris)"' } };
const svg = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 440" width="800" height="880"><defs>
  <linearGradient id="an" x1="0" x2="1"><stop offset="0" stop-color="${c.anse[0]}"/><stop offset=".1" stop-color="${c.anse[1]}"/><stop offset=".24" stop-color="${c.anse[0]}"/><stop offset=".5" stop-color="${c.anse[2]}"/><stop offset=".78" stop-color="${c.anse[2]}"/><stop offset=".87" stop-color="${c.anse[1]}"/><stop offset="1" stop-color="${c.anse[0]}"/></linearGradient>
  <radialGradient id="fd" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${c.fond[0]}"/><stop offset="1" stop-color="${c.fond[1]}"/></radialGradient>
  <filter id="gris"><feColorMatrix values=".25 .5 .2 0 .03  .25 .52 .2 0 .05  .25 .52 .26 0 .1  0 0 0 1 0"/></filter>
  <filter id="e" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .96  0 0 0 0 .86  .5 0 0 0 -.2"/><feComposite in2="d" operator="in" result="g"/><feMerge><feMergeNode in="d"/><feMergeNode in="g"/></feMerge></filter></defs>
  <g filter="url(#e)"><path d="M98 190V118a102 102 0 01204 0v72h-40v-70a62 62 0 00-124 0v70z" fill="url(#an)" stroke="${E}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M112 176V120a88 88 0 0160-82" fill="none" stroke="#fffbe8" stroke-width="6" stroke-linecap="round" opacity=".6"/>
    <path d="M276 130l20-4M276 142l20-4M276 154l20-4M274 116l18-6M268 100l16-10M258 86l12-14" stroke="${E}" stroke-width="2.6" opacity=".55"/>
    <circle cx="200" cy="262" r="128" fill="url(#fd)"/>${rose(8, 104, 30, 22.5, c.b[0], c.b[1])}${rose(4, 126, 34, 0, c.a[0], c.a[1])}
    <circle cx="200" cy="262" r="44" fill="${c.a[1]}" stroke="${E}" stroke-width="5"/><path d="M168 250a36 36 0 0128-24" fill="none" stroke="#fffbe8" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <path d="M200 236a15 15 0 019 27l8 28h-34l8-28a15 15 0 019-27z" fill="#21130f"/></g>
  <image href="${cour}" x="32" y="94" width="336" height="336" ${c.f}/></svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const n in P) { const d = await p.evaluate(async s => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await i.decode(); const c = document.createElement('canvas'); c.width = 240; c.height = 264; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 240, 264); return c.toDataURL('image/webp', .9); }, svg(P[n])); fs.writeFileSync(path.join(__dirname, n + '.webp'), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close();
})();
