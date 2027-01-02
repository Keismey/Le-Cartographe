/* Traductions : node test/i18n-test.js
   Vérifie que chaque langue (es, de, pt) a toutes les clés d'interface, que chaque phrase des contrées
   (levels.js, levels-acte2.js… et le tutoriel) a sa traduction dans src/i18n-XX.js, et que la contrée du jour
   est écrite dans les cinq langues. Pour une nouvelle contrée : node test/i18n-test.js --manques
   affiche les phrases françaises à ajouter au dictionnaire « textes » de chaque langue. */
var Core = require('../src/core.js'); globalThis.Core = Core;
var Levels = require('../src/levels.js'); globalThis.Levels = Levels;
require('../src/levels-acte2.js');
try { require('../src/levels-acte3.js'); } catch (e) {}
try { require('../src/levels-acte4.js'); } catch (e) {}
var I18n = require('../src/i18n.js');
['es', 'de', 'pt'].forEach(function (l) { require('../src/i18n-' + l + '.js'); });
var Gen = require('../src/gen.js');
var Terrain = (function () { try { return require('../src/terrain.js'); } catch (e) { return null; } })();
var LIST = process.argv.indexOf('--manques') >= 0, fails = 0, LANGS = ['es', 'de', 'pt'];
function ok(c, m) { if (!c) { fails++; if (fails < 40) console.log('  ✗ ' + m); } }

/* 1. interface */
var fr = I18n.dict.fr;
LANGS.forEach(function (l) {
  var d = I18n.dict[l];
  Object.keys(fr).forEach(function (k) {
    ok(d[k] != null, l + ' : clé d’interface manquante « ' + k + ' »');
    if (typeof fr[k] === 'string' && d[k] != null) (fr[k].match(/\{\w+\}/g) || []).forEach(function (v) { ok(d[k].indexOf(v) >= 0, l + ' : « ' + k + ' » perd la variable ' + v); });
    if (fr[k] && typeof fr[k] === 'object' && d[k]) Object.keys(fr[k]).forEach(function (s) { ok(d[k][s] != null, l + ' : ' + k + '.' + s + ' manquant'); });
  });
});

/* 2. textes des contrées */
var miss = {};
function walk(o, where) {
  if (!o || typeof o !== 'object') return;
  if (typeof o.fr === 'string' && typeof o.en === 'string') {
    if (!o.fr || (o.fr === o.en && /^[A-ZÀ-Ý][\wÀ-ÿ’' -]*$/.test(o.fr) && o.fr.split(' ').length <= 3)) return;   /* noms propres identiques */
    LANGS.forEach(function (l) { if (I18n.missing(l, o)) { (miss[l] = miss[l] || {})[o.fr] = where; } });
    return;
  }
  for (var k in o) walk(o[k], where);
}
walk(Levels.tuto, 'tutoriel');
Levels.list.forEach(function (L) { walk(L, 'contrée ' + L.id); });
LANGS.forEach(function (l) {
  var m = Object.keys(miss[l] || {});
  ok(!m.length, l + ' : ' + m.length + ' phrase(s) de contrée sans traduction' + (m.length ? ' (ex. ' + miss[l][m[0]] + ' : « ' + m[0].slice(0, 60) + ' »)' : ''));
  if (LIST && m.length) { console.log('\n── ' + l + ' : à traduire ──'); m.forEach(function (s) { console.log(JSON.stringify(s) + ': ' + JSON.stringify(''), '  // ' + miss[l][s]); }); }
});

/* 3. contrée du jour : tous les textes dans les cinq langues */
for (var d = 0; d < 3; d++) for (var i = 0; i < 25; i++) {
  var L = Gen.make(20260000 + i * 37 + d, d, 1 + i % 3), bad = [];
  (function chk(o, p) {
    if (!o || typeof o !== 'object') return;
    if (typeof o.fr === 'string') { ['en', 'es', 'de', 'pt'].forEach(function (l) { if (typeof o[l] !== 'string' || !o[l] || /undefined|\{[A-Z]+\}/.test(o[l])) bad.push(p + '.' + l + ' = ' + o[l]); }); return; }
    for (var k in o) chk(o[k], p + '.' + k);
  })(L, 'L');
  ok(!bad.length, 'contrée générée ' + L.id + ' : ' + bad.slice(0, 2).join(' | '));
}

/* 4. nombres et langue de l'appareil */
I18n.set('de'); ok(I18n.days(1.5) === '1,5 T', 'de : 1,5 T'); I18n.set('en'); ok(I18n.days(1.5) === '1.5 d', 'en : 1.5 d');
ok(I18n.pick('pt-PT') === 'pt' && I18n.pick('es-MX') === 'es' && I18n.pick('fr-CA') === 'fr' && I18n.pick('it-IT') === 'en', 'choix de la langue de l’appareil');

console.log(fails ? '\n' + fails + ' échec(s)' : 'Traductions : tout est bon.');
process.exit(fails ? 1 : 0);
