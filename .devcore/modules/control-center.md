# Centro de Control Unificado (panel existente)
**Responsabilidad:** Panel administrativo con reservas, AI, Social, notificaciones y DEV CORE
**Estado:** Código localizado; despliegue de función comprobado cuando aplica; operación integral no revalidada. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Fecha de modificación individual no consultada.
**Archivos:** admin-reservas.html, crecimiento.js, social.js, devcore.js.
**Funciones/componentes:** enter, showLogin, openGrowth, openSocial, openDevcore.
**Dependencias:** reservations, ai-core, social-ai, notifications, devcore; APIs: Supabase Auth, Supabase RPC.
**Configuración/automatización:** Sin cron propio; rutas: /admin-reservas, /admin-reservas#growth, /admin-reservas#social, /admin-reservas#devcore.
**Tablas:** public.beditour_reservations, bt_devcore.snapshot.
**Pruebas disponibles:** tests/ui.py, tests/growth_ui.py, tests/devcore-ui.mjs (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** DC-05.
**Documentación existente:** supabase/GROWTH.md, supabase/SOCIAL.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
