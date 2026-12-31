# Traspaso

Simulador de negocios en español. Empieza en el Paseo de la Lima con 120 €, un carrito y 18 panes. Fase 2 para un jugador en una ciudad ficticia con seis empresas simuladas.

![Paseo de la Lima en el MVP](docs/capturas/ciudad.png)

## Jugar en tu ordenador

Instala [Node.js 24 LTS](https://nodejs.org/), descarga el proyecto y descomprime el ZIP. En la carpeta que contiene package.json abre una terminal y ejecuta:

```sh
npm run jugar
```

Abre **http://127.0.0.1:3000/** en un navegador con WebGL2. La primera instalación descarga dependencias. En las siguientes sesiones basta con `npm start`. Mantén la terminal abierta y pulsa Ctrl+C para cerrar. La partida se guarda en `traspaso.sqlite` en la raíz. Para cambiar de ordenador copia ese archivo con el servidor detenido. Guarda una copia antes de sustituir la carpeta del proyecto.

1. Espera diez segundos para la primera hora de ventas. Ajusta el precio y consulta **Caja**. A 6 € o más no hay demanda.
2. En **Mercado** compra pan antes de agotar existencias. Los totales ya incluyen el porte. Si la cotización cambia, revisa el nuevo precio antes de repetir la orden.
3. En **Vega Sur** alquila una parcela y construye un huerto. Abre un obrador en **El Astillero** y una tienda en **Las Acacias**. Compra el suelo antes de que venza el alquiler si quieres conservar las mejoras.
4. Arrastra para girar y usa la rueda, los botones o dos dedos para acercarte. Toca una parcela o elige su número. El botón de casa vuelve al carrito.

[Diseño y economía](docs/juego.md) · [Arquitectura y próximas fases](docs/roadmap.md) · [Captura móvil](docs/capturas/movil.png)

## Desarrollo

El cliente y el servidor se compilan o arrancan con `npm start` después de instalar dependencias. Usa `npm run economia -- 60 6` para simular 60 días con seis NPC. Tras compilar, ejecuta `npm run lint`, `npm run types` y `npm test`. Para las pruebas de navegador instala Python 3.12, `python3 -m pip install playwright` y `python3 -m playwright install chromium`. GitHub Actions también ejecuta estas verificaciones.

## Archivo de prototipos de la fase 1

Los prototipos visuales originales y el HTML sin conexión solo sirven para comparar estilos. El juego con economía requiere el servidor local.

![A, B y C en Chromium](docs/variantes.jpg)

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
