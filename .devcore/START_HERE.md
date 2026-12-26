# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-26T19:18:29-04:00
- Último avance: Adventure Park: el formulario pregunta con Sí o No si alguien quiere manejar su propia unidad solo; con Sí se elige la cantidad, quien queda sin compañía paga también (con aviso) y se explica el suplemento (US$30 buggy, US$50 Polaris).
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-26 · SEO, guías, redes, videos y ficha de Google conocen el Adventure Park: diez temas nuevos en redes (con jet sk…
  - 2026-12-26 · Página «Bávaro Adventure Park en Punta Cana» con el Full Access (buggy o Polaris). Catamarán privado con la p…
  - 2026-12-26 · Prueba de avisos al día con los nombres del Adventure Park.
  - 2026-12-26 · Adventure Park publicado: reservas, calendario, pagos y avisos desplegados. Falta desplegar growth-cycle con…
  - 2026-12-26 · Adventure Park: migración aplicada en producción. Falta desplegar las funciones y publicar en main.
  - 2026-12-26 · Catamarán privado del Adventure Park: reserva directa con anticipo del 40 % y saldo del 60 % con tarjeta, Pay…
- Base Git comprobada: `b9a062259c63bb30d7168e0fa7c27148be45097d` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
