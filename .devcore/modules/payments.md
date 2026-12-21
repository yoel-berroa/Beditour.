# Pagos
**Responsabilidad:** Cobro regular, anticipo privado, recibos y sandbox
**Estado:** Pruebas controladas correctas; Live y sandbox activos; elegibilidad real invitado/captura sin verificar; 2026-12-20T04:47:33-04:00.
**Archivos:** pago.html, pago.js, opciones-pago.css, supabase/functions/paypal-live, supabase/functions/paypal-sandbox-checkout, supabase/migrations/20261219231500_paypal_guest_card.sql.
**Funciones/componentes:** credential, paypal, approval.
**Dependencias:** reservations; APIs: PayPal Live, PayPal Sandbox.
**Configuración/automatización:** Sin cron propio; rutas: /pago.
**Tablas:** public.beditour_reservations, public.beditour_paypal_sandbox_orders.
**Pruebas disponibles:** tests/payments.mjs, tests/reservas.sql, tests/ui.py (resultados en TEST_STATUS.json).
**Pendientes / problemas:** OP-07
**Documentación existente:** supabase/README.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.

## 2026-12-20T14:24:10-04:00: QA VIP
Prueba Node de reserva a estado pagado con DB/proveedor interceptados: efectivo, tarjeta y PayPal; captura única y validación importe. Sin pago real ni prueba de elegibilidad invitado del proveedor.

## DEL-01 · 21 de diciembre de 2026

PayPal Live v14. Cobro total de Delfines condicionado al turno definitivo y al vencimiento de la recogida. Se registra la comisión en USD cuando se informa. Las privadas mantienen el 40 %.
