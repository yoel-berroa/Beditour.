# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T12:34:07-04:00
- Último avance: Guía del día publicada desde la cola: Barco privado en Punta Cana: ¿lancha, barco o catamarán? (/guia-barco-privado-en-punta-cana). Búsqueda elegida: private catamaran punta cana. Quedan 4 preparadas.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · la guía del día no salió porque faltaba beautifulsoup4 en el programa (figuras.py). Herramientas en scripts/r…
  - 2026-12-30 · «Estoy en otro lugar» del formulario no sale a quien ya eligió una zona en el inicio. Recogida por coordinar…
  - 2026-12-30 · recogida por coordinar también en Saona y Catalina (formulario.js); solo se ofrece saliendo desde Punta Cana.…
  - 2026-12-30 · Recogida por coordinar (otro lugar): reserva sin pago, aviso urgente y «Fijar traslado» en Telegram; base y f…
  - 2026-12-30 · Parque de aventuras yendo por su cuenta: el punto de encuentro es el parque, con un punto en el mapa sin la f…
  - 2026-12-30 · Santo Domingo yendo por su cuenta: encuentro fijo a las 10:20 a. m. en el Parque Nacional Los Tres Ojos.
- Base Git comprobada: `0961aff0771e807640f27ab4fb6823b5e0bc393c` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
