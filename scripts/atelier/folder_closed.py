# Miniatura della cartella chiusa con il fiocco (solo per galleria e tessere: nell'invito il nastro è disegnato dal vivo).
# Uso: python scripts/atelier/folder_closed.py <cartella assets-sorgente>
import os, sys
from PIL import Image
src = os.path.join(sys.argv[1], 'envelope', 'ribbon-folder', 'closed.webp')
out = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'web', 'assets', 'atelier', 'envelopes', 'folder-closed.webp')
im = Image.open(src).convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((600, 600), Image.LANCZOS)
im.save(out, 'WEBP', quality=82, method=6); print(os.path.normpath(out), im.size)
