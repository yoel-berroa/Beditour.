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
- No se han contratado servicios ni añadido suscripciones. Las cuotas gratuitas tienen límites y no existe garantía de disponibilidad ininterrumpida. La clasificación visual automatizada, edición avanzada de multimedia, investigación de tendencias, aprendizaje de estrategia, revisión de aplicación Meta, estadísticas detalladas y publicación TikTok quedan pendientes de validación/implementación. La medición de sesiones y reservas es agregada por canal, no por cada publicación.

## Pruebas y seguridad
`node --experimental-strip-types tests/social.mjs` verifica el menú previo de operaciones, autenticación y acceso al menú Social AI con proveedores simulados. Las pruebas privadas Meta se observan en la sección de actividad del panel. No son una prueba de publicación pública.
