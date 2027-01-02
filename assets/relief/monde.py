"""Découpe de quoi peupler la carte du monde dans les planches de assets/raw : navire, dragon, baleine, mouettes, ruban des
   noms, pics enneigés… et prépare la couronne de laiton du cadenas (dessiné ensuite par cadenas.js).
     python3 assets/relief/monde.py && node assets/relief/cadenas.js"""
import os, sys
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(ICI, '..'))
import decoupe

def sort(im, nom, cote, q=86):
    im = im.crop(decoupe.bbox_alpha(im, 30)); k = cote / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(os.path.join(ICI, nom + ('' if '.' in nom else '.webp')), quality=q, method=6); print(nom, im.size)

def planche(f): return Image.open(decoupe.RAW + f).convert('RGB')
if __name__ == '__main__':
    for f, noms in (('decor-marine.jpg', ['navire', 'dragon', 'baleine', 'barque', 'mouettes', 'vagues']), ('decor-montagnes.jpg', ['pic1', 'pic2', 'pic3', None, None, None])):
        for nom, c in zip(noms, decoupe.cells(planche(f), 3, 2)):
            if nom: sort(decoupe.remove_bg(c, trous=True, propre=True), nom, 220)
    o = planche('ui-ornements.jpg')
    sort(decoupe.remove_bg(o.crop((440, 190, 1240, 402)), propre=True), 'ruban', 460)
    sort(decoupe.remove_bg(o.crop((440, 440, 830, 830)), trous=True, propre=True), '../out/couronne.png', 360)
