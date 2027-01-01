# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2027-01-01T15:41:38-04:00
- Último avance: Formulario (web de pruebas): cada paso con su figurita y cada excursión con su vehículo y destino: navegación → palmera (Samaná con ballenas → ballena), Santo Domingo → Los Tres Ojos, buggy y Polaris → pista, delfines → delfín, zip line → torre, caballo → cenote, Sacred River → río. Figuras nuevas: tresojos, pista, pl…
- Avances anteriores (detalle en CHANGELOG.md):
  - 2027-01-01 · Web de pruebas: el simulador no arrancaba al publicarse (Cloudflare envuelve las funciones con `__name`) y el…
  - 2027-01-01 · Formulario: tocar un día u otro botón mientras se escribe el hotel ya no pierde el toque (la pantalla se moví…
  - 2027-01-01 · Web de pruebas: la cinta ya no tapa el formulario; delfines avisa que primero va el hotel; Samaná solo ofrece…
  - 2027-01-01 · Formulario de reserva con aspecto nuevo («el viaje»), en la web de pruebas hasta que Yoel lo apruebe: figura…
  - 2027-01-01 · Freno: la casilla también en los formularios de Isla Saona; prueba con el diseño real en los 16 formularios (…
  - 2027-01-01 · Freno automático contra reservas falsas con comprobación de persona, aviso por Telegram y reserva de correos.
- Base Git comprobada: `67936b1307b5e0332e268c0c4fa9be6fc6100214` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
