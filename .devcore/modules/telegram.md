# Bot de Telegram
**Responsabilidad:** Operaciones administrativas y menú propietario, Social AI, DEV CORE
**Estado:** Código localizado; despliegue de función comprobado cuando aplica; operación integral no revalidada. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Fecha de modificación individual no consultada.
**Archivos:** .github/beditours-notifications/operations.ts.
**Funciones/componentes:** allowed, handle, say, socialAction.
**Dependencias:** notifications, social-ai, devcore; APIs: Telegram Bot API, Supabase RPC.
**Configuración/automatización:** Webhook existente; sin nuevo ciclo; rutas: Interno.
**Tablas:** bt_notify.bot_updates, bt_notify.calls, bt_notify.config, bt_notify.contact, bt_notify.events, bt_notify.history, bt_notify.jobs, bt_notify.prompts, bt_devcore.snapshot.
**Pruebas disponibles:** tests/social.mjs, tests/social-telegram.mjs, tests/devcore-telegram.mjs (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** DC-04.
**Documentación existente:** .github/beditours-notifications/README.md, supabase/SOCIAL.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
