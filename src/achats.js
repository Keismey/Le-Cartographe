/* Le Cartographe — achats des actes (un seul paiement chacun, sans abonnement).
   Achats.acheter(produit) → Promise([produits possédés]) ; Achats.restaurer() → pareil ; Achats.prix(produit) → texte.
   Appli Android : l'extension Play Billing « CartoBilling » (à écrire sur le modèle d'OxyBilling) répond à
     details({ ids }) → { produits: [{ id, prix }] },  buy({ id }) → { possedes: [id] },  restore() → { possedes: [id] }.
   Sans elle, l'appli refuse l'achat : rien ne se débloque gratuitement. Sur le web, l'achat est simulé (version d'essai). */
(function (root) {
  'use strict';
  var PRIX = { acte_2: .99, acte_3: .99, acte_4: .99, pack_actes: 1.99 }, lus = {};
  function ext() { var C = root.Capacitor; return C && C.Plugins && C.Plugins.CartoBilling || null; }
  function demande(nom, arg) {
    var e = ext(); if (!e) return Promise.reject(new Error('boutique indisponible'));
    return e[nom](arg || {}).then(function (r) { return r && r.possedes || []; });
  }
  var Achats = {
    essai: !root.APPLI,
    produit: function (acte) { return 'acte_' + acte; }, PACK: 'pack_actes',
    prix: function (id, langue) { if (lus[id]) return lus[id]; try { return new Intl.NumberFormat(langue || 'fr', { style: 'currency', currency: 'EUR' }).format(PRIX[id]); } catch (e) { return PRIX[id] + ' €'; } },
    lire: function () { var e = ext(); if (!e) return Promise.resolve(); return e.details({ ids: Object.keys(PRIX) }).then(function (r) { (r.produits || []).forEach(function (p) { lus[p.id] = p.prix; }); }, function () {}); },
    acheter: function (id) { return Achats.essai ? Promise.resolve([id]) : demande('buy', { id: id }); },
    restaurer: function () { return Achats.essai ? Promise.resolve([]) : demande('restore'); }
  };
  root.Achats = Achats;
})(window);
