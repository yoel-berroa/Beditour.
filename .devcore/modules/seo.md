# SEO y guías
**Responsabilidad:** Contenido informativo, sitemap, medición y evidencias de indexación
**Estado:** Código localizado; despliegue de función comprobado cuando aplica; operación integral no revalidada. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Fecha de modificación individual no consultada.
**Archivos:** guias.html, sitemap.xml, robots.txt, medicion.js, supabase/functions/growth-cycle/analysis.ts, supabase/functions/growth-cycle/sources.ts, guia-excursiones-punta-cana-en-familia.html, guia-que-ver-en-santo-domingo.html, guia-recogida-punta-cana-bayahibe.html, guia-samana-o-santo-domingo.html, guia-saona-o-catalina.html.
**Funciones/componentes:** editorial, demand, decideAB.
**Dependencias:** ai-core; APIs: Search Console, Cloudflare.
**Configuración/automatización:** Mismo ciclo de growth; rutas: /guias, /sitemap.xml.
**Tablas:** bt_growth.attribution, bt_growth.checkpoints, bt_growth.config, bt_growth.index_history, bt_growth.log, bt_growth.observations, bt_growth.pages, bt_growth.readings, bt_growth.runs, bt_growth.sessions, bt_growth.tasks, bt_growth.usage.
**Pruebas disponibles:** tests/growth-controller.ts, tests/growth.sql, tests/growth_ui.py, tests/catalog.py (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** OP-01.
**Documentación existente:** supabase/GROWTH.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
