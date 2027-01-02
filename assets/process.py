"""Découpe les planches Gemini, retire le fond blanc (remplissage depuis les bords), exporte en WebP et génère src/assets.js."""
import base64, io, json, os
import numpy as np
from scipy import ndimage as nd
from PIL import Image
from decoupe import ICI, RAW, OUT, b64, remove_bg, bbox_alpha, sprites, portraits

A = {}
A['stamps'] = {}
A['stamps'].update(sprites(RAW + 'tampons-habitat.jpg', ['village', 'ferme', 'auberge', 'chapelle', 'abbaye', 'tannerie'], 3, 2, 200))
def cour(d):
    """la cour de l'abbaye est restée blanche sur la planche : un pré à la place"""
    im = Image.open(io.BytesIO(base64.b64decode(d['src'].split(',', 1)[1]))).convert('RGBA'); a = np.asarray(im).astype(np.float32); blanc = (a[..., :3].min(2) > 236) & (a[..., 3] > 200)
    ile, n = nd.label(blanc); g = 1 + int(np.argmax(np.bincount(ile.ravel())[1:])); k = np.clip(nd.gaussian_filter((ile == g).astype(np.float32), .7) * 1.6, 0, 1)[..., None]
    k *= (a[..., :3].min(2) > 190)[..., None]; h = a.shape[0]; grain = nd.gaussian_filter(np.random.default_rng(4).normal(size=a.shape[:2]), 1.6) * 16
    a[..., :3] = a[..., :3] * (1 - k) + (np.array([170, 186, 122], np.float32) + grain[..., None]) * k
    o = io.BytesIO(); Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(o, 'WEBP', quality=86); return dict(d, src='data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode())
A['stamps']['abbaye'] = cour(A['stamps']['abbaye'])
A['stamps'].update(sprites(RAW + 'tampons-eau.jpg', ['moulin', 'pont', 'pont_casse', 'gue', 'source', 'lac'], 3, 2, 200))
A['ui'] = {}
A['ui'].update(sprites(RAW + 'ui-outils.jpg', ['carnet', 'boussole', 'plume', 'regle', 'loupe', 'sceau'], 3, 2, 144))
A['ui'].update(sprites(RAW + 'ui-jetons.jpg', ['jeton_question', 'jeton_eclaireur', 'etoile', 'etoile_vide', 'eponge', 'fanion'], 3, 2, 144, holes=('etoile_vide',)))
A['portraits'] = {}
A['portraits'].update(portraits(RAW + 'portraits-1.jpg', ['odo', 'bartolo', 'pip', 'odile'], 256))
A['portraits'].update(portraits(RAW + 'portraits-2.jpg', ['gaspard', 'rufus', 'hermance', 'roi'], 256))
p = Image.open(RAW + 'parchemin.jpg').convert('RGB'); A['parchment'] = b64(p, 80)
t = Image.open(RAW + 'titre.jpg').convert('RGB'); A['title'] = b64(t, 80)

def scene(path, w=720, q=76):
    im = Image.open(path).convert('RGB'); k = w / im.size[0]
    return b64(im.resize((w, round(im.size[1] * k)), Image.LANCZOS), q)
A['scenes'] = {'moulins': scene(RAW + 'scene-moulins.jpg'), 'riviere': scene(RAW + 'scene-riviere.jpg'), 'chateau': scene(RAW + 'scene-chateau.jpg')}
for k, v in A['scenes'].items(): print('scene', k, round(len(v) / 1024), 'Ko')


# --- lot 3 : relief, fortifications, sceaux, ornements, roi/Orlan, rose, table, icône ---
A['stamps'].update(sprites(RAW + 'lieux-relief.jpg', ['montagne', 'colline', 'col', 'falaise', 'marais', 'rochers'], 3, 2, 200))
A['stamps'].update(sprites(RAW + 'lieux-fortifs.jpg', ['tour', 'fort', 'ville_fortifiee', 'chateau', 'mine', 'ruines'], 3, 2, 200))
A['ui'].update(sprites(RAW + 'ui-sceaux.jpg', ['sceau_rubans', 'enveloppe', 'sceau_brise', 'verdict_ok', 'verdict_presque', 'verdict_rate'], 3, 2, 160, holes=('verdict_ok', 'verdict_presque', 'verdict_rate')))
def boxes(path, spec, holes=()):
    sheet = Image.open(path).convert('RGB'); res = {}
    for name, (maxdim, box) in spec.items():
        rgba = remove_bg(sheet.crop(box), fill_holes=(name in holes)); bb = bbox_alpha(rgba); c = rgba.crop(bb)
        k = maxdim / max(c.size); w, h = max(1, round(c.size[0] * k)), max(1, round(c.size[1] * k))
        im = c.resize((w, h), Image.LANCZOS); res[name] = {'src': b64(im, 86), 'w': w, 'h': h}; im.save(OUT + name + '.png')
    return res
A['ui'].update(boxes(RAW + 'ui-ornements.jpg', {
    'coin': (200, (20, 30, 410, 400)), 'separateur': (420, (445, 80, 1240, 180)), 'bandeau': (420, (445, 205, 1240, 395)),
    'punaise': (160, (110, 440, 360, 730)), 'cadre_rond': (260, (440, 460, 830, 780)), 'etiquette': (200, (910, 400, 1230, 830))}, holes=('cadre_rond', 'coin', 'separateur')))
A['portraits'].update(portraits(RAW + 'portraits-roi.jpg', ['roi_furieux', 'roi_severe', 'roi_content', 'roi_ravi'], 256))
A['portraits'].update(portraits(RAW + 'portraits-orlan.jpg', ['orlan', 'orlan_triste', 'orlan_clin', 'orlan_dos'], 256))
A['ui'].update(sprites(RAW + 'rose.jpg', ['rose'], 1, 1, 420, holes=('rose',)))
tb = Image.open(RAW + 'table.jpg').convert('RGB').resize((512, 512), Image.LANCZOS); A['table'] = b64(tb, 70)
ic = Image.open(RAW + 'icone.jpg').convert('RGB')
ic.resize((512, 512), Image.LANCZOS).save(OUT + 'icon-512.png'); ic.resize((192, 192), Image.LANCZOS).save(OUT + 'icon-192.png')
A['icon'] = b64(ic.resize((96, 96), Image.LANCZOS), 82)

# --- lot 4 : icônes d'interface (gestes, mode libre) ---
A['ui'].update(sprites(RAW + 'ui-gestes.jpg', ['main', 'annuler', 'corbeille', 'cible', 'engrenage', 'retour'], 3, 2, 120, holes=('cible', 'engrenage')))
A['ui'].update(sprites(RAW + 'ui-libre.jpg', ['crayon', 'gomme', 'pinceau', 'zoom_plus', 'zoom_moins', 'poing'], 3, 2, 120))

# --- lot 5 : lieux (côte, divers, forêt), portraits 3-5, scènes des contrées 3 à 8 et des fins ---
A['stamps'].update(sprites(RAW + 'lieux-cote.jpg', ['phare', 'port', 'crique', 'epave', 'ile', 'plage_noire'], 3, 2, 200))
A['stamps'].update(sprites(RAW + 'lieux-divers.jpg', ['carriere', 'val_perdu', 'croisee', 'fin_route', 'prairie', 'pierres'], 3, 2, 200))
A['stamps'].update(sprites(RAW + 'lieux-foret.jpg', ['bois_clair', 'foret_sombre', 'chene', 'cabane_bucheron', 'cabane_sorciere', 'mare'], 3, 2, 200))
A['portraits'].update(portraits(RAW + 'portraits-3.jpg', ['morgane', 'valmont', 'barbedouce', 'orlan_sage'], 256))
A['portraits'].update(portraits(RAW + 'portraits-4.jpg', ['yann', 'lise', 'marcos', 'brigitte'], 256))
A['portraits'].update(portraits(RAW + 'portraits-5.jpg', ['tom', 'hugo', 'gil', 'fee'], 256))
for k, f in [('falaise', 'scene-falaise'), ('paturage', 'scene-paturage'), ('foret_nuit', 'scene-foret-nuit'), ('iles', 'scene-iles'), ('ruines', 'scene-ruines'), ('voyageurs', 'scene-voyageurs')]:
    A['scenes'][k] = scene(RAW + f + '.jpg')
A['scenes']['enveloppe'] = scene(RAW + 'scene-enveloppe.jpg', w=540)

js = '/* Généré par assets/process.py — ne pas modifier à la main */\nwindow.ASSETS = ' + json.dumps(A, separators=(',', ':')) + ';\n'
open(os.path.join(ICI, '..', 'src', 'assets.js'), 'w').write(js)
print('assets.js', round(len(js) / 1024), 'Ko')
for k, v in A['stamps'].items(): print(k, v['w'], v['h'], round(len(v['src']) / 1024), 'Ko')
