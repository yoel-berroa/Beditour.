# Centro de Control Unificado (panel existente)
**Responsabilidad:** Panel administrativo con reservas, AI, Social, notificaciones y DEV CORE
**Estado:** Desplegado en Cloudflare; RPC y pruebas de sesión simulada correctas; acceso real propietario pendiente; 2026-12-20T04:50:42-04:00.
**Archivos:** admin-reservas.html, crecimiento.js, social.js, devcore.js, control.js, control.css, supabase/migrations/20261220083728_beditours_control_center.sql.
**Funciones/componentes:** enter, showLogin, openGrowth, openSocial, openDevcore, openControl, clearControl, beditour_control_admin.
**Dependencias:** reservations, ai-core, social-ai, notifications, devcore; APIs: Supabase Auth, Supabase RPC.
**Configuración/automatización:** Sin cron propio; rutas: /admin-reservas, /admin-reservas#growth, /admin-reservas#social, /admin-reservas#devcore, /admin-reservas#control.
**Tablas:** public.beditour_reservations, bt_devcore.snapshot.
**Pruebas disponibles:** tests/ui.py, tests/growth_ui.py, tests/devcore-ui.mjs, tests/control-ui.mjs, tests/control-browser.py (resultados en TEST_STATUS.json).
**Pendientes / problemas:** CC-02, DC-05
**Documentación existente:** supabase/GROWTH.md, supabase/SOCIAL.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.

## DEL-01 · 21 de diciembre de 2026

Panel de reservas con filtro Delfines y sección de ventas, costos, conversión y distribución por hotel y turno. Los márgenes usan solo comisiones conocidas. Actualizar la vista para consultar cambios realizados en Telegram.

## 2026-12-21T09:18:19-04:00 · AI4-CODE / AI4-EDGE
AI 4.0 comercial: código y mejoras de navegación en main; página Saona en vivo verificada, 12 fichas localizadas comprobadas, 96 URL públicas, traducciones completas. El motor de producción sigue en 3.0 (Edge v14 ACTIVE con JWT); despliegue 4.0 pendiente de autorización específica. GSC API sin conexión. No se alteraron tarifas, reservas, Cron ni presupuesto. Ver supabase/GROWTH.md y supabase/STUDIO-3.md; reglas de muestra y prueba en optimizer.ts.
