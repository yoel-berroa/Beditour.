#!/usr/bin/env python3
"""Genera supabase/functions/social-cycle/font-atlas.ts (DejaVu Sans, 96 px). Requiere Pillow."""
import base64, gzip, json, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "supabase/functions/social-cycle/font-atlas.ts"
SIZE = 96
CHARS = "0123456789 !\"#$%&'()*+,-./:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~áéíóúüñÁÉÍÓÚÜÑ¿¡–—·’"
data, glyphs = bytearray(), {}
for weight, name in (("regular", "DejaVuSans"), ("bold", "DejaVuSans-Bold")):
    font = ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}.ttf", SIZE)
    glyphs[weight] = {}
    for ch in CHARS:
        l, t, r, b = font.getbbox(ch, anchor="ls")
        w, h = max(0, r - l), max(0, b - t)
        glyphs[weight][ch] = [len(data), w, h, l, t, round(font.getlength(ch), 2)]
        if w and h:
            im = Image.new("L", (w, h))
            ImageDraw.Draw(im).text((-l, -t), ch, font=font, fill=255, anchor="ls")
            data += im.tobytes()
OUT.write_text(
    "// Rasterized DejaVu Sans glyph atlas. See vendor/font-LICENSE.txt. Generado por scripts/social/font_atlas.py.\n"
    f"export const atlasSize={SIZE};\n"
    f'export const atlasData="{base64.b64encode(gzip.compress(bytes(data), 9, mtime=0)).decode()}";\n'
    "export const glyphs=" + json.dumps(glyphs, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(OUT.stat().st_size, "bytes")
