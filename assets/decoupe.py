"""Outils de découpe communs à process.py et actes.py : retire le fond blanc d'une planche Gemini et isole chaque image."""
import base64, io, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ICI = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(ICI, 'raw', '')
OUT = os.path.join(ICI, 'out', '')

def b64(im, q=84, fmt='WEBP'):
    buf = io.BytesIO(); im.save(buf, fmt, quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

def remove_bg(im, fill_holes=False, trous=False, propre=False):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    mn = a.min(axis=2); mx = a.max(axis=2)
    near = (mn >= 236) & ((mx - mn) <= 18)
    lab, n = ndi.label(near)
    border = set(np.unique(np.concatenate([lab[0, :], lab[-1, :], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border)) if border else np.zeros_like(near)
    if fill_holes: bg = near  # intérieurs vides (étoile creuse)
    if trous:                          # blanc pur enfermé par le dessin (entre des branches, sous un toit) : c'est du fond
        for i in range(1, n + 1):
            z = lab == i
            if z.sum() >= 30 and mn[z].mean() >= 249: bg |= z
    if propre:                         # miettes de l'image voisine, restées au bord de la case
        l2, n2 = ndi.label(~bg); t2 = ndi.sum(np.ones_like(l2), l2, range(1, n2 + 1))
        bord = set(np.unique(np.concatenate([l2[0, :], l2[-1, :], l2[:, 0], l2[:, -1]]))) - {0}
        for i in bord:
            if t2[i - 1] < 600: bg |= l2 == i
    ring = ndi.binary_dilation(bg, iterations=3)
    t = np.clip((mn - 218.0) / (247.0 - 218.0), 0, 1)
    t = t * t * (3 - 2 * t)
    alpha = np.where(bg, 0.0, np.where(ring, 1.0 - t, 1.0))
    alpha = np.where(bg, 0.0, alpha)
    # décontamination : retire le blanc mélangé sur les bords semi-transparents
    af = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.clip((a - 255.0 * (1 - af)) / af, 0, 255)
    rgb = np.where(alpha[..., None] > 0.98, a, rgb)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')

def bbox_alpha(im, thr=18):
    al = np.asarray(im)[..., 3]
    ys, xs = np.where(al > thr)
    return (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)

def cells(im, cols, rows):
    W, H = im.size
    for r in range(rows):
        for c in range(cols):
            yield im.crop((c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows))

def sprites(path, names, cols, rows, maxdim, holes=(), trous=()):
    sheet = Image.open(path).convert('RGB')
    res = {}; crops = []
    for i, cell in enumerate(cells(sheet, cols, rows)):
        rgba = remove_bg(cell, fill_holes=(names[i] in holes), trous=(names[i] in trous))
        bb = bbox_alpha(rgba); crops.append(rgba.crop(bb))
    big = max(max(c.size) for c in crops); k = maxdim / big
    for name, c in zip(names, crops):
        w, h = max(1, round(c.size[0] * k)), max(1, round(c.size[1] * k))
        im = c.resize((w, h), Image.LANCZOS)
        res[name] = {'src': b64(im, 86), 'w': w, 'h': h}
        im.save(OUT + name + '.png')
    return res

def portraits(path, names, size, propre=False):
    sheet = Image.open(path).convert('RGB'); res = {}
    for name, cell in zip(names, cells(sheet, 2, 2)):
        rgba = remove_bg(cell, propre=propre); bb = bbox_alpha(rgba, 30)
        w, h = bb[2] - bb[0], bb[3] - bb[1]; s = max(w, h)
        cxm, cym = (bb[0] + bb[2]) // 2, bb[1] + s // 2   # on garde le haut de la tête, centré
        sq = Image.new('RGBA', (s, s), (0, 0, 0, 0))
        sq.paste(rgba.crop(bb), ((s - w) // 2, 0))
        im = sq.resize((size, size), Image.LANCZOS)
        res[name] = b64(im, 86); im.save(OUT + name + '.png')
    return res
