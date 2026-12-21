# Bot de Telegram
**Responsabilidad:** Operaciones administrativas y menú propietario, Social AI, DEV CORE
**Estado:** Edge v15 activa, fuente igual a main, menú y filtros en mock correctos; propietario pendiente; 2026-12-20T04:50:42-04:00.
**Archivos:** .github/beditours-notifications/operations.ts.
**Funciones/componentes:** allowed, handle, say, socialAction, beditour_control_bot, /control.
**Dependencias:** notifications, social-ai, devcore; APIs: Telegram Bot API, Supabase RPC.
**Configuración/automatización:** Webhook existente; sin nuevo ciclo; rutas: Interno.
**Tablas:** bt_notify.bot_updates, bt_notify.calls, bt_notify.config, bt_notify.contact, bt_notify.events, bt_notify.history, bt_notify.jobs, bt_notify.prompts, bt_devcore.snapshot.
**Pruebas disponibles:** tests/social.mjs, tests/social-telegram.mjs, tests/devcore-telegram.mjs, tests/control-telegram.mjs (resultados en TEST_STATUS.json).
**Pendientes / problemas:** CC-03, DC-04, OP-06
**Documentación existente:** .github/beditours-notifications/README.md, supabase/SOCIAL.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.

## DEL-01 · 21 de diciembre de 2026

Operaciones v16. Las decisiones del bot privado sobre Delfines usan la referencia y revisión actuales. Una tarjeta anterior no permite sobrescribir otra decisión. Bot y panel consultan la misma reserva.
