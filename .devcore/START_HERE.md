# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-25T09:10:54-04:00
- Último avance: Aviso de Search Console en fragmentos de producto: 11 válidos, 0 errores, 3 campos opcionales. Se añade availability en Saona, Saona VIP, Catalina y Santo Domingo (seis idiomas). aggregateRating y review se dejan vacíos a propósito: las normas de Google no permiten usar ahí reseñas traídas de Google Maps.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-25 · Estrategia SEO por etapas (orden del propietario): primero huecos, después de frente. seo_phase() calcula la…
  - 2026-12-25 · Competencia y aprendizaje (orden del propietario): tablas bt_growth.rivals, rival_gaps y rival_reports, medic…
  - 2026-12-25 · Tema fijado para el 26-dic: guía «Qué llevar a Punta Cana», lista en la rama guia-que-llevar-a-punta-cana. Fa…
  - 2026-12-25 · Guía nueva «Excursión a Isla Saona: ¿clásica, VIP o privada?» (/guia-excursion-isla-saona-clasica-vip-o-priva…
  - 2026-12-25 · Tarjetas para compartir enlaces (WhatsApp y redes): 11 imágenes JPG de 1200×630 en assets/compartir, para ini…
  - 2026-12-25 · Bot, visitas de la web: botón «Ayer» (día completo en hora dominicana, con el formulario de reserva de ese dí…
- Base Git comprobada: `b5632c3e930674ba0e0076815e434b5ce9a2b3ae` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
