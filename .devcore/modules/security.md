# Seguridad
**Responsabilidad:** Autenticación administrativa, RLS y separación de secretos
**Estado:** Guardas RPC control verificadas; asesor registra advertencias de funciones existentes y protección de contraseñas, revisar OP-09; 2026-12-20T04:50:42-04:00.
**Archivos:** _headers, .assetsignore, admin-reservas.html, .github/beditours-notifications/operations.ts, supabase/migrations/20261220081651_beditours_devcore_snapshot.sql, supabase/migrations/20261220083728_beditours_control_center.sql.
**Funciones/componentes:** beditour_admin_access, allowed, beditour_devcore_admin, beditour_devcore_bot, beditour_control_admin, beditour_control_bot.
**Dependencias:** infrastructure; APIs: Supabase Auth.
**Configuración/automatización:** Sin cron propio; rutas: Interno.
**Tablas:** beditour_private.admin_emails, bt_devcore.snapshot.
**Pruebas disponibles:** tests/seguridad-fuzz.mjs, tests/seguridad-audit.mjs, tests/social.mjs, tests/devcore-telegram.mjs, tests/devcore-ui.mjs (resultados en TEST_STATUS.json).
**Pendientes / problemas:** OP-09
**Documentación existente:** supabase/README.md, supabase/SOCIAL.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
