# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T11:10:49-04:00
- Último avance: Lancha y barco privados, el transporte incluido se anuncia desde las cuatro zonas, con posible extra desde otro lugar (web de pruebas).
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · Inicio, desde «otro lugar» todas las excursiones avisan que la recogida puede tener un extra (web de pruebas).
  - 2026-12-30 · Inicio, lancha y barco privados desde «otro lugar» avisan del extra y dejan reservar o escribir (web de prueb…
  - 2026-12-30 · Inicio, desde «otro lugar» todas (salvo barco privado) ofrecen cuadrar el traslado; donde se puede, también i…
  - 2026-12-30 · Inicio, en «otro lugar» lancha y barco privados abren directo porque incluyen recogida en cualquier hotel (we…
  - 2026-12-30 · Inicio, «Estoy en otro lugar» muestra todas las excursiones y ofrece cuadrar la recogida por WhatsApp (web de…
  - 2026-12-30 · Inicio, «Empieza aquí» pasa a texto suave, separado y con flecha hacia las zonas (web de pruebas).
- Base Git comprobada: `a1f25a632fc26322d0a4490b1e6d69a989793cf5` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
