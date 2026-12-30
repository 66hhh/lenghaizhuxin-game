"""Regenerate the self-contained game with the original pictures, no network dependencies."""
import base64
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parent
assets = root / "assets"

def embed(path, mime):
    return f"data:image/{mime};base64," + base64.b64encode(path.read_bytes()).decode()

def read(path):
    return (root / path).read_text(encoding="utf-8")

html = read("index.html")
art = {p.stem: embed(p, "webp") for p in sorted(assets.glob("*.webp"))}
art["logo"] = embed(assets / "app-icon.svg", "svg+xml")
html = re.sub(r'  <link rel="(?:manifest|apple-touch-icon)"[^>]+>\n', "", html)
html = html.replace("./assets/app-icon.svg", art["logo"])
html = re.sub(r'<link rel="stylesheet" href="./([^?"]+)[^"]*">',
              lambda m: "<style>" + read(m[1]) + "</style>", html)
html = html.replace("<body>", "<body>\n<script>window.embeddedArt="+json.dumps(art)+";</script>")
html = re.sub(r'<script src="./([^?"]+)[^"]*"></script>',
              lambda m: "<script>" + read(m[1]).replace("</script>", "<\\/script>") + "</script>", html)
(assets / "leng-hai-offline.html").write_text(html, encoding="utf-8")
