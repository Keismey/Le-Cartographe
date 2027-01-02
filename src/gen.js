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
  function T(fr, en, es, de, pt) { var o = { fr: fr, en: en }; if (es != null) { o.es = es; o.de = de; o.pt = pt; } return o; }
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
    village: { g: '', fr: '{R}', en: '{R}', es: '{R}', pt: '{R}', de: ['{R}', '{R}'] },
    ferme: { g: 'f', fr: 'la Ferme de {R}', en: '{R} Farm', es: 'la Granja de {R}', pt: 'a Fazenda de {R}', de: ['der Hof von {R}', 'dem Hof von {R}'] },
    auberge: { g: 'l', fr: 'l’Auberge de {R}', en: '{R} Inn', es: 'la Posada de {R}', pt: 'a Estalagem de {R}', de: ['das Gasthaus von {R}', 'dem Gasthaus von {R}'] },
    chapelle: { g: 'f', fr: 'la Chapelle Saint-{S}', en: 'St {S}’s Chapel', es: 'la Capilla de {SS} {S}', pt: 'a Capela de {SS} {S}', de: ['die Kapelle Sankt {S}', 'der Kapelle Sankt {S}'] },
    abbaye: { g: 'l', fr: 'l’Abbaye de {R}', en: '{R} Abbey', es: 'la Abadía de {R}', pt: 'a Abadia de {R}', de: ['die Abtei von {R}', 'der Abtei von {R}'] },
    tannerie: { g: 'f', fr: 'la Tannerie de {R}', en: '{R} Tannery', es: 'la Curtiduría de {R}', pt: 'o Curtume de {R}', de: ['die Gerberei von {R}', 'der Gerberei von {R}'] },
    tour: { g: 'f', fr: 'la Tour de {R}', en: '{R} Tower', es: 'la Torre de {R}', pt: 'a Torre de {R}', de: ['der Turm von {R}', 'dem Turm von {R}'] },
    fort: { g: 'm', fr: 'le Fort de {R}', en: 'Fort {R}', es: 'el Fuerte de {R}', pt: 'o Forte de {R}', de: ['das Fort von {R}', 'dem Fort von {R}'] },
    mine: { g: 'f', fr: 'la Mine de {R}', en: '{R} Mine', es: 'la Mina de {R}', pt: 'a Mina de {R}', de: ['die Mine von {R}', 'der Mine von {R}'] },
    ruines: { g: 'p', fr: 'les Ruines de {R}', en: 'the {R} Ruins', es: 'las Ruinas de {R}', pt: 'as Ruínas de {R}', de: ['die Ruinen von {R}', 'den Ruinen von {R}'] },
    chene: { g: 'm', fr: 'le Vieux Chêne', en: 'the Old Oak', es: 'el Viejo Roble', pt: 'o Velho Carvalho', de: ['die Alte Eiche', 'der Alten Eiche'] },
    cabane_bucheron: { g: 'f', fr: 'la Cabane du Bûcheron', en: 'the Woodcutter’s Hut', es: 'la Cabaña del Leñador', pt: 'a Cabana do Lenhador', de: ['die Holzfällerhütte', 'der Holzfällerhütte'] },
    mare: { g: 'f', fr: 'la Mare aux Fées', en: 'Fairy Pond', es: 'la Charca de las Hadas', pt: 'a Lagoa das Fadas', de: ['der Feenteich', 'dem Feenteich'] },
    source: { g: 'f', fr: 'la Source de {R}', en: '{R} Spring', es: 'el Manantial de {R}', pt: 'a Nascente de {R}', de: ['die Quelle von {R}', 'der Quelle von {R}'] },
    carriere: { g: 'f', fr: 'la Carrière de {R}', en: '{R} Quarry', es: 'la Cantera de {R}', pt: 'a Pedreira de {R}', de: ['der Steinbruch von {R}', 'dem Steinbruch von {R}'] },
    pierres: { g: 'p', fr: 'les Pierres Levées', en: 'the Standing Stones', es: 'las Piedras Erguidas', pt: 'as Pedras Erguidas', de: ['die Menhire', 'den Menhiren'] },
    croisee: { g: 'f', fr: 'la Croisée des Chemins', en: 'the Crossroads', es: 'la Encrucijada', pt: 'a Encruzilhada', de: ['die Wegkreuzung', 'der Wegkreuzung'] },
    col: { g: 'm', fr: 'le Col de {R}', en: '{R} Pass', es: 'el Paso de {R}', pt: 'o Desfiladeiro de {R}', de: ['der Pass von {R}', 'dem Pass von {R}'] },
    prairie: { g: 'f', fr: 'la Steppe de {R}', en: 'the {R} Steppe', es: 'la Estepa de {R}', pt: 'a Estepe de {R}', de: ['die Steppe von {R}', 'der Steppe von {R}'] },
    lac: { g: 'm', fr: 'le Lac de {R}', en: 'Lake {R}', es: 'el Lago de {R}', pt: 'o Lago de {R}', de: ['der See von {R}', 'dem See von {R}'] },
    colline: { g: 'f', fr: 'la Colline de {R}', en: '{R} Hill', es: 'la Colina de {R}', pt: 'a Colina de {R}', de: ['der Hügel von {R}', 'dem Hügel von {R}'] },
    moulin: { g: 'm', fr: 'le Moulin de {R}', en: '{R} Mill', es: 'el Molino de {R}', pt: 'o Moinho de {R}', de: ['die Mühle von {R}', 'der Mühle von {R}'], river: 1 },
    pont: { g: 'm', fr: 'le Pont de {R}', en: '{R} Bridge', es: 'el Puente de {R}', pt: 'a Ponte de {R}', de: ['die Brücke von {R}', 'der Brücke von {R}'], river: 1 },
    gue: { g: 'm', fr: 'le Gué de {R}', en: '{R} Ford', es: 'el Vado de {R}', pt: 'o Vau de {R}', de: ['die Furt von {R}', 'der Furt von {R}'], river: 1 },
    pont_casse: { g: 'm', fr: 'le Pont Cassé', en: 'the Broken Bridge', es: 'el Puente Roto', pt: 'a Ponte Quebrada', de: ['die Brückenruine', 'der Brückenruine'], river: 1 }
  };
  var ROOTS2 = ['Karsa', 'Hadrek', 'Tal', 'Orkhan', 'Temür', 'Sarai', 'Altan', 'Borte', 'Khulan', 'Nomin', 'Tarsk', 'Uzgen', 'Merkit', 'Dzagan', 'Yesug', 'Batnor', 'Kerel', 'Samark', 'Tövar', 'Ulaan', 'Zhemir', 'Qaraz', 'Ilkhar', 'Sogd', 'Naiman'];
  var LAND2 = ['village', 'village', 'village', 'auberge', 'tour', 'fort', 'mine', 'ruines', 'source', 'carriere', 'pierres', 'croisee', 'lac', 'colline', 'col', 'prairie'];
  var RIVERT2 = ['pont', 'gue', 'pont_casse'];
  var LAND = ['village', 'village', 'ferme', 'auberge', 'chapelle', 'abbaye', 'tannerie', 'tour', 'fort', 'mine', 'ruines', 'chene', 'cabane_bucheron', 'mare', 'source', 'carriere', 'pierres', 'croisee', 'lac', 'colline'];
  var RIVERT = ['moulin', 'pont', 'gue', 'pont_casse', 'moulin'];
  var RIVERS = [T('la Rivière Claire', 'the Clear River', 'el Río Claro', 'der Klare Fluss', 'o Rio Claro'), T('la Rivière Grise', 'the Grey River', 'el Río Gris', 'der Graue Fluss', 'o Rio Cinzento'),
    T('la Rivière Lente', 'the Slow River', 'el Río Lento', 'der Träge Fluss', 'o Rio Lento'), T('la Rivière aux Saules', 'the Willow River', 'el Río de los Sauces', 'der Weidenfluss', 'o Rio dos Salgueiros'),
    T('la Rivière Noire', 'the Black River', 'el Río Negro', 'der Schwarze Fluss', 'o Rio Negro'), T('la Rivière des Loutres', 'the Otter River', 'el Río de las Nutrias', 'der Otterfluss', 'o Rio das Lontras')];
  /* allemand : datif et génitif des rivières */
  var RIVDE = { 'der Klare Fluss': ['dem Klaren Fluss', 'des Klaren Flusses'], 'der Graue Fluss': ['dem Grauen Fluss', 'des Grauen Flusses'], 'der Träge Fluss': ['dem Trägen Fluss', 'des Trägen Flusses'],
    'der Weidenfluss': ['dem Weidenfluss', 'des Weidenflusses'], 'der Schwarze Fluss': ['dem Schwarzen Fluss', 'des Schwarzen Flusses'], 'der Otterfluss': ['dem Otterfluss', 'des Otterflusses'] };
  var SAINTES = { Agathe: 1, Odile: 1, Colombe: 1 };

  /* formes d'un nom : sujet (« le Moulin de X »), « de » (« du Moulin de X ») — en anglais, le nom tel quel */
  function forms(nm, g) {
    var fr = nm.fr, de;
    if (g === 'm') de = 'du ' + fr.slice(3);
    else if (g === 'p') de = 'des ' + fr.slice(4);
    else if (g === 'f' || g === 'l') de = 'de ' + fr;
    else de = (/^[AEIOUÉÈÂÎÔH]/.test(fr) ? 'd’' : 'de ') + fr;
    return { fr: fr, de: de, en: nm.en, pl: g === 'p', es: nm.es, pt: nm.pt, gn: nm.de, gd: nm.gd };
  }
  function riverForms(nm) { return { fr: nm.fr, de: 'de ' + nm.fr, en: nm.en, es: nm.es, pt: nm.pt, gn: nm.de, gd: RIVDE[nm.de][0], gg: RIVDE[nm.de][1] }; }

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
  /* acte 2 : distances en lieues, par demi-lieue */
  var NB = { fr: ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze'],
    en: ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen'],
    es: ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce'],
    de: ['', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn'],
    pt: ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze'] };
  function lieues(n, l) {
    var w = Math.floor(n), m = n - w === .5, b = NB[l][w] || String(w), un = w === 1;
    if (l === 'fr') return b + (un ? ' lieue' : ' lieues') + (m ? ' et demie' : '');
    if (l === 'en') return un && !m ? 'one league' : b + (m ? ' and a half' : '') + ' leagues';
    if (l === 'es') return b + (un ? ' legua' : ' leguas') + (m ? ' y media' : '');
    if (l === 'pt') return b + (un ? ' légua' : ' léguas') + (m ? ' e meia' : '');
    return un ? (m ? 'anderthalb Meilen' : 'eine Meile') : b + (m ? 'einhalb' : '') + ' Meilen';
  }
  function est(a) { return a.pl ? 'sont' : 'est'; }
  function isEn(a) { return a.pl ? 'are' : 'is'; }

  function textOf(st, P, R) {
    var a = st.a != null ? P[st.a] : null, b = st.b != null ? P[st.b] : null, fr, en;
    if (st.k === 'rel') {
      var j = st.j != null ? (st.approx ? 'environ ' : '') + (st.li ? lieues(st.li, 'fr') : daysFr(st.j)) : null, je = st.j != null ? (st.approx ? 'about ' : '') + (st.li ? lieues(st.li, 'en') : daysEn(st.j)) : null;
      if (st.near) { fr = cap1(a.fr) + ' ' + est(a) + ' tout près ' + b.de + '.'; en = cap1(a.en) + ' ' + isEn(a) + ' very close to ' + b.en + '.'; }
      else if (st.cap && j) {
        fr = cap1(a.fr) + ' ' + est(a) + ' ' + CAPFR_DE[st.cap] + ' ' + b.de + ', à ' + (st.jmin ? 'plus d’' : '') + j + '.';
        en = cap1(a.en) + ' ' + isEn(a) + ' ' + CAPEN[st.cap] + ' of ' + b.en + ', ' + (st.jmin ? 'more than ' : '') + je + ' away.';
      } else if (st.cap) { fr = cap1(a.fr) + ' ' + est(a) + ' ' + CAPFR_DE[st.cap] + ' ' + b.de + '.'; en = cap1(a.en) + ' ' + isEn(a) + ' ' + CAPEN[st.cap] + ' of ' + b.en + '.'; }
      else { fr = cap1(a.fr) + ' ' + est(a) + ' à ' + j + ' ' + b.de + '.'; en = cap1(a.en) + ' ' + isEn(a) + ' ' + je + ' from ' + b.en + '.'; }
    } else if (st.k === 'between') {
      var c = P[st.c];
      fr = 'Sur la route ' + b.de.replace(/^de /, 'de ') + ' ' + ('à ' + c.fr).replace(/^à le /, 'au ').replace(/^à les /, 'aux ') + ', on passe par ' + a.fr + '.';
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
    var o = T(fr, en); o.es = textX(st, P, R, 'es'); o.de = textX(st, P, R, 'de'); o.pt = textX(st, P, R, 'pt');
    return o;
  }

  /* ───────── espagnol, allemand, portugais (Brésil) ─────────
     es / pt : noms avec article (« el Molino de X », « o Moinho de X ») et contractions (del, al ; do, da, ao, à, pelo…) ;
     de : nominatif (gn) et datif (gd) gardés à part, contractions vom / am / zum / zur / beim. */
  var LX = {
    es: { cap: { N: 'al norte', NE: 'al noreste', E: 'al este', SE: 'al sureste', S: 'al sur', SW: 'al suroeste', W: 'al oeste', NW: 'al noroeste' },
      bank: { N: 'norte', NE: 'noreste', E: 'este', SE: 'sureste', S: 'sur', SW: 'suroeste', W: 'oeste', NW: 'noroeste' } },
    pt: { cap: { N: 'ao norte', NE: 'a nordeste', E: 'a leste', SE: 'a sudeste', S: 'ao sul', SW: 'a sudoeste', W: 'a oeste', NW: 'a noroeste' },
      bank: { N: 'norte', NE: 'nordeste', E: 'leste', SE: 'sudeste', S: 'sul', SW: 'sudoeste', W: 'oeste', NW: 'noroeste' } },
    de: { cap: { N: 'nördlich', NE: 'nordöstlich', E: 'östlich', SE: 'südöstlich', S: 'südlich', SW: 'südwestlich', W: 'westlich', NW: 'nordwestlich' },
      bank: { N: 'Nord', NE: 'Nordost', E: 'Ost', SE: 'Südost', S: 'Süd', SW: 'Südwest', W: 'West', NW: 'Nordwest' },
      dir: { N: 'Norden', NE: 'Nordosten', E: 'Osten', SE: 'Südosten', S: 'Süden', SW: 'Südwesten', W: 'Westen', NW: 'Nordwesten' } }
  };
  var PTC = { de: { o: 'do', a: 'da', os: 'dos', as: 'das' }, a: { o: 'ao', a: 'à', os: 'aos', as: 'às' }, em: { o: 'no', a: 'na', os: 'nos', as: 'nas' }, por: { o: 'pelo', a: 'pela', os: 'pelos', as: 'pelas' } };
  function px(l, prep, s) {                       /* préposition + nom (es / pt) */
    if (l === 'es') { if (/^el /.test(s) && (prep === 'de' || prep === 'a')) return (prep === 'de' ? 'del ' : 'al ') + s.slice(3); return prep + ' ' + s; }
    var m = /^(o|a|os|as) /.exec(s); return m ? PTC[prep][m[1]] + ' ' + s.slice(m[0].length) : prep + ' ' + s;
  }
  function gx(prep, d) {                          /* préposition + datif (de) */
    var c = { von: { dem: 'vom' }, an: { dem: 'am' }, zu: { dem: 'zum', der: 'zur' }, bei: { dem: 'beim' } }[prep] || {};
    var m = /^(dem|der|den) /.exec(d);
    if (m && c[m[1]]) return c[m[1]] + ' ' + d.slice(m[0].length);
    if (!m && prep === 'zu') return 'nach ' + d;
    return prep + ' ' + d;
  }
  function daysX(j, l) {
    var w = Math.floor(j), f = j - w;
    if (l === 'es') {
      if (w === 0) return f === .5 ? 'medio día' : (f === .25 ? 'un cuarto de día' : 'tres cuartos de día');
      return (['', 'un', 'dos', 'tres', 'cuatro'][w] || String(w)) + (w === 1 ? ' día' : ' días') + (f === .5 ? ' y medio' : (f === .25 ? ' y cuarto' : (f === .75 ? ' y tres cuartos' : '')));
    }
    if (l === 'pt') {
      if (w === 0) return f === .5 ? 'meio dia' : (f === .25 ? 'um quarto de dia' : 'três quartos de dia');
      return (['', 'um', 'dois', 'três', 'quatro'][w] || String(w)) + (w === 1 ? ' dia' : ' dias') + (f === .5 ? ' e meio' : (f === .25 ? ' e um quarto' : (f === .75 ? ' e três quartos' : '')));
    }
    if (w === 0) return f === .5 ? 'einen halben Tag' : (f === .25 ? 'einen Vierteltag' : 'einen Dreivierteltag');
    if (w === 1 && f === .5) return 'anderthalb Tage';
    var b = ['', 'ein', 'zwei', 'drei', 'vier'][w] || String(w);
    if (!f) return w === 1 ? 'einen Tag' : b + ' Tage';
    return b + (f === .5 ? 'einhalb' : (f === .25 ? 'einviertel' : 'dreiviertel')) + ' Tage';
  }
  function textX(st, P, R, l) {
    var a = st.a != null ? P[st.a] : null, b = st.b != null ? P[st.b] : null, X = LX[l];
    var j = st.j != null ? (st.approx ? { es: 'aproximadamente ', pt: 'cerca de ', de: 'etwa ' }[l] : '') + (st.li ? lieues(st.li, l) : daysX(st.j, l)) : null;
    var more = st.jmin ? { es: 'más de ', pt: 'mais de ', de: 'mehr als ' }[l] : '';
    if (l === 'de') {
      var vb = function (o) { return o.pl ? 'liegen' : 'liegt'; }, A = a ? cap1(a.gn) + ' ' + vb(a) : '';
      if (st.k === 'rel') {
        if (st.near) return A + ' ganz nah ' + gx('bei', b.gd) + '.';
        if (st.cap && j) return A + ' ' + X.cap[st.cap] + ' ' + gx('von', b.gd) + ', ' + more + j + ' entfernt.';
        if (st.cap) return A + ' ' + X.cap[st.cap] + ' ' + gx('von', b.gd) + '.';
        return A + ' ' + j + ' ' + gx('von', b.gd) + ' entfernt.';
      }
      if (st.k === 'between') return 'Auf dem Weg ' + gx('von', b.gd) + ' ' + gx('zu', P[st.c].gd) + ' kommt man ' + gx('an', a.gd) + ' vorbei.';
      if (st.k === 'cross') return A + ' direkt ' + gx('an', R.gd) + '.';
      if (st.k === 'side') return A + ' am ' + X.bank[st.cap] + 'ufer ' + R.gg + '.';
      if (st.k === 'opp') return cap1(a.gn) + ' und ' + b.gn + ' liegen auf verschiedenen Seiten ' + R.gg + '.';
      if (st.k === 'order') { var nd = st.list.map(function (id) { return P[id].gn; }); return (st.axis === 'E' ? 'Von West nach Ost' : 'Von Süd nach Nord') + ' kommen nacheinander ' + nd[0] + ', dann ' + nd[1] + ', dann ' + nd[2] + '.'; }
      return '';
    }
    var es = l === 'es', vb2 = function (o) { return es ? (o.pl ? 'están' : 'está') : (o.pl ? 'ficam' : 'fica'); }, B = a ? cap1(a[l]) + ' ' + vb2(a) : '';
    if (st.k === 'rel') {
      if (st.near) return B + (es ? ' muy cerca ' : ' bem perto ') + px(l, 'de', b[l]) + '.';
      if (st.cap && j) return B + ' ' + X.cap[st.cap] + ' ' + px(l, 'de', b[l]) + ', a ' + more + j + '.';
      if (st.cap) return B + ' ' + X.cap[st.cap] + ' ' + px(l, 'de', b[l]) + '.';
      return B + ' a ' + j + ' ' + px(l, 'de', b[l]) + '.';
    }
    if (st.k === 'between') return (es ? 'En el camino ' : 'No caminho ') + px(l, 'de', b[l]) + ' ' + px(l, 'a', P[st.c][l]) + (es ? ', se pasa por ' + a.es : ', você passa ' + px(l, 'por', a.pt)) + '.';
    if (st.k === 'cross') return B + (es ? ' a orillas ' : ' à beira ') + px(l, 'de', R[l]) + '.';
    if (st.k === 'side') return B + (es ? ' en la orilla ' : ' na margem ') + X.bank[st.cap] + ' ' + px(l, 'de', R[l]) + '.';
    if (st.k === 'opp') return cap1(a[l]) + (es ? ' y ' : ' e ') + b[l] + (es ? ' están a ambos lados ' : ' ficam em lados opostos ') + px(l, 'de', R[l]) + '.';
    if (st.k === 'order') {
      var nm = st.list.map(function (id) { return P[id][l]; });
      if (es) return (st.axis === 'E' ? 'De oeste a este' : 'De sur a norte') + ' se encuentran ' + nm[0] + ', luego ' + nm[1] + ' y luego ' + nm[2] + '.';
      return (st.axis === 'E' ? 'De oeste para leste' : 'De sul para norte') + ', você encontra ' + nm[0] + ', depois ' + nm[1] + ' e depois ' + nm[2] + '.';
    }
    return '';
  }
  /* conseil du roi en es / de / pt */
  function hintX(l, RF, onr, from, to, c0, q0, far) {
    var X = LX[l];
    if (RF) {
      if (l === 'de') return cap1(RF.gn) + ' kommt aus dem ' + X.dir[from] + (onr.length ? ', fließt ' + onr.map(function (p) { return gx('an', p.f.gd); }).join(' und dann ') + ' vorbei' : '') + ' und zieht nach ' + X.dir[to] + ' weiter.';
      if (l === 'es') return cap1(RF.es) + ' baja del ' + X.bank[from] + (onr.length ? ', pasa por ' + onr.map(function (p) { return p.f.es; }).join(' y luego por ') : '') + ' y sigue hacia el ' + X.bank[to] + '.';
      return cap1(RF.pt) + ' desce do ' + X.bank[from] + (onr.length ? ', passa ' + onr.map(function (p) { return px('pt', 'por', p.f.pt); }).join(' e depois ') : '') + ' e segue para o ' + X.bank[to] + '.';
    }
    var f = c0.f;
    if (l === 'de') return cap1(f.gn) + (f.pl ? ' liegen ' : ' liegt ') + (far ? 'im ' + X.dir[q0] + ' des Gebiets.' : 'im Herzen des Gebiets.');
    if (l === 'es') return cap1(f.es) + (f.pl ? ' están ' : ' está ') + (far ? 'en el ' + X.bank[q0] + ' de la comarca.' : 'en el corazón de la comarca.');
    return cap1(f.pt) + (f.pl ? ' ficam ' : ' fica ') + (far ? 'no ' + X.bank[q0] + ' da região.' : 'no coração da região.');
  }
  /* minuscule en tête de phrase, seulement devant un article (les noms propres gardent leur majuscule) */
  var LC = { fr: /^(Le|La|Les|L’|Du|Des|Sur|D’ouest|Du sud) ?/, en: /^(The|On|From) /, es: /^(El|La|Los|Las|En|De) /, de: /^(Der|Die|Das|Auf|Von) /, pt: /^(O|A|Os|As|No|De) / };
  function lc1(s, l) { return LC[l].test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function replyT(pre, txt) { var o = {}; for (var l in pre) o[l] = pre[l] + lc1(txt[l], l); return o; }

  /* ───────── témoins ───────── */
  var WIT = [
    ['odo', '👨‍🌾', 'Odo', 'Meunier', 'Miller', 'Molinero', 'Müller', 'Moleiro'], ['bartolo', '🧔', 'Bartolo', 'Marchand', 'Merchant', 'Mercader', 'Händler', 'Mercador'],
    ['pip', '🧒', 'Pip', 'Enfant', 'Child', 'Niño', 'Kind', 'Criança'], ['gaspard', '🎣', 'Gaspard', 'Pêcheur', 'Fisherman', 'Pescador', 'Fischer', 'Pescador'],
    ['rufus', '💂', 'Rufus', 'Soldat', 'Soldier', 'Soldado', 'Soldat', 'Soldado'], ['hermance', '👩‍🦳', 'Hermance', 'Vieille sage', 'Old sage', 'Anciana sabia', 'Weise Alte', 'Velha sábia'],
    ['yann', '⚓', 'Yann', 'Marin', 'Sailor', 'Marinero', 'Seemann', 'Marinheiro'], ['lise', '👁', 'Lise', 'Guetteuse', 'Lookout', 'Vigía', 'Späherin', 'Vigia'],
    ['marcos', '🎩', 'Marcos', 'Contrebandier', 'Smuggler', 'Contrabandista', 'Schmuggler', 'Contrabandista'], ['brigitte', '🍺', 'Brigitte', 'Aubergiste', 'Innkeeper', 'Posadera', 'Wirtin', 'Estalajadeira'],
    ['tom', '📐', 'Tom', 'Géomètre', 'Surveyor', 'Agrimensor', 'Landvermesser', 'Agrimensor'], ['gil', '🏹', 'Gil', 'Chasseur', 'Hunter', 'Cazador', 'Jäger', 'Caçador'],
    ['hugo', '🪓', 'Hugo', 'Bûcheron', 'Woodcutter', 'Leñador', 'Holzfäller', 'Lenhador'], ['odile', '👵', 'Odile', 'Voisine', 'Neighbour', 'Vecina', 'Nachbarin', 'Vizinha'],
    ['morgane', '🔮', 'Morgane', 'Herboriste', 'Herbalist', 'Herbolaria', 'Kräuterfrau', 'Herbolária']
  ];
  /* acte 2 : quatre témoins de Karsa, qui comptent en lieues, et quelques gens du royaume */
  var ETRANGERS = { saina: 1, ostrik: 1, kesh: 1, oumak: 1 };
  var WIT2 = [['saina', '🐎', 'Saïna', 'Nomade', 'Nomad', 'Nómada', 'Nomadin', 'Nômade'], ['ostrik', '👮', 'Ostrik', 'Douanier', 'Customs officer', 'Aduanero', 'Zöllner', 'Fiscal da alfândega'],
    ['kesh', '🐪', 'Kesh', 'Chamelier', 'Camel driver', 'Camellero', 'Kameltreiber', 'Cameleiro'], ['oumak', '🔮', 'Oumak', 'Devin', 'Seer', 'Adivino', 'Seher', 'Vidente']
  ].concat(WIT.filter(function (w) { return ['rufus', 'marcos', 'brigitte', 'tom', 'pip'].indexOf(w[0]) >= 0; }));
  var TRAIT_OK = [T('Parle peu, mais juste.', 'Says little, but says it right.', 'Habla poco, pero con acierto.', 'Spricht wenig, aber treffend.', 'Fala pouco, mas com acerto.'),
    T('Connaît le pays par cœur.', 'Knows the land by heart.', 'Conoce la tierra de memoria.', 'Kennt das Land in- und auswendig.', 'Conhece a terra de cor.'),
    T('A sillonné chaque chemin.', 'Has walked every path.', 'Ha recorrido cada camino.', 'Ist jeden Weg gegangen.', 'Já percorreu cada caminho.'),
    T('Précise, presque trop.', 'Precise, almost too much.', 'Precisión ante todo, casi demasiada.', 'Genau, fast zu genau.', 'Preciso, quase demais.')];
  var TRAIT_DOUBT = [T('Raconte volontiers… parfois trop.', 'Loves to talk… sometimes too much.', 'Le encanta contar… a veces demasiado.', 'Erzählt gern … manchmal zu viel.', 'Adora contar… às vezes demais.'),
    T('Sa mémoire flanche, dit-on.', 'Their memory slips, they say.', 'Dicen que le falla la memoria.', 'Das Gedächtnis lässt nach, sagt man.', 'Dizem que a memória anda falhando.'),
    T('Pressé, répond sans réfléchir.', 'In a hurry, answers without thinking.', 'Siempre con prisa, responde sin pensar.', 'In Eile, antwortet ohne nachzudenken.', 'Sempre com pressa, responde sem pensar.')];
  var WHY = [
    T('{n} a confondu sa gauche et sa droite : sa phrase décrivait la carte à l’envers.', '{n} mixed up left and right: the statement described the map backwards.', '{n} confundió la izquierda con la derecha: su frase describía el mapa al revés.', '{n} hat links und rechts verwechselt: Die Aussage beschrieb die Karte spiegelverkehrt.', '{n} confundiu esquerda e direita: a frase descrevia o mapa ao contrário.'),
    T('{n} parlait d’un autre chemin, plus ancien. Sa mémoire a mélangé deux lieux.', '{n} was thinking of an older path. Their memory mixed up two places.', '{n} pensaba en otro camino, más antiguo. Su memoria mezcló dos lugares.', '{n} dachte an einen anderen, älteren Weg. Das Gedächtnis hat zwei Orte vermischt.', '{n} pensava em outro caminho, mais antigo. A memória misturou dois lugares.'),
    T('{n} n’y est jamais allé : il répétait une rumeur de marché.', '{n} had never been there: it was just market gossip.', '{n} nunca estuvo allí: repetía un rumor del mercado.', '{n} war nie dort: Es war nur Marktgeschwätz.', '{n} nunca esteve lá: repetia um boato de feira.')
  ];
  var KING = [
    T('« Une contrée que nul n’a encore relevée. Les témoins attendent. Rapportez-moi une carte juste. »', '"A region no one has charted yet. The witnesses are waiting. Bring me a true map."', '«Una comarca que nadie ha cartografiado todavía. Los testigos esperan. Tráigame un mapa fiel.»', '„Ein Gebiet, das noch niemand vermessen hat. Die Zeugen warten. Bringen Sie mir eine getreue Karte.“', '“Uma região que ninguém mapeou ainda. As testemunhas esperam. Traga-me um mapa fiel.”'),
    T('« Mes messagers se perdent dans ces terres. Écoutez les habitants, recoupez, et dessinez. »', '"My messengers keep getting lost in these lands. Listen to the locals, cross-check, and draw."', '«Mis mensajeros se pierden en estas tierras. Escuche a los lugareños, contraste y dibuje.»', '„Meine Boten verirren sich in diesen Landen. Hören Sie die Bewohner an, vergleichen Sie und zeichnen Sie.“', '“Meus mensageiros se perdem nestas terras. Escute os moradores, compare e desenhe.”'),
    T('« Un seigneur me réclame cette contrée. Avant de la lui céder, je veux savoir ce qu’elle contient. »', '"A lord claims this region from me. Before I grant it, I want to know what it holds."', '«Un señor me reclama esta comarca. Antes de cedérsela, quiero saber qué contiene.»', '„Ein Fürst fordert dieses Gebiet von mir. Bevor ich es ihm überlasse, will ich wissen, was darin liegt.“', '“Um senhor reivindica esta região. Antes de cedê-la, quero saber o que ela contém.”'),
    T('« On raconte tout et son contraire sur ce pays. Démêlez le vrai du faux. »', '"People say all sorts of things about this land. Sort the true from the false."', '«De esta tierra se cuenta una cosa y la contraria. Separe lo verdadero de lo falso.»', '„Über dieses Land erzählt man alles und das Gegenteil. Trennen Sie Wahres von Falschem.“', '“Dizem de tudo sobre esta terra, e o contrário também. Separe o verdadeiro do falso.”')
  ];
  var KING2 = [
    T('« Mes cavaliers connaissent cette terre, mais aucun ne sait la dessiner. À vous. »', '"My riders know this land, but none of them can draw it. Over to you."', '«Mis jinetes conocen esta tierra, pero ninguno sabe dibujarla. Le toca a usted.»', '„Meine Reiter kennen dieses Land, doch keiner kann es zeichnen. Jetzt sind Sie dran.“', '“Meus cavaleiros conhecem esta terra, mas nenhum sabe desenhá-la. É com você.”'),
    T('« Les caravanes partent demain. Il me faut cette carte avant elles. »', '"The caravans leave tomorrow. I need this map before they do."', '«Las caravanas salen mañana. Necesito este mapa antes que ellas.»', '„Die Karawanen ziehen morgen los. Ich brauche diese Karte vorher.“', '“As caravanas partem amanhã. Preciso deste mapa antes delas.”'),
    T('« Ici, chacun compte à sa façon. Remettez-moi tout cela d’accord. »', '"Everyone here counts in their own way. Make it all agree for me."', '«Aquí cada cual cuenta a su manera. Póngalo todo de acuerdo.»', '„Hier rechnet jeder auf seine Weise. Bringen Sie das für mich in Einklang.“', '“Aqui cada um conta do seu jeito. Ponha tudo de acordo para mim.”')
  ];
  /* acte 3 : Sylvane, ses gens (ils parlent en journées) et le brouillon d'Orlan */
  var ROOTS3 = ['Ombrelaine', 'Noirmousse', 'Hautefutaie', 'Brumeval', 'Morteau', 'Aulnaie', 'Vieilbois', 'Ronceval', 'Tourbelle', 'Sapinière', 'Corneval', 'Griselune', 'Malefontaine', 'Sylvaines', 'Houx', 'Fougeraie', 'Landemer', 'Chênaie', 'Silencieux', 'Écorce', 'Valmousse', 'Bruyères', 'Loupierre', 'Charmille', 'Sombrelac'];
  var LAND3 = ['village', 'village', 'village', 'abbaye', 'chapelle', 'cabane_bucheron', 'chene', 'mine', 'tour', 'ruines', 'source', 'carriere', 'pierres', 'croisee', 'mare', 'lac'];
  var RIVERT3 = ['pont', 'moulin', 'gue', 'pont_casse'];
  var WIT3 = [['maud', '🔥', 'Maud', 'Charbonnière', 'Charcoal burner', 'Carbonera', 'Köhlerin', 'Carvoeira'], ['aubin', '📿', 'Aubin', 'Moine copiste', 'Copyist monk', 'Monje copista', 'Kopistenmönch', 'Monge copista'],
    ['colin', '🥾', 'Colin', 'Pèlerin', 'Pilgrim', 'Peregrino', 'Pilger', 'Peregrino'], ['lisbeth', '👷‍♀️', 'Lisbeth', 'Mineuse', 'Miner', 'Minera', 'Bergfrau', 'Mineira'], ['garin', '⛏️', 'Garin', 'Contremaître', 'Foreman', 'Capataz', 'Vorarbeiter', 'Capataz']
  ].concat(WIT.filter(function (w) { return ['hugo', 'gil', 'tom', 'pip', 'morgane'].indexOf(w[0]) >= 0; }));
  var KING3 = [
    T('« Encore un brouillon, retrouvé entre deux psautiers. Dites-moi ce qu’il a faussé. »', '"Another draft, found between two psalters. Tell me what he falsified."', '«Otro borrador, hallado entre dos salterios. Dígame qué falseó.»', '„Noch ein Entwurf, gefunden zwischen zwei Psaltern. Sagen Sie mir, was er gefälscht hat.“', '“Mais um rascunho, achado entre dois saltérios. Diga-me o que ele falseou.”'),
    T('« Trois pèlerins sont partis avec cette carte. Un seul est revenu, et il est fâché. »', '"Three pilgrims set out with this map. Only one came back, and he is angry."', '«Tres peregrinos partieron con este mapa. Solo volvió uno, y está enfadado.»', '„Drei Pilger sind mit dieser Karte aufgebrochen. Nur einer kam zurück, und er ist verärgert.“', '“Três peregrinos partiram com este mapa. Só um voltou, e está zangado.”'),
    T('« Presque tout y est juste. C’est bien ce qui m’inquiète. »', '"Almost everything in it is right. That is what worries me."', '«Casi todo es correcto. Eso es lo que me inquieta.»', '„Fast alles darin stimmt. Genau das beunruhigt mich.“', '“Quase tudo está certo. É isso que me preocupa.”')
  ];
  var OUTRO3 = [T('L’Abbesse efface son ardoise. C’est sa façon de dire merci.', 'The Abbess wipes her slate clean. That is her way of saying thank you.', 'La Abadesa borra su pizarra. Es su manera de dar las gracias.', 'Die Äbtissin wischt ihre Schiefertafel ab. Das ist ihre Art, Danke zu sagen.', 'A Abadessa apaga a lousa. É o jeito dela de agradecer.'),
    T('Les moines recopient ta carte. Cette fois, ils recopient juste.', 'The monks copy your map. This time, they copy it right.', 'Los monjes copian tu mapa. Esta vez copian bien.', 'Die Mönche zeichnen deine Karte ab. Diesmal stimmt sie.', 'Os monges copiam seu mapa. Desta vez, copiam certo.')];
  var SCENES3 = ['foret_nuit', 'ruines', 'riviere'];
  var OUTRO2 = [T('La Khatoun roule ta carte dans son étui de cuir.', 'The Khatun rolls your map into her leather case.', 'La Jatún enrolla tu mapa en su estuche de cuero.', 'Die Khatun rollt deine Karte in ihr Lederfutteral.', 'A Khatun enrola seu mapa no estojo de couro.'),
    T('Les caravanes ne se perdront plus.', 'The caravans will no longer get lost.', 'Las caravanas ya no se perderán.', 'Die Karawanen werden sich nicht mehr verirren.', 'As caravanas não vão mais se perder.')];
  var SCENES2 = ['contree9', 'contree10', 'contree11', 'contree12'];
  var OUTRO = [T('Une contrée de plus dans l’atlas du royaume.', 'One more region in the kingdom’s atlas.', 'Una comarca más en el atlas del reino.', 'Ein Gebiet mehr im Atlas des Königreichs.', 'Mais uma região no atlas do reino.'),
    T('Le roi range ta carte avec soin.', 'The king files your map with care.', 'El rey guarda tu mapa con cuidado.', 'Der König verwahrt deine Karte sorgfältig.', 'O rei guarda seu mapa com cuidado.'),
    T('Les messagers ne se perdront plus.', 'The messengers will no longer get lost.', 'Los mensajeros ya no se perderán.', 'Die Boten werden sich nicht mehr verirren.', 'Os mensageiros não vão mais se perder.')];
  var NOTE = [T('Deux voix d’accord valent mieux qu’une voix sûre d’elle.', 'Two voices that agree beat one confident voice.', 'Dos voces que coinciden valen más que una voz segura de sí.', 'Zwei Stimmen, die übereinstimmen, wiegen mehr als eine selbstsichere.', 'Duas vozes que concordam valem mais que uma voz cheia de certeza.'),
    T('Pars toujours d’un lieu dont tu es certain.', 'Always start from a place you are sure of.', 'Parte siempre de un lugar del que estés seguro.', 'Beginne immer bei einem Ort, bei dem du dir sicher bist.', 'Comece sempre por um lugar de que você tem certeza.'),
    T('Une distance seule ne place rien : il faut un cap.', 'A distance alone places nothing: you need a bearing.', 'Una distancia sola no sitúa nada: hace falta un rumbo.', 'Eine Entfernung allein verortet nichts: Es braucht eine Richtung.', 'Uma distância sozinha não situa nada: é preciso um rumo.'),
    T('Méfie-toi de celui qui contredit tout le monde.', 'Beware of the one who contradicts everyone.', 'Desconfía de quien contradice a todo el mundo.', 'Misstraue dem, der allen widerspricht.', 'Desconfie de quem contradiz todo mundo.')];
  var SCENES = ['moulins', 'riviere', 'paturage', 'chateau', 'ruines', 'falaise'];

  function capOf(deg) { /* cap le plus proche et écart */
    var best = null;
    for (var k in Core.CAPS) { var d = Core.angDiff(deg, Core.CAPS[k]); if (!best || d < best.d) best = { k: k, d: d }; }
    return best;
  }

  function make(seed, diff, acte) {
    acte = acte || 1; var K2 = acte === 2, K3 = acte === 3, D = DIFF[diff], R = rng(K2 ? seed ^ 0x4b617273 : (K3 ? seed ^ 0x53796c76 : seed)), i, j;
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
    var places = [], used = {}, roots = shuffle((K2 ? ROOTS2 : (K3 ? ROOTS3 : ROOTS)).slice()), ri = 0, saints = shuffle(SAINTS.slice());
    function okPos(x, y, minD) { for (var k = 0; k < places.length; k++) if (Math.hypot(places[k].x - x, places[k].y - y) < minD) return false; return true; }
    function mkName(type) {
      var tp = TYPES[type], fr = tp.fr, en = tp.en, es = tp.es, pt = tp.pt, dn = tp.de[0], dd = tp.de[1];
      var sub = function (k, v) { en = en.split(k).join(v); es = es.split(k).join(v); pt = pt.split(k).join(v); dn = dn.split(k).join(v); dd = dd.split(k).join(v); };
      if (/\{R\}/.test(fr + en)) { var r = roots[ri++ % roots.length]; fr = fr.split('de {R}').join(/^[AEIOUÉÈÂÎÔ]/.test(r) ? 'd’' + r : 'de ' + r).split('{R}').join(r); sub('{R}', r); }
      if (/\{S\}/.test(fr + en)) { var sn = saints.pop() || 'Roch'; fr = fr.split('{S}').join(sn); es = es.split('{SS}').join(SAINTES[sn] ? 'Santa' : 'San'); pt = pt.split('{SS}').join(SAINTES[sn] ? 'Santa' : 'São'); sub('{S}', sn); }
      var o = T(fr, en, es, dn, pt); o.gd = dd; return o;
    }
    var nOnRiver = river ? (diff === 0 ? 1 + (R() < .5 ? 1 : 0) : 2) : 0;
    var rtypes = shuffle((K2 ? RIVERT2 : (K3 ? RIVERT3 : RIVERT)).slice()), seen = {};
    for (i = 0; i < nOnRiver; i++) {
      for (var tries = 0; tries < 50; tries++) {
        var seg = 1 + Math.floor(R() * 2), tt = .2 + R() * .6, A = rpoly[seg], B = rpoly[seg + 1];
        var x = A.x + (B.x - A.x) * tt, y = A.y + (B.y - A.y) * tt;
        if (x < 10 || x > 90 || y < 10 || y > 90 || !okPos(x, y, D.minD)) continue;
        var ty = rtypes.filter(function (q) { return !seen[q]; })[0] || (K2 ? 'pont' : 'moulin'); seen[ty] = 1;
        places.push({ x: Math.round(x), y: Math.round(y), type: ty, onRiver: true }); break;
      }
    }
    var lt = shuffle((K2 ? LAND2 : (K3 ? LAND3 : LAND)).slice());
    for (var guard = 0; places.length < D.n && guard < 4000; guard++) {
      var px = 10 + R() * 80, py = 10 + R() * 80;
      if (!okPos(px, py, D.minD)) continue;
      if (rpoly && Core.polyClosest({ x: px, y: py }, rpoly).d < 9) continue;
      var tp2 = lt.filter(function (q) { return !seen[q] || q === 'village'; })[0] || 'village';
      seen[tp2] = 1; lt.splice(lt.indexOf(tp2), 1);
      places.push({ x: Math.round(px), y: Math.round(py), type: tp2 });
    }
    if (places.length < 4) return make(seed + 7919, diff, acte);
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
    var who = shuffle((K2 ? WIT2 : (K3 ? WIT3 : WIT)).slice()).slice(0, D.wit + Math.min(wrongs.length, 1) - (wrongs.length ? 1 : 0) + (diff === 2 ? 1 : 0));
    who = who.slice(0, Math.max(D.wit, wrongs.length + 2));
    var W = who.map(function (w) { return { id: w[0], emoji: w[1], name: T(w[2], w[2], w[2], w[2], w[2]), job: T(w[3], w[4], w[5], w[6], w[7]), statements: [], trait: pick(TRAIT_OK) }; });
    honest = shuffle(honest);
    honest.forEach(function (st, k) { W[k % W.length].statements.push(st); });
    var faulty = [];
    wrongs.forEach(function (wq, k) {
      var w = W[W.length - 1 - k], bi = w.statements.indexOf(wq.fix);
      if (bi >= 0) { w.statements.splice(bi, 1); W[0].statements.push(wq.fix); }   /* un fautif ne se contredit pas lui-même */
      w.statements.push(wq.st); w.trait = pick(TRAIT_DOUBT);
      w.why = (function (o) { var r = {}; for (var l in o) r[l] = o[l].split('{n}').join(w.name[l]); return r; })(pick(WHY));
      faulty.push(w.id);
      w.ask = { st: JSON.parse(JSON.stringify(wq.fix)), reply: null, fixFor: true };
    });
    /* acte 2 : les gens de Karsa comptent en lieues (3 pour une journée), arrondies à la demi-lieue */
    function enLieues(st, w) {
      if (!K2 || !w || !ETRANGERS[w.id] || st.k !== 'rel' || st.j == null) return st;
      var q = st.approx ? 1 : 2, juste = st.wrong ? st.j : Core.dist(pos(st.a), pos(st.b)) / scale, n = Math.round(juste * 3 * q) / q, x = JSON.parse(JSON.stringify(st));
      x.j = n / 3; x.li = n; return n >= 1 && holds(x) === !st.wrong ? x : st;
    }
    /* jeton Question : une précision exacte (distance) sur un lieu dont le témoin parle déjà */
    W.forEach(function (w) {
      if (w.ask) { var fs = w.ask.st; fs.exact = true; delete fs.approx; fs = enLieues(fs, w); w.ask = { st: fs, reply: replyT({ fr: 'Je me suis peut-être trompé… Non, attends : ', en: 'I may have been wrong… No, wait: ', es: 'Quizá me equivoqué… No, espera: ', de: 'Vielleicht habe ich mich geirrt … Nein, warte: ', pt: 'Talvez eu tenha me enganado… Não, espera: ' }, textOf(fs, P, RF)) }; return; }
      var mine = w.statements.filter(function (s) { return s.k === 'rel'; })[0];
      var src = mine ? { a: mine.a, b: mine.b } : { a: pick(ids), b: pick(ids) };
      if (src.a === src.b) src.b = ids[(+src.a.slice(1) + 1) % ids.length];
      var d = Core.dist(pos(src.a), pos(src.b)) / scale, jj = Math.max(.25, Math.round(d * 4) / 4);
      var ex = { k: 'rel', a: src.a, b: src.b, j: jj, exact: true, tolRel: .2 };
      if (!holds(ex)) ex = relFull(src.a, src.b) || ex;
      if (K2 || K3) {   /* la précision apprend toujours quelque chose : deux lieux dont personne n'a encore donné l'écart */
        var siens = []; w.statements.forEach(function (s) { Core.needs(s).places.forEach(function (x) { if (siens.indexOf(x) < 0) siens.push(x); }); });
        var neuf = null; siens.forEach(function (x) { ids.forEach(function (o) { if (neuf || o === x) return; var st = relDist(x, o); if (st && holds(st) && !usedKey[pairKey(st)]) neuf = st; }); });
        if (neuf) { usedKey[pairKey(neuf)] = 1; ex = { k: 'rel', a: neuf.a, b: neuf.b, j: neuf.j, exact: true, tolRel: .2 }; }
      }
      ex = enLieues(ex, w);
      w.ask = { st: ex, reply: replyT({ fr: 'Pour être précis : ', en: 'To be precise: ', es: 'Para ser exactos: ', de: 'Um genau zu sein: ', pt: 'Para ser preciso: ' }, textOf(ex, P, RF)) };
    });
    W.forEach(function (w) {
      w.statements = w.statements.map(function (st) { st = enLieues(st, w); st.text = textOf(st, P, RF); return st; });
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
      ['es', 'de', 'pt'].forEach(function (l) { hint[l] = hintX(l, RF, onr, from, to); });
    } else {
      var c0 = places[0], q0 = capOf(Core.bearing({ x: 50, y: 50 }, c0)).k, far = Core.dist(c0, { x: 50, y: 50 }) > 15;
      hint = far ? T(cap1(c0.f.fr) + ' ' + est(c0.f) + ' ' + INFR[q0] + ' de la contrée.', cap1(c0.f.en) + ' ' + isEn(c0.f) + ' in the ' + CAPEN[q0] + ' of the region.')
        : T(cap1(c0.f.fr) + ' ' + est(c0.f) + ' au cœur de la contrée.', cap1(c0.f.en) + ' ' + isEn(c0.f) + ' at the heart of the region.');
      ['es', 'de', 'pt'].forEach(function (l) { hint[l] = hintX(l, null, null, null, null, c0, q0, far); });
    }
    var tr = roots[ri++ % roots.length];
    var L = {
      id: 'g' + diff + '-' + seed, gen: { seed: seed, diff: diff }, scene: pick(K2 ? SCENES2 : (K3 ? SCENES3 : SCENES)),
      title: pick([T('Les Terres de ' + tr, 'The Lands of ' + tr, 'Las Tierras de ' + tr, 'Die Lande von ' + tr, 'As Terras de ' + tr), T('La Marche de ' + tr, 'The March of ' + tr, 'La Marca de ' + tr, 'Die Mark ' + tr, 'A Marca de ' + tr),
        T('Le Pays de ' + tr, 'The Country of ' + tr, 'El País de ' + tr, 'Das Land ' + tr, 'O País de ' + tr), T('Le Val de ' + tr, 'The Vale of ' + tr, 'El Valle de ' + tr, 'Das Tal von ' + tr, 'O Vale de ' + tr)]),
      scale: scale, tol: D.tol, tokens: { ask: D.tokens.ask, scout: D.tokens.scout },
      king: pick(K2 ? KING2 : (K3 ? KING3 : KING)), hint: hint, terrain: terrain,
      places: places.map(function (p) { return { id: p.id, type: p.type, name: T(p.name.fr, p.name.en, p.name.es, p.name.de, p.name.pt), truth: [p.x, p.y] }; }),
      paths: river ? [{ id: 'riviere', type: 'river', name: T(cap1(rName.fr), cap1(rName.en), cap1(rName.es), cap1(rName.de), cap1(rName.pt)), truth: river.map(function (q) { return [Math.round(q[0]), Math.round(q[1])]; }) }] : [],
      witnesses: W, faulty: faulty, scouts: scouts, outro: pick(K2 ? OUTRO2 : (K3 ? OUTRO3 : OUTRO)), note: pick(NOTE)
    };
    if (K3) { L.act = 3; L.id = 's' + diff + '-' + seed; }
    if (K2) { L.act = 2; L.leagues = true; L.id = 'k' + diff + '-' + seed; }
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
      add = enLieues(JSON.parse(JSON.stringify(add)), tgt); add.text = textOf(add, P, RF); tgt.statements.push(add);
    }
    var vrai = { pos: pos, path: function () { return Core.toPts(L.paths[0].truth); }, scale: scale, witness: {} };   /* rivière arrondie, telle que le jeu la connaît */
    if ((K2 || K3) && W.some(function (w) { return w.statements.concat([w.ask.st]).some(function (st) { return (Core.evalStatement(st, vrai).status === 'ok') === !!st.wrong; }); })) return make(seed + 7919, diff, acte);   /* un indice ambigu : on retire une autre carte */
    if (K3 && !(L.draft = brouillon(L, diff, R))) return make(seed + 7919, diff, acte);
    return L;
  }

  /* acte 3 : le brouillon d'Orlan. La rivière et la plupart des lieux y sont, justes ; 1 lieu (2 en difficile) est posé ailleurs,
     assez loin pour compter et contredit par deux témoins fiables au moins ; 1 à 3 lieux manquent. */
  function brouillon(L, diff, R) {
    var P = {}, nF = diff === 2 ? 2 : 1, nV = diff + 1, riv = L.paths[0] && Core.toPts(L.paths[0].truth), k;
    L.places.forEach(function (p) { P[p.id] = { x: p.truth[0], y: p.truth[1] }; });
    function contredit(pos, id) {
      var v = {}; L.witnesses.forEach(function (w) { if (L.faulty.indexOf(w.id) < 0) w.statements.forEach(function (st) { if (Core.needs(st).places.indexOf(id) >= 0 && Core.evalStatement(st, { pos: function (q) { return pos[q]; }, path: function () { return riv; }, scale: L.scale, witness: w }).status === 'ko') v[w.id] = 1; }); });
      return Object.keys(v).length >= 2;
    }
    for (var essai = 0; essai < 400; essai++) {
      var ids = L.places.map(function (p) { return p.id; }), pos = {}, faux = [], ok = true; for (k in P) pos[k] = P[k];
      for (k = ids.length - 1; k > 0; k--) { var m = Math.floor(R() * (k + 1)), x = ids[k]; ids[k] = ids[m]; ids[m] = x; }
      for (k = 0; k < nF; k++) {
        var a = R() * Math.PI * 2, d = 28 + R() * 16, v = P[ids[k]], q = { x: Math.round(v.x + Math.cos(a) * d), y: Math.round(v.y + Math.sin(a) * d) };
        if (q.x < 9 || q.x > 91 || q.y < 9 || q.y > 91 || riv && Core.polyClosest(q, riv).d < 9) ok = false;
        for (var o in pos) if (o !== ids[k] && (Math.hypot(pos[o].x - q.x, pos[o].y - q.y) < 15 || Math.hypot(P[o].x - q.x, P[o].y - q.y) < 15)) ok = false;
        pos[ids[k]] = q; faux.push(ids[k]);
      }
      if (!ok || !faux.every(function (id) { return contredit(pos, id); })) continue;
      var tr = {}; if (riv) tr[L.paths[0].id] = riv;
      if (!Core.score(L, pos, tr).items.every(function (it) { return faux.indexOf(it.id) >= 0 ? it.verdict === 'ko' : it.verdict === 'ok'; })) continue;
      var vides = ids.slice(nF, nF + nV), dr = { places: {}, paths: {}, faux: faux };
      L.places.forEach(function (p) { if (vides.indexOf(p.id) < 0) dr.places[p.id] = [pos[p.id].x, pos[p.id].y]; }); if (riv) dr.paths[L.paths[0].id] = L.paths[0].truth;
      return dr;
    }
    return null;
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
