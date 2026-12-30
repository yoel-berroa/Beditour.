# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T08:35:41-04:00
- Último avance: botón «Enviarle cuánto paga» en la ficha del bot: mensaje en el idioma del cliente para mandarlo por WhatsApp.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · pagos devueltos en PayPal: aviso por Telegram, «reembolsado» en la ficha del bot y ventas descontadas; solo l…
  - 2026-12-30 · seis pruebas de reservas puestas al día con el diseño actual (formulario sin la capa por pasos, pregunta «¿Có…
  - 2026-12-30 · en iPhone, el primer toque en «Continuar» del paso de datos ya no se pierde.
  - 2026-12-30 · Siete videos explicativos en YouTube y en su página (aprobados por el propietario): Saona VIP e Isla Catalina…
  - 2026-12-30 · el recorrido de botones sigue los cuatro pasos del diseño nuevo y puede correr como iPhone, Android o computa…
  - 2026-12-30 · preparado (sin desplegar) el aviso por Telegram de un pago aprobado en PayPal sin terminar: `aprobado.ts`, mi…
- Base Git comprobada: `c6176f1b032d008dbf6449c322eb728d660280f5` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
