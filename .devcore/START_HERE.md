# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T19:57:24-04:00
- Último avance: textos puestos de acuerdo con las reglas (Saona desde Miches, privadas y catamarán, efectivo, transporte del parque); sin cambios de precios ni reglas.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · se quitó «Coordinar mi recogida»; lancha y barco privados también salen para Miches (orden del propietario).
  - 2026-12-30 · se quitó la opción «Estoy o estaré en otro lugar» del inicio, fichas, ventana de zona y formularios (orden de…
  - 2026-12-30 · barco y lancha privados anuncian recogida incluida en el precio desde cualquier lugar, sin extra (orden del p…
  - 2026-12-30 · Corrección de redacción en español: aviso de punto de encuentro y hora, «bufé», datos de salida en guías y fr…
  - 2026-12-30 · Al corregir el hotel se quitan el aviso anterior de abajo y la nota de cambio de salida.
  - 2026-12-30 · Hotel de la lista o «no está en la lista» (recogida por coordinar, sin pagar); hotel de otra salida no deja e…
- Base Git comprobada: `48f668621b5a2287b4a819af8544bfeb979633df` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
