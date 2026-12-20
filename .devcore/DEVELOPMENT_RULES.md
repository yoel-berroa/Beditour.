# Reglas de desarrollo
- Cambiar solo archivos afectados; usar Git diff, pruebas locales y commits atómicos. No sobreescribir despliegues no representados en el repositorio; comparar fuente Edge antes de reemplazar.
- Estados de tarea: Pendiente → En desarrollo → En pruebas → Implementada → Desplegada → Verificada; Bloqueada y Cancelada explícitos. Cerrar solo con evidencia y criterios cumplidos. Una tarea activa como máximo.
- No probar cobros reales, publicar en redes ni contactar clientes para QA sin consentimiento específico; usar mocks, sandbox, transacciones rollback o pruebas privadas.
- Administrador: usar el control existente de acceso de Supabase; servicio solo en backend; no exponer información privada. Respetar autenticación, RLS y separación de sitios públicos. Proteger memoria con .assetsignore; GitHub público, no incluir datos sensibles.
- Mantener reglas comerciales y decisiones en DECISIONS; revisar cambios con el propietario cuando sea necesario. Mantener los coordinadores existentes.
- Para cada tarea: identifica impacto y pruebas, registra resultados, actualiza estado y módulo, ejecuta refresh/check, guarda commit, publica snapshot con el SHA verificado. Si el despliegue es automático, comprueba producción independientemente; no confundir commit con despliegue.
- Para datos históricos que ya no se usan: archive/ y enlace desde CHANGELOG. No archivar bloqueos activos.
