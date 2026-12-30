# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-30T12:07:18-04:00
- Último avance: recogida por coordinar también en Saona y Catalina (formulario.js); solo se ofrece saliendo desde Punta Cana. Funciones desplegadas (operations, dispatch, create-reservation); formulario solo en pruebas.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-30 · Recogida por coordinar (otro lugar): reserva sin pago, aviso urgente y «Fijar traslado» en Telegram; base y f…
  - 2026-12-30 · Parque de aventuras yendo por su cuenta: el punto de encuentro es el parque, con un punto en el mapa sin la f…
  - 2026-12-30 · Santo Domingo yendo por su cuenta: encuentro fijo a las 10:20 a. m. en el Parque Nacional Los Tres Ojos.
  - 2026-12-30 · Todas las excursiones dejan ir por su cuenta (punto y hora por WhatsApp donde no hay muelle) y sin cargo de t…
  - 2026-12-30 · Lancha y barco privados, el transporte incluido se anuncia desde las cuatro zonas, con posible extra desde ot…
  - 2026-12-30 · Inicio, desde «otro lugar» todas las excursiones avisan que la recogida puede tener un extra (web de pruebas).
- Base Git comprobada: `a02794b3a5379abb9c9bec04a1cbbe00e1d8bc84` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
