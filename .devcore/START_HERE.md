# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-27T11:24:16-04:00
- Último avance: Nueva salida: Isla Catalina desde Santo Domingo (`/isla-catalina-desde-santo-domingo`), con las reglas de Saona desde Santo Domingo; enlaces cruzados entre las tres salidas, tarjeta del inicio, base de datos, revisión diaria y estadísticas.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-27 · Nombre Beditours también en la pantalla de PayPal y en los avisos de reserva y pago del servidor; correos, Te…
  - 2026-12-27 · Foto intermedia de 700 px para el celular y regla de Cloudflare «Portada en el idioma del cliente» (302 en `/…
  - 2026-12-27 · Rediseño aprobado por el propietario en todas las páginas y los seis idiomas: portada con foto y promesas, id…
  - 2026-12-27 · Inicio (aprobado por el propietario con muestra): Isla Saona y Catalina en una tarjeta cada una, con «Elige d…
  - 2026-12-27 · tests/catalog.py vuelve a funcionar sin lxml (validación incremental en verde).
  - 2026-12-27 · Guías y videos (orden del propietario): los precios de las guías publicadas se actualizan solos al cambiar un…
- Base Git comprobada: `e01349a85926ee83dd8e5eaefe60440d4f93bb1c` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
