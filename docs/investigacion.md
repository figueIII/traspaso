# Investigación · 31 de diciembre de 2026

Revisión de diseño según el reloj del entorno. Las páginas de tarifas bloquearon la consulta (403). Las cifras son referencias para dimensionar, pendientes de confirmar antes de contratar o desplegar.

## Economía
[Sim Companies](https://www.simcompanies.com/) inspira las cadenas entre empresas y [EVE](https://www.eveonline.com/news/t/economic-reports) la contabilidad de entradas y salidas de moneda. Hipótesis propias para Traspaso: limitar órdenes NPC por barrio y hora para cubrir mercados vacíos sin imponer precios. Comparar emisión neta y cesta básica con y sin NPC. Frenar operaciones entre cuentas vinculadas y limitar el crédito por colateral. Proteger un carrito básico para poder volver a empezar.

## Presupuesto objetivo de 0 €
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) solo para demostraciones estáticas compatibles con sus condiciones. Sitio de 1 GB, tráfico orientativo de 100 GB/mes. Sin API ni uso como alojamiento gratuito de SaaS comercial.
- Preferencia para el piloto: cliente estático y API TypeScript autoritativa en [Workers](https://developers.cloudflare.com/workers/platform/limits/) (100 000 solicitudes diarias, 10 ms de CPU por petición) con [D1](https://developers.cloudflare.com/d1/platform/limits/) (5 millones de filas leídas y 100 000 escritas al día, 5 GB por cuenta). Diez usuarios consultando cada 5 s todo el día generarían 172 800 peticiones. Agrupar cambios y medir antes de prometer capacidad. Cortar al agotar cuota.
- Alternativa: Node en [Render](https://render.com/docs/free) (750 horas por espacio al mes, suspensión tras 15 minutos sin tráfico, disco efímero) y PostgreSQL en [Supabase](https://supabase.com/pricing) (500 MB por proyecto, posible pausa por inactividad). Evitar depender de procesos residentes. [Fly](https://fly.io/docs/about/free-trial/) ofrece prueba temporal. [Oracle](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier.htm) depende de capacidad regional y puede recuperar instancias ociosas. No asumir continuidad gratuita.

## Tiempo
Guardar versión de reglas, semilla, saldo, inventario, último minuto UTC y órdenes con ID único. Al despertar, procesar intervalos hasta el siguiente cambio de demanda, agotamiento, vencimiento u orden. Desempatar por ID, operar en céntimos y confirmar eventos y cursor en una transacción condicionada a la versión anterior. Si falta CPU, reanudar desde el cursor antes de aceptar más operaciones. Comparar 24 h por minutos con lotes y reinicios. Suspender nuevas compras al alcanzar el presupuesto offline.

## Ciudad
[OSM](https://www.openstreetmap.org/copyright) aporta vías, edificios y comercios. Mostrar © OpenStreetMap contributors y enlazar la ODbL. Distribuir la base derivada bajo ODbL cuando corresponda. Usar extractos, nunca descargar teselas en masa. Cruzar por sección censal el padrón y usos del suelo de [Open Data BCN](https://opendata-ajuntament.barcelona.cat/) con el [Atlas de renta del INE](https://www.ine.es/experimental/atlas/experimental_atlas.htm). Conservar capas separadas, fecha, fuente y licencia de cada ficha. Verificar CC BY 4.0 o condiciones específicas municipales y las condiciones de reutilización del INE antes de importar. Solo agregados. Proyectar a EPSG:25831, recortar en cuadrados de 256 m con ID estable para objetos compartidos, cuantizar a decímetros y comprimir por bloque. Ambos proveedores de ciudad devolverán calles, parcelas y demanda por bloque.

## Arte
[Kenney](https://kenney.nl/assets) y [Quaternius](https://quaternius.com/) son candidatos para mobiliario. Admitir paquetes con CC0 explícita, conservar evidencia en licencias. No se usan ahora. Three.js permite reutilizar la escena y agrupar geometrías repetidas sin cargar un motor de física. Babylon.js ofrece más herramientas integradas si se necesita editor. Comparar tiempo por fotograma y memoria en móvil antes de añadir efectos.
