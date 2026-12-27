# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-26T23:49:32-04:00
- Último avance: Adventure Park: al elegir hotel de la lista y turno, el formulario dice «Te recogemos a las …» con la hora del horario del parque, igual que delfines. Sin hora en la lista se mantiene el aviso de WhatsApp.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-26 · Buggy directo al rancho: el enlace es un punto en el mapa (coordenadas), sin la ficha ni el nombre de ninguna…
  - 2026-12-26 · Buggy directo al rancho: el cliente recibe la ubicación en Google Maps al reservar (web, correo y WhatsApp).…
  - 2026-12-26 · Buggy (Macao y Cenote Taíno): el cliente elige recogida en el hotel o ir directo al rancho, al mismo precio.…
  - 2026-12-26 · Páginas por lugar de salida: Saona desde Santo Domingo y desde Bayahíbe, y Catalina desde Bayahíbe, con las r…
  - 2026-12-26 · Guías, botones y preguntas usan los nombres nuevos (Isla Saona VIP, excursión a Santo Domingo). El nombre int…
  - 2026-12-26 · Nombres visibles nuevos, aprobados por el propietario, en Saona, Saona VIP, Catalina, Santo Domingo, Samaná,…
- Base Git comprobada: `4632966a123935a82375d472264e90aa85c9079b` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
