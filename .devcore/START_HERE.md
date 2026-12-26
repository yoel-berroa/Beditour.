# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-26T09:05:17-04:00
- Último avance: El aviso de /?no-contar=1 (y =0) desaparece a los 5 segundos, seis idiomas (orden del propietario). La exclusión de estadísticas no cambia.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-26 · Revisión de botones y precios (orden del propietario): GitHub recorre cada día la web publicada como un clien…
  - 2026-12-26 · Revisión diaria de reservas a las 6:00 RD (orden del propietario): cuarto trabajo Cron, beditours-revision-re…
  - 2026-12-26 · Panel que expulsaba al entrar: faltaba el permiso de lectura de las tres columnas de jet ski (migración 20261…
  - 2026-12-26 · Guía nueva «Qué llevar a Punta Cana» (/guia-que-llevar-a-punta-cana), seis idiomas, tema fijado por el propie…
  - 2026-12-25 · Aviso de la tasa del dólar por Telegram (orden del propietario): la ficha de Google Maps lleva los precios en…
  - 2026-12-25 · Avisos sin cola de un minuto (orden del propietario): al terminar una tanda arranca la siguiente (bt_notify.c…
- Base Git comprobada: `34ed7befb94b96b7d7fc54d3c6be776c5a58fad0` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
