# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T17:23:05-04:00
- Último avance: Hotel de la lista o «no está en la lista» (recogida por coordinar, sin pagar); hotel de otra salida no deja enviar y lleva a la salida correcta con los datos puestos.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · quien elige otro lugar ve «…, tú eliges cómo llegar» y el punto de salida (muelle de Bayahíbe o La Romana; je…
  - 2026-12-30 · delfines, se quita la hora de inicio del programa de correos, WhatsApp, Telegram, preguntas frecuentes y pane…
  - 2026-12-30 · delfines, quien va por su cuenta ve solo la hora de llegada al parque en el formulario (sin la hora en que em…
  - 2026-12-30 · «otro lugar» (y zonas sin recogida): se elige una sola vez cómo llegar; queda una línea con «Cambiar» y la re…
  - 2026-12-30 · cada zona ve solo sus excursiones (sin bloque de recogida por coordinar); «otro lugar» ve todas y elige coord…
  - 2026-12-30 · quien entra directo a una excursión desde otra zona va a la salida de su zona.
- Base Git comprobada: `0cbe711315e03b138a03fd9cec9be88f9238adf0` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
