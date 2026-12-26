# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-26T15:20:11-04:00
- Último avance: Buggy, corrección del propietario: para conducir hay que ser mayor de edad y tener licencia. Cambiado en la ficha, preguntas frecuentes, seis idiomas, videos, redes y aviso de Google Maps. Respuestas revisadas para que contesten su pregunta («ropa que no te importe ensuciar»).
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-26 · Cola de guías: preparada la del domingo 27 (snorkel en Punta Cana: Catalina o Saona VIP; búsqueda «snorkel in…
  - 2026-12-26 · Redes: las fotos salen completas, en el marco del estilo de su temática, con Bedi y una franja propia para el…
  - 2026-12-26 · Guías por semana (orden del propietario): cola en scripts/guias/cola, publicación diaria sin IA (.github/work…
  - 2026-12-26 · Fotos: retoque a medida (scripts/video/estilos/retoque.py): mide cada foto y corrige solo lo que le falta en…
  - 2026-12-26 · Guías por semana (orden del propietario): cola en scripts/guias/cola, publicación diaria sin IA (.github/work…
  - 2026-12-26 · Redes, sin trabas (autorizado por el propietario): una prueba privada a medias ya no bloquea los videos en In…
- Base Git comprobada: `9afa18dc94ad898d50d1ddf92608543aa3d07192` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
