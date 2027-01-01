# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2027-01-01T14:28:39-04:00
- Último avance: Formulario de reserva con aspecto nuevo («el viaje»), en la web de pruebas hasta que Yoel lo apruebe: figura que avanza hacia la palmera, días de un toque, resumen de lo elegido, boleto primero en el pago y mismas opciones de pago en delfines. Sin cambios de precios ni reglas. Título de hotel de delfines traducido en…
- Avances anteriores (detalle en CHANGELOG.md):
  - 2027-01-01 · Freno: la casilla también en los formularios de Isla Saona; prueba con el diseño real en los 16 formularios (…
  - 2027-01-01 · Freno automático contra reservas falsas con comprobación de persona, aviso por Telegram y reserva de correos.
  - 2027-01-01 · Adventure Park: quien va directo ve la hora de llegada y de inicio de cada turno (web, correo, WhatsApp y avi…
  - 2027-01-01 · Lista de hoteles ampliada (general 204, capital 91); parque y delfines aceptan hoteles sin hora y fuera de la…
  - 2027-01-01 · Selector de zona: se vuelve a preguntar a los 7 días (antes 30).
  - 2027-01-01 · Tarjetas desde Santo Domingo: el aviso del mínimo de 6 dice también que al muelle no hay mínimo.
- Base Git comprobada: `8cbac58f20b1ac8672ecf3473983291bc9d93ed2` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
