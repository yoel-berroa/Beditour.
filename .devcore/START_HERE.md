# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-29T15:34:46-04:00
- Último avance: Lancha y barco privados: «Tu excursión privada incluye» dice que la entrada al parque nacional va incluida si eligen Isla Saona (respuesta del propietario), en seis idiomas. Catamarán compartido descartado; cenotes, más adelante.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-29 · Competencia semanal: `/lancha-privada` con título y descripción nuevos («Lancha privada a Saona o Catalina de…
  - 2026-12-29 · Foto del guía por reserva (orden del propietario; antes por excursión): Telegram da un enlace por cliente, él…
  - 2026-12-29 · Las fotos de asistencia duran 180 días, el plazo de PayPal para reclamar (orden del propietario; antes 7 mese…
  - 2026-12-29 · Fotos de asistencia como prueba para PayPal (orden del propietario): el cliente se toma una selfie al termina…
  - 2026-12-29 · Página `/hoy` para el enlace del perfil de Instagram y TikTok (`/hoy?r=tiktok`); Facebook no la usa, su botón…
  - 2026-12-29 · Resumen de redes por Telegram cada lunes a las 9:00 (pedido por el propietario): vistas por red, lo mejor, vi…
- Base Git comprobada: `19e7383772ecf8647b428f6594be453014c2d6e6` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
