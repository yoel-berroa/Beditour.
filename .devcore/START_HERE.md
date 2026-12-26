# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-26T15:52:26-04:00
- Último avance: DEV CORE: índice del proyecto, solo en GitHub (decisión del propietario). `devcore.py dato …` busca precios, reglas y horarios; `devcore.py donde …` da el archivo y la línea en el código y la base de datos. INDICE.md se rehace solo con `refresh`. En la base de datos no se añadieron índices: aún es pequeña.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-26 · Delfines (dato del propietario): en Explorer y Excellen hay que saber nadar; Funtastic es apto para quien no…
  - 2026-12-26 · Guías: aviso por Telegram activado con permiso del propietario (la guía de cada día y, los lunes, los temas d…
  - 2026-12-26 · Buggy, corrección del propietario: para conducir hay que ser mayor de edad y tener licencia. Cambiado en la f…
  - 2026-12-26 · Cola de guías: preparada la del domingo 27 (snorkel en Punta Cana: Catalina o Saona VIP; búsqueda «snorkel in…
  - 2026-12-26 · Redes: las fotos salen completas, en el marco del estilo de su temática, con Bedi y una franja propia para el…
  - 2026-12-26 · Guías por semana (orden del propietario): cola en scripts/guias/cola, publicación diaria sin IA (.github/work…
- Base Git comprobada: `253c91f3ff053ca145bf3f4a532834bc5f597a61` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
