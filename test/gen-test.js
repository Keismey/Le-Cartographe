/* Contrôle du générateur : node test/gen-test.js [nombre par difficulté] [--solveur] [--acte 1|2|3]
   Vérifie sur de nombreuses graines que chaque contrée générée est cohérente (indices vrais vrais, erreurs fausses,
   chaque lieu couvert), et avec --solveur qu'elle est assez déterminée (une carte qui respecte tous les indices vrais
   obtient un bon score). */
var Core = require('../src/core.js');
globalThis.Core = Core;
var Gen = require('../src/gen.js');
var N = +process.argv[2] || 40, SOLVE = process.argv.indexOf('--solveur') >= 0, fails = 0;
function ok(c, m) { if (!c) { fails++; if (fails < 30) console.log('  ✗ ' + m); } }
function truthCtx(L, w) {
  var pos = {}; L.places.forEach(function (p) { pos[p.id] = { x: p.truth[0], y: p.truth[1] }; });
  return { pos: function (id) { return pos[id] || null; }, path: function (id) { var p = L.paths.filter(function (q) { return q.id === id; })[0]; return p ? Core.toPts(p.truth) : null; }, scale: L.scale, witness: w || {} };
}
function feasibleScore(L, honest, R) {
  var best = null;
  for (var rs = 0; rs < 4; rs++) {
    var pos = {}; L.places.forEach(function (p) { pos[p.id] = { x: R() * 100, y: R() * 100 }; });
    var cost = function (ps) { var c = 0; honest.forEach(function (h) { var ctx = truthCtx(L, h.w); ctx.pos = function (id) { return ps[id]; }; c += Core.evalStatement(h.st, ctx).cost; }); return c; };
    var cc = cost(pos);
    for (var it = 0; it < 4000 && cc > 1e-9; it++) {
      var p = L.places[Math.floor(R() * L.places.length)], old = pos[p.id], sg = 18 * (1 - it / 4000) + .5;
      pos[p.id] = { x: old.x + (R() - .5) * 2 * sg, y: old.y + (R() - .5) * 2 * sg };
      var n2 = cost(pos); if (n2 <= cc) cc = n2; else pos[p.id] = old;
    }
    if (!best || cc < best.c) best = { c: cc, pos: pos };
  }
  var drawn = {}; L.paths.forEach(function (p) { drawn[p.id] = Core.toPts(p.truth); });
  return { feasible: best.c <= 1e-9, score: Core.score(L, best.pos, drawn).score };
}
var ACTE = process.argv.indexOf('--acte') >= 0 ? +process.argv[process.argv.indexOf('--acte') + 1] : 0;
[[0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2], [0, 3], [1, 3], [2, 3]].filter(function (c) { return !ACTE || c[1] === ACTE; }).forEach(function (cas) {
  var diff = cas[0], acte = cas[1];
  var scores = [], infeas = 0, texts = 0, nSt = 0;
  for (var k = 0; k < N; k++) {
    var seed = 1000 + k * 37 + diff, L = Gen.make(seed, diff, acte), honest = [], seenP = {};
    L.witnesses.forEach(function (w) {
      w.statements.concat(w.ask ? [w.ask.st] : []).forEach(function (st) {
        var r = Core.evalStatement(st, truthCtx(L, w)); nSt++;
        if (!st.text || !st.text.fr || /undefined|null/.test(st.text.fr + st.text.en)) ok(false, L.id + ' texte cassé : ' + JSON.stringify(st.text));
        if (st.wrong) ok(r.status === 'ko', L.id + ' erreur pas fausse : ' + st.text.fr);
        else { ok(r.status === 'ok', L.id + ' indice faux : ' + st.text.fr + ' ' + JSON.stringify(r.detail)); if (w.statements.indexOf(st) >= 0) { honest.push({ st: st, w: w }); Core.needs(st).places.forEach(function (x) { seenP[x] = 1; }); } }
      });
    });
    L.scouts.forEach(function (st) { ok(Core.evalStatement(st, truthCtx(L, {})).status === 'ok', L.id + ' éclaireur faux'); });
    L.places.forEach(function (p) { ok(seenP[p.id], L.id + ' lieu sans indice : ' + p.name.fr); });
    ok(L.faulty.length === Gen.DIFF[diff].faulty, L.id + ' nombre de fautifs ' + L.faulty.length);
    if (acte === 3) {
      var b = Core.brouillon(L); L.places.forEach(function (p) { if (!b.placed[p.id]) b.placed[p.id] = { x: p.truth[0], y: p.truth[1] }; });
      Core.score(L, b.placed, b.drawn).items.forEach(function (it) { ok((L.draft.faux.indexOf(it.id) >= 0) === (it.verdict === 'ko'), L.id + ' brouillon : ' + it.id + ' ' + it.verdict); });
      ok(L.draft.faux.length === (diff === 2 ? 2 : 1), L.id + ' erreurs du brouillon');
    }
    if (k < 1) { console.log('\n--- exemple ' + L.id + ' · ' + L.title.fr + ' ---\nRoi : ' + L.hint.fr); L.witnesses.forEach(function (w) { console.log(w.name.fr + ' (' + w.job.fr + ')' + (L.faulty.indexOf(w.id) >= 0 ? ' [FAUTIF]' : '')); w.statements.forEach(function (s) { console.log('   · ' + s.text.fr); }); console.log('   ? ' + w.ask.reply.fr); }); }
    if (SOLVE) { var f = feasibleScore(L, honest, Gen.rng(seed * 13)); if (!f.feasible) infeas++; scores.push(f.score); }
  }
  if (SOLVE) {
    scores.sort(function (a, b) { return a - b; });
    var med = scores[Math.floor(scores.length / 2)], p10 = scores[Math.floor(scores.length / 10)];
    console.log('acte ' + acte + ', difficulté ' + diff + ' : score d’une carte faisable au hasard, 10e centile ' + p10 + ' · médiane ' + med + ' · min ' + scores[0] + ' ; non résolues ' + infeas + '/' + N);
    ok(med >= 88, 'difficulté ' + diff + ' : médiane ' + med + ' < 88 (contrées sous-déterminées)');
  }
});
console.log(fails ? '\n✗ ' + fails + ' échec(s)' : '\n✓ générateur OK');
process.exit(fails ? 1 : 0);
