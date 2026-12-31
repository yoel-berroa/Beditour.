# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T23:10:50-04:00
- Último avance: panel administrativo reorganizado en cinco secciones (Reservas, Fechas, Resumen, Marketing, Ajustes), barra inferior en el teléfono y fichas de reserva resumidas; sin cambios de datos ni permisos.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · puestas al día las pruebas internas atrasadas (diseño por pasos, pregunta de zona, guía nueva de barco) y el…
  - 2026-12-30 · corregidas dos pruebas internas atrasadas (hora «am» en los avisos de privadas; enlaces del panel de contenid…
  - 2026-12-30 · dos cambios de la base de datos tenían el mismo número; el del aviso de pago aprobado pasa a 20261230044900,…
  - 2026-12-30 · el botón «Reservas y clics» del bot cuenta a todos los visitantes (recuento anónimo) y todas las reservas, no…
  - 2026-12-30 · Barco y lancha privados dicen «Todo incluido» en la página (título de lo que incluye, introducción y descripc…
  - 2026-12-30 · textos puestos de acuerdo con las reglas (Saona desde Miches, privadas y catamarán, efectivo, transporte del…
- Base Git comprobada: `0abc89498ae18beda90eef2741d75b66ab9e95ce` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
