/* Le Cartographe — les feuilles de l'atlas, une par acte : place de chaque contrée sur la feuille peinte
   (assets/relief/royaume.webp, karsa.webp ; 100 unités de large, y vers le nord) et découpes de papier du décor.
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
        ['foret_sombre', 14, 30, 9], ['foret_sombre', 20, 34, 8], ['bois_clair', 45, 26, 8], ['village', 44, 13, 9], ['colline', 84, 52, 9], ['bois_clair', 84, 34, 9], ['ferme', 54, 31, 9],
        ['bois_clair', 52, 52, 8], ['montagne', 17, 62, 13], ['montagne', 25, 57, 10], ['colline', 48, 62, 10], ['colline', 50, 78, 9], ['colline', 20, 78, 10], ['village', 64, 64, 9],
        ['foret_sombre', 16, 100, 10], ['foret_sombre', 40, 100, 9], ['foret_sombre', 20, 116, 10], ['bois_clair', 38, 112, 9], ['tour', 76, 100, 10], ['village', 50, 118, 9], ['colline', 74, 116, 9],
        ['phare', 72, 134, 8], ['phare', 93, 127, 8], ['rochers', 95, 153, 7], ['montagne', 18, 150, 12], ['colline', 48, 134, 9], ['bois_clair', 20, 132, 9],
        ['montagne', 38, 162, 12], ['montagne', 50, 160, 13], ['montagne', 62, 163, 11]
      ] },
    { act: 2, image: 'karsa', mer: 'sable', W: 100, H: 180,
      contrees: [
        { id: 9, x: 52, y: 22, mark: 'col' }, { id: 10, x: 30, y: 52, mark: 'pierres' }, { id: 11, x: 72, y: 60, mark: 'pilotis' }, { id: 12, x: 74, y: 94, mark: 'salines' },
        { id: 13, x: 30, y: 88, mark: 'cite_pont' }, { id: 14, x: 26, y: 122, mark: 'vignes' }, { id: 15, x: 68, y: 130, mark: 'peche' }, { id: 16, x: 42, y: 158, mark: 'refuge' }
      ],
      decor: [
        ['montagne', 14, 14, 13], ['montagne', 28, 20, 12], ['montagne', 34, 9, 10], ['montagne', 72, 14, 13], ['montagne', 88, 20, 13], ['montagne', 82, 8, 10], ['tour', 64, 30, 9], ['fort', 50, 10, 9],
        ['village', 14, 46, 9], ['village', 46, 42, 9], ['colline', 12, 62, 9], ['prairie', 44, 60, 9], ['source', 22, 38, 8]
      ] }
  ] };
  Royaume.feuille = function (act) { return Royaume.feuilles.filter(function (f) { return f.act === act; })[0] || Royaume.feuilles[0]; };
  if (typeof module !== 'undefined' && module.exports) module.exports = Royaume;
  else root.Royaume = Royaume;
})(typeof window !== 'undefined' ? window : globalThis);
