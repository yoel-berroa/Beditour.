# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-25T00:49:25-04:00
- Último avance: Corregido: en Delfines «Reservar ahora» no abría el formulario por un id repetido. La prueba del catálogo ahora rechaza ids repetidos.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-25 · Delfines: los turnos se llaman como en la hoja (Turno 1, 3 y 5; Bayahibe, turno único).
  - 2026-12-25 · Formulario nuevo por pasos en las 10 excursiones y seis idiomas (formulario.css, formulario.js): primero lo q…
  - 2026-12-24 · El punto de encuentro del taxi (Catalina y Santo Domingo desde Bayahibe) lleva nombre: cruce de Benerito. Avi…
  - 2026-12-24 · El aviso del taxi explica que no hay recogida directa en Bayahibe y que por eso se agrega el servicio, inclui…
  - 2026-12-24 · Catalina y Santo Domingo con hotel en Bayahibe: el taxi recoge en el hotel y deja en el punto de encuentro fi…
  - 2026-12-24 · Taxi desde Bayahibe confirmado por el propietario: Saona US$30 al muelle; Catalina y Santo Domingo US$40 a un…
- Base Git comprobada: `559bdecefd05d83014fa6244b4fe42e3a3030ce8` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
