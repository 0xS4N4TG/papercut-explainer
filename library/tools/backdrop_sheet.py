#!/usr/bin/env python3
# Contact sheet of every library backdrop, in backdrops.json order: name, floorY and mood under each, red ticks on the floor line.
#   in : papercut/public/bg/backdrops/backdrops.json + <name>.jpg
#   out: papercut/public/bg/backdrops/_sheet.jpg, and docs/img/backdrops.jpg when the repo's docs/img/ is next to the library
# usage: python3 library/tools/backdrop_sheet.py   (after adding a backdrop; needs Pillow)
import json, os, shutil
from PIL import Image, ImageDraw, ImageFont

LIB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BD = f"{LIB}/papercut/public/bg/backdrops"
COLS, W, GAP, LABEL = 8, 250, 8, 57
H = round(W * 1920 / 1080)

def font(size):
    for p in ("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
              "/System/Library/Fonts/Helvetica.ttc", "C:/Windows/Fonts/arial.ttf"):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

sets = json.load(open(f"{BD}/backdrops.json"))
rows = -(-len(sets) // COLS)
sheet = Image.new("RGB", (GAP + COLS * (W + GAP), GAP + rows * (H + LABEL)), "#16171d")
d, f1, f2 = ImageDraw.Draw(sheet), font(15), font(14)
for i, s in enumerate(sets):
    x, y = GAP + (i % COLS) * (W + GAP), GAP + (i // COLS) * (H + LABEL)
    sheet.paste(Image.open(f"{BD}/{s['name']}.jpg").convert("RGB").resize((W, H), Image.LANCZOS), (x, y))
    fy = y + round(s["floorY"] * H / 1920)
    d.line([(x, fy), (x + 10, fy)], fill="#e5484d", width=2); d.line([(x + W - 10, fy), (x + W, fy)], fill="#e5484d", width=2)
    d.text((x, y + H + 4), s["name"], fill="#f2f2f2", font=f1)
    d.text((x, y + H + 23), f"floorY {s['floorY']} · {s['mood']}", fill="#9a9ba6", font=f2)
sheet.save(f"{BD}/_sheet.jpg", quality=88)
docs = f"{os.path.dirname(LIB)}/docs/img"
if os.path.isdir(docs): shutil.copyfile(f"{BD}/_sheet.jpg", f"{docs}/backdrops.jpg")
print(f"{len(sets)} backdrops -> {BD}/_sheet.jpg")
