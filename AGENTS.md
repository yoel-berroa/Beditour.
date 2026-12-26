# BEDITOURS — DEV CORE 1.0

Repositorio canónico: yoel-berroa/Beditour. (incluye punto final), rama main; sitio https://beditours.com. Idioma administrativo: español. Presupuesto adicional: US$0.

## Inicio obligatorio
1. Actualiza la copia (`git pull`) y ejecuta `python3 scripts/devcore.py inicio`: muestra dónde quedó el proyecto y avisa de commits o cambios sin anotar. Sin terminal, lee `.devcore/START_HERE.md`, las primeras entradas de `.devcore/CHANGELOG.md` y los últimos commits de main.
2. Si hay commits sin anotar, léelos y añade su entrada al historial.
3. Lee `.devcore/HANDOFF.md` si vas a seguir una tarea. Si el propietario pide otra cosa, eso va primero.
4. Para encontrar algo en el código o en la base de datos: `python3 scripts/devcore.py donde palabras` da el archivo y la línea; `.devcore/INDICE.md` lista todo. No leas carpetas enteras.
5. Consulta solo la entrada de PROJECT_MAP.json, la nota del módulo y los fragmentos necesarios.
6. No repitas pruebas ajenas al cambio ni reconstruyas módulos operativos. Evidencia de código y servicios prevalece sobre memoria. Consulta DECISIONS.md únicamente para reglas relevantes.
7. Conserva los cuatro trabajos Cron actuales (el cuarto, `beditours-revision-reservas`, prueba las reservas cada día a las 6:00 RD); DEV CORE no ejecuta un coordinador. No gastes dinero sin autorización. No alteres producción, permisos ni reglas comerciales innecesariamente.

## Si el propietario pregunta un dato del negocio
Busca primero: `python3 scripts/devcore.py dato palabras de la pregunta` (precios, reglas, horarios, qué incluye). Contesta directo con ese dato. Pregúntale a él solo si no aparece. Reservas, pagos y visitas: DATABASE_MAP.json dice en qué tabla están.

## Con cada cambio, en el mismo commit
1. Añade una línea arriba del todo en `.devcore/CHANGELOG.md`: `- AAAA-MM-DD · qué cambió y qué falta`. Una entrada por línea.
2. Si cambió una tarea, un problema o una prueba, actualiza TASKS.json, KNOWN_ISSUES.json o TEST_STATUS.json. Mapa, solo si cambia.
3. Si el panel lee una columna nueva de reservas, añade su `grant select (...)` en una migración, aplícala y ejecuta `node tests/panel-permisos.mjs` antes de subir.
4. Ejecuta `python3 scripts/devcore.py refresh`: calcula solo PROJECT_STATE.json (salvo `estado` y `despliegue`), START_HERE.md, HANDOFF.md, INDICE.md y METRICS.json. No los escribas a mano.
5. Guarda y sube a main. El panel y el bot se ponen al día solos (devcore-sync); no hace falta copiar nada a mano.

Nunca pongas credenciales en archivos ni comandos visibles. No declares despliegue o verificación sin evidencia.

El repositorio es público: solo información técnica no sensible; no secretos, datos de clientes ni hallazgos explotables. `.assetsignore` excluye la memoria del despliegue. Los detalles privados se conservan fuera del repositorio público y de rutas web abiertas. Consulta TOKEN_POLICY.md y DEVELOPMENT_RULES.md cuando corresponda.
