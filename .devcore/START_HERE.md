# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T10:17:49-04:00
- Último avance: inicio, la zona de hospedaje: botones que laten, «Estoy en otro lugar» (solo las que admiten ir por su cuenta), excursiones apagadas hasta elegir, se recuerda, preguntita «¿Desde dónde sales?» al tocar sin elegir y aviso si no recoge en esa zona; en la web de pruebas.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · publicada beditours.com/hoy con el diseño nuevo (tarjeta grande con figuritas y botón coral, el resto en dos…
  - 2026-12-30 · privadas, «Pagar el resto» por pasos (cuándo, cómo y confirmar), pago combinado efectivo + en línea y mensaje…
  - 2026-12-30 · (rama saldo-mixto, sin activar) el resto de una privada puede pagarse parte en efectivo y parte en línea; fal…
  - 2026-12-30 · el WhatsApp de «cuánto paga» lleva el enlace del resto también si eligió efectivo.
  - 2026-12-30 · el recibo del abono del 40 % trae el botón «Pagar el resto» con el enlace directo.
  - 2026-12-30 · «Enviarle cuánto paga» en privadas: dice el resto y, si no eligió cómo pagarlo, se lo pregunta (efectivo o ta…
- Base Git comprobada: `65c1e1e9c5d695e3859ac0d2ae6ea5fcfdc2c317` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
