"""Portraits de la Khatoun de Karsa, cheffe de l'acte 2 : khatoun, khatoun_severe, khatoun_ravie.
   Montage à partir de assets/raw/portraits-3.jpg (capuche reteinte, fourrure, diadème et voile dessinés ici).
   À lancer depuis la racine du dépôt : python3 assets/khatoun.py   (numpy, scipy, Pillow)"""
import base64, io, json, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage as nd
K = 3; S = 512 * K
ENCRE = (62, 34, 26, 255)

def courbe(p, n=40):
    """Catmull-Rom passant par les points p"""
    q = [p[0]] + list(p) + [p[-1]]; out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = (np.array(v, float) for v in q[i - 1:i + 3])
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [tuple(p[-1])]
E = lambda pts: [(x * K, y * K) for x, y in pts]

def base():
    im = ImageOps.mirror(Image.open('assets/raw/portraits-3.jpg').convert('RGB').crop((0, 0, 512, 512))).resize((S, S), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32); mn, mx = a.min(2), a.max(2)
    lab, _ = nd.label((mn >= 232) & (mx - mn <= 20)); fond = lab == lab[2, 2]
    al = 1 - nd.gaussian_filter(nd.binary_dilation(fond, iterations=3).astype(np.float32), 1.6)
    yy, xx = np.mgrid[0:S, 0:S] / K
    # la corneille s'en va
    bord = np.interp(yy, [0, 185, 240, 330, 352, 372, 384, 512], [0, 120, 136, 127, 133, 143, 153, 153])
    epaule = Image.new('L', (S, S)); ImageDraw.Draw(epaule).polygon(E(courbe([(153, 380), (118, 393), (90, 418), (70, 452)]) + [(70, 512), (200, 512), (200, 380)]), fill=255)
    epaule = np.asarray(epaule) > 0; corneille = (xx < bord) & ~(epaule & (yy > 380))
    al[corneille & (yy > 150)] = 0
    gris = a.mean(2) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    pattes = (xx < 156) & (yy > 375) & (yy < 424) & epaule; gris[pattes] = .46 + .05 * nd.gaussian_filter(np.random.RandomState(3).standard_normal((S, S)), 14)[pattes] * 30
    visage = Image.new('L', (S, S)); ImageDraw.Draw(visage).polygon(E([(150, 190), (165, 150), (198, 125), (250, 155), (285, 200), (300, 260), (285, 360), (214, 425), (200, 400), (150, 300)]), fill=255); visage = np.asarray(visage) > 0
    peau = (r - b > 14) & (r > 150) & visage & (g - b > 6)
    tissu = ~visage | pattes
    rampe = lambda x, c: np.stack([np.interp(x, [0, .2, .45, .62, .9], [q[i] for q in c]) for i in range(3)], 2)
    a = np.where(tissu[..., None], rampe(gris, [(40, 18, 16), (74, 24, 24), (164, 48, 38), (200, 82, 56), (240, 178, 140)]), a)
    a = np.where((nd.gaussian_filter(peau.astype(np.float32), 2)[..., None] > .5), a * np.array([.93, .80, .68]), a)
    return Image.fromarray(np.dstack([np.clip(a, 0, 255), np.clip(al, 0, 1) * 255]).astype(np.uint8))

def portrait(humeur):
    f = base(); d = ImageDraw.Draw(f); rnd = random.Random(5)
    trait = lambda p, w, c=ENCRE: d.line(E(p), fill=c, width=round(w * K), joint='curve')
    trait(courbe([(153, 380), (118, 393), (90, 418), (70, 452)]), 3.4)
    for p in ([(126, 408), (116, 430), (112, 452)], [(140, 412), (134, 436), (133, 458)]): trait(courbe(p), 1.6)
    # voile : couvre le nez, la bouche et le cou
    haut = courbe([(158, 240), (176, 239), (196, 231), (222, 240), (258, 243), (297, 238)])
    v = Image.new('L', (S, S)); ImageDraw.Draw(v).polygon(E(haut + courbe([(297, 238), (306, 290), (298, 345), (262, 385), (216, 424), (186, 392), (166, 340), (158, 240)])), fill=255)
    yy, xx = np.mgrid[0:S, 0:S] / K; bruit = nd.gaussian_filter(np.random.RandomState(8).standard_normal((S, S)), 26) * 46
    pli = np.exp(-((xx - 205 - (yy - 240) * .05) / 20) ** 2) * .5 - .55 * np.exp(-((xx - 285 + (yy - 250) * .3) / 26) ** 2) - .25 * np.exp(-((xx - 168 - (yy - 250) * .2) / 10) ** 2) - (yy - 240) / 600
    ton = np.clip(.62 + pli * .5 + bruit * .09, 0, 1)[..., None]
    c = np.array([38, 92, 104]) * (1 - ton) + np.array([150, 208, 200]) * ton
    f.paste(Image.fromarray(c.astype(np.uint8)), (0, 0), v); d = ImageDraw.Draw(f)
    for p in ([(196, 236), (186, 290), (196, 350), (212, 410)], [(222, 244), (226, 300), (218, 360), (216, 412)], [(262, 248), (262, 300), (240, 356), (220, 408)], [(289, 246), (290, 300), (268, 352), (226, 402)], [(168, 246), (172, 300), (190, 372)]): trait(courbe(p), 1.5, (30, 62, 74, 255))
    trait(courbe([(297, 238), (306, 290), (298, 345), (262, 385), (216, 424), (186, 392), (166, 340), (158, 240)]), 2.6)
    trait(haut, 9); trait(haut, 5.4, (226, 168, 58, 255))
    for i in range(9, len(haut) - 6, 14):
        x, y = haut[i]; d.ellipse(E([(x - 4.6, y + 4), (x + 4.6, y + 13.2)])[0] + E([(x - 4.6, y + 4), (x + 4.6, y + 13.2)])[1], fill=(236, 184, 74, 255), outline=ENCRE, width=round(1.5 * K))
    # diadème
    arc = courbe([(160, 172), (176, 160), (198, 156), (226, 160), (254, 172), (277, 192)])
    trait(arc, 19); trait(arc, 15, (226, 168, 58, 255)); trait([(x, y - 4) for x, y in arc], 2.4, (250, 214, 128, 255)); trait([(x, y + 5) for x, y in arc], 1.2, (150, 92, 30, 255))
    for i, t in enumerate((.1, .29, .47, .66, .86)):
        x, y = arc[int(t * (len(arc) - 1))]; q = 7.6 if i == 2 else 5.2
        d.ellipse((*E([(x - q, y - q)])[0], *E([(x + q, y + q)])[0]), fill=(196, 48, 38, 255) if i == 2 else (58, 160, 160, 255), outline=ENCRE, width=round(1.8 * K)); d.ellipse((*E([(x - q * .5, y - q * .6)])[0], *E([(x, y - q * .1)])[0]), fill=(255, 240, 220, 255))
    x, y = arc[int(.47 * (len(arc) - 1))]; trait([(x, y + 8), (x, y + 15)], 1.8); p = [(x, y + 13), (x + 4.5, y + 21), (x, y + 29), (x - 4.5, y + 21)]; d.polygon(E(p), fill=(58, 160, 160, 255)); trait(p + [p[0], p[1]], 1.7)
    # fourrure au bord de la capuche
    bord = courbe([(190, 420), (160, 386), (143, 345), (146, 280), (145, 210), (150, 158), (172, 130), (200, 124), (238, 138), (272, 168), (296, 214), (314, 268), (326, 322), (308, 364), (268, 396), (228, 428)], 60); L = [bord[0]]
    for q in bord:
        if math.dist(q, L[-1]) > 7.4: L.append(q)
    B = [(x + rnd.uniform(-1.6, 1.6), y + rnd.uniform(-1.6, 1.6), rnd.uniform(11, 13.6)) for x, y in L]
    rond = lambda x, y, q, c: d.ellipse((*E([(x - q, y - q)])[0], *E([(x + q, y + q)])[0]), fill=c)
    for x, y, q in B: rond(x, y, q + 2.4, ENCRE)
    for x, y, q in B: rond(x, y, q, (214, 190, 152, 255))
    for x, y, q in B: rond(x - 2, y - 2.4, q * .74, (244, 230, 202, 255))
    for x, y, q in B:
        for _ in range(3):
            g = rnd.uniform(0, 6.3); m = rnd.uniform(2, 9); u, w = x + math.cos(g) * m, y + math.sin(g) * m; trait([(u, w), (u + rnd.uniform(1, 4), w + rnd.uniform(2, 5))], 1, (136, 100, 66, 255))
    # humeur : les sourcils et les paupières
    if humeur == 'severe':
        d.line(E([(160, 192), (190, 207)]), fill=ENCRE, width=round(6 * K)); d.line(E([(216, 208), (246, 194), (274, 191)]), fill=ENCRE, width=round(6 * K), joint='curve')
        trait([(199, 200), (202, 212)], 1.6); trait([(207, 200), (205, 212)], 1.6)
    if humeur == 'ravie':
        for p in ([(164, 229), (180, 235), (194, 229)], [(228, 229), (250, 235), (270, 226)]): trait(courbe(p), 2.6)
        for p in ([(276, 222), (284, 226)], [(276, 216), (285, 216)]): trait(p, 1.4)
    return f

t = open('src/assets.js').read(); i = t.index('window.ASSETS = ') + 16; A, n = json.JSONDecoder().raw_decode(t[i:])
for nom, h in (('khatoun', ''), ('khatoun_severe', 'severe'), ('khatoun_ravie', 'ravie')):
    f = portrait(h); bb = f.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox(); w, ht = bb[2] - bb[0], bb[3] - bb[1]; s = max(w, ht)
    c = Image.new('RGBA', (s, s)); c.paste(f.crop(bb), ((s - w) // 2, 0)); c = c.resize((256, 256), Image.LANCZOS)
    b = io.BytesIO(); c.save(b, 'WEBP', quality=88, method=6); A['portraits'][nom] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(); print(nom, len(b.getvalue()), 'octets')
open('src/assets.js', 'w').write(t[:i] + json.dumps(A, ensure_ascii=False, separators=(',', ':')) + t[i + n:])
