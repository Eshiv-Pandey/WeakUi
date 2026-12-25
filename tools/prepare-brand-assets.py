"""Derive transparent brand assets from the supplied character artwork."""
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw, PngImagePlugin

root = Path(__file__).resolve().parents[1]
source = Image.open(root / 'public/weakui-logo.png').convert('RGBA')
pixels = source.load()
width, height = source.size
queue = deque([(x, 0) for x in range(width)] + [(x, height - 1) for x in range(width)] + [(0, y) for y in range(height)] + [(width - 1, y) for y in range(height)])
visited = set()
while queue:
    x, y = queue.popleft()
    if (x, y) in visited or not (0 <= x < width and 0 <= y < height):
        continue
    visited.add((x, y))
    r, g, b, a = pixels[x, y]
    if max(r, g, b) > 38:
        continue
    pixels[x, y] = (r, g, b, 0)
    queue.extend(((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)))

metadata = PngImagePlugin.PngInfo()
metadata.add_text('provenance', 'Derived from the existing user supplied WeakUi character at public/weakui-logo.png. Connected exterior black matte removed; internal outlines preserved.')
character = source.crop(source.getbbox())
character.save(root / 'public/weakui-character.png', pnginfo=metadata)

# A close portrait retains the eyes and tongue at browser-tab sizes.
portrait = source.crop((40, 25, 208, 189))
mask = Image.new('L', portrait.size, 0)
ImageDraw.Draw(mask).ellipse((1, 0, 158, 164), fill=255)
alpha = portrait.getchannel('A')
from PIL import ImageChops
portrait.putalpha(ImageChops.multiply(alpha, mask))
portrait.thumbnail((62, 62), Image.Resampling.LANCZOS)
favicon = Image.new('RGBA', (64, 64))
favicon.alpha_composite(portrait, ((64 - portrait.width) // 2, (64 - portrait.height) // 2))
favicon.save(root / 'src/app/icon.png', pnginfo=metadata)
print('Created transparent character and 64px portrait favicon.')
