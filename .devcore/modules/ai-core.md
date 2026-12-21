# BEDITOURS AI 2.0
**Responsabilidad:** Coordinar crecimiento orgánico y sus motores
**Estado:** Ciclos recientes correctos y nueve pruebas de controlador; fuentes externas pendientes; 2026-12-20T04:47:33-04:00.
**Archivos:** supabase/functions/growth-cycle, crecimiento.js, medicion.js.
**Funciones/componentes:** controller.ts, intelligence, demand, featureDraft.
**Dependencias:** seo, infrastructure; APIs: Supabase RPC, Cloudflare, Search Console.
**Configuración/automatización:** beditours-growth 0,5,15,35 * * * *; rutas: /admin-reservas#growth.
**Tablas:** bt_growth.attribution, bt_growth.checkpoints, bt_growth.config, bt_growth.index_history, bt_growth.log, bt_growth.observations, bt_growth.pages, bt_growth.readings, bt_growth.runs, bt_growth.sessions, bt_growth.tasks, bt_growth.usage.
**Pruebas disponibles:** tests/growth-controller.ts, tests/growth.sql, tests/growth_ui.py (resultados en TEST_STATUS.json).
**Pendientes / problemas:** OP-05
**Documentación existente:** supabase/GROWTH.md, supabase/INFORME-AI-2.0.md; no duplicar procedimientos. Consultar DECISIONS.md solo si corresponde.

## 2026-12-20T14:24:10-04:00: inventario VIP
Growth-cycle v10 ACTIVE; rutas incluyen /saona-vip-4-playas. Cambio aislado de inventario; cron, proveedores, JWT y demás código intactos. VIP-02 verificada.

## 2026-12-20T19:29:00-04:00: I18N-01
Seis idiomas ES/EN/FR/PT/IT/DE, 90 páginas públicas, 6 páginas de pago noindex, selector y detección en portada, scripts traducidos, hreflang recíproco, sitemap internacional; se preservan IDs de excursiones, tarifas, cupos, reglas, pago y Cron. Cloudflare Workers Builds y GitHub Actions verify exitosos para 14a367b. Navegador público: portada EN, ficha VIP EN, cotización US$175 (1 adulto y 1 niño), contacto EN, cambio de selector a FR con título, tarifa US$105 y contacto FR. Growth-cycle v11 ACTIVE y archivos iguales al código, JWT conservado. No hubo reservas ni cargos reales.
Al actualizar contenidos: mantener diccionario scripts/i18n/translations.json y ejecutar build.py (Python + lxml), luego tests/catalog.py; ES es fuente canónica de código y negocio.

## 2026-12-20T20:15:30-04:00 · AI3-01
Beditours AI 3.0 desplegado: plan de ocho temas, prioridad con evidencia, borradores breves privados sin repetir ruta en 30 días, archivo, portadas compuestas y desglose de consultas por idioma. Investigación diaria actualizada a las 06:15 RD; sin coste nuevo ni cambios de reserva o Cron. Cloudflare y CI exitosos. Growth-cycle v12 ACTIVE, cinco archivos iguales al commit y JWT conservado. Un solo coordinador activo. Último ciclo 20:00 RD anterior al despliegue. Verificar siguiente lectura 21:00 y la investigación de las 06:15. Panel probado con DOM simulado, Chromium local incompleto. Ver supabase/STUDIO-3.md. release 2.1 sigue como protocolo de persistencia.

## AI3-02 · 2026-12-20T20:24:04-04:00
Autorización del propietario para publicar nuevas guías automáticamente. Hasta una guía por día RD con sus seis idiomas al superar controles editoriales. Se conserva reserva semanal para mejoras de guías anteriores. Growth-cycle v13 ACTIVE, JWT y cinco archivos verificados, CI y Cloudflare correctos. Tarea diaria habilitada, texto y horario verificados para 21/12 06:15 RD. Primera alta real pendiente. Sin cambios de negocio, facturación ni cron.

## DEL-01 · 21 de diciembre de 2026

Growth-cycle v14 incluye la ruta de Delfines y su tema editorial. Se probaron los once casos del controlador con proveedores simulados. No se añadió ningún ciclo.

## 2026-12-21T08:51:04-04:00 · SEO Saona
Isla Saona: se verificó disponibilidad para rastreo e indexación en Search Console y se confirmó la aceptación de la solicitud de indexación. Pendiente inclusión efectiva. AI 3.0 operativo; seguimiento diario prioriza Saona y usa el identificador exacto del repositorio. Mantener seguimiento con el ciclo diario existente, sin reenvío rutinario; API Search Console aún sin lectura.

## 2026-12-21T09:18:19-04:00 · AI4-CODE / AI4-EDGE
AI 4.0 comercial: código y mejoras de navegación en main; página Saona en vivo verificada, 12 fichas localizadas comprobadas, 96 URL públicas, traducciones completas. El motor de producción sigue en 3.0 (Edge v14 ACTIVE con JWT); despliegue 4.0 pendiente de autorización específica. GSC API sin conexión. No se alteraron tarifas, reservas, Cron ni presupuesto. Ver supabase/GROWTH.md y supabase/STUDIO-3.md; reglas de muestra y prueba en optimizer.ts.

## 2026-12-21T09:21:51-04:00 · AI4-EDGE
Propietario autorizó expresamente el reemplazo de growth-cycle. Supabase v15 ACTIVE, JWT true; los seis archivos coinciden exactamente con el commit de producto 2b731be. Salud previa: DB 16.78 MB, 3 Cron activos, 0 ejecuciones en curso. Último ciclo normal 09:00 RD (3.0, ok); primer ciclo 4.0 previsto 10:00 RD, todavía no observado. Search Console API continúa sin conexión. Sin cambios a reservas, precios, base de datos de negocio, Cron o presupuesto.

## 2026-12-21T10:00:25-04:00 · OP-05
Configuración Search Console: propietario reportó API habilitada y permiso webmasters.readonly agregado; capturas confirman creación de configuración OAuth y cliente web. Publicación, consentimiento, token offline y secretos de Edge aún pendientes. Consola Cloud devuelve HTTP 403 en navegador de trabajo. No se han recibido ni guardado valores de credenciales; no instalar terceros ni activar facturación. Primer ciclo ordinario 4.0 verificado: 2026-12-21 14:00:00+00, estado ok, optimization presente, 36 solicitudes.

## 2026-12-21T10:41:07-04:00 · OP-05
Google OAuth: captura confirma app en producción y autorización exitosa HTTP 200 del cliente propio con alcance webmasters.readonly. Propietario confirmó haber guardado los cuatro secretos GSC en Supabase; no se leen ni registran sus valores. Conexión del servidor aún no verificada: ciclo 10:00 RD AI 4.0 ok anterior a configuración, sin lectura GSC. Función claim confirma lectura diaria en primer ciclo de nueva fecha RD; próxima prevista 22-dic a las 00:00. Informe existente de investigación 06:15 actualizado para comprobar lectura agregada y distinguir cero de ausencia. No se modificaron infraestructura, Cron, reservas ni gastos.

## 2026-12-21T13:32:49-04:00 · AI4-CATALOGO
El propietario pidió eliminar la concentración en Isla Saona y aplicar el motor a todas las excursiones. Código AI 4.0 en main: nueve fichas × seis idiomas (54), filtro comercial global, consultas diversas y puntuaciones con las mismas reglas, orden de inspección rotativo, rotación de 45 variantes localizadas, cobertura de Barco privado en intención/embudo, y reserva de solicitudes en el ciclo diario sin elevar 65/80 s. 15/15 casos simulados y panel mock correctos. Growth-cycle v19 ACTIVE, JWT true, 6/6 fuentes cotejadas. Último ciclo ordinario observado 13:00 todavía corresponde a la revisión anterior (12 fichas); verificar siguiente normal, lectura GSC diaria prevista 22-dic 00:00. Informe 06:15 actualizado para todo el catálogo, mismo horario. Sin cambios de reservas, condiciones, credenciales, Cron ni presupuesto. Publicación del panel no comprobada en vivo.
