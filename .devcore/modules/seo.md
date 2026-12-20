# SEO y guías
**Responsabilidad:** Contenido informativo, sitemap, medición y evidencias de indexación
**Estado:** Indexación manual registrada y catálogo comprobado; métricas Google/Cloudflare/GA4 no conectadas; 2026-12-20T04:47:33-04:00.
**Archivos:** guias.html, sitemap.xml, robots.txt, medicion.js, supabase/functions/growth-cycle/analysis.ts, supabase/functions/growth-cycle/sources.ts, guia-excursiones-punta-cana-en-familia.html, guia-que-ver-en-santo-domingo.html, guia-recogida-punta-cana-bayahibe.html, guia-samana-o-santo-domingo.html, guia-saona-o-catalina.html.
**Funciones/componentes:** editorial, demand, decideAB.
**Dependencias:** ai-core; APIs: Search Console, Cloudflare.
**Configuración/automatización:** Mismo ciclo de growth; rutas: /guias, /sitemap.xml.
**Tablas:** bt_growth.attribution, bt_growth.checkpoints, bt_growth.config, bt_growth.index_history, bt_growth.log, bt_growth.observations, bt_growth.pages, bt_growth.readings, bt_growth.runs, bt_growth.sessions, bt_growth.tasks, bt_growth.usage.
**Pruebas disponibles:** tests/growth-controller.ts, tests/growth.sql, tests/growth_ui.py, tests/catalog.py (resultados en TEST_STATUS.json).
**Pendientes / problemas:** OP-05
**Documentación existente:** supabase/GROWTH.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.

## 2026-12-20T14:14:34-04:00: Saona Vip 4 playas
Canonical, datos estructurados, sitemap y catálogo actualizados. Signal acepta la ruta. Inventario de growth-cycle actualizado en código; v9 operativo conservado, redeploy pendiente VIP-02.

## 2026-12-20T14:24:10-04:00: cierre VIP-02
Growth-cycle v10 ACTIVE, verificación JWT conservada. Comparación del código v9/v10: única diferencia, agregar /saona-vip-4-playas al array de rutas. Todos los archivos activos coinciden con main. No se ejecutó el ciclo manualmente.

## 2026-12-20T19:29:00-04:00: I18N-01
Seis idiomas ES/EN/FR/PT/IT/DE, 90 páginas públicas, 6 páginas de pago noindex, selector y detección en portada, scripts traducidos, hreflang recíproco, sitemap internacional; se preservan IDs de excursiones, tarifas, cupos, reglas, pago y Cron. Cloudflare Workers Builds y GitHub Actions verify exitosos para 14a367b. Navegador público: portada EN, ficha VIP EN, cotización US$175 (1 adulto y 1 niño), contacto EN, cambio de selector a FR con título, tarifa US$105 y contacto FR. Growth-cycle v11 ACTIVE y archivos iguales al código, JWT conservado. No hubo reservas ni cargos reales.
Al actualizar contenidos: mantener diccionario scripts/i18n/translations.json y ejecutar build.py (Python + lxml), luego tests/catalog.py; ES es fuente canónica de código y negocio.
