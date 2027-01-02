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
    },

    /* ───────────── 19 · L’Abbaye Muette ───────────── */
    {
      id: 19, act: 3, scene: 'contree19',
      title: T('L’Abbaye Muette', 'The Silent Abbey'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 2, scout: 2 },
      draft: { places: { abbaye: [34, 42], ermitage: [56, 48], croisee: [48, 66], bourg: [62, 86], moulin: [84, 56], etang: [52, 16] }, paths: { chemin: [[6, 4], [16, 18], [34, 42], [48, 66], [62, 86], [66, 98]] }, faux: ['ermitage'] },
      king: T('« Mon abbaye. Cette semaine est celle du Grand Silence : mes moines ne répondront à aucune question. Ils écrivent une fois, et c’est tout. »\n\nLe Registre et Frère Aubin ne peuvent pas être questionnés. Une seule erreur d’Orlan, mais attention : on peut aussi recopier une erreur à la plume, avec une très belle écriture.', '"My abbey. This is the week of the Great Silence: my monks will answer no questions. They write once, and that is all."\n\nThe Register and Brother Aubin cannot be questioned. Only one of Orlan’s mistakes here, but beware: a mistake can also be copied out in very beautiful handwriting.'),
      hint: T('Le Chemin du Silence est juste d’un bout à l’autre. Il relie la Carrière, l’Abbaye, la Croisée et le Bourg.', 'The Path of Silence is right from end to end. It links the Quarry, the Abbey, the Crossroads and the Town.'),
      terrain: [
        { k: 'forest', c: [16, 46], r: [8, 8], rot: 12 },
        { k: 'forest', c: [70, 40], r: [7, 6], rot: -10 },
        { k: 'forest', c: [92, 84], r: [7, 9] },
        { k: 'forest', c: [36, 92], r: [8, 5] },
        { k: 'hill', c: [88, 8], r: [10, 6], rot: -6 },
        { k: 'hill', c: [32, 62], r: [6, 5] },
        { k: 'field', c: [74, 70], r: [7, 5], rot: 10 },
        { k: 'field', c: [34, 20], r: [6, 4] },
        { k: 'mountain', c: [6, 92], r: [7, 7] }
      ],
      places: [
        { id: 'abbaye', type: 'abbaye', name: T('Abbaye Muette', 'Silent Abbey'), truth: [34, 42] },
        { id: 'ermitage', type: 'cabane_sorciere', name: T('Ermitage du Houx', 'Holly Hermitage'), truth: [80, 24] },
        { id: 'croisee', type: 'croisee', name: T('Croisée Sans Parole', 'Wordless Crossroads'), truth: [48, 66] },
        { id: 'bourg', type: 'village', name: T('Bourg-aux-Cloches', 'Bellstown'), truth: [62, 86] },
        { id: 'moulin', type: 'moulin', name: T('Moulin des Moines', 'Monks’ Mill'), truth: [84, 56] },
        { id: 'etang', type: 'mare', name: T('Étang des Novices', 'Novices’ Pond'), truth: [52, 16] },
        { id: 'chapelle', type: 'chapelle', name: T('Chapelle du Chut', 'Hush Chapel'), truth: [14, 70] },
        { id: 'carriere', type: 'carriere', name: T('Carrière aux Ardoises', 'Slate Quarry'), truth: [16, 18] }
      ],
      paths: [
        { id: 'chemin', type: 'trail', name: T('Chemin du Silence', 'Path of Silence'), truth: [[6, 4], [16, 18], [34, 42], [48, 66], [62, 86], [66, 98]] }
      ],
      witnesses: [
        Wt('aubin', '📿', 'Frère Aubin', 'Brother Aubin', 'Moine copiste', 'Copyist monk', 'Grand Silence : il écrit une fois, et ne répond à aucune question. Fiable.', 'Great Silence: he writes once and answers no questions. Reliable.', [
          S('rel', { a: 'chapelle', b: 'abbaye', cap: 'NW', j: 1.75 }, 'Il écrit : « La Chapelle du Chut est au nord-ouest de l’Abbaye, à une journée trois quarts. »', 'He writes: "Hush Chapel is northwest of the Abbey, a day and three quarters away."'),
          S('rel', { a: 'ermitage', b: 'etang', cap: 'E', j: 1.5 }, 'Il écrit : « L’Ermitage du Houx est à l’est de l’Étang des Novices, à une journée et demie. J’y porte le pain. »', 'He writes: "Holly Hermitage is east of the Novices’ Pond, a day and a half away. I take the bread there."')
        ], '', '', null,
        { sealed: true }),
        Wt('registre', '📖', 'Le Registre', 'The Register', 'Livre des sorties de l’Abbaye', 'The Abbey’s logbook', 'Tenu par vingt moines depuis cent ans. Quelques pages ont pris l’eau.', 'Kept by twenty monks for a hundred years. A few pages got wet.', [
          S('rel', { a: 'ermitage', b: 'abbaye', cap: 'E', j: 1.25, wrong: true }, '« Ermitage du Houx : une journée et quart de marche depuis l’Abbaye, à l’est. »', '"Holly Hermitage: a day and a quarter on foot from the Abbey, to the east."'),
          S('rel', { a: 'bourg', b: 'croisee', cap: 'NE', j: 1.25 }, '« Bourg-aux-Cloches : une journée et quart depuis la Croisée Sans Parole, au nord-est. Acheté des cierges. »', '"Bellstown: a day and a quarter from the Wordless Crossroads, to the northeast. Bought candles."'),
          S('rel', { a: 'ermitage', b: 'moulin', cap: 'W', j: 1.5, wrong: true }, '« Du Moulin des Moines à l’Ermitage : une journée et demie, à l’ouest. Livré deux sacs. »', '"From the Monks’ Mill to the Hermitage: a day and a half, to the west. Two sacks delivered."')
        ], '', '', null,
        { sealed: true, why: T('Une page avait pris l’eau. Un copiste l’a complétée d’après le brouillon d’Orlan, sans rien dire à personne. Il faut dire qu’il ne pouvait pas.', 'A page had got wet. A copyist filled it in from Orlan’s draft without telling anyone. To be fair, he was not allowed to.') }),
        Wt('colin', '🥾', 'Colin', 'Colin', 'Pèlerin', 'Pilgrim', 'S’est déjà perdu trois fois avec le brouillon. Ne croit plus que ses pieds. Fiable.', 'Has already got lost three times with the draft. Trusts only his own feet now. Reliable.', [
          S('rel', { a: 'ermitage', b: 'croisee', cap: 'SE', j: 2.75 }, 'L’Ermitage du Houx est au sud-est de la Croisée, à deux journées trois quarts. J’y suis arrivé de nuit, trempé.', 'Holly Hermitage is southeast of the Crossroads, two days and three quarters away. I got there at night, soaked.'),
          S('rel', { a: 'etang', b: 'abbaye', cap: 'SE', j: 1.5 }, 'L’Étang des Novices est au sud-est de l’Abbaye, à une journée et demie. Interdit d’y chanter.', 'The Novices’ Pond is southeast of the Abbey, a day and a half away. No singing allowed.')
        ], 'De la Carrière à l’Étang : une journée trois quarts, à l’est. Là, au moins, l’eau fait du bruit.', 'From the Quarry to the Pond: a day and three quarters, to the east. There, at least, the water makes a noise.',
        S('rel', { a: 'etang', b: 'carriere', cap: 'E', j: 1.75, exact: true }, 'De la Carrière à l’Étang : une journée trois quarts, à l’est. Là, au moins, l’eau fait du bruit.', 'From the Quarry to the Pond: a day and three quarters, to the east. There, at least, the water makes a noise.')),
        Wt('maud', '🔥', 'Maud', 'Maud', 'Charbonnière', 'Charcoal burner', 'Vit seule dans la forêt. Parle aux arbres, rarement aux gens. Fiable.', 'Lives alone in the forest. Talks to trees, seldom to people. Reliable.', [
          S('rel', { a: 'carriere', b: 'abbaye', cap: 'SW', j: 1.5 }, 'La Carrière aux Ardoises est au sud-ouest de l’Abbaye, à une journée et demie. Des gens qui se taisent : j’aime bien.', 'The Slate Quarry is southwest of the Abbey, a day and a half away. People who keep quiet: I like that.'),
          S('rel', { a: 'moulin', b: 'croisee', cap: 'E', j: 1.75 }, 'Le Moulin des Moines est à l’est de la Croisée, à une journée trois quarts.', 'The Monks’ Mill is east of the Crossroads, a day and three quarters away.'),
          S('rel', { a: 'ermitage', b: 'bourg', cap: 'S', j: 3.25 }, 'L’Ermitage du Houx est au sud du Bourg, à trois journées et quart. Loin des cloches. Quelqu’un de bien.', 'Holly Hermitage is south of Bellstown, three days and a quarter away. Far from the bells. A sensible person.')
        ], 'L’Ermitage ? une journée et demie du Moulin, droit au sud. L’ermite me prend un sac de charbon par an.', 'The Hermitage? a day and a half from the Mill, straight south. The hermit buys one sack of charcoal a year.',
        S('rel', { a: 'ermitage', b: 'moulin', cap: 'S', j: 1.5, exact: true }, 'L’Ermitage ? une journée et demie du Moulin, droit au sud. L’ermite me prend un sac de charbon par an.', 'The Hermitage? a day and a half from the Mill, straight south. The hermit buys one sack of charcoal a year.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('cross', { a: ['carriere', 'abbaye', 'croisee', 'bourg'], path: 'chemin' }, 'Sur le Chemin du Silence, il y a la Carrière, l’Abbaye, la Croisée et Bourg-aux-Cloches. J’ai tenu jusqu’à l’Abbaye sans parler !', 'On the Path of Silence you find the Quarry, the Abbey, the Crossroads and Bellstown. I kept quiet all the way to the Abbey!'),
          S('rel', { a: 'chapelle', b: 'carriere', cap: 'N', j: 2.5 }, 'De la Carrière à la Chapelle du Chut : deux journées et demie, tout droit au nord. J’ai éternué. Tout le monde m’a regardé.', 'From the Quarry to Hush Chapel: two days and a half, straight north. I sneezed. Everybody stared at me.')
        ], 'Le Moulin des Moines est au sud-est du Bourg, à une journée trois quarts. J’ai entendu les cloches tout du long !', 'The Monks’ Mill is southeast of Bellstown, a day and three quarters away. I heard the bells the whole way!',
        S('rel', { a: 'moulin', b: 'bourg', cap: 'SE', j: 1.75, exact: true }, 'Le Moulin des Moines est au sud-est du Bourg, à une journée trois quarts. J’ai entendu les cloches tout du long !', 'The Monks’ Mill is southeast of Bellstown, a day and three quarters away. I heard the bells the whole way!'))
      ],
      faulty: ['registre'],
      scouts: [
        S('rel', { a: 'ermitage', b: 'moulin', cap: 'S' }, 'L’Ermitage du Houx est au sud du Moulin des Moines.', 'Holly Hermitage is south of the Monks’ Mill.'),
        S('rel', { a: 'chapelle', b: 'croisee', cap: 'W', j: 1.75 }, 'La Chapelle du Chut est à l’ouest de la Croisée Sans Parole, à une journée trois quarts.', 'Hush Chapel is west of the Wordless Crossroads, a day and three quarters away.')
      ],
      outro: T('L’ermite t’ouvre, un doigt sur les lèvres. Sur sa porte, à la craie : « Trois. »', 'The hermit opens the door, a finger on their lips. Chalked on the door: "Three."'),
      note: T('Une belle écriture n’a jamais rendu une phrase vraie.', 'Beautiful handwriting never made a sentence true.')
    },

    /* ───────────── 20 · Les Tourbières ───────────── */
    {
      id: 20, act: 3, scene: 'contree20',
      title: T('Les Tourbières', 'The Peat Bogs'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 3, scout: 2 },
      draft: { places: { hameau: [52, 42], pont: [78, 30], mare: [78, 82], cabane: [50, 86], chapelle: [14, 54], tour: [92, 56] }, paths: { brune: [[98, 40], [78, 58], [54, 68], [28, 62], [2, 36]] }, faux: ['brune'], caps: {"brune":"N"} },
      king: T('« Mes pèlerins y perdent leurs sandales, puis leur chemin. Le brouillon les fait passer du mauvais côté de l’eau. »\n\nCette fois, l’erreur d’Orlan n’est pas un lieu : c’est la rivière. Trouve par où elle passe vraiment et trace-la de nouveau.', '"My pilgrims lose their sandals there, and then their way. The draft leads them along the wrong side of the water."\n\nThis time, Orlan’s mistake is not a place: it is the river. Find out where it really runs and draw it again.'),
      hint: T('La Brune entre bien à l’est et sort bien à l’ouest là où Orlan l’a dessinée. C’est entre les deux qu’il a triché.', 'The Brown River does enter in the east and leave in the west where Orlan drew it. It is in between that he cheated.'),
      terrain: [
        { k: 'marsh', c: [36, 62], r: [9, 6], rot: 12 },
        { k: 'marsh', c: [66, 92], r: [8, 5] },
        { k: 'marsh', c: [70, 10], r: [9, 6], rot: -8 },
        { k: 'marsh', c: [30, 8], r: [8, 5] },
        { k: 'forest', c: [94, 92], r: [7, 7] },
        { k: 'forest', c: [6, 92], r: [7, 7] },
        { k: 'forest', c: [96, 14], r: [6, 8] },
        { k: 'hill', c: [6, 14], r: [8, 7] },
        { k: 'field', c: [66, 46], r: [6, 4] }
      ],
      places: [
        { id: 'hameau', type: 'village', name: T('Hameau de Fond-Noir', 'Blackhollow'), truth: [52, 42] },
        { id: 'pont', type: 'pont', name: T('Pont de Planches', 'Plank Bridge'), truth: [78, 30] },
        { id: 'gue', type: 'gue', name: T('Gué aux Hérons', 'Heron Ford'), truth: [28, 26] },
        { id: 'mare', type: 'mare', name: T('Mare aux Fées', 'Fairy Pool'), truth: [78, 82] },
        { id: 'tourbiere', type: 'marais', name: T('Grande Tourbière', 'Great Bog'), truth: [22, 80] },
        { id: 'cabane', type: 'cabane_bucheron', name: T('Séchoir de Berthe', 'Berthe’s Drying Shed'), truth: [50, 86] },
        { id: 'chapelle', type: 'chapelle', name: T('Chapelle des Bottes', 'Chapel of the Boots'), truth: [14, 54] },
        { id: 'tour', type: 'tour', name: T('Tour du Brouillard', 'Fog Tower'), truth: [92, 56] },
        { id: 'ruines', type: 'ruines', name: T('Ruines du Vieux Bac', 'Old Ferry Ruins'), truth: [52, 6] }
      ],
      paths: [
        { id: 'brune', type: 'river', name: T('La Brune', 'Brown River'), truth: [[98, 40], [78, 30], [54, 22], [28, 26], [2, 36]] }
      ],
      witnesses: [
        Wt('tourbiere', '🟤', 'Berthe', 'Berthe', 'Tourbière', 'Peat cutter', 'Coupe la tourbe depuis quarante ans. Sait où le sol tient. Fiable.', 'Has cut peat for forty years. Knows where the ground holds. Reliable.', [
          S('cross', { a: ['pont', 'gue'], path: 'brune' }, 'La Brune passe sous le Pont de Planches, puis par le Gué aux Hérons. J’y rince ma bêche tous les soirs.', 'The Brown River runs under the Plank Bridge, then through Heron Ford. I rinse my spade there every evening.'),
          S('side', { a: 'hameau', path: 'brune', cap: 'N' }, 'Chez moi, au Hameau, on est sur la rive nord de la Brune. Le soleil de midi tape sur l’eau, pas dans le dos.', 'At home in Blackhollow, we are on the north bank of the Brown River. The noon sun is on the water, not behind us.')
        ], 'Le Gué aux Hérons est au sud-ouest du Hameau, à une journée et demie. Mets tes pieds où je mets les miens.', 'Heron Ford is southwest of Blackhollow, a day and a half away. Put your feet where I put mine.',
        S('rel', { a: 'gue', b: 'hameau', cap: 'SW', j: 1.5, exact: true }, 'Le Gué aux Hérons est au sud-ouest du Hameau, à une journée et demie. Mets tes pieds où je mets les miens.', 'Heron Ford is southwest of Blackhollow, a day and a half away. Put your feet where I put mine.')),
        Wt('marcos', '🕶️', 'Marcos', 'Marcos', 'Contrebandier', 'Smuggler', 'A suivi la route de l’est, lui aussi. Connaît tous les gués, n’en parle jamais.', 'He took the eastern road too. Knows every ford, never mentions them.', [
          S('side', { a: 'hameau', path: 'brune', cap: 'S', wrong: true }, 'Le Hameau de Fond-Noir ? Rive sud de la Brune, comme sur la carte. Inutile d’aller voir.', 'Blackhollow? South bank of the Brown River, just like on the map. No need to go and look.'),
          S('rel', { a: 'tour', b: 'pont', cap: 'NE', j: 1.5 }, 'La Tour du Brouillard est au nord-est du Pont de Planches, à une journée et demie. De là-haut, on ne voit rien. Parfait endroit.', 'The Fog Tower is northeast of the Plank Bridge, a day and a half away. You can see nothing from up there. A perfect spot.'),
          S('rel', { a: 'gue', b: 'chapelle', cap: 'NE', j: 0.75, wrong: true }, 'Le Gué aux Hérons est au nord-est de la Chapelle des Bottes, à trois quarts de journée. Enfin, c’est ce qu’on m’a dit.', 'Heron Ford is northeast of the Chapel of the Boots, three quarters of a day away. Well, so I was told.')
        ], 'D’accord, d’accord. Le Gué est au sud-est de la Chapelle, à une journée et demie. Et vous n’avez vu aucune barque.', 'All right, all right. The Ford is southeast of the Chapel, a day and a half away. And you saw no boats.',
        S('rel', { a: 'gue', b: 'chapelle', cap: 'SE', j: 1.5, exact: true }, 'D’accord, d’accord. Le Gué est au sud-est de la Chapelle, à une journée et demie. Et vous n’avez vu aucune barque.', 'All right, all right. The Ford is southeast of the Chapel, a day and a half away. And you saw no boats.'),
        { why: T('Marcos cache ses barques au Gué aux Hérons. Le faux tracé d’Orlan éloignait tout le monde : il n’allait pas s’en plaindre.', 'Marcos hides his boats at Heron Ford. Orlan’s false line kept everyone away: he was not going to complain.') }),
        Wt('colin', '🥾', 'Colin', 'Colin', 'Pèlerin', 'Pilgrim', 'S’est déjà perdu trois fois avec le brouillon. Ne croit plus que ses pieds. Fiable.', 'Has already got lost three times with the draft. Trusts only his own feet now. Reliable.', [
          S('opp', { a: 'hameau', b: 'ruines', path: 'brune' }, 'La Brune passe entre le Hameau et les Ruines du Vieux Bac. Je le sais : j’ai traversé à la nage.', 'The Brown River runs between Blackhollow and the Old Ferry Ruins. I should know: I swam across.'),
          S('rel', { a: 'ruines', b: 'hameau', cap: 'S', j: 1.75 }, 'Les Ruines du Vieux Bac sont au sud du Hameau, à une journée trois quarts. J’y ai fait sécher mon manteau.', 'The Old Ferry Ruins are south of Blackhollow, a day and three quarters away. I dried my cloak there.')
        ], 'Du Pont de Planches au Gué : deux journées et demie, à l’ouest. J’y ai laissé une botte. Et l’autre.', 'From the Plank Bridge to the Ford: two days and a half, to the west. I lost a boot there. Then the other.',
        S('rel', { a: 'gue', b: 'pont', cap: 'W', j: 2.5, exact: true }, 'Du Pont de Planches au Gué : deux journées et demie, à l’ouest. J’y ai laissé une botte. Et l’autre.', 'From the Plank Bridge to the Ford: two days and a half, to the west. I lost a boot there. Then the other.')),
        Wt('aubin', '📿', 'Frère Aubin', 'Brother Aubin', 'Moine copiste', 'Copyist monk', 'Vœu de silence : il t’écrit ses réponses. Fiable.', 'Vow of silence: he writes his answers down for you. Reliable.', [
          S('rel', { a: 'tourbiere', b: 'chapelle', cap: 'N', j: 1.25 }, 'Il écrit : « La Grande Tourbière est au nord de la Chapelle des Bottes, à une journée et quart. »', 'He writes: "The Great Bog is north of the Chapel of the Boots, a day and a quarter away."'),
          S('rel', { a: 'tourbiere', b: 'cabane', cap: 'W', j: 1.5 }, 'Il écrit : « La Grande Tourbière est à l’ouest du Séchoir de Berthe, à une journée et demie. » La page sent la fumée.', 'He writes: "The Great Bog is west of Berthe’s Drying Shed, a day and a half away." The page smells of smoke.')
        ], 'Il écrit : « Les Ruines sont au sud-ouest du Pont de Planches, à une journée trois quarts. »', 'He writes: "The Ruins are southwest of the Plank Bridge, a day and three quarters away."',
        S('rel', { a: 'ruines', b: 'pont', cap: 'SW', j: 1.75, exact: true }, 'Il écrit : « Les Ruines sont au sud-ouest du Pont de Planches, à une journée trois quarts. »', 'He writes: "The Ruins are southwest of the Plank Bridge, a day and three quarters away."')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'gue', b: 'pont', cap: 'W', j: 2.5 }, 'Le Gué aux Hérons est à l’ouest du Pont de Planches, à deux journées et demie. J’ai perdu ma chaîne dans la vase, mais pas le chiffre.', 'Heron Ford is west of the Plank Bridge, two days and a half away. I lost my chain in the mud, but not the figure.'),
          S('rel', { a: 'mare', b: 'cabane', cap: 'E', j: 1.5 }, 'La Mare aux Fées est à l’est du Séchoir, à une journée et demie.', 'The Fairy Pool is east of the Drying Shed, a day and a half away.')
        ], 'La Mare aux Fées est au nord du Pont de Planches, à deux journées et demie. J’ai compté à voix haute, pour ne pas couler.', 'The Fairy Pool is north of the Plank Bridge, two days and a half away. I counted out loud, to keep from sinking.',
        S('rel', { a: 'mare', b: 'pont', cap: 'N', j: 2.5, exact: true }, 'La Mare aux Fées est au nord du Pont de Planches, à deux journées et demie. J’ai compté à voix haute, pour ne pas couler.', 'The Fairy Pool is north of the Plank Bridge, two days and a half away. I counted out loud, to keep from sinking.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('rel', { a: 'cabane', b: 'hameau', cap: 'N', j: 2.25 }, 'Le Séchoir de Berthe est au nord du Hameau, à deux journées et quart. Et pour y aller, on ne croise pas une goutte de rivière !', 'Berthe’s Drying Shed is north of Blackhollow, two days and a quarter away. And you never cross a drop of river to get there!'),
          S('rel', { a: 'gue', b: 'ruines', cap: 'NW', j: 1.5 }, 'Des Ruines du Vieux Bac au Gué aux Hérons : une journée et demie, au nord-ouest. J’ai fait peur à un héron. Lui aussi !', 'From the Old Ferry Ruins to Heron Ford: a day and a half, to the northwest. I scared a heron. It scared me too!')
        ], 'De la Tour à la Mare aux Fées : une journée et demie, au nord-ouest. J’ai pas vu de fée. Une grenouille, oui.', 'From the Tower to the Fairy Pool: a day and a half, to the northwest. I saw no fairies. A frog, yes.',
        S('rel', { a: 'mare', b: 'tour', cap: 'NW', j: 1.5, exact: true }, 'De la Tour à la Mare aux Fées : une journée et demie, au nord-ouest. J’ai pas vu de fée. Une grenouille, oui.', 'From the Tower to the Fairy Pool: a day and a half, to the northwest. I saw no fairies. A frog, yes.'))
      ],
      faulty: ['marcos'],
      scouts: [
        S('side', { a: 'hameau', path: 'brune', cap: 'N' }, 'Le Hameau de Fond-Noir est sur la rive nord de la Brune.', 'Blackhollow is on the north bank of the Brown River.'),
        S('rel', { a: 'gue', b: 'ruines', cap: 'NW', j: 1.5 }, 'Le Gué aux Hérons est au nord-ouest des Ruines du Vieux Bac, à une journée et demie.', 'Heron Ford is northwest of the Old Ferry Ruins, a day and a half away.')
      ],
      outro: T('Sous une planche du pont, gravé à l’envers pour qui se penche : « Quatre. »', 'Under a plank of the bridge, carved upside down for whoever leans over: "Four."'),
      note: T('Avant de déplacer dix maisons, demande-toi si ce n’est pas la rivière qui ment.', 'Before you move ten houses, ask yourself whether it is the river that lies.')
    },

    /* ───────────── 21 · Le Pays des Moulins à Vent ───────────── */
    {
      id: 21, act: 3, scene: 'contree21',
      title: T('Le Pays des Moulins à Vent', 'The Windmill Country'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 3, scout: 2 },
      draft: { places: { grand: [14, 24], noir: [56, 52], boiteux: [84, 76], village: [32, 52], ferme: [44, 14], colline: [16, 80], auberge: [60, 84] }, paths: {  }, faux: ['noir'] },
      king: T('« Un jeune homme vous attend là-bas. Il portait les encres d’Orlan. Il parle bien. Il parle même beaucoup. »\n\nSorel, l’apprenti d’Orlan, propose son aide. Il connaît ses brouillons par cœur, et c’est bien le problème. Basile le meunier, lui, marche contre le vent : ses distances sont trop longues.', '"A young man is waiting for you there. He used to carry Orlan’s inks. He speaks well. He even speaks a lot."\n\nSorel, Orlan’s apprentice, offers his help. He knows the drafts by heart, and that is exactly the problem. As for Basile the miller, he walks against the wind: his distances are too long.'),
      hint: T('Orlan n’a pas tracé la Route du Grain. Elle part de l’ouest, passe au Grand Moulin, descend à la Ferme, puis remonte vers l’est et le nord.', 'Orlan did not draw the Grain Road. It starts in the west, passes the Great Mill, drops down to the Farm, then climbs to the east and the north.'),
      terrain: [
        { k: 'hill', c: [10, 62], r: [8, 6], rot: 8 },
        { k: 'hill', c: [62, 64], r: [7, 5] },
        { k: 'hill', c: [62, 8], r: [8, 4] },
        { k: 'field', c: [56, 34], r: [8, 5], rot: 10 },
        { k: 'field', c: [14, 8], r: [8, 4] },
        { k: 'field', c: [94, 90], r: [5, 7] },
        { k: 'field', c: [50, 68], r: [5, 4] },
        { k: 'forest', c: [4, 42], r: [4, 8] },
        { k: 'forest', c: [40, 94], r: [8, 4] },
        { k: 'water', c: [98, 10], r: [6, 12] }
      ],
      places: [
        { id: 'grand', type: 'moulin', name: T('Grand Moulin', 'Great Mill'), truth: [14, 24] },
        { id: 'noir', type: 'moulin', name: T('Moulin Noir', 'Black Mill'), truth: [80, 28] },
        { id: 'boiteux', type: 'moulin', name: T('Moulin Boiteux', 'Lame Mill'), truth: [84, 76] },
        { id: 'village', type: 'village', name: T('Ventebise', 'Galeham'), truth: [32, 52] },
        { id: 'ferme', type: 'ferme', name: T('Ferme aux Cent Sacs', 'Hundred-Sack Farm'), truth: [44, 14] },
        { id: 'colline', type: 'colline', name: T('Butte aux Cerfs-Volants', 'Kite Hill'), truth: [16, 80] },
        { id: 'auberge', type: 'auberge', name: T('Auberge du Bonnet Envolé', 'Flying Bonnet Inn'), truth: [60, 84] },
        { id: 'croisee', type: 'croisee', name: T('Croisée des Quatre-Vents', 'Four Winds Crossroads'), truth: [82, 50] },
        { id: 'chapelle', type: 'chapelle', name: T('Chapelle Sainte-Aile', 'Saint Wing’s Chapel'), truth: [34, 76] }
      ],
      paths: [
        { id: 'route', type: 'road', name: T('Route du Grain', 'Grain Road'), truth: [[2, 34], [14, 24], [44, 14], [80, 28], [82, 50], [84, 76], [76, 98]] }
      ],
      witnesses: [
        Wt('sorel', '🤓', 'Sorel', 'Sorel', 'Apprenti d’Orlan', 'Orlan’s apprentice', 'A porté ses encres pendant trois ans. Connaît ses brouillons par cœur.', 'Carried his inks for three years. Knows his drafts by heart.', [
          S('rel', { a: 'noir', b: 'village', cap: 'E', j: 1.25, wrong: true }, 'Le Moulin Noir est à l’est de Ventebise, à une journée et quart. Mon maître l’a dessiné devant moi.', 'The Black Mill is east of Galeham, a day and a quarter away. My master drew it in front of me.'),
          S('rel', { a: 'colline', b: 'village', cap: 'NW', j: 1.5 }, 'La Butte aux Cerfs-Volants est au nord-ouest de Ventebise, à une journée et demie. J’y taillais ses plumes.', 'Kite Hill is northwest of Galeham, a day and a half away. I used to cut his quills there.'),
          S('rel', { a: 'noir', b: 'auberge', cap: 'S', j: 1.5, wrong: true }, 'Le Moulin Noir est au sud de l’Auberge du Bonnet Envolé, à une journée et demie. Orlan ne s’est jamais trompé, vous savez.', 'The Black Mill is south of the Flying Bonnet Inn, a day and a half away. Orlan was never wrong, you know.')
        ], '… Le vrai Moulin Noir est à l’est de la Ferme, à deux journées. Il m’avait fait jurer de ne pas le dire.', '… The real Black Mill is east of the Farm, two days away. He made me swear not to tell.',
        S('rel', { a: 'noir', b: 'ferme', cap: 'E', j: 2, exact: true }, '… Le vrai Moulin Noir est à l’est de la Ferme, à deux journées. Il m’avait fait jurer de ne pas le dire.', '… The real Black Mill is east of the Farm, two days away. He made me swear not to tell.'),
        { why: T('Sorel savait. Il défend les erreurs de son maître parce qu’il a promis, et parce qu’il aimerait bien qu’on lui demande pourquoi.', 'Sorel knew. He defends his master’s mistakes because he promised to, and because he would rather like someone to ask him why.') }),
        Wt('meunier', '🌾', 'Basile', 'Basile', 'Meunier', 'Miller', 'Marche toujours contre le vent : ses distances ont environ 30 % de trop. Ses directions sont justes.', 'Always walks against the wind: his distances are about 30% too long. His directions are right.', [
          S('cross', { a: ['grand', 'ferme', 'noir', 'boiteux'], path: 'route' }, 'La Route du Grain ? Grand Moulin, Ferme aux Cent Sacs, Moulin Noir, Moulin Boiteux. Je la fais toutes les semaines, et je parle à tout le monde !', 'The Grain Road? Great Mill, Hundred-Sack Farm, Black Mill, Lame Mill. I do it every week, and I talk to everyone!'),
          S('rel', { a: 'grand', b: 'ferme', cap: 'W', j: 2 }, 'De la Ferme à mon Grand Moulin : deux journées, à l’ouest. Avec ce vent, j’avance de deux pas et je recule d’un !', 'From the Farm to my Great Mill: two days, to the west. In this wind, I take two steps forward and one back!'),
          S('rel', { a: 'noir', b: 'boiteux', cap: 'S', j: 3 }, 'Le Moulin Noir est au sud du Moulin Boiteux, à trois journées. Mon cousin le tient. Il boite aussi, tiens.', 'The Black Mill is south of the Lame Mill, three days away. My cousin runs it. He limps too, come to think of it.')
        ], 'La Croisée des Quatre-Vents est au nord du Moulin Noir, à une journée. Celle-là, je l’ai faite un jour sans vent, le chiffre est bon.', 'The Four Winds Crossroads is north of the Black Mill, a day away. I walked that one on a windless day, so the figure is right.',
        S('rel', { a: 'croisee', b: 'noir', cap: 'N', j: 1, exact: true }, 'La Croisée des Quatre-Vents est au nord du Moulin Noir, à une journée. Celle-là, je l’ai faite un jour sans vent, le chiffre est bon.', 'The Four Winds Crossroads is north of the Black Mill, a day away. I walked that one on a windless day, so the figure is right.'),
        { bias: { dist: 1.3 } }),
        Wt('colin', '🥾', 'Colin', 'Colin', 'Pèlerin', 'Pilgrim', 'S’est déjà perdu trois fois avec le brouillon. Ne croit plus que ses pieds. Fiable.', 'Has already got lost three times with the draft. Trusts only his own feet now. Reliable.', [
          S('rel', { a: 'chapelle', b: 'village', cap: 'N', j: 1.25 }, 'La Chapelle Sainte-Aile est au nord de Ventebise, à une journée et quart. Mon chapeau y est arrivé avant moi.', 'Saint Wing’s Chapel is north of Galeham, a day and a quarter away. My hat got there before me.'),
          S('rel', { a: 'chapelle', b: 'auberge', cap: 'W', j: 1.25 }, 'La Chapelle Sainte-Aile est à l’ouest de l’Auberge, à une journée et quart.', 'Saint Wing’s Chapel is west of the Inn, a day and a quarter away.'),
          S('rel', { a: 'ferme', b: 'noir', cap: 'W', j: 2 }, 'Du Moulin Noir à la Ferme aux Cent Sacs : deux journées, à l’ouest. J’ai suivi les miettes de farine.', 'From the Black Mill to Hundred-Sack Farm: two days, to the west. I followed the trail of flour.')
        ], 'De l’Auberge au Moulin Boiteux : une journée et quart, à l’est. Vent de face. Évidemment.', 'From the Inn to the Lame Mill: a day and a quarter, to the east. Headwind. Of course.',
        S('rel', { a: 'boiteux', b: 'auberge', cap: 'E', j: 1.25, exact: true }, 'De l’Auberge au Moulin Boiteux : une journée et quart, à l’est. Vent de face. Évidemment.', 'From the Inn to the Lame Mill: a day and a quarter, to the east. Headwind. Of course.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('rel', { a: 'noir', b: 'croisee', cap: 'S', j: 1 }, 'Le Moulin Noir est au sud de la Croisée des Quatre-Vents, à une journée. Mon cerf-volant s’est pris dans ses ailes !', 'The Black Mill is south of the Four Winds Crossroads, a day away. My kite got caught in its sails!'),
          S('rel', { a: 'colline', b: 'chapelle', cap: 'W', j: 1 }, 'La Butte aux Cerfs-Volants est à l’ouest de la Chapelle, à une journée. C’est le meilleur endroit du monde.', 'Kite Hill is west of the Chapel, a day away. It is the best place in the world.')
        ], 'Ventebise est au nord-est du Grand Moulin, à une journée trois quarts. Basile a parlé pendant tout le trajet.', 'Galeham is northeast of the Great Mill, a day and three quarters away. Basile talked the whole way.',
        S('rel', { a: 'village', b: 'grand', cap: 'NE', j: 1.75, exact: true }, 'Ventebise est au nord-est du Grand Moulin, à une journée trois quarts. Basile a parlé pendant tout le trajet.', 'Galeham is northeast of the Great Mill, a day and three quarters away. Basile talked the whole way.')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'croisee', b: 'auberge', cap: 'SE', j: 2 }, 'La Croisée des Quatre-Vents est au sud-est de l’Auberge, à deux journées. J’ai lesté ma chaîne avec des pierres.', 'The Four Winds Crossroads is southeast of the Inn, two days away. I weighted my chain with stones.'),
          S('rel', { a: 'ferme', b: 'village', cap: 'S', j: 2 }, 'La Ferme aux Cent Sacs est au sud de Ventebise, à deux journées. J’en ai compté quatre-vingt-dix-huit.', 'Hundred-Sack Farm is south of Galeham, two days away. I counted ninety-eight.'),
          S('rel', { a: 'boiteux', b: 'colline', cap: 'E', j: 3.5 }, 'De la Butte aux Cerfs-Volants au Moulin Boiteux : trois journées et demie, à l’est. Vérifié à la lunette.', 'From Kite Hill to the Lame Mill: three days and a half, to the east. Checked with a spyglass.')
        ], 'La Croisée est au sud du Moulin Boiteux, à une journée et quart. Mesuré deux fois, décoiffé deux fois.', 'The Crossroads are south of the Lame Mill, a day and a quarter away. Measured twice, ruffled twice.',
        S('rel', { a: 'croisee', b: 'boiteux', cap: 'S', j: 1.25, exact: true }, 'La Croisée est au sud du Moulin Boiteux, à une journée et quart. Mesuré deux fois, décoiffé deux fois.', 'The Crossroads are south of the Lame Mill, a day and a quarter away. Measured twice, ruffled twice.'))
      ],
      faulty: ['sorel'],
      scouts: [
        S('rel', { a: 'noir', b: 'auberge', j: 3 }, 'Le Moulin Noir est à trois journées de l’Auberge du Bonnet Envolé.', 'The Black Mill is three days from the Flying Bonnet Inn.'),
        S('rel', { a: 'chapelle', b: 'colline', cap: 'E' }, 'La Chapelle Sainte-Aile est à l’est de la Butte aux Cerfs-Volants.', 'Saint Wing’s Chapel is east of Kite Hill.')
      ],
      outro: T('Sur une aile du Moulin Noir, peint en grand : « Cinq. » Sorel regarde ailleurs. « Bon. Je viens avec toi. »', 'On one sail of the Black Mill, painted large: "Five." Sorel looks away. "Fine. I am coming with you."'),
      note: T('On ne protège pas un maître en répétant ses erreurs.', 'You do not protect a master by repeating his mistakes.')
    },

    /* ───────────── 22 · La Forêt Pétrifiée ───────────── */
    {
      id: 22, act: 3, scene: 'contree22',
      title: T('La Forêt Pétrifiée', 'The Petrified Forest'),
      scale: 20, tol: { ok: 12, near: 19 }, tokens: { ask: 3, scout: 2 },
      draft: { places: { roi: [66, 70], dame: [28, 32], source: [48, 50], village: [80, 32], colline: [44, 88], prieure: [90, 88], auberge: [54, 12] }, paths: { ru: [[48, 50], [62, 40], [80, 32], [99, 24]] }, faux: ['roi', 'dame'] },
      king: T('« Ici, mes pèlerins ne se perdent pas. Ils arrivent au bon endroit, devant le mauvais arbre. Ils prient quand même. »\n\nDeux erreurs d’Orlan, cette fois, et elles se cachent l’une l’autre : la carte a l’air parfaitement juste.', '"Here, my pilgrims do not get lost. They reach the right spot and stand before the wrong tree. They pray all the same."\n\nTwo of Orlan’s mistakes this time, and each one hides the other: the map looks perfectly right.'),
      hint: T('La Source, le Ru Blanc, l’Auberge et le Prieuré sont à leur place. Pars d’eux, et méfie-toi des arbres.', 'The Spring, the White Rill, the Inn and the Priory are where they should be. Start from them, and beware of the trees.'),
      terrain: [
        { k: 'forest', c: [34, 64], r: [7, 6], rot: 10 },
        { k: 'forest', c: [62, 62], r: [6, 5], rot: -12 },
        { k: 'forest', c: [6, 38], r: [5, 8] },
        { k: 'forest', c: [96, 76], r: [4, 6] },
        { k: 'hill', c: [24, 90], r: [9, 5] },
        { k: 'hill', c: [78, 10], r: [9, 6], rot: -6 },
        { k: 'hill', c: [62, 26], r: [5, 4] },
        { k: 'mountain', c: [95, 8], r: [5, 6] },
        { k: 'field', c: [36, 20], r: [5, 4] }
      ],
      places: [
        { id: 'roi', type: 'petrifie', name: T('Vieux Roi de Pierre', 'Old Stone King'), truth: [28, 32] },
        { id: 'dame', type: 'petrifie', name: T('Dame Grise', 'Grey Lady'), truth: [66, 70] },
        { id: 'source', type: 'source', name: T('Source qui Fige', 'Stilling Spring'), truth: [48, 50] },
        { id: 'village', type: 'village', name: T('Bruyère-Mauve', 'Heatherby'), truth: [80, 32] },
        { id: 'bois', type: 'foret_sombre', name: T('Bois Vivant', 'Living Wood'), truth: [18, 68] },
        { id: 'colline', type: 'colline', name: T('Colline aux Oiseaux', 'Bird Hill'), truth: [44, 88] },
        { id: 'prieure', type: 'ruines', name: T('Prieuré Gelé', 'Frozen Priory'), truth: [90, 88] },
        { id: 'auberge', type: 'auberge', name: T('Auberge du Chat de Pierre', 'Stone Cat Inn'), truth: [54, 12] },
        { id: 'carriere', type: 'carriere', name: T('Carrière Interdite', 'Forbidden Quarry'), truth: [10, 10] },
        { id: 'refuge', type: 'refuge', name: T('Refuge du Merle', 'Blackbird Refuge'), truth: [92, 54] }
      ],
      paths: [
        { id: 'ru', type: 'river', name: T('Ru Blanc', 'White Rill'), truth: [[48, 50], [62, 40], [80, 32], [99, 24]] }
      ],
      witnesses: [
        Wt('valmont', '🧐', 'Valmont', 'Valmont', 'Cartographe rival', 'Rival cartographer', 'Fait visiter la forêt, brouillon en main. Payable d’avance.', 'Gives tours of the forest, draft in hand. Payment in advance.', [
          S('rel', { a: 'roi', b: 'village', cap: 'N', j: 2, wrong: true }, 'Le Vieux Roi de Pierre est au nord de Bruyère-Mauve, à deux journées. La visite coûte deux pièces.', 'The Old Stone King is north of Heatherby, two days away. The tour costs two coins.'),
          S('rel', { a: 'dame', b: 'roi', j: 2.75 }, 'Entre la Dame Grise et le Vieux Roi, il y a deux journées trois quarts. Trois pièces les deux.', 'Between the Grey Lady and the Old King, it is two days and three quarters. Three coins for both.'),
          S('rel', { a: 'dame', b: 'auberge', cap: 'NW', j: 1.75, wrong: true }, 'La Dame Grise est au nord-ouest de l’Auberge du Chat de Pierre, à une journée trois quarts. Les dames préfèrent commencer par elle.', 'The Grey Lady is northwest of the Stone Cat Inn, a day and three quarters away. Ladies prefer to start with her.')
        ], 'Vous n’allez pas rembourser tout le monde, si ? Le Roi est au nord-ouest de l’Auberge, à une journée trois quarts.', 'You are not going to refund everybody, are you? The King is northwest of the Inn, a day and three quarters away.',
        S('rel', { a: 'roi', b: 'auberge', cap: 'NW', j: 1.75, exact: true }, 'Vous n’allez pas rembourser tout le monde, si ? Le Roi est au nord-ouest de l’Auberge, à une journée trois quarts.', 'You are not going to refund everybody, are you? The King is northwest of the Inn, a day and three quarters away.'),
        { why: T('Valmont fait payer la visite des deux géants depuis l’été. Avouer qu’il montre le Roi à la place de la Dame, ce serait rembourser.', 'Valmont has been charging for tours of the two giants since summer. Admitting that he shows the King in place of the Lady would mean refunds.') }),
        Wt('maud', '🔥', 'Maud', 'Maud', 'Charbonnière', 'Charcoal burner', 'Vit seule dans la forêt. Parle aux arbres, rarement aux gens. Fiable.', 'Lives alone in the forest. Talks to trees, seldom to people. Reliable.', [
          S('rel', { a: 'roi', b: 'source', cap: 'SW', j: 1.25 }, 'Le Vieux Roi est au sud-ouest de la Source qui Fige, à une journée et quart. On le reconnaît : il n’a plus que deux branches.', 'The Old King is southwest of the Stilling Spring, a day and a quarter away. You can tell it is him: he has only two branches left.'),
          S('rel', { a: 'bois', b: 'source', cap: 'NW', j: 1.75 }, 'Le Bois Vivant est au nord-ouest de la Source, à une journée trois quarts. Des arbres qui bougent encore. Ça repose.', 'The Living Wood is northwest of the Spring, a day and three quarters away. Trees that still move. Restful.')
        ], 'La Dame Grise ? deux journées et demie du Bois Vivant, à l’est. Elle ne brûle pas. J’ai essayé.', 'The Grey Lady? two days and a half from the Living Wood, to the east. She does not burn. I tried.',
        S('rel', { a: 'dame', b: 'bois', cap: 'E', j: 2.5, exact: true }, 'La Dame Grise ? deux journées et demie du Bois Vivant, à l’est. Elle ne brûle pas. J’ai essayé.', 'The Grey Lady? two days and a half from the Living Wood, to the east. She does not burn. I tried.')),
        Wt('hugo', '🪓', 'Hugo', 'Hugo', 'Bûcheron', 'Woodcutter', 'Venu couper du hêtre. Précis au pas près. Fiable.', 'Came to cut beech. Accurate to the step. Reliable.', [
          S('rel', { a: 'dame', b: 'prieure', cap: 'SW', j: 1.5 }, 'La Dame Grise est au sud-ouest du Prieuré Gelé, à une journée et demie. J’y ai cassé ma hache.', 'The Grey Lady is southwest of the Frozen Priory, a day and a half away. I broke my axe on her.'),
          S('rel', { a: 'bois', b: 'roi', cap: 'N', j: 1.75 }, 'Du Vieux Roi au Bois Vivant : une journée trois quarts, au nord. Là-bas, enfin, ça sent la résine.', 'From the Old King to the Living Wood: a day and three quarters, to the north. There, at last, it smells of resin.')
        ], 'La Colline aux Oiseaux est au nord-ouest de la Dame Grise, à une journée et demie. Au pas près.', 'Bird Hill is northwest of the Grey Lady, a day and a half away. To the step.',
        S('rel', { a: 'colline', b: 'dame', cap: 'NW', j: 1.5, exact: true }, 'La Colline aux Oiseaux est au nord-ouest de la Dame Grise, à une journée et demie. Au pas près.', 'Bird Hill is northwest of the Grey Lady, a day and a half away. To the step.')),
        Wt('colin', '🥾', 'Colin', 'Colin', 'Pèlerin', 'Pilgrim', 'S’est déjà perdu trois fois avec le brouillon. Ne croit plus que ses pieds. Fiable.', 'Has already got lost three times with the draft. Trusts only his own feet now. Reliable.', [
          S('rel', { a: 'roi', b: 'carriere', cap: 'NE', j: 1.5 }, 'Le Vieux Roi est au nord-est de la Carrière Interdite, à une journée et demie. J’ai prié devant. Cette fois, c’était le bon.', 'The Old King is northeast of the Forbidden Quarry, a day and a half away. I prayed before him. This time it was the right one.'),
          S('rel', { a: 'refuge', b: 'prieure', cap: 'S', j: 1.75 }, 'Le Refuge du Merle est au sud du Prieuré Gelé, à une journée trois quarts. Un lit, un merle, rien d’autre.', 'Blackbird Refuge is south of the Frozen Priory, a day and three quarters away. A bed, a blackbird, nothing else.')
        ], 'De Bruyère-Mauve au Refuge du Merle : une journée et quart, au nord-est. Pour une fois, je ne me suis pas perdu.', 'From Heatherby to Blackbird Refuge: a day and a quarter, to the northeast. For once, I did not get lost.',
        S('rel', { a: 'refuge', b: 'village', cap: 'NE', j: 1.25, exact: true }, 'De Bruyère-Mauve au Refuge du Merle : une journée et quart, au nord-est. Pour une fois, je ne me suis pas perdu.', 'From Heatherby to Blackbird Refuge: a day and a quarter, to the northeast. For once, I did not get lost.')),
        Wt('aubin', '📿', 'Frère Aubin', 'Brother Aubin', 'Moine copiste', 'Copyist monk', 'Vœu de silence : il t’écrit ses réponses. Fiable.', 'Vow of silence: he writes his answers down for you. Reliable.', [
          S('rel', { a: 'dame', b: 'village', cap: 'N', j: 2 }, 'Il écrit : « La Dame Grise est au nord de Bruyère-Mauve, à deux journées. » Il a dessiné sa robe dans la marge.', 'He writes: "The Grey Lady is north of Heatherby, two days away." He has drawn her dress in the margin.'),
          S('rel', { a: 'carriere', b: 'auberge', cap: 'W', j: 2.25 }, 'Il écrit : « La Carrière Interdite est à l’ouest de l’Auberge, à deux journées et quart. Interdit d’y entrer. Interdit d’en parler. »', 'He writes: "The Forbidden Quarry is west of the Inn, two days and a quarter away. No entering. No talking about it."')
        ], 'Il écrit : « La Colline est à l’ouest du Prieuré, à deux journées et quart. »', 'He writes: "The Hill is west of the Priory, two days and a quarter away."',
        S('rel', { a: 'colline', b: 'prieure', cap: 'W', j: 2.25, exact: true }, 'Il écrit : « La Colline est à l’ouest du Prieuré, à deux journées et quart. »', 'He writes: "The Hill is west of the Priory, two days and a quarter away."')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('cross', { a: ['source', 'village'], path: 'ru' }, 'Le Ru Blanc sort de la Source qui Fige et passe à Bruyère-Mauve. J’y ai trempé un bâton : il est devenu tout dur !', 'The White Rill comes out of the Stilling Spring and runs through Heatherby. I dipped a stick in it and it went all hard!'),
          S('rel', { a: 'refuge', b: 'dame', cap: 'SE', j: 1.5 }, 'Le Refuge du Merle est au sud-est de la Dame Grise, à une journée et demie. Elle a vraiment une tête de dame !', 'Blackbird Refuge is southeast of the Grey Lady, a day and a half away. She really does look like a lady!')
        ], 'De la Colline à la Source : deux journées, au sud. J’ai tout descendu en roulant.', 'From the Hill to the Spring: two days, to the south. I rolled all the way down.',
        S('rel', { a: 'source', b: 'colline', cap: 'S', j: 2, exact: true }, 'De la Colline à la Source : deux journées, au sud. J’ai tout descendu en roulant.', 'From the Hill to the Spring: two days, to the south. I rolled all the way down.'))
      ],
      faulty: ['valmont'],
      scouts: [
        S('rel', { a: 'roi', b: 'auberge', cap: 'NW' }, 'Le Vieux Roi de Pierre est au nord-ouest de l’Auberge du Chat de Pierre.', 'The Old Stone King is northwest of the Stone Cat Inn.'),
        S('rel', { a: 'dame', b: 'refuge', cap: 'NW', j: 1.5 }, 'La Dame Grise est au nord-ouest du Refuge du Merle, à une journée et demie.', 'The Grey Lady is northwest of Blackbird Refuge, a day and a half away.')
      ],
      outro: T('Au pied du Vieux Roi, un caillou gravé : « Six. Un pas en avant, un pas en arrière : tu n’as pas bougé. »', 'At the foot of the Old King, a carved pebble: "Six. One step forward, one step back: you have not moved."'),
      note: T('Deux erreurs contraires font une carte qui a l’air juste.', 'Two opposite mistakes make a map that looks right.')
    },

    /* ───────────── 23 · Les Gorges du Sorel ───────────── */
    {
      id: 23, act: 3, scene: 'contree23',
      title: T('Les Gorges du Sorel', 'The Sorel Gorges'),
      scale: 20, tol: { ok: 10, near: 18 }, tokens: { ask: 4, scout: 3 },
      draft: { places: { pont: [46, 46], village: [18, 38], auberge: [76, 54], tour: [62, 96], carriere: [16, 90], chapelle: [68, 32], mine: [26, 12], col: [40, 80] }, paths: { sorel: [[58, 98], [52, 72], [46, 46], [50, 20], [44, 2]] }, faux: ['tour', 'carriere', 'chapelle'] },
      king: T('« La route est taillée dans la falaise. Une erreur, et l’on tombe. Orlan en a mis trois. »\n\nSorel est né ici : il porte le nom du torrent. Il ne défend plus son maître. Garin, lui, a déjà ouvert un nouveau chantier.', '"The road is cut into the cliff. One mistake, and you fall. Orlan put in three."\n\nSorel was born here: he is named after the torrent. He no longer defends his master. Garin, on the other hand, has already opened a new dig.'),
      hint: T('Le Sorel est juste du nord au sud. Orlan n’a pas tracé la Route de la Corniche : elle va d’ouest en est, par Nid-d’Aigle, le Pont Rompu et l’Auberge.', 'The Sorel is right from north to south. Orlan did not draw the Ledge Road: it runs from west to east, through Eagle’s Nest, the Broken Bridge and the Inn.'),
      terrain: [
        { k: 'mountain', c: [64, 68], r: [6, 7], rot: 10 },
        { k: 'mountain', c: [32, 62], r: [5, 6] },
        { k: 'mountain', c: [62, 8], r: [5, 5] },
        { k: 'mountain', c: [6, 72], r: [4, 8] },
        { k: 'mountain', c: [92, 92], r: [7, 6] },
        { k: 'hill', c: [58, 36], r: [5, 4] },
        { k: 'hill', c: [8, 22], r: [6, 7] },
        { k: 'forest', c: [94, 54], r: [5, 6] },
        { k: 'forest', c: [28, 94], r: [5, 4] },
        { k: 'forest', c: [92, 10], r: [6, 6] }
      ],
      places: [
        { id: 'pont', type: 'pont_casse', name: T('Pont Rompu', 'Broken Bridge'), truth: [46, 46] },
        { id: 'gue', type: 'gue', name: T('Gué des Chèvres', 'Goat Ford'), truth: [50, 20] },
        { id: 'village', type: 'village', name: T('Nid-d’Aigle', 'Eagle’s Nest'), truth: [18, 38] },
        { id: 'auberge', type: 'auberge', name: T('Auberge du Vertige', 'Vertigo Inn'), truth: [76, 54] },
        { id: 'tour', type: 'tour', name: T('Tour de la Corneille', 'Crow Tower'), truth: [84, 76] },
        { id: 'carriere', type: 'carriere', name: T('Carrière de Garin', 'Garin’s Quarry'), truth: [16, 62] },
        { id: 'chapelle', type: 'chapelle', name: T('Chapelle du Dernier Pas', 'Last Step Chapel'), truth: [92, 32] },
        { id: 'mine', type: 'mine', name: T('Mine Muette', 'Quiet Mine'), truth: [26, 12] },
        { id: 'col', type: 'col', name: T('Col du Souffle', 'Breathless Pass'), truth: [40, 80] },
        { id: 'moulin', type: 'moulin', name: T('Moulin d’Écume', 'Foam Mill'), truth: [76, 10] }
      ],
      paths: [
        { id: 'sorel', type: 'river', name: T('Le Sorel', 'The Sorel'), truth: [[58, 98], [52, 72], [46, 46], [50, 20], [44, 2]] },
        { id: 'corniche', type: 'road', name: T('Route de la Corniche', 'Ledge Road'), truth: [[2, 30], [18, 38], [46, 46], [76, 54], [98, 68]] }
      ],
      witnesses: [
        Wt('garin', '⛏️', 'Garin', 'Garin', 'Contremaître', 'Foreman', 'A juré de vérifier la carte avant de creuser. N’a pas vérifié.', 'Swore he would check the map before digging. Did not check.', [
          S('rel', { a: 'carriere', b: 'village', cap: 'N', j: 2.5, wrong: true }, 'Ma Carrière est au nord de Nid-d’Aigle, à deux journées et demie. J’ai déjà commandé les échelles.', 'My Quarry is north of Eagle’s Nest, two days and a half away. I have already ordered the ladders.'),
          S('rel', { a: 'mine', b: 'village', cap: 'S', j: 1.25 }, 'La Mine Muette est au sud de Nid-d’Aigle, à une journée et quart. Fermée. Pas par moi.', 'Quiet Mine is south of Eagle’s Nest, a day and a quarter away. Closed. Not by me.'),
          S('rel', { a: 'carriere', b: 'col', cap: 'W', j: 1.25, wrong: true }, 'Du Col du Souffle à ma Carrière : une journée et quart, à l’ouest. On monte, on creuse, on ne discute pas.', 'From Breathless Pass to my Quarry: a day and a quarter, to the west. You climb, you dig, you do not argue.')
        ], 'Encore ?! Bon. La Carrière est au nord de Nid-d’Aigle, à une journée et quart. Je vais rendre les échelles.', 'Again?! Fine. The Quarry is north of Eagle’s Nest, a day and a quarter away. I will return the ladders.',
        S('rel', { a: 'carriere', b: 'village', cap: 'N', j: 1.25, exact: true }, 'Encore ?! Bon. La Carrière est au nord de Nid-d’Aigle, à une journée et quart. Je vais rendre les échelles.', 'Again?! Fine. The Quarry is north of Eagle’s Nest, a day and a quarter away. I will return the ladders.'),
        { why: T('Garin a recommencé : cinquante hommes, le brouillon en main, et pas une pierre. Il préférait que la montagne ait tort.', 'Garin did it again: fifty men, draft in hand, and not a single stone. He would rather the mountain were wrong.') }),
        Wt('sorel', '🤓', 'Sorel', 'Sorel', 'Ancien apprenti d’Orlan', 'Orlan’s former apprentice', 'Il a cessé de couvrir son maître. Précis et fiable.', 'He no longer covers for his master. Accurate and reliable.', [
          S('rel', { a: 'tour', b: 'auberge', cap: 'N', j: 1.25 }, 'La Tour de la Corneille est au nord de l’Auberge du Vertige, à une journée et quart. Celle-là, il l’a déplacée en riant.', 'Crow Tower is north of the Vertigo Inn, a day and a quarter away. He laughed when he moved that one.'),
          S('cross', { a: ['village', 'pont', 'auberge'], path: 'corniche' }, 'La Route de la Corniche relie Nid-d’Aigle, le Pont Rompu et l’Auberge du Vertige. J’allais à l’école par là.', 'The Ledge Road links Eagle’s Nest, the Broken Bridge and the Vertigo Inn. That was my way to school.'),
          S('rel', { a: 'carriere', b: 'village', cap: 'N', j: 1.25 }, 'De chez moi, à Nid-d’Aigle, jusqu’à la Carrière de Garin : une journée et quart, au nord. J’y volais des ardoises pour dessiner.', 'From my home in Eagle’s Nest to Garin’s Quarry: a day and a quarter, to the north. I used to steal slates there to draw on.')
        ], 'Du Pont Rompu à la Tour de la Corneille : deux journées et demie, au nord-est. Je vous le jure, et cette fois sans croiser les doigts.', 'From the Broken Bridge to Crow Tower: two days and a half, to the northeast. I swear, and no crossed fingers this time.',
        S('rel', { a: 'tour', b: 'pont', cap: 'NE', j: 2.5, exact: true }, 'Du Pont Rompu à la Tour de la Corneille : deux journées et demie, au nord-est. Je vous le jure, et cette fois sans croiser les doigts.', 'From the Broken Bridge to Crow Tower: two days and a half, to the northeast. I swear, and no crossed fingers this time.')),
        Wt('lisbeth', '👷‍♀️', 'Lisbeth', 'Lisbeth', 'Mineuse', 'Miner', 'A quitté l’équipe de Garin. Connaît chaque trou de la falaise. Fiable.', 'Has left Garin’s crew. Knows every hole in the cliff. Reliable.', [
          S('rel', { a: 'carriere', b: 'pont', cap: 'NW', j: 1.75 }, 'La Carrière de Garin est au nord-ouest du Pont Rompu, à une journée trois quarts. J’y étais avant lui.', 'Garin’s Quarry is northwest of the Broken Bridge, a day and three quarters away. I was there before he was.'),
          S('rel', { a: 'mine', b: 'gue', cap: 'W', j: 1.25 }, 'La Mine Muette est à l’ouest du Gué des Chèvres, à une journée et quart. On y lavait nos lampes.', 'Quiet Mine is west of Goat Ford, a day and a quarter away. We used to wash our lamps there.')
        ], 'Du Gué des Chèvres au Moulin d’Écume : une journée et demie, à l’est. Les chèvres y vont toutes seules.', 'From Goat Ford to Foam Mill: a day and a half, to the east. The goats go there by themselves.',
        S('rel', { a: 'moulin', b: 'gue', cap: 'E', j: 1.5, exact: true }, 'Du Gué des Chèvres au Moulin d’Écume : une journée et demie, à l’est. Les chèvres y vont toutes seules.', 'From Goat Ford to Foam Mill: a day and a half, to the east. The goats go there by themselves.')),
        Wt('colin', '🥾', 'Colin', 'Colin', 'Pèlerin', 'Pilgrim', 'S’est déjà perdu trois fois avec le brouillon. Ne croit plus que ses pieds. Fiable.', 'Has already got lost three times with the draft. Trusts only his own feet now. Reliable.', [
          S('rel', { a: 'chapelle', b: 'auberge', cap: 'SE', j: 1.25 }, 'La Chapelle du Dernier Pas est au sud-est de l’Auberge, à une journée et quart. J’ai fait l’avant-dernier, et je me suis assis.', 'Last Step Chapel is southeast of the Inn, a day and a quarter away. I took the next-to-last step, then sat down.'),
          S('rel', { a: 'col', b: 'pont', cap: 'N', j: 1.75 }, 'Le Col du Souffle est au nord du Pont Rompu, à une journée trois quarts. J’y ai laissé le mien.', 'Breathless Pass is north of the Broken Bridge, a day and three quarters away. I left my own breath up there.')
        ], 'La Carrière est au sud-ouest du Col, à une journée et demie. On entendait Garin crier d’ici.', 'The Quarry is southwest of the Pass, a day and a half away. You could hear Garin shouting from here.',
        S('rel', { a: 'carriere', b: 'col', cap: 'SW', j: 1.5, exact: true }, 'La Carrière est au sud-ouest du Col, à une journée et demie. On entendait Garin crier d’ici.', 'The Quarry is southwest of the Pass, a day and a half away. You could hear Garin shouting from here.')),
        Wt('meunier', '🌾', 'Basile', 'Basile', 'Meunier', 'Miller', 'Marche toujours contre le vent : ses distances ont environ 30 % de trop. Ses directions sont justes.', 'Always walks against the wind: his distances are about 30% too long. His directions are right.', [
          S('cross', { a: ['gue', 'pont'], path: 'sorel' }, 'Le Sorel passe sous le Pont Rompu, puis au Gué des Chèvres. Il fait encore plus de bruit que moi !', 'The Sorel runs under the Broken Bridge, then through Goat Ford. It is even louder than I am!'),
          S('rel', { a: 'chapelle', b: 'pont', cap: 'E', j: 3.25 }, 'La Chapelle du Dernier Pas est à l’est du Pont Rompu, à trois journées et quart. Dans une gorge, le vent, je ne vous raconte pas !', 'Last Step Chapel is east of the Broken Bridge, three days and a quarter away. And the wind in a gorge, do not get me started!')
        ], 'Le Moulin d’Écume est au sud-ouest de la Chapelle, à une journée et quart. Mon beau-frère me l’a dit, et lui, il marche droit.', 'Foam Mill is southwest of the Chapel, a day and a quarter away. My brother-in-law told me, and he walks straight.',
        S('rel', { a: 'moulin', b: 'chapelle', cap: 'SW', j: 1.25, exact: true }, 'Le Moulin d’Écume est au sud-ouest de la Chapelle, à une journée et quart. Mon beau-frère me l’a dit, et lui, il marche droit.', 'Foam Mill is southwest of the Chapel, a day and a quarter away. My brother-in-law told me, and he walks straight.'),
        { bias: { dist: 1.3 } }),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'moulin', b: 'auberge', cap: 'S', j: 2.25 }, 'Le Moulin d’Écume est au sud de l’Auberge, à deux journées et quart. Mesuré en rappel.', 'Foam Mill is south of the Inn, two days and a quarter away. Measured hanging from a rope.'),
          S('rel', { a: 'tour', b: 'chapelle', cap: 'N', j: 2.25 }, 'La Tour de la Corneille est au nord de la Chapelle, à deux journées et quart.', 'Crow Tower is north of the Chapel, two days and a quarter away.')
        ], 'Le Gué est au sud du Pont Rompu, à une journée et quart. Ne regardez pas en bas.', 'The Ford is south of the Broken Bridge, a day and a quarter away. Do not look down.',
        S('rel', { a: 'gue', b: 'pont', cap: 'S', j: 1.25, exact: true }, 'Le Gué est au sud du Pont Rompu, à une journée et quart. Ne regardez pas en bas.', 'The Ford is south of the Broken Bridge, a day and a quarter away. Do not look down.')),
        Wt('hugo', '🪓', 'Hugo', 'Hugo', 'Bûcheron', 'Woodcutter', 'Venu couper du hêtre. Précis au pas près. Fiable.', 'Came to cut beech. Accurate to the step. Reliable.', [
          S('rel', { a: 'tour', b: 'col', cap: 'E', j: 2.25 }, 'La Tour de la Corneille est à l’est du Col du Souffle, à deux journées et quart. J’ai livré la charpente.', 'Crow Tower is east of Breathless Pass, two days and a quarter away. I delivered the timbers.'),
          S('rel', { a: 'carriere', b: 'mine', cap: 'N', j: 2.5 }, 'De la Mine Muette à la Carrière : deux journées et demie, au nord. J’ai fait le trajet avec un tronc sur le dos.', 'From Quiet Mine to the Quarry: two days and a half, to the north. I did it with a log on my back.')
        ], 'Le Col du Souffle est au nord-est de Nid-d’Aigle, à deux journées et quart. Au pas près, même en pente.', 'Breathless Pass is northeast of Eagle’s Nest, two days and a quarter away. To the step, even uphill.',
        S('rel', { a: 'col', b: 'village', cap: 'NE', j: 2.25, exact: true }, 'Le Col du Souffle est au nord-est de Nid-d’Aigle, à deux journées et quart. Au pas près, même en pente.', 'Breathless Pass is northeast of Eagle’s Nest, two days and a quarter away. To the step, even uphill.'))
      ],
      faulty: ['garin'],
      scouts: [
        S('rel', { a: 'chapelle', b: 'auberge', cap: 'SE' }, 'La Chapelle du Dernier Pas est au sud-est de l’Auberge du Vertige.', 'Last Step Chapel is southeast of the Vertigo Inn.'),
        S('rel', { a: 'tour', b: 'auberge', cap: 'N' }, 'La Tour de la Corneille est au nord de l’Auberge du Vertige.', 'Crow Tower is north of the Vertigo Inn.'),
        S('rel', { a: 'carriere', b: 'pont', cap: 'NW' }, 'La Carrière de Garin est au nord-ouest du Pont Rompu.', 'Garin’s Quarry is northwest of the Broken Bridge.')
      ],
      outro: T('Sorel descend seul au bord de l’eau et remonte avec une ardoise : « Sept. Dans l’ordre : la Tour, la Carrière, la Chapelle. » L’Abbesse brise le sceau du dernier brouillon.', 'Sorel climbs down alone to the water and comes back up with a slate: "Seven. In this order: the Tower, the Quarry, the Chapel." The Abbess breaks the seal on the last draft.'),
      note: T('Une erreur, c’est un faux pas. Trois erreurs, c’est une direction.', 'One mistake is a misstep. Three mistakes are a direction.')
    },

    /* ───────────── 24 · Le Dernier Brouillon ───────────── */
    {
      id: 24, act: 3, scene: 'contree24',
      title: T('Le Dernier Brouillon', 'The Last Draft'),
      scale: 20, tol: { ok: 9, near: 16 }, tokens: { ask: 5, scout: 3 },
      draft: { places: { table: [88, 9], village: [16, 44], lac: [86, 44], tour: [74, 80], seuil: [56, 92] }, paths: {  }, faux: ['seuil'] },
      king: T('« Le voici. Sept brouillons, sept pages d’erreurs. Posez-les bout à bout à partir de la Table, et vous saurez où il est allé. »\n\nUn cap par erreur, une étape par cap : ceux que tu as trouvés sont dans tes Notes d’Orlan. Ce brouillon-ci est presque vide, et il contient une dernière erreur : la plus grande.', '"Here it is. Seven drafts, seven pages of mistakes. Lay them end to end starting from the Table, and you will know where he went."\n\nOne heading per mistake, one stage per heading: those you found are in your Orlan’s notes. This draft is almost empty, and it holds one last mistake: the biggest.'),
      hint: T('La Route d’Orlan part de la Table et finit au Seuil. Deux caps contraires ne mènent nulle part : souviens-toi de la Forêt Pétrifiée.', 'Orlan’s Road starts at the Table and ends at the Threshold. Two opposite headings lead nowhere: remember the Petrified Forest.'),
      terrain: [
        { k: 'mountain', c: [16, 74], r: [7, 6] },
        { k: 'mountain', c: [44, 94], r: [5, 4] },
        { k: 'mountain', c: [5, 62], r: [4, 6] },
        { k: 'forest', c: [38, 38], r: [6, 6], rot: 12 },
        { k: 'forest', c: [92, 62], r: [6, 8] },
        { k: 'forest', c: [42, 10], r: [8, 5] },
        { k: 'forest', c: [92, 94], r: [6, 5] },
        { k: 'hill', c: [72, 58], r: [6, 5] },
        { k: 'hill', c: [8, 8], r: [6, 6] },
        { k: 'field', c: [28, 8], r: [5, 4] }
      ],
      places: [
        { id: 'table', type: 'pierres', name: T('Table des Brouillons', 'Table of Drafts'), truth: [88, 9] },
        { id: 'chene', type: 'chene', name: T('Chêne du Départ', 'Departure Oak'), truth: [68, 9] },
        { id: 'galerie', type: 'mine', name: T('Galerie Condamnée', 'Boarded-Up Tunnel'), truth: [68, 24] },
        { id: 'oratoire', type: 'chapelle', name: T('Oratoire du Silence', 'Oratory of Silence'), truth: [55, 37] },
        { id: 'tourbe', type: 'marais', name: T('Noire-Tourbe', 'Blackpeat'), truth: [55, 53] },
        { id: 'moulin', type: 'moulin', name: T('Moulin Arrêté', 'Stopped Mill'), truth: [43, 65] },
        { id: 'arbre', type: 'petrifie', name: T('Dernier Géant', 'Last Giant'), truth: [31, 77] },
        { id: 'gouffre', type: 'pont_casse', name: T('Pont du Gouffre', 'Chasm Bridge'), truth: [31, 92] },
        { id: 'seuil', type: 'col', name: T('Seuil du Val', 'Threshold of the Vale'), truth: [12, 91] },
        { id: 'village', type: 'village', name: T('Bout-du-Monde', 'World’s End'), truth: [16, 44] },
        { id: 'lac', type: 'lac', name: T('Lac aux Lanternes', 'Lantern Lake'), truth: [86, 44] },
        { id: 'tour', type: 'tour', name: T('Tour du Dernier Feu', 'Last Light Tower'), truth: [74, 80] }
      ],
      paths: [
        { id: 'route', type: 'trail', name: T('Route d’Orlan', 'Orlan’s Road'), truth: [[88, 9], [68, 9], [68, 24], [55, 37], [55, 53], [43, 65], [31, 77], [31, 92], [12, 91]] }
      ],
      witnesses: [
        Wt('maud', '🔥', 'Maud', 'Maud', 'Charbonnière', 'Charcoal burner', 'Vit seule dans la forêt. Parle aux arbres, rarement aux gens. Fiable.', 'Lives alone in the forest. Talks to trees, seldom to people. Reliable.', [
          S('rel', { a: 'chene', b: 'table', cap: 'W', j: 1 }, 'Premier brouillon, cap ouest. Le Chêne du Départ est à l’ouest de la Table, à une journée. C’est là que j’ai vu partir ton homme.', 'First draft, heading west. The Departure Oak is west of the Table, a day away. That is where I saw your man leave.'),
          S('rel', { a: 'chene', b: 'village', cap: 'SE', j: 3.25 }, 'Le Chêne du Départ est au sud-est de Bout-du-Monde, à trois journées et quart.', 'The Departure Oak is southeast of World’s End, three days and a quarter away.')
        ], 'La Galerie Condamnée ? à l’est de Bout-du-Monde, à deux journées trois quarts. J’y mets mon bois au sec.', 'The Boarded-Up Tunnel? east of World’s End, two days and three quarters away. I keep my wood dry in it.',
        S('rel', { a: 'galerie', b: 'village', cap: 'E', j: 2.75, exact: true }, 'La Galerie Condamnée ? à l’est de Bout-du-Monde, à deux journées trois quarts. J’y mets mon bois au sec.', 'The Boarded-Up Tunnel? east of World’s End, two days and three quarters away. I keep my wood dry in it.')),
        Wt('lisbeth', '👷‍♀️', 'Lisbeth', 'Lisbeth', 'Mineuse', 'Miner', 'Venue avec sa lampe et sa corde. Fiable.', 'Came with her lamp and her rope. Reliable.', [
          S('rel', { a: 'galerie', b: 'chene', cap: 'N', j: 0.75 }, 'Le brouillon des Mines penchait au nord. Du Chêne du Départ à la Galerie Condamnée : trois quarts de journée, au nord.', 'The Mines draft leaned north. From the Departure Oak to the Boarded-Up Tunnel: three quarters of a day, to the north.'),
          S('rel', { a: 'galerie', b: 'lac', cap: 'SW', j: 1.25 }, 'La Galerie Condamnée est au sud-ouest du Lac aux Lanternes, à une journée et quart.', 'The Boarded-Up Tunnel is southwest of Lantern Lake, a day and a quarter away.')
        ], 'De la Galerie à l’Oratoire du Silence : une journée, au nord-ouest. Garin n’a pas creusé là. Ouf.', 'From the Tunnel to the Oratory of Silence: a day, to the northwest. Garin did not dig there. Phew.',
        S('rel', { a: 'oratoire', b: 'galerie', cap: 'NW', j: 1, exact: true }, 'De la Galerie à l’Oratoire du Silence : une journée, au nord-ouest. Garin n’a pas creusé là. Ouf.', 'From the Tunnel to the Oratory of Silence: a day, to the northwest. Garin did not dig there. Phew.')),
        Wt('aubin', '📿', 'Frère Aubin', 'Brother Aubin', 'Moine copiste', 'Copyist monk', 'Vœu de silence : il t’écrit ses réponses. Fiable.', 'Vow of silence: he writes his answers down for you. Reliable.', [
          S('rel', { a: 'oratoire', b: 'galerie', cap: 'NW', j: 1 }, 'Il écrit : « Troisième erreur. L’Oratoire du Silence est au nord-ouest de la Galerie Condamnée, à une journée. »', 'He writes: "Third mistake. The Oratory of Silence is northwest of the Boarded-Up Tunnel, a day away."'),
          S('rel', { a: 'oratoire', b: 'lac', cap: 'W', j: 1.5 }, 'Il écrit : « L’Oratoire est à l’ouest du Lac aux Lanternes, à une journée et demie. »', 'He writes: "The Oratory is west of Lantern Lake, a day and a half away."')
        ], 'Il écrit : « L’Oratoire est à l’est de Bout-du-Monde, à deux journées. » Il ajoute : « Bon courage. »', 'He writes: "The Oratory is east of World’s End, two days away." He adds: "Good luck."',
        S('rel', { a: 'oratoire', b: 'village', cap: 'E', j: 2, exact: true }, 'Il écrit : « L’Oratoire est à l’est de Bout-du-Monde, à deux journées. » Il ajoute : « Bon courage. »', 'He writes: "The Oratory is east of World’s End, two days away." He adds: "Good luck."')),
        Wt('tourbiere', '🟤', 'Berthe', 'Berthe', 'Tourbière', 'Peat cutter', 'Coupe la tourbe depuis quarante ans. Sait où le sol tient. Fiable.', 'Has cut peat for forty years. Knows where the ground holds. Reliable.', [
          S('rel', { a: 'tourbe', b: 'oratoire', cap: 'N', j: 0.75 }, 'Il avait poussé ma rivière vers le nord. Alors va au nord : de l’Oratoire à Noire-Tourbe, trois quarts de journée, au nord.', 'He had pushed my river to the north. So go north: from the Oratory to Blackpeat, three quarters of a day, to the north.'),
          S('rel', { a: 'tourbe', b: 'lac', cap: 'W', j: 1.5 }, 'Noire-Tourbe est à l’ouest du Lac aux Lanternes, à une journée et demie. Les lanternes, c’est pour les égarés.', 'Blackpeat is west of Lantern Lake, a day and a half away. The lanterns are for those who get lost.')
        ], 'Noire-Tourbe est au sud-ouest de la Tour du Dernier Feu, à une journée trois quarts. Le soir, on voit sa lumière.', 'Blackpeat is southwest of Last Light Tower, a day and three quarters away. In the evening you can see its light.',
        S('rel', { a: 'tourbe', b: 'tour', cap: 'SW', j: 1.75, exact: true }, 'Noire-Tourbe est au sud-ouest de la Tour du Dernier Feu, à une journée trois quarts. Le soir, on voit sa lumière.', 'Blackpeat is southwest of Last Light Tower, a day and three quarters away. In the evening you can see its light.')),
        Wt('sorel', '🤓', 'Sorel', 'Sorel', 'Ancien apprenti d’Orlan', 'Orlan’s former apprentice', 'Il a cessé de couvrir son maître. Précis et fiable.', 'He no longer covers for his master. Accurate and reliable.', [
          S('rel', { a: 'moulin', b: 'tourbe', cap: 'NW', j: 0.75 }, 'Le Moulin Arrêté est au nord-ouest de Noire-Tourbe, à trois quarts de journée. Cinquième erreur. Celle que j’ai défendue.', 'The Stopped Mill is northwest of Blackpeat, three quarters of a day away. Fifth mistake. The one I defended.'),
          S('rel', { a: 'arbre', b: 'moulin', cap: 'NW', j: 0.75 }, 'Après le Moulin vient le Dernier Géant : trois quarts de journée, au nord-ouest. Et la Forêt Pétrifiée ? Deux erreurs, zéro étape. Il en était très fier.', 'After the Mill comes the Last Giant: three quarters of a day, to the northwest. And the Petrified Forest? Two mistakes, no stage at all. He was very proud of that one.'),
          S('rel', { a: 'moulin', b: 'tour', cap: 'SW', j: 1.75 }, 'Le Moulin Arrêté est au sud-ouest de la Tour du Dernier Feu, à une journée trois quarts.', 'The Stopped Mill is southwest of Last Light Tower, a day and three quarters away.')
        ], 'Du Lac aux Lanternes au Moulin Arrêté : deux journées et demie, au nord-ouest. Orlan m’y a appris à tailler une plume.', 'From Lantern Lake to the Stopped Mill: two days and a half, to the northwest. Orlan taught me to cut a quill there.',
        S('rel', { a: 'moulin', b: 'lac', cap: 'NW', j: 2.5, exact: true }, 'Du Lac aux Lanternes au Moulin Arrêté : deux journées et demie, au nord-ouest. Orlan m’y a appris à tailler une plume.', 'From Lantern Lake to the Stopped Mill: two days and a half, to the northwest. Orlan taught me to cut a quill there.')),
        Wt('valmont', '🧐', 'Valmont', 'Valmont', 'Cartographe rival', 'Rival cartographer', 'A racheté une copie des sept brouillons. Les a lus très vite.', 'Bought a copy of the seven drafts. Read them very fast.', [
          S('rel', { a: 'arbre', b: 'moulin', cap: 'NE', j: 1, wrong: true }, 'Sixième brouillon : l’erreur du Roi de Pierre va au nord-est. Donc le Dernier Géant est au nord-est du Moulin, à une journée. Élémentaire.', 'Sixth draft: the Stone King’s mistake goes northeast. So the Last Giant is northeast of the Mill, a day away. Elementary.'),
          S('rel', { a: 'tour', b: 'lac', cap: 'N', j: 2 }, 'La Tour du Dernier Feu est au nord du Lac aux Lanternes, à deux journées.', 'Last Light Tower is north of Lantern Lake, two days away.'),
          S('rel', { a: 'seuil', b: 'tour', cap: 'NW', j: 1, wrong: true }, 'Le Seuil du Val est au nord-ouest de la Tour, à une journée. C’est dessiné. Que voulez-vous de plus ?', 'The Threshold of the Vale is northwest of the Tower, a day away. It is drawn right there. What more do you want?')
        ], 'J’ai attendu toute la nuit au mauvais endroit. Le Seuil est à l’ouest du Pont du Gouffre, à une journée. Allez-y. Je suis fatigué d’arriver premier.', 'I waited all night in the wrong place. The Threshold is west of Chasm Bridge, a day away. Go on. I am tired of getting there first.',
        S('rel', { a: 'seuil', b: 'gouffre', cap: 'W', j: 1, exact: true }, 'J’ai attendu toute la nuit au mauvais endroit. Le Seuil est à l’ouest du Pont du Gouffre, à une journée. Allez-y. Je suis fatigué d’arriver premier.', 'I waited all night in the wrong place. The Threshold is west of Chasm Bridge, a day away. Go on. I am tired of getting there first.'),
        { why: T('Valmont a suivi l’erreur du Roi et oublié celle de la Dame, qui le ramenait au point de départ. Puis il a cru le dernier dessin.', 'Valmont followed the King’s mistake and forgot the Lady’s, which led him back to where he started. Then he believed the last drawing.') }),
        Wt('colin', '🥾', 'Colin', 'Colin', 'Pèlerin', 'Pilgrim', 'S’est déjà perdu trois fois avec le brouillon. Ne croit plus que ses pieds. Fiable.', 'Has already got lost three times with the draft. Trusts only his own feet now. Reliable.', [
          S('rel', { a: 'arbre', b: 'tour', cap: 'W', j: 2.25 }, 'Le Dernier Géant est à l’ouest de la Tour du Dernier Feu, à deux journées et quart. Je me suis perdu sept fois pour l’apprendre.', 'The Last Giant is west of Last Light Tower, two days and a quarter away. I got lost seven times to learn that.'),
          S('rel', { a: 'gouffre', b: 'arbre', cap: 'N', j: 0.75 }, 'Dans les Gorges, la deuxième erreur allait au nord. Du Dernier Géant au Pont du Gouffre : trois quarts de journée, au nord.', 'In the Gorges, the second mistake went north. From the Last Giant to Chasm Bridge: three quarters of a day, to the north.'),
          S('rel', { a: 'seuil', b: 'arbre', cap: 'NW', j: 1.25 }, 'Le Seuil du Val est au nord-ouest du Dernier Géant, à une journée et quart. Pour une fois, j’étais sur le bon chemin.', 'The Threshold of the Vale is northwest of the Last Giant, a day and a quarter away. For once, I was on the right path.')
        ], 'De Bout-du-Monde au Pont du Gouffre : deux journées et demie, au nord. J’ai traversé les yeux fermés. Ne fais pas pareil.', 'From World’s End to Chasm Bridge: two days and a half, to the north. I crossed with my eyes shut. Do not do the same.',
        S('rel', { a: 'gouffre', b: 'village', cap: 'N', j: 2.5, exact: true }, 'De Bout-du-Monde au Pont du Gouffre : deux journées et demie, au nord. J’ai traversé les yeux fermés. Ne fais pas pareil.', 'From World’s End to Chasm Bridge: two days and a half, to the north. I crossed with my eyes shut. Do not do the same.')),
        Wt('hugo', '🪓', 'Hugo', 'Hugo', 'Bûcheron', 'Woodcutter', 'Venu couper du hêtre. Précis au pas près. Fiable.', 'Came to cut beech. Accurate to the step. Reliable.', [
          S('rel', { a: 'seuil', b: 'village', cap: 'N', j: 2.25 }, 'Le Seuil du Val est au nord de Bout-du-Monde, à deux journées et quart. Plus haut, les arbres penchent tous du même côté.', 'The Threshold of the Vale is north of World’s End, two days and a quarter away. Higher up, the trees all lean the same way.'),
          S('rel', { a: 'lac', b: 'table', cap: 'N', j: 1.75 }, 'Le Lac aux Lanternes est au nord de la Table, à une journée trois quarts.', 'Lantern Lake is north of the Table, a day and three quarters away.')
        ], 'De Bout-du-Monde au Dernier Géant : une journée trois quarts, au nord-est. Je n’y toucherai pas. Promis.', 'From World’s End to the Last Giant: a day and three quarters, to the northeast. I will not touch it. Promise.',
        S('rel', { a: 'arbre', b: 'village', cap: 'NE', j: 1.75, exact: true }, 'De Bout-du-Monde au Dernier Géant : une journée trois quarts, au nord-est. Je n’y toucherai pas. Promis.', 'From World’s End to the Last Giant: a day and three quarters, to the northeast. I will not touch it. Promise.')),
        Wt('tom', '📐', 'Tom', 'Tom', 'Géomètre du roi', 'King’s surveyor', 'Venu du royaume : parle en journées. Mesure tout. Fiable.', 'From the kingdom: talks in days. Measures everything. Reliable.', [
          S('rel', { a: 'seuil', b: 'gouffre', cap: 'W', j: 1 }, 'Le Seuil du Val est à l’ouest du Pont du Gouffre, à une journée. Là-haut, ma boussole a tremblé. Jamais vu ça.', 'The Threshold of the Vale is west of Chasm Bridge, a day away. Up there, my compass trembled. Never seen that before.'),
          S('rel', { a: 'gouffre', b: 'tour', cap: 'W', j: 2.25 }, 'Le Pont du Gouffre est à l’ouest de la Tour du Dernier Feu, à deux journées et quart.', 'Chasm Bridge is west of Last Light Tower, two days and a quarter away.')
        ], 'Le Seuil est à l’ouest de la Tour, à trois journées et quart. Je l’ai mesuré trois fois. L’aiguille, elle, a changé d’avis trois fois.', 'The Threshold is west of the Tower, three days and a quarter away. I measured it three times. The needle changed its mind three times.',
        S('rel', { a: 'seuil', b: 'tour', cap: 'W', j: 3.25, exact: true }, 'Le Seuil est à l’ouest de la Tour, à trois journées et quart. Je l’ai mesuré trois fois. L’aiguille, elle, a changé d’avis trois fois.', 'The Threshold is west of the Tower, three days and a quarter away. I measured it three times. The needle changed its mind three times.')),
        Wt('pip', '🧒', 'Pip', 'Pip', 'Enfant', 'Child', 'Il t’a suivi jusqu’ici. Parle en journées, comme chez lui.', 'He followed you here. Talks in days, as at home.', [
          S('cross', { a: ['table', 'chene', 'galerie', 'oratoire', 'tourbe'], path: 'route' }, 'La Route d’Orlan, au début : la Table, le Chêne, la Galerie, l’Oratoire, Noire-Tourbe. J’ai tout noté sur ma main !', 'Orlan’s Road, the first part: the Table, the Oak, the Tunnel, the Oratory, Blackpeat. I wrote it all on my hand!'),
          S('cross', { a: ['moulin', 'arbre', 'gouffre', 'seuil'], path: 'route' }, 'Et après, la Route d’Orlan passe au Moulin, au Dernier Géant, au Pont du Gouffre, et hop : le Seuil !', 'And then Orlan’s Road goes by the Mill, the Last Giant, Chasm Bridge, and there you are: the Threshold!')
        ], 'De Bout-du-Monde au Moulin Arrêté : une journée trois quarts, au nord-est. Il tourne pas, mais il grince. J’ai pas eu peur.', 'From World’s End to the Stopped Mill: a day and three quarters, to the northeast. It does not turn, but it creaks. I was not scared.',
        S('rel', { a: 'moulin', b: 'village', cap: 'NE', j: 1.75, exact: true }, 'De Bout-du-Monde au Moulin Arrêté : une journée trois quarts, au nord-est. Il tourne pas, mais il grince. J’ai pas eu peur.', 'From World’s End to the Stopped Mill: a day and three quarters, to the northeast. It does not turn, but it creaks. I was not scared.'))
      ],
      faulty: ['valmont'],
      scouts: [
        S('rel', { a: 'seuil', b: 'tour', cap: 'W' }, 'Le Seuil du Val est à l’ouest de la Tour du Dernier Feu.', 'The Threshold of the Vale is west of Last Light Tower.'),
        S('rel', { a: 'tourbe', b: 'village', cap: 'E', j: 2 }, 'Noire-Tourbe est à l’est de Bout-du-Monde, à deux journées.', 'Blackpeat is east of World’s End, two days away.'),
        S('rel', { a: 'arbre', b: 'tour', cap: 'W' }, 'Le Dernier Géant est à l’ouest de la Tour du Dernier Feu.', 'The Last Giant is west of Last Light Tower.')
      ],
      letter: T('Tu as donc tout remis bout à bout. Tu te souviens du Val Perdu ? Tu l’as dessiné au cœur du royaume. Ici, c’est le même. Un val qui s’ouvre à deux endroits : voilà ce que je ne pouvais pas écrire, et voilà pourquoi je le garde. Passé le Seuil, ne te fie plus à ta boussole. Ma dernière erreur penche vers l’est : c’est le chemin du retour. Garde-la.', 'So you have put it all end to end. Do you remember the Lost Vale? You drew it in the heart of the kingdom. This is the same one. A vale that opens in two places: that is what I could not write, and that is why I guard it. Past the Threshold, do not trust your compass. My last mistake leans east: it is the way back. Keep it.'),
      outro: T('Isaure pose son ardoise. Pour la première fois, tu entends sa voix : « Ramenez-le. » Devant toi, le Seuil s’ouvre sur un val noyé de lumière. Dans ta main, l’aiguille de la boussole se met à tourner.', 'Isaure puts down her slate. For the first time, you hear her voice: "Bring him back." Before you, the Threshold opens onto a vale flooded with light. In your hand, the compass needle begins to spin.'),
      note: T('Toutes mes erreurs savaient où elles allaient.', 'All my mistakes knew where they were going.')
    }
  ];

  ACT3.forEach(function (L) { Levels.list.push(L); });
})(typeof window !== 'undefined' ? window : globalThis);
