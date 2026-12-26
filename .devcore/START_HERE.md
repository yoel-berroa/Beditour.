# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-26T16:58:55-04:00
- Último avance: Fichas, inicio y formularios ya no mencionan el 25 de diciembre ni el 1 de enero; siguen bloqueados en el calendario y en el servidor.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-26 · Duración en las diez excursiones, sin contar el transporte; en lancha y barco privados la elige el cliente.
  - 2026-12-26 · Duración «todo el día» en Isla Saona, Saona VIP, Catalina y Santo Domingo, seis idiomas.
  - 2026-12-26 · Duración aproximada con el transporte, visible junto al calendario: buggy, delfines, jet ski y Samaná, seis i…
  - 2026-12-26 · Seguridad: análisis a fondo programado cada lunes y aviso de Telegram con turno propio.
  - 2026-12-26 · Seguridad: buscador de llaves en cada cambio y en el historial, auditoría de los lunes ampliada (24 pruebas)…
  - 2026-12-26 · Bot: el texto del buggy para Google Maps incluye licencia, menores como pasajeros y la regla de los bebés.
- Base Git comprobada: `640361c212e8bfe09944c228c50578e20c922597` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: RES-ORIGEN — Confirmar «¿Cómo nos encontraste?» con la primera reserva real
- Acción exacta: Tras la primera reserva real, comprobar found_via, el aviso de Telegram y /canales. El primer resumen semanal sale el lunes 28-dic a las 8:00.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
