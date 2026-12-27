# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: En producción: web con reservas y pagos en seis idiomas, bot de Telegram, redes automáticas y AI 4.0 en marcha.
- Memoria: 2026-12-26T20:00:59-04:00
- Último avance: Páginas por lugar de salida: Saona desde Santo Domingo y desde Bayahíbe, y Catalina desde Bayahíbe, con las reglas que ya tenían (scripts/salidas/crear.py). Las fichas principales quedan para Punta Cana. Portada: 22 experiencias.
- Avances anteriores (detalle en CHANGELOG.md):
  - 2026-12-26 · Guías, botones y preguntas usan los nombres nuevos (Isla Saona VIP, excursión a Santo Domingo). El nombre int…
  - 2026-12-26 · Nombres visibles nuevos, aprobados por el propietario, en Saona, Saona VIP, Catalina, Santo Domingo, Samaná,…
  - 2026-12-26 · Preguntas frecuentes en las 19 excursiones (faltaban nueve), también en datos para buscadores e IA. El buggy…
  - 2026-12-26 · Adventure Park: el formulario pregunta con Sí o No si alguien quiere manejar su propia unidad solo; con Sí se…
  - 2026-12-26 · SEO, guías, redes, videos y ficha de Google conocen el Adventure Park: diez temas nuevos en redes (con jet sk…
  - 2026-12-26 · Página «Bávaro Adventure Park en Punta Cana» con el Full Access (buggy o Polaris). Catamarán privado con la p…
- Base Git comprobada: `7ddc88abe5b5f9c569dc1d3fc35b7f236a2331e7` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: Ninguna resoluble registrada
- Siguiente tarea: PARQUE-01 — Publicar Bávaro Adventure Park
- Acción exacta: Comprobar la revisión diaria de las 6:00. Pendiente de que el propietario pregunte al parque: si Polaris de noche cobra US$50 por manejar solo (hoy se cobra), paintball y Wellness, descuento de niños y cenote de noche.
- Bloqueos: DC-04: Confirmación del propietario en Telegram; DC-05: Confirmación de inicio de sesión del propietario; CC-02: Confirmación real del propietario y prueba visual autenticada; CC-03: Confirmación real del propietario desde Telegram; OP-05: Falta GA4 (no conectado). Search Console, Cloudflare y Bing ya…; OP-07: No se efectuó cobro real; disponibilidad de invitado depende d…; GSC-BRAND: Sin revisión jurídica profesional; Google no ha emitido co…; PAGO-RETENIDO: Hace falta un pago real
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
