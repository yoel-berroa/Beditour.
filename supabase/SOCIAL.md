# BEDITOURS SOCIAL AI 1.0

Panel privado: https://beditours.com/admin-reservas#social. Telegram: /social.
La configuración inicial es **evaluación**, sin autorización de publicación pública. TikTok es asistido; no se usan métodos no oficiales.

## Despliegue y operación
- Las migraciones de Social AI crean un esquema privado, controles de acceso, registro de ejecuciones, biblioteca original y puertas de publicación independientes. No alteran la lógica de reservas, PayPal ni SEO.
- El bucket privado `beditours-originals` conserva archivos sin modificar; 20 MiB por archivo, 200 MB/200 archivos en la biblioteca. Solo archivos con derechos confirmados y consentimiento pueden utilizarse. Los enlaces firmados son temporales.
- `social-cycle` exige JWT y ticket UUID de ejecución emitido por la base de datos; lee las credenciales únicamente del entorno. Las pruebas privadas crean una foto no publicada en Facebook y la eliminan; Instagram crea contenedores sin publicarlos. Las pruebas de QA utilizan archivos sintéticos, no contenido de clientes.
- Supabase Cron: un único trabajo social (`beditours-social`, minuto 17 de cada hora). Verificación de Meta aproximadamente cada seis horas; borradores planificados tres días por semana. No se crean coordinadores externos.
- Para restaurar el horario en otro entorno autorizado: `select cron.schedule('beditours-social','17 * * * *','select bt_social.dispatch()');`
- Credenciales necesarias: META_PAGE_ACCESS_TOKEN, META_PAGE_ID, META_INSTAGRAM_ID, META_APP_SECRET. Nunca escribir los valores en el repositorio. El JWT anónimo utilizado para invocar Edge es público, no otorga acceso administrativo; ticket y RPC de servicio constituyen el control.
- El panel permite crear/editar/aprobar/rechazar borradores, programar, subir multimedia, ver estados, derechos, métricas de seguidores y atribución social agregada. El modo de publicación debe elegirse y autorizarse explícitamente por el propietario; un cambio de modo o pausa vuelve a bloquear la publicación.
- En semiautónomo solo se entregan borradores aprobados. En autónomo también se seleccionan los borradores editoriales programados con material apto autorizado para reutilización. Facebook admite texto/fotos; Instagram JPEG y MP4 según prueba privada vigente. Las escrituras públicas no se reintentan a ciegas: si no se confirma el resultado, se solicita revisión.
- Telegram utiliza la comprobación del webhook y propietario existentes. El menú /social comparte la deduplicación de actualizaciones. Los archivos recibidos se guardan sin autorización automática hasta que el propietario confirme los derechos desde Media Center.
- No se han contratado servicios ni añadido suscripciones. Las cuotas gratuitas tienen límites y no existe garantía de disponibilidad ininterrumpida. La clasificación visual automatizada avanzada, edición de video original, generación mediante modelos de imagen, revisión externa de Meta, investigación de tendencias fuera de las evidencias SEO y publicación directa TikTok quedan pendientes. El motor editorial utiliza observaciones comprobables del motor SEO y atribución de visitas consentida cuando existan datos.

## Pruebas y seguridad
`node --experimental-strip-types tests/social.mjs` verifica el menú previo de operaciones, autenticación y acceso al menú Social AI con proveedores simulados. Las pruebas privadas Meta se observan en la sección de actividad del panel. No son una prueba de publicación pública.

### Administración completa desde Telegram
El propietario autorizado puede usar `/social` para gestionar la biblioteca y sus derechos, ver originales, clasificar/describir/excluir/restaurar/eliminar material, crear y editar borradores, seleccionar material, fijar fechas locales (República Dominicana), aprobar/rechazar, consultar estadísticas y conexiones, cambiar modo, pausar plataformas y revocar o conceder autorización pública. La autorización pública, los derechos de material y la eliminación requieren una confirmación de un solo uso que vence a los cinco minutos; las respuestas de edición vencen a los diez minutos. Cambiar modo/plataforma o pausar revoca la autorización. La API de TikTok sigue asistida y las autorizaciones de cuenta externas se gestionan en el proveedor. No enviar claves ni tokens al bot. La migración agrega un RPC solo de servicio y una tabla privada de intenciones; no altera el webhook ni permisos existentes de reservas. La versión de prueba del bot usa `node --experimental-strip-types tests/social-telegram.mjs`.


### Motor de creación original (20/12/2026)
El motor creativo está integrado en el mismo ciclo Supabase Cron. Ocho temas editoriales de excursiones y guías verificadas en español e inglés, seleccionados a partir de observaciones recientes SEO, rotación y datos reales de sesiones y reservas cuando estén disponibles. El módulo genera gráficos originales (720×900 JPEG) y reels ilustrados verticales (720×1280 MP4, H.264, seis segundos y sin audio); no depende de servicios externos de pago. Las composiciones pueden incorporar JPEG auténticos del propietario clasificados en el mismo tema, únicamente si sus derechos y uso automático están autorizados. La revocación del original excluye derivados; los originales permanecen intactos. No se presentan ilustraciones como fotografías de destinos.

- Generación de hasta una pieza por ciclo, con dos intentos máximos. Límite creativo preventivo 150 MB dentro del máximo total de 200 MB; al acercarse al límite se detiene la creación hasta liberar espacio. La capacidad de almacenamiento no es ilimitada. Al actualizar un video, la versión vieja se borra siempre. Los borradores y multimedia originales del propietario se conservan.
- Horario de inicio: lunes, miércoles y viernes, 16:00 RD; primer ciclo extraordinario el 20/12/2026. Las solicitudes manuales por Telegram siguen requiriendo aprobación. Facebook e Instagram conservan la puerta de publicación previamente autorizada, las pruebas privadas y el control por plataforma. Un reel puede requerir el siguiente ciclo de publicación tras procesarse.
- Telegram /social → Crear contenido propio: permite elegir tema e idioma. En Publicaciones → TikTok se exporta el archivo y texto para publicación manual. Las capacidades de TikTok dependen de revisión y consentimiento oficiales.
- La biblioteca y el panel muestran el origen (propietario, diseño, composición fotográfica, reel). Las visitas con UTM y bt_post se atribuyen a la publicación únicamente mediante la sesión existente y consentimiento de medición; las métricas faltantes nunca se convierten en cero.
- Validación real: Facebook foto generada privada verificada y eliminada; Instagram contenedores de imagen y reel generados terminaron el procesamiento, sin publicación pública de QA. Se verificó el guardado en la biblioteca de una imagen y un reel del calendario de Samaná. El resultado público se verifica en el ciclo programado.
- El renderer incluye JPEG JS (licencia en vendor) y mapa de glifos DejaVu (licencia en vendor); el vídeo original no contiene archivos de terceros. Test local: `node tests/social-creative.mjs`. Los resultados de publicación/estadísticas dependen de las respuestas oficiales, no de mocks.

- Las pruebas privadas se renuevan en el mismo ciclo horario antes de los 30 días de vigencia. Un ciclo de QA es exclusivamente privado; los formatos generados requieren sus propias pruebas vigentes.

## Plan diario (29/12/2026; sustituye los horarios anteriores)
- `bt_social.hora(clase)`: historia1 8:00, foto 12:30, video 19:30, historia2 20:30 (RD). `drafts.clase` dice qué es cada publicación; el límite de 12 horas entre dos iguales va por clase.
- `beditours-social` corre cada 10 minutos (`*/10 * * * *`). `dispatch()`: si hay algo a su hora, turno `solo` (publica y envía el estado de WhatsApp); si no, un turno por hora prepara lo siguiente; el resto no hace nada.
- Temas: `demanda(tema)` da un nivel de 1 a 5 y `tema_del_dia` lo multiplica por los días sin salir. La segunda historia acompaña al video de esa noche. Los videos los elige `scripts/video/guiones.py` (`siguiente`) con `demanda.json`; se renueva con `scripts/video/demanda.sql`.
- Telegram: `beditour_social_whatsapp` entrega las dos historias a su hora y el video desde las 8:00. `failures()` y `tiktok_seguir()` avisan de lo que no salió, con hora y red.

## Aprendizaje (29/12/2026)
- `resultados(desde, hasta)`: última medida de cada foto y video en Facebook, Instagram y TikTok. `aprender()` corre sola en el primer turno de cada semana y guarda en `aprendizaje` piezas, redes, visitas, reservas y `factor` (0,7 a 2). Mezcla con 6 piezas neutras para que un golpe de suerte no mande. Visitas: `bt_growth.hits` canal social. Reservas: `found_via` Facebook, Instagram o TikTok, sin canceladas ni pruebas; las pagadas pesan el doble.
- Lo usan `tema_del_dia` (fotos e historias) y `prioridad` en `scripts/video/demanda.json` (videos, cada lunes con la tarea de guías). Ese número junta búsquedas y resultados: no publicar aparte vistas, visitas ni reservas, el repositorio es público.
- `resumen_semanal()`: lunes desde las 9:00 RD, un mensaje por Telegram. `resumen_texto(lunes)` lo enseña sin enviarlo.
- Facebook: `facebookMetrics` prueba cada medida por separado; con `input.medir` (QA) enseña qué nombres acepta Meta.

## Página del perfil (29/12/2026)
`hoy.html` y `hoy.js`: enlace del perfil de Instagram (`beditours.com/hoy`) y TikTok (`beditours.com/hoy?r=tiktok`). La función Edge `hoy` (GET público, sin parámetros) devuelve solo las rutas de lo último publicado con `beditour_hoy()`. Tarjetas, precios e idiomas salen del inicio: no escribir precios aquí. Prueba: `tests/hoy.py`.

## Almacén (29/12/2026; sustituye los topes anteriores de 150/200 MB)
- Bucket privado `beditours-originals`: freno en 250 MB (decidido por el propietario), 300 con los archivos que él suba, aviso a 200 MB (`bt_social.almacen_revisar`, en cada turno). Plan gratis de Supabase: 1 GB guardado y 5 GB de transferencia al mes; un video diario gasta unos 2 a 3,5 GB.
- `beditour_social_cleanup`: borra 2 horas después de publicar. Espera si queda una red pendiente o en revisión (8 días) o TikTok sin entregar (3 días si falló). También quita restos de más de un día sin registro.
- `publishDue`: un fallo antes de pedir la publicación vuelve a la cola (`reset`), hasta 6 intentos; después de pedirla, a revisión sin repetir.

## TikTok por Buffer
TikTok no aprueba programas que solo suben a cuentas propias; se publica con la cuenta gratuita de Buffer del propietario (canal `bedi.tours`). `bt_social.tiktok_enviar(media)` envía un video; `tiktok_consulta()` solo mira la conexión. El estado `revisar` no se repite solo. Se declara como contenido promocional propio, como pide TikTok. En Buffer no se conectan Instagram, Facebook ni YouTube, para no duplicar.
