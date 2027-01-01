# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2027-01-01T18:40:59-04:00
- Último avance: Web de pruebas, reserva: cada parada lleva la figurita de lo que se llena (personas, hotel, calendario, reloj, carné y tarjeta), el cable del zip line es recto y más bajo, y el calendario completo aparece en su paso.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2027-01-01 · Delfines: recogida solo en los 90 hoteles de las hojas de Dolphin Explorer; con cualquier otro, solo por su c…
  - 2027-01-01 · Adventure Park: recogida solo en los 96 hoteles de la hoja del parque; con cualquier otro, la única opción es…
  - 2027-01-01 · Formulario (web de pruebas), revisión de las 27 reservas: «Recógeme / por mi cuenta» solo en el paso del hote…
  - 2027-01-01 · Formulario (web de pruebas): hotel, día y turno en pasos separados (5 pasos; 6 si hay turnos), siempre con «C…
  - 2027-01-01 · Formulario (web de pruebas): lo que falta se dice encima del campo, no con el globo del navegador, que tapaba…
  - 2027-01-01 · Formulario (web de pruebas): cada paso con su figurita y cada excursión con su vehículo y destino: navegación…
- Base Git comprobada: `1e0923631b09a306e21782ef4faf49c14d467447` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
