"""L'image d'accueil (assets/raw/accueil.jpg, 756 × 1344) préparée pour src/accueil.js.
     python3 assets/relief/accueil.py [--voir]
   accueil.webp        le tableau agrandi, sans les ailes du moulin
   accueil_ailes.webp  les ailes seules, à faire tourner
   accueil_eau.webp    R : eau ; G, B : sens du courant (128 = immobile)
   accueil_vie.webp    R : ciel ; G : ce que le vent agite ; B : parchemin"""
import os, sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw, ImageFilter
ICI = os.path.dirname(os.path.abspath(__file__)); W, H = 756, 1344
src = Image.open(ICI + '/../raw/accueil.jpg').convert('RGB').resize((W, H)); A = np.asarray(src).astype(np.float32)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); R, V, B = A[..., 0], A[..., 1], A[..., 2]; L = A.mean(2)
def zone(pts): m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m) > 0
def flou(a, s): return nd.gaussian_filter(a.astype(np.float32), s)

# moulin : deux bandes en croix autour du moyeu
MX, MY = 394.1, 627.3
d1, d2 = (X - MX + Y - MY) / 2 ** .5, (X - MX - Y + MY) / 2 ** .5
def bande(m, l, r): return ((np.abs(d1) < l) & (np.abs(d2) < r)) | ((np.abs(d2) < l) & (np.abs(d1) < r))
trou = bande(0, 36, 7.4)
def im(pts): return [(360 + x / 7.78, 590 + y / 7.78) for x, y in pts]
TOIT = im([(158, 312), (164, 284), (186, 262), (214, 246), (226, 214), (262, 182), (298, 214), (310, 246), (334, 262), (348, 284), (353, 312), (262, 322)]); TOUR = im([(192, 312), (338, 312), (360, 480), (160, 480)])
net = A.copy(); k = (~trou & ~zone(TOIT) & ~zone(TOUR) & (L > 112)).astype(np.float32); perdu = trou | (zone(TOIT))
for s, mini in ((1.5, .3), (2.2, .3), (3.5, .3), (5, .2), (6, .08), (9, .01)):                               # le paysage se referme de proche en proche
    p = flou(k, s); q = np.stack([flou(net[..., c] * k, s) for c in range(3)], -1) / np.maximum(p, 1e-4)[..., None]
    f = perdu & (k < .5) & (p > mini); net[f] = q[f]; k[f] = 1
# puis le toit et le haut de la tour, repeints
Z = 8; bx = (350, 585, 440, 665); P = Image.fromarray(net.clip(0, 255).astype(np.uint8)).crop(bx).resize((90 * Z, 80 * Z), Image.BICUBIC); d = ImageDraw.Draw(P); c = lambda pts: [((x - bx[0]) * Z, (y - bx[1]) * Z) for x, y in pts]; ENC = (70, 42, 32)
d.polygon(c(TOUR), fill=(214, 190, 150)); d.polygon(c(im([(290, 312), (338, 312), (360, 480), (312, 480)])), fill=(196, 168, 130)); d.line(c(TOUR[3:] + TOUR[:1]), fill=ENC, width=7); d.line(c(TOUR[1:3]), fill=ENC, width=7)
d.polygon(c(TOIT), fill=(184, 92, 76)); d.polygon(c(im([(262, 184), (298, 214), (310, 246), (334, 262), (348, 284), (353, 312), (270, 320), (286, 250)])), fill=(160, 74, 62)); d.line(c(TOIT + TOIT[:2]), fill=ENC, width=8, joint='curve')
P = np.asarray(P.resize((90, 80), Image.LANCZOS)).astype(np.float32); m = np.zeros((H, W), bool); m[bx[1]:bx[3], bx[0]:bx[2]] = True; g = net.copy(); g[m] = P.reshape(-1, 3)
k = flou(zone(TOIT) | (trou & zone(TOUR)), .7)[..., None]; net = net * (1 - k) + g * k; net += (trou * np.random.default_rng(2).normal(size=(H, W)) * 2.5)[..., None]
# les ailes, redessinées net : bras de bois et toile à claire-voie
Z = 12; P = Image.new('RGBA', (74 * Z, 74 * Z)); d = ImageDraw.Draw(P); c = 37 * Z
d.rectangle((c - 9, c - 32 * Z, c + 9, c + 32 * Z), fill=ENC); q = lambda x0, y0, x1, y1: (c + x0 * Z, c + y0 * Z, c + x1 * Z, c + y1 * Z)
d.rounded_rectangle(q(-3.9, -32.4, 3.9, -8), 6, fill=(240, 224, 190), outline=ENC, width=11); d.line((c, c - 32 * Z, c, c), fill=ENC, width=9)
for y in np.arange(-29, -9, 3.1): d.line(q(-3.5, y, 3.5, y), fill=(122, 88, 66), width=6)
P.paste(Image.new('RGBA', (74 * Z, 37 * Z)), (0, 37 * Z)); une = P; P = Image.new('RGBA', une.size)
for n in range(4): P.alpha_composite(une.rotate(45 + 90 * n))
d = ImageDraw.Draw(P); d.ellipse(q(-2.2, -2.2, 2.2, 2.2), fill=(150, 74, 60), outline=ENC, width=9); P.resize((222, 222), Image.LANCZOS).save(ICI + '/accueil_ailes.webp', quality=90)
g = Image.fromarray(net.clip(0, 255).astype(np.uint8)).resize((1134, 2016), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2)); g.save(ICI + '/accueil.webp', quality=82, method=6)

# eau
fil = np.array([(265, 556), (300, 560), (318, 572), (283, 590), (300, 603), (350, 617), (430, 630), (475, 655), (500, 680), (480, 692), (450, 710), (400, 738), (340, 765), (300, 790), (285, 805), (300, 838), (330, 855), (400, 868), (455, 885), (478, 905), (445, 930), (420, 950), (380, 968), (330, 985), (285, 1022)], np.float32)
t = np.linspace(0, len(fil) - 1, 400); fx, fy = np.interp(t, range(len(fil)), fil[:, 0]), np.interp(t, range(len(fil)), fil[:, 1])
ray = np.interp(fy, [556, 600, 660, 720, 790, 860, 960, 1022], [13, 15, 30, 42, 52, 45, 62, 66]); D = np.full((H, W), 1e9, np.float32); I = np.zeros((H, W), int)
for n in range(400):
    d = np.hypot(X - fx[n], Y - fy[n]); m = d < np.minimum(D, ray[n]); D[m] = d[m]; I[m] = n
bleu = (B - R > -16) & (L > 75); bleu = np.where(Y > 800, (B - R > -42) & (L > 120), bleu)
riv = (D < 1e8) & bleu; riv &= ~zone([(405, 672), (440, 668), (470, 672), (540, 690), (540, 712), (505, 712), (480, 700), (440, 702), (415, 690)])
riv &= ~((Y > 912) & (Y < 942) & (X > 405) & (X < 490) & (L < 205) & (B - R < -35))
mer = zone([(0, 457), (165, 457), (205, 470), (283, 472), (272, 492), (215, 500), (150, 520), (130, 530), (225, 552), (210, 575), (130, 592), (60, 566), (0, 572)]) & (B - R > -14) & (L > 95)
riv = nd.binary_opening(nd.binary_closing(riv, iterations=2), iterations=2); mer = nd.binary_opening(nd.binary_closing(mer, iterations=2), iterations=2)
eau = flou(nd.binary_erosion(riv | mer, iterations=1), 1.6)
gx, gy = np.gradient(nd.gaussian_filter1d(fx, 6)), np.gradient(nd.gaussian_filter1d(fy, 6)); n = np.hypot(gx, gy); gx /= n; gy /= n
vx, vy = np.where(D < 1e8, gx[I], .0), np.where(D < 1e8, gy[I], 0); vx[mer] = .22; vy[mer] = .05; vx, vy = flou(vx, 4), flou(vy, 4)

# ciel : chaque colonne descend jusqu'au premier trait
ciel = np.zeros((H, W), bool); fond = flou(L, 6)
for x in range(W):
    dr = (480 <= x < 501 and 397) or (509 <= x < 525 and 424) or 370     # sous les drapeaux, encore du ciel
    c = np.nonzero((L[:470, x] < fond[:470, x] - 26) & (np.arange(470) > dr) | (np.arange(470) > 456))[0]; ciel[:max(0, (c[0] if len(c) else 456) - 1), x] = True
ciel = flou(ciel & (L > 150), .9)
# vent : feuillages (verts sombres), drapeaux, plume
feu = nd.binary_opening((V > R - 2) & (V - B > 18) & (L < 118) & (Y > 540) & (Y < 800), iterations=1); vent = flou(nd.binary_dilation(feu, iterations=2), 3) * .8
vent = np.maximum(vent, flou(zone([(480, 383), (500, 383), (500, 395), (480, 395)]) | zone([(509, 411), (524, 411), (524, 422), (509, 422)]), 1.2) * np.clip((X - np.where(Y < 400, 482, 510)) / 6, 0, 1))
pl = zone([(38, 735), (70, 740), (105, 790), (132, 850), (134, 915), (116, 912), (70, 850), (40, 780)]); vent = np.maximum(vent, flou(pl, 3) * np.clip((915 - Y) / 170, 0, 1) * .9)
bord = np.interp(X, [0, 125, 170, 260, 340, 540, 590, 640, 756], [800, 800, 790, 797, 797, 793, 790, 800, 800]); parch = flou(Y > bord, 1.5)
def sort(a, nom): Image.fromarray((np.dstack(a).clip(0, 1) * 255).round().astype(np.uint8)).resize((W // 2, H // 2), Image.BILINEAR).save(ICI + '/' + nom, lossless=True, method=6)
sort([eau, vx * .5 + .502, vy * .5 + .502], 'accueil_eau.webp'); sort([ciel, vent, parch], 'accueil_vie.webp')
if '--voir' in sys.argv:
    v = net * .55; v[..., 2] += eau * 110; v[..., 0] += ciel * 90; v[..., 1] += vent * 110; Image.fromarray(v.clip(0, 255).astype(np.uint8)).save('/tmp/accueil-masques.png'); g.crop((520, 860, 670, 1010)).resize((750, 750), 3).save('/tmp/accueil-moulin.png')
for f in sorted(os.listdir(ICI)):
    if f.startswith('accueil') and f.endswith('webp'): print(f, os.path.getsize(ICI + '/' + f) // 1024, 'Ko')
