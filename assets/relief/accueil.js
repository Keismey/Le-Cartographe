/* Dessine ce qui entoure la carte sur l'écran d'accueil : bateau, serpent de mer, yourte, oiseaux, rose de portulan.
     node assets/relief/accueil.js      (Playwright) → bateau.webp, serpent.webp, yourte.webp, oiseaux.webp, portulan.webp */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const E = '#3a2a30', t = (w, x) => `fill="none" stroke="${E}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x || ''}`;
const plein = (c, w) => `fill="${c}" stroke="${E}" stroke-width="${w || 5}" stroke-linejoin="round"`;
const lavis = (c, o) => `fill="${c}" opacity="${o || .35}"`;
const hach = (x, y, n, dx, dy, l) => Array.from({ length: n }, (_, i) => `<path d="M${x + i * dx} ${y + i * dy}l${l * .5} ${l}" ${t(2.2, 'opacity=".55"')}/>`).join('');
const D = {
  bateau: [300, 300, `
    <path d="M36 238q22 14 44 0t44 0 44 0 44 0 44 0" ${t(5, 'stroke-opacity=".0"')}/>
    <path d="M150 34V214" ${t(9)}/><path d="M150 36l44 12-44 14z" ${plein('#c43422', 4)}/>
    <path d="M82 74q68 20 138 0q22 58 2 112q-70-22-142 0q-20-56 2-112z" ${plein('#f6ecd2')}/>
    <path d="M112 80q-16 50-2 98l26-5q-10-46 0-90zM166 83q10 46 0 90l28 5q16-50 2-98z" fill="#c9503a" opacity=".85"/>
    <path d="M196 79q22 50 2 100l24 7q20-56-2-112z" ${lavis('#7c5a4a', .28)}/>
    <path d="M82 74q68 20 138 0M80 186q72-22 142 0" ${t(7)}/><path d="M150 36L60 206M150 36l92 168" ${t(2.4)}/>
    <path d="M40 196q22 4 30 16h164q10-20 32-26q-4 62-46 76H94q-44-16-54-66z" ${plein('#a8683a', 6)}/>
    <path d="M50 226q100 16 208-4M62 244q90 12 178-2" ${t(3)}/><path d="M218 212q-4 34-26 50h28q42-14 46-76q-22 6-32 26z" ${lavis('#4a2418', .35)}/>
    ${hach(84, 228, 12, 11, 1, 12)}<circle cx="98" cy="222" r="5" fill="${E}"/><circle cx="126" cy="224" r="5" fill="${E}"/><circle cx="154" cy="224" r="5" fill="${E}"/>
    <path d="M14 266q20-14 40 0t40 0 40 0 40 0 40 0 40 0 36-4" ${t(6, 'style="stroke:#eaf6ee"')}/><path d="M44 282q18-10 36 0t36 0M180 282q18-10 36 0t36 0" ${t(4, 'style="stroke:#eaf6ee" opacity=".7"')}/>`],
  serpent: [420, 220, `
    <path d="M66 176q-4-60 8-86q10-30 46-34q34 0 40 22q2 16-18 18l-32 2q-12 6-8 30q2 30-4 48z" ${plein('#5f9a72', 6)}/>
    <path d="M78 92q8-26 42-28q20 0 30 10q-30-4-46 10q-20 20-14 92h-20q-4-54 8-84z" ${lavis('#dff0c0', .5)}/>
    <circle cx="122" cy="76" r="6.5" fill="${E}"/><path d="M126 96q14 2 30-6M84 62l-12-20 24 8M104 54l-4-20 18 16" ${t(5)}/><path d="M160 86q14 4 22-4m-8 4l8 8" ${t(4, 'style="stroke:#c43422"')}/>
    <path d="M156 178q8-76 52-76t52 76h-28q-4-40-24-40t-24 40z" ${plein('#5f9a72', 6)}/><path d="M282 178q6-52 38-52t38 52h-24q-2-22-14-22t-14 22z" ${plein('#5f9a72', 6)}/>
    <path d="M374 178q2-36 26-52q-6 20 8 26q-14 4-14 26z" ${plein('#5f9a72', 5)}/>
    <path d="M178 126l-4-16 16 4M206 102l4-16 10 16M234 116l14-10 0 18M310 128l8-16 10 16" ${plein('#c98b3c', 4)}/>
    ${hach(176, 146, 4, 8, -11, 12)}${hach(240, 134, 4, 6, 10, 10)}
    <path d="M36 184q16-12 32 0t32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 30 0" ${t(6, 'style="stroke:#eaf6ee"')}/><path d="M70 200q16-10 32 0t32 0M230 200q16-10 32 0t32 0" ${t(4, 'style="stroke:#eaf6ee" opacity=".7"')}/>`],
  yourte: [300, 220, `
    <path d="M150 26q92 20 120 72H30q28-52 120-72z" ${plein('#f2e4c4', 6)}/><path d="M42 98h216v84q-108 20-216 0z" ${plein('#e9d3a6', 6)}/>
    <path d="M196 40q52 20 74 58h-60q-4-36-14-58zM206 98h52v84q-26 6-52 8z" ${lavis('#8a5a3a', .3)}/>
    <path d="M36 98h228M40 116q110 14 220 0" ${t(5)}/><path d="M42 100h216v14q-108 14-216 0z" fill="#c43422" opacity=".85"/>
    ${[62, 92, 122, 152, 182, 212, 242].map(x => `<path d="M${x} 103l7 6-7 6-7-6z" fill="#f3c04a"/>`).join('')}
    <path d="M150 28L74 96M150 28l-28 68M150 28l28 68M150 28l76 68" ${t(3)}/><path d="M128 20h44l-6 18h-32z" ${plein('#b9824c', 5)}/>
    <path d="M122 126h56v64q-28 4-56 0z" ${plein('#2f8a86', 5)}/><path d="M150 126v64M130 146h12M158 146h12M130 166h12M158 166h12" ${t(3)}/>
    <path d="M156 20q14-14 4-20" ${t(4, 'opacity=".5"')}/>${hach(52, 136, 6, 10, 2, 16)}`],
  oiseaux: [260, 150, `
    <path d="M20 66q26-30 50 4q22-36 54-12q-34 0-52 28q-18-26-52-20z" ${plein('#fbf7ea', 5)}/><path d="M150 34q20-22 38 4q18-26 42-8q-26 0-40 20q-14-20-40-16z" ${plein('#fbf7ea', 4)}/><path d="M128 112q16-18 32 2q14-20 34-6q-22 0-34 16q-10-16-32-12z" ${plein('#fbf7ea', 4)}/>`]
};
const portulan = (() => {
  const c = 400, B = '#fbf4de', p = (r, a) => [c + r * Math.sin(a * Math.PI / 180), c - r * Math.cos(a * Math.PI / 180)].map(v => v.toFixed(1)).join(' ');
  let s = ''; for (let i = 0; i < 32; i++) s += `<path d="M${p(i % 2 ? 176 : 150, i * 11.25)}L${p(395, i * 11.25)}" stroke="${B}" stroke-width="${i % 4 ? 1.6 : 2.6}" ${i % 2 ? 'stroke-dasharray="9 9"' : ''}/>`;
  for (const r of [176, 166, 88]) s += `<circle cx="400" cy="400" r="${r}" fill="none" stroke="${B}" stroke-width="2.6"/>`;
  for (let i = 0; i < 64; i++) if (i % 2) s += `<path d="M${p(171, i * 5.625)}L${p(171, i * 5.625 + 5.6)}" stroke="${B}" stroke-width="8"/>`;
  for (const [n, r, w, o] of [[45, 126, 30, 22.5], [45, 160, 40, 0]]) for (let a = o; a < 360; a += n * (o === 0 ? 1 : 1)) if (o || a % 90 === 0 || n < 90) {
    const R = o === 0 && a % 90 ? 128 : r; s += `<path d="M400 400L${p(w, a - 22.5)}L${p(R, a)}z" fill="${B}"/><path d="M400 400L${p(w, a + 22.5)}L${p(R, a)}z" fill="none" stroke="${B}" stroke-width="2.4"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><defs><radialGradient id="g"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="m"><rect width="800" height="800" fill="url(#g)"/></mask></defs><g mask="url(#m)" opacity=".3">${s}</g></svg>`;
})();
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const rend = (svg, w, h, L) => p.evaluate(async ([svg, w, h, L]) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await i.decode(); const c = document.createElement('canvas'); c.width = L; c.height = Math.round(L * h / w); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .9); }, [svg, w, h, L]);
  for (const n in D) {
    const [w, h, s] = D[n];   /* trait tremblé et grain de lavis, comme les tampons */
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}"><defs><filter id="e" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .88  1 0 0 0 -.36"/><feComposite in2="d" operator="in" result="g"/><feMerge><feMergeNode in="d"/><feMergeNode in="g"/></feMerge></filter></defs><g filter="url(#e)">${s}</g></svg>`;
    fs.writeFileSync(path.join(__dirname, n + '.webp'), Buffer.from((await rend(svg, w, h, n === 'serpent' ? 330 : 240)).split(',')[1], 'base64'));
  }
  fs.writeFileSync(path.join(__dirname, 'portulan.webp'), Buffer.from((await rend(portulan, 800, 800, 640)).split(',')[1], 'base64'));
  await b.close();
})();
