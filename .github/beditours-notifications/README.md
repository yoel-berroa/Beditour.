# Avisos de Beditours

La reserva se guarda con el endpoint existente. Cada alta nueva crea tres filas en bt_notify.jobs. La restricción única por reserva y canal impide que una segunda inserción en la cola duplique los avisos. La primera llamada sale de pg_net al confirmar la transacción. El trabajo bt-notify-recovery revisa cada minuto las altas sin cola, los envíos aplazados y los bloqueos vencidos. Solo despierta al trabajador si hay trabajo o corresponde comprobar el estado. El ciclo de crecimiento mantiene su programación.

## Uso

* Abre el panel en https://beditours.com/admin-reservas con la cuenta administrativa confirmada. En Contacto e historial puedes editar el seguimiento. Las actualizaciones simultáneas del panel se comprueban mediante un número de revisión.
* En el chat privado del bot usa /menu, /visitas, /hoy, /manana, /estado o /seo. Para guardar la hora, responde directamente al mensaje de la reserva en formato HH:MM de 24 horas de República Dominicana. El punto definitivo también se guarda respondiendo al mensaje correspondiente. Las solicitudes expiran en 15 minutos.
* El enlace de WhatsApp abre un borrador en el idioma de la reserva. Revisa el número y la autorización del cliente antes de enviarlo personalmente. No hay integración de envío automático en estos dos servicios.
* La consulta de ventas agrupa las reservas por su fecha de registro en República Dominicana y excluye cancelaciones. Muestra importes confirmados, cobros registrados y saldos. Los cobros de este resumen corresponden a esas reservas y pueden haberse realizado otro día. La lectura de Cloudflare es la última disponible. Las sesiones internas corresponden a 24 horas.
* El formulario guarda el idioma en la primera línea de las observaciones. Se admiten es, en, fr, pt, it y de. En Saona se reservan 12 caracteres para esa línea. El servidor valida el idioma al insertar. El panel distingue contactos, horarios y puntos definitivos de los datos originales.

## Operación y permisos

El archivo estado.sql documenta el esquema aplicado en el proyecto existente. No es un instalador repetible. Depende del esquema previo de reservas, el registro de administradores, el JWT de la puerta de enlace guardado en Vault, pg_net, pg_cron y bt_growth. El disparador anterior sigue disponible para cambios de disponibilidad posteriores. Las altas nuevas evitan su antiguo envío único y conservan el seguimiento privado. No se han cambiado tarifas, cupos ni reglas de cobro.

* dispatcher.ts corresponde a beditours-dispatch con JWT de Supabase y un identificador interno de un solo uso, generado por la base de datos. La función no permite especificar un destinatario desde el cliente.
* operations.ts corresponde a beditours-operations. Las llamadas de Telegram usan el secreto de webhook derivado en servidor y exigen que tanto el emisor como el chat privado coincidan con el autorizado. Los comandos del bot no modifican el motor de crecimiento. No copies valores de los secretos en GitHub ni en registros. Al rotar las credenciales del bot o del servidor hay que volver a registrar el webhook con el nuevo secreto.
* El receptor opcional de Resend usa la ruta /functions/v1/beditours-operations/resend. Requiere un webhook en Resend y su secreto de firma en RESEND_WEBHOOK_SECRET. Mientras falte, rechaza peticiones y el panel solo acredita entregas confirmadas manualmente. Una apertura observada no prueba que una persona leyera el mensaje. Telegram solo proporciona aceptación en este flujo.
* La cola reserva como máximo 100 intentos de correo por día UTC y 3000 por mes. Tiene en cuenta también las cabeceras de cuota del proveedor. Los avisos operativos pueden consumir parte de ese margen. Las comprobaciones de salud se programan cada seis horas. El panel avisa al 80 % y ante fallos. Si el proveedor no responde, se conserva el trabajo. El plan gratuito sigue sujeto al consumo global de la cuenta.
* Reintentos a partir de 1, 5, 15, 60 y 240 minutos con espera adicional si la exige el proveedor. Resend reutiliza la clave para el mismo contenido. Una respuesta incierta de Telegram requiere revisión manual para evitar un segundo envío. El panel ofrece reintento explícito para estados de revisión o fallo. Verifica primero si llegó. No hay garantía de entrega ante caídas externas.

## Verificación y reversión

Ejecuta node test.mjs y node events.mjs desde este directorio para comprobar plantillas, borradores, autorización y firmas de ejemplo. No se conectan a clientes ni a proveedores. En la prueba integral se utilizó una sola reserva interna cancelada después de enviar ambas plantillas al responsable, sin cobro ni mensajes de WhatsApp.

Para pausar el sistema nuevo utiliza el procedimiento de rollback.sql en una ventana de mantenimiento. Conserva el historial y restituye las altas al flujo anterior. Revertir los cambios web por GitHub devuelve la interfaz anterior. Antes de reactivar revisa los envíos inciertos y las reservas creadas durante la pausa. Nunca reenvíes automáticamente una fila ya aceptada.

## Visitas de la web

El titular puede escribir `/visitas` en el chat privado o pulsar **Visitas de la web** en `/menu`. La consulta usa el mismo informe de solo lectura del panel. El día comienza a medianoche en República Dominicana. El botón Actualizar vuelve a consultar el periodo. Los botones de 7, 30 y 90 días incluyen el día en curso. Las comparaciones requieren cobertura del periodo anterior.

Una sesión puede aparecer en varias páginas. Se cuentan sesiones iniciadas con permiso de medición. Pueden incluir visitas del propietario. El informe de Cloudflare aparece separado con las fechas disponibles. Nunca se usa una lectura histórica para rellenar el total de hoy.

## Reservas a medias

Cada mañana desde las 8:00 (RD) llega un informe con cuántas veces se abrió el formulario de reserva, cuántas se envió y en qué excursión se quedó a medias. También está en `/visitas` y en el botón **Reservas a medias**. Cuenta personas aproximadas: cada dispositivo suma una vez al día por excursión gracias a una marca local (`beditours.hoy`) que no se envía. En Europa solo se guarda si el visitante acepta un aviso pequeño, que sale en las páginas con formulario; `?ver-aviso=1` lo enseña sin guardar nada. Lo demás aparece como «sin poder contar personas». Son sumas anónimas de `bt_growth.hits`: no identifican a nadie ni guardan lo escrito. Lo despierta `bt-notify-recovery`; no hay un Cron nuevo.

## Reservas privadas

El aviso de una privada trae los botones Aprobar y Rechazar. `/privadas` muestra las que faltan por responder. Para aprobar hay que asignar una embarcación; la primera vez se escribe su código y después aparece como botón. Siempre se pide confirmación. Aprobar no cobra: envía al cliente el enlace del anticipo del 40 %.

En una privada, «Proponer otra fecha» envía un correo al cliente; cuando diga que sí, se abre la reserva y se aprueba. En delfines, «Proponer otro turno o día» ofrece los demás turnos del hotel y, si ninguno sirve, otro día. El cliente acepta o rechaza desde su enlace.
