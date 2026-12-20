# Infraestructura
**Responsabilidad:** GitHub main, Cloudflare estático, Supabase Postgres y Edge
**Estado:** Código localizado; despliegue de función comprobado cuando aplica; operación integral no revalidada. Referencia Git inicial: d5ed8647129d; última revisión 2026-12-20T04:17:00-04:00. Fecha de modificación individual no consultada.
**Archivos:** .assetsignore, _headers, supabase/migrations, supabase/functions.
**Funciones/componentes:** booking-notices, paypal-sandbox-check, saona-availability, beditours-operations, beditours-dispatch, create-reservation, paypal-live, social-cycle, growth-cycle, paypal-sandbox-checkout.
**Dependencias:** Ninguna adicional registrada; APIs: GitHub, Cloudflare, Supabase.
**Configuración/automatización:** beditours-growth: 0,5,15,35 * * * *, beditours-social: 17 * * * *, bt-notify-recovery: * * * * *; rutas: /.
**Tablas:** No almacena datos propios.
**Pruebas disponibles:** tests/catalog.py (resultado actual en TEST_STATUS.json).
**Pendientes / problemas:** DC-05.
**Documentación existente:** supabase/README.md, supabase/GROWTH.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.
