# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-24T20:19:22-04:00
- Último avance: Jet ski: sin recogida en hoteles de Cabeza de Toro y Cap Cana; el cliente va por su cuenta a un punto de encuentro. Aviso en precios e itinerario, aviso automático al elegir un hotel de esas zonas y nota en Observaciones para el propietario. Solo en esta excursión.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-24 · Título visible del jet ski: «Jet ski en Cañitas desde Punta Cana» en la ficha y la portada, seis idiomas. El…
  - 2026-12-24 · Añadido al repositorio el registro de los canales de IA de «¿Cómo nos encontraste?», ya aplicado en la base.…
  - 2026-12-24 · Corregidas las reservas que fallaban al guardar por el precio del transporte: Saona, Saona VIP, Catalina y Sa…
  - 2026-12-24 · Nueva excursión Jet ski en Cañitas (/jet-ski-punta-cana, seis idiomas, 7 fotos y 6 videos). Single US$190 y d…
  - 2026-12-24 · Transporte obligatorio y sin opción por defecto en Catalina, Saona y Saona VIP, para que el cliente no pase p…
  - 2026-12-24 · Punto de encuentro claro para quien va por su cuenta al muelle (transport=own). Antes la reserva guardaba y m…
- Base Git comprobada: `9fc1a652e80442bf8244c7f2726304a31f03a023` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
