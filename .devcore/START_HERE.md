# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-29T19:08:38-04:00
- Último avance: Rama `pruebas` (órdenes del propietario): tarjetas del inicio con el tamaño de la web real; figuritas propias (`figuras.svg`) de lo que incluye cada excursión en tarjetas y páginas; check verde, equis y aviso amarillo; lista de hoteles siempre por encima del teclado. Falta su aprobación.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-29 · Rama `pruebas` (orden del propietario): en las excursiones, foto de portada arriba y las demás debajo en un c…
  - 2026-12-29 · Rama `pruebas` (orden del propietario): web de pruebas aparte (Worker `beditours-pruebas`, `scripts/pruebas/`…
  - 2026-12-29 · Samaná desde Punta Cana: video explicativo en inglés hecho (guion `samana_punta_cana_en`), mismos datos y esc…
  - 2026-12-29 · Bot, informe de visitas: si Cloudflare contesta vacío, se vuelve a preguntar hasta tres veces y, si sigue igu…
  - 2026-12-29 · SEO: la revisión ya no toma por error la ficha del video explicativo de una página (falsa alarma en Isla Saon…
  - 2026-12-29 · Una excursión nueva entra sola en el SEO (orden del propietario): `scripts/seo/excursiones.py` saca la lista…
- Base Git comprobada: `1912dd24b2cd2ee2b4a06645b48f7b2848be0e93` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
