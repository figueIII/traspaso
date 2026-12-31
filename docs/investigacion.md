# Investigación y Decisiones de Arquitectura para Traspaso

## 1. Juegos y simuladores de economía y negocios multijugador o persistentes

| Referencia | Año | Tipo | Aspectos Destacados | Lecciones aprendidas / Problemas |
|------------|-----|------|--------------------|----------------------------------|
| **Capitalism II** | 2009 | Simulador de empresas (single‑player) | Cadena de producción profunda, mercado de acciones, IA de competidores. | La curva de aprendizaje muy empinada; la IA competitiva podía crear monopolios abusivos. |
| **Good Company** | 2022 | Simulador de empresa (single‑player) | Diseño de tiendas, logística, satisfacción del cliente. | La progresión offline funciona bien si se usa “ticks” por lotes. |
| **Elite Dangerous** | 2014 | MMO sandbox | Economía player‑driven, basesplayer‑owned, mercado de commodities. | La inflación y los “bots” pueden desestabilizar el mercado si no hay sinks de dinero. |
| **Townsfolk** (proto‑type) | 2023 | Prototipo académico | Economía persistente, progreso offline por lotes, NPC comerciantes. | El avance por lotes requiere una semilla determinista para el “catch‑up”. |
| **Urban Tycoon (mobile)** | 2015 | Gestión de ciudad | Ticks horarios, alquiler, tráfico peatonal influye en demanda. | El tráfico peatonal estático provocaba “vacíos” comerciales; se necesitaba dinámica. |
| **Tradelands** (browser) | 2021 | MMO marítimo | Mercado entre jugadores, naves, recursos, progreso offline. | Las protecciones para jugadores desconectados son esenciales para evitar pérdidas injustas. |

**Puntos clave de diseño:**
- **Inflación/Deflación:** Los sinks de dinero (impuestos, reparaciones, alquiler) son necesarios para mantener la estabilidad.
- **Mercados vacíos:** Tener NPC que compren y vendan evita que el mercado se estanque antes de que entren jugadores reales.
- **Abuso de IA:** Los competidores NPC deben tener límites de tasas y comportamientos realistas para evitar “price‑dumping” infinito.
- **Progresión offline:** El avance debe ser determinista y reproducible al reactivar el servidor.

---

## 2. Opciones de infraestructura GRATUITA hoy para un servidor persistente en tiempo real

| Proveedor | Servicio gratuito | Límites reales | Riesgos / Condiciones de uso | Comentario |
|-----------|-------------------|----------------|------------------------------|------------|
| **GitHub Pages** | Hosting estático + Functions (beta) | 1 GB de bandwidth/mes, funciones limitadas a 10 ms / 128 MB | No hay persistencia de estado; Functions pueden dormir después de inactividad. | Sirve solo para cliente web; el estado de juego debe vivir en base de datos externa. |
| **Cloudflare Workers KV + D1** | Workers KV (pares clave‑valor) y D1 (SQLite serverless) | Límite de 100 k operaciones/mes en KV; D1 10 GB storage, 30 req/s | El plan gratuito es generoso pero los Workers pueden congelarse si no hay tráfico durante horas. | Ideal para lógica ligera y estado compartido entre instancias. |
| **Supabase** (PostgreSQL + Auth + Realtime) | 500 MB database, 1 GB file storage, 1 GB bandwidth/mes | Rate limits, “cold starts” en containers free | Realtime se cobra si se supera el límite de conexiones simultáneas; necesario configurar “project paused” para evitar cargos. | Provee base de datos relacional y auth sencillo; buen candidato para persistencia y sincronización en tiempo real. |
| **Fly.io** | 3 GB‑hours de tiempo de ejecución al mes, 1 GB de storage | Puede escalar a pay‑as‑you‑go; free tier tiene 1 app solo. | Requiere tarjeta de crédito para verificación; si la app se queda en “pending” puede generar cargos leves. | Buen rendimiento para Node/TS; permite contenedores persistentes. |
| **Render** | Free plan: 750 hrs/mes, base de datos PostgreSQL compartida | Límite de 1 GB storage, wake‑up después de 15 min inactivo | Los dynos se duermen; al despertar hay que “cold start”. | Fácil de configurar CI/CD; buena para prototipado. |
| **Oracle Cloud Free Tier** | Always‑free Always‑on compute 2 ARM cores, 24 GB‑monthly bandwidth | Límite de 10 TB/mes, pero la instancia es compartida y puede ser lenta. | Requiere verificación de identidad; a veces la instancia se pone “suspended” tras meses inactivos. | Opción robusta si se quiere un servidor siempre encendido sin costo. |
| **Render + Railway (alternativa)** | Similar a Render, Railway ofrece 500 hrs/mes free | Mismo tipo de límites | Railway cobra si el servicio no se detiene manualmente. | Útil para tests de carga. |

### Arquitectura recomendada

1. **Cliente:** Aplicación React/TypeScript que se comunica vía HTTPS con una API REST/GraphQL.
2. **Servidor autoritativo:** Fly.io o Render con contenedor Node/TS; persiste estado en **Supabase** (PostgreSQL) usa Realtime para sincronización de órdenes.
3. **Almacenamiento de datos estáticos:** Cloudflare KV para configuraciones, tablas de NPC, y activos 3D referencias.
4. **Persistencia offline:** Cada “tick” se guarda como un registro en la tabla `game_events`; al despertar el servidor ejecuta un *catch‑up* determinista desde la última marca de tiempo del jugador.
5. **Fallback gratuito:** Si el plan free se queda corto, migrar a Oracle Cloud siempre‑free o a un VPS barato (por ejemplo, DigitalOcean $4/mes) sin necesidad de reescribir la lógica.

**Alternativa barata si el juego crece:** Contratar un VPS pequeño en Hetzner o Contabo (≈3‑4 €/mes) y mover la base de datos y el servidor allí; la arquitectura con Supabase y Cloudflare ya está preparada para ese cambio.

---

## 3. Cómo simular progreso offline con servidores que se duermen: avance por lotes (“catch‑up”)

- **Estado guardado cada tick** (por ejemplo cada 5 min) en la base de datos con: `seed`, `timestamp`, `worldSnapshot` (JSON compacto).
- Cuando un jugador se reconecta, el servidor lee su última fecha de actividad `lastSeen`.
- Ejecuta **Catch‑up**: aplicar ticks sucesivos desde `lastSeen` hasta `ahora`, usando la misma semilla y las mismas fórmulas deterministas.
- **Determinismo:** Todas las fórmulas (precios, producción, consumo) dependen de la semilla del mundo y del tick actual; no hay uso de `Date.now()` ni `Math.random()` sin semilla.
- **Límites de pérdidas:** Mientras el jugador está offline, se le permite una pérdida máxima (ej. 20 % de sus activos) para evitar ruina inmediata; el exceso se convierte en “deuda” que se paga al reconectar.
- **Protección contra bots:** El servidor rechaza ejecuciones de catch‑up si detecta saltos de tiempo absurdos (> 48 h) sin autorización.

*Pseudo‑código del catch‑up*:
```ts
async catchUp(playerId: string) {
  const last = await db.gameEvents.findLastByPlayer(playerId);
  const now = new Date(); // servidor UTC
  const ticks = Math.floor((now.getTime() - last.timestamp) / TICK_INTERVAL);
  for (let i = 0; i < ticks; i++) {
    const snapshot = applyTick(last.snapshot, last.tick + i + 1, worldSeed);
    await db.gameEvents.insert({ playerId, tick: last.tick + i + 1, snapshot });
  }
  return await db.gameEvents.findLastByPlayer(playerId).snapshot;
}
```

---

## 4. Datos abiertos para la ciudad real: OpenStreetMap y Open Data BCN

| Datos | Fuente | Licencia | Uso obligatorio | Formato de chunk propuesto |
|-------|--------|----------|-----------------|----------------------------|
| **OSM (OpenStreetMap)** | https://www.openstreetmap.org | Open Database License (ODbL) + Atribución | Mostrar “© OpenStreetMap contributors” en la UI; no usar datos para fines comerciales sin cumplir la atribución. | **Chunk geojson** de ~1 km² que incluye: nodos de calle, ways, building footprints, amenities (shop, park). Se simplifica a `Building{id, height, usage, revenueFactor}`. |
| **Población y renta por barrio** | Open Data BCN (Ajunt de Barcelona) | Licencia Municipal (us libre, cita fuente) | Citar “Ajuntament de Barcelona – Dades obertes” | **CSV** `barri, poblacio, rendaMitjana, densitat`; se mapea cada chunk al barrio correspondiente. |
| **Uso del suelo / zonificación** | INE (Instituto Nacional de Estadística) | Licencia EULA INE | Citar fuente en la UI. | **Shapefile** simplificado a polígonos de uso (residencial, industrial, comercial). |
| **Tráfico peatonal** | Estaciones de conteo de la ciudad (APIs municipales) | Datos abiertos, cita requerida | Actualizar cada temporada; guardar versión. | **Mapa de calor** por chunk: `peatonCount promedio hora`. |
| **Recursos naturales (parques, agua)** | OSM + BCN Open Data | Misma licencia OSM | — | Incluido en chunk como `parkRatio`, `waterPresence`. |

### Pipeline propuesto (para futura Fase 4)

1. **Descarga** de dump OSM (PBF) y filtrado con `osmium` o `Overpass QL` para obtener solo edificios y amenities relevantes.
2. **Simplificación** a mallas de “parcelas” (polygons) con atributos: `priceMultiplier`, `wealthLevel`.
3. **Agrupación** por barrio usando shapefiles de Barcelona; asignar `populationDensity`, `averageIncome`.
4. **Compresión** a JSON chunk (`{id, bbox, buildings:[], poi[], demographics}`) que el servidor carga bajo demanda.
5. **Atribución** automática: al iniciar el juego, mostrar un banner “Mapas © OpenStreetMap contributors – Dades obertes Ajuntament de Barcelona”.

---

## 5. Bancos de assets 3D low‑poly con licencia CC0 o equivalente

| Banco | Tipo de assets | Licencia | Comentario |
|-------|----------------|----------|------------|
| **Kenney Assets** | Personajes, edificios, árboles, UI elements | CC0 ( dominio público) | Amplia colección; calidad consistente; buena para prototipado y producción final. |
| **Quaternius Pack** | Low‑poly buildings, props, vehicles | CC‑BY 4.0 | Permite uso comercial con atribución; algunos modelos son “high‑poly” pero tienen versión low‑poly. |
| **Blender‑Kit (free tier)** | Assets variados, shaders | CC‑BY‑4.0 (free) | Requiere crédito en la web; útil para árboles y mobiliario urbano. |
| **OpenGameArt** | Variety of low‑poly props | Varios (CC0, CC‑BY, CC‑BY‑SA) | Revisar cada licencia; algunos requieren compartir‑alike. |
| **NASA 3D Models** (algunos) | Terrains, structures | Dominio público | No siempre low‑poly, pero se pueden re‑topologizar. |

**Política del proyecto:** Todos los assets incluidos en el repositorio se colocarán en `assets/` y se registrarán en `docs/licencias.md` con su origen y licencia. Si se crea un asset propio, se etiquetará como “Original – CC0” o “Original – Licencia del proyecto”.

---

## 6. Motor o librería 3D para el navegador

| Motor | Puntos fuertes | Puntos débiles | Rendimiento PC | Rendimiento móvil |
|-------|----------------|----------------|------------------|--------------------|
| **Three.js** | Máxima compatibilidad, enorme ecosistema, fácil de integrar con React (via `react-three-fiber`). | Renderer puro; requiere más código para iluminación avanzada, shadows. | Excelente; soporte de WebGL2. | Buen si se optimiza (usar instanced meshes, limit polygons). |
| **Babylon.js** | Motor completo: física, partículas, animaciones, editor visual (Babylon.js Editor). | Peso del bundle un poco mayor; curva de aprendizaje para features avanzadas. | Muy bueno; optimizaciones out‑of‑the‑box (LOD, skybox). | Bueno; incluye WebGL2 y soporte de táctil. |
| **PlayCanvas** | Basado en navegador, colaboración en tiempo real, editor en la nube. | Plan gratuito limita a 1 GB de almacenamiento de proyectos; menos flexible en shaders custom. | Buen rendimiento. | Aceptable, pero requiere cuidadoso manejo de texturas. |
| **A‑Frame (WebVR)** | Sintaxis declarativa HTML; buen para experiencias VR/AR. | No es ideal para juegos 3D “tradicionales” con física compleja. | Ligero. | Ligero, pero limitado en rendimiento gráfico. |

**Recomendación:** Usar **Three.js** junto con **react-three-fiber** (si el frontend es React) o la API nativa de Three.js si se prefiere vanilla JS. Permite mantener el bundle pequeño (~30 KB gzip), y tiene una gran comunidad para resolver problemas de bajo‑poly, texturas simples y shadows suaves (casi “cajón”). Para efectos de iluminación y shadows suaves se puede emplear la técnica *PCSS* o *ShadowMap* con resolución 1024, suficiente para el estilo low‑poly descrito.

**Consideraciones de rendimiento móvil:**
- Limitación de meshes visibles por frame (frustum culling).
- Uso de texturas comprimidas (KTX2, .basis).
- Shaders simples: colores planos + sombra proyectada.
- Cámara orbital con zoom y controles touch (pointer events).

---
**Próximos pasos (Fase 1)**
- Definir la estructura de carpetas y el `package.json` raíz (monorepo).
- Crear el núcleo de simulación determinista (TypeScript) en `packages/sim`.
- Esbozar la generación de ciudad ficticia por semilla.
- Preparar un `README` inicial y configurar GitHub Actions para lint y tests.
