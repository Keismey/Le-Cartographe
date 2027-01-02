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

def masque(nom, land, W, H):
    """terre ou mer, pour decor.py : 2 points par unité, du nord au sud"""
    k = S / 2; i = ((np.arange(H * 2) + .5) * k + M * S).astype(int); j = ((np.arange(W * 2) + .5) * k + M * S).astype(int)
    Image.fromarray((land[np.ix_(i, j)] * 255).astype(np.uint8)).save(os.path.join(ICI, '../../dist', nom + '-terre.png'))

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

def pays(R, X, Y, big, mid): return np.stack([np.hypot(X + mid * 1.6 - r['x'], (Y + big * 1.5 - r['y'])) for r in R]).argmin(0)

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

def semis(img, land, inn, quoi, motifs, evite, graine, pas=5.2):
    """petits signes à la plume sur les terres, comme sur les cartes anciennes : touffes, arbres, buttes, dunes, roseaux.
    motifs : un nom par pays ; evite : (x, y, rayon) à laisser libres"""
    K = 2; h, w = land.shape; lay = Image.new('L', (w * K, h * K), 0); d = ImageDraw.Draw(lay); r = np.random.RandomState(graine); u = S * K
    H = h / S - 2 * M; n = 0
    for gy in np.arange(2, H - 1, pas):
        n += 1
        for gx in np.arange(2 + (n % 2) * pas * .6, 99, pas * 1.2):
            x, y = gx + r.uniform(-1.2, 1.2), gy + r.uniform(-1.2, 1.2); i, j = int((H + M - y) * S), int((x + M) * S)
            if not (0 <= i < h and 0 <= j < w) or not land[i, j] or inn[i, j] < 2.4 or any(np.hypot(x - a, y - b) < c for a, b, c in evite): continue
            m = motifs[quoi[i, j] % len(motifs)]; X0, Y0, z = j * K, i * K, u * r.uniform(.85, 1.15); t = 4
            L = lambda *p: d.line([(X0 + a * z, Y0 - b * z) for a, b in p], fill=255, width=t, joint='curve')
            A = lambda cx, cy, a, b, e0, e1: d.arc([X0 + (cx - a) * z, Y0 - (cy + b) * z, X0 + (cx + a) * z, Y0 - (cy - b) * z], e0, e1, fill=255, width=t)
            if m == 'herbe': L((-.5, 0), (-.8, .8)); L((0, 0), (0, 1.1)); L((.5, 0), (.8, .8))
            elif m == 'arbre': L((0, 0), (0, .8)); A(0, 1.5, .75, .8, 0, 360); L((.3, 1.1), (.55, 1.7)); L((-.6, 0), (1.1, 0))
            elif m == 'sapin': L((0, 0), (0, .5)); L((-.8, .5), (0, 2.2), (.8, .5), (-.8, .5)); L((.25, .6), (.1, 1.5)); L((.5, .6), (.3, 1.1))
            elif m == 'butte': A(0, 0, 1.6, 1.1, 180, 360); L((.5, .9), (.8, .3)); L((.9, .75), (1.15, .25))
            elif m == 'mont': L((-1.3, 0), (-.2, 1.9), (.3, 1.3), (1.3, 0)); L((0, 1.5), (.3, .5)); L((.35, 1.1), (.65, .35))
            elif m == 'dune': A(-.5, 0, 1.5, .8, 190, 340); A(1.1, -.3, 1.3, .7, 200, 340)
            elif m == 'roseau': L((-.3, 0), (-.4, 1.3)); L((.2, 0), (.35, 1.6)); L((-.9, 0), (1, 0)); L((-.5, -.35), (.6, -.35))
    a = np.asarray(lay.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
    return ink(img, a * .5, (70, 48, 52))

def rhumbs(img, sea, X, Y, RX, RY, r0=0):
    ang = np.arctan2(X - RX, Y - RY); ray = np.hypot(X - RX, Y - RY)
    return ink(img, (sea & (ray > r0)) * line(np.abs(np.sin(ang * 8)) / 8 * ray * S, 1.3) * .3, (24, 82, 104))

def riviere(curve, pts):
    """un cours d'eau : berge à l'encre, eau, et un reflet clair au milieu"""
    curve(pts, 15, INK); curve(pts, 10, (112, 184, 198)); curve(pts, 3, (176, 220, 222))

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
    PAL = [(232, 198, 112), (164, 196, 126), (226, 164, 138), (176, 172, 206), (134, 182, 142), (236, 184, 116), (214, 200, 150), (206, 160, 164)]   # coloris à l'aquarelle, des terres
    img = rhumbs(img, ~land & inside, X, Y, 92, 88)
    img = cellules(img, R, PAL, land, inside, inn, X, Y, big, mid, gran)
    img = ink(img, inside * line(np.where(land, inn, -out) * S, 3.0) * .95, INK)
    img = ink(img, land * inside * (inn < 1.0) * (np.sin((X + Y) * 9) > .55) * .3, INK)   # hachures côté ombre du rivage
    img = semis(img, land & inside, inn, pays(R, X, Y, big, mid), ['herbe', 'roseau', 'butte', 'butte', 'sapin', 'herbe', 'herbe', 'mont'], [(c['x'], c['y'], 9) for c in R], 7)
    curve, fin = plume(img, H)
    for rv in ([[12, 34], [28, 27], [42, 16], [50, 2]], [[52, 66], [58, 50], [58, 38], [74, 24], [92, 20]]): riviere(curve, rv)
    chemin(curve, R); masque('royaume', land, W, H); save(frame(fin(), S, M, W, H), 'royaume.webp', deckle(h, w, 78), 86)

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
    img = semis(img, land & inside & (sel < .05), inn, pays(R, X, Y, big, mid), ['mont', 'herbe', 'roseau', 'dune', 'dune', 'arbre', 'herbe', 'mont'], [(c['x'], c['y'], 9) for c in R], 8)
    curve, fin = plume(img, H)
    for rv in ([[55, 120], [47, 109], [34, 90], [16, 84], [-.6, 78]],): riviere(curve, rv)
    chemin(curve, R); masque('karsa', land, W, H); save(frame(fin(), S, M, W, H), 'karsa.webp', deckle(h, w, 88), 86)

def sylvane(f):
    """acte 3 : la grande forêt de l'est, entaillée de bras de mer à l'ouest et trouée de tourbières"""
    W, H, w, h, X, Y, inside = grille(f); R = f['contrees']; img = paper(h, w, 35) * np.array([.985, .99, .97], np.float32)
    big = fbm(h, w, 130, 361); mid = fbm(h, w, 40, 371); gran = noise(h, w, 1.4, 381)
    west = 7 + 3 * np.sin(Y / 11) + big * 2 + mid * 1.6; g = X - west
    for fy, fl in ((41, 13), (80, 15), (114, 12), (166, 12)):      # fjords : longs bras d'eau qui s'affinent vers l'intérieur
        g = np.minimum(g, np.hypot(np.maximum(X - fl, 0), (Y - fy - 2.5 * np.sin(X / 6)) * 1.0) - (4.6 - X * .12) + mid * .7)
    land = g > 0
    for lx, ly, r in ((72, 71, 5), (88, 79, 4), (60, 79, 3.4), (92, 92, 3)): land &= np.hypot(X - lx, (Y - ly) * 1.8) > r + mid * 1.1   # mares de tourbe
    out = nd.distance_transform_edt(~land) / S; inn = nd.distance_transform_edt(land) / S
    img = eau(img, ~land & inside, out, inside, (122, 156, 184), (40, 62, 92), big, gran)
    img = wash(img, land * inside * (.24 + .05 * big), (196, 204, 170))
    PAL = [(150, 182, 120), (190, 176, 168), (206, 190, 132), (150, 150, 122), (196, 208, 128), (112, 152, 128), (176, 164, 190), (128, 146, 168)]
    img = cellules(img, R, PAL, land, inside, inn, X, Y, big, mid, gran, .55, (64, 40, 70))
    tourbe = np.clip(1.5 - np.hypot((X - 75) / 17, (Y - 79) / 11) + mid * .15, 0, 1) * land * inside      # la tourbière, hachée à l'horizontale
    img = ink(img, tourbe * (np.sin(Y * 5.2 + mid) > .82) * (np.sin(X * 1.3 + Y * 3) > -.2) * .42, (66, 56, 60))
    img = ink(img, inside * line(np.where(land, inn, -out) * S, 3.0) * .95, INK)
    img = ink(img, land * inside * (inn < 1.0) * (np.sin((X + Y) * 9) > .55) * .3, INK)
    img = semis(img, land & inside, inn, pays(R, X, Y, big, mid), ['sapin', 'mont', 'arbre', 'roseau', 'herbe', 'sapin', 'mont', 'sapin'], [(c['x'], c['y'], 9) for c in R], 18, 4.6)
    curve, fin = plume(img, H)
    for rv in ([[100.6, 104], [84, 106], [60, 110], [44, 117], [28, 114], [13, 115]], [[56, 147], [55, 136], [48, 126], [44, 117]]): riviere(curve, rv)
    chemin(curve, R); masque('sylvane', land, W, H); save(frame(fin(), S, M, W, H), 'sylvane.webp', deckle(h, w, 108), 86)

def mappemonde(f):
    """la carte du monde : un territoire par acte, séparés par des bras de mer, et du blanc pour la suite"""
    W, H, w, h, X, Y, inside = grille(f); img = paper(h, w, 25)
    big = fbm(h, w, 130, 261); mid = fbm(h, w, 40, 271); gran = noise(h, w, 1.4, 281)
    def terre(ovales): return np.max([r - np.hypot((X - x) / a, (Y - y) / b) for x, y, a, b, r in ovales], axis=0) + big * 1.5 + mid * 1.3
    T = [terre([(33, 27, 1.5, 1.12, 20), (54, 29, 1.15, 1.08, 16)]), terre([(28, 80, 1.25, 1.3, 22), (43, 76, 1.05, 1.25, 15), (32, 54, 1.3, 1, 8)]),
         terre([(81, 82, 1.0, 1.42, 17.5), (79, 66, 1.1, .9, 13)]), terre([(50, 135, 2.1, 1.12, 19), (33, 141, 1.15, 1.05, 16), (71, 141, 1.15, 1.05, 15)])]
    for i in range(4):                                     # un chenal entre deux territoires, sauf au col du Nord (actes 1 et 2)
        autres = np.max([T[j] for j in range(4) if j != i and i + j != 1], axis=0); T[i] = np.minimum(T[i], (T[i] - autres) * .7 - .9)
    g = np.max(T, axis=0); land = g > 0; quoi = np.argmax(np.stack(T), 0)
    ile, n = nd.label(land); land &= np.isin(ile, 1 + np.nonzero(np.bincount(ile.ravel())[1:] > 150 * S * S)[0])     # pas de miettes au large
    out = nd.distance_transform_edt(~land) / S; inn = nd.distance_transform_edt(land) / S
    img = eau(img, ~land & inside, out, inside, (104, 184, 182), (24, 82, 104), big, gran)
    RX, RY = 84, 18.5                                        # la rose des vents, et ses rhumbs qui filent sur toute la mer
    ray = np.hypot(X - RX, Y - RY); img = rhumbs(img, ~land & inside, X, Y, RX, RY, 12.5)
    ros = Image.open(ICI + '/../raw/rose.jpg').convert('RGB').crop((120, 50, 904, 940)); n = int(25 * S); ros = np.asarray(ros.resize((n, int(n * 890 / 784)), Image.LANCZOS)).astype(np.float32) / 255
    y0, x0 = int((H + M - RY) * S - ros.shape[0] * .505), int((RX + M) * S - n * .5); z = img[y0:y0 + ros.shape[0], x0:x0 + n]; disque = (ray < 11.35)[y0:y0 + ros.shape[0], x0:x0 + n, None]
    z[:] = np.where(disque, z * .35 + np.array([250, 240, 212]) * .65, z) * np.clip(ros * 1.02, 0, 1)
    img = wash(img, land * inside * (.12 + .03 * big), (236, 220, 170))
    for i, c in enumerate([(160, 200, 122), (226, 158, 92), (166, 156, 206), (232, 150, 156)]):
        m = (quoi == i) & land & inside; img = wash(img, m * (.42 + .5 * np.exp(-inn / 2.4) + .07 * mid + .03 * gran), c)
    col = nd.distance_transform_edt(quoi != 0) / S; img = ink(img, (quoi == 1) * land * inside * (col < .45) * (np.sin(X * 3.1) > -.35) * .8, (120, 40, 48))
    img = ink(img, inside * line(np.where(land, inn, -out) * S, 3.0) * .95, INK)
    img = ink(img, land * inside * (inn < 1.0) * (np.sin((X + Y) * 9) > .55) * .3, INK)
    img = semis(img, land & inside, inn, quoi, ['herbe', 'dune', 'sapin', 'mont', 'herbe', 'arbre', 'herbe', 'herbe', 'arbre'], [(m['x'], m['y'], 6) for m in f['actes']], 9, 5.6)
    curve, fin = plume(img, H)                              # la route d'Orlan, d'un acte à l'autre
    for a, b in (([36, 24], [30, 70]), ([32, 70], [78, 74]), ([79, 76], [54, 124])):
        curve([a, [(a[0] + b[0]) / 2 + (b[1] - a[1]) * .14, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .14], b], 6, (200, 50, 32), 27)
    masque('mappemonde', land, W, H); save(frame(fin(), S, M, W, H), 'mappemonde.webp', deckle(h, w, 98), 86)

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
    A, B, C = feuilles()
    def acte3(): sylvane(C); sea('brume', (64, 86, 111), (46, 64, 88), (98, 122, 146), 6, 5)   # la mer froide de l'acte 3
    if '--acte3' in sys.argv: acte3(); sys.exit()
    mappemonde(carte_monde())
    if '--monde' in sys.argv: sys.exit()
    royaume(A); karsa(B); acte3(); cloud(); sea()
    sea('sable', (138, 78, 48), (114, 60, 36), (166, 102, 66), 4, 13)   # les dunes qui entourent la carte de l'acte 2
