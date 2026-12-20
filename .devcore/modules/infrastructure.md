# Infraestructura
**Responsabilidad:** GitHub main, Cloudflare estático, Supabase Postgres y Edge
**Estado:** 10 Edge activas, tres cron activos con últimos estados correctos; medición externa pendiente; 2026-12-20T04:47:33-04:00.
**Archivos:** .assetsignore, _headers, supabase/migrations, supabase/functions.
**Funciones/componentes:** booking-notices, paypal-sandbox-check, saona-availability, beditours-operations, beditours-dispatch, create-reservation, paypal-live, social-cycle, growth-cycle, paypal-sandbox-checkout.
**Dependencias:** Ninguna adicional registrada; APIs: GitHub, Cloudflare, Supabase.
**Configuración/automatización:** beditours-growth: 0,5,15,35 * * * *, beditours-social: 17 * * * *, bt-notify-recovery: * * * * *; rutas: /.
**Tablas:** No almacena datos propios.
**Pruebas disponibles:** tests/catalog.py (resultados en TEST_STATUS.json).
**Pendientes / problemas:** Consultar TASKS.json si surge una incidencia.
**Documentación existente:** supabase/README.md, supabase/GROWTH.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
