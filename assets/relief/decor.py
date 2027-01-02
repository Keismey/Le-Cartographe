"""Contrôle du décor des cartes : ce qui est posé sur terre ne déborde pas sur la mer, et l'inverse pour le large.
     python3 assets/relief/peindre.py && python3 assets/relief/decor.py   → liste ce qui déborde (part de l'image hors de chez elle)"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.join(ICI, '..', '..')
R = json.loads(subprocess.check_output(['node', '-e', 'const R=require(process.argv[1]);console.log(JSON.stringify({f:R.feuilles,m:R.monde}))', RAC + '/src/royaume.js']))
RIVAGE = {'phare', 'port', 'peche', 'pont', 'ile', 'rochers', 'gue', 'chapelle', 'marais', 'cite_pont', 'pilotis', 'crique', 'epave'}   # au bord de l'eau par nature
ILE = {'ile', 'peche', 'chapelle'}                   # dans l'eau par nature
PROCHE = {'refuge': 'cabane_bucheron'}   # comme Art.tampon, tant que l'image de l'acte manque

def image(t, a):
    for n in ([t.replace('.', '-')] if t.startswith('monde.') else ['stamps%d-%s' % (a, t), 'stamps-' + t, 'stamps-' + PROCHE.get(t, t)]):
        f = os.path.join(RAC, 'img', n + '.webp')
        if os.path.exists(f): return np.asarray(Image.open(f).convert('RGBA'))[..., 3] > 90
    raise SystemExit('image absente : ' + t)

def dehors(al, x, y, taille, pitch, terre, sur_terre):
    """part des pixels visibles qui tombent du mauvais côté ; l'image fait face au regard, son pied en (x, y)"""
    h, w = al.shape; L = taille if w > h else taille * w / h; K = L * h / w / math.sin(math.radians(pitch)); v, u = np.nonzero(al)
    X = x + (u / w - .5) * L; Y = y + (1 - v / h) * K; H2, W2 = terre.shape
    i = np.clip(((H2 / 2 - Y) * 2).astype(int), 0, H2 - 1); j = np.clip((X * 2).astype(int), 0, W2 - 1)
    return float(np.mean((terre[i, j] != sur_terre) | (X < 0) | (X > W2 / 2) | (Y < 0) | (Y > H2 / 2)))

def lit(n): return np.asarray(Image.open(os.path.join(RAC, 'dist', n + '-terre.png'))) > 128
mal = 0
def note(ou, d, p, seuil):
    global mal
    if p > seuil: mal += 1; print('%-10s %-18s (%g, %g) taille %g : %d %% dehors' % (ou, d[0], d[1], d[2], d[3], round(p * 100)))
T = lit('mappemonde')
for a in R['m']['actes']:
    for d in a['decor']: note('monde %d' % a['act'], d, dehors(image(d[0], a['act']), d[1], d[2], d[3], 72, T, True), .3 if d[0] in RIVAGE else .04)
for d in R['m']['large']:
    if d[0] == 'monde.mouettes': continue
    note('large', d, max(dehors(image(d[0], 1), d[1] + s * d[4]['dx'], d[2], d[3], 72, T, False) for s in (-1, 0, 1)), .01)
for f in R['f']:
    T = lit(f['image'])
    for d in f['decor'] + [[c['mark'], c['x'], c['y'], 19 / 1.15] for c in f['contrees']]:
        note('acte %d' % f['act'], d, dehors(image(d[0], f['act']), d[1], d[2], d[3] * 1.15, 50, T, True), 1 if d[0] in ILE else .6 if d[0] in RIVAGE else .08)
print('tout est à sa place' if not mal else '%d à déplacer' % mal); sys.exit(1 if mal else 0)
