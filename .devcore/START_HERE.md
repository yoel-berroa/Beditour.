# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-29T20:27:52-04:00
- Último avance: Rama `pruebas` (orden del propietario): tarjeta de reseñas del inicio (una corta que rota) y ventana con las 11 elegidas, «Reservar ahora» y enlace a Google Maps en pestaña nueva. La nota de Google va en `NOTA` de `diseno.js` y no se enseña hasta que el propietario dé la real.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-29 · Rama `pruebas` (orden del propietario): guías por dentro (índice, figuritas, tablas en tarjetas, preguntas pl…
  - 2026-12-29 · Rama `pruebas` (orden del propietario): guías con tarjeta propia (foto, tema, figurita y botón), filtro por t…
  - 2026-12-29 · Rama `pruebas` (orden del propietario): la figurita de Bayahíbe es su faro, en el inicio y en la reserva. Fal…
  - 2026-12-29 · Rama `pruebas` (orden del propietario): figurita y texto juntos en itinerario, listas, precios, reserva y pre…
  - 2026-12-29 · Rama `pruebas` (órdenes del propietario): tarjetas del inicio con el tamaño de la web real; figuritas propias…
  - 2026-12-29 · Rama `pruebas` (orden del propietario): en las excursiones, foto de portada arriba y las demás debajo en un c…
- Base Git comprobada: `27bcbc2f2dad7dae30cb6531a3eb6dcda114140a` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
