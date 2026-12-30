# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-29T23:48:31-04:00
- Último avance: página /excursiones-desde-miches (6 idiomas), tarjeta de acceso al elegir Miches y enlace en el pie del inicio. En pruebas.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-29 · Rama `pruebas` (orden del propietario): en el inicio se ocultan las categorías sin excursiones desde el lugar…
  - 2026-12-29 · Rama `pruebas` (orden del propietario): cuarto botón «Miches» en «¿Dónde te hospedas?» con figurita de montañ…
  - 2026-12-29 · inicio: con «Todas» se muestran todas las excursiones del lugar elegido (se quitó el límite de seis y el botó…
  - 2026-12-29 · `social-cycle` puede corregir el texto de un video ya publicado en Facebook (`pie`); Saona VIP todos los días…
  - 2026-12-29 · diseño nuevo publicado en beditours.com con autorización del propietario (inicio, excursiones, guías, reseñas…
  - 2026-12-29 · mensajes más fáciles de leer (correos, Telegram y WhatsApp): estilo común en `carta.ts`, datos por bloques, u…
- Base Git comprobada: `063217f88780ea3bcf435b2b8d9ca45b2bb19866` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
