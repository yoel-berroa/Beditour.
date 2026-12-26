# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-26T17:14:53-04:00
- Último avance: Telegram: personas que llegaron por una IA (cuál y a qué página), en Visitas y en el informe diario; la web reconoce también los enlaces firmados por ChatGPT y otras.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-26 · Lancha y barco privados: 25 de diciembre y 1 de enero bloqueados en el calendario y en el servidor.
  - 2026-12-26 · Lancha y barco privados: «Todos los días» en la tarjeta y en la ficha.
  - 2026-12-26 · Fichas, inicio y formularios ya no mencionan el 25 de diciembre ni el 1 de enero; siguen bloqueados en el cal…
  - 2026-12-26 · Duración en las diez excursiones, sin contar el transporte; en lancha y barco privados la elige el cliente.
  - 2026-12-26 · Duración «todo el día» en Isla Saona, Saona VIP, Catalina y Santo Domingo, seis idiomas.
  - 2026-12-26 · Duración aproximada con el transporte, visible junto al calendario: buggy, delfines, jet ski y Samaná, seis i…
- Base Git comprobada: `e44f5fa6fc2f287f31d908bed6c33c949ea75b60` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
