# BEDITOURS — DEV CORE 1.0

Repositorio canónico: yoel-berroa/Beditour. (incluye punto final), rama main; sitio https://beditours.com. Idioma administrativo: español. Presupuesto adicional: US$0.

## Inicio obligatorio
1. Lee `.devcore/START_HERE.md` y `.devcore/HANDOFF.md`.
2. Comprueba rama, HEAD y cambios locales; compara HEAD frente a `PROJECT_STATE.json:baseline_commit`. Si hay diferencias, usa git diff --name-status y git log limitados, no audites todo. El commit base se registra antes de escribir la memoria; el commit de memoria puede ser su sucesor.
3. Ejecuta `python scripts/devcore.py next` (o lee TASKS.json si no hay clon). Elige la tarea activa o la primera resoluble por prioridad.
4. Consulta solo la entrada de PROJECT_MAP.json, la nota del módulo y los fragmentos necesarios. Si el propietario pide otra tarea, actualiza el registro.
5. No repitas pruebas ajenas al cambio ni reconstruyas módulos operativos. Evidencia de código y servicios prevalece sobre memoria. Consulta DECISIONS.md únicamente para reglas relevantes.
6. Conserva los tres trabajos Cron actuales; DEV CORE no ejecuta un coordinador. No gastes dinero sin autorización. No alteres producción, permisos ni reglas comerciales innecesariamente.

## Cierre obligatorio
Actualiza TASKS.json, PROJECT_STATE.json (base comprobada, avance y acción exacta), mapa si cambia, TEST_STATUS.json, METRICS.json, KNOWN_ISSUES.json y CHANGELOG.md. Ejecuta `python scripts/devcore.py refresh` y `python scripts/devcore.py check`; guarda y verifica el commit. Sincroniza el panel con `python scripts/devcore.py snapshot-sql --commit <SHA_VERIFICADO>` mediante el SQL editor/conector administrativo autorizado, o `python scripts/devcore.py sync --commit <SHA_VERIFICADO>` con entorno de servicio autorizado. Nunca pongas credenciales en archivos ni comandos visibles. No declare despliegue o verificación sin evidencia. Si no se puede sincronizar, regístralo como bloqueo.

El repositorio es público: solo información técnica no sensible; no secretos, datos de clientes ni hallazgos explotables. `.assetsignore` excluye la memoria del despliegue. Los detalles privados se conservan fuera del repositorio público y de rutas web abiertas. Consulta TOKEN_POLICY.md y DEVELOPMENT_RULES.md cuando corresponda.
