# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-29T17:30:20-04:00
- Último avance: SEO y competencia (orden del propietario): el jet ski y las actividades del parque entran en las palabras que se consultan cada lunes en Bing y en el estudio de los martes, con tres búsquedas por turno para que ninguna excursión quede fuera.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-29 · Estadísticas de visitas (pedido del propietario): el origen (Google, redes, IA…) se conserva al pasar de pági…
  - 2026-12-29 · Páginas en inglés de Isla Saona: la portada del video ya es la inglesa (se cargaba la española).
  - 2026-12-29 · Santo Domingo desde Punta Cana: video explicativo en inglés hecho (guion `ciudad_punta_cana_en`), mismos dato…
  - 2026-12-29 · Comentarios: el largo del enlace se comprueba aparte (límite de Postgres).
  - 2026-12-29 · Redes, tres mejoras (orden del propietario): aviso por Telegram de comentarios nuevos en Instagram, Facebook…
  - 2026-12-29 · Redes (orden del propietario): un archivo se borra solo cuando salió en todas las redes programadas (`bt_soci…
- Base Git comprobada: `fd84e3bee9262148193e497eef59845025850244` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
