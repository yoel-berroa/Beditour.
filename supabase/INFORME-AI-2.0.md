# Beditours AI 2.0 · Informe de puesta en marcha

19 de diciembre de 2026 · America/Santo_Domingo · [Panel privado](https://beditours.com/admin-reservas#crecimiento) · [Operación y recuperación](GROWTH.md)

## Evidencia

- Revisión de partida 0101a2a3ec675c313ae086767d5a4f6c9b2d8d0b. Sitio estático, tres guías, doce URL públicas, SEO técnico básico y una automatización horaria en ChatGPT. Sin almacenamiento de crecimiento ni tareas de Supabase Cron.
- Publicación del sitio [cf77b93](https://github.com/yoel-berroa/Beditour./commit/cf77b938968985530ec2373bf84ffd78b86851fa). [Compilación de Cloudflare](https://dash.cloudflare.com/10b6ab118b213f0f54db53d9f1ef49df/workers/services/view/beditour/production/builds/46a2e9ac-9b93-4adc-8a66-37d8cb0a719a) completada. Se compararon los archivos servidos y el contenido local. Directorios de servidor y pruebas excluidos de la web.
- Primer ciclo programado observado el 19 de diciembre a la 01:00:00.085 RD. Fin a la 01:00:04.179. Resultado guardado ok al primer intento. 35 consultas web, 14 páginas públicas, 226 referencias internas, 14 bloques JSON-LD comprobados sintácticamente y 19 de 101 recursos en la primera rotación. Sin incidencias detectadas en ese alcance. El contador de URL del mapa no es un indicador de indexación.
- Un intento adicional en la misma hora devolvió skip. Se comprobó un único registro horario y una copia de recuperación. Se registraron seis prioridades, tres fuentes de competencia, dos preguntas y una oportunidad de comprobación institucional. La consulta a la función de coordinación con un ticket inválido devolvió HTTP 403.
- En el arranque no había sesiones de visitantes con permiso ni reservas atribuidas. Permanecían dos registros comerciales previos. No se deduce la procedencia de esas reservas. No hay evidencia de crecimiento o de causalidad en esta primera lectura.

## Alcance de cada motor

| Motor | Verificado en la puesta en marcha | Límites |
| --- | --- | --- |
| SEO | Análisis del sitio, títulos, etiquetas, inventario y enlaces, propuestas por intención y tareas ordenadas. Se completaron dimensiones de imágenes. | Falta autorizar Search Console. Las hipótesis de consulta no son rankings ni medidas de competencia externa. |
| AEO | Preguntas observadas, respuestas en guías y dos tablas comparativas. | No se puede garantizar un fragmento destacado. |
| GEO | Entidad TravelAgency y referencias oficiales, lectura estructurada, clasificación de referentes y campos de citas verificables. | No se han comprobado citas externas por sistemas de IA. |
| LSEO | Nueve zonas mencionadas en el sitio y dos guías sobre movilidad y destinos. | Sin acceso verificado a Google Business Profile ni a resultados de Maps. |
| CRO | Medición opcional, embudo por sesión, lectura agregada de reservas, reglas de prueba de enlaces. | Sin una muestra de visitantes. Las pruebas de conversión y variantes se simularon, sin campañas reales. |
| ORM | Registro privado de evidencias, tareas de reseñas, recurrencia por temas y control de referencias. | Sin canal conectado de reseñas. Ningún mensaje ni opinión publicado. |

Se revisan páginas y oportunidades cada hora. A medianoche dominicana se renueva la evaluación diaria con datos disponibles. Los lunes se evalúa la estrategia y al cambiar de mes se registran las cinco ventanas. En la instalación se inicializaron las tres evaluaciones. La automatización de investigación editorial está programada a las 06:15 de cada día con acceso a búsquedas permitidas y sin publicación obligatoria. Su primera ejecución en la nueva configuración sigue pendiente al redactar este informe. Las pruebas de CTA solo se activan si se cumplen los mínimos documentados.

## Pruebas y seguridad

- Las siete fichas en producción permitieron consultar el calendario desde un navegador con otra zona horaria. Se comprobó el cierre del día y la disponibilidad de una fecha posterior. El acceso al panel mostró inicio de sesión. La página de pago sin clave mantuvo el cobro deshabilitado.
- Los escenarios de reserva, seguimiento y panel se ensayaron con servicios simulados. Los diez tramos de anticipo, la validación de moneda, la captura duplicada y el consentimiento de mensajería se ensayaron sin llamar a los proveedores. No se hizo un cobro nuevo ni una reserva de cliente durante esta actualización.
- Se probaron en una transacción reversible la recolección, la imposibilidad de atribuir una reserva ficticia, el rechazo de usuarios ajenos, la lectura administrativa con un usuario de prueba temporal y la utilización única de tickets. Se comprobó la interfaz a 390 píxeles con una sesión simulada y agregados reales. No se accedió con la contraseña del propietario.
- Los controles anónimos no conceden administración. Las tablas nuevas tienen RLS y privilegios restringidos. El asesor de Supabase mantiene avisos anteriores sobre protección de contraseñas filtradas y una tabla con RLS sin política. No se modificó la autenticación.
- La detección de 404, los límites de muestra, la lectura del mapa y las decisiones A/B se probaron localmente con casos controlados. Las métricas de campo necesitan tráfico con autorización.

## Archivos afectados

- Portada, catálogo y guías en index.html, guias.html, guia-saona-o-catalina.html, guia-excursiones-punta-cana-en-familia.html, guia-que-ver-en-santo-domingo.html, guia-recogida-punta-cana-bayahibe.html y guia-samana-o-santo-domingo.html.
- Fichas en isla-saona.html, isla-catalina.html, santo-domingo.html, samana.html, buggy.html, lancha-privada.html y barco-privado.html.
- Medición y panel en medicion.js, reservar.js, admin-reservas.html y crecimiento.js. Se actualizó sitemap.xml. El archivo robots.txt existente pasó la comprobación sin cambios.
- Supabase en functions/growth-cycle, migraciones beditours_growth y growth_checkpoints, activate-growth.sql, GROWTH.md y este informe.
- Verificación en tests/catalog.py, tests/growth-controller.ts, tests/growth_ui.py y tests/growth.sql. Se reutilizaron tests/ui.py y tests/payments.mjs.

## Costes y siguientes comprobaciones

Presupuesto nuevo de US$0. Sin altas, compras ni modelos contratados. Facturación total de cuentas externas sin acceso verificado. La base ocupaba alrededor de 14 MB al inicio. La referencia de [Supabase Free](https://supabase.com/pricing) es 500 MB de base, 5 GB de salida y 500.000 invocaciones Edge incluidas al mes. Un ciclo normal por hora supone 720 invocaciones del coordinador en 30 días, aparte del resto del proyecto. [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) admite 100.000 peticiones de cómputo al día y [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) indica 3.000 minutos mensuales para Free. No se instaló un flujo nuevo de GitHub Actions. Los servicios gratuitos pueden pausar o limitar la ejecución.

Revisar las primeras observaciones editoriales, conectar solo fuentes autorizadas y gratuitas, y verificar los indicadores de captación después de disponer de muestras. Las prioridades son propuestas y no garantías comerciales.
