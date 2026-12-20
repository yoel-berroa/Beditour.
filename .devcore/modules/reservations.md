# Reservas y catálogo
**Responsabilidad:** Disponibilidad, cupos, precios, formularios, privadas y catálogo
**Estado:** Código localizado; despliegue de función comprobado cuando aplica; operación integral no revalidada. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Fecha de modificación individual no consultada.
**Archivos:** index.html, isla-saona.html, isla-catalina.html, santo-domingo.html, samana.html, buggy.html, lancha-privada.html, barco-privado.html, reservar.js, salidas.js, telefono.js, reservar.css, salidas.css, telefono.css, supabase/functions/create-reservation, supabase/functions/saona-availability, supabase/migrations/20261219042655_beditour_availability.sql.
**Funciones/componentes:** quote, create-reservation, saona-availability.
**Dependencias:** payments, notifications; APIs: create-reservation, saona-availability.
**Configuración/automatización:** Sin cron propio; rutas: /, /isla-saona, /isla-catalina, /santo-domingo, /samana, /buggy, /lancha-privada, /barco-privado.
**Tablas:** public.beditour_reservations, public.beditour_saona_capacity, beditour_private.blocks, beditour_private.cutoffs, beditour_private.last_minutes, beditour_private.notifications, beditour_private.vessels.
**Pruebas disponibles:** tests/reservas.sql, tests/catalog.py, tests/ui.py (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** OP-03.
**Documentación existente:** supabase/README.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
