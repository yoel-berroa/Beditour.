# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-24T23:28:33-04:00
- Último avance: El aviso del taxi explica que no hay recogida directa en Bayahibe y que por eso se agrega el servicio, incluido en el total. Solo con hoteles de Bayahibe: Catalina y Santo Domingo (punto de encuentro con enlace), Saona y Saona VIP (muelle). Web, correo y WhatsApp, seis idiomas.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-24 · Catalina y Santo Domingo con hotel en Bayahibe: el taxi recoge en el hotel y deja en el punto de encuentro fi…
  - 2026-12-24 · Taxi desde Bayahibe confirmado por el propietario: Saona US$30 al muelle; Catalina y Santo Domingo US$40 a un…
  - 2026-12-24 · Taxi desde Bayahibe aclarado por el propietario: en Saona lleva del hotel al puerto; en Catalina y Santo Domi…
  - 2026-12-24 · Guía «Saona o Catalina» corregida: desde Bayahibe también Saona lleva taxi del hotel al puerto (confirmado po…
  - 2026-12-24 · Delfines: el hotel se elige antes que la fecha. La fecha se activa al elegir hotel y el calendario propio sol…
  - 2026-12-24 · Reservas con punto de encuentro: el WhatsApp y el correo al cliente ya no mencionan el hotel («hora exacta de…
- Base Git comprobada: `6ca0499c359db65d7a065785fec2dd6d2344f9d4` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
