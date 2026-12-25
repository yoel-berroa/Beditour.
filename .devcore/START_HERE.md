# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-24T23:16:35-04:00
- Último avance: Guía «Saona o Catalina» corregida: desde Bayahibe también Saona lleva taxi del hotel al puerto (confirmado por el propietario), US$30 por grupo de hasta 10, seis idiomas. El cobro ya era correcto.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-24 · Delfines: el hotel se elige antes que la fecha. La fecha se activa al elegir hotel y el calendario propio sol…
  - 2026-12-24 · Reservas con punto de encuentro: el WhatsApp y el correo al cliente ya no mencionan el hotel («hora exacta de…
  - 2026-12-24 · Puntos de encuentro (Sunix y United Petroleum): el aviso, la pantalla final, el correo y los WhatsApp dicen «…
  - 2026-12-24 · Jet ski: retirados los textos fijos sobre Cabeza de Toro y Cap Cana en precios e itinerario (orden del propie…
  - 2026-12-24 · Santo Domingo, Saona, Saona VIP, Catalina y Samaná: sin recogida en hoteles de Cap Cana. Punto de encuentro:…
  - 2026-12-24 · Jet ski: el punto de encuentro Sunix con su enlace sale en el correo de la solicitud (con botón al mapa), en…
- Base Git comprobada: `ef7dc78b90eea1c4acaf54d5b1c1b9d9d6b4706e` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
