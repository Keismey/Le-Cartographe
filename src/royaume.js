/* Le Cartographe — carte du royaume (atlas) : place de chaque contrée sur la grande feuille peinte
   (assets/relief/royaume.webp, 100 × 220 unités, y vers le nord) et découpes de papier du décor.
   Nouvelle contrée : lui donner une ligne ici puis repeindre la feuille (python3 assets/relief/peindre.py). */
(function (root) {
  'use strict';
  var Royaume = {
    W: 100, H: 220,
    contrees: [
      { id: 1, x: 30, y: 20, mark: 'moulin' }, { id: 2, x: 68, y: 38, mark: 'gue' }, { id: 3, x: 76, y: 72, mark: 'phare' }, { id: 4, x: 36, y: 70, mark: 'prairie' },
      { id: 5, x: 28, y: 106, mark: 'chene' }, { id: 6, x: 62, y: 108, mark: 'chateau' }, { id: 7, x: 84, y: 146, mark: 'ile' }, { id: 8, x: 34, y: 144, mark: 'ruines' },
      { id: 9, x: 60, y: 178, mark: 'col' }, { id: 10, x: 28, y: 200, mark: 'pierres' }
    ],
    /* décor : [tampon, x, y, taille] ; caché tant que la contrée la plus proche est sous les nuages */
    decor: [
      ['foret_sombre', 14, 30, 9], ['foret_sombre', 20, 34, 8], ['bois_clair', 45, 26, 8], ['village', 44, 13, 9], ['colline', 84, 52, 9], ['bois_clair', 84, 34, 9], ['ferme', 54, 31, 9],
      ['bois_clair', 52, 52, 8], ['montagne', 17, 62, 13], ['montagne', 25, 57, 10], ['colline', 48, 62, 10], ['colline', 50, 78, 9], ['colline', 20, 78, 10], ['village', 64, 64, 9],
      ['foret_sombre', 16, 100, 10], ['foret_sombre', 40, 100, 9], ['foret_sombre', 20, 116, 10], ['bois_clair', 38, 112, 9], ['tour', 76, 100, 10], ['village', 50, 118, 9], ['colline', 74, 116, 9],
      ['phare', 72, 138, 8], ['phare', 93, 131, 8], ['rochers', 95, 157, 7], ['montagne', 18, 152, 12], ['colline', 48, 136, 9], ['bois_clair', 20, 134, 9],
      ['montagne', 44, 172, 13], ['montagne', 76, 170, 13], ['montagne', 74, 186, 11], ['colline', 16, 192, 9], ['prairie', 42, 208, 9], ['village', 50, 194, 9]
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Royaume;
  else root.Royaume = Royaume;
})(typeof window !== 'undefined' ? window : globalThis);
