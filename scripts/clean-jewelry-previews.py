"""Remove obsolete download copy and white matte from Rose Hand Chain renders."""
from pathlib import Path
import re
import shutil

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]

def clean_copy():
    generator = ROOT / 'scripts/sync-github.mjs'
    text = generator.read_text(encoding='utf-8')
    text = re.sub(r"^  const instructions = .*\n", '', text, flags=re.M)
    text = text.replace('<p>${instructions}</p>', '')
    generator.write_text(text, encoding='utf-8')
    count = 0
    for base in ['apps/client/public', 'apps/client/.output/public']:
        for file in (ROOT / base).rglob('*.html'):
            text = file.read_text(encoding='utf-8')
            cleaned = re.sub(r'<p>Для больших моделей скачайте все .*?</p>', '', text)
            if cleaned != text:
                file.write_text(cleaned, encoding='utf-8')
                count += 1
    print(f'Cleaned {count} HTML pages')

def transparent_renders():
    for file in (ROOT / 'assets/jewelry_set').glob('render*.png'):
        image = Image.open(file).convert('RGBA')
        if image.getchannel('A').getextrema() == (255, 255):
            rgb = np.asarray(image, dtype=np.float32)[:, :, :3]
            # Jewelry is gold and lilac; the baked white ground and shadows are neutral.
            chroma = rgb.max(axis=2) - rgb.min(axis=2)
            alpha = np.clip((chroma - 2) / 22, 0, 1)
            # Undo the white matte at antialiased edges, retaining the metal/bead colors.
            foreground = np.clip((rgb - 255 * (1 - alpha[:, :, None])) / np.maximum(alpha[:, :, None], .001), 0, 255)
            rgba = np.dstack((foreground, alpha * 255)).astype('uint8')
            image = Image.fromarray(rgba)
            bounds = image.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
            if bounds:
                x0, y0, x1, y1 = bounds
                padding = 35
                image = image.crop((max(0, x0-padding), max(0, y0-padding), min(image.width, x1+padding), min(image.height, y1+padding)))
            image.save(file)
        for base in ['apps/client/public', 'apps/client/.output/public']:
            destination = ROOT / base / 'jewelry/jewelry_set' / file.name
            if destination.parent.exists():
                shutil.copy2(file, destination)
        print(file.name, image.size, image.getchannel('A').getextrema())

if __name__ == '__main__':
    clean_copy()
    transparent_renders()
