/* Le Cartographe — service worker : page en réseau d'abord (mises à jour), le reste en cache ; musiques mises en cache au fil de l'eau */
var V = '9651184e56', CORE = 'core-' + V, MUS = 'music-v1';
/* une seule copie de la page (« index.html ») ; les grandes icônes (512 px) ne servent qu'à l'installation, le navigateur les demande lui-même */
var SHELL = ['index.html', 'manifest.webmanifest', 'icon-192.png'];
/* images et polices (img/, fonts/) : gardées pour jouer hors ligne ; reprises du cache précédent ou du cache du navigateur quand c'est possible */
var FILES = ["img/stamps-village.webp?v=d72173f3","img/stamps-ferme.webp?v=67c4fbbf","img/stamps-auberge.webp?v=9cdfc677","img/stamps-chapelle.webp?v=279d202e","img/stamps-abbaye.webp?v=f1fd7863","img/stamps-tannerie.webp?v=090dec3d","img/stamps-moulin.webp?v=0bcf7097","img/stamps-pont.webp?v=a146084f","img/stamps-pont_casse.webp?v=df5f014f","img/stamps-gue.webp?v=ce4ddf06","img/stamps-source.webp?v=cec080ac","img/stamps-lac.webp?v=575ed7e5","img/stamps-montagne.webp?v=dc4f6a8f","img/stamps-colline.webp?v=83cd312c","img/stamps-col.webp?v=f1420396","img/stamps-falaise.webp?v=0a6ea548","img/stamps-marais.webp?v=15d55ce3","img/stamps-rochers.webp?v=5e0680a0","img/stamps-tour.webp?v=ac670236","img/stamps-fort.webp?v=3e99aa71","img/stamps-ville_fortifiee.webp?v=ae8e9a13","img/stamps-chateau.webp?v=56f092ef","img/stamps-mine.webp?v=0bc065b9","img/stamps-ruines.webp?v=f0b954e4","img/stamps-phare.webp?v=64f09347","img/stamps-port.webp?v=60985d7b","img/stamps-crique.webp?v=9ccf8cfe","img/stamps-epave.webp?v=56b5de3f","img/stamps-ile.webp?v=99a66e53","img/stamps-plage_noire.webp?v=f05dd13e","img/stamps-carriere.webp?v=e0b04ed3","img/stamps-val_perdu.webp?v=dd142bdd","img/stamps-croisee.webp?v=b32c0202","img/stamps-fin_route.webp?v=fc741802","img/stamps-prairie.webp?v=4c1936e5","img/stamps-pierres.webp?v=1f4d9810","img/stamps-bois_clair.webp?v=af1823ca","img/stamps-foret_sombre.webp?v=d69bf5b9","img/stamps-chene.webp?v=977420fa","img/stamps-cabane_bucheron.webp?v=93938e15","img/stamps-cabane_sorciere.webp?v=c90b2caf","img/stamps-mare.webp?v=0cf5b2f1","img/ui-plume.webp?v=d5a32858","img/ui-jeton_eclaireur.webp?v=867703fe","img/ui-etoile.webp?v=a82b359f","img/ui-etoile_vide.webp?v=90ef307e","img/ui-fanion.webp?v=86b9d673","img/ui-sceau_rubans.webp?v=58e15619","img/ui-verdict_ok.webp?v=9e562048","img/ui-verdict_presque.webp?v=a5a7559d","img/ui-verdict_rate.webp?v=96f6cf41","img/portraits-odo.webp?v=976191e7","img/portraits-bartolo.webp?v=66a957d8","img/portraits-pip.webp?v=b7d1614c","img/portraits-odile.webp?v=0313c8da","img/portraits-gaspard.webp?v=0482e730","img/portraits-rufus.webp?v=5c1e14d9","img/portraits-hermance.webp?v=7eba4a18","img/portraits-roi.webp?v=ac4eb3e5","img/portraits-roi_furieux.webp?v=d2fec7c4","img/portraits-roi_severe.webp?v=98a774d0","img/portraits-roi_content.webp?v=8532de16","img/portraits-roi_ravi.webp?v=71c788f7","img/portraits-orlan.webp?v=db5360b2","img/portraits-orlan_triste.webp?v=21363827","img/portraits-orlan_clin.webp?v=3e01f147","img/portraits-orlan_dos.webp?v=2652693a","img/portraits-morgane.webp?v=d783e82c","img/portraits-valmont.webp?v=a8455f88","img/portraits-barbedouce.webp?v=1ddeaf3a","img/portraits-orlan_sage.webp?v=c758668f","img/portraits-yann.webp?v=5827c525","img/portraits-lise.webp?v=3c76e213","img/portraits-marcos.webp?v=75d53083","img/portraits-brigitte.webp?v=d560924a","img/portraits-tom.webp?v=c5e9f04f","img/portraits-hugo.webp?v=49454d50","img/portraits-gil.webp?v=567d9a0e","img/portraits-fee.webp?v=8a4c3992","img/scenes-moulins.webp?v=e7e94cb5","img/scenes-riviere.webp?v=bd786558","img/scenes-chateau.webp?v=5912b100","img/scenes-falaise.webp?v=34240065","img/scenes-paturage.webp?v=d5bd0e5c","img/scenes-foret_nuit.webp?v=bdf8de97","img/scenes-iles.webp?v=510eb791","img/scenes-ruines.webp?v=bf8faa74","img/scenes-voyageurs.webp?v=f37cb5db","img/scenes-enveloppe.webp?v=a0f0e1b9","img/icon.webp?v=aff6dfd6","img/monde-accueil.webp?v=b2d24e65","img/monde-accueil_ailes.webp?v=48ca9b4c","img/monde-accueil_eau.webp?v=e38d8dd9","img/monde-accueil_vie.webp?v=4e8df0c1","img/monde-baleine.webp?v=049943c5","img/monde-barque.webp?v=14315075","img/monde-brume.webp?v=51b16d56","img/monde-cadenas.webp?v=43afddbd","img/monde-cadenas_gris.webp?v=ec8dafb0","img/monde-dragon.webp?v=165c1a73","img/monde-karsa.webp?v=acc70053","img/monde-mappemonde.webp?v=83dfb337","img/monde-mer.webp?v=fd5fc7b7","img/monde-mouettes.webp?v=30a819d7","img/monde-navire.webp?v=b4ae5284","img/monde-nuage.webp?v=768d33d5","img/monde-pic1.webp?v=8baff96f","img/monde-pic2.webp?v=4cb97e6d","img/monde-pic3.webp?v=ac1526bc","img/monde-royaume.webp?v=b4906cde","img/monde-ruban.webp?v=d73946ef","img/monde-sable.webp?v=e1b69821","img/monde-sylvane.webp?v=a8ff8744","img/monde-vagues.webp?v=3924d9a3","img/portraits-abbesse.webp?v=1dda62b8","img/portraits-abbesse_contente.webp?v=33d3efb0","img/portraits-abbesse_ravie.webp?v=4e5ac7d5","img/portraits-abbesse_severe.webp?v=c550bfdb","img/portraits-aubin.webp?v=dbf13098","img/portraits-bateliere.webp?v=b484c605","img/portraits-colin.webp?v=ad153bea","img/portraits-garin.webp?v=50b0049d","img/portraits-kesh.webp?v=bea93270","img/portraits-khatoun.webp?v=9ab76b49","img/portraits-khatoun_contente.webp?v=2056687a","img/portraits-khatoun_ravie.webp?v=68ff728f","img/portraits-khatoun_severe.webp?v=603d4e26","img/portraits-lisbeth.webp?v=999d6c2c","img/portraits-maud.webp?v=4c3fa6ff","img/portraits-meunier.webp?v=33ef93a1","img/portraits-nadia.webp?v=fa9e3e9f","img/portraits-ostrik.webp?v=ee81937f","img/portraits-oumak.webp?v=1b36997b","img/portraits-saina.webp?v=f227e0ad","img/portraits-saunier.webp?v=b1663b79","img/portraits-sorel.webp?v=f4ab391b","img/portraits-tourbiere.webp?v=5c352295","img/portraits-vigneron.webp?v=485c3ddb","img/scenes-contree10.webp?v=f3fc3692","img/scenes-contree11.webp?v=c19ed83f","img/scenes-contree12.webp?v=396ec0af","img/scenes-contree13.webp?v=685ccf78","img/scenes-contree14.webp?v=60cdaffd","img/scenes-contree15.webp?v=8c0fb8da","img/scenes-contree16.webp?v=f3260d70","img/scenes-contree17.webp?v=f76f1c3d","img/scenes-contree18.webp?v=dab3054c","img/scenes-contree19.webp?v=20153aa4","img/scenes-contree20.webp?v=51551ca8","img/scenes-contree21.webp?v=3d55a77f","img/scenes-contree22.webp?v=a699e122","img/scenes-contree23.webp?v=c7a04552","img/scenes-contree24.webp?v=aeeb3da8","img/scenes-contree9.webp?v=32bf1b41","img/stamps2-auberge.webp?v=4c925016","img/stamps2-bois_clair.webp?v=dfbbb5ec","img/stamps2-chapelle.webp?v=6ae5b523","img/stamps2-cite_pont.webp?v=9f055a42","img/stamps2-col.webp?v=a0b0317c","img/stamps2-colline.webp?v=5aca47e8","img/stamps2-croisee.webp?v=7ecf6af4","img/stamps2-dunes.webp?v=eb23a1ee","img/stamps2-ferme.webp?v=2aba9d8c","img/stamps2-fort.webp?v=52736044","img/stamps2-lac.webp?v=a04bfcf2","img/stamps2-marais.webp?v=19e0d044","img/stamps2-marche.webp?v=b234b6b0","img/stamps2-mesa.webp?v=845dc124","img/stamps2-mine.webp?v=d6a9c587","img/stamps2-montagne.webp?v=972fe372","img/stamps2-peche.webp?v=2deff3f8","img/stamps2-pierres.webp?v=567c3c58","img/stamps2-pilotis.webp?v=e882f67c","img/stamps2-pont.webp?v=3c22962a","img/stamps2-port.webp?v=8651a319","img/stamps2-prairie.webp?v=e66f7616","img/stamps2-pressoir.webp?v=57c0bac8","img/stamps2-refuge.webp?v=1b8b7ae7","img/stamps2-ruines.webp?v=aba47f86","img/stamps2-salines.webp?v=4eb89d8b","img/stamps2-source.webp?v=8e629956","img/stamps2-tour.webp?v=03c155c5","img/stamps2-vignes.webp?v=8eb74192","img/stamps2-village.webp?v=3dd55cd6","img/stamps3-abbaye.webp?v=c88abc78","img/stamps3-auberge.webp?v=14c745e7","img/stamps3-bois_clair.webp?v=658018dc","img/stamps3-cabane_bucheron.webp?v=9aca52e1","img/stamps3-cabane_sorciere.webp?v=b293bdce","img/stamps3-carriere.webp?v=6ffc44b9","img/stamps3-chapelle.webp?v=5dc17231","img/stamps3-chene.webp?v=e1d8d7d6","img/stamps3-col.webp?v=1aeaa307","img/stamps3-colline.webp?v=9b2a5312","img/stamps3-croisee.webp?v=ca9a6d7f","img/stamps3-ferme.webp?v=22ed9dff","img/stamps3-foret_sombre.webp?v=0d194ca0","img/stamps3-gue.webp?v=23ab2418","img/stamps3-lac.webp?v=0f3a34b6","img/stamps3-marais.webp?v=19bc54bc","img/stamps3-mare.webp?v=1af94f16","img/stamps3-mine.webp?v=306f93e4","img/stamps3-montagne.webp?v=d5a5ea36","img/stamps3-moulin.webp?v=7a08a6e4","img/stamps3-petrifie.webp?v=3fce92ab","img/stamps3-pierres.webp?v=0a1423c1","img/stamps3-pont.webp?v=559eb21c","img/stamps3-pont_casse.webp?v=43ba1401","img/stamps3-refuge.webp?v=e8a0261e","img/stamps3-ruines.webp?v=846875fe","img/stamps3-salines.webp?v=c1c04d02","img/stamps3-source.webp?v=3bec3f6f","img/stamps3-tour.webp?v=cc65bb38","img/stamps3-village.webp?v=38905aff","fonts/grenze-gotisch.woff2?v=0d54ee02","fonts/grenze.woff2?v=8fded9cc","fonts/grenze-italique.woff2?v=5e4e5c71","js/three.min.js?v=8d767ddf"];
/* musiques publiées, avec leur empreinte (?v=) : une musique modifiée change d'adresse, l'ancienne est retirée du cache */
var MUSIC = ["music/atlas.mp3?v=210ad732","music/c1.mp3?v=7f4c8e33","music/c2.mp3?v=f45f0864","music/c3.mp3?v=47693c4e","music/c4.mp3?v=7fc76d05","music/c5.mp3?v=820d32c3","music/c6.mp3?v=16f99f76","music/c7.mp3?v=8b555aa2","music/c8.mp3?v=f96cc1f0","music/fin-publier.mp3?v=7a8e316b","music/fin-secret.mp3?v=1f0d90e8","music/jingle-echec.mp3?v=1819ed58","music/jingle-victoire.mp3?v=14a912a0","music/libre.mp3?v=80fa28a6","music/titre.mp3?v=190c8f66"];
var BASE = new URL('./', self.location).pathname;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) {
    /* « reload » : jamais une copie périmée du cache HTTP, la page et ses fichiers restent de la même version */
    return c.addAll(SHELL.map(function (f) { return new Request(f, { cache: 'reload' }); })).then(function () {
      return Promise.all(FILES.map(function (f) {
        return caches.match(f).then(function (hit) { return hit ? c.put(f, hit) : c.add(f); }).catch(function () {});
      }));
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  var keep = MUSIC.map(function (f) { return new URL(f, self.location).href; });
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return (k.indexOf('core-') === 0 || k.indexOf('music-') === 0) && k !== CORE && k !== MUS; }).map(function (k) { return caches.delete(k); }));
  }).then(function () {
    return caches.open(MUS).then(function (c) {
      return c.keys().then(function (rs) { return Promise.all(rs.filter(function (r) { return keep.indexOf(r.url) < 0; }).map(function (r) { return c.delete(r); })); });
    });
  }).then(function () { return self.clients.claim(); }));
});

/* réponse partielle (Range) à partir d'un fichier complet en cache : requis par les lecteurs audio */
function rangeFrom(req, res) {
  var h = req.headers.get('range'); if (!h) return Promise.resolve(res);
  var m = /bytes=(\d*)-(\d*)/.exec(h); if (!m) return Promise.resolve(res);
  return res.arrayBuffer().then(function (buf) {
    var n = buf.byteLength, s = m[1] === '' ? Math.max(0, n - parseInt(m[2], 10)) : parseInt(m[1], 10), en = m[1] !== '' && m[2] !== '' ? Math.min(n - 1, parseInt(m[2], 10)) : n - 1;
    if (s >= n) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
    return new Response(buf.slice(s, en + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + s + '-' + en + '/' + n, 'Content-Length': String(en - s + 1), 'Accept-Ranges': 'bytes' } });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (/\/music\/[^/]+\.mp3$/.test(url.pathname)) {
    var key = url.pathname + url.search;
    e.respondWith(caches.open(MUS).then(function (c) {
      return c.match(key).then(function (hit) {
        if (hit) return rangeFrom(req, hit);
        /* pas encore en cache : un seul téléchargement du fichier entier, joué tout de suite et gardé pour la prochaine fois */
        var h = req.headers.get('range');
        if (!h || /^bytes=0-$/.test(h)) return fetch(key).then(function (r) { if (r.ok) { var cp = r.clone(); e.waitUntil(c.put(key, cp).catch(function () {})); } return r; });
        e.waitUntil(fetch(key).then(function (r) { if (r.ok) return c.put(key, r); }).catch(function () {}));
        return fetch(req);
      });
    }));
    return;
  }

  /* la page du jeu : réseau d'abord pour recevoir les mises à jour ; si le réseau traîne plus de 4 s ou manque, la copie gardée.
     La copie gardée est celle de l'installation : elle va toujours avec les images et polices de son cache. */
  if (url.pathname === BASE || url.pathname === BASE + 'index.html') {
    var net = fetch(req);
    e.respondWith(caches.match('index.html').then(function (hit) {
      if (!hit) return net;
      return Promise.race([net.then(function (r) { return r.ok ? r : hit; }, function () { return hit; }), new Promise(function (res) { setTimeout(function () { res(hit); }, 4000); })]);
    }));
    return;
  }
  /* autres pages du site (planches d'images…) : pas gardées */
  if (req.mode === 'navigate') return;

  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (r) { if (r.ok) { var cp = r.clone(); caches.open(CORE).then(function (c) { c.put(req, cp); }); } return r; });
  }));
});
