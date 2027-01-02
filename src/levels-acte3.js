/* Le Cartographe — contrées de l'acte 3 : « Les Brouillons d'Orlan » (ids 17 à 24). Même format que levels.js.
   Règle de l'acte : la carte est déjà dessinée. draft = { places, paths } : ce qu'Orlan a mis sur son brouillon ;
   draft.faux : ce qu'il a placé exprès au mauvais endroit. Le cap de chaque erreur compte : mises bout à bout,
   elles tracent la route de la contrée 24. Ce qui n'est pas dans draft reste à placer par le joueur. */
(function (root) {
  'use strict';
  var Levels = root.Levels || (typeof require !== 'undefined' ? require('./levels.js') : null);
  var T = Levels.h.T, S = Levels.h.S, Wt = Levels.h.Wt;

  var ACT3 = [
    /* ───────────── 17 · Le Refuge du Hêtre ───────────── */
    {
      id: 17, act: 3, scene: 'foret_nuit',
      title: T('Le Refuge du Hêtre', 'The Beech Refuge'),
      scale: 20, tol: { ok: 11, near: 19 }, tokens: { ask: 3, scout: 2 },
      draft: { places: { refuge: [16, 54], source: [84, 36], pont: [52, 26], chapelle: [80, 76], pierres: [52, 86] }, paths: { ruisseau: [[98, 40], [84, 36], [52, 26], [32, 12], [22, 2]] }, faux: ['refuge'] },
      king: T('« Son premier refuge, et son premier brouillon. Mes moines l’ont recopié dix fois. Dix pèlerins l’ont cherché, aucun ne l’a trouvé. »\n\nCette carte est déjà dessinée : ce qui vient d’Orlan est cerné au crayon rouge. Une seule erreur s’y cache. Trouve-la, puis ajoute les deux lieux qu’il n’a pas dessinés.', '"His first refuge, and his first draft. My monks copied it ten times. Ten pilgrims went looking for it, and none of them found it."\n\nThis map is already drawn: whatever comes from Orlan is circled in red pencil. A single mistake is hiding in it. Find it, then add the two places he left out.'),
      hint: T('Le Ruisseau Brun est juste d’un bout à l’autre, la Source du Cerf et le Pont Moussu aussi. Pars d’eux.', 'The Brown Brook is right from end to end, and so are Stag Spring and the Mossy Bridge. Start from them.'),
      terrain: [
        { k: 'forest', c: [34, 64], r: [9, 7], rot: 12 },
        { k: 'forest', c: [66, 58], r: [8, 7], rot: -10 },
        { k: 'forest', c: [92, 92], r: [7, 6] },
        { k: 'forest', c: [8, 46], r: [6, 10] },
        { k: 'hill', c: [34, 92], r: [9, 6], rot: 8 },
        { k: 'hill', c: [70, 12], r: [12, 7], rot: -6 },
        { k: 'mountain', c: [95, 62], r: [5, 9] },
        { k: 'field', c: [8, 12], r: [7, 8] },
        { k: 'field', c: [36, 38], r: [6, 4] }
      ],
      places: [
        { id: 'refuge', type: 'refuge', name: T('Refuge du Hêtre', 'Beech Refuge'), truth: [48, 54] },
        { id: 'source', type: 'source', name: T('Source du Cerf', 'Stag Spring'), truth: [84, 36] },
        { id: 'pont', type: 'pont', name: T('Pont Moussu', 'Mossy Bridge'), truth: [52, 26] },
        { id: 'chapelle', type: 'chapelle', name: T('Chapelle des Brumes', 'Chapel of the Mists'), truth: [80, 76] },
        { id: 'pierres', type: 'pierres', name: T('Pierres du Guet', 'Watch Stones'), truth: [52, 86] },
        { id: 'meules', type: 'cabane_bucheron', name: T('Meules de Maud', 'Maud’s Kilns'), truth: [18, 76] },
        { id: 'village', type: 'village', name: T('Vieilles-Souches', 'Oldstumps'), truth: [22, 28] }
      ],
      paths: [
        { id: 'ruisseau', type: 'river', name: T('Ruisseau Brun', 'Brown Brook'), truth: [[98, 40], [84, 36], [52, 26], [32, 12], [22, 2]] }
      ],
      witnesses: [
        Wt('hugo', '🪓', 'Hugo', 'Hugo', 'Bûcheron', 'Woodcutter', 'Venu couper du hêtre. Précis au pas près. Fiable.', 'Came to cut beech. Accurate to the step. Reliable.', [
          S('cross', { a: ['source', 'pont'], path: 'ruisseau' }, 'Le Ruisseau Brun part de la Source du Cerf et passe sous le Pont Moussu. Là-dessus, Orlan a dessiné juste.', 'The Brown Brook starts at Stag Spring and runs under the Mossy Bridge. Orlan drew that part right.'),
          S('rel', { a: 'village', b: 'pont', cap: 'W', j: 1.5 }, 'Vieilles-Souches est à l’ouest du Pont Moussu, à une journée et demie. Plus une souche qui tienne debout.', 'Oldstumps is west of the Mossy Bridge, a day and a half away. Not a stump left standing.')
        ], 'Le Refuge ? Je l’ai vu hier : au nord du Pont Moussu, à une journée et demie. Pas là où c’est dessiné.', 'The Refuge? I saw it yesterday: north of the Mossy Bridge, a day and a half away. Not where it is drawn.',
        S('rel', { a: 'refuge', b: 'pont', cap: 'N', j: 1.5, exact: true }, 'Le Refuge ? Je l’ai vu hier : au nord du Pont Moussu, à une journée et demie. Pas là où c’est dessiné.', 'The Refuge? I saw it yesterday: north of the Mossy Bridge, a day and a half away. Not where it is drawn.')),
        Wt('colin', '🥾', 'Colin', 'Colin', 'Pèlerin', 'Pilgrim', 'S’est déjà perdu trois fois avec le brouillon. Ne croit plus que ses pieds. Fiable.', 'Has already got lost three times with the draft. Trusts only his own feet now. Reliable.', [
          S('rel', { a: 'refuge', b: 'chapelle', cap: 'SW', j: 2 }, 'Le Refuge du Hêtre est au sud-ouest de la Chapelle des Brumes, à deux journées. J’y suis arrivé par hasard, en me perdant.', 'The Beech Refuge is southwest of the Chapel of the Mists, two days away. I got there by accident, while lost.'),
          S('rel', { a: 'chapelle', b: 'source', cap: 'N', j: 2 }, 'La Chapelle des Brumes est au nord de la Source du Cerf, à deux journées. Celle-là, je l’ai trouvée du premier coup.', 'The Chapel of the Mists is north of Stag Spring, two days away. That one I found at the first try.')
        ], 'Les Pierres du Guet sont à l’ouest de la Chapelle, à une journée et demie. On s’y assoit, c’est l’essentiel.', 'The Watch Stones are west of the Chapel, a day and a half away. You can sit on them, that is what matters.',
        S('rel', { a: 'pierres', b: 'chapelle', cap: 'W', j: 1.5, exact: true }, 'Les Pierres du Guet sont à l’ouest de la Chapelle, à une journée et demie. On s’y assoit, c’est l’essentiel.', 'The Watch Stones are west of the Chapel, a day and a half away. You can sit on them, that is what matters.')),
        Wt('maud', '🔥', 'Maud', 'Maud', 'Charbonnière', 'Charcoal burner', 'Vit seule dans la forêt. Parle aux arbres, rarement aux gens. Fiable.', 'Lives alone in the forest. Talks to trees, seldom to people. Reliable.', [
          S('rel', { a: 'pierres', b: 'meules', cap: 'E', j: 1.75 }, 'Les Pierres du Guet sont à l’est de mes Meules, à une journée trois quarts. Elles ne parlent pas. Ça me va.', 'The Watch Stones are east of my Kilns, a day and three quarters away. They do not talk. Suits me.'),
          S('rel', { a: 'village', b: 'meules', cap: 'S', j: 2.5 }, 'Vieilles-Souches est au sud de mes Meules, à deux journées et demie. Bien assez loin.', 'Oldstumps is south of my Kilns, two days and a half away. Far enough for me.')
        ], 'L’homme aux cartes ? Son Refuge est au sud-est de mes Meules, à une journée trois quarts. Il m’achetait du charbon pour dessiner.', 'The man with the maps? His Refuge is southeast of my Kilns, a day and three quarters away. He bought charcoal from me for drawing.',
        S('rel', { a: 'refuge', b: 'meules', cap: 'SE', j: 1.75, exact: true }, 'L’homme aux cartes ? Son Refuge est au sud-est de mes Meules, à une journée trois quarts. Il m’achetait du charbon pour dessiner.', 'The man with the maps? His Refuge is southeast of my Kilns, a day and three quarters away. He bought charcoal from me for drawing.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('rel', { a: 'refuge', b: 'pierres', cap: 'S', j: 1.5 }, 'Le Refuge du Hêtre est au sud des Pierres du Guet, à une journée et demie. J’ai grimpé dans l’arbre pour voir !', 'The Beech Refuge is south of the Watch Stones, a day and a half away. I climbed the tree to look!')
        ], 'Du Pont Moussu aux Meules de Maud : trois journées, au nord-ouest. J’ai compté deux fois !', 'From the Mossy Bridge to Maud’s Kilns: three days, to the northwest. I counted twice!',
        S('rel', { a: 'meules', b: 'pont', cap: 'NW', j: 3, exact: true }, 'Du Pont Moussu aux Meules de Maud : trois journées, au nord-ouest. J’ai compté deux fois !', 'From the Mossy Bridge to Maud’s Kilns: three days, to the northwest. I counted twice!'))
      ],
      faulty: [],
      scouts: [
        S('rel', { a: 'refuge', b: 'source', j: 2 }, 'Le Refuge du Hêtre est à deux journées de la Source du Cerf.', 'The Beech Refuge is two days from Stag Spring.'),
        S('rel', { a: 'meules', b: 'refuge', cap: 'NW' }, 'Les Meules de Maud sont au nord-ouest du Refuge du Hêtre.', 'Maud’s Kilns are northwest of the Beech Refuge.')
      ],
      outro: T('Dans le Refuge, un lit défait, du charbon taillé en pointe, et un mot sur la table : « Un. »', 'In the Refuge: an unmade bed, charcoal sharpened to a point, and one word on the table: "One."'),
      note: T('Qui ne veut pas être trouvé commence par déplacer sa porte.', 'Whoever does not want to be found starts by moving their door.')
    },

    /* ───────────── 18 · Les Mines de Sel Gris ───────────── */
    {
      id: 18, act: 3, scene: 'ruines',
      title: T('Les Mines de Sel Gris', 'The Grey Salt Mines'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 3, scout: 2 },
      draft: { places: { entree: [66, 70], puits: [34, 66], hameau: [28, 22], tour: [88, 54], lac: [56, 84], auberge: [50, 10] }, paths: {  }, faux: ['entree'] },
      king: T('« Sous la montagne, mes mineurs connaissent chaque galerie. Dessus, ils se fient au brouillon, comme tout le monde. Une équipe entière a creusé devant la mauvaise porte. »\n\nIl y a de nouveau une erreur d’Orlan. Mais cette fois, quelqu’un la défend : une voix qui répète le brouillon ne prouve rien.', '"Under the mountain, my miners know every tunnel. Above ground, they trust the draft, like everyone else. A whole crew dug at the wrong door."\n\nThere is one of Orlan’s mistakes here again. But this time, someone is defending it: a voice that repeats the draft proves nothing.'),
      hint: T('Orlan n’a pas tracé le Chemin des Wagonnets. Il va d’ouest en est : les Cuves, le Puits Gris, la Grande Entrée, puis la Tour d’Aérage.', 'Orlan did not draw the Cart Track. It runs from west to east: the Vats, the Grey Shaft, the Great Entrance, then the Air Tower.'),
      terrain: [
        { k: 'mountain', c: [50, 50], r: [9, 6], rot: -30 },
        { k: 'mountain', c: [10, 88], r: [8, 8] },
        { k: 'mountain', c: [32, 90], r: [9, 6], rot: 10 },
        { k: 'mountain', c: [94, 76], r: [6, 6] },
        { k: 'hill', c: [78, 14], r: [14, 8], rot: -8 },
        { k: 'hill', c: [10, 8], r: [8, 6] },
        { k: 'field', c: [70, 58], r: [6, 4] },
        { k: 'forest', c: [94, 34], r: [5, 8] },
        { k: 'forest', c: [12, 66], r: [7, 6] }
      ],
      places: [
        { id: 'entree', type: 'mine', name: T('Grande Entrée', 'Great Entrance'), truth: [66, 34] },
        { id: 'puits', type: 'mine', name: T('Puits Gris', 'Grey Shaft'), truth: [34, 66] },
        { id: 'hameau', type: 'village', name: T('Hameau des Lampes', 'Lamp Hamlet'), truth: [28, 22] },
        { id: 'tour', type: 'tour', name: T('Tour d’Aérage', 'Air Tower'), truth: [88, 54] },
        { id: 'lac', type: 'lac', name: T('Lac Aveugle', 'Blind Lake'), truth: [56, 84] },
        { id: 'auberge', type: 'auberge', name: T('Auberge de la Pioche', 'Pickaxe Inn'), truth: [50, 10] },
        { id: 'cuves', type: 'salines', name: T('Cuves à Sel', 'Salt Vats'), truth: [12, 46] },
        { id: 'chapelle', type: 'chapelle', name: T('Chapelle Sainte-Barbe', 'Saint Barbara’s Chapel'), truth: [84, 88] }
      ],
      paths: [
        { id: 'wagons', type: 'road', name: T('Chemin des Wagonnets', 'Cart Track'), truth: [[2, 42], [12, 46], [34, 66], [66, 34], [88, 54], [98, 58]] }
      ],
      witnesses: [
        Wt('garin', '⛏️', 'Garin', 'Garin', 'Contremaître', 'Foreman', 'Commande cinquante mineurs. N’est plus descendu depuis dix ans.', 'Commands fifty miners. Has not been down in ten years.', [
          S('rel', { a: 'entree', b: 'tour', cap: 'NW', j: 1.25, wrong: true }, 'La Grande Entrée est au nord-ouest de la Tour d’Aérage, à une journée et quart. C’est écrit sur la carte, non ?', 'The Great Entrance is northwest of the Air Tower, a day and a quarter away. It is on the map, is it not?'),
          S('rel', { a: 'puits', b: 'hameau', cap: 'N', j: 2.25 }, 'Le Puits Gris est au nord du Hameau des Lampes, à deux journées et quart. Mes gars font le trajet chaque lundi.', 'The Grey Shaft is north of Lamp Hamlet, two days and a quarter away. My lads make the trip every Monday.'),
          S('rel', { a: 'entree', b: 'lac', cap: 'SE', j: 0.75, wrong: true }, 'De la Grande Entrée, on voit presque le Lac Aveugle : elle est au sud-est du Lac, à trois quarts de journée.', 'You can almost see Blind Lake from the Great Entrance: it is southeast of the Lake, three quarters of a day away.')
        ], 'Bon. La vraie Grande Entrée est au sud-ouest de la Tour, à une journée et demie. Ne le dites pas à l’équipe du matin.', 'Fine. The real Great Entrance is southwest of the Tower, a day and a half away. Do not tell the morning crew.',
        S('rel', { a: 'entree', b: 'tour', cap: 'SW', j: 1.5, exact: true }, 'Bon. La vraie Grande Entrée est au sud-ouest de la Tour, à une journée et demie. Ne le dites pas à l’équipe du matin.', 'Fine. The real Great Entrance is southwest of the Tower, a day and a half away. Do not tell the morning crew.'),
        { why: T('Garin a fait creuser cinquante hommes au mauvais endroit, brouillon en main. Il préfère défendre l’erreur d’Orlan que reconnaître la sienne.', 'Garin had fifty men dig in the wrong place, draft in hand. He would rather defend Orlan’s mistake than admit his own.') }),
        Wt('lisbeth', '👷‍♀️', 'Lisbeth', 'Lisbeth', 'Mineuse', 'Miner', 'Passe par la Grande Entrée tous les matins. Fiable.', 'Goes through the Great Entrance every morning. Reliable.', [
          S('rel', { a: 'entree', b: 'auberge', cap: 'NE', j: 1.5 }, 'La Grande Entrée est au nord-est de l’Auberge de la Pioche, à une journée et demie. Je le sais, je rentre à pied.', 'The Great Entrance is northeast of the Pickaxe Inn, a day and a half away. I should know, I walk home.'),
          S('cross', { a: ['cuves', 'puits', 'entree', 'tour'], path: 'wagons' }, 'Le Chemin des Wagonnets relie les Cuves à Sel, le Puits Gris, la Grande Entrée et la Tour d’Aérage.', 'The Cart Track links the Salt Vats, the Grey Shaft, the Great Entrance and the Air Tower.'),
          S('rel', { a: 'entree', b: 'puits', cap: 'SE', j: 2.25 }, 'Du Puits Gris à la Grande Entrée : deux journées et quart, au sud-est. Sous terre, ça paraît le double.', 'From the Grey Shaft to the Great Entrance: two days and a quarter, to the southeast. Underground, it feels twice as long.')
        ], 'Le Lac Aveugle ? Rien à voir ! La Grande Entrée est au sud du Lac, à deux journées et demie.', 'Blind Lake? Nowhere near it! The Great Entrance is south of the Lake, two days and a half away.',
        S('rel', { a: 'entree', b: 'lac', cap: 'S', j: 2.5, exact: true }, 'Le Lac Aveugle ? Rien à voir ! La Grande Entrée est au sud du Lac, à deux journées et demie.', 'Blind Lake? Nowhere near it! The Great Entrance is south of the Lake, two days and a half away.')),
        Wt('aubin', '📿', 'Frère Aubin', 'Brother Aubin', 'Moine copiste', 'Copyist monk', 'Vœu de silence : il t’écrit ses réponses. Fiable.', 'Vow of silence: he writes his answers down for you. Reliable.', [
          S('rel', { a: 'lac', b: 'puits', cap: 'NE', j: 1.5 }, 'Il écrit : « Le Lac Aveugle est au nord-est du Puits Gris, à une journée et demie. »', 'He writes: "Blind Lake is northeast of the Grey Shaft, a day and a half away."'),
          S('rel', { a: 'chapelle', b: 'lac', cap: 'E', j: 1.5 }, 'Il écrit : « La Chapelle Sainte-Barbe est à l’est du Lac Aveugle, à une journée et demie. » Puis il souligne.', 'He writes: "Saint Barbara’s Chapel is east of Blind Lake, a day and a half away." Then he underlines it.')
        ], 'Il écrit, en tout petit : « La Chapelle est au nord de la Tour, à une journée trois quarts. »', 'He writes, in tiny letters: "The Chapel is north of the Tower, a day and three quarters away."',
        S('rel', { a: 'chapelle', b: 'tour', cap: 'N', j: 1.75, exact: true }, 'Il écrit, en tout petit : « La Chapelle est au nord de la Tour, à une journée trois quarts. »', 'He writes, in tiny letters: "The Chapel is north of the Tower, a day and three quarters away."')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'entree', b: 'hameau', cap: 'E', j: 2 }, 'La Grande Entrée est à l’est du Hameau des Lampes, à deux journées. J’ai chaîné toute la route.', 'The Great Entrance is east of Lamp Hamlet, two days away. I chained the whole road.'),
          S('rel', { a: 'tour', b: 'auberge', cap: 'NE', j: 3 }, 'La Tour d’Aérage est au nord-est de l’Auberge, à trois journées.', 'The Air Tower is northeast of the Inn, three days away.')
        ], 'Les Cuves à Sel sont au sud-ouest du Puits Gris, à une journée et demie. Au pas près.', 'The Salt Vats are southwest of the Grey Shaft, a day and a half away. To the step.',
        S('rel', { a: 'cuves', b: 'puits', cap: 'SW', j: 1.5, exact: true }, 'Les Cuves à Sel sont au sud-ouest du Puits Gris, à une journée et demie. Au pas près.', 'The Salt Vats are southwest of the Grey Shaft, a day and a half away. To the step.')),
        Wt('colin', '🥾', 'Colin', 'Colin', 'Pèlerin', 'Pilgrim', 'S’est déjà perdu trois fois avec le brouillon. Ne croit plus que ses pieds. Fiable.', 'Has already got lost three times with the draft. Trusts only his own feet now. Reliable.', [
          S('rel', { a: 'cuves', b: 'hameau', cap: 'NW', j: 1.5 }, 'Les Cuves à Sel sont au nord-ouest du Hameau des Lampes, à une journée et demie. J’y ai trempé mes ampoules. Mauvaise idée.', 'The Salt Vats are northwest of Lamp Hamlet, a day and a half away. I soaked my blisters in them. Bad idea.'),
          S('order', { list: ['cuves', 'puits', 'lac', 'chapelle'], axis: 'E' }, 'D’ouest en est, mon pèlerinage : les Cuves, le Puits Gris, le Lac Aveugle, la Chapelle Sainte-Barbe.', 'From west to east, my pilgrimage: the Vats, the Grey Shaft, Blind Lake, Saint Barbara’s Chapel.')
        ], 'De l’Auberge au Lac Aveugle : trois journées trois quarts, au nord. Mes genoux s’en souviennent.', 'From the Inn to Blind Lake: three days and three quarters, to the north. My knees remember it.',
        S('rel', { a: 'lac', b: 'auberge', cap: 'N', j: 3.75, exact: true }, 'De l’Auberge au Lac Aveugle : trois journées trois quarts, au nord. Mes genoux s’en souviennent.', 'From the Inn to Blind Lake: three days and three quarters, to the north. My knees remember it.'))
      ],
      faulty: ['garin'],
      scouts: [
        S('rel', { a: 'entree', b: 'lac', cap: 'S' }, 'La Grande Entrée est au sud du Lac Aveugle.', 'The Great Entrance is south of Blind Lake.'),
        S('rel', { a: 'chapelle', b: 'tour', cap: 'N', j: 1.75 }, 'La Chapelle Sainte-Barbe est au nord de la Tour d’Aérage, à une journée trois quarts.', 'Saint Barbara’s Chapel is north of the Air Tower, a day and three quarters away.')
      ],
      outro: T('Sur le linteau de la vraie porte, gravé au couteau : « Deux. » Garin jure qu’il l’avait toujours su.', 'On the lintel of the real door, carved with a knife: "Two." Garin swears he knew it all along.'),
      note: T('Une erreur répétée par deux voix reste une seule erreur.', 'A mistake repeated by two voices is still a single mistake.')
    }
  ];

  ACT3.forEach(function (L) { Levels.list.push(L); });
})(typeof window !== 'undefined' ? window : globalThis);
