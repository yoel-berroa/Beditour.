# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-29T17:01:24-04:00
- Último avance: Santo Domingo desde Punta Cana: video explicativo en inglés hecho (guion `ciudad_punta_cana_en`), mismos datos y escenas que el español; 23 de 28 frases exactas en la comprobación de voz y el resto se entiende. En la rama `videos-youtube`, con portada y subtítulos; espera el visto bueno del propietario para subirlo y…
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-29 · Comentarios: el largo del enlace se comprueba aparte (límite de Postgres).
  - 2026-12-29 · Redes, tres mejoras (orden del propietario): aviso por Telegram de comentarios nuevos en Instagram, Facebook…
  - 2026-12-29 · Redes (orden del propietario): un archivo se borra solo cuando salió en todas las redes programadas (`bt_soci…
  - 2026-12-29 · Reservas de Saona, Saona VIP y Catalina (pedido del propietario, tras una reserva con hotel y muelle a la vez…
  - 2026-12-29 · Lancha y barco privados: «Tu excursión privada incluye» dice que la entrada al parque nacional va incluida si…
  - 2026-12-29 · Competencia semanal: `/lancha-privada` con título y descripción nuevos («Lancha privada a Saona o Catalina de…
- Base Git comprobada: `bb7751bf154b4a0394dc907fb09d1e0caa10a490` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
