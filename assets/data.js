/* Données des prompts d'assets — Le Cartographe. Les prompts sont en anglais (pour Gemini), le reste en français. */
var STYLE = "Hand-painted antique map illustration in a storybook style: warm sepia-brown ink outlines (#3a2c1c) of steady medium weight, soft translucent watercolor washes in muted earthy colors (ochre, moss green, faded teal-blue, brick red, warm cream), light hatching for shading, slightly naive and charming, cozy medieval-fantasy mood. Flat 2D painting, no photorealism, no 3D render, no glossy effects. Absolutely no text, letters, numbers, runes, captions, signatures or watermarks.";

var VIEW_MAP = "Viewpoint: a gentle three-quarter bird's-eye view, like a symbol on an old hand-drawn map; each object compact and still readable when shrunk to 48 pixels.";
var VIEW_UI = "Viewpoint: front or slight three-quarter view, like a hand-painted game interface icon; bold simple silhouette, still readable when shrunk to 48 pixels.";

function sheet(n, cols, rows, view) {
  return "Layout: one sprite sheet, 3:2 landscape, on a perfectly flat pure white background (#FFFFFF): no paper texture, no gradient, no vignette, no ground shadow, no drop shadow, no frame, no grid lines, no dividers. Exactly " + n + " separate objects in " + cols + " columns × " + rows + " rows, each centered in its own invisible equal cell with a wide empty white margin around it. Objects must not touch, overlap or be cropped, and must all be drawn at the same visual scale and level of detail, each filling about 65% of its cell. " + view;
}
function portraits(n, cols, rows) {
  return "Layout: " + n + " separate head-and-shoulders bust portraits in a " + cols + "×" + rows + " grid, 1:1 square image, on a perfectly flat pure white background (#FFFFFF): no frames, no circles, no scenery, no shadow on the background, no dividers. Each portrait is centered in its own invisible equal cell with a wide white margin; identical head size, framing and level of detail for all; characters look toward the viewer at a slight three-quarter angle with friendly, expressive faces; the painting fades out softly into the white at the chest (no hard cropped edge).";
}

var REF = "Reference: the attached image is an already approved sheet. Match its drawing style exactly (ink line weight, color palette, level of detail, object scale) and produce a NEW sheet with the subjects below.";

var PAL2 = "Exception to the reference: keep the same ink line, hand and level of detail, but shift the watercolor palette toward a dry eastern steppe: warm ochre, sand, terracotta red, felt cream, with small turquoise accents. No green half-timbered European houses, no crosses.";

var PAL3 = "Exception to the reference: keep the same ink line, hand and level of detail, but shift the watercolor palette toward a cold misty northern forest: deep fir green, moss, slate grey-blue, dark bark brown, silver mist, with small warm amber lantern accents. Steep mossy slate roofs instead of red tiles.";

var ASSETS = [

  /* ───────── NOUVEAU (2 janv. 2027) : acte 3, Sylvane ───────── */
  { id: 'Y1', group: 7, title: "Tampons acte 3 : la forêt", file: 'y-foret.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Contrées 17 et 18, et l’atlas de Sylvane. Dans l’ordre : village, cabane de charbonnier, refuge d’Orlan dans le hêtre, grand chêne, source, pierres levées.", extra: PAL3,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "a small forest hamlet: three low dark-timber cottages with steep mossy slate roofs, one lit amber window",
      "a charcoal burner's place: a low log hut beside a smoking earth-covered charcoal mound",
      "a secret refuge: a tiny wooden cabin built high in the fork of a huge old beech tree, with a rope ladder and a small lantern",
      "a giant ancient oak with a thick twisted trunk and a hollow at its foot",
      "a forest spring: clear water flowing from mossy rocks into a small round basin, with ferns",
      "a ring of tall standing stones covered in moss, leaning, with low mist around their feet"
    ] },
  { id: 'Y2', group: 7, title: "Tampons acte 3 : mines et abbaye", file: 'y-mines.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Contrées 18 et 19. Dans l’ordre : entrée de mine, bassins de sel gris, tour, auberge, chapelle, abbaye.", extra: PAL3,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "a mine entrance: a timber-framed opening in a dark grey rock face, rails and a small cart loaded with grey salt",
      "grey salt works: three round stone evaporation vats with pale grey water, steam rising, a small heap of grey salt",
      "an old square slate watchtower with a broken battlement and ivy on one side",
      "a forest roadside inn: a long stone house with a steep slate roof, a smoking chimney and a lit lantern above the door",
      "a small grey stone chapel with a steep slate roof and a tiny open bell turret, half hidden by two dark fir trees",
      "a large silent abbey: a grey stone church with a square bell tower, a cloister courtyard and a low surrounding wall"
    ] },
  { id: 'Y3', group: 7, title: "Tampons acte 3 : tourbières et eau", file: 'y-eau.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Contrées 19 à 21. Dans l’ordre : tourbière, mare, lac, pont de pierre, gué, moulin à vent.", extra: PAL3,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "a patch of peat bog: dark pools between tussocks of rust-colored grass, a dead birch trunk, small stacks of cut peat",
      "a small black pond with water lilies and two bulrushes, a wisp of mist above it",
      "a deep dark-blue forest lake ringed by tiny fir trees, a small rowing boat on the shore",
      "a mossy single-arch stone footbridge over a short stretch of dark blue stream",
      "a forest ford: five flat stepping stones across a shallow dark stream, with ferns on both banks",
      "a tall black-timber post windmill with four cloth sails, standing on a small grassy mound"
    ] },
  { id: 'Y4', group: 7, title: "Tampons acte 3 : ruines et chemins", file: 'y-ruines.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Contrées 21 à 24. Dans l’ordre : ruines, pont cassé, carrière, croisée, ferme, cabane de la guérisseuse.", extra: PAL3,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "the ruins of an old priory: one broken gothic arch, a fallen column and ivy, in ferns",
      "a broken stone bridge over a narrow gorge, its middle missing, with a few hanging planks",
      "a slate quarry: dark grey stepped rock cuts, stacked slate slabs and a small wooden crane",
      "a forest crossroads: a leaning wooden post with blank boards and a small lantern, standing where two muddy tracks cross",
      "a woodland farm: a long low stone barn with a mossy roof, a small fenced yard and a haystack",
      "a crooked little healer's hut with a mossy roof, bundles of herbs drying under the eaves and a round lit window"
    ] },
  { id: 'Y5', group: 7, title: "Décors acte 3 : arbres et reliefs", file: 'y-decors.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Petits décors semés autour des lieux et sur l’atlas de Sylvane. Dans l’ordre : sapins noirs, bouleaux, arbre pétrifié, colline de bruyère, montagnes, col.", extra: PAL3,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "a dense clump of five tall dark fir trees",
      "three slender white birch trees with pale yellow-green leaves",
      "a petrified tree: a bare broken grey stone trunk with two stone branches",
      "a low rounded hill covered in purple heather and ferns",
      "a small range of three dark slate mountains with mist around their feet and a little snow on the tips",
      "a narrow mountain pass between two dark slate cliffs, with a small path climbing through it"
    ] },
  { id: 'YP1', group: 7, title: "L’Abbesse Isaure : 4 expressions", file: 'y-abbesse.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'N1',
    use: "Isaure, qui commande les cartes de tout l’acte 3. Elle a fait vœu de silence et écrit sur une ardoise. Dans l’ordre : calme, contente, ravie, sévère.",
    checks: ["La même femme sur les 4 images", "Les 4 humeurs se lisent en petit", "L’ardoise est vide : aucune écriture", "Même cadrage"],
    subjects: [
      "Isaure, Abbess of a silent forest abbey: a tall, slender woman of about 60, pale skin, fine wrinkles, very bright grey eyes, silver hair hidden under a cream linen wimple and a deep forest-green veil, a dark grey woolen habit with a small silver beech-leaf brooch, holding a small blank wooden-framed slate against her chest. The slate is completely empty. Calm, attentive, unreadable expression, lips closed.",
      "The same woman, same outfit, same blank slate: pleased, a slight closed-mouth smile, eyes softened.",
      "The same woman, same outfit, same blank slate: delighted, eyebrows raised, shining eyes, one finger on her lips as if holding back a laugh.",
      "The same woman, same outfit, same blank slate: severe and displeased, one eyebrow raised, lips pressed together, holding a piece of chalk upright."
    ] },
  { id: 'YP2', group: 7, title: "Portraits acte 3 : forêt et mines", file: 'y-portraits-1.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'PO1',
    use: "Les quatre nouveaux témoins. Dans l’ordre : Maud la charbonnière, Aubin le moine copiste, Colin le pèlerin, Garin le contremaître.",
    checks: ["Quatre personnes bien différentes", "Même taille de tête que la planche de référence", "Aucun texte"],
    subjects: [
      "Maud, a charcoal burner of about 45: broad strong face smudged with soot, reddish hair tied up in a grey scarf, a thick leather apron over a dark green shirt. Direct, dry, amused look.",
      "Aubin, a copyist monk of about 30: round face, tonsured brown hair, a cream and grey habit, ink stains on his fingers and cheek, a quill behind his ear. Shy, careful look.",
      "Colin, a pilgrim of about 35: sunburnt nose, messy blond beard, a wide felt hat with a scallop shell, a patched brown cloak. Tired but good-humored.",
      "Garin, a mine foreman of about 55: square jaw, thick grey moustache, a dented leather miner's cap with a small oil lamp, a neat buttoned waistcoat. Too-confident smile, eyes looking slightly away."
    ] },
  { id: 'YP3', group: 8, title: "Portraits acte 3 : la suite", file: 'y-portraits-2.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'PO1',
    use: "Lisbeth parle dès la contrée 18 ; les trois autres arrivent dans les contrées 19 à 23. Dans l’ordre : Lisbeth la mineuse, Sorel l’apprenti d’Orlan, une tourbière, un meunier.",
    checks: ["Quatre personnes bien différentes", "Même taille de tête que la planche de référence", "Aucun texte"],
    subjects: [
      "Lisbeth, a miner of about 30: freckled face dusted with grey salt, short dark hair under a simple leather cap, rolled-up linen sleeves, a coil of rope on her shoulder. Frank, determined look.",
      "Sorel, a former mapmaker's apprentice of about 20: thin face, curly black hair, round glasses, a too-large green-brown travel coat, a rolled blank parchment under the arm. Proud, a little defensive look.",
      "A peat cutter woman of about 60: weathered face, grey braids, a rust-colored wool shawl, mud on her cheek, a long narrow spade handle on her shoulder. Patient, stubborn look.",
      "A windmill miller of about 40: long thin face, big ears, flour on his eyebrows and grey felt cap, a blue neckerchief. Talkative, cheerful look."
    ] },
  { id: 'V17', group: 8, title: "Vignette : Le Refuge du Hêtre", file: 'vignette-17.png', fmt: '3:2', style: true,
    use: "Image de la contrée 17, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 16", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a dark forest at dusk, a tiny wooden cabin built in the fork of a gigantic beech tree, a rope ladder, a small lantern glowing amber, old blank parchment sheets pinned under the porch, a stream below with a mossy bridge." },
  { id: 'V18', group: 8, title: "Vignette : Les Mines de Sel Gris", file: 'vignette-18.png', fmt: '3:2', style: true,
    use: "Image de la contrée 18, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 16", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a mine entrance in a grey cliff, miners pushing carts of grey salt, steam rising from round stone vats, a dark forest lake in the background, overcast silver light." },
  { id: 'V19', group: 8, title: "Vignette : L’Abbaye Muette", file: 'vignette-19.png', fmt: '3:2', style: true,
    use: "Image de la contrée 19, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 16", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a large grey stone abbey in a misty clearing at dawn, monks walking in silence through the cloister garden, one raising a finger to his lips, black firs all around." },
  { id: 'V20', group: 8, title: "Vignette : Les Tourbières", file: 'vignette-20.png', fmt: '3:2', style: true,
    use: "Image de la contrée 20, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 16", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: wide peat bogs under low mist, dark pools reflecting the sky, a narrow plank path, stacks of cut peat, a small hamlet on the far side of a winding dark river." },
  { id: 'V21', group: 8, title: "Vignette : Le Pays des Moulins à Vent", file: 'vignette-21.png', fmt: '3:2', style: true,
    use: "Image de la contrée 21, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 16", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a dozen black timber windmills on windy green hills, sails turning, clouds racing, a young man in a long coat holding a map that the wind tries to tear away." },
  { id: 'V22', group: 8, title: "Vignette : La Forêt Pétrifiée", file: 'vignette-22.png', fmt: '3:2', style: true,
    use: "Image de la contrée 22, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 16", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a forest whose trees have all turned to grey stone, broken stone branches, pale light shafts, purple heather on the ground, a lone traveler touching a trunk." },
  { id: 'V23', group: 8, title: "Vignette : Les Gorges du Sorel", file: 'vignette-23.png', fmt: '3:2', style: true,
    use: "Image de la contrée 23, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 16", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a deep slate gorge with a roaring torrent at the bottom, a narrow road carved into the cliff, a broken stone bridge, mist rising." },
  { id: 'V24', group: 8, title: "Vignette : Le Dernier Brouillon", file: 'vignette-24.png', fmt: '3:2', style: true,
    use: "Image de la contrée 24, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 16", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a round stone table in the middle of a ring of mossy standing stones at night, seven blank parchment maps laid end to end on it, lit by a single candle, and beyond the trees a faint golden glow over distant mountains to the north-west." },

  /* ───────── NOUVEAU (2 janv. 2027) : acte 2, les terres de Karsa ───────── */
  { id: 'K1', group: 7, title: "Tampons acte 2 : steppe", file: 'k-steppe.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Contrées 9 et 10. Dans l’ordre : camp de yourtes, poste frontière, caravansérail, tour de guet, puits, pierres levées. Ils remplacent les maisons à colombages qu’on voit aujourd’hui à Karsa.", extra: PAL2,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "a small nomad camp of three round felt yurts with red woven bands, a tethered horse post between them",
      "a small square border fort of sun-dried brick with a wooden gate and a red pennant",
      "a caravanserai: a low square mudbrick inn with a large pointed-arch gate and an inner courtyard",
      "a slender round watchtower of ochre brick with a small turquoise dome and a wooden balcony",
      "a stone-rimmed desert well with a wooden pulley, a bucket and two small palm-like shrubs",
      "a ring of weathered carved standing stones, steppe stelae, leaning slightly, with tufts of dry grass"
    ] },
  { id: 'K2', group: 7, title: "Tampons acte 2 : désert et salines", file: 'k-desert.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Contrées 9 à 12. Dans l’ordre : col, ruines, croisée, lac salé, salines, mine de sel.", extra: PAL2,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "a mountain pass between two ochre peaks, with a stone cairn in the middle covered in colorful prayer ribbons",
      "the ruins of a mudbrick city: a broken pointed arch, a cracked dome and fallen columns half buried in sand",
      "a desert crossroads: a tall carved wooden post with blank boards, standing on two crossing sandy tracks",
      "a small oval salt lake with pale turquoise water and a wide white crusted shore",
      "salt pans: four shallow square basins of white and pink water separated by low mud walls, with small white salt heaps",
      "the entrance of a salt mine: a timber-framed opening in a white rock face, a small cart loaded with salt blocks"
    ] },
  { id: 'K3', group: 7, title: "Tampons acte 2 : marais et fleuve", file: 'k-fleuve.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Contrées 11 et 13. Dans l’ordre : village sur pilotis, passerelle de cordes, roselière, cité-pont, port fluvial, marché couvert.", extra: PAL2,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "a small village of reed huts standing on wooden stilts above shallow water, linked by planks",
      "a rope and plank footbridge hanging between two wooden posts over a narrow stream",
      "a patch of marsh: tall reeds and cattails around two small pools, with a grey heron",
      "a city built on a long stone bridge: ochre houses with turquoise domes stacked above five arches over a river",
      "a river port: a wooden jetty with two flat-bottomed boats and stacked bales",
      "a covered bazaar: a long brick hall with three small domes and striped awnings on the side"
    ] },
  { id: 'K4', group: 7, title: "Tampons acte 2 : vignes, mer intérieure, refuge", file: 'k-refuge.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Contrées 14 à 16. Dans l’ordre : vignes en terrasses, pressoir, domaine, port de pêche, sanctuaire, refuge d’Orlan.", extra: PAL2,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "a terraced vineyard on a small hill: four curved rows of vines held by low dry-stone walls",
      "an old wine press: a large wooden screw press under a tiled shelter, with two clay jars",
      "a walled country estate of ochre stone with an arcaded gallery and two cypress trees",
      "a lake fishing village: three low houses, fishing nets drying on poles and a small beached boat",
      "a small domed shrine on a rocky islet, with a lantern burning in its open arch",
      "a hidden mountain refuge: a small wooden cabin built against a cliff, smoke from the chimney, rolled maps and a lantern on the porch"
    ] },
  { id: 'K5', group: 7, title: "Décors acte 2 : arbres et reliefs", file: 'k-decors.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Petits décors semés autour des lieux et sur l’atlas de Karsa. Dans l’ordre : saxaoul, herbes, dunes, mesa, colline pelée, montagnes.", extra: PAL2,
    checks: ["Six objets bien séparés, aucun coupé", "Lisibles en tout petit", "Fond blanc pur, aucun texte"],
    subjects: [
      "a twisted leafless saxaul desert tree with a thin pale crown",
      "a tuft of tall golden steppe grass bending in the wind",
      "two crescent-shaped sand dunes with fine ripples",
      "a flat-topped red rock mesa with layered cliffs",
      "a low rounded bare hill covered in dry ochre grass",
      "a small range of three ochre mountains with snow on the tips"
    ] },
  { id: 'KP1', group: 7, title: "La Khatoun de Karsa : 4 expressions", file: 'k-khatoun.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'N1',
    use: "Altani, la reine de Karsa. Elle remplace le roi dans tout l’acte 2 et réagit à tes cartes : calme, contente, ravie, sévère (dans cet ordre).",
    checks: ["La même femme sur les 4 images", "Les 4 humeurs se lisent en petit", "Même cadrage, aucun texte"],
    subjects: [
      "Altani, Khatun (queen) of the steppe people of Karsa: a dignified woman of about 50, tanned skin, high cheekbones, long black braids streaked with grey and hung with silver coins, a tall red felt headdress trimmed with cream fur and turquoise beads, a deep red embroidered coat with a fur collar. Calm, attentive, unreadable expression.",
      "The same woman, same outfit: pleased, a slight closed-mouth smile and a small approving nod.",
      "The same woman, same outfit: delighted and impressed, eyebrows raised, a warm open smile.",
      "The same woman, same outfit: severe and displeased, frowning, chin raised, lips pressed together."
    ] },
  { id: 'KP2', group: 7, title: "Portraits acte 2 : steppe", file: 'k-portraits-1.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'PO1',
    use: "Les quatre témoins encore en emoji. Dans l’ordre : Saïna la nomade, Ostrik le douanier, Kesh le chamelier, Oumak le devin.",
    checks: ["Quatre personnes bien différentes", "Même taille de tête que la planche de référence", "Aucun texte"],
    subjects: [
      "Saina, a young nomad horsewoman of about 25: windburnt cheeks, dark hair in one long braid, a fur-trimmed felt hat, a blue riding coat. Frank, lively look.",
      "Ostrik, a fussy customs officer of about 45: thin waxed moustache, narrow eyes, a stiff dark green uniform coat with brass buttons, a flat cap, a bunch of keys at the collar.",
      "Kesh, a camel driver of about 55: round sun-baked face, short grey beard, a loose sand-colored turban, a striped shawl. Easygoing grin.",
      "Oumak, an old seer: very wrinkled face, pale eyes, long thin white beard, a headdress with feathers and small bones, an indigo cloak with star-like embroidery. Cryptic half-smile."
    ] },
  { id: 'KP3', group: 7, title: "Portraits acte 2 : la suite", file: 'k-portraits-2.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'PO1',
    use: "Nouveaux témoins des contrées 11 à 16. Dans l’ordre : Nadia l’interprète, un saunier, une batelière, un vigneron.",
    checks: ["Quatre personnes bien différentes", "Même taille de tête que la planche de référence", "Aucun texte"],
    subjects: [
      "Nadia, an interpreter of about 30: curly dark hair tied with a turquoise scarf, round earrings, a small notebook tucked in her collar, a clever, amused look.",
      "A salt worker of about 40: face powdered with white salt dust, cracked lips, a white cloth wrapped around his head, squinting against the sun.",
      "A river boatwoman of about 60: strong weathered face, short grey hair, a wide straw hat hanging on her back, a patched oilcloth cape, a pipe in her hand.",
      "A winegrower of about 50: red cheeks, big curly beard, a vine leaf stuck in his hat, a purple-stained linen shirt, a generous smile."
    ] },
  { id: 'V9', group: 8, title: "Vignette : Le Col du Nord", file: 'vignette-9.png', fmt: '3:2', style: true,
    use: "Image de la contrée 9, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 8", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a high mountain pass at dawn, a small brick border fort with a red pennant, a road climbing between ochre peaks, a stone cairn covered in ribbons, and beyond it an immense golden steppe." },
  { id: 'V10', group: 8, title: "Vignette : Les Steppes de Karsa", file: 'vignette-10.png', fmt: '3:2', style: true,
    use: "Image de la contrée 10, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 8", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: an endless steppe of golden grass under a wide sky, a camp of felt yurts, grazing horses, a caravan of camels on a track, a ring of standing stones on the horizon." },
  { id: 'V11', group: 8, title: "Vignette : Le Marais des Deux Langues", file: 'vignette-11.png', fmt: '3:2', style: true,
    use: "Image de la contrée 11, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 8", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a misty marsh at sunrise, reed huts on stilts on both banks of a slow stream, a rope bridge between them, herons among the reeds." },
  { id: 'V12', group: 8, title: "Vignette : Les Salines", file: 'vignette-12.png', fmt: '3:2', style: true,
    use: "Image de la contrée 12, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 8", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a blinding white salt desert, square pink and turquoise salt pans, tiny workers raking white heaps, heat haze over distant red mesas." },
  { id: 'V13', group: 8, title: "Vignette : La Cité-Pont", file: 'vignette-13.png', fmt: '3:2', style: true,
    use: "Image de la contrée 13, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 8", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a whole city built on a long many-arched stone bridge over a wide river, turquoise domes, boats passing under the arches, evening light." },
  { id: 'V14', group: 8, title: "Vignette : Les Vignes de Montclair", file: 'vignette-14.png', fmt: '3:2', style: true,
    use: "Image de la contrée 14, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 8", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: terraced vineyards on steep golden hills, dry-stone walls, an ochre estate with cypress trees, baskets of purple grapes in the foreground." },
  { id: 'V15', group: 8, title: "Vignette : La Mer Intérieure", file: 'vignette-15.png', fmt: '3:2', style: true,
    use: "Image de la contrée 15, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 8", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: an immense calm inland sea ringed by dry hills, fishing villages along the shore, flat boats, a small domed shrine on an islet with a lit lantern." },
  { id: 'V16', group: 8, title: "Vignette : Le Refuge d’Orlan", file: 'vignette-16.png', fmt: '3:2', style: true,
    use: "Image de la contrée 16, dans l’atlas.",
    checks: ["Format 3:2, comme les vignettes 1 à 8", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a hidden wooden cabin built against a mountain cliff at dusk, a lantern on the porch, maps pinned to the wall seen through the open door, footprints in the first snow leading away." },
  { id: 'ACC', group: 7, title: "Image d’accueil : la carte qui devient paysage", file: 'accueil.png', fmt: '9:16', style: true,
    use: "Ma préférée. Elle remplace tout l’accueil actuel : le titre va dans le ciel, les boutons sur le parchemin, et j’y fais bouger nuages, oiseaux et navires.",
    checks: ["Le tiers haut est un ciel clair et vide (place du titre)", "Le quart bas est du parchemin presque nu (place des boutons)", "Le passage du papier au vrai paysage se voit bien", "Ni nuage, ni oiseau, ni bateau : je les ajoute, animés", "Aucun texte"],
    prompt: "Portrait 9:16 key art for a cozy medieval-fantasy mapmaking game, warm golden morning light, rich and detailed like a storybook cover. Concept: a hand-drawn map coming to life. In the foreground, a large unrolled parchment map lies on the stone parapet of a high tower and fills the bottom of the picture, seen from just behind it. Following the parchment upward, its flat sepia ink drawing (a winding river, a dotted road, small hills) gradually rises, gains volume and watercolor color, and becomes the real landscape beyond: the same river flows on through green hills past a windmill, a village and an arched stone bridge, up to a fairytale castle on a rock in the middle distance, with a teal bay and a lighthouse on the left and blue-violet mountains on the right; far away, a thin strip of golden steppe with tiny yurts. Along the left and right edges of the parchment only: a quill in an inkwell on one side, an open brass compass on the other. Composition: strong depth, the castle and the river are the focal point, placed just above the center. The top third is only a soft pale cream-to-light-blue sky, completely empty. The bottom quarter is plain warm parchment with only very faint ink lines, calm enough to put buttons on it. Keep the important subjects within the central 70% of the width. Do not paint any clouds, birds, ships, people or hands." },
  { id: 'ACC2', group: 7, title: "Image d’accueil, autre idée : l’atelier d’Orlan", file: 'accueil-2.png', fmt: '9:16', style: true,
    use: "Seulement si la première ne donne rien de bon. Ambiance plus intime, autour du mystère d’Orlan. Une seule des deux suffit.",
    checks: ["Le tiers haut reste calme (place du titre)", "Le quart bas est une table presque nue (place des boutons)", "Aucun texte, aucun personnage"],
    prompt: "Portrait 9:16 key art for a cozy medieval-fantasy mapmaking game, rich and detailed like a storybook cover. The abandoned workshop of a vanished mapmaker at golden hour: a large round-arched window in the center opens onto a winding river, green hills, a distant castle and a teal sea; warm light falls across a big wooden desk where a half-finished map lies unrolled, its red dotted road stopping abruptly in a blank area; rolled maps in baskets, a brass compass, a quill, a candle just blown out with a thin wisp of smoke, an empty chair pushed aside. The top third is a plain warm plaster wall above the window arch, simple and empty. The bottom quarter is bare desk wood, simple and uncluttered. Keep the important subjects within the central 70% of the width. Do not paint any people, birds or ships." },

  /* ───────── NOUVEAU (18 oct.) : habillage, récompenses, personnages de l'histoire ───────── */
  /* ───────── NOUVEAU (19 oct.) : icônes d'interface restées dessinées en traits simples ───────── */
  { id: 'N5', group: 6, title: "Icônes d'interface : gestes et boutons", file: 'ui-gestes.png', fmt: '3:2', sheet: [6, 3, 2, 'UI'], ref: 'U1',
    use: "Aujourd'hui ces six boutons sont de simples traits que je dessine par code : ils détonnent à côté du reste. Déplacer (main), Annuler, Retirer (corbeille), Recentrer, Réglages, Retour.",
    checks: ["Silhouettes très simples, lisibles à 32 pixels", "Aucune lettre ni chiffre", "La main est ouverte et ne tient rien", "Fond blanc pur"],
    subjects: [
      "an open hand with spread fingers, palm facing the viewer, as if about to push a map across a table (the 'move' tool)",
      "a curved brass arrow turning back on itself counter-clockwise, like an undo arrow, with a small ink-stained tip",
      "a small round wooden waste bin with a lid, seen slightly from the side (the 'remove' tool)",
      "a brass gunsight-style target ring with four short tick marks at north, south, east and west (the 'recentre' tool)",
      "a brass cog wheel with eight teeth and a round hole in the middle (the 'settings' button)",
      "a thick cream parchment arrow pointing left, with a thin brass edging (the 'back' button)"
    ] },

  { id: 'N6', group: 6, title: "Icônes d'interface : mode libre", file: 'ui-libre.png', fmt: '3:2', sheet: [6, 3, 2, 'UI'], ref: 'N5',
    use: "Pour le mode libre : crayon de couleur, gomme, pinceau, et les boutons de zoom. Remplaceront mes traits simples.",
    checks: ["Le crayon de couleur est bien un crayon, pas une plume", "Les boutons + et − sont dessinés (pas écrits en lettres)", "Fond blanc pur"],
    subjects: [
      "a single colored pencil with a sharpened tip, wooden body painted dark green, seen diagonally",
      "a white rubber eraser block, slightly worn at one corner, seen diagonally",
      "a fine round paint brush with a wooden handle and a tip dipped in blue",
      "a round brass button with a plain plus sign engraved in the middle (zoom in)",
      "a round brass button with a plain minus sign engraved in the middle (zoom out)",
      "a closed fist hand holding nothing, palm side, as if grabbing the paper (the 'drag' gesture)"
    ] },

  { id: 'N1', group: 5, title: 'Le roi : 4 expressions', file: 'roi-expressions.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'PO2',
    use: "Le roi réagit à ton verdict : son visage change selon les étoiles (0, 1, 2 ou 3). Aujourd'hui j'ai un seul portrait pour toutes les réactions.",
    checks: ["C'est bien le même roi que sur la planche de référence (barbe, couronne, cape d'hermine bleue)", "Les 4 humeurs se lisent au premier regard, même en petit", "Même cadrage et même taille de tête sur les 4"],
    subjects: [
      "The same elderly king as in the reference image (long white beard, gold crown, ermine-trimmed blue robe), looking severely disappointed and angry: heavy furrowed brows, mouth turned down, eyes narrowed.",
      "The same king, stern but fair, neutral expression, one eyebrow slightly raised, arms folded out of view, lips pressed together.",
      "The same king, pleased and warm: a genuine kind smile, eyes crinkled, a small approving nod of the head.",
      "The same king, astonished and delighted: eyes wide open, eyebrows high, a wide joyful smile, one hand raised to his chest."
    ] },

  { id: 'N2', group: 5, title: 'Orlan, le cartographe disparu', file: 'orlan.png', fmt: '1:1', portrait: [4, 2, 2],
    use: "Orlan, le cartographe qui est parti sans un mot et dont tu reprends les cartes. Ses notes apparaissent après chaque contrée : je veux enfin lui donner un visage.",
    checks: ["Même homme sur les 4 images (on doit le reconnaître)", "Un air énigmatique et sympathique, ni méchant ni naïf", "Les doigts tachés d'encre sont visibles sur au moins 2 images"],
    subjects: [
      "Orlan, a lean man of about 50: short salt-and-pepper beard, tired kind eyes, small round brass spectacles pushed up on his forehead, a worn green-brown travel coat with a leather map tube strapped across the chest, ink-stained fingertips. Mysterious half-smile, looking straight at the viewer.",
      "The same Orlan, pensive, looking down at a small brass compass held in his open palm.",
      "The same Orlan, with a playful wink and a raised quill pen in his ink-stained hand, as if sharing a secret.",
      "The same Orlan seen three-quarter from behind, turning his head back over his shoulder with a faint smile, map tube on his back, as if walking away."
    ] },

  { id: 'N3', group: 5, title: 'Sceaux et cachets de verdict', file: 'sceaux.png', fmt: '3:2', sheet: [6, 3, 2, 'UI'], ref: 'U2',
    use: "L'instant où tu remets la carte au roi : sceau de cire, puis cachets d'encre « juste / presque / raté » posés sur chaque lieu. Remplacera mes pastilles vertes et rouges par du vrai dessin.",
    checks: ["Aucune lettre : les cachets se lisent par leur symbole (coche, vague, croix)", "Les 3 cachets d'encre ont la même taille et un bord légèrement irrégulier, comme tamponnés", "Le sceau brisé est bien en deux morceaux"],
    subjects: [
      "A fresh round seal of deep red sealing wax with an embossed eight-pointed compass-star pattern, glossy, slightly irregular edge, a short piece of cream ribbon under it.",
      "A red wax seal pressed on a small folded piece of parchment, wax slightly squeezed out around the edges.",
      "A red wax seal cracked and broken in two jagged halves, slightly separated, a few tiny wax crumbs.",
      "A round green ink stamp mark in the shape of a bold check mark inside an irregular double circle, ink slightly uneven as if stamped by hand, no text.",
      "A round amber-orange ink stamp mark showing a bold wavy line (tilde) inside an irregular double circle, ink slightly uneven, no text.",
      "A round red ink stamp mark showing a bold cross (X) inside an irregular double circle, ink slightly uneven, no text."
    ] },

  { id: 'N4', group: 5, title: "Habillage d'interface", file: 'habillage.png', fmt: '3:2', sheet: [6, 3, 2, 'UI'], ref: 'U1',
    use: "Les petits ornements qui font passer les menus de « corrects » à « d'un vrai livre ancien » : coins en laiton, séparateurs, cartouche, punaise pour épingler un indice.",
    checks: ["Le coin est dessiné pour un angle haut-gauche (je le retourne pour les autres)", "Le cartouche est bien vide (aucun texte)", "Le cadre rond est vide au centre"],
    subjects: [
      "A single ornate brass corner flourish for the top-left corner of a frame: curling scrollwork, engraved look, slightly worn gold-brass, meant to be mirrored for the other corners.",
      "A long thin horizontal ornamental divider in engraved brass: a small central diamond with tiny leaf scrolls extending left and right, symmetrical.",
      "An empty ribbon banner (cartouche) in cream parchment with folded swallow-tail ends and thin brass edging, completely blank in the middle.",
      "A red wax-headed push pin (round glossy red head, silver needle) seen at a slight angle, with a tiny soft shadow-free highlight.",
      "A round empty portrait frame ring in engraved brass with a thin dark-ink outline, the inside completely empty and pure white.",
      "A blank parchment label tag with a hole and a short piece of twine, slightly curled corners, completely blank."
    ] },

  /* ───────── PRIORITÉ 1 : pour la prochaine itération ───────── */
  { id: 'T1', group: 1, title: 'Parchemin', file: 'parchemin.png', fmt: '1:1',
    use: "Fond de la carte que le joueur dessine. Remplace ma texture générée par code.",
    checks: ["La feuille remplit toute l'image, bord à bord", "Éclairage uniforme, aucun pli, trou ni déchirure", "Aucun dessin, texte ni ombre portée"],
    prompt: "A flat top-down scan of a single blank sheet of aged cream parchment paper that fills the whole image edge to edge, evenly lit, fine paper fibers, soft pale tea-colored stains, very slightly darker toward the corners, perfectly flat. No folds, no creases, no tears, no holes, no writing, no drawing, no border line, no cast shadow, no objects. Square image." },

  { id: 'S1', group: 1, title: 'Tampons : habitat', file: 'tampons-habitat.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'],
    use: "Les repères habités : village, ferme, auberge, chapelle, abbaye, tannerie. À faire en premier : cette planche fixe le style de toutes les autres.",
    subjects: [
      "a village: a cluster of three or four small timber-framed cottages with brown and red-tiled roofs",
      "a farm: a large wooden barn with a small farmhouse and a short fence",
      "an inn: a two-storey roadside inn with a chimney and a hanging tankard-shaped sign (no writing on the sign)",
      "a chapel: a small stone chapel with a tiny bell turret and a cross on the roof",
      "an abbey: a stone abbey with a tall square bell tower and a small cloister wall",
      "a tannery: a rough timber hut with a wooden frame stretching an animal hide, and a barrel"
    ],
    checks: ["Exactement 6 icônes, aucune coupée", "Fond blanc pur, pas d'ombre au sol", "Même échelle et même trait pour les 6", "Aucune lettre (surtout sur l'enseigne de l'auberge)"] },

  { id: 'S2', group: 1, title: 'Tampons : eau et passages', file: 'tampons-eau.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Moulin, pont, pont cassé, gué, source, lac. Les repères des contrées 1 et 2 sont ici et dans la planche habitat.",
    subjects: [
      "a windmill: a round stone tower with four wooden sails",
      "a stone bridge: a single-arch humpback bridge over a short stretch of blue water",
      "a broken bridge: a stone bridge collapsed in the middle, with a visible gap and fallen stones in the water",
      "a ford: a shallow river crossing marked by three stepping stones and small ripples",
      "a spring: a mossy rock with clear water bubbling out and a tiny stream",
      "a lake: a small round lake with reeds on the shore and a couple of lily pads"
    ],
    checks: ["Exactement 6 icônes, aucune coupée", "Le pont cassé se distingue nettement du pont intact", "Le moulin est bien lisible à petite taille", "Fond blanc pur"] },

  { id: 'PO1', group: 1, title: 'Portraits 1 : contrée 1', file: 'portraits-1.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'S1',
    use: "Maître Odo, Bartolo, Pip et Tante Odile. Remplacent les emojis du carnet.",
    subjects: [
      "Maître Odo, a cheerful plump middle-aged miller with rosy cheeks, flour dusting his beard and linen cap, a warm smile",
      "Bartolo, a shrewd traveling merchant in his forties, round face, neat black mustache and pointed beard, a wide-brimmed hat with a feather, a rich red coat with a fur collar, one eyebrow raised, a bulging coin pouch at his shoulder",
      "Pip, a curious village child about eight years old, messy sandy hair, a missing front tooth, an oversized patched tunic, wide bright eyes",
      "Tante Odile, a sweet, slightly confused old woman with grey hair in a loose bun with stray strands, a knitted shawl, a dreamy vague smile, head tilted"
    ],
    checks: ["4 visages bien distincts, même cadrage", "Odo : farine dans la barbe ; Bartolo : grand chapeau", "Pas de cadre rond ni de décor", "Fond blanc pur"] },

  { id: 'PO2', group: 1, title: 'Portraits 2 : contrée 2 et le roi', file: 'portraits-2.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'PO1',
    use: "Gaspard, Rufus, Hermance et le roi (qui apparaît dès le premier briefing).",
    subjects: [
      "Gaspard, a weathered middle-aged fisherman with a sun-lined face, short grey stubble, a knitted wool cap, a fishing net draped over one shoulder",
      "Rufus, a stern veteran soldier with a square jaw, a short scar on his cheek, a dented iron helmet, a steel gorget and a red tabard, serious but fair",
      "Hermance, a wise very old woman with white hair in a long braid, small round spectacles, deep kind wrinkles, a dark green hooded cloak fastened with a brooch, a calm knowing smile",
      "the king, a kindly old man with a white beard, a small simple gold crown that looks slightly too small, a deep blue velvet robe with ermine trim, tired but warm eyes"
    ],
    checks: ["4 visages distincts, même cadrage que la planche 1", "Le roi paraît bienveillant, pas autoritaire", "Fond blanc pur"] },

  { id: 'TITRE', group: 1, title: 'Écran titre', file: 'titre.png', fmt: '9:16', style: true,
    use: "Illustration plein écran de l'écran titre. J'y superpose le titre et les boutons (FR/EN), donc le haut doit rester calme.",
    checks: ["Le tiers haut est sombre et presque vide", "Aucun texte nulle part", "La lueur de bougie vient du bas droite", "Les couleurs vont avec le bleu nuit du jeu"],
    prompt: "Portrait 9:16 illustration for a game title screen. A cartographer's desk at night seen from above at a slight angle: a deep teal-navy wooden desk (#15242c) lit by a warm candle glow coming from the lower right. In the center, a large unrolled sheet of parchment on which a tiny landscape rises up out of the paper like a pop-up: little green hills, a winding blue river, a small windmill and a stone bridge. A feather quill is drawing the river line. A brass compass and an open ink bottle sit at the edges. Keep the top third of the image calm, dark and almost empty. Richer lighting than a flat sheet, but still the same hand-painted ink and watercolor look." },

  { id: 'U1', group: 1, title: 'Icônes : outils', file: 'ui-outils.png', fmt: '3:2', sheet: [6, 3, 2, 'UI'], ref: 'S1',
    use: "Remplacent les emojis de la barre du bas et des outils : Carnet, Outils, Remettre, règle, tracé, indices.",
    subjects: [
      "an open notebook with a red ribbon bookmark and blank pages",
      "a brass pocket compass seen from the top, with a simple star on the dial and no letters",
      "a feather quill pen with a small ink-stained tip",
      "a wooden ruler with plain tick marks only (no numbers)",
      "a brass magnifying glass with a wooden handle",
      "a red wax seal on a small curled piece of paper, embossed with a simple compass star (no letters)"
    ],
    checks: ["Aucun chiffre sur la règle, aucune lettre sur le sceau", "Silhouettes simples, lisibles en petit", "Fond blanc pur"] },

  { id: 'U2', group: 1, title: 'Icônes : jetons et marqueurs', file: 'ui-jetons.png', fmt: '3:2', sheet: [6, 3, 2, 'UI'], ref: 'U1',
    use: "Jetons Question et Éclaireur, étoiles pleine et vide, éponge pour gommer, fanion de soupçon.",
    subjects: [
      "a round brass token coin embossed with a simple speech bubble, front view",
      "a round brass token coin embossed with a simple spyglass, front view",
      "a filled five-pointed gold star, hand-painted, slightly irregular",
      "an empty five-pointed star outline drawn only in faint brown ink with no fill",
      "a natural sea sponge, tan colored",
      "a small red pennant flag on a short wooden pin"
    ],
    checks: ["Les deux jetons sont de la même taille et bien différents", "L'étoile vide est vraiment vide", "Aucun texte ni point d'interrogation écrit sur les jetons", "Fond blanc pur"] },

  /* ───────── PRIORITÉ 2 : recommandé, rend le jeu plus beau ───────── */
  { id: 'T2', group: 2, title: 'Table sombre', file: 'table.png', fmt: '1:1',
    use: "Fond de l'application autour de la carte et des écrans. Remplace l'aplat bleu nuit.",
    checks: ["Texture douce, sans objet", "Couleur proche de #15242c", "Éclairage uniforme"],
    prompt: "A flat top-down view of a dark teal-navy leather desk surface (color close to #15242c), fine subtle grain, very faintly worn, evenly lit, filling the whole image edge to edge. No objects, no text, no stitching, no border, no strong highlights. Square image." },

  { id: 'ROSE', group: 2, title: 'Rose des vents', file: 'rose.png', fmt: '1:1', style: true,
    use: "Décor de chaque carte. Je dessine le N moi-même : la rose ne doit donc contenir aucune lettre.",
    checks: ["Aucune lettre, même pas un N", "Fond blanc pur", "Pointe nord un peu plus longue"],
    prompt: "A single ornate antique compass rose on a perfectly flat pure white background (#FFFFFF), centered with a wide white margin: an eight-pointed star with the north point slightly longer and ending in a small fleur-de-lis, a thin double outer ring with tiny tick marks, delicate shading in ink and a little muted red and ochre watercolor. No letters at all, no numbers, no shadow on the background. Square image." },

  { id: 'ICONE', group: 2, title: 'Icône de l’application', file: 'icone.png', fmt: '1:1', style: true,
    use: "Icône de l'écran d'accueil du téléphone (installation PWA). Réutilisable plus tard comme vignette du hub.",
    checks: ["Lisible quand elle est toute petite", "Le sujet reste dans le cercle central (marge de 20 %)", "Aucun texte"],
    prompt: "Square app icon: a feather quill drawing a small compass rose on a piece of aged parchment, centered, bold simple shapes with strong contrast so it stays readable at 48 pixels, on a plain deep teal-navy background (#15242c) that fills the whole square. Keep the whole subject inside the central 60% of the image with generous empty margin around it. No text." },

  /* ───────── PRIORITÉ 3 : contrées 3 à 8 (à lancer quand je les construis) ───────── */
  { id: 'S3', group: 3, title: 'Tampons : fortifications', file: 'tampons-forts.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Tours, forteresse, bastide, château royal, mine, ruines (contrées 4, 6 et 8).",
    subjects: [
      "a watchtower: a tall round stone tower with a conical roof and a small flag",
      "a frontier fortress: a stone fortress with crenellated walls and two corner towers",
      "a bastide: a small walled town with a gate, a few roofs behind the wall",
      "a royal castle: a castle with several towers and colorful banners",
      "a mine entrance: a timber-framed tunnel mouth in a rocky hillside with a small ore cart",
      "ruins: a broken stone arch and crumbled walls overgrown with ivy"
    ],
    checks: ["6 icônes, bien distinctes malgré le thème commun", "Aucune bannière avec du texte", "Fond blanc pur"] },

  { id: 'S4', group: 3, title: 'Tampons : relief', file: 'tampons-relief.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Montagne, colline, col, falaise, marais, îlot de rochers (contrées 3, 4 et 8).",
    subjects: [
      "a mountain: a rugged peak with a snow cap",
      "a hill: a smooth rounded green hill with a few tufts of grass",
      "a mountain pass: two peaks with a saddle between them and a tiny winding path",
      "a white cliff: a chalk-white cliff face above a strip of blue sea",
      "a marsh: reeds, small puddles and grass tufts in grey-green wet ground",
      "a rocky islet: a small group of grey rocks poking out of blue water"
    ],
    checks: ["La colline et la montagne ne se confondent pas", "Fond blanc pur"] },

  { id: 'S5', group: 3, title: 'Tampons : forêt', file: 'tampons-foret.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Bois, forêt sombre, grand chêne, cabanes, mare (contrées 4 et 5).",
    subjects: [
      "a light woodland: a small group of four light-green leafy trees",
      "a dark forest: a dense cluster of dark-green pine trees",
      "an ancient oak: one giant gnarled oak with a thick trunk and a wide crown",
      "a woodcutter's cabin: a small log cabin with an axe in a stump and a woodpile",
      "a witch's hut: a crooked little hut with a glowing window, a cauldron and a crescent-shaped weathervane",
      "a fairy pond: a small pond with soft glowing sparkles around it and a few red mushrooms"
    ],
    checks: ["Bois clair et forêt sombre bien différents", "Fond blanc pur"] },

  { id: 'S6', group: 3, title: 'Tampons : côte et mer', file: 'tampons-cote.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Phare, port, crique, épave, île, plage noire (contrées 3 et 7).",
    subjects: [
      "a lighthouse: a tall red-and-white striped lighthouse with a small light glowing on top",
      "a harbor town: a small port with a wooden pier, two boats and a few houses",
      "a hidden cove: a tiny sheltered cove with a pebble beach and a rowboat",
      "a shipwreck: the broken hull and mast of a wrecked wooden ship half in the water",
      "a small island: a tiny sandy island with a palm tree and a couple of rocks",
      "a black beach: a stretch of dark volcanic sand with driftwood and foam"
    ],
    checks: ["Le phare se reconnaît tout de suite", "Fond blanc pur"] },

  { id: 'S7', group: 3, title: 'Tampons : lieux singuliers', file: 'tampons-divers.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Carrières, Val Perdu (la vallée cachée de la finale), croisée des routes, fin de la route, prairie, pierres dressées.",
    subjects: [
      "a quarry: an open stone quarry with stacked cut blocks and a small crane",
      "a hidden valley: a small green valley between two hills with a faint warm golden glow rising from it",
      "a crossroads: a wooden signpost where two paths cross, with three blank wooden boards (no writing)",
      "the end of a road: a dirt road that stops at the stumps of cut-down signposts",
      "a deer meadow: a flowered meadow with two small deer",
      "standing stones: a small circle of tall standing stones"
    ],
    checks: ["Le Val Perdu a bien sa lueur dorée discrète", "Les panneaux sont vierges", "Fond blanc pur"] },

  { id: 'PO3', group: 3, title: 'Portraits 3 : la côte', file: 'portraits-3.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'PO1',
    use: "Yann, Lise, Marcos, Brigitte (contrée 3).",
    subjects: [
      "Yann, a weathered old sailor with a pipe in his mouth, a navy knitted cap, deep sea-wind wrinkles, a patient look",
      "Lise, a lighthouse keeper woman in her fifties holding a small brass lantern, hair tied back, a thick wool sweater, a calm steady gaze",
      "Marcos, a shifty smuggler with narrow eyes, a dark hooded coat, a toothpick in the corner of his mouth, a cheeky half grin",
      "Brigitte, a cheerful innkeeper woman with rolled sleeves, an apron, flushed cheeks, a foaming mug in one hand"
    ],
    checks: ["Marcos louche mais pas caricatural", "Même cadrage que les planches précédentes", "Fond blanc pur"] },

  { id: 'PO4', group: 3, title: 'Portraits 4 : collines et forêt', file: 'portraits-4.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'PO1',
    use: "Tom, Hugo, Gil, Fée-Mouche (contrées 4 et 5).",
    subjects: [
      "Tom, a young shepherd with a long wooden staff, a sheepskin cap, wind-tousled hair and a relaxed smile",
      "Hugo, a burly woodcutter with a thick red beard, a plaid shirt, an axe over his shoulder",
      "Gil, a lean hunter with a feathered hat, a short bow on his back, a sly sideways glance",
      "Fée-Mouche, a tiny forest fairy with translucent dragonfly wings, a leaf dress, mischievous eyes, soft glowing sparkles around her"
    ],
    checks: ["La fée reste de la même taille de buste que les autres", "Fond blanc pur"] },

  { id: 'PO5', group: 3, title: 'Portraits 5 : rivaux et mystères', file: 'portraits-5.png', fmt: '1:1', portrait: [4, 2, 2], ref: 'PO1',
    use: "Morgane, Valmont (le rival), Barbe-Douce, Orlan (notes et finale).",
    subjects: [
      "Morgane, a hooded sorceress with pale skin, dark purple robes and a black raven perched on her shoulder",
      "Valmont, a sly elegant rival cartographer with a thin mustache, a long dark-green coat, ink-stained fingers, a pencil behind his ear and brass dividers in his hand",
      "Barbe-Douce, a gentle old pirate with an eye patch, a red bandana, a gold earring and a surprisingly kind smile",
      "Orlan, an old kind cartographer with a long grey beard, round spectacles, ink-stained hands, a worn leather vest, a faraway wise look"
    ],
    checks: ["Valmont se distingue de Barbe-Douce (élégant contre rustique)", "Orlan a l'air doux : c'est notre mentor disparu", "Fond blanc pur"] },

  { id: 'MER', group: 3, title: 'Décors : mer', file: 'decors-mer.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Petits décors posés sur la mer des contrées 3 et 7.",
    subjects: [
      "a sailing galleon with cream sails",
      "a sea serpent with a curling body and fins",
      "a whale spouting water",
      "a small rowboat with two oars",
      "a flock of five seagulls in a loose V shape",
      "a swirl of stylized waves"
    ],
    checks: ["Fond blanc pur", "Aucune voile avec une inscription"] },

  { id: 'TER1', group: 3, title: 'Décors : arbres', file: 'decors-arbres.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Arbres semés sur la carte révélée, à la fin de chaque contrée, pour qu'elle ressemble à une vraie carte ancienne.",
    subjects: [
      "a single round-crowned oak tree, small",
      "a second, slightly different small oak tree",
      "a single pine tree, small and narrow",
      "a second, slightly different small pine tree",
      "a small group of three mixed trees",
      "a small dead tree with bare branches"
    ],
    checks: ["Arbres petits et simples (ils seront répétés des dizaines de fois)", "Fond blanc pur"] },

  { id: 'TER2', group: 3, title: 'Décors : monts et collines', file: 'decors-monts.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Reliefs semés sur la carte révélée (contrées 4, 8…).",
    subjects: [
      "a small mountain peak with a snowy tip",
      "a second, different small mountain peak",
      "a pair of small peaks side by side",
      "a small rounded hill with a tuft of grass",
      "a second, different small rounded hill",
      "a pair of small rolling hills"
    ],
    checks: ["Petits, simples, répétables", "Fond blanc pur"] },

  { id: 'TER3', group: 3, title: 'Décors : roseaux et buissons', file: 'decors-herbes.png', fmt: '3:2', sheet: [6, 3, 2, 'MAP'], ref: 'S1',
    use: "Remplissage des marais, rives et prairies sur la carte révélée.",
    subjects: [
      "a small tuft of reeds",
      "a second, different tuft of reeds",
      "a small round bush",
      "a small cluster of flowers",
      "a small group of grass blades",
      "a few small rocks"
    ],
    checks: ["Très petits et simples", "Fond blanc pur"] },

  /* ───────── PRIORITÉ 4 : fin du jeu ───────── */
  { id: 'FIN1', group: 4, title: 'Fin : publier la vraie carte', file: 'fin-publier.png', fmt: '3:4', style: true,
    use: "Illustration de la fin ouverte, quand le joueur publie la vraie carte.",
    checks: ["Ambiance d'ouverture, de matin", "Aucun texte"],
    prompt: "Portrait 3:4 illustration: a bright morning scene in which a great map is being unrolled over a kingdom. Roads open through the hills, villagers and travelers set out along new paths toward a golden valley that is now visible between the mountains, a cartographer's desk with a quill in the foreground, warm sunrise light. Hopeful, busy and cozy mood." },

  { id: 'FIN2', group: 4, title: 'Fin : garder le secret', file: 'fin-secret.png', fmt: '3:4', style: true,
    use: "Illustration de la fin intime, quand le joueur garde le Val Perdu secret.",
    checks: ["Ambiance calme, protectrice, au crépuscule", "Aucun texte"],
    prompt: "Portrait 3:4 illustration: a quiet dusk scene in which a cartographer seals a hidden valley. A small glowing green valley with tiny lit cottages is protected between mountains behind a wooden gate, a folded letter with a wax seal rests on a stone in the foreground, a blank empty margin of an old map fades into the misty distance, soft violet and gold twilight. Calm, tender, protective mood." },

  { id: 'V1', group: 4, title: 'Vignette : Vallée des Trois Meuniers', file: 'vignette-1.png', fmt: '3:2', style: true,
    use: "Bandeau du briefing et fiche de la contrée 1 dans l'Atlas.",
    checks: ["Trois moulins visibles", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a gentle river valley at dawn with a winding blue river running past three windmills at different heights on the slopes, a small stone bridge and a roadside inn in the distance, green fields, soft golden light." },
  { id: 'V2', group: 4, title: 'Vignette : Rives du Vieux Gué', file: 'vignette-2.png', fmt: '3:2', style: true,
    use: "Bandeau du briefing, contrée 2.",
    checks: ["Pont cassé et gué visibles", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a wide river with a shallow ford of stepping stones in the foreground and a collapsed stone bridge farther up, reeds on both banks, a small village and a farm on the riverbanks, morning mist." },
  { id: 'V3', group: 4, title: 'Vignette : Côte des Brumes', file: 'vignette-3.png', fmt: '3:2', style: true,
    use: "Bandeau du briefing, contrée 3.",
    checks: ["Brume, falaise blanche, phare", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a foggy coastline with a white chalk cliff, a lighthouse with a faint warm beam, a small harbor with boats half hidden in the mist, a few rocks in the sea." },
  { id: 'V4', group: 4, title: 'Vignette : Pays des Mille Collines', file: 'vignette-4.png', fmt: '3:2', style: true,
    use: "Bandeau du briefing, contrée 4.",
    checks: ["Collines à perte de vue, bergerie", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: endless rolling green hills under a wide sky, a shepherd's sheepfold with a few sheep, a lone watchtower on a ridge, a small shining lake between the hills, a bald grey mountain far away." },
  { id: 'V5', group: 4, title: 'Vignette : Forêt-Qui-Bouge', file: 'vignette-5.png', fmt: '3:2', style: true,
    use: "Bandeau du briefing, contrée 5.",
    checks: ["Forêt étrange, lucioles", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a mysterious twilight forest whose trees seem to lean and shift, glowing fireflies and a pale mist, a woodcutter's cabin and a tiny witch's hut glowing in the distance, a fairy pond with soft sparkles." },
  { id: 'V6', group: 4, title: 'Vignette : Marches du Rival', file: 'vignette-6.png', fmt: '3:2', style: true,
    use: "Bandeau du briefing, contrée 6.",
    checks: ["Frontière, forteresse, bannière sans texte", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a tense borderland with a stone frontier fortress on a hill flying a dark-green banner (no emblem with writing), an iron bridge over a gorge, a ditch and a road snaking across the plain, stormy golden light." },
  { id: 'V7', group: 4, title: 'Vignette : Archipel des Cent Phares', file: 'vignette-7.png', fmt: '3:2', style: true,
    use: "Bandeau du briefing, contrée 7.",
    checks: ["Plusieurs îles, plusieurs phares", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: an archipelago of four rocky islands at sunset, a lighthouse on each island sending a beam across the water toward the others, a sailing ship between the islands, a sea serpent's tail rippling the surface far away." },
  { id: 'V8', group: 4, title: 'Vignette : Royaume Oublié', file: 'vignette-8.png', fmt: '3:2', style: true,
    use: "Bandeau du briefing, contrée 8 (la finale).",
    checks: ["La lueur dorée de la vallée cachée", "Aucun texte"],
    prompt: "Landscape 3:2 illustration: a vast forgotten kingdom seen from a high pass, a royal road that stops at the edge of a misty plain, a hidden valley with a faint golden glow behind a ring of mountains, a distant castle, a lone traveler with a rolled map." }
];

var GROUPS = {
  7: { name: 'Acte 3 : à faire en premier', note: 'Les portraits et les tampons de Sylvane, pays de forêts noires et de brume. En attendant, le jeu affiche les tampons du royaume et des emojis.' },
  8: { name: 'Acte 3 : ensuite', note: 'Seconde planche de portraits, puis une vignette par contrée. Commence par la 17 et la 18 : les autres contrées ne sont pas encore écrites.' },
  6: { name: 'Nouveau : icônes d’interface', note: 'Le tour du jeu du 19 oct. : tout le reste est maintenant dessiné. Il ne reste que ces deux planches de boutons, qui sont encore de simples traits faits par code.' },
  5: { name: 'Nouveau : habillage et personnages', note: 'Ce qui me manque pour passer la partie 1–2 de « correcte » à « excellente » : le roi qui réagit, Orlan, les sceaux de verdict et les ornements d’interface.' },
  1: { name: 'Pour la prochaine version', note: 'Reçu et intégré.' },
  2: { name: 'Recommandé', note: 'Toujours à faire : la rose des vents et la table servent à l’habillage, l’icône sert à installer le jeu sur l’écran d’accueil.' },
  3: { name: 'Contrées 3 à 8 : il manque encore 2 planches', note: 'Presque tout est reçu. Restent les fortifications et le relief, dont j’aurai besoin pour les contrées 4 et 6.' },
  4: { name: 'Fin du jeu', note: 'Illustrations des fins et bandeaux de contrées. À faire en dernier.' }
};

function compose(a) {
  var parts = [];
  if (a.style || a.sheet || a.portrait) parts.push(STYLE);
  if (a.sheet) parts.push(sheet(a.sheet[0], a.sheet[1], a.sheet[2], a.sheet[3] === 'UI' ? VIEW_UI : VIEW_MAP));
  if (a.portrait) parts.push(portraits(a.portrait[0], a.portrait[1], a.portrait[2]));
  if (a.ref) parts.push(REF);
  if (a.extra) parts.push(a.extra);
  if (a.subjects) parts.push('Subjects, in reading order (left to right, then top to bottom):\n' + a.subjects.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'));
  if (a.prompt) parts.push(a.prompt);
  parts.push('Reminder: absolutely no text, letters or numbers anywhere in the image.');
  return parts.join('\n\n');
}
module.exports = { ASSETS: ASSETS, GROUPS: GROUPS, STYLE: STYLE, compose: compose };
