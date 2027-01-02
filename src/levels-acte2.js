/* Le Cartographe — acte 2 « Les Lieues du Nord » (contrées 9 à 16).
   Règle de l'acte : les étrangers comptent en lieues (3 lieues = 1 journée) ; les données restent en journées (j). */
(function (root) {
  'use strict';
  var Levels = root.Levels || (typeof require !== 'undefined' ? require('./levels.js') : null);
  var T = Levels.h.T, S = Levels.h.S, Wt = Levels.h.Wt;

  var ACT2 = [

    /* ───────────── 9 · Le Col du Nord ───────────── */
    {
      id: 9, act: 2, scene: 'falaise', leagues: true,
      title: T('Le Col du Nord', 'The Northern Pass'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 2, scout: 2 },
      king: T('« Orlan devait m’apporter la carte de mes frontières. Il n’est resté que le temps d’un thé. Commencez par le Col du Nord, là où s’arrête celle de votre roi. »\n\nDe ce côté du col, on compte en lieues : trois pour une journée.',
        '"Orlan was to bring me the map of my borders. He stayed no longer than a cup of tea. Start with the Northern Pass, where your king’s map ends."\n\nOn this side of the pass, they count in leagues: three to a day.'),
      hint: T('La Route du Col monte du sud, passe au Poste de la Frontière, franchit le Col et redescend jusqu’à Hadrek.', 'The Pass Road climbs from the south, goes by the Border Post, crosses the Pass and runs down to Hadrek.'),
      terrain: [
        { k: 'mountain', c: [10, 62], r: [16, 10], rot: 10 }, { k: 'mountain', c: [90, 64], r: [14, 9], rot: -12 }, { k: 'mountain', c: [66, 58], r: [9, 6], rot: 20 },
        { k: 'mountain', c: [36, 62], r: [8, 5], rot: -10 }, { k: 'hill', c: [20, 18], r: [14, 8], rot: 6 }, { k: 'hill', c: [80, 20], r: [12, 7], rot: -8 },
        { k: 'forest', c: [58, 90], r: [10, 6] }, { k: 'forest', c: [12, 92], r: [9, 6] }, { k: 'field', c: [30, 10], r: [10, 5] }, { k: 'forest', c: [88, 38], r: [7, 7] }
      ],
      places: [
        { id: 'poste',   type: 'fort',    name: T('Poste de la Frontière', 'Border Post'),     truth: [48, 28] },
        { id: 'col',     type: 'col',     name: T('Col du Nord', 'Northern Pass'),             truth: [52, 58] },
        { id: 'auberge', type: 'auberge', name: T('Auberge des Deux Pays', 'Two Lands Inn'),   truth: [26, 40] },
        { id: 'tour',    type: 'tour',    name: T('Tour de Guet de Karsa', 'Karsa Watchtower'), truth: [74, 78] },
        { id: 'hadrek',  type: 'village', name: T('Hadrek', 'Hadrek'),                         truth: [30, 82] },
        { id: 'source',  type: 'source',  name: T('Source Gelée', 'Frozen Spring'),            truth: [76, 46] }
      ],
      paths: [
        { id: 'route', type: 'trail', name: T('Route du Col', 'Pass Road'), truth: [[48, 4], [48, 28], [52, 58], [30, 82]] }
      ],
      witnesses: [
        Wt('rufus', '💂', 'Rufus', 'Rufus', 'Soldat du roi', 'King’s soldier', 'Compte en journées, comme au royaume. Fiable.', 'Counts in days, as in the kingdom. Reliable.', [
          S('rel', { a: 'col', b: 'poste', cap: 'N', j: 1.5 }, 'Le Col est au nord du Poste, à une journée et demie.', 'The Pass is north of the Post, a day and a half away.'),
          S('rel', { a: 'auberge', b: 'col', cap: 'SW' }, 'L’Auberge des Deux Pays est au sud-ouest du Col.', 'The Two Lands Inn is southwest of the Pass.')
        ], 'De l’Auberge au Poste : une journée et quart, pas plus.', 'From the Inn to the Post: a day and a quarter, no more.',
        S('rel', { a: 'auberge', b: 'poste', j: 1.25, exact: true }, 'L’Auberge est à une journée et quart du Poste.', 'The Inn is a day and a quarter from the Post.')),
        Wt('ostrik', '👮', 'Ostrik', 'Ostrik', 'Douanier de Karsa', 'Karsa customs officer', 'Étranger : compte en lieues. Pointilleux et fiable.', 'A foreigner: counts in leagues. Fussy and reliable.', [
          S('rel', { a: 'tour', b: 'col', cap: 'NE', j: 1.5 }, 'La Tour de Guet est au nord-est du Col, à quatre lieues et demie.', 'The Watchtower is northeast of the Pass, four and a half leagues away.'),
          S('rel', { a: 'hadrek', b: 'col', cap: 'NW', j: 5 / 3 }, 'Hadrek est au nord-ouest du Col, à cinq lieues.', 'Hadrek is northwest of the Pass, five leagues away.'),
          S('cross', { a: ['poste', 'col'], path: 'route' }, 'La Route du Col passe par votre Poste, puis par le Col.', 'The Pass Road goes through your Post, then over the Pass.')
        ], 'De Hadrek à la Tour : six lieues et demie, plein est.', 'From Hadrek to the Tower: six and a half leagues, due east.',
        S('rel', { a: 'tour', b: 'hadrek', cap: 'E', j: 6.5 / 3, exact: true }, 'La Tour est à l’est de Hadrek, à six lieues et demie.', 'The Tower is east of Hadrek, six and a half leagues away.')),
        Wt('brigitte', '🍺', 'Brigitte', 'Brigitte', 'Aubergiste', 'Innkeeper', 'Elle a tenu une auberge au royaume, puis celle-ci : elle parle en journées.', 'She ran an inn in the kingdom, then this one: she talks in days.', [
          S('rel', { a: 'source', b: 'poste', cap: 'NE', j: 5 / 3 }, 'La Source Gelée est au nord-est du Poste, à une journée et deux tiers.', 'The Frozen Spring is northeast of the Post, a day and two thirds away.'),
          S('rel', { a: 'source', b: 'tour', cap: 'S', j: 1.5, approx: true }, 'La Source est au sud de la Tour de Guet, à peu près une journée et demie.', 'The Spring is south of the Watchtower, roughly a day and a half away.')
        ], 'Hadrek ? Au nord de chez moi, un peu plus de deux journées.', 'Hadrek? North of my place, a bit over two days.',
        S('rel', { a: 'hadrek', b: 'auberge', cap: 'N', j: 2.1, exact: true }, 'Hadrek est au nord de l’Auberge, à un peu plus de deux journées.', 'Hadrek is north of the Inn, a bit over two days away.')),
        Wt('saina', '🐎', 'Saïna', 'Saïna', 'Nomade', 'Nomad', 'Étrangère : compte en lieues. Elle a marché partout.', 'A foreigner: counts in leagues. She has walked everywhere.', [
          S('rel', { a: 'source', b: 'auberge', cap: 'E', j: 2.5 }, 'La Source Gelée est à l’est de l’Auberge, à sept lieues et demie.', 'The Frozen Spring is east of the Inn, seven and a half leagues away.'),
          S('cross', { a: 'hadrek', path: 'route' }, 'La route du col finit chez nous, à Hadrek.', 'The pass road ends with us, at Hadrek.')
        ], 'La Tour est à cinq lieues au nord de la Source, à peine.', 'The Tower is barely five leagues north of the Spring.',
        S('rel', { a: 'tour', b: 'source', cap: 'N', j: 1.6, exact: true }, 'La Tour est au nord de la Source, à cinq lieues à peine.', 'The Tower is north of the Spring, barely five leagues away.')),
        Wt('marcos', '🎩', 'Marcos', 'Marcos', 'Contrebandier', 'Smuggler', 'Toujours là où passe une frontière.', 'Always wherever a border runs.', [
          S('rel', { a: 'hadrek', b: 'col', cap: 'NE', wrong: true }, 'Hadrek ? Au nord-est du Col, derrière les rochers de la Tour.', 'Hadrek? Northeast of the Pass, behind the Tower’s rocks.'),
          S('rel', { a: 'tour', b: 'hadrek', cap: 'E' }, 'La Tour est à l’est de Hadrek, ça tout le monde le sait.', 'The Tower is east of Hadrek, everyone knows that.')
        ], 'Bon… Hadrek est au nord-ouest du Col. Mais n’allez pas fouiller les rochers à l’est.', 'Fine… Hadrek is northwest of the Pass. But don’t go poking around the rocks to the east.',
        S('rel', { a: 'hadrek', b: 'col', cap: 'NW' }, 'Hadrek est au nord-ouest du Col.', 'Hadrek is northwest of the Pass.'),
        { why: T('Marcos fait passer sa marchandise par les rochers à l’est du Col : en y plaçant Hadrek, il voulait que les douaniers cherchent ailleurs.', 'Marcos smuggles his goods through the rocks east of the Pass: by putting Hadrek there, he wanted the customs men to look elsewhere.') })
      ],
      faulty: ['marcos'],
      scouts: [
        S('rel', { a: 'auberge', b: 'poste', cap: 'NW' }, 'L’Auberge est au nord-ouest du Poste.', 'The Inn is northwest of the Post.'),
        S('rel', { a: 'source', b: 'col', cap: 'SE', j: 4 / 3 }, 'La Source est au sud-est du Col, à une journée et un tiers (quatre lieues).', 'The Spring is southeast of the Pass, a day and a third (four leagues) away.')
      ],
      outro: T('Trois lieues pour une journée. Tu parles déjà comme eux.', 'Three leagues to a day. You already talk like them.'),
      note:  T('Une même route n’a pas la même longueur dans toutes les bouches.', 'The same road is not the same length in every mouth.')
    },
    /* ───────────── 10 · Les Steppes de Karsa ───────────── */
    {
      id: 10, act: 2, scene: 'paturage', leagues: true,
      title: T('Les Steppes de Karsa', 'The Karsa Steppes'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 3, scout: 2 },
      king: T('« Des herbes à perte de vue, et des camps qui bougent avec les saisons. Fixez-moi ceux de cet été. »\n\nIci, les nomades parlent avec le soleil : le levant, c’est l’est ; le couchant, l’ouest ; le midi, le sud ; la nuit, le nord.',
        '"Grass as far as the eye can see, and camps that move with the seasons. Fix this summer’s camps for me."\n\nHere, the nomads speak with the sun: sunrise is east, sunset is west, noon is south, night is north.'),
      hint: T('La Piste des Caravanes traverse la steppe d’ouest en est : elle passe la Croisée, le Puits de Karsa et le Camp des Chevaux.', 'The Caravan Track crosses the steppe from west to east: it passes the Crossroads, the Karsa Well and the Horse Camp.'),
      terrain: [
        { k: 'field', c: [14, 86], r: [14, 9], rot: 6 }, { k: 'field', c: [60, 70], r: [12, 7], rot: -8 }, { k: 'field', c: [16, 44], r: [9, 6] },
        { k: 'field', c: [56, 10], r: [12, 6], rot: 10 }, { k: 'hill', c: [92, 34], r: [8, 12] }, { k: 'hill', c: [64, 92], r: [10, 6] },
        { k: 'marsh', c: [86, 14], r: [8, 6], rot: -14 }, { k: 'hill', c: [8, 10], r: [10, 7] }, { k: 'field', c: [38, 64], r: [7, 5], rot: 20 }
      ],
      places: [
        { id: 'aigles',  type: 'village', name: T('Camp des Aigles', 'Eagle Camp'),           truth: [20, 60] },
        { id: 'chevaux', type: 'village', name: T('Camp des Chevaux', 'Horse Camp'),          truth: [78, 58] },
        { id: 'puits',   type: 'source',  name: T('Puits de Karsa', 'Karsa Well'),            truth: [50, 50] },
        { id: 'pierres', type: 'pierres', name: T('Pierres du Ciel', 'Sky Stones'),           truth: [46, 82] },
        { id: 'lac',     type: 'lac',     name: T('Lac Amer', 'Bitter Lake'),                 truth: [72, 22] },
        { id: 'croisee', type: 'croisee', name: T('Croisée des Caravanes', 'Caravan Crossroads'), truth: [30, 28] },
        { id: 'ruines',  type: 'ruines',  name: T('Ruines de Tal', 'Ruins of Tal'),           truth: [86, 86] }
      ],
      paths: [
        { id: 'piste', type: 'road', name: T('Piste des Caravanes', 'Caravan Track'), truth: [[2, 28], [30, 28], [50, 50], [78, 58], [98, 64]] }
      ],
      witnesses: [
        Wt('saina', '🐎', 'Saïna', 'Saïna', 'Nomade', 'Nomad', 'Compte en lieues, s’oriente au soleil. Fiable.', 'Counts in leagues, steers by the sun. Reliable.', [
          S('rel', { a: 'chevaux', b: 'puits', cap: 'E', j: 1.5 }, 'Le Camp des Chevaux est à quatre lieues et demie du Puits, vers le levant.', 'The Horse Camp is four and a half leagues from the Well, towards sunrise.'),
          S('rel', { a: 'pierres', b: 'puits', cap: 'N', j: 5 / 3 }, 'Les Pierres du Ciel sont à cinq lieues du Puits, vers la nuit.', 'The Sky Stones are five leagues from the Well, towards night.')
        ], 'Les Ruines de Tal ? Quatre lieues et demie vers la nuit, depuis le Camp des Chevaux.', 'The Ruins of Tal? Four and a half leagues towards night, from the Horse Camp.',
        S('rel', { a: 'ruines', b: 'chevaux', cap: 'N', j: 1.5, exact: true }, 'Les Ruines de Tal sont au nord du Camp des Chevaux, à quatre lieues et demie.', 'The Ruins of Tal are north of the Horse Camp, four and a half leagues away.')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('order', { list: ['aigles', 'puits', 'chevaux'], axis: 'E' }, 'D’ouest en est, on trouve le Camp des Aigles, le Puits, puis le Camp des Chevaux.', 'From west to east, you find the Eagle Camp, the Well, then the Horse Camp.'),
          S('rel', { a: 'lac', b: 'puits', cap: 'SE', j: 1.75 }, 'Le Lac Amer est au sud-est du Puits, à une journée trois quarts.', 'Bitter Lake is southeast of the Well, a day and three quarters away.')
        ], 'De la Croisée au Camp des Aigles : une journée et sept dixièmes.', 'From the Crossroads to the Eagle Camp: a day and seven tenths.',
        S('rel', { a: 'croisee', b: 'aigles', j: 1.7, exact: true }, 'La Croisée est à une journée et sept dixièmes du Camp des Aigles.', 'The Crossroads is a day and seven tenths from the Eagle Camp.')),
        Wt('kesh', '🐪', 'Kesh', 'Kesh', 'Chamelier', 'Camel driver', 'Mène les caravanes. Compte en lieues, à la louche.', 'Leads the caravans. Counts in leagues, roughly.', [
          S('rel', { a: 'lac', b: 'croisee', cap: 'E', j: 2, approx: true }, 'Le Lac Amer ? Environ six lieues vers le levant, depuis la Croisée.', 'Bitter Lake? About six leagues towards sunrise, from the Crossroads.'),
          S('cross', { a: ['croisee', 'puits', 'chevaux'], path: 'piste' }, 'Ma piste passe par la Croisée, le Puits, puis le Camp des Chevaux.', 'My track goes by the Crossroads, the Well, then the Horse Camp.')
        ], 'Des Aigles aux Pierres du Ciel : cinq lieues, entre le levant et la nuit.', 'From the Eagles to the Sky Stones: five leagues, between sunrise and night.',
        S('rel', { a: 'pierres', b: 'aigles', cap: 'NE', j: 1.7, exact: true }, 'Les Pierres du Ciel sont au nord-est du Camp des Aigles, à cinq lieues.', 'The Sky Stones are northeast of the Eagle Camp, five leagues away.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('rel', { a: 'ruines', b: 'pierres', cap: 'E', j: 2 }, 'Les Ruines sont à droite des Pierres, à deux journées ! À l’est, je veux dire.', 'The Ruins are to the right of the Stones, two days away! East, I mean.')
        ], 'Le Camp des Aigles est à gauche du Puits. Euh… à l’ouest.', 'The Eagle Camp is left of the Well. Er… west.',
        S('rel', { a: 'aigles', b: 'puits', cap: 'W' }, 'Le Camp des Aigles est à l’ouest du Puits.', 'The Eagle Camp is west of the Well.')),
        Wt('oumak', '🔮', 'Oumak', 'Oumak', 'Devin', 'Seer', 'Garde les lieux sacrés. Parle par énigmes.', 'Guards the sacred places. Speaks in riddles.', [
          S('rel', { a: 'pierres', b: 'aigles', cap: 'W', wrong: true }, 'Les Pierres du Ciel se dressent au couchant du Camp des Aigles.', 'The Sky Stones rise towards sunset from the Eagle Camp.'),
          S('rel', { a: 'ruines', b: 'lac', cap: 'N', j: 10 / 3 }, 'Tal la morte est à dix lieues du Lac Amer, vers la nuit.', 'Dead Tal lies ten leagues from Bitter Lake, towards night.')
        ], 'Le ciel ne ment pas, mais moi oui. Les Pierres sont entre le levant et la nuit, depuis les Aigles.', 'The sky does not lie, but I do. The Stones are between sunrise and night, from the Eagles.',
        S('rel', { a: 'pierres', b: 'aigles', cap: 'NE' }, 'Les Pierres du Ciel sont au nord-est du Camp des Aigles.', 'The Sky Stones are northeast of the Eagle Camp.'),
        { why: T('Oumak veut garder les Pierres du Ciel à l’écart des étrangers : il les envoie au couchant, là où il n’y a que de l’herbe.', 'Oumak wants to keep the Sky Stones away from strangers: he sends them towards sunset, where there is nothing but grass.') })
      ],
      faulty: ['oumak'],
      scouts: [
        S('rel', { a: 'chevaux', b: 'lac', cap: 'N', j: 11 / 6 }, 'Le Camp des Chevaux est au nord du Lac Amer, à cinq lieues et demie.', 'The Horse Camp is north of Bitter Lake, five and a half leagues away.'),
        S('rel', { a: 'puits', b: 'croisee', cap: 'NE', j: 1.5 }, 'Le Puits est au nord-est de la Croisée, à une journée et demie.', 'The Well is northeast of the Crossroads, a day and a half away.')
      ],
      outro: T('Les camps bougeront à l’automne. Ta carte, elle, gardera cet été.', 'The camps will move in autumn. Your map will keep this summer.'),
      note:  T('Le soleil se lève pour tout le monde au même endroit.', 'The sun rises in the same place for everyone.')
    },

    /* ───────────── 11 · Le Marais des Deux Langues ───────────── */
    {
      id: 11, act: 2, scene: 'riviere', leagues: true,
      title: T('Le Marais des Deux Langues', 'The Marsh of Two Tongues'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 3, scout: 2 },
      king: T('« Une rivière lente, une langue sur chaque rive, et personne qui s’écoute. Je vous prête Nadia, mon interprète. Elle est vive. Parfois trop. »\n\nNadia traduit ceux qui ne parlent pas ta langue. Un mot mal compris suffit à retourner une carte.', '"A slow river, a language on each bank, and nobody listening. I am lending you Nadia, my interpreter. She is quick. Sometimes too quick."\n\nNadia translates for those who do not speak your language. One misheard word is enough to turn a map around.'),
      hint: T('La Lente traverse le marais du nord-ouest au sud-est. Elle passe aux Roseaux, sous le Pont de Corde, puis aux Hérons.', 'The Slow River crosses the marsh from northwest to southeast. It passes the Reeds, runs under the Rope Bridge, then reaches the Herons.'),
      terrain: [
        { k: 'marsh', c: [34, 62], r: [20, 9], rot: -36 },
        { k: 'marsh', c: [62, 40], r: [18, 9], rot: -40 },
        { k: 'marsh', c: [84, 24], r: [13, 8], rot: -28 },
        { k: 'forest', c: [14, 88], r: [10, 7], rot: 12 },
        { k: 'forest', c: [92, 88], r: [8, 7] },
        { k: 'field', c: [12, 48], r: [9, 6], rot: -14 },
        { k: 'field', c: [86, 70], r: [8, 5], rot: 10 },
        { k: 'forest', c: [30, 10], r: [11, 6], rot: -6 },
        { k: 'hill', c: [74, 10], r: [11, 5] }
      ],
      places: [
        { id: 'roseaux', type: 'pilotis', name: T('Village des Roseaux', 'Village of the Reeds'), truth: [20, 66] },
        { id: 'herons', type: 'pilotis', name: T('Village des Hérons', 'Village of the Herons'), truth: [72, 32] },
        { id: 'pont', type: 'pont', name: T('Pont de Corde', 'Rope Bridge'), truth: [46, 52] },
        { id: 'marche', type: 'marche', name: T('Marché aux Nattes', 'Mat Market'), truth: [26, 28] },
        { id: 'tour', type: 'tour', name: T('Tour des Grues', 'Crane Tower'), truth: [74, 78] },
        { id: 'source', type: 'source', name: T('Source Tiède', 'Warm Spring'), truth: [44, 84] },
        { id: 'saules', type: 'chapelle', name: T('Sanctuaire des Saules', 'Willow Shrine'), truth: [90, 54] },
        { id: 'port', type: 'port', name: T('Débarcadère', 'Landing Stage'), truth: [52, 12] }
      ],
      paths: [
        { id: 'lente', type: 'river', name: T('La Lente', 'Slow River'), truth: [[2, 80], [20, 66], [46, 52], [72, 32], [96, 20]] }
      ],
      witnesses: [
        Wt('nadia', '🗣️', 'Nadia', 'Nadia', 'Interprète', 'Interpreter', 'Parle six langues, compte en lieues. Pour elle-même, elle ne se trompe pas.', 'Speaks six languages, counts in leagues. Speaking for herself, she makes no mistakes.', [
          S('rel', { a: 'pont', b: 'roseaux', cap: 'SE', j: 1.5 }, 'Le Pont de Corde est au sud-est des Roseaux, à quatre lieues et demie.', 'The Rope Bridge is southeast of the Reeds, four and a half leagues away.'),
          S('rel', { a: 'tour', b: 'saules', cap: 'NW', j: 1.5 }, 'La Tour des Grues est au nord-ouest du Sanctuaire, à quatre lieues et demie. Je l’ai vérifié.', 'The Crane Tower is northwest of the Shrine, four and a half leagues away. I checked.')
        ], 'La Source Tiède ? Cinq lieues du Pont, au nord. Là, aucun mot à double sens.', 'The Warm Spring? Five leagues from the Bridge, to the north. No double meanings there.',
        S('rel', { a: 'source', b: 'pont', cap: 'N', j: 5 / 3, exact: true }, 'La Source Tiède ? Cinq lieues du Pont, au nord. Là, aucun mot à double sens.', 'The Warm Spring? Five leagues from the Bridge, to the north. No double meanings there.')),
        Wt('bateliere', '🚣', 'Maro', 'Maro', 'Batelière', 'Boatwoman', 'Ne parle que la langue du marais. Compte en lieues. Nadia traduit.', 'Speaks only the marsh tongue. Counts in leagues. Nadia translates.', [
          S('cross', { a: ['roseaux', 'pont', 'herons'], path: 'lente' }, 'Nadia traduit : « La Lente baigne les Roseaux, file sous le Pont et finit aux Hérons. »', 'Nadia translates: "The Slow River washes the Reeds, slips under the Bridge and ends at the Herons."'),
          S('rel', { a: 'tour', b: 'pont', cap: 'NW', j: 5.5 / 3, wrong: true }, 'Nadia traduit : « La Tour des Grues est au nord-ouest du Pont, à cinq lieues et demie. »', 'Nadia translates: "The Crane Tower is northwest of the Bridge, five and a half leagues away."'),
          S('rel', { a: 'marche', b: 'pont', cap: 'SE', j: 1.5, wrong: true }, 'Nadia traduit : « Le Marché aux Nattes ? Quatre lieues et demie du Pont, au sud-est. »', 'Nadia translates: "The Mat Market? Four and a half leagues from the Bridge, to the southeast."')
        ], 'Nadia rougit : « Elle a dit l’autre main… La Tour est au nord-est du Pont, à cinq lieues et demie. »', 'Nadia blushes: "She said the other hand… The Tower is northeast of the Bridge, five and a half leagues away."',
        S('rel', { a: 'tour', b: 'pont', cap: 'NE', j: 5.5 / 3, exact: true }, 'Nadia rougit : « Elle a dit l’autre main… La Tour est au nord-est du Pont, à cinq lieues et demie. »', 'Nadia blushes: "She said the other hand… The Tower is northeast of the Bridge, five and a half leagues away."'),
        { why: T('Maro disait vrai. Mais dans la langue du marais, un même mot dit la gauche ou la droite selon la rive où l’on se tient. Nadia a choisi la mauvaise : l’est est devenu l’ouest.', 'Maro was telling the truth. But in the marsh tongue, one word means left or right depending on which bank you stand on. Nadia picked the wrong one: east became west.') }),
        Wt('saina', '🐎', 'Saïna', 'Saïna', 'Nomade', 'Nomad', 'Compte en lieues, s’oriente au soleil. Fiable.', 'Counts in leagues, steers by the sun. Reliable.', [
          S('rel', { a: 'tour', b: 'herons', cap: 'N', j: 7 / 3 }, 'La Tour des Grues est à sept lieues des Hérons, vers la nuit.', 'The Crane Tower is seven leagues from the Herons, towards night.'),
          S('rel', { a: 'port', b: 'pont', cap: 'S', j: 2 }, 'Le Débarcadère est à six lieues du Pont, vers le midi.', 'The Landing Stage is six leagues from the Bridge, towards noon.'),
          S('order', { list: ['marche', 'pont', 'tour', 'saules'], axis: 'E' }, 'Marche vers le levant : tu verras le Marché, le Pont, la Tour, puis le Sanctuaire.', 'Walk towards sunrise: you will see the Market, the Bridge, the Tower, then the Shrine.')
        ], 'Le Marché aux Nattes ? Six lieues depuis les Roseaux, vers le midi.', 'The Mat Market? Six leagues from the Reeds, towards noon.',
        S('rel', { a: 'marche', b: 'roseaux', cap: 'S', j: 2, exact: true }, 'Le Marché aux Nattes ? Six lieues depuis les Roseaux, vers le midi.', 'The Mat Market? Six leagues from the Reeds, towards noon.')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'source', b: 'tour', cap: 'W', j: 1.5 }, 'La Source Tiède est à l’ouest de la Tour, à une journée et demie.', 'The Warm Spring is west of the Tower, a day and a half away.'),
          S('rel', { a: 'port', b: 'marche', cap: 'SE', j: 1.5 }, 'Le Débarcadère est au sud-est du Marché, à une journée et demie.', 'The Landing Stage is southeast of the Market, a day and a half away.')
        ], 'Des Hérons au Sanctuaire : une journée et demie, au nord-est.', 'From the Herons to the Shrine: a day and a half, to the northeast.',
        S('rel', { a: 'saules', b: 'herons', cap: 'NE', j: 1.5, exact: true }, 'Des Hérons au Sanctuaire : une journée et demie, au nord-est.', 'From the Herons to the Shrine: a day and a half, to the northeast.')),
        Wt('ostrik', '👮', 'Ostrik', 'Ostrik', 'Douanier de Karsa', 'Karsa customs officer', 'Étranger : compte en lieues. Pointilleux et fiable.', 'A foreigner: counts in leagues. Fussy and reliable.', [
          S('rel', { a: 'herons', b: 'pont', cap: 'SE', j: 5 / 3 }, 'Les Hérons sont au sud-est du Pont, à cinq lieues. Taxe de passage comprise.', 'The Herons are southeast of the Bridge, five leagues away. Crossing tax included.'),
          S('rel', { a: 'saules', b: 'pont', cap: 'E', j: 6.5 / 3 }, 'Le Sanctuaire des Saules est à l’est du Pont, à six lieues et demie.', 'The Willow Shrine is east of the Bridge, six and a half leagues away.')
        ], 'Le Débarcadère est au sud-ouest des Hérons, à quatre lieues. C’est inscrit au registre.', 'The Landing Stage is southwest of the Herons, four leagues away. It is in the register.',
        S('rel', { a: 'port', b: 'herons', cap: 'SW', j: 4 / 3, exact: true }, 'Le Débarcadère est au sud-ouest des Hérons, à quatre lieues. C’est inscrit au registre.', 'The Landing Stage is southwest of the Herons, four leagues away. It is in the register.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('opp', { a: 'marche', b: 'source', path: 'lente' }, 'Le Marché et la Source ne sont pas du même côté de la Lente. J’ai dû nager !', 'The Market and the Spring are not on the same side of the Slow River. I had to swim!'),
          S('rel', { a: 'source', b: 'roseaux', cap: 'NE', j: 1.5 }, 'La Source Tiède est au nord-est des Roseaux, à une journée et demie. On y met les pieds !', 'The Warm Spring is northeast of the Reeds, a day and a half away. You can dip your feet in!')
        ], 'Le Marché est à gauche des Hérons. Enfin… à l’ouest.', 'The Market is left of the Herons. I mean… west.',
        S('rel', { a: 'marche', b: 'herons', cap: 'W' }, 'Le Marché est à gauche des Hérons. Enfin… à l’ouest.', 'The Market is left of the Herons. I mean… west.'))
      ],
      faulty: ['bateliere'],
      scouts: [
        S('rel', { a: 'marche', b: 'pont', cap: 'SW', j: 1.5 }, 'Le Marché aux Nattes est au sud-ouest du Pont, à quatre lieues et demie.', 'The Mat Market is southwest of the Bridge, four and a half leagues away.'),
        S('rel', { a: 'tour', b: 'pont', cap: 'NE' }, 'La Tour des Grues est au nord-est du Pont.', 'The Crane Tower is northeast of the Bridge.')
      ],
      outro: T('Nadia note le mot dans son carnet, et le souligne deux fois.', 'Nadia writes the word in her notebook and underlines it twice.'),
      note: T('Avant de douter d’une voix, demande qui la traduit.', 'Before you doubt a voice, ask who is translating it.')
    },

    /* ───────────── 12 · Les Salines ───────────── */
    {
      id: 12, act: 2, scene: 'falaise', leagues: true,
      title: T('Les Salines', 'The Salt Pans'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 3, scout: 2 },
      king: T('« Tout y est blanc, le sol comme le ciel. Mes sauniers y perdent l’ombre, puis le compte des lieues. »\n\nLà-bas, la chaleur allonge les chemins. Quelqu’un marche sous le soleil depuis trop longtemps : ses directions sont bonnes, pas ses distances.', '"Everything there is white, ground and sky alike. My salt workers lose their shade, then their count of the leagues."\n\nOut there, the heat stretches the roads. Someone has been walking in the sun too long: the directions are right, the distances are not.'),
      hint: T('La Piste Blanche monte du sud-ouest au nord-est : Caravansérail, Grandes Salines, puis Mesa Rouge.', 'The White Track climbs from southwest to northeast: Caravanserai, Great Salt Pans, then Red Mesa.'),
      terrain: [
        { k: 'sand', c: [50, 52], r: [30, 15], rot: 14 },
        { k: 'sand', c: [24, 26], r: [17, 9], rot: -12 },
        { k: 'sand', c: [78, 20], r: [16, 9], rot: 10 },
        { k: 'hill', c: [90, 90], r: [10, 8] },
        { k: 'mountain', c: [10, 92], r: [12, 8], rot: -14 },
        { k: 'mountain', c: [30, 96], r: [10, 5], rot: 6 },
        { k: 'hill', c: [94, 52], r: [7, 10] },
        { k: 'hill', c: [56, 8], r: [12, 5], rot: -6 },
        { k: 'sand', c: [22, 62], r: [11, 8] }
      ],
      places: [
        { id: 'salines', type: 'salines', name: T('Grandes Salines', 'Great Salt Pans'), truth: [48, 50] },
        { id: 'bassins', type: 'lac', name: T('Bassins Roses', 'Pink Pools'), truth: [20, 64] },
        { id: 'mesa', type: 'mesa', name: T('Mesa Rouge', 'Red Mesa'), truth: [80, 74] },
        { id: 'oasis', type: 'source', name: T('Oasis de Naïm', 'Naïm Oasis'), truth: [72, 34] },
        { id: 'caravanserail', type: 'auberge', name: T('Caravansérail', 'Caravanserai'), truth: [34, 18] },
        { id: 'hameau', type: 'village', name: T('Hameau du Sel', 'Salt Hamlet'), truth: [14, 36] },
        { id: 'mine', type: 'mine', name: T('Mine de Gemme', 'Rock Salt Mine'), truth: [50, 84] },
        { id: 'ruines', type: 'ruines', name: T('Ruines Ensablées', 'Sunken Ruins'), truth: [90, 12] }
      ],
      paths: [
        { id: 'piste', type: 'trail', name: T('Piste Blanche', 'White Track'), truth: [[8, 2], [34, 18], [48, 50], [80, 74], [96, 88]] }
      ],
      witnesses: [
        Wt('saunier', '🧂', 'Selim', 'Selim', 'Saunier', 'Salt worker', 'Ratisse le sel du matin au soir, tête au soleil. Compte en lieues.', 'Rakes salt from dawn to dusk, head in the sun. Counts in leagues.', [
          S('rel', { a: 'oasis', b: 'salines', cap: 'SE', j: 2.5, wrong: true }, 'L’Oasis ? Sept lieues et demie depuis les Grandes Salines, au sud-est. Sans une ombre.', 'The Oasis? Seven and a half leagues from the Great Salt Pans, to the southeast. Not a scrap of shade.'),
          S('rel', { a: 'mine', b: 'salines', cap: 'N', j: 3, wrong: true }, 'La Mine est au nord des Grandes Salines, à neuf lieues, et chacune vous coûte une gourde.', 'The Mine is north of the Great Salt Pans, nine leagues away, and every league costs you a flask of water.'),
          S('rel', { a: 'mesa', b: 'salines', cap: 'NE', j: 11 / 3, wrong: true }, 'La Mesa Rouge est au nord-est des Grandes Salines. Onze lieues, au moins.', 'The Red Mesa is northeast of the Great Salt Pans. Eleven leagues, at least.')
        ], 'Il boit, s’assoit à l’ombre et recompte : « L’Oasis est à quatre lieues et demie des Grandes Salines, au sud-est. »', 'He drinks, sits in the shade and counts again: "The Oasis is four and a half leagues from the Great Salt Pans, to the southeast."',
        S('rel', { a: 'oasis', b: 'salines', cap: 'SE', j: 1.5, exact: true }, 'Il boit, s’assoit à l’ombre et recompte : « L’Oasis est à quatre lieues et demie des Grandes Salines, au sud-est. »', 'He drinks, sits in the shade and counts again: "The Oasis is four and a half leagues from the Great Salt Pans, to the southeast."'),
        { why: T('Selim n’a pas menti : la chaleur lui a fait compter sept lieues là où il y en a quatre. Ses directions étaient bonnes, toutes ses distances trop longues.', 'Selim did not lie: the heat made him count seven leagues where there are four. His directions were right, all his distances too long.') }),
        Wt('kesh', '🐪', 'Kesh', 'Kesh', 'Chamelier', 'Camel driver', 'Mène les caravanes. Compte en lieues, à la louche.', 'Leads the caravans. Counts in leagues, roughly.', [
          S('cross', { a: ['caravanserail', 'salines', 'mesa'], path: 'piste' }, 'La Piste Blanche ? Caravansérail, Grandes Salines, Mesa. Mes chameaux la font les yeux fermés.', 'The White Track? Caravanserai, Great Salt Pans, Mesa. My camels walk it with their eyes shut.'),
          S('rel', { a: 'mesa', b: 'oasis', cap: 'N', j: 2, approx: true }, 'La Mesa est à six lieues de l’Oasis, à peu près, vers la nuit.', 'The Mesa is six leagues from the Oasis, more or less, towards night.'),
          S('rel', { a: 'salines', b: 'hameau', j: 5.5 / 3 }, 'Du Hameau du Sel aux Grandes Salines, comptez cinq lieues et demie. Je pars avant l’aube.', 'From the Salt Hamlet to the Great Salt Pans, count five and a half leagues. I leave before dawn.')
        ], 'Du Caravansérail aux Grandes Salines ? Pour un homme du roi, une journée trois quarts.', 'From the Caravanserai to the Great Salt Pans? For a king’s man, a day and three quarters.',
        S('rel', { a: 'caravanserail', b: 'salines', j: 1.75, exact: true }, 'Du Caravansérail aux Grandes Salines ? Pour un homme du roi, une journée trois quarts.', 'From the Caravanserai to the Great Salt Pans? For a king’s man, a day and three quarters.')),
        Wt('saina', '🐎', 'Saïna', 'Saïna', 'Nomade', 'Nomad', 'Compte en lieues, s’oriente au soleil. Fiable.', 'Counts in leagues, steers by the sun. Reliable.', [
          S('rel', { a: 'hameau', b: 'caravanserail', cap: 'NW', j: 4 / 3 }, 'Le Hameau du Sel est à quatre lieues du Caravansérail, entre le couchant et la nuit.', 'The Salt Hamlet is four leagues from the Caravanserai, between sunset and night.'),
          S('rel', { a: 'mine', b: 'bassins', cap: 'NE', j: 5.5 / 3 }, 'La Mine est à cinq lieues et demie des Bassins Roses, entre le levant et la nuit.', 'The Mine is five and a half leagues from the Pink Pools, between sunrise and night.')
        ], 'Les Bassins Roses ? Sept lieues depuis le Caravansérail, vers la nuit.', 'The Pink Pools? Seven leagues from the Caravanserai, towards night.',
        S('rel', { a: 'bassins', b: 'caravanserail', cap: 'N', j: 7 / 3, exact: true }, 'Les Bassins Roses ? Sept lieues depuis le Caravansérail, vers la nuit.', 'The Pink Pools? Seven leagues from the Caravanserai, towards night.')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'mesa', b: 'salines', cap: 'NE', j: 2 }, 'Des Grandes Salines à la Mesa : deux journées, au nord-est. Pas un pas de plus.', 'From the Great Salt Pans to the Mesa: two days, to the northeast. Not a step more.'),
          S('rel', { a: 'ruines', b: 'caravanserail', cap: 'E', j: 2.75 }, 'Les Ruines Ensablées sont à l’est du Caravansérail, à deux journées trois quarts.', 'The Sunken Ruins are east of the Caravanserai, two days and three quarters away.')
        ], 'L’Oasis est à l’est du Hameau du Sel, à trois journées. Mesuré de nuit, au frais.', 'The Oasis is east of the Salt Hamlet, three days away. Measured at night, in the cool.',
        S('rel', { a: 'oasis', b: 'hameau', cap: 'E', j: 3, exact: true }, 'L’Oasis est à l’est du Hameau du Sel, à trois journées. Mesuré de nuit, au frais.', 'The Oasis is east of the Salt Hamlet, three days away. Measured at night, in the cool.')),
        Wt('ostrik', '👮', 'Ostrik', 'Ostrik', 'Douanier de Karsa', 'Karsa customs officer', 'Étranger : compte en lieues. Pointilleux et fiable.', 'A foreigner: counts in leagues. Fussy and reliable.', [
          S('rel', { a: 'mine', b: 'salines', cap: 'N', j: 5 / 3 }, 'La Mine est au nord des Grandes Salines. Cinq lieues, j’y ai planté les bornes moi-même.', 'The Mine is north of the Great Salt Pans. Five leagues, I set the markers myself.'),
          S('rel', { a: 'mesa', b: 'bassins', cap: 'E', j: 3 }, 'La Mesa Rouge est à l’est des Bassins Roses, à neuf lieues.', 'The Red Mesa is east of the Pink Pools, nine leagues away.')
        ], 'Les Ruines sont au sud-est de l’Oasis, à quatre lieues et demie. Fouilles interdites.', 'The Ruins are southeast of the Oasis, four and a half leagues away. Digging prohibited.',
        S('rel', { a: 'ruines', b: 'oasis', cap: 'SE', j: 1.5, exact: true }, 'Les Ruines sont au sud-est de l’Oasis, à quatre lieues et demie. Fouilles interdites.', 'The Ruins are southeast of the Oasis, four and a half leagues away. Digging prohibited.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('rel', { a: 'bassins', b: 'hameau', cap: 'N', j: 1.5 }, 'Les Bassins Roses sont au-dessus du Hameau du Sel ! Je veux dire au nord, à une journée et demie.', 'The Pink Pools are above the Salt Hamlet! I mean north, a day and a half away.'),
          S('order', { list: ['hameau', 'salines', 'oasis'], axis: 'E' }, 'D’ouest en est : le Hameau, les Grandes Salines, l’Oasis. Et là, on boit !', 'From west to east: the Hamlet, the Great Salt Pans, the Oasis. And then you drink!')
        ], 'Les Ruines, c’est tout en bas de la Mesa : trois journées et quart, au sud.', 'The Ruins are way down below the Mesa: three days and a quarter, to the south.',
        S('rel', { a: 'ruines', b: 'mesa', cap: 'S', j: 3.25, exact: true }, 'Les Ruines, c’est tout en bas de la Mesa : trois journées et quart, au sud.', 'The Ruins are way down below the Mesa: three days and a quarter, to the south.'))
      ],
      faulty: ['saunier'],
      scouts: [
        S('rel', { a: 'bassins', b: 'salines', j: 1.5 }, 'Les Bassins Roses sont à quatre lieues et demie des Grandes Salines.', 'The Pink Pools are four and a half leagues from the Great Salt Pans.'),
        S('rel', { a: 'mesa', b: 'salines', cap: 'NE', j: 2 }, 'La Mesa est au nord-est des Grandes Salines, à six lieues.', 'The Mesa is northeast of the Great Salt Pans, six leagues away.')
      ],
      outro: T('Selim regarde ta carte : « Si près que ça ? J’ai marché pour rien, alors. »', 'Selim looks at your map: "That close? Then I walked for nothing."'),
      note: T('Une erreur toujours pareille n’est plus une erreur : c’est une mesure.', 'A mistake that never changes is no longer a mistake: it is a measure.')
    },

    /* ───────────── 13 · La Cité-Pont ───────────── */
    {
      id: 13, act: 2, scene: 'riviere', leagues: true,
      title: T('La Cité-Pont', 'The Bridge City'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 4, scout: 2 },
      king: T('« Ma plus belle ville n’est sur aucune rive : elle est sur les deux. Le fleuve passe dessous, la route passe dessus, et le péage passe avant tout. »\n\nDeux tracés se croisent ici. Trace-les tôt : beaucoup de témoins parlent des rives.', '"My finest city stands on neither bank: it stands on both. The river runs beneath, the road runs above, and the toll comes before everything."\n\nTwo lines cross here. Draw them early: many witnesses talk about the banks.'),
      hint: T('Le Grand Fleuve descend de l’ouest vers le sud-est : Fort de l’Amont, Cité-Pont, Port aux Barges. La Route des Marchands monte du sud-ouest : Auberge, Cité-Pont, Tour du Péage.', 'The Great River flows from the west to the southeast: Upstream Fort, Bridge City, Barge Harbour. The Merchants’ Road climbs from the southwest: Inn, Bridge City, Toll Tower.'),
      terrain: [
        { k: 'field', c: [12, 30], r: [11, 8], rot: 10 },
        { k: 'field', c: [46, 10], r: [10, 6], rot: -8 },
        { k: 'field', c: [80, 84], r: [11, 7], rot: -10 },
        { k: 'forest', c: [38, 92], r: [10, 6] },
        { k: 'hill', c: [94, 92], r: [8, 7] },
        { k: 'hill', c: [6, 78], r: [7, 6] },
        { k: 'forest', c: [92, 10], r: [9, 7] },
        { k: 'marsh', c: [60, 38], r: [9, 5], rot: -24 },
        { k: 'forest', c: [50, 28], r: [7, 5], rot: 14 }
      ],
      places: [
        { id: 'cite', type: 'cite_pont', name: T('Cité-Pont', 'Bridge City'), truth: [50, 50] },
        { id: 'port', type: 'port', name: T('Port aux Barges', 'Barge Harbour'), truth: [76, 40] },
        { id: 'marche', type: 'marche', name: T('Marché Couvert', 'Covered Market'), truth: [38, 72] },
        { id: 'tour', type: 'tour', name: T('Tour du Péage', 'Toll Tower'), truth: [60, 78] },
        { id: 'fort', type: 'fort', name: T('Fort de l’Amont', 'Upstream Fort'), truth: [16, 62] },
        { id: 'auberge', type: 'auberge', name: T('Auberge du Passeur', 'Ferryman’s Inn'), truth: [30, 26] },
        { id: 'ferme', type: 'ferme', name: T('Ferme des Limons', 'Silt Farm'), truth: [66, 14] },
        { id: 'chapelle', type: 'chapelle', name: T('Chapelle des Noyés', 'Chapel of the Drowned'), truth: [90, 64] },
        { id: 'tisserands', type: 'village', name: T('Bourg des Tisserands', 'Weavers’ Town'), truth: [14, 90] }
      ],
      paths: [
        { id: 'fleuve', type: 'river', name: T('Grand Fleuve', 'Great River'), truth: [[2, 68], [16, 62], [50, 50], [76, 40], [98, 26]] },
        { id: 'route', type: 'road', name: T('Route des Marchands', 'Merchants’ Road'), truth: [[16, 4], [30, 26], [50, 50], [60, 78], [66, 98]] }
      ],
      witnesses: [
        Wt('bateliere', '🚣', 'Maro', 'Maro', 'Batelière', 'Boatwoman', 'Elle a appris ta langue. Compte en lieues, connaît chaque berge. Fiable.', 'She has learned your language. Counts in leagues, knows every bank. Reliable.', [
          S('cross', { a: ['fort', 'cite', 'port'], path: 'fleuve' }, 'Le Grand Fleuve lèche le Fort, passe sous la Cité-Pont et s’élargit au Port aux Barges.', 'The Great River laps at the Fort, runs under Bridge City and widens at Barge Harbour.'),
          S('rel', { a: 'port', b: 'chapelle', cap: 'SW', j: 4 / 3 }, 'Le Port aux Barges est au sud-ouest de la Chapelle, à quatre lieues.', 'Barge Harbour is southwest of the Chapel, four leagues away.')
        ], 'Du Fort à la Cité-Pont, on descend cinq lieues et demie. Le Fort est à l’ouest.', 'From the Fort down to Bridge City it is five and a half leagues. The Fort lies to the west.',
        S('rel', { a: 'fort', b: 'cite', cap: 'W', j: 5.5 / 3, exact: true }, 'Du Fort à la Cité-Pont, on descend cinq lieues et demie. Le Fort est à l’ouest.', 'From the Fort down to Bridge City it is five and a half leagues. The Fort lies to the west.')),
        Wt('ostrik', '👮', 'Ostrik', 'Ostrik', 'Douanier de Karsa', 'Karsa customs officer', 'Étranger : compte en lieues. Pointilleux et fiable.', 'A foreigner: counts in leagues. Fussy and reliable.', [
          S('cross', { a: ['auberge', 'cite', 'tour'], path: 'route' }, 'La Route des Marchands : Auberge du Passeur, Cité-Pont, Tour du Péage. On paie aux trois.', 'The Merchants’ Road: Ferryman’s Inn, Bridge City, Toll Tower. You pay at all three.'),
          S('rel', { a: 'tour', b: 'marche', cap: 'E', j: 3.5 / 3 }, 'La Tour du Péage est à l’est du Marché, à trois lieues et demie.', 'The Toll Tower is east of the Market, three and a half leagues away.')
        ], 'De l’Auberge à la Tour du Péage : neuf lieues. La Tour est au nord-est.', 'From the Inn to the Toll Tower: nine leagues. The Tower lies to the northeast.',
        S('rel', { a: 'tour', b: 'auberge', cap: 'NE', j: 3, exact: true }, 'De l’Auberge à la Tour du Péage : neuf lieues. La Tour est au nord-est.', 'From the Inn to the Toll Tower: nine leagues. The Tower lies to the northeast.')),
        Wt('kesh', '🐪', 'Kesh', 'Kesh', 'Chamelier', 'Camel driver', 'Mène les caravanes. Compte en lieues, à la louche.', 'Leads the caravans. Counts in leagues, roughly.', [
          S('rel', { a: 'tour', b: 'cite', cap: 'S', j: 1.5, wrong: true }, 'La Tour du Péage ? Quatre lieues et demie de la Cité-Pont, vers le midi. Inutile de passer par le nord.', 'The Toll Tower? Four and a half leagues from Bridge City, towards noon. No need to go north.'),
          S('rel', { a: 'port', b: 'auberge', cap: 'E', j: 7 / 3 }, 'Le Port aux Barges est à sept lieues de l’Auberge, vers le levant.', 'Barge Harbour is seven leagues from the Inn, towards sunrise.'),
          S('rel', { a: 'tour', b: 'ferme', cap: 'W', j: 5 / 3, wrong: true }, 'La Tour est à cinq lieues de la Ferme des Limons, vers le couchant. Vous ne pouvez pas la rater.', 'The Tower is five leagues from Silt Farm, towards sunset. You cannot miss it.')
        ], 'Le péage se paie au chameau, et j’en ai trente… La Tour est au nord de la Cité-Pont, à quatre lieues et demie.', 'The toll is paid per camel, and I have thirty… The Tower is north of Bridge City, four and a half leagues away.',
        S('rel', { a: 'tour', b: 'cite', cap: 'N', j: 1.5, exact: true }, 'Le péage se paie au chameau, et j’en ai trente… La Tour est au nord de la Cité-Pont, à quatre lieues et demie.', 'The toll is paid per camel, and I have thirty… The Tower is north of Bridge City, four and a half leagues away.'),
        { why: T('Kesh cherche à faire entrer sa caravane sans payer : en plaçant la Tour du Péage au sud, il espérait que personne ne surveille la route du nord.', 'Kesh is trying to bring in his caravan without paying: by putting the Toll Tower to the south, he hoped nobody would watch the north road.') }),
        Wt('bartolo', '🧔', 'Bartolo', 'Bartolo', 'Marchand', 'Merchant', 'Venu du royaume : parle en journées, et en rajoute environ 30 %.', 'From the kingdom: talks in days, and adds about 30%.', [
          S('rel', { a: 'marche', b: 'auberge', cap: 'N', j: 3 }, 'Le Marché Couvert est au nord de l’Auberge. Trois journées, avec mes ballots !', 'The Covered Market is north of the Inn. Three days, with all my bundles!'),
          S('opp', { a: 'marche', b: 'auberge', path: 'fleuve' }, 'Pour aller de l’Auberge au Marché, il faut franchir le Grand Fleuve. Et payer.', 'To get from the Inn to the Market, you have to cross the Great River. And pay.')
        ], 'J’achète mon drap au Bourg des Tisserands. Le Marché est au sud-est du Bourg, à une journée et demie, sans arrondir.', 'I buy my cloth in Weavers’ Town. The Market is southeast of the Town, a day and a half away, no rounding.',
        S('rel', { a: 'marche', b: 'tisserands', cap: 'SE', j: 1.5, exact: true }, 'J’achète mon drap au Bourg des Tisserands. Le Marché est au sud-est du Bourg, à une journée et demie, sans arrondir.', 'I buy my cloth in Weavers’ Town. The Market is southeast of the Town, a day and a half away, no rounding.'),
        { bias: { dist: 1.3 } }),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'ferme', b: 'fort', cap: 'SE', j: 3.5 }, 'La Ferme des Limons est au sud-est du Fort de l’Amont, à trois journées et demie.', 'Silt Farm is southeast of the Upstream Fort, three days and a half away.'),
          S('rel', { a: 'marche', b: 'cite', cap: 'NW', j: 1.25 }, 'Le Marché est au nord-ouest de la Cité-Pont, à une journée et quart.', 'The Market is northwest of Bridge City, a day and a quarter away.')
        ], 'De la Ferme à la Tour du Péage : trois journées et quart. La Tour est au nord, tout droit.', 'From the Farm to the Toll Tower: three days and a quarter. The Tower lies due north.',
        S('rel', { a: 'tour', b: 'ferme', cap: 'N', j: 3.25, exact: true }, 'De la Ferme à la Tour du Péage : trois journées et quart. La Tour est au nord, tout droit.', 'From the Farm to the Toll Tower: three days and a quarter. The Tower lies due north.')),
        Wt('saina', '🐎', 'Saïna', 'Saïna', 'Nomade', 'Nomad', 'Compte en lieues, s’oriente au soleil. Fiable.', 'Counts in leagues, steers by the sun. Reliable.', [
          S('rel', { a: 'tisserands', b: 'fort', cap: 'N', j: 4 / 3 }, 'Le Bourg des Tisserands est à quatre lieues du Fort, vers la nuit.', 'Weavers’ Town is four leagues from the Fort, towards night.'),
          S('opp', { a: 'chapelle', b: 'ferme', path: 'fleuve' }, 'La Chapelle et la Ferme se regardent par-dessus le Grand Fleuve.', 'The Chapel and the Farm face each other across the Great River.')
        ], 'La Chapelle des Noyés ? Huit lieues depuis le Marché, vers le levant.', 'The Chapel of the Drowned? Eight leagues from the Market, towards sunrise.',
        S('rel', { a: 'chapelle', b: 'marche', cap: 'E', j: 8 / 3, exact: true }, 'La Chapelle des Noyés ? Huit lieues depuis le Marché, vers le levant.', 'The Chapel of the Drowned? Eight leagues from the Market, towards sunrise.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('rel', { a: 'auberge', b: 'cite', cap: 'SW', j: 1.5 }, 'L’Auberge du Passeur est au sud-ouest de la Cité-Pont, à une journée et demie. On y mange bien !', 'The Ferryman’s Inn is southwest of Bridge City, a day and a half away. The food is good!'),
          S('opp', { a: 'tisserands', b: 'chapelle', path: 'route' }, 'Le Bourg des Tisserands et la Chapelle ? Un de chaque côté de la Route des Marchands !', 'Weavers’ Town and the Chapel? One on each side of the Merchants’ Road!')
        ], 'La Ferme des Limons est en dessous du Port : une journée et demie, au sud.', 'Silt Farm is below the Harbour: a day and a half, to the south.',
        S('rel', { a: 'ferme', b: 'port', cap: 'S', j: 1.5, exact: true }, 'La Ferme des Limons est en dessous du Port : une journée et demie, au sud.', 'Silt Farm is below the Harbour: a day and a half, to the south.'))
      ],
      faulty: ['kesh'],
      scouts: [
        S('rel', { a: 'tour', b: 'auberge', cap: 'NE' }, 'La Tour du Péage est au nord-est de l’Auberge.', 'The Toll Tower is northeast of the Inn.'),
        S('rel', { a: 'fort', b: 'chapelle', cap: 'W', j: 11 / 3 }, 'Le Fort est à l’ouest de la Chapelle, à onze lieues.', 'The Fort is west of the Chapel, eleven leagues away.')
      ],
      outro: T('Ostrik affiche ta carte au péage. Kesh fait demi-tour.', 'Ostrik pins your map up at the toll. Kesh turns back.'),
      note: T('Deux lignes qui se croisent en disent plus que dix lieux.', 'Two lines that cross say more than ten places.')
    },

    /* ───────────── 14 · Les Vignes de Montclair ───────────── */
    {
      id: 14, act: 2, scene: 'paturage', leagues: true,
      title: T('Les Vignes de Montclair', 'The Vineyards of Montclair'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 4, scout: 2 },
      king: T('« Montclair fait le seul vin qui passe mon col sans tourner. Chaque vigneron jure que ses vignes voient le soleil en premier. Départagez-les. »\n\nIci, on range les lieux comme les rangs de vigne : d’ouest en est, ou du sud au nord.', '"Montclair makes the only wine that crosses my pass without turning. Every grower swears their vines see the sun first. Settle it."\n\nHere, people line up places like rows of vines: from west to east, or from south to north.'),
      hint: T('Le Chemin des Crus monte du Bourg au Vieux Pressoir, passe au Domaine de Montclair et file à l’est vers les Coteaux de Sarment.', 'The Vintage Way climbs from the Town to the Old Press, goes by the Montclair Estate and runs east to the Sarment Slopes.'),
      terrain: [
        { k: 'hill', c: [46, 78], r: [16, 6], rot: 6 },
        { k: 'hill', c: [22, 56], r: [9, 5], rot: -20 },
        { k: 'hill', c: [64, 52], r: [12, 6], rot: 10 },
        { k: 'hill', c: [92, 84], r: [8, 9] },
        { k: 'field', c: [14, 24], r: [12, 10], rot: 12 },
        { k: 'field', c: [68, 14], r: [11, 7], rot: -10 },
        { k: 'forest', c: [10, 92], r: [8, 6] },
        { k: 'forest', c: [92, 46], r: [7, 8] },
        { k: 'field', c: [46, 28], r: [8, 5] }
      ],
      places: [
        { id: 'domaine', type: 'ferme', name: T('Domaine de Montclair', 'Montclair Estate'), truth: [48, 60] },
        { id: 'pressoir', type: 'pressoir', name: T('Vieux Pressoir', 'Old Press'), truth: [28, 42] },
        { id: 'clos', type: 'vignes', name: T('Clos d’Anselme', 'Anselme’s Vineyard'), truth: [12, 68] },
        { id: 'coteaux', type: 'vignes', name: T('Coteaux de Sarment', 'Sarment Slopes'), truth: [80, 64] },
        { id: 'caves', type: 'mine', name: T('Caves de Craie', 'Chalk Cellars'), truth: [62, 36] },
        { id: 'chapelle', type: 'chapelle', name: T('Chapelle Saint-Vernis', 'Saint Vernis Chapel'), truth: [32, 88] },
        { id: 'bourg', type: 'village', name: T('Bourg-les-Treilles', 'Trellis Town'), truth: [44, 12] },
        { id: 'butte', type: 'colline', name: T('Butte aux Grives', 'Thrush Hill'), truth: [88, 26] },
        { id: 'fontaine', type: 'source', name: T('Fontaine aux Moines', 'Monks’ Fountain'), truth: [66, 88] }
      ],
      paths: [
        { id: 'chemin', type: 'road', name: T('Chemin des Crus', 'Vintage Way'), truth: [[46, 2], [44, 12], [28, 42], [48, 60], [80, 64], [98, 72]] }
      ],
      witnesses: [
        Wt('vigneron', '🍇', 'Anselme', 'Anselme', 'Vigneron', 'Winegrower', 'Généreux avec son vin, un peu moins avec la vérité. Compte en lieues.', 'Generous with his wine, a little less with the truth. Counts in leagues.', [
          S('order', { list: ['domaine', 'coteaux', 'clos'], axis: 'E', wrong: true }, 'D’ouest en est : le Domaine, les Coteaux de Sarment, puis mon Clos. Le premier au soleil !', 'From west to east: the Estate, the Sarment Slopes, then my own Vineyard. First in the sun!'),
          S('cross', { a: ['bourg', 'pressoir', 'domaine', 'coteaux'], path: 'chemin' }, 'Le Chemin des Crus passe par le Bourg, le Pressoir, le Domaine et les Coteaux. Jamais chez moi, une honte.', 'The Vintage Way goes by the Town, the Press, the Estate and the Slopes. Never past my place, a disgrace.'),
          S('rel', { a: 'clos', b: 'fontaine', cap: 'E', j: 4 / 3, wrong: true }, 'Mon Clos est à l’est de la Fontaine aux Moines, à quatre lieues.', 'My Vineyard is east of the Monks’ Fountain, four leagues away.')
        ], 'Goûtez d’abord… Bon. Mon Clos est au nord-ouest du Pressoir, à quatre lieues et demie. Le soleil y vient quand il peut.', 'Taste it first… Fine. My Vineyard is northwest of the Press, four and a half leagues away. The sun gets there when it can.',
        S('rel', { a: 'clos', b: 'pressoir', cap: 'NW', j: 1.5, exact: true }, 'Goûtez d’abord… Bon. Mon Clos est au nord-ouest du Pressoir, à quatre lieues et demie. Le soleil y vient quand il peut.', 'Taste it first… Fine. My Vineyard is northwest of the Press, four and a half leagues away. The sun gets there when it can.'),
        { why: T('Le « vin du matin » se vend le double. Anselme a déplacé son Clos à l’est, là où le soleil se lève. Ses vignes sont les plus à l’ouest de Montclair.', '"Morning wine" sells for twice the price. Anselme moved his Vineyard to the east, where the sun rises. His vines are the westernmost in Montclair.') }),
        Wt('brigitte', '🍺', 'Brigitte', 'Brigitte', 'Aubergiste', 'Innkeeper', 'Elle suit le bon vin jusqu’ici. Parle en journées. Fiable.', 'She follows good wine all the way here. Talks in days. Reliable.', [
          S('order', { list: ['bourg', 'pressoir', 'domaine', 'chapelle'], axis: 'N' }, 'Du sud au nord, on trouve le Bourg, le Pressoir, le Domaine, puis la Chapelle.', 'From south to north, you find the Town, the Press, the Estate, then the Chapel.'),
          S('rel', { a: 'bourg', b: 'pressoir', cap: 'SE', j: 1.75 }, 'Le Bourg est au sud-est du Pressoir, à une journée trois quarts.', 'The Town is southeast of the Press, a day and three quarters away.')
        ], 'Je descends chercher mes fûts aux Caves. Elles sont au nord-est du Bourg, à une journée et demie.', 'I fetch my barrels from the Cellars. They are northeast of the Town, a day and a half away.',
        S('rel', { a: 'caves', b: 'bourg', cap: 'NE', j: 1.5, exact: true }, 'Je descends chercher mes fûts aux Caves. Elles sont au nord-est du Bourg, à une journée et demie.', 'I fetch my barrels from the Cellars. They are northeast of the Town, a day and a half away.')),
        Wt('ostrik', '👮', 'Ostrik', 'Ostrik', 'Douanier de Karsa', 'Karsa customs officer', 'Étranger : compte en lieues. Pointilleux et fiable.', 'A foreigner: counts in leagues. Fussy and reliable.', [
          S('order', { list: ['clos', 'domaine', 'coteaux'], axis: 'E' }, 'D’ouest en est, registre des taxes : Clos d’Anselme, Domaine, Coteaux.', 'From west to east, as in the tax register: Anselme’s Vineyard, the Estate, the Slopes.'),
          S('rel', { a: 'butte', b: 'coteaux', cap: 'S', j: 2 }, 'La Butte aux Grives est au sud des Coteaux, à six lieues.', 'Thrush Hill is south of the Slopes, six leagues away.')
        ], 'La Fontaine aux Moines est au nord-ouest des Coteaux, à quatre lieues. L’eau, elle, n’est pas taxée.', 'The Monks’ Fountain is northwest of the Slopes, four leagues away. Water is not taxed.',
        S('rel', { a: 'fontaine', b: 'coteaux', cap: 'NW', j: 4 / 3, exact: true }, 'La Fontaine aux Moines est au nord-ouest des Coteaux, à quatre lieues. L’eau, elle, n’est pas taxée.', 'The Monks’ Fountain is northwest of the Slopes, four leagues away. Water is not taxed.')),
        Wt('bartolo', '🧔', 'Bartolo', 'Bartolo', 'Marchand', 'Merchant', 'Venu du royaume : parle en journées, et en rajoute environ 30 %.', 'From the kingdom: talks in days, and adds about 30%.', [
          S('rel', { a: 'caves', b: 'pressoir', cap: 'E', j: 2.25 }, 'Les Caves de Craie sont à l’est du Pressoir. Deux journées et quart, et sans goûter !', 'The Chalk Cellars are east of the Press. Two days and a quarter, without a single tasting!'),
          S('order', { list: ['pressoir', 'caves', 'butte'], axis: 'E' }, 'D’ouest en est, mes trois arrêts : le Pressoir, les Caves, la Butte aux Grives.', 'From west to east, my three stops: the Press, the Cellars, Thrush Hill.')
        ], 'Des Coteaux aux Caves : une journée trois quarts. Elles sont au sud-ouest. Prix d’ami.', 'From the Slopes to the Cellars: a day and three quarters. They lie to the southwest. Friend’s price.',
        S('rel', { a: 'caves', b: 'coteaux', cap: 'SW', j: 1.75, exact: true }, 'Des Coteaux aux Caves : une journée trois quarts. Elles sont au sud-ouest. Prix d’ami.', 'From the Slopes to the Cellars: a day and three quarters. They lie to the southwest. Friend’s price.'),
        { bias: { dist: 1.3 } }),
        Wt('saina', '🐎', 'Saïna', 'Saïna', 'Nomade', 'Nomad', 'Compte en lieues, s’oriente au soleil. Fiable.', 'Counts in leagues, steers by the sun. Reliable.', [
          S('rel', { a: 'chapelle', b: 'clos', cap: 'NE', j: 4 / 3 }, 'La Chapelle est à quatre lieues du Clos d’Anselme, entre le levant et la nuit.', 'The Chapel is four leagues from Anselme’s Vineyard, between sunrise and night.'),
          S('rel', { a: 'fontaine', b: 'chapelle', cap: 'E', j: 5 / 3 }, 'La Fontaine aux Moines est à cinq lieues de la Chapelle, vers le levant.', 'The Monks’ Fountain is five leagues from the Chapel, towards sunrise.')
        ], 'La Butte aux Grives ? Sept lieues depuis le Bourg, vers le levant, un peu vers la nuit.', 'Thrush Hill? Seven leagues from the Town, towards sunrise, leaning a little towards night.',
        S('rel', { a: 'butte', b: 'bourg', cap: 'E', j: 7 / 3, exact: true }, 'La Butte aux Grives ? Sept lieues depuis le Bourg, vers le levant, un peu vers la nuit.', 'Thrush Hill? Seven leagues from the Town, towards sunrise, leaning a little towards night.')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'domaine', b: 'fontaine', cap: 'SW', j: 1.75 }, 'Le Domaine de Montclair est au sud-ouest de la Fontaine, à une journée trois quarts.', 'The Montclair Estate is southwest of the Fountain, a day and three quarters away.'),
          S('order', { list: ['butte', 'caves', 'domaine', 'fontaine'], axis: 'N' }, 'Du sud au nord, à la lunette : la Butte, les Caves, le Domaine, la Fontaine.', 'From south to north, through the spyglass: the Hill, the Cellars, the Estate, the Fountain.')
        ], 'Du Domaine aux Coteaux : une journée et demie, plein est.', 'From the Estate to the Slopes: a day and a half, due east.',
        S('rel', { a: 'coteaux', b: 'domaine', cap: 'E', j: 1.5, exact: true }, 'Du Domaine aux Coteaux : une journée et demie, plein est.', 'From the Estate to the Slopes: a day and a half, due east.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('rel', { a: 'pressoir', b: 'domaine', cap: 'SW', j: 1.25 }, 'Le Vieux Pressoir est au sud-ouest du Domaine, à une journée et quart. Ça sent le raisin !', 'The Old Press is southwest of the Estate, a day and a quarter away. It smells of grapes!')
        ], 'Le Clos d’Anselme ? À gauche du Domaine, une journée trois quarts. J’ai compté mes pas !', 'Anselme’s Vineyard? Left of the Estate, a day and three quarters. I counted my steps!',
        S('rel', { a: 'clos', b: 'domaine', cap: 'W', j: 1.75, exact: true }, 'Le Clos d’Anselme ? À gauche du Domaine, une journée trois quarts. J’ai compté mes pas !', 'Anselme’s Vineyard? Left of the Estate, a day and three quarters. I counted my steps!'))
      ],
      faulty: ['vigneron'],
      scouts: [
        S('rel', { a: 'clos', b: 'pressoir', cap: 'NW' }, 'Le Clos d’Anselme est au nord-ouest du Pressoir.', 'Anselme’s Vineyard is northwest of the Press.'),
        S('rel', { a: 'chapelle', b: 'domaine', cap: 'NW', j: 5 / 3 }, 'La Chapelle est au nord-ouest du Domaine, à cinq lieues.', 'The Chapel is northwest of the Estate, five leagues away.')
      ],
      outro: T('Anselme change ses étiquettes : « Vin du soir ». Il se vend encore mieux.', 'Anselme changes his labels: "Evening wine". It sells even better.'),
      note: T('Quand on te donne un ordre, regarde qui s’est mis au bout.', 'When someone gives you an order of places, see who put themselves at the end.')
    },

    /* ───────────── 15 · La Mer Intérieure ───────────── */
    {
      id: 15, act: 2, scene: 'iles', leagues: true,
      title: T('La Mer Intérieure', 'The Inland Sea'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 4, scout: 3 },
      king: T('« Ce n’est pas une mer, mais ne le dites pas aux pêcheurs. Faites-en le tour : ma carte en a besoin, et Orlan, lui, n’a pas eu cette patience. »\n\nLa Rive se trace d’un seul trait : fais le tour et reviens à ton point de départ.', '"It is not a sea, but do not tell the fishermen. Go all the way around it: my map needs it, and Orlan did not have the patience."\n\nThe Shore is drawn in one stroke: go all the way around and come back to where you started.'),
      hint: T('La Rive fait le tour de l’eau. Six lieux la touchent : les Pilotis, l’Anse, le Fanal, le Grand Port, Sable-d’Or et les Barques.', 'The Shore runs all around the water. Six places touch it: the Stilts, the Cove, the Beacon, the Great Harbour, Goldsand and the Boats.'),
      terrain: [
        { k: 'water', poly: [[14,52],[20,68],[38,78],[52,81],[66,78],[78,68],[84,54],[80,38],[70,26],[50,21],[32,26],[19,38]] },
        { k: 'hill', c: [8, 18], r: [9, 9] },
        { k: 'hill', c: [90, 10], r: [9, 7], rot: -10 },
        { k: 'field', c: [30, 94], r: [10, 5] },
        { k: 'field', c: [94, 30], r: [6, 9] },
        { k: 'forest', c: [28, 8], r: [9, 5], rot: 8 },
        { k: 'forest', c: [62, 94], r: [9, 5] },
        { k: 'mountain', c: [76, 8], r: [8, 5] }
      ],
      places: [
        { id: 'anse', type: 'peche', name: T('Anse aux Filets', 'Net Cove'), truth: [38, 78] },
        { id: 'port', type: 'port', name: T('Grand Port', 'Great Harbour'), truth: [84, 54] },
        { id: 'sable', type: 'village', name: T('Sable-d’Or', 'Goldsand'), truth: [70, 26] },
        { id: 'barques', type: 'peche', name: T('Barques Bleues', 'Blue Boats'), truth: [32, 26] },
        { id: 'pilotis', type: 'pilotis', name: T('Pilotis de Vase', 'Mud Stilts'), truth: [14, 52] },
        { id: 'fanal', type: 'tour', name: T('Fanal de Karsa', 'Karsa Beacon'), truth: [66, 78] },
        { id: 'ilot', type: 'chapelle', name: T('Îlot de la Veilleuse', 'Nightlight Islet'), truth: [48, 52] },
        { id: 'salines', type: 'salines', name: T('Petites Salines', 'Little Salt Pans'), truth: [90, 88] },
        { id: 'ocre', type: 'mine', name: T('Carrière d’Ocre', 'Ochre Quarry'), truth: [52, 6] },
        { id: 'vignes', type: 'vignes', name: T('Vignes du Lac', 'Lake Vineyard'), truth: [10, 86] }
      ],
      paths: [
        { id: 'rive', type: 'coast', name: T('La Rive', 'The Shore'), truth: [[14, 52], [20, 68], [38, 78], [52, 81], [66, 78], [78, 68], [84, 54], [80, 38], [70, 26], [50, 21], [32, 26], [19, 38], [14, 52]] }
      ],
      witnesses: [
        Wt('bateliere', '🚣', 'Maro', 'Maro', 'Batelière', 'Boatwoman', 'Elle a appris ta langue. Compte en lieues, connaît chaque berge. Fiable.', 'She has learned your language. Counts in leagues, knows every bank. Reliable.', [
          S('cross', { a: ['pilotis', 'anse', 'fanal'], path: 'rive' }, 'La Rive touche les Pilotis de Vase, l’Anse aux Filets, puis le Fanal.', 'The Shore touches the Mud Stilts, Net Cove, then the Beacon.'),
          S('rel', { a: 'ilot', b: 'port', cap: 'W', j: 5.5 / 3 }, 'Du Grand Port à l’Îlot ? Cinq lieues et demie, j’en ai encore mal aux bras. L’Îlot est à l’ouest.', 'From the Great Harbour to the Islet? Five and a half leagues, my arms still ache. The Islet lies to the west.')
        ], 'L’Îlot de la Veilleuse est à l’est des Pilotis, à cinq lieues de rame.', 'Nightlight Islet is east of the Stilts, five leagues of rowing away.',
        S('rel', { a: 'ilot', b: 'pilotis', cap: 'E', j: 5 / 3, exact: true }, 'L’Îlot de la Veilleuse est à l’est des Pilotis, à cinq lieues de rame.', 'Nightlight Islet is east of the Stilts, five leagues of rowing away.')),
        Wt('yann', '⚓', 'Yann', 'Yann', 'Marin', 'Sailor', 'Marin du royaume : parle en journées. Vexé qu’on appelle ça une mer.', 'Sailor from the kingdom: talks in days. Offended that anyone calls this a sea.', [
          S('rel', { a: 'ilot', b: 'port', cap: 'W', near: true, wrong: true }, 'L’Îlot ? Tout près du Grand Port, à l’ouest. Un enfant le verrait, même de nuit !', 'The Islet? Right by the Great Harbour, to the west. A child could see it, even at night!'),
          S('cross', { a: ['port', 'sable', 'barques'], path: 'rive' }, 'J’ai longé la Rive : Grand Port, Sable-d’Or, Barques Bleues. Une flaque, votre mer.', 'I followed the Shore: Great Harbour, Goldsand, Blue Boats. A puddle, this sea of yours.'),
          S('rel', { a: 'fanal', b: 'port', cap: 'S', j: 1.5, wrong: true }, 'Le Fanal est au sud du Grand Port, à une journée et demie. Il éclaire tout de travers, d’ailleurs.', 'The Beacon is south of the Great Harbour, a day and a half away. It shines all crooked, too.')
        ], 'C’est bon, c’est bon… Le Fanal est au nord-ouest du Grand Port, à une journée et demie. Et il éclaire très bien.', 'All right, all right… The Beacon is northwest of the Great Harbour, a day and a half away. And it shines just fine.',
        S('rel', { a: 'fanal', b: 'port', cap: 'NW', j: 1.5, exact: true }, 'C’est bon, c’est bon… Le Fanal est au nord-ouest du Grand Port, à une journée et demie. Et il éclaire très bien.', 'All right, all right… The Beacon is northwest of the Great Harbour, a day and a half away. And it shines just fine.'),
        { why: T('Yann a échoué sa barque sur l’Îlot en pleine nuit. Plutôt que de l’avouer, il rapproche l’Îlot du port et déplace le Fanal, pour accuser la lumière.', 'Yann ran his boat aground on the Islet in the middle of the night. Rather than admit it, he moves the Islet closer to the harbour and shifts the Beacon, to blame the light.') }),
        Wt('saunier', '🧂', 'Selim', 'Selim', 'Saunier', 'Salt worker', 'Loin des salines, il a retrouvé le compte juste. Parle en lieues. Fiable.', 'Away from the salt pans, his count is right again. Talks in leagues. Reliable.', [
          S('rel', { a: 'port', b: 'salines', cap: 'S', j: 5 / 3 }, 'Le Grand Port est au sud des Petites Salines, à cinq lieues. J’ai compté au petit matin.', 'The Great Harbour is south of the Little Salt Pans, five leagues away. I counted at dawn.'),
          S('rel', { a: 'salines', b: 'anse', cap: 'E', j: 8 / 3 }, 'Les Petites Salines sont à l’est de l’Anse aux Filets, à huit lieues.', 'The Little Salt Pans are east of Net Cove, eight leagues away.')
        ], 'Du Fanal aux Petites Salines : quatre lieues, au nord-est. À l’ombre, tout raccourcit.', 'From the Beacon to the Little Salt Pans: four leagues, to the northeast. Everything is shorter in the shade.',
        S('rel', { a: 'salines', b: 'fanal', cap: 'NE', j: 4 / 3, exact: true }, 'Du Fanal aux Petites Salines : quatre lieues, au nord-est. À l’ombre, tout raccourcit.', 'From the Beacon to the Little Salt Pans: four leagues, to the northeast. Everything is shorter in the shade.')),
        Wt('nadia', '🗣️', 'Nadia', 'Nadia', 'Interprète', 'Interpreter', 'Parle six langues, compte en lieues. Pour elle-même, elle ne se trompe pas.', 'Speaks six languages, counts in leagues. Speaking for herself, she makes no mistakes.', [
          S('rel', { a: 'fanal', b: 'anse', cap: 'E', j: 4 / 3 }, 'Le Fanal de Karsa est à l’est de l’Anse aux Filets, à quatre lieues.', 'The Karsa Beacon is east of Net Cove, four leagues away.'),
          S('opp', { a: 'ilot', b: 'ocre', path: 'rive' }, 'L’Îlot est dans l’eau, la Carrière sur la terre ferme. La Rive passe entre les deux.', 'The Islet is in the water, the Quarry on dry land. The Shore runs between them.')
        ], 'Sable-d’Or est au sud-est de l’Îlot, à cinq lieues. Et ça, je l’ai fait répéter.', 'Goldsand is southeast of the Islet, five leagues away. And I had them say it twice.',
        S('rel', { a: 'sable', b: 'ilot', cap: 'SE', j: 5 / 3, exact: true }, 'Sable-d’Or est au sud-est de l’Îlot, à cinq lieues. Et ça, je l’ai fait répéter.', 'Goldsand is southeast of the Islet, five leagues away. And I had them say it twice.')),
        Wt('saina', '🐎', 'Saïna', 'Saïna', 'Nomade', 'Nomad', 'Compte en lieues, s’oriente au soleil. Fiable.', 'Counts in leagues, steers by the sun. Reliable.', [
          S('rel', { a: 'vignes', b: 'pilotis', cap: 'N', j: 5 / 3 }, 'Les Vignes du Lac sont à cinq lieues des Pilotis, vers la nuit.', 'The Lake Vineyard is five leagues from the Stilts, towards night.'),
          S('rel', { a: 'barques', b: 'pilotis', cap: 'SE', j: 1.5 }, 'Les Barques Bleues sont à quatre lieues et demie des Pilotis, entre le levant et le midi.', 'The Blue Boats are four and a half leagues from the Stilts, between sunrise and noon.')
        ], 'La Carrière d’Ocre ? Quatre lieues depuis les Barques Bleues, entre le levant et le midi.', 'The Ochre Quarry? Four leagues from the Blue Boats, between sunrise and noon.',
        S('rel', { a: 'ocre', b: 'barques', cap: 'SE', j: 4 / 3, exact: true }, 'La Carrière d’Ocre ? Quatre lieues depuis les Barques Bleues, entre le levant et le midi.', 'The Ochre Quarry? Four leagues from the Blue Boats, between sunrise and noon.')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'sable', b: 'barques', cap: 'E', j: 2 }, 'Sable-d’Or est à l’est des Barques Bleues, à deux journées.', 'Goldsand is east of the Blue Boats, two days away.'),
          S('rel', { a: 'fanal', b: 'ilot', cap: 'NE', j: 1.5 }, 'Le Fanal est au nord-est de l’Îlot, à une journée et demie. Relevé deux fois.', 'The Beacon is northeast of the Islet, a day and a half away. Measured twice.')
        ], 'La mer dans sa largeur, des Pilotis au Grand Port : trois journées et demie, plein est.', 'The full width of the sea, from the Stilts to the Great Harbour: three days and a half, due east.',
        S('rel', { a: 'port', b: 'pilotis', cap: 'E', j: 3.5, exact: true }, 'La mer dans sa largeur, des Pilotis au Grand Port : trois journées et demie, plein est.', 'The full width of the sea, from the Stilts to the Great Harbour: three days and a half, due east.')),
        Wt('vigneron', '🍇', 'Anselme', 'Anselme', 'Vigneron', 'Winegrower', 'Cette fois, ce ne sont pas ses vignes : il dit vrai. Compte en lieues.', 'This time they are not his vines: he tells the truth. Counts in leagues.', [
          S('rel', { a: 'vignes', b: 'anse', cap: 'W', j: 1.5 }, 'Les Vignes du Lac sont à l’ouest de l’Anse aux Filets, à quatre lieues et demie. Un petit blanc, sans prétention.', 'The Lake Vineyard is west of Net Cove, four and a half leagues away. A simple little white.'),
          S('order', { list: ['sable', 'port', 'fanal', 'salines'], axis: 'N' }, 'Du sud au nord, côté est : Sable-d’Or, le Grand Port, le Fanal, les Petites Salines. J’ai trinqué à chaque étape.', 'From south to north, on the east side: Goldsand, the Great Harbour, the Beacon, the Little Salt Pans. I raised a glass at every stop.')
        ], 'Les Vignes du Lac ? Loin à l’ouest du Fanal : huit lieues et demie. Là, je n’ai rien à vendre, vous pouvez me croire.', 'The Lake Vineyard? Far west of the Beacon: eight and a half leagues. I have nothing to sell there, so you can believe me.',
        S('rel', { a: 'vignes', b: 'fanal', cap: 'W', j: 8.5 / 3, exact: true }, 'Les Vignes du Lac ? Loin à l’ouest du Fanal : huit lieues et demie. Là, je n’ai rien à vendre, vous pouvez me croire.', 'The Lake Vineyard? Far west of the Beacon: eight and a half leagues. I have nothing to sell there, so you can believe me.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('rel', { a: 'ocre', b: 'sable', cap: 'SW', j: 1.25 }, 'La Carrière est au sud-ouest de Sable-d’Or, à une journée et quart. Je suis tout orange !', 'The Quarry is southwest of Goldsand, a day and a quarter away. I am orange all over!'),
          S('rel', { a: 'barques', b: 'ilot', cap: 'SW' }, 'Les Barques Bleues, c’est en bas à gauche de l’Îlot. Au sud-ouest, quoi.', 'The Blue Boats are down and to the left of the Islet. Southwest, then.')
        ], 'L’Anse aux Filets est juste au-dessus de l’Îlot : une journée et demie, au nord.', 'Net Cove is just above the Islet: a day and a half, to the north.',
        S('rel', { a: 'anse', b: 'ilot', cap: 'N', j: 1.5, exact: true }, 'L’Anse aux Filets est juste au-dessus de l’Îlot : une journée et demie, au nord.', 'Net Cove is just above the Islet: a day and a half, to the north.'))
      ],
      faulty: ['yann'],
      scouts: [
        S('rel', { a: 'ilot', b: 'fanal', cap: 'SW', j: 1.5 }, 'L’Îlot est au sud-ouest du Fanal, à quatre lieues et demie.', 'The Islet is southwest of the Beacon, four and a half leagues away.'),
        S('between', { a: 'ilot', b: 'pilotis', c: 'port' }, 'L’Îlot est sur la ligne droite qui va des Pilotis au Grand Port.', 'The Islet lies on the straight line from the Stilts to the Great Harbour.'),
        S('rel', { a: 'ocre', b: 'ilot', cap: 'S', j: 7 / 3 }, 'La Carrière d’Ocre est au sud de l’Îlot, à sept lieues.', 'The Ochre Quarry is south of the Islet, seven leagues away.')
      ],
      outro: T('Dans le registre du Grand Port, un passager du printemps : « O., sans bagages, vers les neiges ».', 'In the Great Harbour register, one passenger last spring: "O., no luggage, bound for the snows".'),
      note: T('Fais le tour d’une chose avant de dire ce qu’elle est.', 'Walk all the way around a thing before you say what it is.')
    },

    /* ───────────── 16 · Le Refuge d’Orlan ───────────── */
    {
      id: 16, act: 2, scene: 'foret_nuit', leagues: true,
      title: T('Le Refuge d’Orlan', 'Orlan’s Refuge'),
      scale: 20, tol: { ok: 9, near: 16 }, tokens: { ask: 5, scout: 3 },
      king: T('« La dernière feuille. Il a passé l’hiver là-haut, dans une cabane que personne n’a su me montrer. Trouvez-la, et je vous dirai quelle route il a prise. »\n\nTout se mélange ici : lieues et journées, soleil et boussole. Nadia traduit Oumak. Et Valmont est arrivé avant toi.', '"The last sheet. He spent the winter up there, in a cabin nobody could ever show me. Find it, and I will tell you which road he took."\n\nEverything mixes here: leagues and days, sun and compass. Nadia translates Oumak. And Valmont got here before you.'),
      hint: T('Le Sentier des Neiges monte de Dernier-Feu au Pont de Glace, traverse les Mélèzes et finit au Refuge. Le Torrent descend de l’est vers l’ouest : Source aux Loups, Pont, Lac Noir.', 'The Snow Trail climbs from Lastfire to the Ice Bridge, crosses the Larches and ends at the Refuge. The Torrent runs down from east to west: Wolf Spring, Bridge, Black Lake.'),
      terrain: [
        { k: 'mountain', c: [30, 80], r: [7, 5], rot: -20 },
        { k: 'mountain', c: [92, 92], r: [10, 8] },
        { k: 'mountain', c: [28, 98], r: [14, 4] },
        { k: 'mountain', c: [94, 48], r: [7, 7] },
        { k: 'forest', c: [42, 60], r: [7, 6], rot: 14 },
        { k: 'forest', c: [8, 56], r: [7, 10] },
        { k: 'forest', c: [92, 16], r: [8, 7] },
        { k: 'hill', c: [12, 12], r: [12, 8], rot: -8 },
        { k: 'field', c: [58, 24], r: [8, 4] },
        { k: 'mountain', c: [58, 76], r: [5, 4] }
      ],
      places: [
        { id: 'refuge', type: 'refuge', name: T('Refuge d’Orlan', 'Orlan’s Refuge'), truth: [72, 86] },
        { id: 'col', type: 'col', name: T('Col des Neiges', 'Snow Pass'), truth: [46, 90] },
        { id: 'mont', type: 'montagne', name: T('Mont Altan', 'Mount Altan'), truth: [90, 64] },
        { id: 'village', type: 'village', name: T('Dernier-Feu', 'Lastfire'), truth: [44, 14] },
        { id: 'pont', type: 'pont', name: T('Pont de Glace', 'Ice Bridge'), truth: [52, 42] },
        { id: 'lac', type: 'lac', name: T('Lac Noir', 'Black Lake'), truth: [20, 34] },
        { id: 'tour', type: 'tour', name: T('Tour du Veilleur', 'Watchman’s Tower'), truth: [26, 62] },
        { id: 'bois', type: 'bois_clair', name: T('Bois des Mélèzes', 'The Larches'), truth: [62, 64] },
        { id: 'source', type: 'source', name: T('Source aux Loups', 'Wolf Spring'), truth: [82, 34] },
        { id: 'ruines', type: 'ruines', name: T('Ruines de l’Observatoire', 'Observatory Ruins'), truth: [10, 88] },
        { id: 'halte', type: 'auberge', name: T('Halte des Muletiers', 'Muleteers’ Rest'), truth: [74, 10] }
      ],
      paths: [
        { id: 'sentier', type: 'trail', name: T('Sentier des Neiges', 'Snow Trail'), truth: [[42, 2], [44, 14], [52, 42], [62, 64], [72, 86]] },
        { id: 'torrent', type: 'river', name: T('Le Torrent', 'The Torrent'), truth: [[98, 30], [82, 34], [52, 42], [20, 34], [2, 26]] }
      ],
      witnesses: [
        Wt('valmont', '🧐', 'Valmont', 'Valmont', 'Cartographe rival', 'Rival cartographer', 'Cherche Orlan pour son propre compte. Parle en journées, sans une hésitation.', 'Looking for Orlan on his own account. Talks in days, without a moment’s doubt.', [
          S('rel', { a: 'refuge', b: 'col', cap: 'W', j: 1.5, wrong: true }, 'Le Refuge est à l’ouest du Col des Neiges, à une journée et demie. Inutile de me remercier.', 'The Refuge is west of the Snow Pass, a day and a half away. No need to thank me.'),
          S('rel', { a: 'col', b: 'pont', cap: 'N', j: 2.5 }, 'Le Col des Neiges est au nord du Pont de Glace, à deux journées et demie.', 'The Snow Pass is north of the Ice Bridge, two days and a half away.'),
          S('rel', { a: 'refuge', b: 'tour', cap: 'N', j: 1.25, wrong: true }, 'De la Tour du Veilleur au Refuge : une journée et quart, au nord. Je dessine ça les yeux fermés.', 'From the Watchman’s Tower to the Refuge: a day and a quarter, to the north. I could draw it with my eyes shut.')
        ], 'Vous savez déjà, n’est-ce pas ? Le Refuge est à l’est du Col, à une journée et quart. J’y serais arrivé le premier.', 'You already know, don’t you? The Refuge is east of the Pass, a day and a quarter away. I would have got there first.',
        S('rel', { a: 'refuge', b: 'col', cap: 'E', j: 1.25, exact: true }, 'Vous savez déjà, n’est-ce pas ? Le Refuge est à l’est du Col, à une journée et quart. J’y serais arrivé le premier.', 'You already know, don’t you? The Refuge is east of the Pass, a day and a quarter away. I would have got there first.'),
        { why: T('Valmont voulait lire la lettre avant toi. Il a envoyé tout le monde à l’ouest du Col, pendant que lui montait vers l’est.', 'Valmont wanted to read the letter before you. He sent everyone west of the Pass while he climbed towards the east.') }),
        Wt('oumak', '🔮', 'Oumak', 'Oumak', 'Devin', 'Seer', 'Il ne parle plus que la vieille langue des neiges. Compte en lieues. Nadia traduit.', 'He now speaks only the old tongue of the snows. Counts in leagues. Nadia translates.', [
          S('rel', { a: 'tour', b: 'pont', cap: 'NE', j: 5 / 3, wrong: true }, 'Nadia traduit : « La Tour du Veilleur est à cinq lieues du Pont de Glace, entre le levant et la nuit. »', 'Nadia translates: "The Watchman’s Tower is five leagues from the Ice Bridge, between sunrise and night."'),
          S('rel', { a: 'mont', b: 'source', cap: 'N', j: 1.5 }, 'Nadia traduit : « Le Mont Altan dort à quatre lieues et demie de la Source aux Loups, vers la nuit. »', 'Nadia translates: "Mount Altan sleeps four and a half leagues from Wolf Spring, towards night."'),
          S('rel', { a: 'source', b: 'pont', cap: 'W', j: 1.5, wrong: true }, 'Nadia traduit : « Les loups boivent à quatre lieues et demie du Pont, vers le couchant. »', 'Nadia translates: "Wolf Spring weeps four and a half leagues from the Bridge, towards sunset."')
        ], 'Nadia pâlit : « Encore ce mot ! La Tour est à cinq lieues du Pont, entre le couchant et la nuit. »', 'Nadia turns pale: "That word again! The Tower is five leagues from the Bridge, between sunset and night."',
        S('rel', { a: 'tour', b: 'pont', cap: 'NW', j: 5 / 3, exact: true }, 'Nadia pâlit : « Encore ce mot ! La Tour est à cinq lieues du Pont, entre le couchant et la nuit. »', 'Nadia turns pale: "That word again! The Tower is five leagues from the Bridge, between sunset and night."'),
        { why: T('Cette fois, Oumak n’a pas menti. Dans la vieille langue, le même mot dit le levant et le couchant : « là où le soleil touche la terre ». Nadia a pris l’un pour l’autre.', 'This time, Oumak did not lie. In the old tongue, one word means both sunrise and sunset: "where the sun touches the earth". Nadia took one for the other.') }),
        Wt('nadia', '🗣️', 'Nadia', 'Nadia', 'Interprète', 'Interpreter', 'Parle six langues, compte en lieues. Pour elle-même, elle ne se trompe pas.', 'Speaks six languages, counts in leagues. Speaking for herself, she makes no mistakes.', [
          S('rel', { a: 'tour', b: 'lac', cap: 'N', j: 1.5 }, 'La Tour du Veilleur est au nord du Lac Noir, à quatre lieues et demie. Ça, je l’ai vu de mes yeux.', 'The Watchman’s Tower is north of Black Lake, four and a half leagues away. That I saw with my own eyes.'),
          S('rel', { a: 'refuge', b: 'ruines', cap: 'E', j: 9.5 / 3 }, 'Le Refuge d’Orlan est à l’est des Ruines de l’Observatoire, à neuf lieues et demie.', 'Orlan’s Refuge is east of the Observatory Ruins, nine and a half leagues away.')
        ], 'Les Ruines de l’Observatoire sont au nord-ouest de la Tour, à quatre lieues et demie.', 'The Observatory Ruins are northwest of the Tower, four and a half leagues away.',
        S('rel', { a: 'ruines', b: 'tour', cap: 'NW', j: 1.5, exact: true }, 'Les Ruines de l’Observatoire sont au nord-ouest de la Tour, à quatre lieues et demie.', 'The Observatory Ruins are northwest of the Tower, four and a half leagues away.')),
        Wt('saina', '🐎', 'Saïna', 'Saïna', 'Nomade', 'Nomad', 'Compte en lieues, s’oriente au soleil. Fiable.', 'Counts in leagues, steers by the sun. Reliable.', [
          S('cross', { a: ['village', 'pont', 'bois', 'refuge'], path: 'sentier' }, 'Le Sentier des Neiges quitte Dernier-Feu, passe le Pont de Glace et les Mélèzes, et s’arrête à une porte : le Refuge.', 'The Snow Trail leaves Lastfire, crosses the Ice Bridge and the Larches, and stops at a door: the Refuge.'),
          S('rel', { a: 'bois', b: 'tour', cap: 'E', j: 5.5 / 3 }, 'Les Mélèzes sont à cinq lieues et demie de la Tour du Veilleur, vers le levant.', 'The Larches are five and a half leagues from the Watchman’s Tower, towards sunrise.')
        ], 'De la Source aux Loups, je voyais sa fumée. Le Refuge est à huit lieues, vers la nuit.', 'From Wolf Spring I could see his smoke. The Refuge is eight leagues away, towards night.',
        S('rel', { a: 'refuge', b: 'source', cap: 'N', j: 8 / 3, exact: true }, 'De la Source aux Loups, je voyais sa fumée. Le Refuge est à huit lieues, vers la nuit.', 'From Wolf Spring I could see his smoke. The Refuge is eight leagues away, towards night.')),
        Wt('bateliere', '🚣', 'Maro', 'Maro', 'Batelière', 'Boatwoman', 'Elle a appris ta langue. Compte en lieues, connaît chaque berge. Fiable.', 'She has learned your language. Counts in leagues, knows every bank. Reliable.', [
          S('cross', { a: ['source', 'pont', 'lac'], path: 'torrent' }, 'Le Torrent naît vers la Source aux Loups, passe sous le Pont de Glace et se jette dans le Lac Noir. On n’y met pas une barque.', 'The Torrent rises near Wolf Spring, runs under the Ice Bridge and pours into Black Lake. No place for a boat.'),
          S('rel', { a: 'lac', b: 'pont', cap: 'W', j: 5 / 3 }, 'Le Lac Noir est à l’ouest du Pont de Glace, à cinq lieues.', 'Black Lake is west of the Ice Bridge, five leagues away.')
        ], 'De Dernier-Feu au Lac Noir : quatre lieues et demie, au nord-ouest. L’eau y est noire comme ma pipe.', 'From Lastfire to Black Lake: four and a half leagues, to the northwest. The water is as black as my pipe.',
        S('rel', { a: 'lac', b: 'village', cap: 'NW', j: 1.5, exact: true }, 'De Dernier-Feu au Lac Noir : quatre lieues et demie, au nord-ouest. L’eau y est noire comme ma pipe.', 'From Lastfire to Black Lake: four and a half leagues, to the northwest. The water is as black as my pipe.')),
        Wt('kesh', '🐪', 'Kesh', 'Kesh', 'Chamelier', 'Camel driver', 'Il n’a rien à cacher, là-haut. Compte en lieues, s’oriente au soleil.', 'He has nothing to hide up here. Counts in leagues, steers by the sun.', [
          S('rel', { a: 'halte', b: 'village', cap: 'E', j: 1.5 }, 'La Halte des Muletiers est à quatre lieues et demie de Dernier-Feu, vers le levant.', 'Muleteers’ Rest is four and a half leagues from Lastfire, towards sunrise.'),
          S('rel', { a: 'source', b: 'pont', cap: 'E', j: 1.5 }, 'La Source aux Loups est à quatre lieues et demie du Pont de Glace, vers le levant. Mes chameaux n’ont pas aimé.', 'Wolf Spring is four and a half leagues from the Ice Bridge, towards sunrise. My camels did not enjoy it.')
        ], 'Du Pont à la Halte : six lieues, entre le levant et le midi. Et cette fois, j’ai payé le péage.', 'From the Bridge to the Rest: six leagues, between sunrise and noon. And this time, I paid the toll.',
        S('rel', { a: 'halte', b: 'pont', cap: 'SE', j: 2, exact: true }, 'Du Pont à la Halte : six lieues, entre le levant et le midi. Et cette fois, j’ai payé le péage.', 'From the Bridge to the Rest: six leagues, between sunrise and noon. And this time, I paid the toll.')),
        Wt('saunier', '🧂', 'Selim', 'Selim', 'Saunier', 'Salt worker', 'Loin des salines, il a retrouvé le compte juste. Parle en lieues. Fiable.', 'Away from the salt pans, his count is right again. Talks in leagues. Reliable.', [
          S('rel', { a: 'mont', b: 'bois', cap: 'E', j: 4 / 3 }, 'Le Mont Altan est à l’est des Mélèzes, à quatre lieues. Le froid, ça garde l’esprit clair.', 'Mount Altan is east of the Larches, four leagues away. Cold keeps the mind clear.'),
          S('rel', { a: 'bois', b: 'source', cap: 'NW', j: 5.5 / 3 }, 'Les Mélèzes sont au nord-ouest de la Source aux Loups, à cinq lieues et demie.', 'The Larches are northwest of Wolf Spring, five and a half leagues away.')
        ], 'J’ai livré du sel à un homme seul : son Refuge est au nord-ouest du Mont Altan, à quatre lieues et demie.', 'I delivered salt to a man on his own: his Refuge is northwest of Mount Altan, four and a half leagues away.',
        S('rel', { a: 'refuge', b: 'mont', cap: 'NW', j: 1.5, exact: true }, 'J’ai livré du sel à un homme seul : son Refuge est au nord-ouest du Mont Altan, à quatre lieues et demie.', 'I delivered salt to a man on his own: his Refuge is northwest of Mount Altan, four and a half leagues away.')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'pont', b: 'village', cap: 'N', j: 1.5 }, 'Le Pont de Glace est au nord de Dernier-Feu, à une journée et demie.', 'The Ice Bridge is north of Lastfire, a day and a half away.'),
          S('rel', { a: 'col', b: 'tour', cap: 'NE', j: 1.75 }, 'Le Col des Neiges est au nord-est de la Tour, à une journée trois quarts.', 'The Snow Pass is northeast of the Tower, a day and three quarters away.'),
          S('order', { list: ['ruines', 'col', 'refuge'], axis: 'E' }, 'D’ouest en est, sous la crête : les Ruines, le Col, le Refuge.', 'From west to east, below the ridge: the Ruins, the Pass, the Refuge.')
        ], 'Le Col est au nord-ouest des Mélèzes, à une journée et demie. J’ai les doigts gelés, mais le chiffre est bon.', 'The Pass is northwest of the Larches, a day and a half away. My fingers are frozen, but the figure is right.',
        S('rel', { a: 'col', b: 'bois', cap: 'NW', j: 1.5, exact: true }, 'Le Col est au nord-ouest des Mélèzes, à une journée et demie. J’ai les doigts gelés, mais le chiffre est bon.', 'The Pass is northwest of the Larches, a day and a half away. My fingers are frozen, but the figure is right.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('rel', { a: 'ruines', b: 'col', cap: 'W', j: 1.75 }, 'Les Ruines de l’Observatoire sont à l’ouest du Col, à une journée trois quarts. On y voit toutes les étoiles !', 'The Observatory Ruins are west of the Pass, a day and three quarters away. You can see every star!')
        ], 'La Halte est en bas de la Source : une journée et quart, au sud. J’ai couru, à cause des loups.', 'The Rest is down below the Spring: a day and a quarter, to the south. I ran, because of the wolves.',
        S('rel', { a: 'halte', b: 'source', cap: 'S', j: 1.25, exact: true }, 'La Halte est en bas de la Source : une journée et quart, au sud. J’ai couru, à cause des loups.', 'The Rest is down below the Spring: a day and a quarter, to the south. I ran, because of the wolves.'))
      ],
      faulty: ['valmont', 'oumak'],
      scouts: [
        S('rel', { a: 'refuge', b: 'col', cap: 'E' }, 'Le Refuge est à l’est du Col des Neiges.', 'The Refuge is east of the Snow Pass.'),
        S('rel', { a: 'tour', b: 'pont', cap: 'NW', j: 5 / 3 }, 'La Tour du Veilleur est au nord-ouest du Pont de Glace, à cinq lieues.', 'The Watchman’s Tower is northwest of the Ice Bridge, five leagues away.'),
        S('rel', { a: 'mont', b: 'pont', cap: 'NE', j: 2.25 }, 'Le Mont Altan est au nord-est du Pont de Glace, à deux journées et quart.', 'Mount Altan is northeast of the Ice Bridge, two days and a quarter away.')
      ],
      letter: T('Si tu lis ceci, c’est que tu as su trier les voix. Je n’ai pas fui ton roi. Dans chacun de mes refuges, j’ai laissé un brouillon, et dans chaque brouillon, une erreur. Aucune n’est un oubli. Mets-les bout à bout : elles vont là où je ne peux pas écrire que je vais.', 'If you are reading this, you have learned to sort the voices. I did not run from your king. In each of my refuges I left a draft, and in each draft, a mistake. None of them is an oversight. Put them end to end: they go where I cannot write that I am going.'),
      outro: T('La Khatoun tient parole : « Il est parti vers le levant, les bras chargés de brouillons. Il m’a dit qu’ils étaient faux. Il en était fier. »', 'The Khatun keeps her word: "He left towards sunrise, his arms full of drafts. He told me they were wrong. He was proud of it."'),
      note: T('Cherche l’erreur. C’est là que je t’attends.', 'Look for the mistake. That is where I am waiting for you.')
    }
  ];

  ACT2.forEach(function (L) { Levels.list.push(L); });
})(typeof window !== 'undefined' ? window : globalThis);
