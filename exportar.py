"""Empaqueta la variante elegida para abrirla sin servidor después de npm run build."""
from pathlib import Path

root = Path(__file__).resolve().parent
web = root / "prototipos"
page = (web / "A/index.html").read_text()
css = (web / "estilo.css").read_text()
js = (web / "juego.js").read_text().replace("</script", r"<\/script")
license_text = (root / "docs/licencias.md").read_text()
page = page.replace('<link rel="stylesheet" href="../estilo.css">',
                    f"<style>{css} nav{{display:none}} #time{{margin-left:auto}}</style>")
page = page.replace('<script defer src="../juego.js"></script>',
                    f"<!--{license_text}-->\n<script>{js}</script>")
Path("Traspaso-A.html").write_text(page, encoding="utf-8")
