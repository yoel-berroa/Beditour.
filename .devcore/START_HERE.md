# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T00:44:40-04:00
- Último avance: preparado (sin desplegar) el aviso por Telegram de un pago aprobado en PayPal sin terminar: `aprobado.ts`, migración y `tests/aprobado.mjs`; solo lee PayPal, nunca cobra.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · tests/parque.py reserva por los pasos del diseño nuevo («Reservar» → Seguir). Solo pruebas.
  - 2026-12-30 · rendimiento: sin saltos al cargar (diseno.js blocking=render), fotos de 320 px para las miniaturas y portada…
  - 2026-12-29 · página de Miches: tarjetas iguales a las del inicio (miches.css). En pruebas.
  - 2026-12-29 · página de Miches: cada excursión lleva «desde Miches» en su título (6 idiomas). En pruebas.
  - 2026-12-29 · página /excursiones-desde-miches (6 idiomas), tarjeta de acceso al elegir Miches y enlace en el pie del inici…
  - 2026-12-29 · Rama `pruebas` (orden del propietario): en el inicio se ocultan las categorías sin excursiones desde el lugar…
- Base Git comprobada: `2a509c496f7bc2d0a68a5e0391397902b7765090` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
