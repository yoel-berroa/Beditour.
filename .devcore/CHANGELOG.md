# Historial DEV CORE

- 2026-12-22: OP-09 revisión de seguridad: 23 accesos probados sin permisos (visitante y cuenta normal), todos rechazados o vacíos; sin claves secretas en el historial de Git; migración beditours_permisos_por_defecto (lo nuevo en public nace cerrado: conceder permisos de forma explícita).
- 2026-12-22: Datos del propietario sobre Bayahíbe, Catalina y Samaná añadidos a preguntas frecuentes (6 idiomas) y a PREGUNTAS_GUIA.md; horarios de los turnos de Buggy pendientes.
- 2026-12-22: El propietario acepta preguntas directas para completar artículos. Registro en .devcore/PREGUNTAS_GUIA.md; la tarea diaria pregunta ahí lo que falte y usa las respuestas.
- 2026-12-22: El propietario pide un artículo diario: la tarea programada de Claude pasa de semanal a diaria (07:41 RD), máximo una guía nueva al día, sin publicar si no hay tema con datos verificables y con freno si las guías no obtienen impresiones.
- 2026-12-22: Privadas: casilla obligatoria de la política de cancelación; el servidor la exige y guarda policy_accepted_at y policy_version (privadas-2026-12-22; el texto exacto está en este repositorio). Visible en el panel. Si cambia el texto de la política hay que cambiar la versión en create-reservation.
- 2026-12-22: Privadas (elegido por el propietario): en las 24 horas previas no se admiten cancelaciones del cliente; si cancela antes, el 40 % no se devuelve porque aparta barco y transporte. Fichas privadas y preguntas frecuentes, 6 idiomas.
- 2026-12-22: Privadas (propietario): «última hora» es el mismo día de la excursión; el 60 % restante se cobra justo antes de embarcar, por lo que no se cobra si se cancela antes. Actualizado en fichas privadas y preguntas frecuentes, 6 idiomas.
- 2026-12-22: Dato del propietario: en Saona hay chalecos también para bebés; actualizado en 6 idiomas.
- 2026-12-22: Privadas, mal tiempo a última hora (regla del propietario): se sugiere otra fecha; si no la acepta, se le entrega lo comprado con el adelanto del 40 %; gastos como el transporte terrestre no son reembolsables.
- 2026-12-22: Regla nueva del propietario para excursiones privadas (sustituye a la anterior): si cancela Beditours se reembolsa el dinero; si cancela el cliente no hay reembolso, tampoco del 40 %. Actualizado en las fichas privadas y preguntas frecuentes, 6 idiomas.
- 2026-12-22: Inspección de URL de Search Console: respondía en unos 6,2 s y el límite era 6,5 s; ahora 20 s, en grupos de 6 y con reintento horario si queda incompleta. Diagnóstico directo: 12 páginas principales en español indexadas (portada, 9 excursiones, guías y preguntas frecuentes). Dos pruebas de tests/growth-controller.ts ya fallaban antes de este cambio (contenido de guías actualizado); pendiente revisarlas.
- 2026-12-22: Dato del propietario: el almuerzo tiene gran variedad, también para vegetarianos; añadido a preguntas frecuentes en 6 idiomas. Primera lectura real de Search Console (19:00 RD): 8 impresiones, 5 clics, posición 2, sin consultas visibles; inspección de URL incompleta.
- 2026-12-22: Regla del propietario: si Beditours cancela por mal tiempo, se contacta al cliente para cambiar la fecha y, si no se puede, se devuelve el 100 % de lo pagado (en privadas se mantiene otra fecha). En Saona hay chalecos para todos y pueden ir personas que no saben nadar. Añadido a preguntas frecuentes en 6 idiomas.
- 2026-12-22: Dato del propietario: Samaná, 2 horas de carretera de ida y 2 de regreso; añadido a preguntas frecuentes en 6 idiomas.
- 2026-12-22: Dato del propietario: en Saona se vuelve a tierra (Bayahíbe) entre 4:30 y 5:30 p. m.; añadido a preguntas frecuentes en 6 idiomas.
- 2026-12-22: El propietario confirma que las guías sigan de forma automática y autónoma. Cinco preguntas nuevas en /guia-preguntas-frecuentes (6 idiomas). Una tarea programada de Claude (lunes 07:41 RD) publica como máximo un tema por semana con las reglas de GROWTH.md; no cambia precios ni condiciones.
- 2026-12-22: Search Console: faltaba el secreto GSC_REFRESH_TOKEN (comprobado sin leer valores). Nueva función gsc-connect: enlace de un solo uso, permiso del propietario en Google y token en Vault (gsc_refresh_token); growth-cycle usa el secreto de Edge o, si falta, Vault, y reintenta cada hora hasta la primera lectura. Pendiente: que el propietario autorice y registrar la URI de redirección en Google Cloud. gsc-check quedó desactivada y se puede borrar.
- 2026-12-22: Buggy con cinco unidades y precios del propietario por unidad: ATV 55, clásico de tubos 75, Kayo 85, familiar de tubos 120, Kayo familiar 160 (2, 2, 2, 4 y 4 personas). Columnas buggy_kayo, buggy_kayo_family y buggy_atv; buggy_double es el clásico y buggy_family el familiar de tubos. Migración beditours_buggy_unidades, create-reservation v27, beditours-dispatch v19, panel y 6 idiomas. El propietario confirmó el permiso de las fotos, la marca Kayo del familiar y US$55 para todos los ATV; la reserva es por unidades, sin límite por número de personas.
- 2026-12-22: Dispositivos del propietario excluibles de las estadísticas: /?no-contar=1 (y =0 para revertir) bloquea en medicion.js el envío del contador de Cloudflare y la medición propia.
- 2026-12-22: Carrusel «Reseñas destacadas de Google» (resenas.js) con 11 reseñas de 5 estrellas elegidas por el propietario; texto original, solo nombre, sin fotos; «[…]» donde la captura venía cortada.
- 2026-12-22: Reseñas de Google (autorizado): sección «Opiniones en Google» (ver y dejar reseña) en portada y páginas de excursiones; Telegram pregunta al día siguiente de cada excursión si se pide la reseña (correo en el idioma del cliente, WhatsApp manual solo con consentimiento, o No). Migración 20261222052000; sin cron nuevo; canceladas y reservas de delfines/barcos sin confirmar quedan fuera.
- 2026-12-22: Samaná: itinerario de 10 pasos relatado por el propietario (igual en ambas versiones; ballenas solo en temporada) con galería por parada, fotos entregadas por el propietario más las existentes; 6 idiomas. El propietario confirmó permiso de todas las fotos y que el desayuno está incluido.
- 2026-12-22: Borrado automático (autorizado) de archivos de redes 2 h después de publicados (lo que solo va a TikTok/WhatsApp, tras enviarlo al bot), incluidos los subidos por el propietario; generado sin publicar, a los 7 días. Nunca borra pendientes ni dudosos. RPC beditour_social_cleanup (migración 20261222041500).
- 2026-12-21: Reels con música original sintetizada (scripts/social/music.py, sin derechos de terceros). Videos del propietario (MP4 con uso automático autorizado) se publican con su sonido en Instagram y Facebook; Facebook video exige prueba privada vigente (migración 20261222035500).
- 2026-12-21: Calidad de fotos en redes: originales a 1080x1440 (scripts/social/photos.py, Lanczos), recorte bilineal sin dientes de sierra, publicación a 1080x1350, foto a Telegram como documento (sin recompresión), texto de WhatsApp ya no se corta.
- 2026-12-20T04:17:00-04:00 — Auditoría inicial, memoria DEV CORE, RPC de lectura y publicación privados, panel, bot y pruebas de regresión focalizadas.
- 2026-12-20T04:23:38-04:00 — Main guardado, CI exitosa, Telegram v14 activo, panel Cloudflare visible tras protección de sesión, memoria no servida (404); prueba propietaria pendiente.

- 2026-12-20T04:47:33-04:00 — Centro de Control unificado, consulta privada DB de agregados, filtros y comparaciones, menú Telegram, pruebas controladas, inventario incremental y fuentes pendientes; no cron ni costo nuevo.

- 2026-12-20T04:50:42-04:00 — Despliegue confirmado: CI 50603795271 correcta, Cloudflare entrega panel con acceso protegido, Telegram v15 activo. Verificación de propietario pendiente; actualización del snapshot después del commit de memoria.

- 2026-12-20T14:14:34-04:00: Saona Vip 4 playas publicada con 18 fotos, video, precios, cupos y calendario; ficha y cotizador verificados, migración y Edge v19/v13 activas. Sin reserva/cobro real, cron nuevo ni nuevo gasto. Growth-cycle redeploy pendiente.

- 2026-12-20T14:24:10-04:00: Growth-cycle v10 ACTIVE y fuente verificada, única ruta añadida VIP. Prueba E2E de reserva y pago en memoria correcta por US$175, efectivo/tarjeta/PayPal, sin dinero real ni avisos. VIP-01 y VIP-02 cerradas; OP-07 conserva prueba real pendiente.

- 2026-12-20T14:31:26-04:00: Saona VIP: galería superior de 18 fotografías y video desplegada (Cloudflare build exitoso), desplazamiento horizontal verificado en URL con ?galeria=1; itinerario, tarifas y reservas conservados. Sin gasto adicional.

- 2026-12-20T19:29:00-04:00: Seis idiomas ES/EN/FR/PT/IT/DE, 90 páginas públicas, 6 páginas de pago noindex, selector y detección en portada, scripts traducidos, hreflang recíproco, sitemap internacional; se preservan IDs de excursiones, tarifas, cupos, reglas, pago y Cron. Cloudflare Workers Builds y GitHub Actions verify exitosos para 14a367b. Navegador público: portada EN, ficha VIP EN, cotización US$175 (1 adulto y 1 niño), contacto EN, cambio de selector a FR con título, tarifa US$105 y contacto FR. Growth-cycle v11 ACTIVE y archivos iguales al código, JWT conservado. No hubo reservas ni cargos reales.

- 2026-12-20T20:15:30-04:00 · Beditours AI 3.0 desplegado: plan de ocho temas, prioridad con evidencia, borradores breves privados sin repetir ruta en 30 días, archivo, portadas compuestas y desglose de consultas por idioma. Investigación diaria actualizada a las 06:15 RD; sin coste nuevo ni cambios de reserva o Cron. Cloudflare y CI exitosos. Growth-cycle v12 ACTIVE, cinco archivos iguales al commit y JWT conservado. Un solo coordinador activo. Último ciclo 20:00 RD anterior al despliegue. Verificar siguiente lectura 21:00 y la investigación de las 06:15. Panel probado con DOM simulado, Chromium local incompleto.

- 2026-12-20T20:24:04-04:00 · Autorización del propietario para publicar nuevas guías automáticamente. Hasta una guía por día RD con sus seis idiomas al superar controles editoriales. Se conserva reserva semanal para mejoras de guías anteriores. Procedimiento de altas en supabase/GROWTH.md.

- 2026-12-20T21:47:55-04:00 — Santo Domingo City Tour: 17 etapas y 37 fotos en galería superior y por parada. Almuerzo entre Malecón y Zona Colonial. Guía y excursión en seis idiomas, sin cambios de tarifas ni de reservas.

- 2026-12-21T00:58:28-04:00 · DEL-01 · Delfines en Punta Cana publicada y verificada en el catálogo. Hay 79 hoteles, 284 combinaciones de hotel y turno, 10 fotos autorizadas y seis idiomas. Solicitud sin cobro y pago completo solo tras confirmar el turno original o aceptar una propuesta. Panel, Telegram y correos comparten el estado de la reserva. Cloudflare Workers y GitHub Actions correctos para a9547665. Supabase con migración 20261221045255 y cinco funciones activas verificadas contra el código. En vivo se comprobó la galería y una cotización sin envío. Cobros y entrega de avisos externos simulados.

- 2026-12-21T01:05:51-04:00 · DEL-02 · Delfines muestra solo la hora de recogida por turno en el selector, el seguimiento, el panel y los avisos nuevos de correo y Telegram. Se conservan las rutas del proveedor y los puntos de encuentro. GitHub y Cloudflare correctos en 314f2d02. Verificada la página publicada con el hotel Nickelodeon. Supabase beditours-dispatch v8 activa y cotejada con el código. Sin cambios de base de datos, cron ni pagos.

- 2026-12-21T01:17:41-04:00 · SAM-01 · Samaná cierra las reservas a las 20:00 del día anterior, hora de República Dominicana. Se mantienen los horarios de las otras ocho excursiones.

- 2026-12-21T08:51:04-04:00 — Isla Saona: se verificó disponibilidad para rastreo e indexación en Search Console y se confirmó la aceptación de la solicitud de indexación. Pendiente inclusión efectiva. AI 3.0 operativo; seguimiento diario prioriza Saona y usa el identificador exacto del repositorio. Sin modificación del sitio ni Cron.

- 2026-12-21T09:18:19-04:00 — AI 4.0 comercial: código y mejoras de navegación en main; página Saona en vivo verificada, 12 fichas localizadas comprobadas, 96 URL públicas, traducciones completas. El motor de producción sigue en 3.0 (Edge v14 ACTIVE con JWT); despliegue 4.0 pendiente de autorización específica. GSC API sin conexión. No se alteraron tarifas, reservas, Cron ni presupuesto.

- 2026-12-21T09:21:51-04:00 — Propietario autorizó expresamente el reemplazo de growth-cycle. Supabase v15 ACTIVE, JWT true; los seis archivos coinciden exactamente con el commit de producto 2b731be. Salud previa: DB 16.78 MB, 3 Cron activos, 0 ejecuciones en curso. Último ciclo normal 09:00 RD (3.0, ok); primer ciclo 4.0 previsto 10:00 RD, todavía no observado. Search Console API continúa sin conexión. Sin cambios a reservas, precios, base de datos de negocio, Cron o presupuesto.

- 2026-12-21T10:00:25-04:00 — Configuración Search Console: propietario reportó API habilitada y permiso webmasters.readonly agregado; capturas confirman creación de configuración OAuth y cliente web. Publicación, consentimiento, token offline y secretos de Edge aún pendientes. Consola Cloud devuelve HTTP 403 en navegador de trabajo. No se han recibido ni guardado valores de credenciales; no instalar terceros ni activar facturación. Primer ciclo ordinario 4.0 verificado: 2026-12-21 14:00:00+00, estado ok, optimization presente, 36 solicitudes.

- 2026-12-21T10:14:24-04:00 — Propietario autorizó crear y publicar documentos de marca para OAuth de Search Console. Tres rutas independientes y públicas: /seo-ai/, /seo-ai/privacidad y /seo-ai/condiciones; alcance exclusivo del módulo SEO, contacto de asistencia designado y política de datos Google de solo lectura. Se añadió aviso enlazado en panel privado. No se cambian condiciones de excursiones, reservas, pagos, sitemap turístico, Cron ni infraestructura. Pruebas de catálogo (96 URL), panel mock, tres documentos y CI correctas. Cloudflare Workers Builds confirmó despliegue exitoso; la primera consulta web antes de terminar dio 404, no se revalidaron páginas en navegador. Pendientes completar Branding, publicación OAuth, consentimiento, secretos y lectura efectiva. No se realizó revisión jurídica profesional ni verificación de Google.

- 2026-12-21T10:41:07-04:00 — Google OAuth: captura confirma app en producción y autorización exitosa HTTP 200 del cliente propio con alcance webmasters.readonly. Propietario confirmó haber guardado los cuatro secretos GSC en Supabase; no se leen ni registran sus valores. Conexión del servidor aún no verificada: ciclo 10:00 RD AI 4.0 ok anterior a configuración, sin lectura GSC. Función claim confirma lectura diaria en primer ciclo de nueva fecha RD; próxima prevista 22-dic a las 00:00. Informe existente de investigación 06:15 actualizado para comprobar lectura agregada y distinguir cero de ausencia. No se modificaron infraestructura, Cron, reservas ni gastos.

- 2026-12-21T13:32:49-04:00 — El propietario pidió eliminar la concentración en Isla Saona y aplicar el motor a todas las excursiones. Código AI 4.0 en main: nueve fichas × seis idiomas (54), filtro comercial global, consultas diversas y puntuaciones con las mismas reglas, orden de inspección rotativo, rotación de 45 variantes localizadas, cobertura de Barco privado en intención/embudo, y reserva de solicitudes en el ciclo diario sin elevar 65/80 s. 15/15 casos simulados y panel mock correctos. Growth-cycle v19 ACTIVE, JWT true, 6/6 fuentes cotejadas. Último ciclo ordinario observado 13:00 todavía corresponde a la revisión anterior (12 fichas); verificar siguiente normal, lectura GSC diaria prevista 22-dic 00:00. Informe 06:15 actualizado para todo el catálogo, mismo horario. Sin cambios de reservas, condiciones, credenciales, Cron ni presupuesto. Publicación del panel no comprobada en vivo.

- 2026-12-21T19:55:00-04:00 · Conexiones desde Claude: GitHub con escritura (simulación), Supabase, Cloudflare, PayPal y Resend (dominio verificado). Lectura real: 3 Cron con último run correcto; ciclo AI 4.0 de las 19:00 RD en estado ok con 54 checks; lectura GSC todavía sin datos. El propietario confirmó las recogidas en Bayahibe para Delfines (efcca9f). Solo memoria; sin cambios de código ni producción.

- 2026-12-21T20:05:00-04:00 · Delfines: recogidas actualizadas según hojas Dolphin Explorer (95 hoteles, 235 combinaciones); migración 20261222000011 aplicada y cotejada; pruebas dolphin.mjs y dolphin-ui.py correctas.

- 2026-12-21T20:08:00-04:00 · Delfines: retirados 5 hoteles ausentes de las hojas; 90 hoteles (222 combinaciones) cotejados entre web y base de datos.

- 2026-12-21T21:10:00-04:00 · Delfines: pago en línea al reservar; turno confirmado o alternativo después. Migración 20261222005416 aplicada; prueba SQL revertida y pruebas locales correctas; sin cobros reales.

- 2026-12-21T21:05:00-04:00 · Delfines: textos aclaran que el efectivo se paga en el parque de delfines (página, seguimiento, avisos y panel).

- 2026-12-21T21:05:00-04:00 · Corrección del propietario: en Delfines el efectivo se paga el día de la actividad, al momento de la recogida o al llegar al parque.

- 2026-12-21T21:50:00-04:00 · Publicada /guia-preguntas-frecuentes (seis idiomas) con respuestas y políticas confirmadas por el propietario (cancelación 24 h, anticipo privado 40 % no reembolsable, buggy, ballenas 15/1–30/3, almuerzo y entradas incluidos).
- 2026-12-21T22:10:00-04:00 · Samaná: dos versiones por temporada (con ballenas US$125/70; sin ballenas US$105/65) en web, servidor y base.
- 2026-12-21T22:20:00-04:00 · Privadas: elección de destino (Saona/Catalina), horarios y tiempo por lugar.
- 2026-12-21T22:25:00-04:00 · Privadas: retirados horarios y duraciones del formulario; solo destino.
- 2026-12-21T22:30:00-04:00 · Privadas: descripción con lo que incluyen, en seis idiomas.
- 2026-12-21T22:35:00-04:00 · Portada: nuevos títulos y descripciones de las tarjetas privadas.
- 2026-12-21T22:45:00-04:00 · Privadas: botones Saona/Catalina visibles en el cotizador (parte del formulario de reserva).
- 2026-12-21T22:55:00-04:00 · Auditoría completa: restaurada en /samana la frase que exige la revisión SEO; actualizadas pruebas desfasadas (ui.py, growth-controller.ts). Pendientes: desplegar growth-cycle (texto Delfines), cierre de reserva de prueba BED-B247092B48FA, protección de contraseñas filtradas, borradores TikTok manuales.

- 2026-12-21T22:55:00-04:00 — Mejoras de auditoría: política de cancelación junto al botón de reserva en las nueve excursiones (seis idiomas); reserva de prueba BED-B247092B48FA rechazada (se conserva la fila); growth-cycle v21 como import fijado a 75c8ed8 (texto de delfines actualizado). El repositorio debe seguir público mientras las funciones se desplieguen por import fijado desde GitHub.

- 2026-12-21T23:10:00-04:00 — Telegram: «Visitas de la web» muestra en vivo Cloudflare Web Analytics (países, origen, orgánicas, páginas, dispositivos). Requiere el secreto CF_ANALYTICS_TOKEN (Account Analytics: Read), pendiente del propietario. La medición propia con consentimiento sigue en «Reservas y clics» (0 sesiones hasta la fecha: casi nadie pulsa «Permitir medición»).

- 2026-12-21T23:25:00-04:00 — El propietario guardó CF_ANALYTICS_TOKEN (solo Account Analytics: Read) y confirmó que «Visitas de la web» muestra datos en Telegram.

- 2026-12-21T23:50:00-04:00 — Redes (orden del propietario): publicaciones con fotos reales propias (assets/social), SIN precios, WhatsApp y enlace; 12 temas con Delfines, Saona VIP, barco privado y preguntas frecuentes; rotación por el tema menos reciente. Pendiente: los archivos generados no se depuran solos y la generación se detiene al llegar a 38 MB.

- 2026-12-21T23:55:00-04:00 — social-cycle envía al Telegram del propietario cada foto o video nuevo para subirlo a mano a TikTok y estados de WhatsApp.

- 2026-12-22T00:05:00-04:00 — Letras y botones de fotos/videos suavizados (atlas de 96 px con supermuestreo).
