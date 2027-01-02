# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2027-01-02T01:23:17-04:00
- Último avance: Redes, segunda vuelta (19-ene a 5-feb): preguntas nuevas de las 18 excursiones en historias, carrusel y video, pedido del propietario. Samaná y barco privado vuelven a tener video (se descartaban por «bufé» y «40 %»; hay prueba). Falta escribir la tercera vuelta antes del 31-ene.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2027-01-01 · Reserva revisada en doce tamaños de pantalla (tests/solapes-reserva.py): unidades de buggy y jet ski más clar…
  - 2027-01-01 · Pasa a la oficial, aprobado por el propietario: formulario de reserva nuevo (un paso por cosa con su figurita…
  - 2027-01-01 · Delfines por su cuenta: la actividad empieza una hora después de la llegada (9:30, 11:30 y 2:10 p. m.), confi…
  - 2027-01-01 · Web de pruebas, reserva: contador encima del total con figuritas (personas, unidades y capacidad máxima, taxi…
  - 2027-01-01 · Web de pruebas, reserva: cada parada lleva la figurita de lo que se llena (personas, hotel, calendario, reloj…
  - 2027-01-01 · Delfines: recogida solo en los 90 hoteles de las hojas de Dolphin Explorer; con cualquier otro, solo por su c…
- Base Git comprobada: `270f01b3da938848781cfeb03ffea16ac26f09e4` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
