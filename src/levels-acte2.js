/* Le Cartographe — acte 2 « Au-delà des marges » (contrées 9 à 16).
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
      king: T('Ta carte du royaume est complète. Pourtant ses bords restent blancs. Sur la table d’Orlan, une note : « Au-delà du col, on compte en lieues. Trois pour une journée. »\n\n« Ma carte s’arrête au Col du Nord. Allez voir ce qu’il y a derrière. »',
        'Your map of the kingdom is complete. Yet its edges are still blank. On Orlan’s table, a note: “Beyond the pass, they count in leagues. Three to a day.”\n\n"My map stops at the Northern Pass. Go and see what lies beyond."'),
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
        Wt('ostrik', '🛂', 'Ostrik', 'Ostrik', 'Douanier de Karsa', 'Karsa customs officer', 'Étranger : compte en lieues. Pointilleux et fiable.', 'A foreigner: counts in leagues. Fussy and reliable.', [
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
    }
  ];

  ACT2.forEach(function (L) { Levels.list.push(L); });
})(typeof window !== 'undefined' ? window : globalThis);
