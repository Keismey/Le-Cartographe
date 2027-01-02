"""Découpe les planches propres à un acte (assets/raw/k-*, y-*.png ou .jpg) et les range dans assets/actes/, d'où build.js les publie.
   python3 assets/actes.py            découpe toutes les planches présentes (les absentes sont ignorées : le jeu garde alors
                                      les tampons du royaume et les emojis)
   python3 assets/actes.py --voir F   écrit en plus une image de contrôle F, avec tout sur fond de parchemin
Les noms suivent l'ordre des prompts (assets/data.js). Nouvel acte : ajouter ses planches avec le préfixe « stamps4 »."""
import base64, io, os, sys
from PIL import Image, ImageDraw
import decoupe

SORTIE = os.path.join(decoupe.ICI, 'actes', '')
TAMPONS = {
    'k-steppe': ('stamps2', ['village', 'fort', 'auberge', 'tour', 'source', 'pierres']),
    'k-desert': ('stamps2', ['col', 'ruines', 'croisee', 'lac', 'salines', 'mine']),
    'k-fleuve': ('stamps2', ['pilotis', 'pont', 'marais', 'cite_pont', 'port', 'marche']),
    'k-refuge': ('stamps2', ['vignes', 'pressoir', 'ferme', 'peche', 'chapelle', 'refuge']),
    'k-decors': ('stamps2', ['bois_clair', 'prairie', 'dunes', 'mesa', 'colline', 'montagne']),
    'y-foret': ('stamps3', ['village', 'cabane_bucheron', 'refuge', 'chene', 'source', 'pierres']),
    'y-mines': ('stamps3', ['mine', 'salines', 'tour', 'auberge', 'chapelle', 'abbaye']),
    'y-eau': ('stamps3', ['marais', 'mare', 'lac', 'pont', 'gue', 'moulin']),
    'y-ruines': ('stamps3', ['ruines', 'pont_casse', 'carriere', 'croisee', 'ferme', 'cabane_sorciere']),
    'y-decors': ('stamps3', ['foret_sombre', 'bois_clair', 'petrifie', 'colline', 'montagne', 'col']),
}
# dessins ajourés : le fond blanc s'y voit au travers et doit partir aussi
AJOURES = ('bois_clair', 'pressoir', 'source', 'village', 'pont', 'port', 'pilotis', 'peche', 'prairie')
AJOURES3 = AJOURES + ('abbaye', 'ruines', 'pont_casse', 'refuge', 'chene', 'foret_sombre', 'moulin', 'chapelle', 'auberge', 'croisee', 'ferme', 'lac', 'mare')
PORTRAITS = {
    'k-khatoun': ['khatoun', 'khatoun_contente', 'khatoun_ravie', 'khatoun_severe'],
    'k-portraits-1': ['saina', 'ostrik', 'kesh', 'oumak'],
    'k-portraits-2': ['nadia', 'saunier', 'bateliere', 'vigneron'],
    'y-abbesse': ['abbesse', 'abbesse_contente', 'abbesse_ravie', 'abbesse_severe'],
    'y-portraits-1': ['maud', 'aubin', 'colin', 'garin'],
    'y-portraits-2': ['lisbeth', 'sorel', 'tourbiere', 'meunier'],
}
SCENES = {'vignette-%d' % n: 'contree%d' % n for n in range(9, 25)}
CADREES = {'vignette-%d' % n for n in range(21, 25)}   # livrées avec un cadre de parchemin : on n'en garde que l'intérieur, comme les 17 à 20

def planche(nom):
    for ext in ('.png', '.jpg', '.jpeg', '.webp'):
        f = decoupe.RAW + nom + ext
        if os.path.exists(f): return f

def range_(nom, uri):
    buf = base64.b64decode(uri.split(',', 1)[1])
    with open(SORTIE + nom + '.webp', 'wb') as f: f.write(buf)
    faits.append((nom, Image.open(io.BytesIO(buf)).convert('RGBA'), len(buf)))

faits, absentes = [], []
if __name__ == '__main__':
    import tempfile
    os.makedirs(SORTIE, exist_ok=True)
    decoupe.OUT = tempfile.mkdtemp() + os.sep      # les PNG intermédiaires portent les mêmes noms que ceux du royaume
    for nom, (groupe, types) in TAMPONS.items():
        f = planche(nom)
        if not f: absentes.append(nom); continue
        for k, v in decoupe.sprites(f, types, 3, 2, 200, holes=('bois_clair', 'abbaye', 'refuge', 'moulin', 'pont_casse', 'foret_sombre', 'chene', 'chapelle') if groupe == 'stamps3' else ('bois_clair',), trous=AJOURES3 if groupe == 'stamps3' else AJOURES).items(): range_(groupe + '-' + k, v['src'])
    for nom, qui in PORTRAITS.items():
        f = planche(nom)
        if not f: absentes.append(nom); continue
        for k, v in decoupe.portraits(f, qui, 256, propre=True).items(): range_('portraits-' + k, v)
    for nom, scene in SCENES.items():
        f = planche(nom)
        if not f: absentes.append(nom); continue
        im = Image.open(f).convert('RGB')
        if nom in CADREES: w, h = im.size; im = im.crop((round(w * .09), round(h * .09), round(w * .91), round(h * .91)))
        range_('scenes-' + scene, decoupe.b64(im.resize((720, round(im.height * 720 / im.width)), Image.LANCZOS), 76))
    for nom, im, n in faits: print('%-28s %4d x %-4d %3d Ko' % (nom, im.width, im.height, round(n / 1024)))
    print(len(faits), 'images ; planches absentes :', ', '.join(absentes) or 'aucune')
    if '--voir' in sys.argv and faits:
        C = 220; col = 6; g = Image.new('RGB', (col * C, -(-len(faits) // col) * C), '#f3ead2'); d = ImageDraw.Draw(g)
        for i, (nom, im, _) in enumerate(faits):
            im.thumbnail((C - 20, C - 34)); x, y = i % col * C, i // col * C
            g.paste(im, (x + (C - im.width) // 2, y + 6 + (C - 34 - im.height) // 2), im); d.text((x + 8, y + C - 18), nom, fill='#3a2c1c')
        g.save(sys.argv[sys.argv.index('--voir') + 1])
