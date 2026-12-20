# Mantenimiento
**Responsabilidad:** Pruebas incrementales y seguimiento de tareas
**Estado:** GitHub Actions correcto; validación incremental de catálogo/pagos/Telegram/control; sin cron adicional; 2026-12-20T04:50:42-04:00.
**Archivos:** tests, scripts/devcore.py, AGENTS.md, .github/workflows/devcore.yml.
**Funciones/componentes:** refresh, check, next.
**Dependencias:** devcore; APIs: Sin API adicional.
**Configuración/automatización:** Validación local por evento de desarrollo; rutas: Interno.
**Tablas:** No almacena datos propios.
**Pruebas disponibles:** tests/catalog.py, tests/ui.py, tests/payments.mjs, tests/control-ui.mjs, tests/control-telegram.mjs (resultados en TEST_STATUS.json).
**Pendientes / problemas:** Consultar TASKS.json.
**Documentación existente:** PROJECT_MAP.json; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
