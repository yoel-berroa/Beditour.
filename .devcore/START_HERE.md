# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-27T10:07:54-04:00
- Último avance: Inicio (aprobado por el propietario con muestra): Isla Saona y Catalina en una tarjeta cada una, con «Elige desde dónde sales» y «+ taxi» en Bayahíbe; delfines justo después del buggy. Las páginas por salida siguen con sus enlaces. Seis idiomas. Faltan por decidir: reseñas arriba, portada con foto, idiomas en un botón…
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-27 · tests/catalog.py vuelve a funcionar sin lxml (validación incremental en verde).
  - 2026-12-27 · Guías y videos (orden del propietario): los precios de las guías publicadas se actualizan solos al cambiar un…
  - 2026-12-27 · Videos sin precios (orden del propietario): ni en la voz, ni en pantalla, ni en la descripción; guiones compl…
  - 2026-12-27 · Guía del día publicada desde la cola: Snorkel en Punta Cana: dónde hacerlo y qué excursión elegir (/guia-snor…
  - 2026-12-27 · Delfines: el WhatsApp al cliente dice la hora de recogida del turno confirmado, pedido o propuesto (el correo…
  - 2026-12-26 · Adventure Park: el correo y el WhatsApp al cliente dicen la hora exacta de recogida cuando el hotel está en l…
- Base Git comprobada: `492ffd62fe21e9df2e9edc0956aa848158cd129b` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
