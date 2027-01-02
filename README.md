# Le Cartographe

Jeu navigateur mobile d'enquête et de cartographie (Keismey Studio) : des témoins décrivent un pays, certains se trompent ; tu recoupes leurs phrases, poses les lieux, traces les rivières, puis remets ta carte au roi.

**État : v2.8** (carte en relief) — 24 contrées (actes 1 à 3 complets), contrée du jour, mode libre, en français, anglais, espagnol, allemand et portugais (Brésil). Installable en application (PWA), jouable hors ligne après la première visite.

Jouer : https://keismey.github.io/Le-Cartographe/

## Jouer en local
`index.html` est une page autonome : l'ouvrir suffit. Le service worker (hors ligne) ne s'active qu'en `http(s)`, par exemple avec `npx serve` ou `python3 -m http.server` à la racine.

## Développer
```
node build.js               # assemble src/* dans dist/
node test/test.js --rapide  # indices vrais/faux, couverture, score (quelques secondes)
node test/gen-test.js 60 --solveur   # contrées générées : cohérence et carte bien déterminée (quelques secondes)
node test/i18n-test.js      # traductions : interface, textes des contrées, contrée du jour dans les 5 langues
node test/test.js           # tout, y compris le solveur qui vérifie que chaque contrée a une solution (plus de 5 minutes)
```
Le build ne demande que Node.
Lancer au moins `--rapide` avant chaque PR, et le test complet quand une contrée change (`src/levels.js`, `src/core.js`).

### Publier
GitHub Pages sert la racine de la branche `main` (`.nojekyll` présent). `build.js` écrit dans `dist/`, qui n'est pas suivi par git ; après un build, copier à la racine les fichiers de `dist/` :
`index.html`, `sw.js`, `manifest.webmanifest`, `icon-*.png`, `img/`, `fonts/`, `js/` et `music/`. La version du service worker est l'empreinte de `index.html` : chaque nouveau build force la mise à jour chez les joueurs.

## Organisation
- `src/core.js` : moteur pur (évaluation des indices, recalage, score), testé par `test/test.js`
- `src/levels.js`, `levels-acte2.js`, `levels-acte3.js` : les contrées (données)
  - Acte 3, le brouillon : `draft = { places, paths, faux }` est posé d'avance sur la carte ; `faux` liste ce qu'Orlan a mis exprès au mauvais endroit, ce qui n'est pas dans `draft` reste à placer. Un élément est « encore au brouillon » tant qu'il est exactement à ses coordonnées de départ (cerné au crayon rouge). Étoiles : 0 si aucune erreur n'est corrigée, 1 au plus tant qu'il en reste une (`Core.stars`).
  - Le cap de chaque erreur compte : mises bout à bout depuis la Table des Brouillons, elles tracent la Route d'Orlan de la contrée 24, une étape par erreur : 17 ouest ; 18 nord ; 19 nord-ouest ; 20 nord (un tracé : cap donné par `draft.caps`) ; 21 nord-ouest ; 22 nord-est et sud-ouest, qui s'annulent ; 23 nord-ouest, nord, ouest. Changer une erreur oblige à changer la 24.
- `src/gen.js` : générateur de contrées (contrée du jour ; 3 difficultés). Tire une carte, écrit des témoignages vrais en reliant chaque lieu à ceux déjà décrits, glisse des erreurs, puis ajoute des témoignages tant que le solveur trouve une carte trop éloignée de la vérité. La contrée du jour a la même graine pour tout le monde (la date) ; sa difficulté suit le jour de la semaine (lundi-mardi facile, week-end difficile).
- `src/i18n.js` : textes FR/EN, notes de mise à jour ; `src/i18n-es.js`, `i18n-de.js`, `i18n-pt.js` : espagnol, allemand, portugais du Brésil
  - Langue : celle de l'appareil au premier lancement (anglais si elle n'est pas prise en charge), `?lang=es|de|pt|fr|en` dans l'adresse, pastille en haut à droite de l'écran titre ou Options.
  - Les contrées restent écrites en `T(fr, en)` ; chaque fichier de langue traduit leurs phrases dans `textes`, indexées par la phrase française exacte. **Nouvelle contrée ou phrase modifiée** : `node test/i18n-test.js --manques` liste les phrases à ajouter dans chaque fichier (en attendant, le jeu les affiche en anglais).
  - La contrée du jour (`src/gen.js`) écrit elle-même ses phrases dans les cinq langues (articles, contractions, datif allemand).
  - Lexique : contrée = comarca / Gebiet / região ; Éclaireur = Explorador / Kundschafter / Batedor ; lieue = legua / Meile / légua.
- `src/monde.js` : la scène (three.js, `src/lib/`) : une feuille posée sur la mer, à plat pendant le relevé, dressée en relief ailleurs. Sans WebGL, rendu 2D à plat (`window.SANS_3D = true` le force pour tester).
- `src/feuille.js` : peint le papier d'une contrée à l'aquarelle (WebGL2, sinon `terrain.js`). Pendant le relevé, `zonesSures()` (`app.js`) ne laisse que les zones qui ne donnent aucun lieu ; le pays entier apparaît sur la carte finie.
- Carte du monde (`Royaume.monde` dans `src/royaume.js`, `renderMonde` dans `src/app.js`) : un territoire par acte. `etatActe(a)` : « nuages » (acte d'avant pas fini, ou acte sans contrées), « cadenas » (à acheter), « ouvert ». Repeindre : `python3 assets/relief/peindre.py --monde`. Navires, créatures, pics et ruban des noms : `assets/relief/monde.py` ; cadenas : `assets/relief/cadenas.js`.
- `src/achats.js` : achat des actes (`acte_2`… et `pack_actes`). Sur le web, l'achat est simulé ; dans l'appli Android il passera par une extension `CartoBilling` (details, buy, restore) **qui reste à écrire** : sans elle, l'achat échoue proprement. La première contrée de chaque acte est gratuite.
- Contrée du jour par acte : `Gen.make(graine, difficulté, acte)`. Celle de l'acte 1 est gratuite ; posséder l'acte 2 ouvre la sienne, en lieues ; celle de l'acte 3 est en journées, avec un brouillon à corriger. Dans un acte, le bouton mène à la sienne (`jourDe`) ; depuis l'accueil et la carte du monde, `choixJour` s'ouvre dès qu'il y en a plusieurs (`actesJour`). L'historique a un onglet par acte. Nouvel acte : ses règles dans `Gen.make` et un texte `dailyTitle4`. Ne pas changer l'ordre des tirages : les anciennes cartes sont recalculées depuis leur date.
- `src/royaume.js` : les feuilles de l'atlas, une par acte (place des contrées, décor, mer ou dunes autour). Après un changement, `python3 assets/relief/peindre.py` repeint `royaume.webp`, `karsa.webp`, `sylvane.webp` (`--acte3` : elle seule) et le reste (numpy, Pillow, scipy).
- `src/histoire.js` : la page d'histoire de chaque acte et celui qui commande la carte (roi, Khatoun, Abbesse). Un texte d'interface peut avoir sa version par acte : `kingWord2` remplace `kingWord` dans l'acte 2. Tant que les portraits d’un chef manquent dans `assets.js`, son emoji s’affiche.
- `src/terrain.js`, `src/art.js` : zones de terrain au crayon, tampons vectoriels, rose des vents
- `src/assets.js` : images du jeu en WebP base64 (généré par `assets/process.py`). Pour la page du site, `build.js` les écrit en fichiers dans `img/` et y ajoute `assets/relief/` ; les polices (`assets/polices/`) vont dans `fonts/`, three.js dans `js/`, et le service worker garde ces fichiers pour le hors-ligne. `artifact.html` garde tout embarqué.
- `src/app.js` : interface et interactions ; `src/style.css` : styles. `tisser()` retrouve les lieux et les tracés dans les phrases (à revérifier pour une nouvelle contrée : un nom qu'il ne reconnaît pas s'affiche sous la phrase) ; `coupe()` coupe les tracés au bord de la carte.
- `src/cloud.js` : sauvegarde en ligne facultative, seulement quand le jeu tourne comme Artifact claude.ai (sinon tout reste dans le `localStorage`)
- `src/sw.js` : modèle du service worker (`__VERSION__` remplacé au build)
- `src/ks-studio.js`, `src/ks-back.js` : outils communs aux jeux Keismey Studio (soutien, écran studio) et gestion du bouton retour du téléphone
- `assets/` : sources graphiques et prompts, non chargés par le jeu (mais servis par Pages comme tout le dépôt)
  - `raw/` : planches d'origine générées ; `out/` : images découpées, dont les icônes PWA et le logo studio repris par `build.js`
  - `process.py` : découpe les planches du royaume et régénère `src/assets.js` (Python, numpy, Pillow, scipy) ; `decoupe.py` : fonctions de découpe communes
  - `actes.py` : images propres à un acte. Poser les planches dans `raw/` (`k-steppe.png`…, noms de `data.js`), lancer `python3 assets/actes.py --voir controle.png`, puis le build. Les images vont dans `actes/` (`stamps2-village.webp`, `portraits-saina.webp`, `scenes-contree9.webp`) et `build.js` les ajoute au jeu. `Art.tampon(type, acte)` prend l'image de l'acte si elle existe, sinon celle du royaume ; dans le mode libre, `village@2` est le village de Karsa. Un emoji disparaît dès que le portrait existe.
  - `data.js`, `build-assets.js` (génère `assets-page.html` et `assets-prompts.md`), `music-prompts.md` : prompts utilisés pour les images et les musiques
  - `relief/` : images de la carte en relief et leurs scripts (`peindre.py`, `accueil.py` pour le tableau de l'accueil, animé par `src/accueil.js`, `decor.py` pour vérifier que rien ne déborde en mer) ; `polices/` : Grenze et Grenze Gotisch (licence OFL)
- `music/` à la racine : les musiques, en un seul exemplaire. `build.js` les lit là (empreinte `?v=` pour le cache) et les copie dans `dist/music/` ; pour changer une musique, remplacer le fichier dans `music/` puis relancer le build.
- `icon-*.png`, `cover.webp`, `og.jpg` à la racine : fichiers publiés (`og.jpg` : image de partage 1200×630 ; `cover.webp` : image de couverture)

## Appli Android (Play Store)

Même principe qu'Oxyblox : Capacitor 8, construit par GitHub Actions.

- `node build.js --appli DIR` : version appli du jeu (pas de service worker, pas de mesure d'audience, pas de hub ni de lien de soutien ; le partage pointe vers la fiche du Play Store ; le bouton retour d'Android ferme le jeu depuis l'écran titre).
- `android-app/` : `capacitor.config.json` (id `com.keismey.cartographe`), `MainActivity.java` (plein écran), `icones.py`, `ks-back.js` (retour Android).
- Une seule fois : créer le secret `KEYSTORE_PASSWORD`, lancer l'action « Créer la clé Android », puis enregistrer le contenu de `KEYSTORE_BASE64.txt` dans le secret `KEYSTORE_BASE64` et garder `upload.jks` en lieu sûr.
- Ensuite : action « Appli Android » avec un numéro de version → l'AAB à envoyer sur la Play Console (et un APK signé).
