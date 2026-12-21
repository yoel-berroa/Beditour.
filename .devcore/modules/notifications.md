# Notificaciones
**Responsabilidad:** Cola y despacho, correo cliente/admin, alertas del propietario
**Estado:** Aceptaciones de proveedores registradas; no equivalen a entrega; 42 casos de prueba correctos; 2026-12-20T04:47:33-04:00.
**Archivos:** .github/beditours-notifications/dispatcher.ts, .github/beditours-notifications/events.mjs, .github/beditours-notifications/estado.sql, supabase/functions/booking-notices.
**Funciones/componentes:** deliver, dispatcher.
**Dependencias:** reservations, telegram; APIs: Resend, Telegram, booking-notices.
**Configuración/automatización:** bt-notify-recovery * * * * *; rutas: Interno.
**Tablas:** bt_notify.bot_updates, bt_notify.calls, bt_notify.config, bt_notify.contact, bt_notify.events, bt_notify.history, bt_notify.jobs, bt_notify.prompts, beditour_private.notifications.
**Pruebas disponibles:** .github/beditours-notifications/test.mjs, tests/payments.mjs (resultados en TEST_STATUS.json).
**Pendientes / problemas:** Consultar TASKS.json si surge una incidencia.
**Documentación existente:** .github/beditours-notifications/README.md, supabase/README.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.

## DEL-01 · 21 de diciembre de 2026

Dispatcher v7. Delfines registra eventos por revisión en la cola actual de correo de cliente, correo administrativo y Telegram. Confirmación y habilitación del pago van juntas. WhatsApp requiere consentimiento para el acceso directo.

## DEL-02 · 21 de diciembre de 2026

Delfines muestra solo la hora de recogida por turno en el selector, el seguimiento, el panel y los avisos nuevos de correo y Telegram. Se conservan las rutas del proveedor y los puntos de encuentro. La hora de recogida está en la primera posición de cada turno. Dispatcher v8.
