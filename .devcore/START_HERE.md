# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2027-01-01T09:31:22-04:00
- Último avance: Textos según cómo llega el cliente en todas las excursiones, buggy sin recogida fuera de zona, correo con punto de encuentro y salida desde Santo Domingo para hoteles de la capital.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2027-01-01 · City tour: textos de encuentro en Los Tres Ojos para la zona Santo Domingo y botón para hoteles de la capital.
  - 2027-01-01 · Selector de zona: recuperar los datos ya no pisa lo que el cliente tocó en un teléfono lento (lo detectó la p…
  - 2027-01-01 · Selector de zona: siete mejoras (parque desde Bayahíbe, Santo Domingo fuera de la ciudad por coordinar, datos…
  - 2027-01-01 · Guía del día publicada desde la cola: Excursiones desde Santo Domingo: Saona y Catalina en un día (/guia-excu…
  - 2026-12-31 · la publicación diaria de foto (12:30) sale en carrusel de 5 en Instagram y Facebook (pedido y aprobado por el…
  - 2026-12-31 · Guía del día publicada desde la cola: Cascadas cerca de Punta Cana: cuál visitar en un día (/guia-cascadas-ce…
- Base Git comprobada: `b57058995b1398a4347f2199a79456897e19e31d` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
