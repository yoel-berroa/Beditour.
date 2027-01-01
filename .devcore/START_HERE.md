# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2027-01-01T16:19:41-04:00
- Último avance: Formulario (web de pruebas): hotel, día y turno en pasos separados (5 pasos; 6 si hay turnos), siempre con «Continuar». Paradas del camino propias de cada excursión. Al volver atrás, late y brilla la figurita del paso donde se quedó. Números internos: 1 elegir, 2 hotel, 3 día, 4 turno, 5 datos, 6 pago, 7 listo.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2027-01-01 · Formulario (web de pruebas): lo que falta se dice encima del campo, no con el globo del navegador, que tapaba…
  - 2027-01-01 · Formulario (web de pruebas): cada paso con su figurita y cada excursión con su vehículo y destino: navegación…
  - 2027-01-01 · Web de pruebas: el simulador no arrancaba al publicarse (Cloudflare envuelve las funciones con `__name`) y el…
  - 2027-01-01 · Formulario: tocar un día u otro botón mientras se escribe el hotel ya no pierde el toque (la pantalla se moví…
  - 2027-01-01 · Web de pruebas: la cinta ya no tapa el formulario; delfines avisa que primero va el hotel; Samaná solo ofrece…
  - 2027-01-01 · Formulario de reserva con aspecto nuevo («el viaje»), en la web de pruebas hasta que Yoel lo apruebe: figura…
- Base Git comprobada: `2f392e14013387aa6ee2030f906a17fe81f289ca` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
