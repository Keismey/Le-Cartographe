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

def kingdom():
    S = 9; M = 7; W, Hh = 100, 220; w = int((W + 2 * M) * S); h = int((Hh + 2 * M) * S)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); X = xx / S - M; Y = Hh + M - yy / S
    R = json.loads(subprocess.check_output(['node', '-e', 'console.log(JSON.stringify(require(process.argv[1]).contrees))', ICI + '/../../src/royaume.js']))
    img = paper(h, w, 5)
    inside = ((X > -.9) & (X < W + .9) & (Y > -.9) & (Y < Hh + .9))
    big = fbm(h, w, 130, 61); mid = fbm(h, w, 40, 71); gran = noise(h, w, 1.4, 81)
    # terre : bande sinueuse, mer à l'est puis au sud-ouest
    east = 90 + 7 * np.sin(Y / 17) + big * 3 + mid * 2.2 - 34 * np.exp(-((Y - 146) / 17) ** 2)
    west = 4 + 6 * np.sin(Y / 23 + 1) + big * 2.4 + mid * 1.6 + 9 * np.exp(-((Y - 52) / 13) ** 2)
    f = np.minimum(east - X, X - west); f = np.minimum(f, Y - 4 - mid * 1.2)
    for ix, iy, ir in ((86, 146, 9), (73, 138, 5), (92, 131, 4.5), (78, 157, 5.5), (95, 158, 4)):
        f = np.maximum(f, ir - np.hypot(X - ix, (Y - iy) * 1.15) + mid * 1.1)
    land = f > 0
    out = nd.distance_transform_edt(~land) / S; inn = nd.distance_transform_edt(land) / S
    sea = ~land & inside
    img = wash(img, sea * (.62 + .3 * np.exp(-out / 1.5) + .06 * big + .03 * gran), (104, 184, 182))
    for k in range(1, 6):
        img = ink(img, sea * line((out - k * .85 - .03 * k * k) * S, 1.5) * (.55 - .09 * k), (24, 82, 104))
    # contrées : cellules à bord bruité ; couleur la plus forte le long des frontières (coloris à l'ancienne)
    D = np.stack([np.hypot(X + mid * 1.6 - r['x'], (Y + big * 1.5 - r['y'])) for r in R]); cell = D.argmin(0)
    PAL = [(240, 196, 92), (150, 200, 130), (238, 150, 146), (170, 160, 214), (130, 196, 186), (244, 176, 112), (150, 190, 226), (226, 160, 190), (206, 204, 130), (240, 176, 140)]
    img = wash(img, land * inside * (.10 + .03 * big), (236, 220, 170))
    for i, r in enumerate(R):
        m = (cell == i) & land & inside
        d = nd.distance_transform_edt(m) / S
        img = wash(img, m * (.34 + .62 * np.exp(-d / 2.0) + .05 * mid + .03 * gran), PAL[i % len(PAL)])
        edge = m & (d < .28) & (inn > .6)
        img = ink(img, edge * ((np.sin(X * 3.1) * np.sin(Y * 3.1)) > -.35) * .75, (120, 40, 48))
    img = ink(img, inside * line(np.where(land, inn, -out) * S, 3.0) * .95, INK)
    # hachures côté ombre du rivage
    img = ink(img, land * inside * (inn < 1.0) * (np.sin((X + Y) * 9) > .55) * .3, INK)
    # rivières
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); P = lambda x, y: ((x + M) * S, (Hh + M - y) * S)
    def curve(p, wd, col, dash=None):
        q = np.array(p, float); t = np.linspace(0, len(q) - 1, 160)
        from scipy.interpolate import CubicSpline
        c = CubicSpline(range(len(q)), q)(t); pts = [P(*a) for a in c]
        if dash:
            L = 0; on = True
            for a, b in zip(pts, pts[1:]):
                s = np.hypot(b[0] - a[0], b[1] - a[1]);
                if (L % dash) < dash * .55: d.line([a, b], fill=col, width=wd)
                L += s
        else:
            for a, b in zip(pts, pts[1:]): d.line([a, b], fill=col, width=wd); d.ellipse([b[0] - wd / 2, b[1] - wd / 2, b[0] + wd / 2, b[1] + wd / 2], fill=col)
    for rv in ([[12, 34], [28, 27], [42, 16], [50, 2]], [[52, 66], [58, 50], [58, 38], [74, 24], [92, 20]]):
        curve(rv, 13, INK); curve(rv, 9, (120, 190, 200))
    for a, b in zip(R, R[1:]):
        mx, my = (a['x'] + b['x']) / 2 + (b['y'] - a['y']) * .16, (a['y'] + b['y']) / 2 - (b['x'] - a['x']) * .16
        curve([[a['x'], a['y'] - 3], [mx, my], [b['x'], b['y'] - 3]], 6, (200, 50, 32), 27)
    img = np.asarray(im).astype(np.float32)
    img = frame(img, S, M, W, Hh)
    save(img, 'royaume.webp', deckle(h, w, 78), 86)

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

def sea():
    n = 512; im = Image.new('RGB', (n, n), (33, 128, 120));
    im = im.resize((n * 2, n * 2)); d = ImageDraw.Draw(im); r = np.random.RandomState(2)
    for j in range(16):
        for i in range(5):
            x0 = (i + (j % 2) * .5) * n * 2 / 5 + r.randint(-14, 14); y0 = j * 64 + 32 + r.randint(-6, 6); L = r.randint(70, 130)
            pts = [(x0 + t, y0 + 7 * np.sin(t / 11)) for t in range(0, L, 2)]
            for ox in (0, -n * 2):
                d.line([(p[0] + ox, p[1]) for p in pts], fill=(20, 100, 96) if (i + j) % 3 else (66, 156, 144), width=4, joint='curve')
    im.resize((n, n), Image.LANCZOS).save(OUT + 'mer.webp', quality=90)

if __name__ == '__main__':
    kingdom(); cloud(); sea()
