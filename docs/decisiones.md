# Decisiones y diseño de Traspaso

La versión inicial usaba un recurso OrbitControls inexistente en Three r160, materiales básicos sin respuesta a las luces y peatones estáticos. El generador dependía de reemplazos literales. Conservamos las tres entradas y la calle, con una escena TypeScript común en src/main.ts, textos agrupados en es y recursos locales. El generador solo escribe las entradas. El ciclo cambia cada 45 segundos, C empieza de noche. No hay mapas reales ni datos de usuarios.

## Hitos
1. Investigación y prueba visual. Elegir A, B, C o combinación tras explorar la calle, cambiar la hora, seleccionar un solar y mover el carrito.
2. Tras la elección, ciudad ficticia reproducible y economía. Empezar con carrito, medir tráfico y demanda por renta, producir, vender, alquilar e invertir. NPC configurables para dar liquidez. Préstamos con garantías y ejecución desactivada. Validar determinismo, balances, impagos y API antes de cerrar el MVP y detenerse.
3. Solo bajo pedido, servidor persistente y despliegue. Validar órdenes y precios en servidor, limitar frecuencia y duplicados. Nombres de catálogo, sin chat. Vigilar inflación y cuotas.
4. Sustituir el proveedor de bloques por Barcelona sin cambiar la economía.
5. Extender recetas para minería, rutas para trenes y camiones y el libro contable para banca y adquisiciones. Aislar editor y cosméticos de la simulación. Ninguna ventaja de pago.

## Elección visual
El usuario eligió A, Paseo de la Lima. Mantener la paleta de menta, los árboles redondeados y los toldos a rayas. B y C quedan como referencias.

## Fase 2

Adoptamos una cadena de trigo y pan, un almacén central y cuatro barrios para comparar rentabilidad sin un mapa real. Un día dura cuatro minutos. SQLite conserva una partida local. Los precios, tiempos y la tasa sobre grandes saldos son parámetros iniciales de diseño. Véanse [reglas y ensayos](juego.md) y [arquitectura](roadmap.md). El jugador eligió conservar el estilo A y avanzar gradualmente hacia mayor realismo. La fase 3 requiere una petición nueva.
