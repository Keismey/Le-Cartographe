"""Image de « La carte du roi » (témoin de la contrée 8) : un parchemin du royaume, scellé et couronné.
   Ajoute portraits.carte_roi à src/assets.js. À lancer depuis la racine du dépôt."""
import base64, io, json, re
from PIL import Image, ImageDraw
ENCRE, PAPIER, OR = (42, 40, 78, 255), (251, 244, 228, 255), (240, 184, 58, 255)
S = 1024
roy = Image.open('img/monde-royaume.webp').convert('RGBA')
L, H = roy.size
pays = roy.crop((int(L * .1), int(H * .56), int(L * .9), int(H * .9))).resize((720, 640), Image.LANCZOS)
f = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(f)
d.rounded_rectangle((90, 210, 934, 974), 26, fill=ENCRE); d.rounded_rectangle((110, 230, 914, 954), 14, fill=PAPIER)
f.paste(pays, (152, 272)); d.rectangle((146, 266, 878, 918), outline=ENCRE, width=14)
f = f.rotate(5, Image.BICUBIC, center=(512, 600)); d = ImageDraw.Draw(f)
c = [(300, 300), (262, 70), (400, 178), (512, 24), (624, 178), (762, 70), (724, 300)]
d.polygon(c, fill=OR); d.line(c + [c[0], c[1]], fill=ENCRE, width=22, joint='curve'); d.line((306, 244, 718, 244), fill=ENCRE, width=14)
for x, y in ((262, 70), (512, 34), (762, 70)): d.ellipse((x - 34, y - 34, x + 34, y + 34), fill=(196, 52, 34, 255), outline=ENCRE, width=14)
sceau = Image.open('img/ui-sceau_rubans.webp').convert('RGBA').resize((304, 360), Image.LANCZOS); f.alpha_composite(sceau, (690, 650))
f = f.resize((256, 256), Image.LANCZOS); b = io.BytesIO(); f.save(b, 'WEBP', quality=88)
t = open('src/assets.js').read(); i = t.index('window.ASSETS = ') + 16; A, n = json.JSONDecoder().raw_decode(t[i:])
A['portraits']['carte_roi'] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
open('src/assets.js', 'w').write(t[:i] + json.dumps(A, ensure_ascii=False, separators=(',', ':')) + t[i + n:])
print('carte_roi', len(b.getvalue()), 'octets')
