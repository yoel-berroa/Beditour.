# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-24T19:11:25-04:00
- Último avance: Añadido al repositorio el registro de los canales de IA de «¿Cómo nos encontraste?», ya aplicado en la base. tests/como-nos-encontro.mjs vuelve a pasar. Primera solicitud de jet ski recibida por la web, con sus tres avisos aceptados; falta la respuesta del propietario.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-24 · Corregidas las reservas que fallaban al guardar por el precio del transporte: Saona, Saona VIP, Catalina y Sa…
  - 2026-12-24 · Nueva excursión Jet ski en Cañitas (/jet-ski-punta-cana, seis idiomas, 7 fotos y 6 videos). Single US$190 y d…
  - 2026-12-24 · Transporte obligatorio y sin opción por defecto en Catalina, Saona y Saona VIP, para que el cliente no pase p…
  - 2026-12-24 · Punto de encuentro claro para quien va por su cuenta al muelle (transport=own). Antes la reserva guardaba y m…
  - 2026-12-24 · Se elimina el adelanto del 10% (muy tedioso para el cliente). Ahora quien va por su cuenta al muelle paga com…
  - 2026-12-24 · Adelanto del 10% para quien va por su cuenta al muelle (transport=own) en Catalina, Saona y Saona VIP. Aparta…
- Base Git comprobada: `f81064c8caebbc2a056a4c901153d3bac5e04b83` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
