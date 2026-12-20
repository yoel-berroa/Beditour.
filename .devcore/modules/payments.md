# Pagos
**Responsabilidad:** Cobro regular, anticipo privado, recibos y sandbox
**Estado:** Código localizado; despliegue de función comprobado cuando aplica; operación integral no revalidada. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Fecha de modificación individual no consultada.
**Archivos:** pago.html, pago.js, opciones-pago.css, supabase/functions/paypal-live, supabase/functions/paypal-sandbox-checkout, supabase/migrations/20261219231500_paypal_guest_card.sql.
**Funciones/componentes:** credential, paypal, approval.
**Dependencias:** reservations; APIs: PayPal Live, PayPal Sandbox.
**Configuración/automatización:** Sin cron propio; rutas: /pago.
**Tablas:** public.beditour_reservations, public.beditour_paypal_sandbox_orders.
**Pruebas disponibles:** tests/payments.mjs, tests/reservas.sql, tests/ui.py (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** OP-03.
**Documentación existente:** supabase/README.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
