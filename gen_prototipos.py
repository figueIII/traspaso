"""Generar las entradas web desde una sola plantilla."""
from pathlib import Path

for variante in "ABC":
    Path(f"prototipos/{variante}/index.html").write_text(f"""<!doctype html>
<html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Traspaso · {variante}</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../estilo.css">
<body data-variante="{variante}">
<script defer src="../juego.js"></script>
</body></html>
""", encoding="utf-8")
