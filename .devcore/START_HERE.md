# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-28T09:54:35-04:00
- Último avance: Delfines por su cuenta: horas de check-in en el parque confirmadas por el propietario (8:30, 10:30 y 1:10 p. m.; antes la última decía 1:45). Ya no es una recomendación: «Tienes que estar en el parque a las…». Web en seis idiomas, formulario, correo, WhatsApp y bot. Sin cambios para quien se recoge en el hotel.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-28 · Isla Saona VIP: hechos los tres videos explicativos en español (Punta Cana, Bayahíbe y Santo Domingo), con ma…
  - 2026-12-28 · Videos explicativos: orden del propietario de crear los 14 que faltan en español (ocho excursiones, uno por l…
  - 2026-12-28 · Guía del día publicada desde la cola: Mejor época para ir a Punta Cana, mes a mes y según la excursión (/guia…
  - 2026-12-28 · Guías de la semana: siete en la cola, en seis idiomas y con guion de video (28-dic a 3-ene). Búsquedas elegid…
  - 2026-12-28 · Delfines: hechos los tres videos explicativos en español (Funtastic, Explorer y Royal Excellence), con dibujo…
  - 2026-12-28 · Favicon nuevo: la cara de Bedi con sombrero sobre el azul del logo (`icono.svg`, `favicon.ico`, `apple-touch-…
- Base Git comprobada: `a44d000cb124f3c2cdf6d8185fa1e0bdfa168677` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
