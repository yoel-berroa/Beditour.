# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-29T08:56:34-04:00
- Último avance: Las fotos de asistencia duran 180 días, el plazo de PayPal para reclamar (orden del propietario; antes 7 meses). Con una reclamación abierta, o cerrada hace menos de 30 días, se conservan. El borrado va tras cada lectura correcta de reclamaciones. Texto del cliente al día en seis idiomas.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-29 · Fotos de asistencia como prueba para PayPal (orden del propietario): el cliente se toma una selfie al termina…
  - 2026-12-29 · Página `/hoy` para el enlace del perfil de Instagram y TikTok (`/hoy?r=tiktok`); Facebook no la usa, su botón…
  - 2026-12-29 · Resumen de redes por Telegram cada lunes a las 9:00 (pedido por el propietario): vistas por red, lo mejor, vi…
  - 2026-12-29 · Las redes aprenden de sus resultados (orden del propietario): cada semana `bt_social.aprender()` compara cada…
  - 2026-12-29 · Redes: foto y video caducan a las 12 horas y no se crean imágenes de fechas pasadas, para que lo atrasado no…
  - 2026-12-29 · Almacén de redes sin fallos de subida: freno en 250 MB (decidido por el propietario) del 1 GB gratis; el arch…
- Base Git comprobada: `401158f7756c9a50f17ba82bc2b1f37056c5b2e5` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
