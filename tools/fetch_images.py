#!/usr/bin/env python3
"""Prenese slike kartic z neta v images/cards/<id>.jpg (zmanjšane) in popravi data/cards.js.

Uporaba:  python3 tools/fetch_images.py
Kartica z  image: "https://…"  dobi lokalno kopijo; izvorni naslov se zapiše v imageSource.
Potrebuje:  node (za branje cards.js) in  pip install pillow
"""
import io, json, re, subprocess, sys, urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CARDS_JS = ROOT / "data" / "cards.js"
OUT = ROOT / "images" / "cards"
MAX_W = 480


def load_cards():
    dump = subprocess.check_output(
        ["node", "-e", "global.window={};require('./data/cards.js');console.log(JSON.stringify(window.CARDS))"],
        cwd=ROOT)
    return json.loads(dump)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    text = CARDS_JS.read_text(encoding="utf-8")
    done = 0
    for c in load_cards():
        url = c.get("image") or ""
        if not url.startswith("http"):
            continue
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (cards-app)"})
        data = urllib.request.urlopen(req, timeout=60).read()
        im = Image.open(io.BytesIO(data)).convert("RGB")
        if im.width > MAX_W:
            im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
        path = OUT / f"{c['id']}.jpg"
        im.save(path, "JPEG", quality=82, optimize=True, progressive=True)
        # zapis je lahko `image: "…"` (ročno) ali `"image": "…"` (JSON)
        for key, ind in (("image", "    "), ('"image"', "    "), ('"image"', "      ")):
            old = f'{ind}{key}: {json.dumps(url)}'
            if old in text:
                k2 = "imageSource" if key == "image" else '"imageSource"'
                new = f'{ind}{key}: "images/cards/{c["id"]}.jpg",\n{ind}{k2}: {json.dumps(url)}'
                text = text.replace(old, new)
                break
        else:
            print("!! ne najdem vrstice slike za", c["id"], file=sys.stderr)
            continue
        print(f"{c['id']}: {path.stat().st_size // 1024} KB")
        done += 1
    CARDS_JS.write_text(text, encoding="utf-8")
    print("preneseno:", done)


if __name__ == "__main__":
    main()
