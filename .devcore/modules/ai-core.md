# BEDITOURS AI 2.0
**Responsabilidad:** Coordinar crecimiento orgánico y sus motores
**Estado:** Código localizado; despliegue de función comprobado cuando aplica; operación integral no revalidada. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Fecha de modificación individual no consultada.
**Archivos:** supabase/functions/growth-cycle, crecimiento.js, medicion.js.
**Funciones/componentes:** controller.ts, intelligence, demand, featureDraft.
**Dependencias:** seo, infrastructure; APIs: Supabase RPC, Cloudflare, Search Console.
**Configuración/automatización:** beditours-growth 0,5,15,35 * * * *; rutas: /admin-reservas#growth.
**Tablas:** bt_growth.attribution, bt_growth.checkpoints, bt_growth.config, bt_growth.index_history, bt_growth.log, bt_growth.observations, bt_growth.pages, bt_growth.readings, bt_growth.runs, bt_growth.sessions, bt_growth.tasks, bt_growth.usage.
**Pruebas disponibles:** tests/growth-controller.ts, tests/growth.sql, tests/growth_ui.py (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** OP-01.
**Documentación existente:** supabase/GROWTH.md, supabase/INFORME-AI-2.0.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
