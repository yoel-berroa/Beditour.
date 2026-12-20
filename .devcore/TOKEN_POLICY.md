# Política de contexto y eficiencia
- Inicio: AGENTS, START_HERE y HANDOFF; verificar HEAD con diff incremental; luego seleccionar tarea y consultar su entrada del mapa y nota modular. Cargar detalles progresivamente, solo dependencias reales.
- Leer código por búsqueda, símbolos y rangos. Nunca cargar binarios, minificados, vendor, imágenes ni compilaciones para orientarse. Reutilizar resultados vigentes; si hay contradicción, corregir memoria.
- Cambios localizados y agrupados; reutilizar funciones/componentes. Pruebas específicas primero; pruebas globales si cambio transversal, riesgo o despliegue lo requiere.
- Consultas a servicios con filtros, fechas y límites; no descargar registros completos ni datos personales. Automatizar tareas deterministas con scripts; no duplicar ciclos Cron.
- Resúmenes breves y reportes compactos; solicitar intervención solo si permiso, identidad, decisión o riesgo lo exige. Archivar contexto obsoleto, conservar decisiones vigentes.
- Métricas: registrar consultas/archivos/pruebas medibles; tokens reales solo con fuente autorizada. No atribuir porcentajes de ahorro ni crear cifras de tiempo no observado. Calidad, seguridad e integridad prevalecen sobre ahorro.
