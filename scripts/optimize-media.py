#!/usr/bin/env python3
"""Génère WebP/AVIF responsives (+ICC conservé, ratio intact, aucun recadrage)
et MP4 web + affiches + miniatures. Les originaux de media-originals/ ne sont jamais modifiés."""
import subprocess, json, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT/"media-originals", ROOT/"public/media"
WIDTHS = [480, 800, 1200]
info = {}
for f in sorted((SRC/"photos").iterdir()):
    im = Image.open(f); icc = im.info.get("icc_profile"); im = im.convert("RGB")
    W, H = im.size; slug = f.stem; ws = []
    for w in [x for x in WIDTHS if x < W] + [W if W <= 1500 else 1500]:
        r = im if w == W else im.resize((w, round(H*w/W)), Image.LANCZOS)
        kw = {"icc_profile": icc} if icc else {}
        r.save(OUT/"photos"/f"{slug}-{w}.webp", quality=82, method=6, **kw)
        r.save(OUT/"photos"/f"{slug}-{w}.avif", quality=60, **kw)
        ws.append(w)
    info[slug] = {"width": W, "height": H, "widths": ws}
for f in sorted((SRC/"videos").iterdir()):
    s, o = f.stem, OUT/"videos"
    # -autorotate applique la rotation iPhone ; sortie 1080x1920 portrait, sans recadrage
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(f),"-vf","scale=720:-2","-c:v","libx264","-crf","26",
      "-preset","slow","-pix_fmt","yuv420p","-movflags","+faststart","-c:a","aac","-b:a","96k",str(o/f"{s}.mp4")],check=True)
    subprocess.run(["ffmpeg","-v","error","-y","-ss","2","-i",str(f),"-frames:v","1","-vf","scale=720:-2",str(o/f"{s}-poster.jpg")],check=True)
    subprocess.run(["ffmpeg","-v","error","-y","-ss","2","-i",str(f),"-frames:v","1","-vf","scale=320:-2",str(o/f"{s}-thumb.webp")],check=True)
    p = Image.open(o/f"{s}-poster.jpg"); info[s] = {"width": p.size[0], "height": p.size[1]}
(OUT/"manifest.json").write_text(json.dumps(info, indent=1))
print(json.dumps(info))
