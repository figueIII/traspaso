# Traspaso

Prototipos de un simulador de negocios en español. La fase 1 permite comparar tres calles, alternar día y noche y mover un carrito entre parcelas. Los cambios se reinician al recargar. La economía y el multijugador están pendientes.

![A, B y C en Chromium](docs/variantes.jpg)

## Desarrollo

Con Node 24, Python 3.12 y navegador WebGL2, desde la raíz:

```sh
npm ci
npm run build
python3 -m http.server 8000 --bind 127.0.0.1 --directory prototipos
```

Abre la ruta /A/, /B/ o /C/ del servidor. Arrastra para girar y usa la rueda o dos dedos para acercarte. Toca una parcela y pulsa «Mover carrito». Recompila tras editar src/main.ts. Si cambias la plantilla, ejecuta python3 gen_prototipos.py.

Ejecuta npm run lint, npm run types y npm test. Las pruebas requieren Playwright para Python y Chromium (python3 -m pip install playwright y python3 -m playwright install chromium si faltan).

Consulta [diseño e hitos](docs/decisiones.md), [investigación](docs/investigacion.md), [licencias](docs/licencias.md) y [bibliotecas candidatas](AGENTS.md).

Capturas individuales de Chromium: [A](docs/capturas/A.png) · [B en móvil simulado](docs/capturas/B.png) · [C](docs/capturas/C.png).

La variante elegida es **A · Paseo de la Lima**. Tras compilar, ejecuta `python3 exportar.py` para crear `Traspaso-A.html`. Ábrelo con doble clic en un navegador con WebGL2. Funciona sin conexión.
