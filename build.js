/* Assemble src/* en dist/index.html (page autonome) et dist/artifact.html (fragment pour publication). */
var fs = require('fs'), path = require('path');
var S = function (f) { return fs.readFileSync(path.join(__dirname, 'src', f), 'utf8'); };

/* Page du site : images et polices en fichiers à part (img/, fonts/), chargés au besoin et mis en cache par le service worker.
   Le fragment pour l'outil Artifact garde tout embarqué. */
var crypto = require('crypto');
var outFiles = {};                       // chemin publié → contenu
var hash = function (buf) { return crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8); };
var put = function (dir, name, buf) { var p = dir + '/' + name; outFiles[p] = buf; return p + '?v=' + hash(buf); };
/* images de la carte en relief (assets/relief) : « ui-verdict_ok.webp » remplace ui.verdict_ok, les autres vont dans « monde » */
var images = fs.readdirSync(path.join(__dirname, 'assets', 'relief')).filter(function (f) { return /\.webp$/.test(f); }).map(function (f) {
  var m = /^(?:(ui)-)?(.+)\.webp$/.exec(f); return { g: m[1] || 'monde', n: m[2], buf: fs.readFileSync(path.join(__dirname, 'assets', 'relief', f)) };
});
/* images propres à un acte (assets/actes, découpées par assets/actes.py) : « stamps2-village.webp » → stamps2.village */
var ACTES = path.join(__dirname, 'assets', 'actes');
if (fs.existsSync(ACTES)) fs.readdirSync(ACTES).forEach(function (f) { var m = /^(stamps\d|portraits|scenes)-(.+)\.webp$/.exec(f); if (m) images.push({ g: m[1], n: m[2], buf: fs.readFileSync(path.join(ACTES, f)) }); });
/* images de l'ancienne interface, gardées dans assets.js mais plus publiées */
var tri = function (A) {
  ['parchment', 'title', 'table'].forEach(function (k) { delete A[k]; });
  var utiles = ['plume', 'sceau_rubans', 'jeton_eclaireur', 'etoile', 'etoile_vide', 'fanion', 'verdict_ok', 'verdict_presque', 'verdict_rate'];
  Object.keys(A.ui).forEach(function (k) { if (utiles.indexOf(k) < 0) delete A.ui[k]; });
};
var assetsJs = (function () {
  var g = { window: {} }; new Function('window', S('assets.js'))(g.window); tri(g.window.ASSETS);
  var walk = function (o, pre) {
    Object.keys(o).forEach(function (k) {
      var v = o[k], name = pre ? pre + '-' + k : k;
      var url = function (d) { var m = /^data:image\/webp;base64,(.*)$/.exec(d); return m ? put('img', name + '.webp', Buffer.from(m[1], 'base64')) : d; };
      if (typeof v === 'string') o[k] = url(v);
      else if (v && typeof v.src === 'string') v.src = url(v.src);
      else if (v && typeof v === 'object') walk(v, name);
    });
  };
  walk(g.window.ASSETS, '');
  var enPage = g.window.ASSETS;
  images.forEach(function (i) { (enPage[i.g] = enPage[i.g] || {})[i.n] = put('img', i.g + '-' + i.n + '.webp', i.buf); });
  return 'window.ASSETS = ' + JSON.stringify(g.window.ASSETS) + ';\n';
})();
var polices = [['Grenze Gotisch', 'grenze-gotisch', '400 800', 'normal'], ['Grenze', 'grenze', '400 600', 'normal'], ['Grenze', 'grenze-italique', '400', 'italic']];
var faces = function (url) { return polices.map(function (p) { return '@font-face{font-family:"' + p[0] + '";font-weight:' + p[2] + ';font-style:' + p[3] + ';font-display:swap;src:url(' + url(p[1] + '.woff2', fs.readFileSync(path.join(__dirname, 'assets', 'polices', p[1] + '.woff2'))) + ') format("woff2")}'; }).join('\n') + '\n'; };
var css = faces(function (n, b) { return 'data:font/woff2;base64,' + b.toString('base64'); }) + S('style.css'), cssPage = faces(function (n, b) { return put('fonts', n, b); }) + S('style.css');
var trois = S('lib/three.min.js'), troisUrl = put('js', 'three.min.js', Buffer.from(trois));
var musicMap = {}, musicJs = (function () {
  var dir = path.join(__dirname, 'music'), o = {};   // musiques : un seul exemplaire, celui publié à la racine
  try { fs.readdirSync(dir).filter(function (f) { return /\.mp3$/.test(f); }).forEach(function (f) { o[f.replace(/\.mp3$/, '')] = 'music/' + f + '?v=' + hash(fs.readFileSync(path.join(dir, f))); }); } catch (e) {}
  musicMap = o;
  return 'window.MUSIC=' + JSON.stringify(o) + ';';
})();
var logo = (function () { try { return 'window.STUDIO_LOGO="data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, 'assets', 'out', 'keismey-studio.webp')).toString('base64') + '";'; } catch (e) { return ''; } })();
var jsParts = function (assets) { return logo + '\n;\n' + assets + '\n;\n' + ['core.js', 'levels.js', 'levels-acte2.js', 'levels-acte3.js', 'gen.js', 'i18n.js', 'i18n-es.js', 'i18n-de.js', 'i18n-pt.js', 'terrain.js', 'art.js', 'royaume.js', 'histoire.js', 'achats.js', 'feuille.js', 'monde.js', 'accueil.js', 'cloud.js'].map(S).join('\n;\n') + '\n;\n' + musicJs + '\n;\n' + S('app.js'); };
var assetsFrag = (function () { var g = { window: {} }; new Function('window', S('assets.js'))(g.window); var A = g.window.ASSETS; tri(A); images.forEach(function (i) { (A[i.g] = A[i.g] || {})[i.n] = 'data:image/webp;base64,' + i.buf.toString('base64'); }); return 'window.ASSETS = ' + JSON.stringify(A) + ';\n'; })();
var js = trois + '\n;\n' + jsParts(assetsFrag), jsPage = jsParts(assetsJs);
var b64 = function (f) { try { return fs.readFileSync(path.join(__dirname, 'assets', 'out', f)).toString('base64'); } catch (e) { return ''; } };
var ic96 = b64('icon-192.png');
var fonts = ic96 ? '<link rel="icon" type="image/png" href="data:image/png;base64,' + ic96 + '"><link rel="apple-touch-icon" href="data:image/png;base64,' + ic96 + '">' : '';
var body = '<canvas id="gl" aria-hidden="true"></canvas><div id="app"></div><div id="modal"></div><div id="toast" role="status"></div>';
var troisTag = '<script src="' + troisUrl + '"></script>';
var title = 'Le Cartographe';

var URL_ = 'https://keismey.github.io/Le-Cartographe/';
var DESC = 'Dessine le monde d’après les témoignages des habitants : place les lieux, trace les routes et rends ta carte au roi. Gratuit, sans pub, dans le navigateur.';
var og = '<meta name="description" content="' + DESC + '">' +
  '<meta property="og:type" content="website"><meta property="og:site_name" content="Keismey Studio"><meta property="og:title" content="Le Cartographe">' +
  '<meta property="og:description" content="' + DESC + '"><meta property="og:url" content="' + URL_ + '">' +
  '<meta property="og:image" content="' + URL_ + 'og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
  '<meta property="og:image:alt" content="Le Cartographe · Keismey Studio"><meta property="og:locale" content="fr_FR"><meta property="og:locale:alternate" content="en_GB"><meta property="og:locale:alternate" content="es_ES"><meta property="og:locale:alternate" content="de_DE"><meta property="og:locale:alternate" content="pt_BR">' +
  '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Le Cartographe"><meta name="twitter:description" content="' + DESC + '"><meta name="twitter:image" content="' + URL_ + 'og.jpg">';
var swReg = '<script>if("serviceWorker" in navigator&&/^https?:/.test(location.protocol)){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});}</script>';
var cfBeacon = "<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{\"token\": \"cdb82226cd1b401d9e4f4e899f9b8425\"}'></script><!-- End Cloudflare Web Analytics -->";
var full = '<!doctype html>\n<html lang="fr"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">' +
  '<meta name="theme-color" content="#21807a"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Le Cartographe"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"><link rel="icon" type="image/png" href="icon-192.png"><title>' + title + '</title>' + og +
  '<style>' + cssPage + '</style></head><body>' + body + '<script>' + S('ks-studio.js') + '</script><script>' + S('ks-back.js') + '</script>' + troisTag + '<script>' + jsPage + '</script>' + swReg + cfBeacon + '</body></html>\n';

/* Fragment pour l'outil Artifact : pas de doctype/html/head/body, titre + méta en tête */
var frag = '<title>' + title + '</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n' + fonts + '\n<style>' + css + '</style>\n' + body + '\n<script>' + js + '</script>\n';

fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
['icon-192.png', 'icon-512.png', 'icon-maskable.png'].forEach(function (f) { try { fs.copyFileSync(path.join(__dirname, 'assets', 'out', f), path.join(__dirname, 'dist', f)); } catch (e) {} });
try {
  fs.mkdirSync(path.join(__dirname, 'dist', 'music'), { recursive: true });
  fs.readdirSync(path.join(__dirname, 'music')).forEach(function (f) { fs.copyFileSync(path.join(__dirname, 'music', f), path.join(__dirname, 'dist', 'music', f)); });
} catch (e) {}
Object.keys(outFiles).forEach(function (p) { fs.mkdirSync(path.join(__dirname, 'dist', path.dirname(p)), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'dist', p), outFiles[p]); });
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), full);
fs.writeFileSync(path.join(__dirname, 'dist', 'artifact.html'), frag);
console.log('index.html ' + Math.round(full.length / 1024) + ' Ko · artifact.html ' + Math.round(frag.length / 1024) + ' Ko');

/* ---------- PWA : manifeste + service worker (version = empreinte du contenu) ---------- */
var ver = crypto.createHash('sha1').update(full).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(__dirname, 'dist', 'manifest.webmanifest'), JSON.stringify({
  name: 'Le Cartographe', short_name: 'Cartographe', description: 'Dessine le monde, un témoignage à la fois.',
  lang: 'fr', start_url: './', scope: './', display: 'standalone', orientation: 'portrait',
  background_color: '#21807a', theme_color: '#21807a',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
}, null, 2));
fs.writeFileSync(path.join(__dirname, 'dist', 'sw.js'), fs.readFileSync(path.join(__dirname, 'src', 'sw.js'), 'utf8').replace('__VERSION__', ver).replace('__FILES__', JSON.stringify(Object.keys(outFiles).map(function (p) { return p + full.split(p)[1].match(/^\?v=[0-9a-f]+/)[0]; }))).replace('__MUSIC__', JSON.stringify(Object.values(musicMap))));
console.log('PWA : version ' + ver);

/* ---------- Version appli Android : node build.js --appli DIR (voir .github/workflows/android.yml) ----------
   Pas de service worker, pas de mesure d'audience, pas de lien vers le hub ; bouton retour d'Android (android-app/ks-back.js). */
var ai = process.argv.indexOf('--appli');
if (ai > 0) {
  var out = path.resolve(process.argv[ai + 1]);
  var studio = S('ks-studio.js');
  [["var DIR = location.pathname.split('/')[1] || '';", "var DIR = 'Le-Cartographe';"],
   ["var SYNC_API = 'https://ks-sync.keismeystudio.workers.dev/v1/';", "var SYNC_API = '';"]].forEach(function (r) {
    if (studio.indexOf(r[0]) < 0) throw new Error('ks-studio.js : ' + r[0]); studio = studio.replace(r[0], r[1]);
  });
  var back = fs.readFileSync(path.join(__dirname, 'android-app', 'ks-back.js'), 'utf8');
  var app = '<!doctype html>\n<html lang="fr"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">' +
    '<meta name="theme-color" content="#21807a"><title>' + title + '</title>' +
    '<style>' + cssPage + '</style></head><body>' + body + '<script>window.APPLI=true;</script><script>' + studio + '</script><script>' + back + '</script>' + troisTag + '<script>' + jsPage + '</script></body></html>\n';
  if (/cloudflare|serviceWorker\.register/.test(app.replace(jsPage, ''))) throw new Error('appli : script du site resté');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), app);
  var cp = function (rel) { var a = path.join(__dirname, 'dist', rel), b = path.join(out, rel); fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
  Object.keys(outFiles).forEach(cp);
  Object.keys(musicMap).forEach(function (k) { cp(musicMap[k].split('?')[0]); });
  ['icon-192.png', 'icon-512.png', 'icon-maskable.png'].forEach(cp);
  console.log('appli : ' + out + ' (' + Math.round(app.length / 1024) + ' Ko)');
}
