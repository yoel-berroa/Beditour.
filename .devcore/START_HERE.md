# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-26T18:46:14-04:00
- Último avance: Catamarán privado del Adventure Park: reserva directa con anticipo del 40 % y saldo del 60 % con tarjeta, PayPal o efectivo. Falta publicar.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-26 · Adventure Park: peso máximo en kilos y libras en los seis idiomas. Falta publicar.
  - 2026-12-26 · Adventure Park: el peso máximo se indica solo para zip line y paseo a caballo. También se aceptan pagos en ef…
  - 2026-12-26 · Bávaro Adventure Park: ocho páginas en seis idiomas, armador de combos (23 paquetes), turnos por hotel, aviso…
  - 2026-12-26 · Telegram: «Visitas por IA» muestra el total arriba y debajo cada IA con su cantidad.
  - 2026-12-26 · Visitas únicas en Telegram, informe diario y panel: cada dispositivo suma una vez al día con la marca local a…
  - 2026-12-26 · Telegram: personas que llegaron por una IA (cuál y a qué página), en Visitas y en el informe diario; la web r…
- Base Git comprobada: `6a4ec402b51ffce6fee13e3be3aa1ed76478ab20` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real; PARQUE-01: Aprobación del propietario para la migración
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
