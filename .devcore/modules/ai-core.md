# BEDITOURS AI 2.0
**Responsabilidad:** Coordinar crecimiento orgánico y sus motores
**Estado:** Ciclos recientes correctos y nueve pruebas de controlador; fuentes externas pendientes; 2026-12-20T04:47:33-04:00.
**Archivos:** supabase/functions/growth-cycle, crecimiento.js, medicion.js.
**Funciones/componentes:** controller.ts, intelligence, demand, featureDraft.
**Dependencias:** seo, infrastructure; APIs: Supabase RPC, Cloudflare, Search Console.
**Configuración/automatización:** beditours-growth 0,5,15,35 * * * *; rutas: /admin-reservas#growth.
**Tablas:** bt_growth.attribution, bt_growth.checkpoints, bt_growth.config, bt_growth.index_history, bt_growth.log, bt_growth.observations, bt_growth.pages, bt_growth.readings, bt_growth.runs, bt_growth.sessions, bt_growth.tasks, bt_growth.usage.
**Pruebas disponibles:** tests/growth-controller.ts, tests/growth.sql, tests/growth_ui.py (resultados en TEST_STATUS.json).
**Pendientes / problemas:** OP-05
**Documentación existente:** supabase/GROWTH.md, supabase/INFORME-AI-2.0.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.

## 2026-12-20T14:24:10-04:00: inventario VIP
Growth-cycle v10 ACTIVE; rutas incluyen /saona-vip-4-playas. Cambio aislado de inventario; cron, proveedores, JWT y demás código intactos. VIP-02 verificada.
