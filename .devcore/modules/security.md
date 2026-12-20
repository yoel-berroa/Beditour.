# Seguridad
**Responsabilidad:** Autenticación administrativa, RLS y separación de secretos
**Estado:** Código localizado; despliegue de función comprobado cuando aplica; operación integral no revalidada. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Fecha de modificación individual no consultada.
**Archivos:** _headers, .assetsignore, admin-reservas.html, .github/beditours-notifications/operations.ts, supabase/migrations/20261220081651_beditours_devcore_snapshot.sql.
**Funciones/componentes:** beditour_admin_access, allowed, beditour_devcore_admin, beditour_devcore_bot.
**Dependencias:** infrastructure; APIs: Supabase Auth.
**Configuración/automatización:** Sin cron propio; rutas: Interno.
**Tablas:** beditour_private.admin_emails, bt_devcore.snapshot.
**Pruebas disponibles:** tests/social.mjs, tests/devcore-telegram.mjs, tests/devcore-ui.mjs (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** DC-05.
**Documentación existente:** supabase/README.md, supabase/SOCIAL.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
