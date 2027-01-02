"""Peint les images fixes de la carte en relief : carte du royaume (atlas), nuage de papier, mer gravée.
Les feuilles des contrées, elles, sont peintes dans le jeu (src/feuille.js).
   python3 assets/relief/peindre.py        (numpy, scipy, Pillow, Node pour lire src/royaume.js)"""
import json, os, subprocess
import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__)); OUT = ICI + '/'

def noise(h, w, s, seed):
    r = np.random.RandomState(seed)
    k = max(1, int(s / 4))
    a = r.standard_normal((h // k + 9, w // k + 9)).astype(np.float32)
    a = nd.gaussian_filter(a, s / k, mode='wrap')
    a /= a.std()
    a = nd.zoom(a, k, order=1) if k > 1 else a
    return a[:h, :w]

def fbm(h, w, s, seed):
    n = sum(noise(h, w, max(1, s / 2 ** i), seed + i) / 1.7 ** i for i in range(4))
    return n / n.std()

def paper(h, w, seed):
    base = np.ones((h, w, 3), np.float32) * np.array([247, 242, 229], np.float32)
    n = fbm(h, w, 160, seed) * 2.2 + noise(h, w, 1.2, seed + 9) * 1.6
    return base + n[..., None]

def wash(img, a, col):
    """a : opacité (h,w) ; mélange multiplicatif, comme une aquarelle"""
    a = np.clip(a, 0, 1)[..., None]
    c = np.array(col, np.float32) / 255
    return img * (1 - a + a * c)

def ink(img, a, col=(42, 40, 78)):
    a = np.clip(a, 0, 1)[..., None]
    return img * (1 - a) + np.array(col, np.float32) * a

def line(dist, width):
    return np.clip(width / 2 + .7 - np.abs(dist), 0, 1)

def save(img, name, alpha=None, q=88):
    a = np.clip(img, 0, 255).astype(np.uint8)
    im = Image.fromarray(a)
    if alpha is not None:
        im.putalpha(Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8)))
    im.save(OUT + name, quality=q, method=5)

def deckle(h, w, seed, m=10):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy))
    return np.clip((d - m - fbm(h, w, 26, seed) * 2.6), 0, 1)

INK = (42, 40, 78)
def frame(img, S, M, W, H):
    """cadre gradué : un segment = un quart de journée"""
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    P = lambda x, y: ((x + M) * S, (H + M - y) * S)
    def box(o, w): d.rectangle([P(-o, H + o), P(W + o, -o)], outline=INK, width=w)
    box(.9, 3); box(2.1, 3); box(2.7, 2)
    for i in range(int(W / 5)):
        if i % 2:
            d.rectangle([P(i * 5, H + 2.1), P(i * 5 + 5, H + .9)], fill=INK); d.rectangle([P(i * 5, -.9), P(i * 5 + 5, -2.1)], fill=INK)
    for i in range(int(H / 5)):
        if i % 2:
            d.rectangle([P(-2.1, i * 5 + 5), P(-.9, i * 5)], fill=INK); d.rectangle([P(W + .9, i * 5 + 5), P(W + 2.1, i * 5)], fill=INK)
    return np.asarray(im).astype(np.float32)

S = 9; M = 7
def feuilles():
    return json.loads(subprocess.check_output(['node', '-e', 'console.log(JSON.stringify(require(process.argv[1]).feuilles))', ICI + '/../../src/royaume.js']))

def carte_monde():
    return json.loads(subprocess.check_output(['node', '-e', 'console.log(JSON.stringify(require(process.argv[1]).monde))', ICI + '/../../src/royaume.js']))

def grille(f):
    W, H = f['W'], f['H']; w, h = int((W + 2 * M) * S), int((H + 2 * M) * S)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); X = xx / S - M; Y = H + M - yy / S
    return W, H, w, h, X, Y, (X > -.9) & (X < W + .9) & (Y > -.9) & (Y < H + .9)

def eau(img, sea, out, inside, teinte, trait, big, gran):
    img = wash(img, sea * (.62 + .3 * np.exp(-out / 1.5) + .06 * big + .03 * gran), teinte)
    for k in range(1, 6): img = ink(img, sea * line((out - k * .85 - .03 * k * k) * S, 1.5) * (.55 - .09 * k), trait)
    return img

def cellules(img, R, PAL, land, inside, inn, X, Y, big, mid, gran, force=.62, bord=(120, 40, 48)):
    """contrées : cellules à bord bruité ; couleur la plus forte le long des frontières (coloris à l'ancienne)"""
    D = np.stack([np.hypot(X + mid * 1.6 - r['x'], (Y + big * 1.5 - r['y'])) for r in R]); cell = D.argmin(0)
    for i, r in enumerate(R):
        m = (cell == i) & land & inside
        d = nd.distance_transform_edt(m) / S
        img = wash(img, m * (.34 + force * np.exp(-d / 2.0) + .05 * mid + .03 * gran), PAL[i % len(PAL)])
        img = ink(img, (m & (d < .28) & (inn > .6)) * ((np.sin(X * 3.1) * np.sin(Y * 3.1)) > -.35) * .75, bord)
    return img

def plume(img, H):
    """de quoi tracer des courbes : renvoie (curve, fin)"""
    from scipy.interpolate import CubicSpline
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); P = lambda x, y: ((x + M) * S, (H + M - y) * S)
    def curve(p, wd, col, dash=None):
        q = np.array(p, float); t = np.linspace(0, len(q) - 1, 160); pts = [P(*a) for a in CubicSpline(range(len(q)), q)(t)]; L = 0
        for a, b in zip(pts, pts[1:]):
            if not dash or (L % dash) < dash * .55: d.line([a, b], fill=col, width=wd)
            if not dash: d.ellipse([b[0] - wd / 2, b[1] - wd / 2, b[0] + wd / 2, b[1] + wd / 2], fill=col)
            L += np.hypot(b[0] - a[0], b[1] - a[1])
    return curve, lambda: np.asarray(im).astype(np.float32)

def chemin(curve, R):
    for a, b in zip(R, R[1:]):
        mx, my = (a['x'] + b['x']) / 2 + (b['y'] - a['y']) * .16, (a['y'] + b['y']) / 2 - (b['x'] - a['x']) * .16
        curve([[a['x'], a['y'] - 3], [mx, my], [b['x'], b['y'] - 3]], 6, (200, 50, 32), 27)

def royaume(f):
    """acte 1 : une bande de terre verte entre deux mers"""
    W, H, w, h, X, Y, inside = grille(f); R = f['contrees']; img = paper(h, w, 5)
    big = fbm(h, w, 130, 61); mid = fbm(h, w, 40, 71); gran = noise(h, w, 1.4, 81)
    east = 90 + 7 * np.sin(Y / 17) + big * 3 + mid * 2.2 - 34 * np.exp(-((Y - 142) / 17) ** 2)
    west = 4 + 6 * np.sin(Y / 23 + 1) + big * 2.4 + mid * 1.6 + 9 * np.exp(-((Y - 52) / 13) ** 2)
    g = np.minimum(east - X, X - west); g = np.minimum(g, Y - 4 - mid * 1.2)
    for ix, iy, ir in ((86, 142, 9), (73, 134, 5), (92, 127, 4.5), (78, 153, 5.5), (95, 154, 4)):
        g = np.maximum(g, ir - np.hypot(X - ix, (Y - iy) * 1.15) + mid * 1.1)
    land = g > 0; out = nd.distance_transform_edt(~land) / S; inn = nd.distance_transform_edt(land) / S
    img = eau(img, ~land & inside, out, inside, (104, 184, 182), (24, 82, 104), big, gran)
    img = wash(img, land * inside * (.10 + .03 * big), (236, 220, 170))
    PAL = [(240, 196, 92), (150, 200, 130), (238, 150, 146), (170, 160, 214), (130, 196, 186), (244, 176, 112), (150, 190, 226), (226, 160, 190)]
    img = cellules(img, R, PAL, land, inside, inn, X, Y, big, mid, gran)
    img = ink(img, inside * line(np.where(land, inn, -out) * S, 3.0) * .95, INK)
    img = ink(img, land * inside * (inn < 1.0) * (np.sin((X + Y) * 9) > .55) * .3, INK)   # hachures côté ombre du rivage
    curve, fin = plume(img, H)
    for rv in ([[12, 34], [28, 27], [42, 16], [50, 2]], [[52, 66], [58, 50], [58, 38], [74, 24], [92, 20]]):
        curve(rv, 13, INK); curve(rv, 9, (120, 190, 200))
    chemin(curve, R); save(frame(fin(), S, M, W, H), 'royaume.webp', deckle(h, w, 78), 86)

def karsa(f):
    """acte 2 : des terres sans rivage, steppe puis désert, autour d'une mer intérieure"""
    W, H, w, h, X, Y, inside = grille(f); R = f['contrees']; img = paper(h, w, 15) * np.array([1, .985, .95], np.float32)
    big = fbm(h, w, 130, 161); mid = fbm(h, w, 40, 171); gran = noise(h, w, 1.4, 181)
    lac = 17 - np.hypot((X - 76) * .8, (Y - 133) * 1.25) + big * 2 + mid * 1.6
    lac = np.maximum(lac, 5 - np.hypot(X - 20, (Y - 37) * 1.6) + mid); land = lac < 0
    out = nd.distance_transform_edt(~land) / S; inn = nd.distance_transform_edt(land) / S
    img = eau(img, ~land & inside, nd.distance_transform_edt(~land) / S, inside, (112, 186, 190), (30, 84, 100), big, gran)
    img = wash(img, land * inside * (.26 + .05 * big), (232, 190, 120))
    PAL = [(206, 150, 120), (232, 196, 96), (150, 176, 120), (246, 226, 196), (222, 128, 84), (186, 120, 140), (226, 168, 84), (170, 150, 120)]
    img = cellules(img, R, PAL, land, inside, inn, X, Y, big, mid, gran, .5, (110, 44, 30))
    # dunes : arcs de points au nord de la steppe, et salines blanches
    sable = np.clip((Y - 66) / 16, 0, 1) * np.clip((150 - Y) / 12, 0, 1) * land * inside * (inn > 1.5)
    onde = np.sin(Y * 1.15 + 1.5 * np.sin(X * .22 + big) + mid * .9); points = np.sin(X * 6.3 + Y * 2) > .1
    img = ink(img, sable * (onde > .955) * points * .5, (140, 74, 40))
    sel = np.clip(1.5 - np.hypot((X - 76) / 15, (Y - 92) / 9) + mid * .12, 0, 1) * land; img = img * (1 - .75 * sel[..., None]) + np.array([252, 248, 240]) * .75 * sel[..., None]
    craq = np.abs(noise(h, w, 22, 197)); img = ink(img, sel * (craq < .05) * .45, (150, 120, 100))
    img = ink(img, inside * line(np.where(land, inn, -out) * S, 3.0) * .95, INK)
    curve, fin = plume(img, H)
    for rv in ([[55, 120], [47, 109], [34, 90], [16, 84], [-.6, 78]],): curve(rv, 15, INK); curve(rv, 11, (120, 190, 200))
    chemin(curve, R); save(frame(fin(), S, M, W, H), 'karsa.webp', deckle(h, w, 88), 86)

def mappemonde(f):
    """la carte du monde : un territoire par acte, séparés par des bras de mer, et du blanc pour la suite"""
    W, H, w, h, X, Y, inside = grille(f); img = paper(h, w, 25)
    big = fbm(h, w, 130, 261); mid = fbm(h, w, 40, 271); gran = noise(h, w, 1.4, 281)
    def terre(ovales): return np.max([r - np.hypot((X - x) / a, (Y - y) / b) for x, y, a, b, r in ovales], axis=0) + big * 1.5 + mid * 1.3
    T = [terre([(34, 23, 1.35, .95, 19), (53, 22, 1.1, .9, 14)]), terre([(29, 62, 1.15, 1, 21), (39, 57, 1.1, .8, 14)]),
         terre([(78, 64, .85, 1.15, 19), (74, 52, 1, .9, 11)]), terre([(52, 107, 1.75, .78, 17.5), (36, 111, 1, .8, 13)])]
    for ix, iy, ir in ((9, 92, 3.4), (16, 97, 2.2), (78, 21, 4), (86, 27, 2.6), (90, 99, 3)): T.append(ir - np.hypot(X - ix, (Y - iy) * 1.15) + mid * .8)
    for i in range(4):                                     # un chenal entre deux territoires, sauf au col du Nord (actes 1 et 2)
        autres = np.max([T[j] for j in range(4) if j != i and i + j != 1], axis=0); T[i] = np.minimum(T[i], (T[i] - autres) * .7 - .9)
    g = np.max(T, axis=0); land = g > 0; quoi = np.argmax(np.stack(T), 0)
    out = nd.distance_transform_edt(~land) / S; inn = nd.distance_transform_edt(land) / S
    img = eau(img, ~land & inside, out, inside, (104, 184, 182), (24, 82, 104), big, gran)
    img = wash(img, land * inside * (.12 + .03 * big), (236, 220, 170))
    for i, c in enumerate([(160, 200, 122), (226, 158, 92), (166, 156, 206), (232, 150, 156)]):
        m = (quoi == i) & land & inside; img = wash(img, m * (.42 + .5 * np.exp(-inn / 2.4) + .07 * mid + .03 * gran), c)
    col = nd.distance_transform_edt(quoi != 0) / S; img = ink(img, (quoi == 1) * land * inside * (col < .45) * (np.sin(X * 3.1) > -.35) * .8, (120, 40, 48))
    img = ink(img, inside * line(np.where(land, inn, -out) * S, 3.0) * .95, INK)
    img = ink(img, land * inside * (inn < 1.0) * (np.sin((X + Y) * 9) > .55) * .3, INK)
    curve, fin = plume(img, H)                              # la route d'Orlan, d'un acte à l'autre
    for a, b in (([36, 20], [30, 61]), ([32, 61], [75, 61]), ([77, 61], [54, 102])):
        curve([a, [(a[0] + b[0]) / 2 + (b[1] - a[1]) * .14, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .14], b], 6, (200, 50, 32), 27)
    save(frame(fin(), S, M, W, H), 'mappemonde.webp', deckle(h, w, 98), 86)

def cloud():
    w, h = 520, 270; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); f = np.full((h, w), -1e3, np.float32)
    C = [(95, 175, 62), (165, 118, 78), (262, 92, 86), (350, 128, 74), (425, 178, 60), (260, 180, 78), (175, 188, 62), (345, 192, 60)]
    for x, y, r in C: f = np.maximum(f, r - np.hypot(xx - x, yy - y))
    f = np.minimum(f, 232 - yy + 6 * np.sin(xx / 26))
    img = paper(h, w, 9) * 1.02
    img = wash(img, np.clip((yy - 120) / 150, 0, 1) * .5, (176, 206, 222))
    for i, (x, y, r) in enumerate(C):
        dd = np.hypot(xx - x, yy - y); ang = np.arctan2(yy - y, xx - x)
        for q in (13, 24): img = ink(img, line(dd - r + q, 2.2) * (ang < -.5) * (ang > -2.3) * .34, (58, 88, 130))
    img = ink(img, line(f - 4, 4.2), INK)
    save(img, 'nuage.webp', np.clip(f, 0, 1))

def sea(nom='mer', fond=(33, 128, 120), sombre=(20, 100, 96), clair=(66, 156, 144), graine=2, haut=7):
    n = 512; im = Image.new('RGB', (n * 2, n * 2), fond); d = ImageDraw.Draw(im); r = np.random.RandomState(graine)
    for j in range(16):
        for i in range(5):
            x0 = (i + (j % 2) * .5) * n * 2 / 5 + r.randint(-14, 14); y0 = j * 64 + 32 + r.randint(-6, 6); L = r.randint(70, 130)
            pts = [(x0 + t, y0 + (7 * np.sin(t / 11) if haut == 7 else -haut * np.sin(t / L * np.pi))) for t in range(0, L, 2)]
            for ox in (0, -n * 2):
                d.line([(p[0] + ox, p[1]) for p in pts], fill=sombre if (i + j) % 3 else clair, width=4, joint='curve')
    im.resize((n, n), Image.LANCZOS).save(OUT + nom + '.webp', quality=90)

if __name__ == '__main__':
    import sys
    A, B = feuilles(); mappemonde(carte_monde())
    if '--monde' in sys.argv: sys.exit()
    royaume(A); karsa(B); cloud(); sea()
    sea('sable', (138, 78, 48), (114, 60, 36), (166, 102, 66), 4, 13)   # les dunes qui entourent la carte de l'acte 2
