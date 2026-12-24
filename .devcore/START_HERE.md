# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-24T09:35:08-04:00
- Último avance: Reservas: número de habitación opcional en las nueve fichas y seis idiomas (columna room). Sale en el aviso al propietario, el panel y el texto del chofer; no va en los correos al cliente. El propietario puede agregarla o cambiarla después desde el bot o el panel (contact.room, con prioridad).
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-24 · Recogida: tercera opción, punto de encuentro exacto (dirección, enlace de mapa o ubicación compartida en Tele…
  - 2026-12-24 · Chofer: el texto lleva el monto a cobrar en efectivo en la recogida; si ya está pagado o es privada, indica q…
  - 2026-12-24 · Recogida: el propietario elige lobby o entrada principal (bot y panel); va en el mensaje al cliente en seis i…
  - 2026-12-24 · DEV CORE se actualiza sola: `refresh` saca el estado del historial y de Git, `inicio` avisa de cambios sin an…
  - 2026-12-24 · Bot: «De dónde vienen los clientes» (menú y /canales) con reservas, pagadas y dinero recibido por canal en 7…
  - 2026-12-24 · Reservas: pregunta opcional «¿Cómo nos encontraste?» en las nueve fichas y seis idiomas (Facebook, Instagram,…
- Base Git comprobada: `55213599277f38d848a2826f0854363b34801851` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
