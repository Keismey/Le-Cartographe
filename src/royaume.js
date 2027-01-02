/* Le Cartographe — les feuilles de l'atlas, une par acte : place de chaque contrée sur la feuille peinte
   (assets/relief/royaume.webp, karsa.webp, sylvane.webp ; 100 unités de large, y vers le nord) et découpes de papier du décor.
   Une contrée listée ici mais absente des niveaux reste sous les nuages, « à venir ».
   Nouvelle contrée ou nouvel acte : compléter ici puis repeindre (python3 assets/relief/peindre.py). */
(function (root) {
  'use strict';
  var Royaume = { feuilles: [
    { act: 1, image: 'royaume', mer: 'mer', W: 100, H: 170,
      contrees: [
        { id: 1, x: 30, y: 20, mark: 'moulin' }, { id: 2, x: 68, y: 38, mark: 'gue' }, { id: 3, x: 76, y: 72, mark: 'phare' }, { id: 4, x: 36, y: 70, mark: 'prairie' },
        { id: 5, x: 28, y: 106, mark: 'chene' }, { id: 6, x: 62, y: 108, mark: 'chateau' }, { id: 7, x: 84, y: 142, mark: 'ile' }, { id: 8, x: 34, y: 142, mark: 'ruines' }
      ],
      /* décor : [tampon, x, y, taille] ; caché tant que la contrée la plus proche est sous les nuages */
      decor: [
        ['foret_sombre', 16, 27, 9], ['foret_sombre', 20, 34, 8], ['bois_clair', 45, 26, 8], ['village', 44, 13, 9], ['colline', 84, 52, 9], ['bois_clair', 84, 34, 9], ['ferme', 54, 31, 9],
        ['bois_clair', 52, 52, 8], ['montagne', 17, 62, 13], ['montagne', 25, 57, 10], ['colline', 48, 62, 10], ['colline', 50, 78, 9], ['colline', 20, 78, 10], ['village', 64, 64, 9],
        ['foret_sombre', 16, 100, 10], ['foret_sombre', 40, 100, 9], ['foret_sombre', 20, 116, 10], ['bois_clair', 38, 112, 9], ['tour', 76, 100, 10], ['village', 50, 118, 9], ['colline', 74, 116, 9],
        ['phare', 72, 134, 8], ['phare', 93, 127, 8], ['rochers', 95, 153, 7], ['montagne', 18, 150, 12], ['colline', 48, 134, 9], ['bois_clair', 20, 132, 9],
        ['montagne', 38, 158, 12], ['montagne', 50, 157, 13], ['montagne', 62, 159, 11]
      ] },
    { act: 2, image: 'karsa', mer: 'sable', W: 100, H: 180,
      contrees: [
        { id: 9, x: 52, y: 22, mark: 'col' }, { id: 10, x: 30, y: 52, mark: 'pierres' }, { id: 11, x: 72, y: 60, mark: 'pilotis' }, { id: 12, x: 74, y: 94, mark: 'salines' },
        { id: 13, x: 30, y: 88, mark: 'cite_pont' }, { id: 14, x: 26, y: 122, mark: 'vignes' }, { id: 15, x: 68, y: 130, mark: 'peche' }, { id: 16, x: 42, y: 158, mark: 'refuge' }
      ],
      decor: [
        ['montagne', 14, 14, 13], ['montagne', 28, 20, 12], ['montagne', 34, 9, 10], ['montagne', 72, 14, 13], ['montagne', 88, 20, 13], ['montagne', 82, 8, 10], ['tour', 64, 30, 9], ['fort', 50, 10, 9],
        ['village', 14, 46, 9], ['village', 46, 42, 9], ['colline', 12, 62, 9], ['prairie', 44, 60, 9], ['source', 22, 39, 8],
        ['marais', 88, 52, 11], ['pont', 60, 50, 10], ['marais', 58, 70, 9], ['bois_clair', 90, 70, 9], ['mesa', 89, 84, 12], ['mine', 60, 84, 10], ['dunes', 88, 104, 12], ['dunes', 62, 103, 11],
        ['marche', 46, 82, 11], ['tour', 14, 92, 9], ['prairie', 16, 76, 9], ['port', 40, 101, 10], ['ferme', 12, 112, 11], ['pressoir', 42, 116, 9], ['bois_clair', 11, 128, 9], ['colline', 38, 132, 10],
        ['port', 90, 116, 10], ['chapelle', 84, 132, 9], ['village', 90, 148, 10], ['colline', 62, 150, 10], ['montagne', 16, 150, 13], ['montagne', 26, 164, 14], ['montagne', 60, 166, 14], ['montagne', 78, 168, 13], ['ruines', 74, 155, 10]
      ] },
    { act: 3, image: 'sylvane', mer: 'brume', W: 100, H: 180,
      contrees: [
        { id: 17, x: 34, y: 22, mark: 'refuge' }, { id: 18, x: 70, y: 38, mark: 'mine' }, { id: 19, x: 32, y: 58, mark: 'abbaye' }, { id: 20, x: 72, y: 78, mark: 'marais' },
        { id: 21, x: 34, y: 98, mark: 'moulin' }, { id: 22, x: 72, y: 116, mark: 'foret_sombre' }, { id: 23, x: 34, y: 136, mark: 'col' }, { id: 24, x: 62, y: 158, mark: 'pierres' }
      ],
      decor: [
        ['foret_sombre', 20, 12, 10], ['foret_sombre', 50, 14, 10], ['chene', 52, 30, 9], ['bois_clair', 19, 32, 9], ['cabane_bucheron', 66, 18, 8], ['foret_sombre', 82, 22, 10],
        ['montagne', 86, 42, 12], ['montagne', 84, 52, 11], ['village', 54, 42, 9], ['carriere', 62, 54, 8], ['chapelle', 18, 48, 8], ['foret_sombre', 18, 68, 10], ['ferme', 46, 68, 9], ['croisee', 46, 54, 8],
        ['marais', 86, 68, 9], ['marais', 58, 86, 9], ['mare', 84, 90, 8], ['village', 56, 70, 8], ['foret_sombre', 88, 100, 10], ['moulin', 20, 90, 9], ['moulin', 48, 104, 9], ['ferme', 22, 108, 9], ['colline', 46, 90, 9],
        ['foret_sombre', 56, 122, 10], ['foret_sombre', 86, 124, 10], ['foret_sombre', 66, 130, 10], ['tour', 18, 122, 9], ['montagne', 18, 138, 12], ['montagne', 20, 150, 13], ['montagne', 48, 142, 11], ['source', 52, 132, 8],
        ['montagne', 38, 160, 13], ['foret_sombre', 78, 150, 10], ['foret_sombre', 82, 162, 10], ['cabane_sorciere', 48, 168, 9], ['ruines', 78, 138, 9]
      ] }
  ] };
  /* la carte du monde, entre l'accueil et l'atlas : un territoire par acte (x, y : son cœur, où s'accroche son nom).
     decor : ce qu'on y voit une fois les nuages partis ; nuees : les nuages qui le cachent avant, [x, y, taille] */
  Royaume.monde = { act: 0, image: 'mappemonde', mer: 'mer', W: 100, H: 166, actes: [
    { act: 1, x: 37, y: 24, decor: [['chateau', 38, 33, 23], ['foret_sombre', 17, 31, 14], ['monde.pic3', 57, 37, 16], ['moulin', 13, 20, 13], ['village', 62, 26, 14], ['bois_clair', 23, 40, 10], ['phare', 66, 13, 12], ['ferme', 24, 9, 12], ['port', 46, 7, 14]] },
    { act: 2, x: 31, y: 73, decor: [['montagne', 15, 90, 19], ['montagne', 32, 95, 21], ['col', 30, 83, 15], ['mesa', 46, 89, 14], ['village', 49, 80, 14], ['tour', 9, 80, 10], ['source', 16, 78, 11], ['marche', 28, 54, 15], ['pierres', 44, 56, 12]],
      nuees: [[14, 91, 27], [36, 93, 29], [50, 83, 24], [10, 77, 24], [30, 81, 30], [47, 70, 25], [12, 65, 25], [29, 58, 29], [46, 57, 22]] },
    { act: 3, x: 80, y: 58, decor: [['abbaye', 78, 84, 16], ['mine', 83, 95, 12], ['marais', 67, 85, 9], ['foret_sombre', 69, 75, 11], ['cabane_sorciere', 87, 73, 12]],
      nuees: [[74, 102, 24], [89, 97, 22], [72, 90, 24], [89, 86, 25], [69, 76, 22], [90, 72, 22], [74, 62, 27], [89, 60, 18]] },
    { act: 4, x: 52, y: 125, decor: [['val_perdu', 52, 138, 20], ['monde.pic1', 31, 141, 18], ['monde.pic1', 72, 142, 18], ['foret_sombre', 84, 134, 12], ['chene', 20, 130, 13], ['cabane_bucheron', 74, 125, 12], ['colline', 28, 121, 13]],
      nuees: [[26, 144, 29], [50, 149, 30], [75, 146, 29], [20, 133, 25], [42, 138, 30], [66, 136, 30], [84, 133, 24], [30, 120, 29], [72, 120, 29], [51, 117, 25]] }
  ],
    /* au large ; dx, vx : ampleur et vitesse de la dérive */
    large: [['monde.navire', 88, 34, 10, { dx: 2, vx: .13 }], ['monde.dragon', 9, 106, 15, { dx: 1.2, vx: .2 }], ['monde.baleine', 90, 112, 12, { dx: 1.5, vx: .16 }], ['monde.mouettes', 74, 38, 9, { dx: 3, vx: .25 }], ['monde.vagues', 6, 48, 10, { dx: .6, vx: .3 }]]
  };
  Royaume.feuille = function (act) { return Royaume.feuilles.filter(function (f) { return f.act === act; })[0] || Royaume.feuilles[0]; };
  if (typeof module !== 'undefined' && module.exports) module.exports = Royaume;
  else root.Royaume = Royaume;
})(typeof window !== 'undefined' ? window : globalThis);
