# Arquitectura y próximos pasos

## Fase 2 · local

Un repositorio con cinco paquetes npm. Node 24 ejecuta TypeScript con eliminación de tipos. esbuild empaqueta la web. El único proceso servidor escucha en la interfaz local. Abre una sola instancia por archivo SQLite.

- **world** define City y WorldProvider. ProceduralCity combina una cuadrícula de cuatro barrios con población, tráfico, precios, alturas, materiales y reservas generados por semilla. RealCity es el contrato pendiente para datos externos. Las escenas presuponen cuatro barrios de tres parcelas y el formato actual de calles.
- **core** resuelve tiempo, inventarios, dinero entero en céntimos, órdenes y deuda. El generador horario depende de semilla y hora absoluta. El avance por lotes reproduce cada hora en memoria y confirma un único lote por petición. Alcance actual de 30 días simulados por reconexión. El cliente reutiliza consultas de precios y capacidad.
- **server** valida órdenes JSON sobre una copia de la partida. Una revisión evita repetir una orden aceptada. Las compras y ventas inmediatas también exigen la hora de la cotización. Las lecturas sincronizan el reloj. Un origen ajeno, un cuerpo de más de 512 caracteres, 40 solicitudes ya consumidas en 10 segundos u ocho errores dentro de esa ventana restringen el acceso. El límite es global para la partida local. La detección de ráfagas registra un aviso sin datos personales.
- **Store** separa la persistencia. LocalStore guarda la partida y los movimientos en una transacción SQLite. El libro registra cada flujo desde los saldos iniciales con un origen y un destino. La cuenta −1 representa el exterior y la 0 al jugador. Dos disparadores impiden modificar o borrar movimientos mediante UPDATE y DELETE. Quien controla el fichero puede manipularlo. No usarlo como almacén confiable en un servicio público.
- **client** mantiene cámara y selección locales. Agrupa geometría por material, recalcula sombras al construir, limita densidad de píxeles a 1,5 y dibuja como máximo unos 31 fotogramas por segundo. En pantallas estrechas los controles pasan debajo del mapa. La prueba táctil de Chromium no sustituye una medición en hardware móvil.
- **tools** incluye el ensayo reproducible de economía. Consulta [reglas y resultados](juego.md).

Variables opcionales para el proceso local: PORT (3000), SAVE (traspaso.sqlite), SEED (42), NPC (6, rango 0–30), ACTIVITY (100, rango 0–100). La semilla y las empresas se fijan al crear una partida. Para comparar configuraciones, usa otro archivo SAVE. Reducir los NPC a menos de tres puede dejar eslabones sin oferta. El indicador interno foreclose se inicializa a falso. Solo las pruebas activan la ejecución tras 24 horas de mora. No hay un control del cliente que cambie esa regla.

## Fase 3 · solo tras autorización

1. Introducir identidad, sesiones renovables mediante cookies seguras y nombres de catálogo. Asociar cada orden a una empresa y verificar propiedad, saldo, reloj y secuencia en servidor. Limitar por sesión y detectar operaciones circulares. No confiar en los archivos locales de los usuarios.
2. Particionar por ciudad, serializar órdenes por mercado y deduplicar mediante identificadores únicos. Versionar reglas, guardar instantáneas y reproducir un diario de órdenes. Retirar NPC por sector según volumen efectivo y profundidad del libro. Mantener una oferta mínima configurable.
3. Evaluar cliente estático y API en Workers con D1, o Node y PostgreSQL. Convertir Store en interfaz asíncrona con control de versión y transacciones atómicas. Probar restauraciones, concurrencia, migraciones y límites de CPU. Separar avances largos en lotes reanudables. Evitar el sondeo actual de dos segundos en producción.
4. Presupuesto objetivo de 0 €. Revalidar [cuotas](investigacion.md) y condiciones antes de elegir proveedor. Medir filas escritas por operación, almacenamiento del diario, latencia, errores y desconexiones. Alertar al 70 % y limitar solicitudes antes de agotar cuota. Sin facturación automática. CI comprueba código y pruebas, el despliegue requerirá autorización y secretos fuera del repositorio.

## Fases posteriores

Barcelona requiere un adaptador OSM, calles y parcelas de tamaño variable y carga por bloques. Revisar licencias antes de importar. Para un realismo gradual, añadir variación de fachadas y peatones, sombras de contacto y mobiliario tras medir coste en móviles. Ampliar recetas y transporte con minería y trenes. Mantener banca y adquisiciones en el núcleo económico y separar cosméticos y edición visual.
