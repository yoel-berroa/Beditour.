# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T23:39:48-04:00
- Último avance: SEO (aprobado por el propietario): el inicio une Beditours con la ficha de Google «Bedi Tour», sus redes y su teléfono en los datos estructurados; los títulos de más de 65 caracteres van sin « | Beditours» (salvo páginas en medición); enlace a Saona VIP desde Bayahíbe desde la guía clásica, VIP o privada.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · rama main protegida en GitHub contra borrado y sobrescritura forzada (regla «Proteger main»).
  - 2026-12-30 · borradas de Supabase tres funciones de prueba sin uso (qa-fotos, gsc-check, paypal-sandbox-check).
  - 2026-12-30 · los navegadores recuerdan la conexión segura (HSTS 6 meses, sin subdominios ni preload) desde _headers.
  - 2026-12-30 · panel administrativo reorganizado en cinco secciones (Reservas, Fechas, Resumen, Marketing, Ajustes), barra i…
  - 2026-12-30 · puestas al día las pruebas internas atrasadas (diseño por pasos, pregunta de zona, guía nueva de barco) y el…
  - 2026-12-30 · corregidas dos pruebas internas atrasadas (hora «am» en los avisos de privadas; enlaces del panel de contenid…
- Base Git comprobada: `e25a091bb2f861b7ace8726f86ecd84feb87827f` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
