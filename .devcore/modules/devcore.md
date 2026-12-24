# DEV CORE 1.0
**Responsabilidad:** Memoria persistente, tareas, mapa, handoff y snapshot administrativo
**Estado:** Implementado, validación focalizada correcta. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Actualización de documentación: 2026-12-20T04:23:38-04:00.
**Archivos:** AGENTS.md, .devcore, scripts/devcore.py, devcore.js, supabase/migrations/20261220081651_beditours_devcore_snapshot.sql, .github/beditours-notifications/operations.ts, admin-reservas.html.
**Funciones/componentes:** refresh, check, choose, snapshot, openDevcore.
**Dependencias:** control-center, telegram, security; APIs: beditour_devcore_admin, beditour_devcore_bot, beditour_devcore_publish.
**Configuración/automatización:** Sin cron. `refresh` deriva el estado del historial y de Git; cada cambio en main dispara devcore-sync, que copia la memoria al panel y al bot; rutas: /admin-reservas#devcore.
**Tablas:** bt_devcore.snapshot.
**Pruebas disponibles:** tests/devcore-ui.mjs, tests/devcore-telegram.mjs, tests/devcore.py (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** DC-04, DC-05.
**Documentación existente:** PROJECT_MAP.json; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
