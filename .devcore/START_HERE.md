# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: Saona Vip 4 playas publicada y calendario/precios verificados; prueba de reserva/cobro y redeploy de growth pendientes
- Memoria: 2026-12-20T14:14:34-04:00
- Último avance confirmado: Página y tarjeta visibles, cotización 175 USD para adulto+niño+bebé, selección de fecha y opciones de efectivo/tarjeta/PayPal visibles. BD y Edge v19/v13 verificadas. Ocho excursiones en catálogo.
- Base Git comprobada: `df14c338345b0f1fa9ef72a27c036279455d3b7f` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: OP-06 — Confirmación/rechazo de reservas privadas directamente desde el bot
- Acción exacta: Reutilizar manage privado con una interfaz de servicio restringida; diseñar intentos de confirmación idempotentes y probar antes de permitir escrituras.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-04: Esperar ventana editorial autorizada y siguiente ciclo del 20-dic 16:17 RD; no forzar publicaciones; OP-05: Autorización del propietario para fuentes externas aún no conectadas; OP-07: No se efectuó cobro real; disponibilidad de invitado depende de PayPal; VIP-01: No se realizó una reserva ni cobro real; falta prueba E2E controlada; VIP-02: Redeploy de growth-cycle pendiente de autorización específica
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: leer HANDOFF.md, comprobar HEAD y cambios, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
