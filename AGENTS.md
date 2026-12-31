# Traspaso

Antes de programar, lee README.md, docs/decisiones.md, docs/investigacion.md y docs/licencias.md. El usuario eligió A, Paseo de la Lima, como base visual de la fase 2. Al final de la fase 2 vuelve a detenerte. No despliegues ni actives embargos sin permiso. Usa español y servicios gratuitos. No introduzcas credenciales.

## Repositorios evaluados por encaje

- En uso: https://github.com/mrdoob/three.js para WebGL, sombras, selección, geometría agrupada y OrbitControls.
- Si hace falta seguir negocios con transiciones suaves, evaluar https://github.com/yomotsu/camera-controls en sustitución de OrbitControls.
- Si las mediciones de GPU lo permiten, probar https://github.com/pmndrs/postprocessing para brillo nocturno selectivo en C. Mantener opción sin efectos en móvil.
- Para parques extensos, comparar https://github.com/dgreenheck/ez-tree con árboles instanciados sencillos. Para interiores o manzanas ficticias con restricciones de vecindad estudiar https://github.com/mxgmn/WaveFunctionCollapse como referencia, manteniendo rutas conectadas y semilla reproducible.
- Para avisos cortos de venta, considerar https://github.com/KilledByAPixel/ZzFX con silencio configurable. Para agua del puerto de Barcelona estudiar https://github.com/patriciogonzalezvivo/lygia y revisar la licencia de cada shader.

Son candidatos, no requisitos. Verificar licencia, mantenimiento, tamaño y compatibilidad antes de incorporar código. El tablero no necesita físicas de cuerpos rígidos, joystick ni fluidos. No sustituir el servidor económico autoritativo por una red entre pares ni mezclar motores. Evitar efectos de combate y empaquetado adicional sin un caso de uso.

## Cierre de cada fase

Por petición del usuario, al finalizar cada fase ejecuta las pruebas pertinentes, revisa los cambios y sube a GitHub todo el trabajo de la fase con commits descriptivos. Incluye código, recursos, documentación, pruebas y configuración reproducible. Excluye secretos, dependencias instaladas y archivos temporales. Usa main sin forzar ni sobrescribir cambios ajenos. Comprueba el commit remoto y comparte su enlace. Si hay un bloqueo, indica qué queda pendiente. Subir el código no autoriza desplegar el juego.
