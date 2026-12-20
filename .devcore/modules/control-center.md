# Centro de Control Unificado (panel existente)
**Responsabilidad:** Panel administrativo con reservas, AI, Social, notificaciones y DEV CORE
**Estado:** Agregado en DB verificado; UI privada implementada y probada con mocks; entrega y prueba propietaria pendientes; 2026-12-20T04:47:33-04:00.
**Archivos:** admin-reservas.html, crecimiento.js, social.js, devcore.js, control.js, control.css, supabase/migrations/20261220083728_beditours_control_center.sql.
**Funciones/componentes:** enter, showLogin, openGrowth, openSocial, openDevcore, openControl, clearControl, beditour_control_admin.
**Dependencias:** reservations, ai-core, social-ai, notifications, devcore; APIs: Supabase Auth, Supabase RPC.
**Configuración/automatización:** Sin cron propio; rutas: /admin-reservas, /admin-reservas#growth, /admin-reservas#social, /admin-reservas#devcore, /admin-reservas#control.
**Tablas:** public.beditour_reservations, bt_devcore.snapshot.
**Pruebas disponibles:** tests/ui.py, tests/growth_ui.py, tests/devcore-ui.mjs, tests/control-ui.mjs, tests/control-browser.py (resultados en TEST_STATUS.json).
**Pendientes / problemas:** CC-02, DC-05
**Documentación existente:** supabase/GROWTH.md, supabase/SOCIAL.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
