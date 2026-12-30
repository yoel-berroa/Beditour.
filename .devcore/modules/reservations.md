# Reservas y catálogo
**Responsabilidad:** Disponibilidad, cupos, precios, formularios, privadas y catálogo
**Estado:** Catálogo, niveles y políticas comprobados en pruebas controladas; no se crearon reservas reales; 2026-12-20T04:47:33-04:00.
**Archivos:** index.html, isla-saona.html, isla-catalina.html, santo-domingo.html, samana.html, buggy.html, lancha-privada.html, barco-privado.html, reservar.js, salidas.js, telefono.js, reservar.css, salidas.css, telefono.css, supabase/functions/create-reservation, supabase/functions/saona-availability, supabase/migrations/20261219042655_beditour_availability.sql.
**Funciones/componentes:** quote, create-reservation, saona-availability.
**Dependencias:** payments, notifications; APIs: create-reservation, saona-availability.
**Configuración/automatización:** Sin cron propio; rutas: /, /isla-saona, /isla-catalina, /santo-domingo, /samana, /buggy, /lancha-privada, /barco-privado.
**Tablas:** public.beditour_reservations, public.beditour_saona_capacity, beditour_private.blocks, beditour_private.cutoffs, beditour_private.last_minutes, beditour_private.notifications, beditour_private.vessels.
**Pruebas disponibles:** tests/reservas.sql, tests/catalog.py, tests/ui.py (resultados en TEST_STATUS.json).
**Pendientes / problemas:** OP-06
**Documentación existente:** supabase/README.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.

## 2026-12-20T14:14:34-04:00: Saona Vip 4 playas
Ficha /saona-vip-4-playas; migración supabase/migrations/20261220181055_beditours_saona_vip_4_playas.sql; reserva directa, capacidad independiente 999 por salida, calendario diario (todos los días desde el 29-dic-2026), festivos y cierre 23:59. Edge v19/v13 activos con JWT; formulario, total y calendario verificados en navegador real. No se hizo reserva/cobro real. VIP-01.

## 2026-12-20T14:24:10-04:00: cierre VIP-01
El propietario eligió prueba sin dinero real. Node 24 ejecutó los handlers de reserva v19 y PayPal v13 con DB/proveedor en memoria: efectivo, tarjeta y PayPal; importe US$175, tres pasajeros, rechazo de valores alterados/días inválidos/aforo, deduplicación y captura única. Sin reserva o aviso real. OP-07 conserva verificación irreversiblemente real pendiente.

## 2026-12-20T14:31:26-04:00: galería VIP
Saona VIP: galería superior de 18 fotografías y video desplegada (Cloudflare build exitoso), desplazamiento horizontal verificado en URL con ?galeria=1; itinerario, tarifas y reservas conservados. Sin gasto adicional. Prueba móvil local no disponible por falta de Chromium.

## 2026-12-20T19:29:00-04:00: I18N-01
Seis idiomas ES/EN/FR/PT/IT/DE, 90 páginas públicas, 6 páginas de pago noindex, selector y detección en portada, scripts traducidos, hreflang recíproco, sitemap internacional; se preservan IDs de excursiones, tarifas, cupos, reglas, pago y Cron. Cloudflare Workers Builds y GitHub Actions verify exitosos para 14a367b. Navegador público: portada EN, ficha VIP EN, cotización US$175 (1 adulto y 1 niño), contacto EN, cambio de selector a FR con título, tarifa US$105 y contacto FR. Growth-cycle v11 ACTIVE y archivos iguales al código, JWT conservado. No hubo reservas ni cargos reales.
Al actualizar contenidos: mantener diccionario scripts/i18n/translations.json y ejecutar build.py (Python + lxml), luego tests/catalog.py; ES es fuente canónica de código y negocio.

## DEL-01 · 21 de diciembre de 2026

Delfines usa el catálogo de hoteles en assets/delfines/hoteles.json y su copia validada en Postgres. Las tarifas internas se configuran aparte y nunca se versionan. No publicar fechas de inicio a partir de la hora de llegada. Para probar en SQL, conservar el bloque completo con ROLLBACK.

## DEL-02 · 21 de diciembre de 2026

Delfines muestra solo la hora de recogida por turno en el selector, el seguimiento, el panel y los avisos nuevos de correo y Telegram. Se conservan las rutas del proveedor y los puntos de encuentro. La hora de recogida está en la primera posición de cada turno. Dispatcher v8.

## SAM-01 · 21 de diciembre de 2026

Samaná cierra las reservas a las 20:00 del día anterior, hora de República Dominicana. Se mantienen los horarios de las otras ocho excursiones. La fuente es beditour_private.cutoffs. El calendario usa la respuesta de saona-availability.

## JET-01 · 24 de diciembre de 2026

Jet ski en Cañitas. pending = por confirmar, confirmed = aceptada, cancelled = sin disponibilidad. El cupo (5 por día y turno) y el paso a pagable los decide beditour_private.jetski_guard; no duplicar la regla en el cliente. Bot: jetski.ts y bt_notify_jetski. Para probar en SQL, usar tests/jetski.sql dentro de una transacción con ROLLBACK.
