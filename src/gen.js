/* Le Cartographe — générateur de contrées (contrée du jour, exploration infinie).
   Moteur pur, sans DOM : Gen.make(seed, diff) renvoie une contrée au même format que levels.js.
   Principe : on tire une carte vraie (lieux, rivière), puis on écrit des témoignages vrais à partir d'elle,
   en chaînant les lieux (chacun est relié à au moins deux lieux déjà décrits), et on glisse des erreurs
   à partir de la difficulté « moyen ». test/gen-test.js vérifie au solveur que les cartes sont bien déterminées. */
(function (root) {
  'use strict';
  var Core = root.Core || (typeof require !== 'undefined' ? require('./core.js') : null);

  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function T(fr, en) { return { fr: fr, en: en }; }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ───────── difficultés ───────── */
  var DIFF = [
    { n: 5, river: .6, wit: 3, faulty: 0, extra: 1, tol: { ok: 12, near: 20 }, tokens: { ask: 2, scout: 2 }, minD: 20, check: 88 },
    { n: 7, river: 1, wit: 4, faulty: 1, extra: 2, tol: { ok: 10, near: 18 }, tokens: { ask: 3, scout: 2 }, minD: 17, check: 86 },
    { n: 9, river: 1, wit: 5, faulty: 2, extra: 2, tol: { ok: 9, near: 16 }, tokens: { ask: 3, scout: 2 }, minD: 15, check: 84 }
  ];

  /* ───────── noms ───────── */
  var ROOTS = ['Brémont', 'Valcourt', 'Hautepierre', 'Mirebois', 'Fontclaire', 'Roncevaux', 'Aubelune', 'Grisemont', 'Clairval', 'Bellerive',
    'Montfaucon', 'Sombreval', 'Vertpré', 'Rochebrune', 'Lormel', 'Pradelle', 'Corbeval', 'Fraisnes', 'Brisemoulin', 'Ormeval',
    'Courtebrise', 'Lunel', 'Saintmorne', 'Vauclair', 'Hauterive', 'Chantemerle', 'Boisgris', 'Malpertuis', 'Beaulieu', 'Pierrefeu'];
  var SAINTS = ['Roch', 'Blaise', 'Agathe', 'Gilles', 'Odile', 'Mathurin', 'Colombe', 'Fiacre'];
  /* g : m / f / l (élidé) / p (pluriel) ; fr : nom avec article ; en : nom anglais ; {R} = racine, {S} = saint */
  var TYPES = {
    village: { g: '', fr: '{R}', en: '{R}' },
    ferme: { g: 'f', fr: 'la Ferme de {R}', en: '{R} Farm' },
    auberge: { g: 'l', fr: 'l’Auberge de {R}', en: '{R} Inn' },
    chapelle: { g: 'f', fr: 'la Chapelle Saint-{S}', en: 'St {S}’s Chapel' },
    abbaye: { g: 'l', fr: 'l’Abbaye de {R}', en: '{R} Abbey' },
    tannerie: { g: 'f', fr: 'la Tannerie de {R}', en: '{R} Tannery' },
    tour: { g: 'f', fr: 'la Tour de {R}', en: '{R} Tower' },
    fort: { g: 'm', fr: 'le Fort de {R}', en: 'Fort {R}' },
    mine: { g: 'f', fr: 'la Mine de {R}', en: '{R} Mine' },
    ruines: { g: 'p', fr: 'les Ruines de {R}', en: 'the {R} Ruins' },
    chene: { g: 'm', fr: 'le Vieux Chêne', en: 'the Old Oak' },
    cabane_bucheron: { g: 'f', fr: 'la Cabane du Bûcheron', en: 'the Woodcutter’s Hut' },
    mare: { g: 'f', fr: 'la Mare aux Fées', en: 'Fairy Pond' },
    source: { g: 'f', fr: 'la Source de {R}', en: '{R} Spring' },
    carriere: { g: 'f', fr: 'la Carrière de {R}', en: '{R} Quarry' },
    pierres: { g: 'p', fr: 'les Pierres Levées', en: 'the Standing Stones' },
    croisee: { g: 'f', fr: 'la Croisée des Chemins', en: 'the Crossroads' },
    lac: { g: 'm', fr: 'le Lac de {R}', en: 'Lake {R}' },
    colline: { g: 'f', fr: 'la Colline de {R}', en: '{R} Hill' },
    moulin: { g: 'm', fr: 'le Moulin de {R}', en: '{R} Mill', river: 1 },
    pont: { g: 'm', fr: 'le Pont de {R}', en: '{R} Bridge', river: 1 },
    gue: { g: 'm', fr: 'le Gué de {R}', en: '{R} Ford', river: 1 },
    pont_casse: { g: 'm', fr: 'le Pont Cassé', en: 'the Broken Bridge', river: 1 }
  };
  var LAND = ['village', 'village', 'ferme', 'auberge', 'chapelle', 'abbaye', 'tannerie', 'tour', 'fort', 'mine', 'ruines', 'chene', 'cabane_bucheron', 'mare', 'source', 'carriere', 'pierres', 'croisee', 'lac', 'colline'];
  var RIVERT = ['moulin', 'pont', 'gue', 'pont_casse', 'moulin'];
  var RIVERS = [T('la Rivière Claire', 'the Clear River'), T('la Rivière Grise', 'the Grey River'), T('la Rivière Lente', 'the Slow River'), T('la Rivière aux Saules', 'the Willow River'), T('la Rivière Noire', 'the Black River'), T('la Rivière des Loutres', 'the Otter River')];

  /* formes d'un nom : sujet (« le Moulin de X »), « de » (« du Moulin de X ») — en anglais, le nom tel quel */
  function forms(nm, g) {
    var fr = nm.fr, de;
    if (g === 'm') de = 'du ' + fr.slice(3);
    else if (g === 'p') de = 'des ' + fr.slice(4);
    else if (g === 'f' || g === 'l') de = 'de ' + fr;
    else de = (/^[AEIOUÉÈÂÎÔH]/.test(fr) ? 'd’' : 'de ') + fr;
    return { fr: fr, de: de, en: nm.en, pl: g === 'p' };
  }
  function riverForms(nm) { return { fr: nm.fr, de: 'de ' + nm.fr, en: nm.en }; }

  /* ───────── textes des indices ───────── */
  var CAPFR = { N: 'au nord', NE: 'au nord-est', E: 'à l’est', SE: 'au sud-est', S: 'au sud', SW: 'au sud-ouest', W: 'à l’ouest', NW: 'au nord-ouest' };
  var CAPFR_DE = { N: 'au nord', NE: 'au nord-est', E: 'à l’est', SE: 'au sud-est', S: 'au sud', SW: 'au sud-ouest', W: 'à l’ouest', NW: 'au nord-ouest' };
  var CAPEN = { N: 'north', NE: 'northeast', E: 'east', SE: 'southeast', S: 'south', SW: 'southwest', W: 'west', NW: 'northwest' };
  var BANKFR = { N: 'nord', NE: 'nord-est', E: 'est', SE: 'sud-est', S: 'sud', SW: 'sud-ouest', W: 'ouest', NW: 'nord-ouest' };
  var FROMFR = { N: 'du nord', NE: 'du nord-est', E: 'de l’est', SE: 'du sud-est', S: 'du sud', SW: 'du sud-ouest', W: 'de l’ouest', NW: 'du nord-ouest' };
  var TOFR = { N: 'vers le nord', NE: 'vers le nord-est', E: 'vers l’est', SE: 'vers le sud-est', S: 'vers le sud', SW: 'vers le sud-ouest', W: 'vers l’ouest', NW: 'vers le nord-ouest' };
  var INFR = { N: 'dans le nord', NE: 'dans le nord-est', E: 'dans l’est', SE: 'dans le sud-est', S: 'dans le sud', SW: 'dans le sud-ouest', W: 'dans l’ouest', NW: 'dans le nord-ouest' };
  var OPP = { N: 'S', NE: 'SW', E: 'W', SE: 'NW', S: 'N', SW: 'NE', W: 'E', NW: 'SE' };
  function daysFr(j) {
    var w = Math.floor(j), f = j - w, s;
    var u = ['', 'une', 'deux', 'trois', 'quatre'][w] || String(w);
    if (w === 0) s = f === .5 ? 'une demi-journée' : (f === .25 ? 'un quart de journée' : 'trois quarts de journée');
    else s = u + (w === 1 ? ' journée' : ' journées') + (f === .5 ? ' et demie' : (f === .25 ? ' et quart' : (f === .75 ? ' trois quarts' : '')));
    return s;
  }
  function daysEn(j) {
    var w = Math.floor(j), f = j - w;
    var u = ['', 'a', 'two', 'three', 'four'][w] || String(w);
    if (w === 0) return f === .5 ? 'half a day' : (f === .25 ? 'a quarter of a day' : 'three quarters of a day');
    return u + (f === .5 ? ' and a half' : (f === .25 ? ' and a quarter' : (f === .75 ? ' and three quarters' : ''))) + (w === 1 ? ' day' : ' days');
  }
  function est(a) { return a.pl ? 'sont' : 'est'; }
  function isEn(a) { return a.pl ? 'are' : 'is'; }

  function textOf(st, P, R) {
    var a = st.a != null ? P[st.a] : null, b = st.b != null ? P[st.b] : null, fr, en;
    if (st.k === 'rel') {
      var j = st.j != null ? (st.approx ? 'environ ' : '') + daysFr(st.j) : null, je = st.j != null ? (st.approx ? 'about ' : '') + daysEn(st.j) : null;
      if (st.near) { fr = cap1(a.fr) + ' ' + est(a) + ' tout près ' + b.de + '.'; en = cap1(a.en) + ' ' + isEn(a) + ' very close to ' + b.en + '.'; }
      else if (st.cap && j) {
        fr = cap1(a.fr) + ' ' + est(a) + ' ' + CAPFR_DE[st.cap] + ' ' + b.de + ', à ' + (st.jmin ? 'plus d’' : '') + j + '.';
        en = cap1(a.en) + ' ' + isEn(a) + ' ' + CAPEN[st.cap] + ' of ' + b.en + ', ' + (st.jmin ? 'more than ' : '') + je + ' away.';
      } else if (st.cap) { fr = cap1(a.fr) + ' ' + est(a) + ' ' + CAPFR_DE[st.cap] + ' ' + b.de + '.'; en = cap1(a.en) + ' ' + isEn(a) + ' ' + CAPEN[st.cap] + ' of ' + b.en + '.'; }
      else { fr = cap1(a.fr) + ' ' + est(a) + ' à ' + j + ' ' + b.de + '.'; en = cap1(a.en) + ' ' + isEn(a) + ' ' + je + ' from ' + b.en + '.'; }
    } else if (st.k === 'between') {
      var c = P[st.c];
      fr = 'Sur la route ' + b.de.replace(/^de /, 'de ') + ' à ' + c.fr.replace(/^le /, 'au ').replace(/^les /, 'aux ') + ', on passe par ' + a.fr + '.';
      en = 'On the road from ' + b.en + ' to ' + c.en + ', you go through ' + a.en + '.';
    } else if (st.k === 'cross') {
      fr = cap1(a.fr) + ' ' + est(a) + ' au bord ' + R.de.replace(/^de la /, 'de la ') + '.'; en = cap1(a.en) + ' ' + isEn(a) + ' right on ' + R.en + '.';
    } else if (st.k === 'side') {
      fr = cap1(a.fr) + ' ' + est(a) + ' sur la rive ' + BANKFR[st.cap] + ' ' + R.de + '.'; en = cap1(a.en) + ' ' + isEn(a) + ' on the ' + CAPEN[st.cap] + ' bank of ' + R.en + '.';
    } else if (st.k === 'opp') {
      fr = cap1(a.fr) + ' et ' + b.fr + ' sont de part et d’autre ' + R.de + '.'; en = cap1(a.en) + ' and ' + b.en + ' are on opposite sides of ' + R.en + '.';
    } else if (st.k === 'order') {
      var nm = st.list.map(function (id) { return P[id]; });
      fr = (st.axis === 'E' ? 'D’ouest en est' : 'Du sud au nord') + ', on trouve ' + nm[0].fr + ', puis ' + nm[1].fr + ', puis ' + nm[2].fr + '.';
      en = (st.axis === 'E' ? 'From west to east' : 'From south to north') + ', you find ' + nm[0].en + ', then ' + nm[1].en + ', then ' + nm[2].en + '.';
    }
    return T(fr, en);
  }

  /* ───────── témoins ───────── */
  var WIT = [
    ['odo', '👨‍🌾', 'Odo', 'Meunier', 'Miller'], ['bartolo', '🧔', 'Bartolo', 'Marchand', 'Merchant'], ['pip', '🧒', 'Pip', 'Enfant', 'Child'],
    ['gaspard', '🎣', 'Gaspard', 'Pêcheur', 'Fisherman'], ['rufus', '💂', 'Rufus', 'Soldat', 'Soldier'], ['hermance', '👩‍🦳', 'Hermance', 'Vieille sage', 'Old sage'],
    ['yann', '⚓', 'Yann', 'Marin', 'Sailor'], ['lise', '👁', 'Lise', 'Guetteuse', 'Lookout'], ['marcos', '🎩', 'Marcos', 'Contrebandier', 'Smuggler'],
    ['brigitte', '🍺', 'Brigitte', 'Aubergiste', 'Innkeeper'], ['tom', '📐', 'Tom', 'Géomètre', 'Surveyor'], ['gil', '🏹', 'Gil', 'Chasseur', 'Hunter'],
    ['hugo', '🪓', 'Hugo', 'Bûcheron', 'Woodcutter'], ['odile', '👵', 'Odile', 'Voisine', 'Neighbour'], ['morgane', '🔮', 'Morgane', 'Herboriste', 'Herbalist']
  ];
  var TRAIT_OK = [T('Parle peu, mais juste.', 'Says little, but says it right.'), T('Connaît le pays par cœur.', 'Knows the land by heart.'), T('A sillonné chaque chemin.', 'Has walked every path.'), T('Précise, presque trop.', 'Precise, almost too much.')];
  var TRAIT_DOUBT = [T('Raconte volontiers… parfois trop.', 'Loves to talk… sometimes too much.'), T('Sa mémoire flanche, dit-on.', 'Their memory slips, they say.'), T('Pressé, répond sans réfléchir.', 'In a hurry, answers without thinking.')];
  var WHY = [
    T('{n} a confondu sa gauche et sa droite : sa phrase décrivait la carte à l’envers.', '{n} mixed up left and right: the statement described the map backwards.'),
    T('{n} parlait d’un autre chemin, plus ancien. Sa mémoire a mélangé deux lieux.', '{n} was thinking of an older path. Their memory mixed up two places.'),
    T('{n} n’y est jamais allé : il répétait une rumeur de marché.', '{n} had never been there: it was just market gossip.')
  ];
  var KING = [
    T('« Une contrée que nul n’a encore relevée. Les témoins attendent. Rapportez-moi une carte juste. »', '"A region no one has charted yet. The witnesses are waiting. Bring me a true map."'),
    T('« Mes messagers se perdent dans ces terres. Écoutez les habitants, recoupez, et dessinez. »', '"My messengers keep getting lost in these lands. Listen to the locals, cross-check, and draw."'),
    T('« Un seigneur me réclame cette contrée. Avant de la lui céder, je veux savoir ce qu’elle contient. »', '"A lord claims this region from me. Before I grant it, I want to know what it holds."'),
    T('« On raconte tout et son contraire sur ce pays. Démêlez le vrai du faux. »', '"People say all sorts of things about this land. Sort the true from the false."')
  ];
  var OUTRO = [T('Une contrée de plus dans l’atlas du royaume.', 'One more region in the kingdom’s atlas.'), T('Le roi range ta carte avec soin.', 'The king files your map with care.'), T('Les messagers ne se perdront plus.', 'The messengers will no longer get lost.')];
  var NOTE = [T('Deux voix d’accord valent mieux qu’une voix sûre d’elle.', 'Two voices that agree beat one confident voice.'), T('Pars toujours d’un lieu dont tu es certain.', 'Always start from a place you are sure of.'), T('Une distance seule ne place rien : il faut un cap.', 'A distance alone places nothing: you need a bearing.'), T('Méfie-toi de celui qui contredit tout le monde.', 'Beware of the one who contradicts everyone.')];
  var SCENES = ['moulins', 'riviere', 'paturage', 'chateau', 'ruines', 'falaise'];

  function capOf(deg) { /* cap le plus proche et écart */
    var best = null;
    for (var k in Core.CAPS) { var d = Core.angDiff(deg, Core.CAPS[k]); if (!best || d < best.d) best = { k: k, d: d }; }
    return best;
  }

  function make(seed, diff) {
    var D = DIFF[diff], R = rng(seed), i, j;
    function pick(a) { return a[Math.floor(R() * a.length)]; }
    function shuffle(a) { for (var k = a.length - 1; k > 0; k--) { var m = Math.floor(R() * (k + 1)), x = a[k]; a[k] = a[m]; a[m] = x; } return a; }
    var scale = 20;

    /* rivière : d'un bord à l'autre, 5 points */
    var hasRiver = R() < D.river, river = null;
    if (hasRiver) {
      var vert = R() < .5, s0 = 20 + R() * 60, s1 = 20 + R() * 60;
      river = [];
      for (i = 0; i < 5; i++) {
        var u = i / 4, w = s0 + (s1 - s0) * u + (i && i < 4 ? (R() - .5) * 26 : 0);
        w = Math.max(14, Math.min(86, w));
        var along = -2 + u * 104;
        river.push(vert ? [w, 102 - along] : [along, w]);
      }
      if (R() < .5) river.reverse();
    }
    var rpoly = river ? Core.toPts(river) : null;

    /* lieux : 2 sur la rivière (moyen et plus : 2, facile : 1-2), le reste à terre, loin de l'eau */
    var places = [], used = {}, roots = shuffle(ROOTS.slice()), ri = 0, saints = shuffle(SAINTS.slice());
    function okPos(x, y, minD) { for (var k = 0; k < places.length; k++) if (Math.hypot(places[k].x - x, places[k].y - y) < minD) return false; return true; }
    function mkName(type) {
      var tp = TYPES[type], fr = tp.fr, en = tp.en;
      if (/\{R\}/.test(fr + en)) { var r = roots[ri++ % roots.length]; fr = fr.split('de {R}').join(/^[AEIOUÉÈÂÎÔ]/.test(r) ? 'd’' + r : 'de ' + r).split('{R}').join(r); en = en.split('{R}').join(r); }
      if (/\{S\}/.test(fr + en)) { var sn = saints.pop() || 'Roch'; fr = fr.split('{S}').join(sn); en = en.split('{S}').join(sn); }
      return T(fr, en);
    }
    var nOnRiver = river ? (diff === 0 ? 1 + (R() < .5 ? 1 : 0) : 2) : 0;
    var rtypes = shuffle(RIVERT.slice()), seen = {};
    for (i = 0; i < nOnRiver; i++) {
      for (var tries = 0; tries < 50; tries++) {
        var seg = 1 + Math.floor(R() * 2), tt = .2 + R() * .6, A = rpoly[seg], B = rpoly[seg + 1];
        var x = A.x + (B.x - A.x) * tt, y = A.y + (B.y - A.y) * tt;
        if (x < 10 || x > 90 || y < 10 || y > 90 || !okPos(x, y, D.minD)) continue;
        var ty = rtypes.filter(function (q) { return !seen[q]; })[0] || 'moulin'; seen[ty] = 1;
        places.push({ x: Math.round(x), y: Math.round(y), type: ty, onRiver: true }); break;
      }
    }
    var lt = shuffle(LAND.slice());
    for (var guard = 0; places.length < D.n && guard < 4000; guard++) {
      var px = 10 + R() * 80, py = 10 + R() * 80;
      if (!okPos(px, py, D.minD)) continue;
      if (rpoly && Core.polyClosest({ x: px, y: py }, rpoly).d < 9) continue;
      var tp2 = lt.filter(function (q) { return !seen[q] || q === 'village'; })[0] || 'village';
      seen[tp2] = 1; lt.splice(lt.indexOf(tp2), 1);
      places.push({ x: Math.round(px), y: Math.round(py), type: tp2 });
    }
    if (places.length < 4) return make(seed + 7919, diff);
    places.forEach(function (p, k) { p.id = 'p' + k; p.name = mkName(p.type); p.f = forms(p.name, TYPES[p.type].g); });
    var P = {}; places.forEach(function (p) { P[p.id] = p.f; });
    var rName = river ? pick(RIVERS) : null, RF = river ? riverForms(rName) : null;
    function pos(id) { var p = places[+id.slice(1)]; return { x: p.x, y: p.y }; }

    /* ───── candidats d'indices vrais ───── */
    function relFull(a, b, approx) {
      var A = pos(a), B = pos(b), d = Core.dist(A, B) / scale, c = capOf(Core.bearing(B, A));
      if (c.d > 18) return null;                        /* cap trop ambigu */
      var q = approx ? .5 : .25, jj = Math.round(d / q) * q;
      if (jj < .5 || Math.abs(d - jj) > jj * .15) return null;
      return { k: 'rel', a: a, b: b, cap: c.k, j: jj, approx: approx || undefined };
    }
    function relCap(a, b) { var c = capOf(Core.bearing(pos(b), pos(a))); return c.d > 15 ? null : { k: 'rel', a: a, b: b, cap: c.k }; }
    function relDist(a, b) { var d = Core.dist(pos(a), pos(b)) / scale, jj = Math.round(d * 4) / 4; return jj < .75 || Math.abs(d - jj) > jj * .12 ? null : { k: 'rel', a: a, b: b, j: jj }; }
    function between(a, b, c) { var cl = Core.polyClosest(pos(a), [pos(b), pos(c)]); return cl.d < 4 && cl.t > .25 && cl.t < .75 ? { k: 'between', a: a, b: b, c: c } : null; }
    function side(a) {
      if (!rpoly) return null; var P0 = pos(a), q = Core.polyClosest(P0, rpoly); if (q.d < 10) return null;
      var c = capOf(Core.bearing(q, P0)); return c.d > 30 ? null : { k: 'side', a: a, path: 'riviere', cap: c.k };
    }
    function order(ids, axis) {
      var u = axis === 'E' ? function (p) { return p.x; } : function (p) { return p.y; };
      var s = ids.slice().sort(function (m, n) { return u(pos(m)) - u(pos(n)); });
      if (u(pos(s[1])) - u(pos(s[0])) < 10 || u(pos(s[2])) - u(pos(s[1])) < 10) return null;
      return { k: 'order', axis: axis, list: s };
    }
    function holds(st) {
      var ctx = { pos: function (id) { return pos(id); }, path: function () { return rpoly; }, scale: scale, witness: {} };
      return Core.evalStatement(st, ctx).status === 'ok';
    }

    /* ───── chaîne : chaque lieu est relié à 2 lieux déjà décrits ───── */
    var ids = places.map(function (p) { return p.id; }), order0 = [ids[0]], rest = ids.slice(1), out = [];
    while (rest.length) {
      /* lieu suivant : le plus proche du groupe déjà décrit */
      var bestK = 0, bestD = 1e9;
      rest.forEach(function (id, k) { order0.forEach(function (o) { var dd = Core.dist(pos(id), pos(o)); if (dd < bestD) { bestD = dd; bestK = k; } }); });
      var nx = rest.splice(bestK, 1)[0];
      var anchors = order0.slice().sort(function (m, n) { return Core.dist(pos(nx), pos(m)) - Core.dist(pos(nx), pos(n)); });
      var got = 0, want = Math.min(anchors.length, diff === 1 ? 3 : 2);
      for (j = 0; j < anchors.length && got < want; j++) {
        var st = got === 0 ? (relFull(nx, anchors[j]) || relFull(nx, anchors[j], true) || relFull(anchors[j], nx)) : (got === 1 ? (relDist(nx, anchors[j]) || relFull(nx, anchors[j], true) || relCap(nx, anchors[j])) : (relCap(nx, anchors[j]) || relFull(nx, anchors[j], true) || relDist(nx, anchors[j])));
        if (st && holds(st)) { out.push(st); got++; }
      }
      order0.push(nx);
    }
    /* rivière : chaque lieu sur l'eau, chaque lieu à terre proche d'une rive */
    var riverSt = [];
    if (rpoly) {
      places.forEach(function (p) {
        if (p.onRiver) riverSt.push({ k: 'cross', a: p.id, path: 'riviere' });
        else { var sd = side(p.id); if (sd && holds(sd)) riverSt.push(sd); }
      });
      var land = places.filter(function (p) { return !p.onRiver; });
      for (i = 0; i < land.length; i++) for (j = i + 1; j < land.length; j++) {
        if (Core.sideSign(pos(land[i].id), rpoly) !== Core.sideSign(pos(land[j].id), rpoly) && R() < .15) riverSt.push({ k: 'opp', a: land[i].id, b: land[j].id, path: 'riviere' });
      }
    }
    /* compléments : entre-deux, ordre, caps croisés */
    var extra = [];
    for (i = 0; i < ids.length; i++) for (j = 0; j < ids.length; j++) for (var k2 = j + 1; k2 < ids.length; k2++) {
      if (i === j || i === k2) continue; var bt = between(ids[i], ids[j], ids[k2]); if (bt) extra.push(bt);
    }
    for (var t3 = 0; t3 < 6; t3++) { var tri = shuffle(ids.slice()).slice(0, 3), od = order(tri, R() < .5 ? 'E' : 'N'); if (od) extra.push(od); }
    for (t3 = 0; t3 < 80; t3++) { var a2 = pick(ids), b2 = pick(ids); if (a2 === b2) continue; var rc = relFull(a2, b2, R() < .5); if (rc) extra.push(rc); }
    var pairKey = function (st) { return st.k === 'rel' ? 'rel:' + [st.a, st.b].sort().join('-') : (st.k === 'order' ? 'order:' + st.list.join('-') : st.k + ':' + [st.a, st.b, st.c].join('-')); };
    var usedKey = {}; out.forEach(function (st) { usedKey[pairKey(st)] = 1; });
    extra = shuffle(extra.filter(function (st) { if (!holds(st) || usedKey[pairKey(st)]) return false; usedKey[pairKey(st)] = 1; return true; }));
    var nExtra = D.extra;
    var honest = out.concat(riverSt.filter(function (s) { return s.k === 'cross'; }), riverSt.filter(function (s) { return s.k === 'side'; }).slice(0, 2 + diff), riverSt.filter(function (s) { return s.k === 'opp'; }).slice(0, 1), extra.slice(0, nExtra));
    var spare = extra.slice(nExtra);

    /* ───── erreurs : un cap retourné ou une distance doublée, contredits par la chaîne ───── */
    var wrongs = [];
    for (i = 0; i < D.faulty; i++) {
      var base = pick(out.filter(function (s) { return s.cap && s.j; })) || pick(out);
      var wr = JSON.parse(JSON.stringify(base));
      if (wr.cap && R() < .7) wr.cap = OPP[wr.cap]; else if (wr.j) { wr.j = wr.j >= 1.5 ? Math.round(wr.j * .5 * 4) / 4 : wr.j * 2; delete wr.approx; } else wr.cap = OPP[wr.cap];
      wr.wrong = true;
      if (!holds(wr)) wrongs.push({ st: wr, fix: base });
    }

    /* ───── répartition entre témoins ───── */
    var who = shuffle(WIT.slice()).slice(0, D.wit + Math.min(wrongs.length, 1) - (wrongs.length ? 1 : 0) + (diff === 2 ? 1 : 0));
    who = who.slice(0, Math.max(D.wit, wrongs.length + 2));
    var W = who.map(function (w) { return { id: w[0], emoji: w[1], name: T(w[2], w[2]), job: T(w[3], w[4]), statements: [], trait: pick(TRAIT_OK) }; });
    honest = shuffle(honest);
    honest.forEach(function (st, k) { W[k % W.length].statements.push(st); });
    var faulty = [];
    wrongs.forEach(function (wq, k) {
      var w = W[W.length - 1 - k], bi = w.statements.indexOf(wq.fix);
      if (bi >= 0) { w.statements.splice(bi, 1); W[0].statements.push(wq.fix); }   /* un fautif ne se contredit pas lui-même */
      w.statements.push(wq.st); w.trait = pick(TRAIT_DOUBT);
      w.why = (function (o) { return T(o.fr.split('{n}').join(w.name.fr), o.en.split('{n}').join(w.name.en)); })(pick(WHY));
      faulty.push(w.id);
      w.ask = { st: JSON.parse(JSON.stringify(wq.fix)), reply: null, fixFor: true };
    });
    /* jeton Question : une précision exacte (distance) sur un lieu dont le témoin parle déjà */
    W.forEach(function (w) {
      if (w.ask) { var fs = w.ask.st; fs.exact = true; delete fs.approx; w.ask = { st: fs, reply: T('Je me suis peut-être trompé… Non, attends : ' + textOf(fs, P, RF).fr.replace(/^./, function (c) { return c.toLowerCase(); }), 'I may have been wrong… No, wait: ' + textOf(fs, P, RF).en.replace(/^./, function (c) { return c.toLowerCase(); })) }; return; }
      var mine = w.statements.filter(function (s) { return s.k === 'rel'; })[0];
      var src = mine ? { a: mine.a, b: mine.b } : { a: pick(ids), b: pick(ids) };
      if (src.a === src.b) src.b = ids[(+src.a.slice(1) + 1) % ids.length];
      var d = Core.dist(pos(src.a), pos(src.b)) / scale, jj = Math.max(.25, Math.round(d * 4) / 4);
      var ex = { k: 'rel', a: src.a, b: src.b, j: jj, exact: true, tolRel: .2 };
      if (!holds(ex)) ex = relFull(src.a, src.b) || ex;
      w.ask = { st: ex, reply: T('Pour être précis : ' + textOf(ex, P, RF).fr.replace(/^./, function (c) { return c.toLowerCase(); }), 'To be precise: ' + textOf(ex, P, RF).en.replace(/^./, function (c) { return c.toLowerCase(); })) };
    });
    W.forEach(function (w) {
      w.statements.forEach(function (st) { st.text = textOf(st, P, RF); });
      w.ask.st.text = textOf(w.ask.st, P, RF);
    });
    W = W.filter(function (w) { return w.statements.length; });
    var scouts = spare.concat(out).slice(0, D.tokens.scout).map(function (st) { var c2 = JSON.parse(JSON.stringify(st)); c2.text = textOf(c2, P, RF); return c2; });

    /* ───── décor ───── */
    var terrain = [], KINDS = ['forest', 'forest', 'field', 'hill', 'mountain', 'marsh'];
    for (i = 0; i < 40 && terrain.length < 11; i++) {
      var kd = pick(KINDS), edge = kd === 'mountain', cx = edge ? (R() < .5 ? R() * 12 : 88 + R() * 12) : 5 + R() * 90, cy = edge ? R() * 100 : 5 + R() * 90;
      if (edge && R() < .5) { var tmp = cx; cx = cy; cy = tmp; }
      if (!okPos(cx, cy, 11)) continue;
      if (rpoly && Core.polyClosest({ x: cx, y: cy }, rpoly).d < 8) continue;
      terrain.push({ k: kd, c: [Math.round(cx), Math.round(cy)], r: [Math.round(6 + R() * 10), Math.round(5 + R() * 7)], rot: Math.round((R() - .5) * 60) });
    }

    /* conseil du roi : le cours de la rivière, ou la position d'un premier lieu */
    var hint;
    if (river) {
      var a0 = river[0], a1 = river[river.length - 1];
      var from = capOf(Core.bearing({ x: 50, y: 50 }, { x: a0[0], y: a0[1] })).k, to = capOf(Core.bearing({ x: 50, y: 50 }, { x: a1[0], y: a1[1] })).k;
      var onr = places.filter(function (p) { return p.onRiver; }).sort(function (p, q) { return Core.dist(p, { x: a0[0], y: a0[1] }) - Core.dist(q, { x: a0[0], y: a0[1] }); });
      hint = T(cap1(RF.fr) + ' descend ' + FROMFR[from] + (onr.length ? ', passe par ' + onr.map(function (p) { return p.f.fr; }).join(' puis ') : '') + ' et file ' + TOFR[to] + '.',
        cap1(RF.en) + ' flows down from the ' + CAPEN[from] + (onr.length ? ', past ' + onr.map(function (p) { return p.f.en; }).join(' then ') : '') + ' and runs off to the ' + CAPEN[to] + '.');
    } else {
      var c0 = places[0], q0 = capOf(Core.bearing({ x: 50, y: 50 }, c0)).k, far = Core.dist(c0, { x: 50, y: 50 }) > 15;
      hint = far ? T(cap1(c0.f.fr) + ' ' + est(c0.f) + ' ' + INFR[q0] + ' de la contrée.', cap1(c0.f.en) + ' ' + isEn(c0.f) + ' in the ' + CAPEN[q0] + ' of the region.')
        : T(cap1(c0.f.fr) + ' ' + est(c0.f) + ' au cœur de la contrée.', cap1(c0.f.en) + ' ' + isEn(c0.f) + ' at the heart of the region.');
    }
    var tr = roots[ri++ % roots.length];
    var L = {
      id: 'g' + diff + '-' + seed, gen: { seed: seed, diff: diff }, scene: pick(SCENES),
      title: pick([T('Les Terres de ' + tr, 'The Lands of ' + tr), T('La Marche de ' + tr, 'The March of ' + tr), T('Le Pays de ' + tr, 'The Country of ' + tr), T('Le Val de ' + tr, 'The Vale of ' + tr)]),
      scale: scale, tol: D.tol, tokens: { ask: D.tokens.ask, scout: D.tokens.scout },
      king: pick(KING), hint: hint, terrain: terrain,
      places: places.map(function (p) { return { id: p.id, type: p.type, name: p.name, truth: [p.x, p.y] }; }),
      paths: river ? [{ id: 'riviere', type: 'river', name: T(cap1(rName.fr), cap1(rName.en)), truth: river.map(function (q) { return [Math.round(q[0]), Math.round(q[1])]; }) }] : [],
      witnesses: W, faulty: faulty, scouts: scouts, outro: pick(OUTRO), note: pick(NOTE)
    };
    /* contrôle au solveur : si une carte qui respecte tous les indices vrais peut encore être loin de la vérité,
       on ajoute un témoignage de plus (pris dans la réserve) et on recommence */
    var reserve = spare.filter(function (st) { return honest.indexOf(st) < 0; });
    for (var round = 0; round < 14; round++) {
      var wr = worst(L, R, 10, true); if (wr.score >= D.check) break;
      var ri2 = -1;
      for (var q2 = 0; q2 < reserve.length; q2++) { var nd2 = Core.needs(reserve[q2]).places; if (nd2.indexOf(wr.bad) >= 0) { ri2 = q2; break; } }
      if (ri2 < 0) { var cand = ids.filter(function (o) { return o !== wr.bad; }).map(function (o) { return relFull(wr.bad, o) || relFull(wr.bad, o, true) || relDist(wr.bad, o); }).filter(function (st) { return st && holds(st) && !usedKey[pairKey(st)]; });
        if (cand.length) { reserve.unshift(cand[0]); usedKey[pairKey(cand[0])] = 1; ri2 = 0; } }
      var add = ri2 >= 0 ? reserve.splice(ri2, 1)[0] : reserve.shift(); if (!add) break;
      var tgt = W.filter(function (w) { return faulty.indexOf(w.id) < 0; }).sort(function (m, n) { return m.statements.length - n.statements.length; })[0];
      add = JSON.parse(JSON.stringify(add)); add.text = textOf(add, P, RF); tgt.statements.push(add);
    }
    return L;
  }

  /* pire score (sur n essais) d'une carte qui satisfait tous les indices vrais — tracés supposés justes */
  function worst(L, R, n, detail) {
    var honest = [];
    L.witnesses.forEach(function (w) { w.statements.forEach(function (st) { if (!st.wrong) honest.push({ st: st, w: w }); }); });
    var paths = {}; L.paths.forEach(function (p) { paths[p.id] = Core.toPts(p.truth); });
    var drawn = {}; L.paths.forEach(function (p) { drawn[p.id] = paths[p.id]; });
    var lo = 100, bad = null;
    for (var r = 0; r < n; r++) {
      var pos = {}; L.places.forEach(function (p) { pos[p.id] = { x: R() * 100, y: R() * 100 }; });
      var ctx = { pos: function (id) { return pos[id] || null; }, path: function (id) { return paths[id]; }, scale: L.scale, witness: {} };
      var cost = function () { var c = 0; for (var k = 0; k < honest.length; k++) { ctx.witness = honest[k].w; c += Core.evalStatement(honest[k].st, ctx).cost; } return c; };
      var cc = cost();
      for (var it = 0; it < 3000 && cc > 1e-9; it++) {
        var p = L.places[Math.floor(R() * L.places.length)], old = pos[p.id], sg = 18 * (1 - it / 3000) + .5;
        pos[p.id] = { x: old.x + (R() - .5) * 2 * sg, y: old.y + (R() - .5) * 2 * sg };
        var n2 = cost(); if (n2 <= cc) cc = n2; else pos[p.id] = old;
      }
      if (cc > 1e-9) continue;
      var sc = Core.score(L, pos, drawn);
      if (sc.score < lo) { lo = sc.score; var mx = -1; sc.items.forEach(function (it) { if (it.kind === 'place' && it.err > mx) { mx = it.err; bad = it.id; } }); }
    }
    return detail ? { score: lo, bad: bad } : lo;
  }

  /* graine du jour (même contrée pour tout le monde ce jour-là) */
  function dailySeed(date) { var d = date || new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function dailyDiff(seed) { var dd = new Date(Math.floor(seed / 10000), Math.floor(seed / 100) % 100 - 1, seed % 100).getDay(); return dd === 0 || dd === 6 ? 2 : (dd === 1 || dd === 2 ? 0 : 1); }

  var Gen = { make: make, worst: worst, dailySeed: dailySeed, dailyDiff: dailyDiff, DIFF: DIFF, rng: rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = Gen;
  else root.Gen = Gen;
})(typeof window !== 'undefined' ? window : globalThis);
