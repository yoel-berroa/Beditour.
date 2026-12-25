# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-24T21:59:30-04:00
- Último avance: Reservas con punto de encuentro: el WhatsApp y el correo al cliente ya no mencionan el hotel («hora exacta de recogida desde el punto de encuentro»). Todas las excursiones con punto de encuentro, seis idiomas.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-24 · Puntos de encuentro (Sunix y United Petroleum): el aviso, la pantalla final, el correo y los WhatsApp dicen «…
  - 2026-12-24 · Jet ski: retirados los textos fijos sobre Cabeza de Toro y Cap Cana en precios e itinerario (orden del propie…
  - 2026-12-24 · Santo Domingo, Saona, Saona VIP, Catalina y Samaná: sin recogida en hoteles de Cap Cana. Punto de encuentro:…
  - 2026-12-24 · Jet ski: el punto de encuentro Sunix con su enlace sale en el correo de la solicitud (con botón al mapa), en…
  - 2026-12-24 · Jet ski: con hotel en Cabeza de Toro o Cap Cana, la reserva guarda la estación Sunix con su enlace como lugar…
  - 2026-12-24 · Jet ski: punto de encuentro fijado por el propietario para Cabeza de Toro y Cap Cana: estación de combustible…
- Base Git comprobada: `6c12f3bf418f29e34561b5688e4669888c341f57` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
