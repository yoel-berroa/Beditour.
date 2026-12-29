# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-28T23:25:29-04:00
- Último avance: Full Access: video explicativo en español, con dibujo animado propio de su recorrido, turnos, combos, qué incluye y quién puede ir, con los datos de su página. En YouTube (youtu.be/BCPc6n4EAgY, con subtítulos) y en /bavaro-adventure-park-punta-cana.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-28 · Sacred River y Jungle River: video explicativo en español, con dibujo animado propio de su recorrido, turnos,…
  - 2026-12-28 · TikTok por Buffer (orden del propietario): función `tiktok`, tablas `bt_social.tiktok_*`, secreto `BUFFER_API…
  - 2026-12-28 · Seguridad: revisión semanal. Zona a fondo: reservas y precios (a). Sin llaves en los archivos ni en el histor…
  - 2026-12-28 · Videos explicativos: el propietario aprobó los 14 (Saona VIP, Catalina, Samaná, Santo Domingo, buggy, jet ski…
  - 2026-12-28 · Lancha y barco privados: snorkeling incluido (en Catuano si eligen Saona, con parada en la piscina natural; e…
  - 2026-12-28 · Videos explicativos: hechos los 11 que faltaban en español (Catalina ×3, Santo Domingo ×2, Samaná ×2, buggy a…
- Base Git comprobada: `8ebccf6559f94d5de8fdd270e16934d9b26b8fac` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
