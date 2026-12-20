# Notificaciones
**Responsabilidad:** Cola y despacho, correo cliente/admin, alertas del propietario
**Estado:** Código localizado; despliegue de función comprobado cuando aplica; operación integral no revalidada. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Fecha de modificación individual no consultada.
**Archivos:** .github/beditours-notifications/dispatcher.ts, .github/beditours-notifications/events.mjs, .github/beditours-notifications/estado.sql, supabase/functions/booking-notices.
**Funciones/componentes:** deliver, dispatcher.
**Dependencias:** reservations, telegram; APIs: Resend, Telegram, booking-notices.
**Configuración/automatización:** bt-notify-recovery * * * * *; rutas: Interno.
**Tablas:** bt_notify.bot_updates, bt_notify.calls, bt_notify.config, bt_notify.contact, bt_notify.events, bt_notify.history, bt_notify.jobs, bt_notify.prompts, beditour_private.notifications.
**Pruebas disponibles:** .github/beditours-notifications/test.mjs, tests/payments.mjs (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** OP-03.
**Documentación existente:** .github/beditours-notifications/README.md, supabase/README.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
