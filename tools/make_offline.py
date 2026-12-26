"""Pack the website into one file (offline.html) that works without internet.
Run from the repo folder: python tools/make_offline.py"""
import base64, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
read = lambda f: (root / f).read_text(encoding="utf-8")
html = read("index.html").replace('<link rel="stylesheet" href="css/style.css">', "<style>\n" + read("css/style.css") + "</style>")
html = re.sub(r'<script src="(js/\w+\.js)"></script>', lambda m: "<script>\n" + read(m[1]) + "</script>", html)
mat = base64.b64encode((root / "assets/mat.jpg").read_bytes()).decode()
html = html.replace("const MAT='assets/mat.jpg';", f"const MAT='data:image/jpeg;base64,{mat}';")
(root / "offline.html").write_text(html, encoding="utf-8")
print("Saved offline.html")
