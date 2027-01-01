# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2027-01-01T12:54:29-04:00
- Último avance: Adventure Park: quien va directo ve la hora de llegada y de inicio de cada turno (web, correo, WhatsApp y aviso del propietario).
- Avances anteriores (detalle en CHANGELOG.md):
  - 2027-01-01 · Lista de hoteles ampliada (general 204, capital 91); parque y delfines aceptan hoteles sin hora y fuera de la…
  - 2027-01-01 · Selector de zona: se vuelve a preguntar a los 7 días (antes 30).
  - 2027-01-01 · Tarjetas desde Santo Domingo: el aviso del mínimo de 6 dice también que al muelle no hay mínimo.
  - 2027-01-01 · /hoy: primero la excursión del día, según la programación; antes mandaba el último video.
  - 2027-01-01 · Avisos: el bloque de quien llega por su cuenta ya no se titula «Recogida»; la recogida por coordinar dice la…
  - 2027-01-01 · Textos según cómo llega el cliente en todas las excursiones, buggy sin recogida fuera de zona, correo con pun…
- Base Git comprobada: `da87445c5cfbcc04cea9605eabe5e4668ea109e8` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
