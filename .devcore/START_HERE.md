# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2027-01-02T12:34:36-04:00
- Último avance: Web de pruebas, tarjetas del inicio: foto más grande, una línea de texto, hasta cuatro figuritas con su palabra (`TARJETA` en scripts/figuras.py), duración donde se conoce, sello en la foto y a todo color antes de elegir zona. Pendiente del visto bueno del propietario.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2027-01-02 · Barra de arriba: el logo y «Beditours» llevan al inicio en su idioma; se esconde al bajar, vuelve al subir un…
  - 2027-01-02 · YouTube Shorts: el video diario de las 7:30 p. m. se sube también a YouTube, en público, cuando sale en Insta…
  - 2027-01-02 · Paleta de la página ordenada, aprobada por el propietario y directa en la oficial: coral solo para reservar,…
  - 2027-01-02 · Guía del día publicada desde la cola: Cenotes en Punta Cana: dónde bañarte y cómo visitarlos (/guia-cenotes-e…
  - 2027-01-02 · YouTube: un video que ya está en el canal se puede pasar a público sin volver a subirlo (tests/youtube.mjs).
  - 2027-01-02 · Ocho videos explicativos en inglés en YouTube y en sus páginas: Catalina (Bayahíbe y Santo Domingo), Samaná d…
- Base Git comprobada: `ca5e7fb1b68080d4f2441a45b4dc177c64a8b2b5` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
