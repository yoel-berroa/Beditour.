# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-27T07:49:57-04:00
- Último avance: Videos sin precios (orden del propietario): ni en la voz, ni en pantalla, ni en la descripción; guiones completados con datos publicados, preguntas sobre precios fuera de la lista y prueba que lo impide. Se rehacen los dos programados que lo decían (vehículos y Saona VIP en inglés).
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-27 · Guía del día publicada desde la cola: Snorkel en Punta Cana: dónde hacerlo y qué excursión elegir (/guia-snor…
  - 2026-12-27 · Delfines: el WhatsApp al cliente dice la hora de recogida del turno confirmado, pedido o propuesto (el correo…
  - 2026-12-26 · Adventure Park: el correo y el WhatsApp al cliente dicen la hora exacta de recogida cuando el hotel está en l…
  - 2026-12-26 · Adventure Park: la lista de hoteles solo tiene los 96 de la hoja del parque, por orden del propietario (se qu…
  - 2026-12-26 · Adventure Park: al elegir hotel de la lista y turno, el formulario dice «Te recogemos a las …» con la hora de…
  - 2026-12-26 · Buggy directo al rancho: el enlace es un punto en el mapa (coordenadas), sin la ficha ni el nombre de ninguna…
- Base Git comprobada: `8cb4702d244c76a81c8354f0f3da047331a6d108` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
