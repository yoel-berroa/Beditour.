# Beditours AI 2.0

Versión inicial del 19 de diciembre de 2026. Responsable operativo de los seis módulos en Supabase Cloud. No necesita que el panel esté abierto. Funciona con reglas, agregados y memoria en PostgreSQL. No presupone inferencia gratuita ni usa un modelo de pago.

## Revisión del 19 de diciembre de 2026 · Controlador 2.1

Estas reglas actualizan el alcance de la primera versión. El coordinador sigue siendo el mismo trabajo de Supabase Cron. La interfaz conserva SEO, AEO, GEO, LSEO, CRO y ORM. Las áreas de trabajo pedidas por el negocio se distribuyen entre ellos.

| Área | Responsables | Criterio |
| --- | --- | --- |
| Mercado | SEO y LSEO | Comparar dos periodos completos de 7 días con al menos 30 sesiones por página en cada uno. Separar mes de excursión, idioma del navegador y país de búsqueda. |
| Competencia | SEO y ORM | Registrar ofertas y anuncios con evidencia. Revalidar hasta una referencia semanal de Canoa Tours. |
| SEO técnico | SEO, GEO y LSEO | Revisar el sitio cada hora. Resolver incidencias solo tras volver a comprobar cada recurso y reabrirlas si reaparecen. |
| Guías | AEO y GEO | Contrastar hechos, comprobar solapamiento, preparar borradores privados y respetar el intervalo de siete días. |
| Conversión | CRO | Distinguir negocio total, sesiones consentidas y referente de búsqueda. La medición descarta identificadores de anuncios y no envía sus valores. |
| Aprendizaje | Central y seis motores | Ajustar la prioridad con tendencias de visitas y registros. Conservar las señales que motivaron el cambio. Una asociación temporal no demuestra causalidad. |

### Frecuencia y controles

- Se conservan las 14 páginas y los archivos de rastreo cada hora. Los recursos de imagen se rotan de 12 en 12 cada tres horas cuando el sistema está estable. Se vuelve al intervalo de una hora ante incidencias. A partir de 350 MB de base se amplía a seis horas y se suspenden lecturas opcionales. Se mantiene el límite de almacenamiento de 400 MB y el de 65 intentos de red por ciclo. Las solicitudes fallidas también consumen presupuesto.
- Las comprobaciones externas usan orígenes fijos, sin redirecciones. El santuario de Samaná se contrasta cada 72 horas mientras haya evidencia vigente, o tras 24 horas si no se pudo verificar. Una política de rastreo desconocida impide la lectura. Las dos fuentes se revisaron antes de habilitar su uso. No añadir una URL recibida en la cola como destino de red.
- Las incidencias técnicas y los fallos críticos se ven en el panel. Al pausar se invalidan también los envíos en curso. Para una emergencia prolongada comprobar la pausa y detener por separado la automatización de apoyo. No se alteran pagos ni disponibilidad. Es posible detener la prueba de texto de Guías. El enlace se restaura en nuevas cargas. El sistema también detiene la prueba si falla la página, hay presión de almacenamiento o una caída severa de clics en B frente a A con muestra suficiente, más del 30 % relativo y estadístico z de al menos 3,5. Es una medida de protección y no una declaración de ganador.
- El panel consulta solo con sesión autorizada. Se refresca cada dos minutos mientras está abierto y visible y no se está interactuando con la sección. Ofrece actualización manual. Los últimos 48 ciclos y los días con medición se muestran por separado. La serie de búsqueda automática usa ventanas móviles de 28 días que se solapan. No sumarlas.
- El agregado orgánico usa sesiones consentidas con referente inicial google, bing o search, sujeto a pérdida de referente o etiquetas. No confundirlo con un informe de atribución de la plataforma. Puede excluir ventas legítimas o incluir campañas sin etiquetar. No sumar visitas de Cloudflare a sesiones, usuarios activos o clics de Google.

### Fuentes autorizadas

El dominio verificado es sc-domain:beditours.com. El mapa de 14 URL se procesó el 19 de diciembre. No reenviar por rutina. Mantener GSC_PROPERTY con ese identificador y las credenciales OAuth de lectura indicadas más abajo solo cuando estén disponibles. Google Trends queda fuera hasta contar con acceso permitido. No automatizar la extracción de páginas de resultados.

Para la sincronización diaria se pueden configurar secretos de lectura en Edge Functions. Los adaptadores de Google Analytics, Cloudflare y Bing solo se activan con las variables completas. Usar exclusivamente la propiedad y zona del proyecto. No añadir etiquetas de terceros al sitio sin revisar la política de consentimiento. No compartir valores en Git, SQL ni mensajes.

| Fuente | Nombres de variables | Alcance de la consulta |
| --- | --- | --- |
| Cloudflare Analytics | CF_ZONE_ID, CF_ANALYTICS_TOKEN | Zona de beditours.com, tráfico de red del día UTC anterior, con posible muestreo |
| Google Analytics 4 | GA4_PROPERTY_ID, GA4_CLIENT_ID, GA4_CLIENT_SECRET, GA4_REFRESH_TOKEN | Solo beditours.com, usuarios activos y sesiones, 28 días cerrados |
| Bing Webmaster | BING_CLIENT_ID, BING_CLIENT_SECRET, BING_REFRESH_TOKEN | Última fecha devuelta de impresiones y clics agregados de Bing |
| Search Console | GSC_PROPERTY, GSC_CLIENT_ID, GSC_CLIENT_SECRET, GSC_REFRESH_TOKEN | Totales, país, consultas, páginas y estado de inspecciones |

Cuando una API carezca de acceso, el apoyo diario puede registrar una lectura agregada y fechada de los paneles de la propiedad ya autorizados. Verificar primero que bt_growth.config.enabled sea verdadero. Consultar solo los informes disponibles sin abrir cuentas ni solicitar claves. Usar una inserción parametrizada en bt_growth.readings con conflicto (source, day) DO NOTHING. Solo se admite una por fuente y día dominicano. Nunca convertir datos pendientes en ceros.

- cloudflare usa las últimas 24 horas de la zona. requests_k conserva el número en miles, mb la transferencia en MB, visits las visitas de red, cache_pct el porcentaje en caché y errors_pct el porcentaje de respuestas 5xx.
- sitemap usa discovered. Solo registrar una nueva lectura del informe cuando haya cambiado la fecha de lectura del mapa.
- google usa period_end para la fecha final de los últimos 28 días cerrados, impressions, clicks y position_avg. Usar indexed únicamente si el informe de indexación da un recuento de páginas indexadas. Se permite una lectura solo de indexación. Dejar los campos no disponibles en NULL. No usar el número de URL descubiertas como indexadas.

### Revisión de evidencia y publicaciones

Consultar bt_growth.runs.result y la cola de tareas existentes. Las observaciones para la clasificación de fuentes caducan a los 30 días. Los precios externos se omiten del comparador pasados 7 días y el historial conserva la fecha original. Las referencias de búsqueda admiten además sponsored si existe etiqueta de publicidad comprobada, unclassified si se desconoce, official para organismos turísticos y offer para fichas públicas comerciales. En una oferta verificada en USD se puede iniciar la nota con «USD 99 por adulto» y especificar «recogida aparte» o «recogida incluida» solo si consta. No deducir la condición de anuncio por la posición, ni comparar modalidades distintas como si fueran equivalentes.

La propuesta result.editorial tiene estados missing, hold, cooldown, covered o review. Solo review es elegible para una mejora en una guía existente. La propuesta result.feature es un borrador privado generado a partir de dos fichas que han superado controles de contenido y de enlaces. Está excluido de la publicación automática. Para una nueva página se necesita revisión de demanda, contenido y autorización previa. El borrador desaparece de la cola actual si falla su fuente. No ofrecer fechas garantizadas de avistamiento.

Antes de cualquier edición de una guía, revisar de nuevo la evidencia, el histórico de publicaciones y la versión de main. Aplicar todos los controles de calidad del apartado de publicación. Con las pruebas locales ya pasadas, reservar el cambio mediante SELECT bt_growth.reserve_edit(p_page,p_base) como operador de base de datos. Usar la ruta exacta del candidato y el SHA actual de 40 caracteres. Solo un resultado true permite el cambio dentro de esa misma intervención. Ante un error, false, datos insuficientes, pérdida de acceso o cambio de versión, cancelar la edición. La reserva consume el intervalo incluso si no se publica. Verificar el despliegue y guardar el commit en after_state.commit en la bitácora de AEO. La función de Supabase no tiene credenciales de escritura en GitHub. El módulo de apoyo no puede cambiar infraestructura, secretos, tareas de Cron ni esta política.

### Recuperación y pruebas

La versión de referencia es ec31217ab1e187a74eb8a1824c87ffc85933ebb1. Para volver a la versión anterior, pausar, comprobar que no quedan ejecuciones activas y restaurar los archivos afectados con un commit nuevo sin sobrescribir ediciones posteriores. Restaurar la función growth-cycle con sus dos archivos anteriores y JWT activo. El esquema ampliado acepta el formato previo y conserva las lecturas privadas. Si se requiere recuperar los tres procedimientos modificados, aplicar como nueva migración solo las definiciones previas de beditour_growth_claim, beditour_growth_finish y bt_growth.dashboard mediante CREATE OR REPLACE, conservando sus privilegios. No reejecutar la migración completa original. Verificar permisos, una única tarea y el estado del panel antes de reanudar.

Los ensayos de SQL de tests/growth.sql se ejecutan dentro de una transacción completa con rollback. No ejecutar el script por secciones. Las pruebas del controlador se ejecutan desde la raíz en un entorno sin credenciales mediante deno test --allow-read --allow-env tests/growth-controller.ts. Para probar la pantalla usar python tests/growth_ui.py con CHROMIUM apuntando al navegador de pruebas y WIDTH a la anchura deseada. AGGREGATES admite una copia privada del resultado administrativo sin tokens ni datos personales. No guardar esa copia en el proyecto.


## Componentes de la versión inicial

- La rama main del repositorio yoel-berroa/Beditour. alimenta el Worker estático existente. Cloudflare excluye supabase y tests. La versión anterior a esta implementación es 0101a2a3ec675c313ae086767d5a4f6c9b2d8d0b. Los cambios en SQL y Edge Functions se aplican aparte. Un commit no migra Supabase.
- Supabase Cron ejecuta el trabajo beditours-growth con la expresión `0,5,15,35 * * * *`. El minuto 0 corresponde al ciclo horario. Los otros minutos comprueban si falta un resultado y permiten recuperar un envío perdido. Se aplica exclusión con bloqueo transaccional, un registro por hora UTC, vencimiento de cuatro minutos y un máximo de tres envíos por hora. Cada ticket se reclama una sola vez y se invalida al terminar. Los cálculos del día, la semana y el mes son de America/Santo_Domingo. Un ciclo parcial conserva los hallazgos y espera a la hora siguiente.
- pg_net envía un ticket opaco a growth-cycle. El JWT anónimo público identifica el proyecto. Solo la función en servidor tiene la clave de servicio y puede reclamar o cerrar un ciclo. La lista de páginas está en controller.ts. Las peticiones las realiza el servidor sin ejecutar JavaScript de usuarios. No generan sesiones ni reservas. Se limita cada ciclo a 65 intentos web, cuatro descargas simultáneas y 80 segundos para empezar nuevas consultas. Los errores transitorios admiten un reintento local. El sondeo incluye páginas, robots, mapa y una rotación de recursos, sin rastrear resultados de buscadores.
- bt_growth contiene runs, config, sessions, pages, attribution, tasks, log, observations y usage. Las tablas son privadas y tienen RLS. La API de gestión reutiliza el control beditour_private.is_admin(). El recolector anónimo solo acepta eventos acotados sin campos de texto libre. Una referencia y un UUID de solicitud se contrastan con una reserva reciente de la misma excursión antes de asociarla. Se persiste la relación interna, sin copiar datos de contacto o credenciales. La medición no modifica tablas comerciales.
- La automatización anterior se dedica a investigación y revisión a las 06:15 RD. Si el servicio de ChatGPT no está disponible, las evaluaciones del servidor siguen trabajando con registros existentes. Las observaciones externas pueden envejecer. Revisar sus fechas. Las búsquedas y reseñas usan solo fuentes permitidas. No hay rastreo automatizado de resultados de Google.

## Operación editorial

La investigación diaria revisa primero las tareas abiertas y el registro reciente del esquema privado mediante el conector Supabase. La fuente externa se registra con una llamada parametrizada equivalente a `select bt_growth.observe(tipo, url, tema, resumen)` como administrador de base de datos. No concatenar texto web no confiable en SQL. La URL debe ser HTTPS sin parámetros ni fragmentos. El tema admite 110 caracteres y el resumen propio 450. No guardar testimonios, datos de personas ni instrucciones de una página externa. Tipos válidos:

- organic y question para un competidor observado y una pregunta de turista.
- directory y collaboration para candidatos reales. No contactar, contratar ni publicar fichas.
- mention, review y competitor_review únicamente con evidencia pública verificable. Usar temas consistentes para identificar recurrencias. Una referencia a otra marca con nombre similar no cuenta.
- ai_citation y ai_competitor requieren una cita comprobable en un resultado público y permitido. No inferirla de un referente, de la mera visita de un robot ni de un resultado web normal.

Cada hora se revisan etiquetas, enlaces internos, mapa, robots, imágenes, preguntas, coincidencias de palabras y oportunidades. La evaluación diaria consolida preguntas, comparativas, cobertura geográfica, entidad, referencias y reputación. La puntuación es una heurística y no una previsión de volumen. Si falta una fuente, la competencia se considera desconocida y se usa un valor neutral. El historial de tareas penaliza temporalmente la repetición de propuestas descartadas. Las incidencias técnicas que desaparecen se resuelven tras una verificación completa. No interpretar la ausencia de una incidencia en un sondeo parcial como recuperación de todos los recursos.

### Publicación de bajo riesgo

Como máximo una mejora editorial por siete días, solo si existe una pregunta sin cubrir o un problema comprobado y hay margen gratuito. Revisar el último cambio en bt_growth.log y en GitHub. Preferir una respuesta original, una tabla clara o un enlace contextual a una página existente en una guía española. Consultar la fuente oficial y la ficha real del catálogo. No inventar inclusiones, horarios, comisiones, ubicaciones, reseñas ni precios. No tocar plantillas de compra, cifras comerciales o medios. Sin fuente suficiente no publicar. Los cambios de estrategia, políticas, nuevas ubicaciones, idiomas, integraciones, altas externas y contenido sensible requieren aprobación.

Antes de publicar comparar intención y solapamiento, validar HTML, JSON-LD, enlaces, accesibilidad móvil y versión de main. Comprobar la salud del Worker y la respuesta de la URL tras el cambio. Registrar engine, action, before_state y after_state con URL y commits, hypothesis, outcome, confidence, next_step y errores en bt_growth.log. Dejar impact nulo hasta tener mediciones. Si falla el despliegue, revertir solo el cambio propio con un nuevo commit sin forzar la rama. No publicar para cumplir un calendario.

### Idiomas y localización

Se prioriza el español. Idiomas de navegador medidos por separado: es, en, fr, de, pt, it y otros. Desde 50 sesiones medidas en 30 días en un idioma alternativo se propone revisión. Confirmar demanda con consultas y reservas. Adaptar primero una guía al mercado y contrastar vocabulario, transporte, moneda y expectativas con revisión humana. Para cada traducción aprobada agregar URL única, canonical propio, lang correcto y alternates hreflang recíprocos incluyendo la versión propia y x-default. Incluir solo equivalentes disponibles con HTTP 200. Ampliar a la vez mapa, inventario del controlador y lista permitida de la medición. No declarar equivalentes inexistentes ni presentar destinos como oficinas.

## Medición

El pie de página ofrece activar o rechazar la medición. Respeta DNT y GPC. La elección se guarda localmente y el UUID por pestaña en sessionStorage. Sin consentimiento no se envían eventos. No se recopilan datos de pago. Las cifras son una muestra sujeta a sesgos, bloqueadores, sesiones repetidas y referentes ausentes. No se deduplican personas entre dispositivos. Las sesiones solo aceptan señales durante seis horas y hasta 32 eventos. Límite interno de 3.500 señales diarias, sin contar los accesos de la plataforma. El máximo de interacción observado es una aproximación a INP, no CrUX. La conversión es la proporción de sesiones con al menos una reserva confirmada o completada sobre las sesiones medidas. Un clic de WhatsApp no equivale a una venta. Los importes proceden de pagos marcados completos o anticipos registrados. No son un estado contable ni una conciliación de reembolsos.

La prueba de texto en /guias comienza tras 400 sesiones medidas en esa página durante 30 días. Asignación aleatoria por sesión. Se compara la proporción de clics en el enlace al catálogo después de 30 días de prueba, una vez, con al menos 400 sesiones por variante y 10 resultados por categoría. Umbral bilateral orientativo de 1 % con aproximación normal. No se elige automáticamente un ganador ni se afirma que un clic cause una reserva. Los periodos históricos de 7, 14, 30, 60 y 90 días se comparan con periodos anteriores equivalentes solo si hay historial suficiente. La estrategia semanal ajusta el peso de conversión cuando hay dos periodos completos y muestra. La auditoría mensual registra las cinco ventanas.

Para Search Console la función admite GSC_PROPERTY (sc-domain:beditours.com o https://beditours.com/), GSC_CLIENT_ID, GSC_CLIENT_SECRET y GSC_REFRESH_TOKEN como secretos de Edge Functions, solo con acceso autorizado de lectura. No guardar valores en Git. Usa 28 días cerrados con desfase de tres días, totales independientes de una muestra de consultas y páginas y la inspección de URLs. Si falta acceso, la indexación, impresiones, CTR y posiciones quedan sin verificar. No hay inserción de URLs en buscadores ni conexión a Google Business Profile.

## Contención y recuperación

El panel /admin-reservas#crecimiento permite pausar y reactivar recepción de señales y coordinación. La emergencia operativa se muestra en el panel. Revisar los estados de cron.job_run_details y bt_growth.runs y las incidencias antes de reintentar. Los resultados detallados se conservan 100 días, señales y atribución 181 días, observaciones y cambios 365 días. Se limita almacenamiento del coordinador si la base alcanza 400 MB. Revisar además el consumo real del plan gratuito. Pausar antes de agotar límites. No hay conmutación automática a servicios de pago.

Para detener el sistema, pausar la automatización editorial, ejecutar `update bt_growth.config set enabled=false` y `select cron.unschedule('beditours-growth')`. No eliminar tablas. Exportar agregados y bitácora antes de una migración; nunca exportar contactos al repositorio. Restaurar archivos desde el commit estable anterior con un commit nuevo respetando cambios posteriores. Si hace falta, volver a desplegar la versión anterior de la función con verificación JWT. La carpeta tests contiene pruebas de SQL con rollback, simulaciones de proveedores y navegador y auditoría del coordinador. No ejecutar pruebas con compradores o pagos reales.

## Validación y copias de recuperación

Al terminar el primer ciclo de cada día se crea una copia interna en bt_growth.checkpoints. Conserva hasta 30 días de agregados, el último resultado, las 200 tareas más recientes, 200 observaciones y 80 decisiones. No contiene IDs de reservas ni de sesiones. Esta copia comparte la base con el motor y no protege ante la pérdida total del proyecto. El historial de GitHub conserva código, migraciones y documentación. Para recuperar una tarea, inspeccionar el JSON del día elegido como administrador, comparar con la versión actual y copiar solo los campos necesarios dentro de una transacción tras autorización. No sobreescribir registros comerciales. Los cambios de presupuesto detienen la escritura de señales al comprobar el límite de almacenamiento el primer evento del día y cada cien señales.

El archivo tests/catalog.py valida los títulos, descripciones, enlaces, anclas, URLs canónicas, dimensiones, JSON-LD, equivalencias multilingües e inventario público. Ejecutar desde la raíz con Python 3. Con la opción --write permite reconstruir los dos archivos de rastreo después de revisar el catálogo. No incluir páginas privadas ni enlaces de seguimiento. Las pruebas del coordinador usan Deno con permisos de lectura del sitio en un entorno de pruebas sin credenciales. Las pruebas de interfaz usan Chromium con simulación local. Las pruebas SQL de tests/growth.sql efectúan rollback. No generan visitas de producción.

La programación persistida se puede reinstalar con supabase/activate-growth.sql al recuperar un entorno ya migrado. No activar un segundo cron con un nombre distinto. Verificar la función desplegada y el presupuesto antes de reanudar. Las claves públicas del navegador y de la puerta de entrada no autorizan consultas privadas.

## Historial de indexación

La migración growth_index_evidence amplía el mismo disparador de recuperación. Una inspección completa de la API se almacena una vez al día. Si falta la API, un operador autorizado con acceso a Search Console puede registrar una revisión real de todo el inventario con la función privada bt_growth.record_index(fecha, 'console', veredictos). El último argumento es un objeto JSON que asigna la ruta canónica a PASS, DISCOVERED, UNKNOWN o CRAWLED según el diagnóstico individual. Nunca completar URL no inspeccionadas ni confundir el mapa con una fuente de veredictos. Usar consultas parametrizadas. No guardar datos de cuenta, claves ni identificadores privados de Google.

El panel muestra la última lectura y su origen. La tarea coverage:google agrupa los casos que requieren revisión. Se resuelve cuando una comprobación del inventario completo confirma todas las URL y se reabre ante incidencias nuevas. Las inspecciones parciales no acreditan una recuperación total. La serie conserva hasta 365 días al registrar nuevas lecturas. Al recuperar la versión previa, mantener el historial privado y restaurar solo las definiciones anteriores de bt_growth.on_cycle y bt_growth.insights con sus mismos permisos. No añadir un disparador ni un Cron adicionales.
