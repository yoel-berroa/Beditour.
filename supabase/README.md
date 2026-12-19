# Reservas Beditour

Los archivos de este directorio corresponden a Supabase. El sitio estático excluye este directorio y las pruebas mediante `.assetsignore`. La migración requiere la base existente de Beditour con las tablas, tarifas, políticas y calendario de salidas previos. No debe ejecutarse de nuevo en producción si ya está registrada en el historial de Supabase. Mantener la verificación JWT en las cinco funciones.

## Operación

El cierre se hace efectivo al comenzar el minuto configurado del día anterior, según America/Santo_Domingo. Un bloqueo tiene prioridad sobre las invitaciones y reabrir conserva el calendario regular. Los enlaces de última hora vencen en una hora o al finalizar el día de la excursión, lo que ocurra primero. Cada enlace permite una sola alta. Las salidas regulares siguen sujetas a sus días de operación y Saona conserva la validación de plazas.

Al aprobar una privada, usar siempre la misma matrícula o código de inventario global. Se normalizan mayúsculas, guiones, puntos, espacios y guiones bajos. Las propuestas deben acordarse con el cliente antes de aprobarlas. La unidad queda apartada hasta verificar el anticipo o rechazar la solicitud. Si vence el plazo de una reserva sin anticipo, revisar el estado de la orden y rechazarla para liberar la unidad. No liberar durante una captura pendiente. Las transacciones en revisión requieren consulta en PayPal. El enlace de seguimiento de la solicitud es privado y diferente del de pago. No compartirlo con terceros.

## Entrega de avisos

La cola de Supabase envía un ticket opaco a `booking-notices` después del commit. Se crea un aviso para administración al solicitar y para el cliente al proponer, rechazar, aprobar o confirmar. Los avisos al cliente por WhatsApp requieren consentimiento. Un proveedor que acepta un mensaje aún puede fallar en la entrega. Comprobar el estado del último evento en el panel y utilizar los borradores manuales si aparece sin configurar. Los tickets no se reutilizan. Si el proveedor no responde, revisar antes de reenviar manualmente. No hay reenvío automático de eventos antiguos.

La instalación no contrata proveedores. Para habilitar los adaptadores, configurar los siguientes secretos desde el panel seguro de Supabase, nunca en el repositorio ni en el navegador del cliente.

- Correo mediante Resend con `RESEND_API_KEY` y `BEDITOUR_FROM` de un remitente verificado. El destinatario administrativo procede de la lista privada de administradores.
- WhatsApp Cloud API con `WHATSAPP_GRAPH_VERSION`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `BEDITOUR_ADMIN_WHATSAPP`, `WHATSAPP_TEMPLATE` y `WHATSAPP_LANGUAGE` (predeterminado es). La plantilla aprobada debe admitir tres parámetros de texto en el cuerpo, en este orden, resumen, mensaje y enlace. Usar un destinatario administrativo habilitado para recibir mensajes del emisor.

## Pruebas

- `tests/reservas.sql` comprueba las reglas dentro de una transacción y finaliza con rollback. Ejecutar como administrador de PostgreSQL en un entorno de pruebas equivalente.
- `node tests/payments.mjs` con Node 24 simula las llamadas de cobro y los proveedores de mensajería.
- `python tests/ui.py` usa Playwright con Chromium y datos simulados. Se puede definir CHROMIUM con la ruta del ejecutable.
- La página de Saona con `?sandbox=1` ofrece la opción de pago de prueba. Seleccionar expresamente la opción de prueba. Las demás opciones son las normales del sitio.
